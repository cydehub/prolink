import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  provider?: "email" | "google";
  createdAt: string;
}

interface RegisteredUser extends User {
  password?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<{ ok: true } | { ok: false; error: string }>;
  loginWithGoogle: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const USERS_KEY = "prolink:users";
const SESSION_KEY = "prolink:session";

const readUsers = (): RegisteredUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeUsers = (users: RegisteredUser[]) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  }, [user]);

  const register: AuthContextValue["register"] = async ({ name, email, phone, password }) => {
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newUser: RegisteredUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      phone,
      password,
      provider: "email",
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeUsers(users);
    const { password: _pw, ...session } = newUser;
    setUser(session);
    return { ok: true };
  };

  const login: AuthContextValue["login"] = async (email, password) => {
    const users = readUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!found) return { ok: false, error: "Incorrect email or password." };
    const { password: _pw, ...session } = found;
    setUser(session);
    return { ok: true };
  };

  const loginWithGoogle = () => {
    const users = readUsers();
    let demo = users.find((u) => u.email === "demo@google.com");
    if (!demo) {
      demo = {
        id: `u-google-${Date.now()}`,
        name: "Demo User",
        email: "demo@google.com",
        phone: "0712345678",
        provider: "google",
        createdAt: new Date().toISOString(),
      };
      users.push(demo);
      writeUsers(users);
    }
    const { password: _pw, ...session } = demo as RegisteredUser;
    setUser(session);
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
