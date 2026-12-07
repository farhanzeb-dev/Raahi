const riderModel = require("../models/rider.model");
const bcrypt = require("bcryptjs");

// Find by email for registration checks. The password stays hidden by default.
module.exports.findRiderByEmail = async (email) => {
  return riderModel.findOne({ email });
};

// Convert a plain password into a one-way bcrypt hash.
module.exports.hashPassword = async (password) => {
  return bcrypt.hash(password, 10);
};

// Login needs the hidden password hash so comparePassword can check it.
module.exports.findRiderByEmailForLogin = async (email) => {
  return riderModel.findOne({ email }).select("+password");
};

// Keep database creation in the service, separate from HTTP response handling.
module.exports.createRider = async ({
  fullname,
  email,
  password,
  color,
  plate,
  capacity,
  vehicleType,
}) => {
  const numericCapacity = Number(capacity);

  if (
    !fullname?.firstname ||
    !fullname?.lastname ||
    !email ||
    !password ||
    !color ||
    !plate ||
    !Number.isInteger(numericCapacity) ||
    numericCapacity < 1 ||
    !vehicleType
  ) {
    throw new Error("All rider and vehicle fields must have valid values");
  }

  return riderModel.create({
    fullname,
    email,
    password,
    vehicle: {
      color,
      plate,
      capacity: numericCapacity,
      vehicleType,
    },
  });
};

// Delegate token creation to the method on the rider document.
module.exports.generateToken = (rider) => {
  return rider.generateAuthToken();
};