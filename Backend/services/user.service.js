const userModel = require("../models/user.model");

// Find by email for registration checks. The password remains hidden.
module.exports.findUserByEmail = async (email) => {
  return userModel.findOne({ email });
};

// The login flow explicitly selects the password hash for comparison.
module.exports.findUserByEmailForLogin = async (email) => {
  return userModel.findOne({ email }).select("+password");
};

// Delegate hashing to the model's static method.
module.exports.hashPassword = async (password) => {
  return userModel.hashPassword(password);
};

// Keep database creation in the service rather than the HTTP controller.
module.exports.registerUser = async ({ fullname, email, password }) => {
  if (!fullname?.firstname || !email || !password) {
    throw new Error("First name, email, and password are required");
  }

  return userModel.create({ fullname, email, password });
};