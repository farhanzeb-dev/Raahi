// Context that shares driver (Rider) auth state and actions across the app.
import { createContext, useContext } from "react";
import { riderAuthApi } from "../services/authService";
import { useRoleAuth } from "./useRoleAuth";

const RiderContext = createContext(null);

// Wraps the app in main.jsx so any component can read the signed-in rider.
export const RiderProvider = ({ children }) => {
  const {
    account: rider,
    setAccount: setRider,
    token,
    isLoading,
    signIn,
    signUp,
    fetchProfile,
    logout,
    clearSession,
  } = useRoleAuth({
    role: "rider",
    api: riderAuthApi,
    responseKey: "rider",
  });

  return (
    <RiderContext.Provider
      value={{
        rider,
        setRider,
        token,
        isLoading,
        signIn,
        signUp,
        fetchProfile,
        logout,
        clearSession,
      }}
    >
      {children}
    </RiderContext.Provider>
  );
};

// Hook for pages/components to access rider state, signIn, signUp, and logout.
// eslint-disable-next-line react-refresh/only-export-components
export const useRider = () => {
  const context = useContext(RiderContext);
  if (!context) {
    throw new Error("useRider must be used within a RiderProvider.");
  }
  return context;
};

export default RiderContext;
