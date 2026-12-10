// Basic email check: must contain non-space text around "@" and ".".
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// Checks that an email is filled in and properly formatted.
export const validateEmail = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "Email address is required.";
  if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address.";
  return null;
};

// Checks that a password is present and meets any minimum length requirement.
export const validatePassword = (value, { minLength = 0 } = {}) => {
  if (!value) return "Password is required.";
  if (minLength > 0 && value.length < minLength) {
    return `Password must be at least ${minLength} characters long.`;
  }
  return null;
};

// Reusable text check for names, vehicle colour, and number plate.
export const validateTextLength = (
  value,
  label,
  { minLength = 1, required = true } = {}
) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return required ? `${label} is required.` : null;
  }
  if (trimmed.length < minLength) {
    return `${label} must be at least ${minLength} characters long.`;
  }
  return null;
};

// Copies backend field errors and banner message into the form's React state.
export const applyApiError = (error, setErrors, setApiError) => {
  if (error?.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    setErrors((prev) => ({ ...prev, ...error.fieldErrors }));
  }
  setApiError(error?.message || "Something went wrong. Please try again.");
};
