import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Smartphone, CreditCard, Truck, Building2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/contexts/CartContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useAuth } from "@/contexts/AuthContext";
import { useStoreContent } from "@/contexts/StoreContentContext";
import { useToast } from "@/hooks/use-toast";
import { MpesaDialog } from "@/components/MpesaDialog";

const counties = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Kakamega", "Meru", "Nyeri", "Machakos", "Kiambu", "Kajiado", "Kisii", "Garissa", "Malindi",
];

export const CheckoutPage = () => {
  const { items, subtotal, clearCart } = useCart();
  const { formatPrice } = useAppSettings();
  const { createOrder } = useOrders();
  const { user } = useAuth();
  const { profile } = useStoreContent();
  const { toast } = useToast();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "Nairobi",
    county: "Nairobi",
    notes: "",
  });
  const [payment, setPayment] = useState("mpesa");
  const [mpesaOpen, setMpesaOpen] = useState(false);
  const [done, setDone] = useState<{ reference: string; tx?: string } | null>(null);

  const delivery = form.county === "Nairobi" ? (subtotal > 50000 ? 0 : 300) : 600;
  const total = subtotal + delivery;

  if (items.length === 0 && !done) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
        <Link href="/" className="text-primary">Browse products</Link>
      </div>
    );
  }

  const placeOrder = (txCode?: string) => {
    const created = createOrder({
      items,
      customer: {
        name: form.fullName,
        phone: form.phone,
        email: form.email,
        county: form.county,
        town: form.city,
        address: form.address,
        notes: form.notes,
      },
      payment: payment as "mpesa" | "card" | "bank" | "cod",
      paymentMeta: payment === "mpesa" && txCode
        ? {
            mpesaCheckoutRequestId: txCode,
            mpesaStatus: "pending",
            mpesaResultDesc: "STK push sent. Awaiting Safaricom callback.",
          }
        : undefined,
      subtotal,
      delivery,
      total,
    });
    clearCart();
    setDone({ reference: created.reference, tx: txCode });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.address) {
      toast({ title: "Missing information", description: "Please fill all required fields." });
      return;
    }
    if (payment === "mpesa") setMpesaOpen(true);
    else placeOrder();
  };

  if (done) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center mb-4">
          <Check className="h-10 w-10" />
        </div>
        <h1 className="font-display text-3xl font-extrabold mb-2">Order Placed Successfully!</h1>
        <p className="text-muted-foreground mb-4">Thank you for shopping with Prolink. We will contact you shortly to confirm delivery.</p>
        <div className="bg-card border rounded-2xl p-5 text-left space-y-2 mb-6">
          <div className="flex justify-between"><span className="text-muted-foreground">Order ID</span><span className="font-mono font-bold">{done.reference}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">{formatPrice(total)}</span></div>
          {done.tx && (
            <div className="flex justify-between"><span className="text-muted-foreground">Checkout Request ID</span><span className="font-mono font-bold">{done.tx}</span></div>
          )}
        </div>
        <div className="flex gap-3 justify-center">
          <Link href="/"><Button>Continue Shopping</Button></Link>
          <Link href="/account"><Button variant="outline">View My Orders</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-6">
          {/* Delivery */}
          <section className="bg-card border border-card-border rounded-2xl p-5">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><Truck className="h-5 w-5 text-primary" /> Delivery Information</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Full name *</Label>
                <Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} data-testid="input-checkout-name" />
              </div>
              <div>
                <Label>Phone *</Label>
                <Input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="07XX XXX XXX" />
              </div>
              <div className="sm:col-span-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Label>Delivery address *</Label>
                <Input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Building, street, area" />
              </div>
              <div>
                <Label>City / Town *</Label>
                <Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <Label>County *</Label>
                <Select value={form.county} onValueChange={(v) => setForm({ ...form, county: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {counties.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>Order notes (optional)</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="bg-card border border-card-border rounded-2xl p-5">
            <h2 className="font-bold text-lg mb-4">Payment Method</h2>
            <RadioGroup value={payment} onValueChange={setPayment} className="space-y-3">
              {[
                { v: "mpesa", icon: Smartphone, label: "M-Pesa STK Push", desc: `Pay instantly via M-Pesa to ${profile.mpesaMerchant}`, color: "text-emerald-600" },
                { v: "card", icon: CreditCard, label: "Credit / Debit Card", desc: "Visa, Mastercard, Amex", color: "text-blue-600" },
                { v: "bank", icon: Building2, label: "Bank Transfer", desc: "KCB, Equity, Co-op direct deposit", color: "text-purple-600" },
                { v: "cod", icon: Truck, label: "Pay on Delivery", desc: "Cash on delivery (Nairobi only)", color: "text-amber-600" },
              ].map(({ v, icon: Icon, label, desc, color }) => (
                <label key={v} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer ${payment === v ? "border-primary bg-primary/5" : "border-border hover-elevate"}`}>
                  <RadioGroupItem value={v} id={`pay-${v}`} />
                  <Icon className={`h-5 w-5 ${color}`} />
                  <div className="flex-1">
                    <div className="font-bold text-sm">{label}</div>
                    <div className="text-xs text-muted-foreground">{desc}</div>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </section>
        </div>

        <aside className="bg-card border border-card-border rounded-2xl p-5 h-fit lg:sticky lg:top-32 space-y-4">
          <h2 className="font-bold text-lg">Your Order ({items.length})</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {items.map((it) => (
              <div key={it.product.id} className="flex gap-2 items-center text-sm">
                <div className="w-12 h-12 rounded-md product-img overflow-hidden shrink-0">
                  <img src={it.product.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium line-clamp-1">{it.product.name}</div>
                  <div className="text-xs text-muted-foreground">Qty {it.quantity}</div>
                </div>
                <div className="font-bold">{formatPrice(it.product.price * it.quantity)}</div>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-bold">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="font-bold">{delivery === 0 ? "Free" : formatPrice(delivery)}</span></div>
            <div className="flex justify-between text-base pt-2 border-t mt-2">
              <span className="font-bold">Total</span>
              <span className="font-display font-extrabold text-primary text-xl">{formatPrice(total)}</span>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full h-12" data-testid="button-place-order">
            {payment === "mpesa" ? "Pay with M-Pesa" : "Place Order"}
          </Button>
          <p className="text-[11px] text-muted-foreground text-center">By placing this order, you agree to our Terms of Service.</p>
        </aside>
      </form>

      <MpesaDialog
        open={mpesaOpen}
        onOpenChange={(o) => {
          setMpesaOpen(o);
        }}
        amount={total}
        reference={`PRO-${Date.now().toString().slice(-7)}`}
        onSuccess={(tx) => {
          setTimeout(() => {
            placeOrder(tx);
            setMpesaOpen(false);
          }, 1200);
        }}
      />
    </div>
  );
};
