import { createContext, useContext, useState, useEffect } from "react";
import { useGetMe, getGetMeQueryKey, User } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  // Track whether a login is in progress so ProtectedRoute waits before redirecting
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const { data: user, isError: isUserError } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      enabled: !!token,
      retry: false,
    }
  });

  // Once user resolves (success or failure), stop the authenticating flag
  useEffect(() => {
    if (user || isUserError) {
      setIsAuthenticating(false);
    }
  }, [user, isUserError]);

  // isLoading covers: initial page load with token, or mid-login waiting for /me
  const isLoading = isAuthenticating || (!!token && !user && !isUserError);

  const login = (newToken: string) => {
    localStorage.setItem("token", newToken);
    setIsAuthenticating(true);
    // Reset stale cache (e.g. from an expired token on page load) so React Query
    // always fires a fresh /me fetch with the new token
    queryClient.resetQueries({ queryKey: getGetMeQueryKey() });
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    queryClient.removeQueries({ queryKey: getGetMeQueryKey() });
    setToken(null);
    setIsAuthenticating(false);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
