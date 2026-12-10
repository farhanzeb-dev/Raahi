// Driver (Rider) registration page ("/rider/signup"): registers a rider and vehicle via POST /riders/register.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import {
  FormField,
  FormStatusBanner,
  PasswordField,
} from "../components/AuthFields";
import { useRider } from "../context/RiderContext";
import {
  applyApiError,
  validateEmail,
  validatePassword,
  validateTextLength,
} from "../utils/authValidation";

// Vehicle choices allowed by the backend schema (enum: "car" | "auto" | "bike").
const VEHICLE_TYPES = [
  { value: "car", label: "Car" },
  { value: "auto", label: "Auto" },
  { value: "bike", label: "Bike" },
];

// Simple SVG icon for each vehicle option card.
const VehicleTypeIcon = ({ type }) => {
  if (type === "bike") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path d="M15 6h3l2 5.5" />
        <path d="M5.5 17.5 10 11h4.5l-2.5 6.5" />
      </svg>
    );
  }

  if (type === "auto") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M4 16V9a4 4 0 0 1 4-4h6l4 5v6H4Z" />
        <path d="M9 5v11" />
        <circle cx="7" cy="17.5" r="1.5" />
        <circle cx="16.5" cy="17.5" r="1.5" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M5 11 7.2 6.5A2 2 0 0 1 9 5.5h6a2 2 0 0 1 1.8 1L19 11" />
      <path d="M3 11h18v5a1 1 0 0 1-1 1h-1.5" />
      <path d="M5.5 17H4a1 1 0 0 1-1-1v-5" />
      <circle cx="7" cy="17" r="1.75" />
      <circle cx="17" cy="17" r="1.75" />
    </svg>
  );
};

// Ensures passenger capacity is a whole number of 1 or more.
const validateCapacity = (value) => {
  if (value === "" || value === null || value === undefined) {
    return "Vehicle capacity is required.";
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return "Capacity must be a whole number of at least 1.";
  }
  return null;
};

const RiderSignup = () => {
  const navigate = useNavigate();
  const { signUp } = useRider();

  // Personal + vehicle inputs, validation errors, server error banner, and loading flag.
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    vehicleColor: "",
    vehicleType: "car",
    vehicleCapacity: "",
    vehiclePlate: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Updates the changed input and clears any old error message for that field.
  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (apiError) setApiError("");
  };

  // Validates personal + vehicle details, sends them to POST /riders/register, and opens /rider/home.
  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      firstname: validateTextLength(formData.firstname, "First name", {
        minLength: 3,
      }),
      lastname: validateTextLength(formData.lastname, "Last name", {
        minLength: 3,
      }),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password, { minLength: 6 }),
      vehicleColor: validateTextLength(
        formData.vehicleColor,
        "Vehicle colour",
        { minLength: 3 }
      ),
      vehicleType: VEHICLE_TYPES.some(
        (option) => option.value === formData.vehicleType
      )
        ? null
        : "Please select a vehicle type.",
      vehicleCapacity: validateCapacity(formData.vehicleCapacity),
      vehiclePlate: validateTextLength(formData.vehiclePlate, "Number plate", {
        minLength: 5,
      }),
    };

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setErrors(nextErrors);
      setApiError("");
      return;
    }

    // Matches the backend schema with nested `fullname` and `vehicle` objects.
    const payload = {
      fullname: {
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
      },
      email: formData.email.trim(),
      password: formData.password,
      vehicle: {
        color: formData.vehicleColor.trim(),
        plate: formData.vehiclePlate.trim().toUpperCase(),
        capacity: Number(formData.vehicleCapacity),
        vehicleType: formData.vehicleType,
      },
    };

    setErrors({});
    setApiError("");
    setIsSubmitting(true);

    try {
      await signUp(payload);
      navigate("/rider/home", { replace: true });
    } catch (error) {
      applyApiError(error, setErrors, setApiError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="Rider"
      title="Become a Raahi Rider"
      subtitle="Enter your personal and vehicle details to set up your rider profile."
      asideEyebrow="Raahi Fleet"
      asideHeadline="Built for car, auto, and bike riders."
      asideCopy="Register your vehicle once, manage availability with a tap, and connect with passengers nearby."
      wideForm
      footerSlot={
        <p className="border-t border-[#0B3B3C]/10 pt-4 text-center text-xs leading-relaxed text-[#486364]">
          Looking to book a ride instead?{" "}
          <Link
            to="/user/signup"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Create a User account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormStatusBanner message={apiError} variant="error" />

        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#0B2B2C]">
              Full name
            </legend>
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              <FormField
                label="First name"
                name="firstname"
                type="text"
                autoComplete="given-name"
                placeholder="Mason"
                value={formData.firstname}
                onChange={handleChange("firstname")}
                error={errors.firstname}
                required
              />
              <FormField
                label="Last name"
                name="lastname"
                type="text"
                autoComplete="family-name"
                placeholder="Brooks"
                value={formData.lastname}
                onChange={handleChange("lastname")}
                error={errors.lastname}
                required
              />
            </div>
          </fieldset>

          <FormField
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="rider@example.com"
            value={formData.email}
            onChange={handleChange("email")}
            error={errors.email}
            required
          />

          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            hint="At least 6 characters"
            value={formData.password}
            onChange={handleChange("password")}
            error={errors.password}
            required
          />
        </div>

        <div className="border-t border-[#0B3B3C]/10 pt-5">
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold tracking-wide text-[#0B2B2C] uppercase">
              Vehicle details
            </legend>

            <div>
              <span className="mb-2 block text-sm font-semibold text-[#0B2B2C]">
                Vehicle type
              </span>
              <div
                role="radiogroup"
                aria-label="Vehicle type"
                className="grid grid-cols-3 gap-2.5"
              >
                {VEHICLE_TYPES.map((option) => {
                  const selected = formData.vehicleType === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-150 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0B3B3C] ${
                        selected
                          ? "border-[#0B3B3C] bg-[#0B3B3C] text-[#FAFDFB] shadow-sm"
                          : "border-[#0B3B3C]/15 bg-[#EDF6F3]/70 text-[#0B2B2C] hover:border-[#0B3B3C]/35 hover:bg-[#DCEEE8]/70"
                      }`}
                    >
                      <input
                        type="radio"
                        name="vehicleType"
                        value={option.value}
                        checked={selected}
                        onChange={handleChange("vehicleType")}
                        className="sr-only"
                      />
                      <VehicleTypeIcon type={option.value} />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
              {errors.vehicleType ? (
                <p
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B42318]"
                >
                  {errors.vehicleType}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              <FormField
                label="Vehicle colour"
                name="vehicleColor"
                type="text"
                placeholder="Pearl White"
                value={formData.vehicleColor}
                onChange={handleChange("vehicleColor")}
                error={errors.vehicleColor}
                required
              />

              <FormField
                label="Passenger capacity"
                name="vehicleCapacity"
                type="number"
                inputMode="numeric"
                min={1}
                max={12}
                placeholder="4"
                value={formData.vehicleCapacity}
                onChange={handleChange("vehicleCapacity")}
                error={errors.vehicleCapacity}
                required
              />
            </div>

            <FormField
              label="Number plate"
              name="vehiclePlate"
              type="text"
              placeholder="CA 7ABC123"
              inputClassName="uppercase tracking-wider"
              value={formData.vehiclePlate}
              onChange={handleChange("vehiclePlate")}
              error={errors.vehiclePlate}
              required
            />
          </fieldset>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0B3B3C] px-5 py-3.5 text-[16px] font-semibold text-[#FAFDFB] transition-colors duration-150 hover:bg-[#082B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B3C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create Rider account"}
        </button>

        <p className="pt-1 text-center text-sm text-[#486364]">
          Already registered as a Rider?{" "}
          <Link
            to="/rider/signin"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default RiderSignup;
