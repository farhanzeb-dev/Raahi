const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const riderModel = require("../models/rider.model");
const blacklistTokenModel = require("../models/blacklistToken.model");

// Accept either the login cookie or an Authorization: Bearer <token> header.
function getTokenFromRequest(req) {
  const cookieToken = req.cookies?.token;

  if (cookieToken) {
    return cookieToken;
  }

  const authorization = req.get("authorization");

  if (!authorization) {
    return null;
  }

  const parts = authorization.trim().split(/\s+/);

  // Reject malformed headers instead of accidentally treating an arbitrary
  // second word as a token.
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
    return null;
  }

  return parts[1];
}

// Shared authentication steps for both account types.
async function authenticate(req, res, next, model, requestProperty) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return res
      .status(401)
      .json({ message: "No token provided, authorization denied" });
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  try {
    // Logout adds a token to this collection. Reject it before checking JWT.
    const isBlacklisted = await blacklistTokenModel.findOne({ token });

    if (isBlacklisted) {
      return res
        .status(401)
        .json({ message: "Token is blacklisted, authorization denied" });
    }

    let decoded;

    try {
      // Verifies the token signature and expiry using the server's secret.
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Invalid token, authorization denied" });
    }

    if (!decoded || typeof decoded._id !== "string") {
      return res
        .status(401)
        .json({ message: "Invalid token, authorization denied" });
    }

    // A valid token can refer to an account that has since been deleted.
    const account = await model.findById(decoded._id);

    if (!account) {
      return res
        .status(401)
        .json({ message: "Account no longer exists, authorization denied" });
    }

    // Make the account and verified token available to the route controller.
    req[requestProperty] = account;
    req.authToken = token;

    return next();
  } catch (error) {
    // For example, forward database connection errors to Express's error handler.
    return next(error);
  }
}

// These functions protect the matching account routes.
module.exports.authUser = (req, res, next) =>
  authenticate(req, res, next, userModel, "user");

module.exports.authRider = (req, res, next) =>
  authenticate(req, res, next, riderModel, "rider");