// Passenger (User) registration page ("/user/signup"): creates an account via POST /users/register.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import {
  FormField,
  FormStatusBanner,
  PasswordField,
} from "../components/AuthFields";
import { useUser } from "../context/UserContext";
import {
  applyApiError,
  validateEmail,
  validatePassword,
  validateTextLength,
} from "../utils/authValidation";

const UserSignup = () => {
  const navigate = useNavigate();
  const { signUp } = useUser();

  // Form inputs, per-field validation errors, server error banner, and loading flag.
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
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

  // Validates inputs, builds the backend payload, and opens /user/home after saving.
  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      firstname: validateTextLength(formData.firstname, "First name", {
        minLength: 3,
      }),
      lastname: validateTextLength(formData.lastname, "Last name", {
        minLength: 3,
        required: false,
      }),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password, { minLength: 6 }),
    };

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setErrors(nextErrors);
      setApiError("");
      return;
    }

    // Matches the backend schema: { fullname: { firstname, lastname? }, email, password }.
    const payload = {
      fullname: {
        firstname: formData.firstname.trim(),
        ...(formData.lastname.trim()
          ? { lastname: formData.lastname.trim() }
          : {}),
      },
      email: formData.email.trim(),
      password: formData.password,
    };

    setErrors({});
    setApiError("");
    setIsSubmitting(true);

    try {
      await signUp(payload);
      navigate("/user/home", { replace: true });
    } catch (error) {
      applyApiError(error, setErrors, setApiError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge="User"
      title="Create your account"
      subtitle="Join Raahi with your full name, email, and a secure password."
      asideEyebrow="Raahi User"
      asideHeadline="Your city, one tap closer."
      asideCopy="Book cars, autos, and bikes in seconds with upfront estimates and dependable pickups."
      footerSlot={
        <p className="border-t border-[#0B3B3C]/10 pt-4 text-center text-xs leading-relaxed text-[#486364]">
          Want to drive with Raahi instead?{" "}
          <Link
            to="/rider/signup"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Register as a Rider
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormStatusBanner message={apiError} variant="error" />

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
              placeholder="Ethan"
              value={formData.firstname}
              onChange={handleChange("firstname")}
              error={errors.firstname}
              disabled={isSubmitting}
              required
            />
            <FormField
              label="Last name (optional)"
              name="lastname"
              type="text"
              autoComplete="family-name"
              placeholder="Carter"
              value={formData.lastname}
              onChange={handleChange("lastname")}
              error={errors.lastname}
              disabled={isSubmitting}
            />
          </div>
        </fieldset>

        <FormField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange("email")}
          error={errors.email}
          disabled={isSubmitting}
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
          disabled={isSubmitting}
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0B3B3C] px-5 py-3.5 text-[16px] font-semibold text-[#FAFDFB] transition-colors duration-150 hover:bg-[#082B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B3C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>

        <p className="pt-1 text-center text-sm text-[#486364]">
          Already have an account?{" "}
          <Link
            to="/user/signin"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default UserSignup;
