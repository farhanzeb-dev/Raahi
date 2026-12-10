// Reusable accessible form inputs and feedback banner shared across auth pages.
import { useId, useState } from "react";

const baseInputClasses =
  "w-full min-h-12 rounded-xl border bg-[#EDF6F3]/70 px-4 py-3 text-[15px] text-[#0B2B2C] placeholder:text-[#486364]/70 transition-colors duration-150 focus:bg-[#FAFDFB] focus:outline-none focus:ring-2";

const stateBorderClasses = (hasError) =>
  hasError
    ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20"
    : "border-[#0B3B3C]/15 focus:border-[#0B3B3C] focus:ring-[#0B3B3C]/15";

// Standard labelled text/email/number input with helper hint and error message.
export const FormField = ({
  label,
  hint,
  error,
  className = "",
  inputClassName = "",
  ...inputProps
}) => {
  const generatedId = useId();
  const id = inputProps.id || generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  // Links the input to its hint/error text for screen readers.
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-[#0B2B2C]"
      >
        {label}
      </label>

      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={`${baseInputClasses} ${stateBorderClasses(Boolean(error))} ${inputClassName}`}
        {...inputProps}
      />

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-xs text-[#486364]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
          {error}
        </p>
      ) : null}
    </div>
  );
};

// Password input with an inline Show/Hide toggle button.
export const PasswordField = ({
  label = "Password",
  hint,
  error,
  className = "",
  ...inputProps
}) => {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const id = inputProps.id || generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-[#0B2B2C]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`${baseInputClasses} pr-16 ${stateBorderClasses(Boolean(error))}`}
          {...inputProps}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-1.5 right-1.5 rounded-lg px-3 text-xs font-semibold text-[#0B3B3C] transition-colors hover:bg-[#DCEEE8] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B3B3C]"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-xs text-[#486364]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
          {error}
        </p>
      ) : null}
    </div>
  );
};

/**
 * Inline status/error banner for form feedback and backend responses.
 */
export const FormStatusBanner = ({ message, variant = "success" }) => {
  if (!message) return null;

  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${
        isError
          ? "border-[#B42318]/25 bg-[#FEF3F2] text-[#B42318]"
          : "border-[#0B3B3C]/20 bg-[#DCEEE8]/80 text-[#0B2B2C]"
      }`}
    >
      {message}
    </div>
  );
};
