const riderService = require("../services/rider.service");
const { validationResult } = require("express-validator");
const blacklistTokenModel = require("../models/blacklistToken.model");

// Register a rider, save a password hash, and return an authentication token.
module.exports.registerRider = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullname, email, password, vehicle } = req.body;

    // Give a clear response for the common case. The unique database index
    // below still protects against two registrations arriving at the same time.
    const existingRider = await riderService.findRiderByEmail(email);

    if (existingRider) {
      return res
        .status(409)
        .json({ message: "A rider with this email already exists" });
    }

    const hashedPassword = await riderService.hashPassword(password);

    const rider = await riderService.createRider({
      fullname,
      email,
      password: hashedPassword,
      color: vehicle.color,
      plate: vehicle.plate,
      capacity: vehicle.capacity,
      vehicleType: vehicle.vehicleType,
    });

    const token = riderService.generateToken(rider);

    // Newly created Mongoose documents can include their password field even
    // when the schema uses select: false. Remove it before building the response.
    const riderResponse = rider.toObject();
    delete riderResponse.password;

    return res.status(201).json({
      message: "Rider registered successfully",
      rider: riderResponse,
      token,
    });
  } catch (error) {
    // A duplicate key can still happen if simultaneous requests pass the
    // existingRider check before either one saves.
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "A rider with this email already exists" });
    }

    return next(error);
  }
};

// Find a rider and compare the submitted password with the saved hash.
module.exports.loginRider = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Passwords are hidden from normal queries, so this service explicitly
    // selects the hash for the password comparison.
    const rider = await riderService.findRiderByEmailForLogin(email);

    if (!rider || !(await rider.comparePassword(password))) {
      // One generic message avoids revealing which credential was incorrect.
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = riderService.generateToken(rider);

    res.cookie("token", token);

    const riderResponse = rider.toObject();
    delete riderResponse.password;

    return res.status(200).json({
      message: "Login successful",
      rider: riderResponse,
      token,
    });
  } catch (error) {
    return next(error);
  }
};

// authRider middleware loads the signed-in rider onto req.rider.
module.exports.getRiderProfile = (req, res) => {
  return res.status(200).json({
    message: "Rider profile fetched successfully",
    rider: req.rider,
  });
};

// Blacklist the current token so the auth middleware will reject it later.
module.exports.logoutRider = async (req, res, next) => {
  try {
    const token =
      req.authToken ||
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "No token provided, authorization denied" });
    }

    await blacklistTokenModel.create({ token });
    res.clearCookie("token", token);

    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return next(error);
  }
};