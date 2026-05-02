import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  role: "super-admin" | "admin" | "staff";
  createdAt: string;
}

interface StoredAdmin extends AdminUser {
  password: string;
}

interface AdminAuthContextValue {
  admin: AdminUser | null;
  admins: AdminUser[];
  isAuthenticated: boolean;
  login: (phone: string, password: string) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  createAdmin: (data: { name: string; phone: string; password: string; role?: AdminUser["role"] }) => { ok: true } | { ok: false; error: string };
  removeAdmin: (id: string) => void;
  updatePassword: (id: string, currentPassword: string, nextPassword: string) => { ok: true } | { ok: false; error: string };
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

const ADMINS_KEY = "prolink:admins";
const SESSION_KEY = "prolink:admin-session";

const SEED_ADMIN: StoredAdmin = {
  id: "admin-root",
  name: "Arafat",
  phone: "0750091877",
  password: "Arafat6r1",
  role: "super-admin",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const readAdmins = (): StoredAdmin[] => {
  try {
    const raw = localStorage.getItem(ADMINS_KEY);
    if (!raw) {
      localStorage.setItem(ADMINS_KEY, JSON.stringify([SEED_ADMIN]));
      return [SEED_ADMIN];
    }
    const parsed: StoredAdmin[] = JSON.parse(raw);
    if (!parsed.some((a) => a.id === SEED_ADMIN.id)) {
      const next = [SEED_ADMIN, ...parsed];
      localStorage.setItem(ADMINS_KEY, JSON.stringify(next));
      return next;
    }
    return parsed;
  } catch {
    return [SEED_ADMIN];
  }
};
const writeAdmins = (admins: StoredAdmin[]) =>
  localStorage.setItem(ADMINS_KEY, JSON.stringify(admins));

const normalisePhone = (phone: string) => phone.replace(/[^\d]/g, "");

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [allAdmins, setAllAdmins] = useState<StoredAdmin[]>(() => readAdmins());
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (admin) localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
    else localStorage.removeItem(SESSION_KEY);
  }, [admin]);

  useEffect(() => {
    writeAdmins(allAdmins);
  }, [allAdmins]);

  const login: AdminAuthContextValue["login"] = (phone, password) => {
    const target = normalisePhone(phone);
    const found = allAdmins.find(
      (a) => normalisePhone(a.phone) === target && a.password === password,
    );
    if (!found) return { ok: false, error: "Invalid mobile number or password." };
    const { password: _pw, ...session } = found;
    setAdmin(session);
    return { ok: true };
  };

  const logout = () => setAdmin(null);

  const createAdmin: AdminAuthContextValue["createAdmin"] = ({ name, phone, password, role }) => {
    const target = normalisePhone(phone);
    if (!name.trim() || target.length < 9) return { ok: false, error: "Provide a valid name and phone." };
    if (!password || password.length < 4) return { ok: false, error: "Password must be at least 4 characters." };
    if (allAdmins.some((a) => normalisePhone(a.phone) === target)) {
      return { ok: false, error: "An admin with this mobile number already exists." };
    }
    const newAdmin: StoredAdmin = {
      id: `admin-${Date.now()}`,
      name,
      phone,
      password,
      role: role || "admin",
      createdAt: new Date().toISOString(),
    };
    setAllAdmins((prev) => [...prev, newAdmin]);
    return { ok: true };
  };

  const removeAdmin = (id: string) => {
    if (id === SEED_ADMIN.id) return;
    setAllAdmins((prev) => prev.filter((a) => a.id !== id));
  };

  const updatePassword: AdminAuthContextValue["updatePassword"] = (id, currentPassword, nextPassword) => {
    if (!nextPassword || nextPassword.length < 4) {
      return { ok: false, error: "New password must be at least 4 characters." };
    }
    const target = allAdmins.find((a) => a.id === id);
    if (!target) return { ok: false, error: "Admin account not found." };
    if (target.password !== currentPassword) {
      return { ok: false, error: "Current password is incorrect." };
    }
    setAllAdmins((prev) =>
      prev.map((a) => (a.id === id ? { ...a, password: nextPassword } : a)),
    );
    return { ok: true };
  };

  const adminsPublic = allAdmins.map(({ password: _pw, ...rest }) => rest);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        admins: adminsPublic,
        isAuthenticated: !!admin,
        login,
        logout,
        createAdmin,
        removeAdmin,
        updatePassword,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
};
