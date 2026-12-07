const userService = require("../services/user.service");
const { validationResult } = require("express-validator");
const blacklistTokenModel = require("../models/blacklistToken.model");

// Register a user: validate the fields, hash the password, save the account,
// and issue a token.
module.exports.registerUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullname, email, password } = req.body;

    const existingUser = await userService.findUserByEmail(email);

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "A user with this email already exists" });
    }

    // Never store a plain-text password.
    const hashedPassword = await userService.hashPassword(password);

    const user = await userService.registerUser({
      fullname,
      email,
      password: hashedPassword,
    });

    const token = user.generateAuthToken();

    // Remove the password field before sending the newly created document.
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(201).json({
      message: "User registered successfully",
      user: userResponse,
      token,
    });
  } catch (error) {
    // The unique email index also protects against simultaneous registrations.
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "A user with this email already exists" });
    }

    return next(error);
  }
};

// Find the account, compare passwords, and issue an authentication token.
module.exports.loginUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // The service selects the hidden password hash for this comparison.
    const user = await userService.findUserByEmailForLogin(email);

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = user.generateAuthToken();
    res.cookie("token", token );

    // The login query included the password hash, so remove it from the
    // response just as we do after registration.
    const userResponse = user.toObject();
    delete userResponse.password;

    return res.status(200).json({
      message: "Login successful",
      user: userResponse,
      token,
    });
  } catch (error) {
    return next(error);
  }
};

// authUser middleware loads the signed-in account onto req.user.
module.exports.getUserProfile = (req, res) => {
  return res.status(200).json({
    message: "User profile retrieved successfully",
    user: req.user,
  });
};

// Blacklist the current token and clear the browser's authentication cookie.
module.exports.logoutUser = async (req, res, next) => {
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