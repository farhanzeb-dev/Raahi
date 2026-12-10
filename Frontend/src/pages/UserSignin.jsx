// Passenger (User) sign-in page ("/user/signin"): sends email and password to POST /users/login.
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
} from "../utils/authValidation";

const UserSignin = () => {
  const navigate = useNavigate();
  const { signIn } = useUser();

  // Form inputs, per-field validation errors, server error banner, and loading flag.
  const [formData, setFormData] = useState({ email: "", password: "" });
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

  // Validates the inputs, calls UserContext.signIn, and navigates to /user/home on success.
  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
    };

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setErrors(nextErrors);
      setApiError("");
      return;
    }

    const payload = {
      email: formData.email.trim(),
      password: formData.password,
    };

    setErrors({});
    setApiError("");
    setIsSubmitting(true);

    try {
      await signIn(payload);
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
      title="Welcome back"
      subtitle="Sign in with your email and password to book your next ride."
      asideEyebrow="Raahi User"
      asideHeadline="Smooth pickups across every corner of your city."
      asideCopy="Sign in to view saved places, track rides live, and move effortlessly with transparent fares."
      footerSlot={
        <div className="border-t border-[#0B3B3C]/10 pt-4">
          <Link
            to="/rider/signin"
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#E89B3C] px-5 py-3 text-[15px] font-semibold text-[#0B2B2C] transition-colors duration-150 hover:bg-[#DC8D2D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B3C]"
          >
            Sign in as Rider
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormStatusBanner message={apiError} variant="error" />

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
          autoComplete="current-password"
          placeholder="Enter your password"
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
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>

        <p className="pt-1 text-center text-sm text-[#486364]">
          New to Raahi?{" "}
          <Link
            to="/user/signup"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default UserSignin;
