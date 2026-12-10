// Context that shares passenger (User) auth state and actions across the app.
import { createContext, useContext } from "react";
import { userAuthApi } from "../services/authService";
import { useRoleAuth } from "./useRoleAuth";

const UserContext = createContext(null);

// Wraps the app in main.jsx so any component can read the signed-in user.
export const UserProvider = ({ children }) => {
  const {
    account: user,
    setAccount: setUser,
    token,
    isLoading,
    signIn,
    signUp,
    fetchProfile,
    logout,
    clearSession,
  } = useRoleAuth({
    role: "user",
    api: userAuthApi,
    responseKey: "user",
  });

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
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
    </UserContext.Provider>
  );
};

// Hook for pages/components to access user state, signIn, signUp, and logout.
// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider.");
  }
  return context;
};

export default UserContext;
