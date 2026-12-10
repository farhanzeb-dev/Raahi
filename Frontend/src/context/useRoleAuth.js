// Shared hook that manages login, signup, profile loading, and logout for both Users and Riders.
import { useCallback, useEffect, useState } from "react";

const TOKEN_KEY = "token";
const ROLE_KEY = "raahi_role";

// Only return the stored token if it belongs to the requested role ("user" or "rider").
const readStoredSession = (role) => {
  const storedToken = localStorage.getItem(TOKEN_KEY);
  const storedRole = localStorage.getItem(ROLE_KEY);
  if (storedToken && storedRole === role) {
    return storedToken;
  }
  return null;
};

export const useRoleAuth = ({ role, api, responseKey }) => {
  const [account, setAccount] = useState(null);
  const [token, setToken] = useState(() => readStoredSession(role));
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(readStoredSession(role))
  );

  // Saves the JWT and account object after login or registration succeeds.
  const persistSession = useCallback(
    (nextAccount, nextToken) => {
      if (nextToken) {
        localStorage.setItem(TOKEN_KEY, nextToken);
        localStorage.setItem(ROLE_KEY, role);
        setToken(nextToken);
      }
      setAccount(nextAccount ?? null);
    },
    [role]
  );

  // Wipes local session data when logging out or when a token is invalid/expired.
  const clearSession = useCallback(() => {
    if (localStorage.getItem(ROLE_KEY) === role) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ROLE_KEY);
    }
    setToken(null);
    setAccount(null);
  }, [role]);

  // Fetches the latest profile from the backend using the saved JWT.
  const fetchProfile = useCallback(
    async (overrideToken, signal) => {
      const activeToken = overrideToken ?? readStoredSession(role);
      if (!activeToken) {
        clearSession();
        return null;
      }

      const data = await api.getProfile(activeToken, signal);
      const profile = data?.[responseKey] ?? null;
      setAccount(profile);
      setToken(activeToken);
      return profile;
    },
    [api, clearSession, responseKey, role]
  );

  // On page refresh, re-load the signed-in user/rider profile if a matching token exists.
  useEffect(() => {
    const activeToken = readStoredSession(role);
    if (!activeToken) {
      return undefined;
    }

    const controller = new AbortController();

    const hydrateProfile = async () => {
      try {
        const data = await api.getProfile(activeToken, controller.signal);
        if (!controller.signal.aborted) {
          setAccount(data?.[responseKey] ?? null);
          setToken(activeToken);
        }
      } catch (error) {
        if (error?.name === "AbortError") return;
        clearSession();
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    hydrateProfile();

    return () => controller.abort();
  }, [api, clearSession, responseKey, role]);

  const signIn = useCallback(
    async (credentials) => {
      const data = await api.login(credentials);
      persistSession(data?.[responseKey], data?.token);
      return data;
    },
    [api, persistSession, responseKey]
  );

  const signUp = useCallback(
    async (payload) => {
      const data = await api.register(payload);
      persistSession(data?.[responseKey], data?.token);
      return data;
    },
    [api, persistSession, responseKey]
  );

  // Notifies the backend to blacklist the token, then always clears local state.
  const logout = useCallback(async () => {
    const activeToken = token ?? readStoredSession(role);
    try {
      if (activeToken) {
        await api.logout(activeToken);
      }
    } finally {
      clearSession();
    }
  }, [api, clearSession, role, token]);

  return {
    account,
    setAccount,
    token,
    isLoading,
    signIn,
    signUp,
    fetchProfile,
    logout,
    clearSession,
  };
};
