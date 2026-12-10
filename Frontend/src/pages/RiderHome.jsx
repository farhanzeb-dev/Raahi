// Protected driver (Rider) dashboard ("/rider/home"): shows rider + vehicle info and handles sign out.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRider } from "../context/RiderContext";

const RiderHome = () => {
  const { rider, logout } = useRider();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fullName = [rider?.fullname?.firstname, rider?.fullname?.lastname]
    .filter(Boolean)
    .join(" ");

  // Logs out on the backend, clears local session, and returns to /rider/signin.
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate("/rider/signin", { replace: true });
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
          <span className="inline-flex items-center rounded-full bg-[#E89B3C]/20 px-3 py-1 text-xs font-semibold text-[#0B2B2C]">
            Rider Dashboard
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0B2B2C] sm:text-3xl">
            Welcome{fullName ? `, ${fullName}` : ""}
          </h1>
          <p className="mt-2 text-sm text-[#486364] sm:text-base">
            Signed in as <span className="font-medium text-[#0B2B2C]">{rider?.email}</span>.
          </p>

          {rider?.vehicle ? (
            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#0B3B3C]/10 bg-[#EDF6F3]/60 p-4 sm:grid-cols-4">
              <div>
                <dt className="text-xs font-medium text-[#486364]">Vehicle</dt>
                <dd className="mt-1 text-sm font-semibold capitalize text-[#0B2B2C]">
                  {rider.vehicle.vehicleType}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#486364]">Colour</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0B2B2C]">
                  {rider.vehicle.color}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#486364]">Capacity</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0B2B2C]">
                  {rider.vehicle.capacity}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#486364]">Plate</dt>
                <dd className="mt-1 text-sm font-semibold uppercase text-[#0B2B2C]">
                  {rider.vehicle.plate}
                </dd>
              </div>
            </dl>
          ) : null}
        </section>
      </div>
    </main>
  );
};

export default RiderHome;
