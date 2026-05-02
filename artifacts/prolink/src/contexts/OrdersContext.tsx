import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CartItem } from "./CartContext";

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentMethod = "mpesa" | "card" | "bank" | "cod";
export type MpesaPaymentStatus = "pending" | "success" | "failed";

export interface PaymentMeta {
  mpesaCheckoutRequestId?: string;
  mpesaMerchantRequestId?: string;
  mpesaReceiptNumber?: string;
  mpesaStatus?: MpesaPaymentStatus;
  mpesaResultCode?: number;
  mpesaResultDesc?: string;
  updatedAt?: string;
}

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
  paymentMeta?: PaymentMeta;
  status: OrderStatus;
  createdAt: string;
}

interface OrdersContextValue {
  orders: Order[];
  createOrder: (order: Omit<Order, "id" | "reference" | "status" | "createdAt">) => Order;
  updateStatus: (id: string, status: OrderStatus) => void;
  updatePaymentMeta: (id: string, patch: Partial<PaymentMeta>) => void;
  syncMpesaPayment: (id: string) => Promise<void>;
  remove: (id: string) => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);
const STORAGE_KEY = "prolink:orders";

export const OrdersProvider = ({ children }: { children: ReactNode }) => {
  const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8080";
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

  const updatePaymentMeta: OrdersContextValue["updatePaymentMeta"] = (id, patch) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              paymentMeta: {
                ...o.paymentMeta,
                ...patch,
                updatedAt: new Date().toISOString(),
              },
            }
          : o,
      ),
    );
  };

  const syncMpesaPayment: OrdersContextValue["syncMpesaPayment"] = async (id) => {
    const target = orders.find((o) => o.id === id);
    const checkoutRequestId = target?.paymentMeta?.mpesaCheckoutRequestId;
    if (!target || target.payment !== "mpesa" || !checkoutRequestId) return;

    try {
      const response = await fetch(`${apiBase}/payments/mpesa/status/${encodeURIComponent(checkoutRequestId)}`);
      if (!response.ok) return;
      const payload = (await response.json()) as {
        ok?: boolean;
        status?: MpesaPaymentStatus;
        resultCode?: number;
        resultDesc?: string;
        mpesaReceiptNumber?: string;
        merchantRequestId?: string;
      };
      if (!payload.ok || !payload.status) return;
      updatePaymentMeta(id, {
        mpesaStatus: payload.status,
        mpesaResultCode: payload.resultCode,
        mpesaResultDesc: payload.resultDesc,
        mpesaReceiptNumber: payload.mpesaReceiptNumber,
        mpesaMerchantRequestId: payload.merchantRequestId,
      });
    } catch {
      // Ignore sync network errors silently in context.
    }
  };

  const remove = (id: string) => setOrders((prev) => prev.filter((o) => o.id !== id));

  return (
    <OrdersContext.Provider value={{ orders, createOrder, updateStatus, updatePaymentMeta, syncMpesaPayment, remove }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
};
