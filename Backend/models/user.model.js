const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// A schema defines the shape and validation rules for user documents.
const userSchema = new mongoose.Schema({
  fullname: {
    firstname: {
      type: String,
      required: true,
      minlength: [3, "First name must be at least 3 characters long"],
      trim: true,
    },
    lastname: {
      type: String,
      minlength: [3, "Last name must be at least 3 characters long"],
      trim: true,
    },
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
  },

  password: {
    type: String,
    required: true,
    select: false, // Queries hide the password hash unless they explicitly ask.
  },

  socketId: String,
});

// Create a signed token with the user's database ID and a 24-hour expiry.
userSchema.methods.generateAuthToken = function () {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ _id: this._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
};

// Compare a plain password from the login request to the saved bcrypt hash.
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

// Hash a password before the controller passes it to the registration service.
userSchema.statics.hashPassword = function (password) {
  return bcrypt.hash(password, 10);
};

module.exports = mongoose.model("User", userSchema);