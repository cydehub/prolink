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
  emailVerified?: boolean;
  emailVerificationToken?: string;
  emailVerificationSentAt?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<{ ok: true; verificationLink: string } | { ok: false; error: string }>;
  loginWithGoogleCredential: (credential: string) => { ok: true } | { ok: false; error: string };
  resendEmailVerification: (email: string) => Promise<{ ok: true; verificationLink: string } | { ok: false; error: string }>;
  verifyEmail: (token: string) => { ok: true } | { ok: false; error: string };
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

const createVerificationToken = () =>
  `verify_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

const buildVerificationLink = (token: string) =>
  `${window.location.origin}/verify-email?token=${encodeURIComponent(token)}`;

const parseGoogleCredential = (credential: string) => {
  try {
    const payload = credential.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = JSON.parse(atob(padded));
    return {
      email: decoded.email as string,
      name: (decoded.name as string) || (decoded.given_name as string) || "Google User",
    };
  } catch {
    return null;
  }
};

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
    const verificationToken = createVerificationToken();
    const newUser: RegisteredUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      phone,
      password,
      provider: "email",
      emailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationSentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeUsers(users);
    return { ok: true, verificationLink: buildVerificationLink(verificationToken) };
  };

  const login: AuthContextValue["login"] = async (email, password) => {
    const users = readUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!found) return { ok: false, error: "Incorrect email or password." };
    if (found.provider === "email" && found.emailVerified === false) {
      return { ok: false, error: "Please verify your email before signing in." };
    }
    const { password: _pw, ...session } = found;
    setUser(session);
    return { ok: true };
  };

  const loginWithGoogleCredential: AuthContextValue["loginWithGoogleCredential"] = (credential) => {
    const parsed = parseGoogleCredential(credential);
    if (!parsed?.email) {
      return { ok: false, error: "Invalid Google credential." };
    }
    const users = readUsers();
    let profile = users.find((u) => u.email.toLowerCase() === parsed.email.toLowerCase());
    if (!profile) {
      profile = {
        id: `u-google-${Date.now()}`,
        name: parsed.name,
        email: parsed.email,
        phone: "",
        provider: "google",
        emailVerified: true,
        createdAt: new Date().toISOString(),
      };
      users.push(profile);
      writeUsers(users);
    }
    const { password: _pw, ...session } = profile as RegisteredUser;
    setUser(session);
    return { ok: true };
  };

  const resendEmailVerification: AuthContextValue["resendEmailVerification"] = async (email) => {
    const users = readUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase() && u.provider === "email");
    if (idx === -1) {
      return { ok: false, error: "No email account found with that address." };
    }
    const target = users[idx];
    if (target.emailVerified) {
      return { ok: false, error: "This email is already verified. Please sign in." };
    }

    const verificationToken = createVerificationToken();
    users[idx] = {
      ...target,
      emailVerificationToken: verificationToken,
      emailVerificationSentAt: new Date().toISOString(),
    };
    writeUsers(users);
    return { ok: true, verificationLink: buildVerificationLink(verificationToken) };
  };

  const verifyEmail: AuthContextValue["verifyEmail"] = (token) => {
    if (!token) return { ok: false, error: "Invalid verification token." };

    const users = readUsers();
    const idx = users.findIndex((u) => u.provider === "email" && u.emailVerificationToken === token);
    if (idx === -1) {
      return { ok: false, error: "Verification link is invalid or expired." };
    }

    const updated: RegisteredUser = {
      ...users[idx],
      emailVerified: true,
      emailVerificationToken: undefined,
      emailVerificationSentAt: undefined,
    };
    users[idx] = updated;
    writeUsers(users);
    const { password: _pw, ...session } = updated;
    setUser(session);
    return { ok: true };
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, loginWithGoogleCredential, resendEmailVerification, verifyEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
