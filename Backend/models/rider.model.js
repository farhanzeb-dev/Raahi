const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// A schema describes the shape and validation rules for rider documents.
const riderSchema = new mongoose.Schema({
  fullname: {
    firstname: {
      type: String,
      required: true,
      minlength: [3, "First name must be at least 3 characters long"],
      trim: true,
    },
    lastname: {
      type: String,
      required: true,
      minlength: [3, "Last name must be at least 3 characters long"],
      trim: true,
    },
  },

  email: {
    type: String,
    required: true,
    unique: true, // MongoDB's unique index prevents duplicate email records.
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
  },

  password: {
    type: String,
    required: true,
    select: false, // Normal queries leave the password hash out.
  },

  socketId: String,

  status: {
    type: String,
    enum: ["available", "unavailable"],
    default: "unavailable",
  },

  vehicle: {
    color: {
      type: String,
      required: true,
      minlength: [3, "Vehicle color must be at least 3 characters long"],
      trim: true,
    },
    plate: {
      type: String,
      required: true,
      minlength: [5, "Vehicle plate must be at least 5 characters long"],
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: [1, "Vehicle capacity must be at least 1"],
    },
    vehicleType: {
      type: String,
      required: true,
      enum: ["car", "bike", "auto"],
    },
  },

  location: {
    latitude: Number,
    longitude: Number,
  },
});

// Sign a JWT containing the rider's database ID. The ID lets auth middleware
// load the full rider record on later requests.
riderSchema.methods.generateAuthToken = function () {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ _id: this._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
};

// Compare the submitted password with the bcrypt hash selected during login.
riderSchema.methods.comparePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("Rider", riderSchema);