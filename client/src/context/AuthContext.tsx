import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../services/api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );

  const [isLoading, setIsLoading] = useState(true);

  // Login
  const login = async (email: string, password: string): Promise<AuthUser> => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { user: loggedInUser, token: accessToken } = response.data.data;

    if (!accessToken || !loggedInUser) {
      throw new Error("Invalid login response from server");
    }

    localStorage.setItem("token", accessToken);

    setToken(accessToken);
    setUser(loggedInUser);

    return loggedInUser;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");

    setToken(null);
    setUser(null);
  };

  // Verify existing session
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data.data);
        setToken(savedToken);
      } catch {
        localStorage.removeItem("token");

        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    void verifySession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
