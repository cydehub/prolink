import { useEffect, useState } from "react";
import { Search, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrders, Order } from "@/contexts/OrdersContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";

const statusColor: Record<string, string> = {
  pending: "bg-amber-500",
  processing: "bg-blue-500",
  shipped: "bg-indigo-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
};

export const AdminOrdersPage = () => {
  const { orders, updateStatus, syncMpesaPayment } = useOrders();
  const { formatPrice } = useAppSettings();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const viewing = viewingId ? orders.find((o) => o.id === viewingId) || null : null;

  useEffect(() => {
    const syncPending = async () => {
      const pendingIds = orders
        .filter((o) => o.payment === "mpesa" && o.paymentMeta?.mpesaCheckoutRequestId && o.paymentMeta?.mpesaStatus === "pending")
        .map((o) => o.id);

      if (pendingIds.length === 0) return;

      setSyncing(true);
      try {
        await Promise.all(pendingIds.map((id) => syncMpesaPayment(id)));
      } finally {
        setSyncing(false);
      }
    };

    const interval = setInterval(() => {
      void syncPending();
    }, 15000);

    void syncPending();

    return () => clearInterval(interval);
  }, [orders, syncMpesaPayment]);

  const filtered = orders.filter((o) => {
    if (filterStatus !== "all" && o.status !== filterStatus) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return o.id.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {filtered.length} of {orders.length} orders
          {syncing ? " · Syncing M-Pesa statuses..." : ""}
        </p>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID, customer name or phone..." className="pl-9" />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left p-3 font-bold">Order ID</th>
                <th className="text-left p-3 font-bold">Customer</th>
                <th className="text-left p-3 font-bold">Date</th>
                <th className="text-left p-3 font-bold">Items</th>
                <th className="text-right p-3 font-bold">Total</th>
                <th className="text-left p-3 font-bold">Payment</th>
                <th className="text-left p-3 font-bold">Status</th>
                <th className="text-right p-3 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center p-10 text-muted-foreground">No orders yet. Place a test order from the storefront.</td></tr>
              ) : filtered.map((o) => (
                <tr key={o.id} className="border-t hover:bg-muted/30">
                  <td className="p-3 font-mono font-bold">{o.id}</td>
                  <td className="p-3">
                    <div className="font-medium">{o.customer.name}</div>
                    <div className="text-xs text-muted-foreground">{o.customer.phone}</div>
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString("en-KE")}</td>
                  <td className="p-3">{o.items.length}</td>
                  <td className="p-3 text-right font-bold">{formatPrice(o.total)}</td>
                  <td className="p-3 text-xs uppercase">
                    <div>{o.payment}</div>
                    {o.payment === "mpesa" && o.paymentMeta?.mpesaStatus && (
                      <div className="text-[10px] normal-case text-muted-foreground">{o.paymentMeta.mpesaStatus}</div>
                    )}
                  </td>
                  <td className="p-3">
                    <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v as Order["status"])}>
                      <SelectTrigger className="h-8 w-32 text-xs">
                        <Badge className={statusColor[o.status] + " capitalize"}>{o.status}</Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-3 text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewingId(o.id)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewingId(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order {viewing?.id}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-muted/40 rounded-lg">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1">Customer</div>
                  <div className="font-bold">{viewing.customer.name}</div>
                  <div>{viewing.customer.phone}</div>
                  <div className="text-xs text-muted-foreground">{viewing.customer.email}</div>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1">Delivery</div>
                  <div>{viewing.customer.address}</div>
                  <div className="text-xs text-muted-foreground">{viewing.customer.town}, {viewing.customer.county}</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Items</div>
                {viewing.items.map((it) => (
                  <div key={it.product.id} className="flex gap-3 items-center p-2 border rounded-lg">
                    <div className="w-12 h-12 rounded-md product-img overflow-hidden shrink-0">
                      <img src={it.product.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm line-clamp-1">{it.product.name}</div>
                      <div className="text-xs text-muted-foreground">Qty {it.quantity} × {formatPrice(it.product.price)}</div>
                    </div>
                    <div className="font-bold">{formatPrice(it.product.price * it.quantity)}</div>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(viewing.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{formatPrice(viewing.delivery)}</span></div>
                <div className="flex justify-between text-base"><span className="font-bold">Total</span><span className="font-display font-extrabold text-primary">{formatPrice(viewing.total)}</span></div>
                <div className="flex justify-between text-xs text-muted-foreground pt-2"><span>Payment method</span><span className="uppercase font-bold">{viewing.payment}</span></div>
                {viewing.payment === "mpesa" && (
                  <>
                    <div className="flex justify-between text-xs"><span>M-Pesa status</span><span className="font-bold uppercase">{viewing.paymentMeta?.mpesaStatus || "pending"}</span></div>
                    {viewing.paymentMeta?.mpesaCheckoutRequestId && (
                      <div className="flex justify-between text-xs"><span>Checkout Request ID</span><span className="font-mono font-bold">{viewing.paymentMeta.mpesaCheckoutRequestId}</span></div>
                    )}
                    {viewing.paymentMeta?.mpesaReceiptNumber && (
                      <div className="flex justify-between text-xs"><span>Receipt</span><span className="font-mono font-bold">{viewing.paymentMeta.mpesaReceiptNumber}</span></div>
                    )}
                    {viewing.paymentMeta?.mpesaResultDesc && (
                      <div className="text-xs text-muted-foreground pt-1">{viewing.paymentMeta.mpesaResultDesc}</div>
                    )}
                    {viewing.paymentMeta?.mpesaCheckoutRequestId && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={async () => {
                          await syncMpesaPayment(viewing.id);
                        }}
                      >
                        Refresh M-Pesa Status
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
