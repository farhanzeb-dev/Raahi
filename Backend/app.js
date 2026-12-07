// Load values from .env into process.env before other modules read them.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectToDB = require("./db/db");
const userRoutes = require("./routes/user.routes");
const riderRoutes = require("./routes/rider.routes");

const app = express();

// Start the MongoDB connection. The connection helper should handle connection
// errors, since this call does not block Express from finishing its setup.
connectToDB();

// CORS must run before the routes so it can handle regular requests and
// browser preflight requests. Credentialed requests need a specific origin;
// they cannot use a wildcard origin.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

// Parse JSON and HTML form request bodies so handlers can read req.body.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Parse the Cookie header into req.cookies.
app.use(cookieParser());

// Mount each router under its URL prefix.
// For example, POST /login in user.routes.js becomes POST /users/login.
app.use("/users", userRoutes);
app.use("/riders", riderRoutes);

// A small route that can be used to check whether the server is responding.
app.get("/", (req, res) => {
  res.send("Raahi API is running");
});

// Central error handler. Controllers and middleware call next(error) to send
// unexpected errors here instead of leaving rejected async operations unhandled.
app.use((error, req, res, next) => {
  console.error(error);

  const statusCode =
    error.statusCode || (error.name === "ValidationError" ? 400 : 500);

  res.status(statusCode).json({
    message:
      statusCode === 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message || "Something went wrong",
  });
});

module.exports = app;