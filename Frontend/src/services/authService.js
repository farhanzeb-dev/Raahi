// Endpoint helpers that keep all backend auth URLs in one place.
import { apiRequest } from "./api";

// API calls for passenger (User) accounts.
export const userAuthApi = {
  register: (payload) =>
    apiRequest("/users/register", {
      method: "POST",
      body: payload,
      includeAuth: false, // New signups do not need an existing token.
    }),
  login: (payload) =>
    apiRequest("/users/login", {
      method: "POST",
      body: payload,
      includeAuth: false,
    }),
  getProfile: (token, signal) =>
    apiRequest("/users/profile", { method: "GET", token, signal }),
  logout: (token) =>
    apiRequest("/users/logout", { method: "POST", token }),
};

// API calls for driver (Rider) accounts.
export const riderAuthApi = {
  register: (payload) =>
    apiRequest("/riders/register", {
      method: "POST",
      body: payload,
      includeAuth: false,
    }),
  login: (payload) =>
    apiRequest("/riders/login", {
      method: "POST",
      body: payload,
      includeAuth: false,
    }),
  getProfile: (token, signal) =>
    apiRequest("/riders/profile", { method: "GET", token, signal }),
  logout: (token) =>
    apiRequest("/riders/logout", { method: "POST", token }),
};
