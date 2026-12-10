// Protected passenger dashboard ("/user/home"): displays signed-in user info and handles sign out.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

const UserHome = () => {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fullName = [user?.fullname?.firstname, user?.fullname?.lastname]
    .filter(Boolean)
    .join(" ");

  // Logs out on the backend, clears local session, and returns to /user/signin.
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/user/signin", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <main className="min-h-dvh w-full bg-[#EDF6F3]/60 px-5 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header className="flex items-center justify-between rounded-2xl border border-[#0B3B3C]/10 bg-[#FAFDFB] px-5 py-4 shadow-xs sm:px-6">
          <Link
            to="/"
            className="inline-flex items-baseline gap-1.5 text-[1.65rem] leading-none font-bold tracking-[-0.03em] text-[#0B2B2C]"
          >
            <span>Raahi</span>
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[#E89B3C]"
            />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="min-h-10 cursor-pointer rounded-xl border border-[#0B3B3C]/20 bg-[#EDF6F3] px-4 py-2 text-sm font-semibold text-[#0B2B2C] transition-colors hover:bg-[#DCEEE8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </header>

        <section className="rounded-3xl border border-[#0B3B3C]/10 bg-[#FAFDFB] p-6 shadow-xs sm:p-8">
          <span className="inline-flex items-center rounded-full bg-[#DCEEE8] px-3 py-1 text-xs font-semibold text-[#0B2B2C]">
            User Dashboard
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0B2B2C] sm:text-3xl">
            Welcome{fullName ? `, ${fullName}` : ""}
          </h1>
          <p className="mt-2 text-sm text-[#486364] sm:text-base">
            Signed in as <span className="font-medium text-[#0B2B2C]">{user?.email}</span>.
          </p>
        </section>
      </div>
    </main>
  );
};

export default UserHome;
