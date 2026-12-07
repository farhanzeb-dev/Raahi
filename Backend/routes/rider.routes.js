const express = require("express");
const { body } = require("express-validator");

const riderController = require("../controllers/rider.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

// Registration first validates each field. Sanitizers such as trim() and
// normalizeEmail() clean values before the controller reads req.body.
router.post(
  "/register",
  [
    body("fullname.firstname")
      .isString()
      .withMessage("First name is required")
      .bail()
      .trim()
      .isLength({ min: 3 })
      .withMessage("First name must be at least 3 characters long"),

    body("fullname.lastname")
      .isString()
      .withMessage("Last name is required")
      .bail()
      .trim()
      .isLength({ min: 3 })
      .withMessage("Last name must be at least 3 characters long"),

    body("email")
      .isEmail()
      .withMessage("Please provide a valid email address")
      .bail()
      .normalizeEmail(),

    body("password")
      .isString()
      .withMessage("Password is required")
      .bail()
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),

    body("vehicle.color")
      .isString()
      .withMessage("Vehicle color is required")
      .bail()
      .trim()
      .isLength({ min: 3 })
      .withMessage("Vehicle color must be at least 3 characters long"),

    body("vehicle.plate")
      .isString()
      .withMessage("Vehicle plate is required")
      .bail()
      .trim()
      .isLength({ min: 5 })
      .withMessage("Vehicle plate must be at least 5 characters long"),

    body("vehicle.capacity")
      .isInt({ min: 1 })
      .withMessage("Vehicle capacity must be a positive integer")
      .bail()
      .toInt(),

    body("vehicle.vehicleType")
      .isIn(["car", "bike", "auto"])
      .withMessage("Invalid vehicle type"),
  ],
  riderController.registerRider
);

// Login only needs an email and password. Password comparison happens later
// in the controller, after the account is found.
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .withMessage("Please provide a valid email address")
      .bail()
      .normalizeEmail(),

    body("password")
      .isString()
      .withMessage("Password is required"),
  ],
  riderController.loginRider
);

// The middleware authenticates the rider before these controllers run.
router.get(
  "/profile",
  authMiddleware.authRider,
  riderController.getRiderProfile
);

// Logout changes server state, so POST is more appropriate than GET.
router.post(
  "/logout",
  authMiddleware.authRider,
  riderController.logoutRider
);

module.exports = router;