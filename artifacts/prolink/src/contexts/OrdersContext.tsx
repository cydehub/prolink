import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CartItem } from "./CartContext";

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentMethod = "mpesa" | "card" | "bank" | "cod";

export interface Order {
  id: string;
  reference: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    county: string;
    town: string;
    address: string;
    notes?: string;
  };
  items: CartItem[];
  subtotal: number;
  delivery: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
}

interface OrdersContextValue {
  orders: Order[];
  createOrder: (order: Omit<Order, "id" | "reference" | "status" | "createdAt">) => Order;
  updateStatus: (id: string, status: OrderStatus) => void;
  remove: (id: string) => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);
const STORAGE_KEY = "prolink:orders";

export const OrdersProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const createOrder: OrdersContextValue["createOrder"] = (data) => {
    const ref = `PRO-${Math.floor(100000 + Math.random() * 900000)}`;
    const order: Order = {
      ...data,
      id: `ord-${Date.now()}`,
      reference: ref,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  };
  const updateStatus = (id: string, status: OrderStatus) =>
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  const remove = (id: string) => setOrders((prev) => prev.filter((o) => o.id !== id));

  return (
    <OrdersContext.Provider value={{ orders, createOrder, updateStatus, remove }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
};
