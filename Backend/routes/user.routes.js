const express = require("express");
const { body } = require("express-validator");

const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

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

    // Last name is optional in user.model.js. If supplied, it must be valid.
    body("fullname.lastname")
      .optional()
      .isString()
      .withMessage("Last name must be text")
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
  ],
  userController.registerUser
);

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
  userController.loginUser
);

router.get(
  "/profile",
  authMiddleware.authUser,
  userController.getUserProfile
);

router.post(
  "/logout",
  authMiddleware.authUser,
  userController.logoutUser
);

module.exports = router;