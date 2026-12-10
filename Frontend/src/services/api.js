// Reads the backend URL from Frontend/.env and removes any trailing slash.
const getBaseUrl = () => {
  const baseUrl = import.meta.env.VITE_BASE_URL?.trim();
  if (!baseUrl) {
    throw new Error(
      "VITE_BASE_URL is not configured. Add it to Frontend/.env and restart Vite."
    );
  }
  return baseUrl.replace(/\/+$/, "");
};

// Custom error class so UI forms can read the HTTP status and per-field backend errors.
export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Maps backend validation paths (from express-validator) to frontend form state keys.
const DEFAULT_FIELD_MAP = {
  "fullname.firstname": "firstname",
  "fullname.lastname": "lastname",
  email: "email",
  password: "password",
  "vehicle.color": "vehicleColor",
  "vehicle.plate": "vehiclePlate",
  "vehicle.capacity": "vehicleCapacity",
  "vehicle.vehicleType": "vehicleType",
};

// Converts the backend `errors` array into an object like { email: "Please provide a valid email" }.
const extractFieldErrors = (data, fieldMap = DEFAULT_FIELD_MAP) => {
  if (!Array.isArray(data?.errors)) return {};

  return data.errors.reduce((acc, item) => {
    const rawPath = item?.path || item?.param;
    const mappedField = fieldMap[rawPath] || rawPath;
    if (mappedField && item?.msg && !acc[mappedField]) {
      acc[mappedField] = item.msg;
    }
    return acc;
  }, {});
};

// Central fetch wrapper: sends JSON, cookies, and optional Bearer token to the backend.
export const apiRequest = async (
  path,
  { method = "GET", body, token, includeAuth = true, signal, fieldMap } = {}
) => {
  const url = `${getBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Attach the saved JWT token for protected endpoints unless includeAuth is false.
  const authToken =
    token ?? (includeAuth ? localStorage.getItem("token") : null);
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: "include", // Allows backend auth cookies to work across localhost ports.
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError(
      "Unable to reach the server. Make sure the backend is running."
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  // Turn non-2xx responses into an ApiError so catch blocks can display clean messages.
  if (!response.ok) {
    const fieldErrors = extractFieldErrors(data, fieldMap);
    const firstFieldError = Object.values(fieldErrors)[0];
    const message =
      data?.message ||
      firstFieldError ||
      `Request failed with status ${response.status}.`;

    throw new ApiError(message, {
      status: response.status,
      fieldErrors,
    });
  }

  return data;
};
