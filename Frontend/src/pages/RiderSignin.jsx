// Driver (Rider) sign-in page ("/rider/signin"): sends email and password to POST /riders/login.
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
} from "../utils/authValidation";

const RiderSignin = () => {
  const navigate = useNavigate();
  const { signIn } = useRider();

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

  // Validates inputs, calls RiderContext.signIn, and navigates to /rider/home on success.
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
      title="Rider sign in"
      subtitle="Sign in with your email and password to start accepting rides."
      asideEyebrow="Raahi Rider"
      asideHeadline="Drive on your schedule. Earn with every trip."
      asideCopy="Go online whenever you're ready, receive nearby ride requests, and track daily earnings clearly."
      footerSlot={
        <div className="border-t border-[#0B3B3C]/10 pt-4">
          <Link
            to="/user/signin"
            className="flex min-h-12 w-full items-center justify-center rounded-xl border border-[#0B3B3C]/20 bg-[#EDF6F3] px-5 py-3 text-[15px] font-semibold text-[#0B2B2C] transition-colors duration-150 hover:bg-[#DCEEE8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B3C]"
          >
            Sign in as User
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
          placeholder="rider@example.com"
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
          {isSubmitting ? "Signing in..." : "Sign in as Rider"}
        </button>

        <p className="pt-1 text-center text-sm text-[#486364]">
          Want to join our fleet?{" "}
          <Link
            to="/rider/signup"
            className="font-semibold text-[#0B3B3C] underline underline-offset-4 hover:text-[#082B2C]"
          >
            Register as a Rider
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default RiderSignin;
