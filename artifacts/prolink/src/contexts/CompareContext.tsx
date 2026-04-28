import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Product } from "@/data/products";

interface CompareContextValue {
  items: Product[];
  toggle: (p: Product) => void;
  remove: (id: string) => void;
  has: (id: string) => boolean;
  count: number;
  clear: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);
const STORAGE_KEY = "prolink:compare";
const MAX = 4;

export const CompareProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const toggle = (p: Product) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === p.id)) return prev.filter((i) => i.id !== p.id);
      if (prev.length >= MAX) return [...prev.slice(1), p];
      return [...prev, p];
    });
  };
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const has = (id: string) => items.some((i) => i.id === id);
  const clear = () => setItems([]);

  return (
    <CompareContext.Provider value={{ items, toggle, remove, has, count: items.length, clear }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
};
