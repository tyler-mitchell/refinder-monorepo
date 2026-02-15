import React from "react";
import type { SessionUser } from "@refinder/domain";
import { getApi } from "@/lib/apiClient";

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<boolean>;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export const useAuth = () => {
  const value = React.useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
};

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    setLoading(true);
    try {
      const response = await getApi().query("auth.getSession", {});
      setUser(response);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const response = await getApi().mutation("auth.signIn", { email, password });
      setUser(response);
      return true;
    } catch (error) {
      setError((error as Error).message || "Sign in failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const response = await getApi().mutation("auth.signUp", {
        email,
        password,
        displayName,
      });
      setUser(response);
      return true;
    } catch (error) {
      setError((error as Error).message || "Sign up failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await getApi().mutation("auth.signOut", {});
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, signIn, signUp, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};
