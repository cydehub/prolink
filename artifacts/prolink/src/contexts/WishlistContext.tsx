import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Product } from "@/data/products";

interface WishlistContextValue {
  items: Product[];
  toggle: (p: Product) => void;
  remove: (id: string) => void;
  has: (id: string) => boolean;
  count: number;
  clear: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "prolink:wishlist";

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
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
    setItems((prev) => (prev.some((i) => i.id === p.id) ? prev.filter((i) => i.id !== p.id) : [...prev, p]));
  };
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const has = (id: string) => items.some((i) => i.id === id);
  const clear = () => setItems([]);

  return (
    <WishlistContext.Provider value={{ items, toggle, remove, has, count: items.length, clear }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
};
