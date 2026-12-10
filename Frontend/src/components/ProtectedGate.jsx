// Route guard: waits for session check, redirects guests to sign-in, or renders the page.
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ProtectedGate = ({ account, token, isLoading, redirectTo, children }) => {
  const navigate = useNavigate();

  // Send unauthenticated users back to the login screen once loading finishes.
  useEffect(() => {
    if (!isLoading && (!token || !account)) {
      navigate(redirectTo, { replace: true });
    }
  }, [account, isLoading, navigate, redirectTo, token]);

  // Show a spinner while verifying the saved token with the backend.
  if (isLoading) {
    return (
      <main className="flex min-h-dvh w-full items-center justify-center bg-[#FAFDFB] px-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="h-8 w-8 animate-spin rounded-full border-3 border-[#DCEEE8] border-t-[#0B3B3C]"
          />
          <p className="text-sm font-medium text-[#486364]">
            Verifying your Raahi session...
          </p>
        </div>
      </main>
    );
  }

  if (!token || !account) {
    return null;
  }

  return children;
};

export default ProtectedGate;
