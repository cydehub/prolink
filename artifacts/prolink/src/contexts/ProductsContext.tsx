import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { products as seedProducts, Product } from "@/data/products";

interface ProductsContextValue {
  products: Product[];
  addProduct: (p: Product) => void;
  addManyProducts: (ps: Product[]) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  reset: () => void;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);
const STORAGE_KEY = "prolink:products";

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedProducts;
      const parsed: Product[] = JSON.parse(raw);
      return parsed.length ? parsed : seedProducts;
    } catch {
      return seedProducts;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const addProduct = (p: Product) => setProducts((prev) => [p, ...prev]);
  const addManyProducts = (ps: Product[]) => setProducts((prev) => [...ps, ...prev]);
  const updateProduct = (id: string, patch: Partial<Product>) =>
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const removeProduct = (id: string) => setProducts((prev) => prev.filter((p) => p.id !== id));
  const reset = () => setProducts(seedProducts);

  return (
    <ProductsContext.Provider value={{ products, addProduct, addManyProducts, updateProduct, removeProduct, reset }}>
      {children}
    </ProductsContext.Provider>
  );
};

export const useProducts = () => {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used within ProductsProvider");
  return ctx;
};
