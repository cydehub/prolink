import { Link, useLocation } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export const CartPage = () => {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();
  const { formatPrice } = useAppSettings();
  const [, setLocation] = useLocation();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const { toast } = useToast();

  const apply = () => {
    if (coupon.trim().toUpperCase() === "PROLINK10") {
      setDiscount(Math.round(subtotal * 0.1));
      toast({ title: "Coupon applied!", description: "10% discount applied to your order." });
    } else {
      toast({ title: "Invalid coupon", description: "Try PROLINK10 for 10% off." });
    }
  };

  const delivery = subtotal > 0 && subtotal < 50000 ? 300 : 0;
  const total = Math.max(0, subtotal - discount) + delivery;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-display font-extrabold mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-6">Discover great deals on smartphones, laptops and more.</p>
        <Link href="/">
          <Button size="lg">Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight mb-6">Shopping Cart ({items.length})</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.product.id} className="flex gap-4 p-4 bg-card border border-card-border rounded-2xl" data-testid={`cart-item-${it.product.slug}`}>
              <Link href={`/product/${it.product.slug}`} className="w-24 h-24 rounded-xl overflow-hidden product-img shrink-0">
                <img src={it.product.images[0]} alt={it.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${it.product.slug}`} className="font-bold text-sm hover:text-primary line-clamp-2">{it.product.name}</Link>
                <div className="text-xs text-muted-foreground mt-1">{it.product.brand} · SKU {it.product.sku}</div>
                <div className="flex items-center justify-between mt-3 gap-2 flex-wrap">
                  <div className="flex items-center border rounded-lg">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(it.product.id, it.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                    <span className="w-8 text-center text-sm font-bold">{it.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(it.product.id, it.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                  <div className="font-display font-extrabold text-primary">{formatPrice(it.product.price * it.quantity)}</div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(it.product.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          <Link href="/">
            <Button variant="outline" className="mt-2">Continue Shopping</Button>
          </Link>
        </div>

        <aside className="bg-card border border-card-border rounded-2xl p-5 h-fit lg:sticky lg:top-32">
          <h2 className="font-bold text-lg mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm border-b pb-3 mb-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span> <span className="font-bold">{formatPrice(subtotal)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600"><span>Discount</span> <span className="font-bold">-{formatPrice(discount)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span> <span className="font-bold">{delivery === 0 ? "Free" : formatPrice(delivery)}</span></div>
            <div className="text-xs text-muted-foreground pt-1">Free delivery on orders over KSh 50,000</div>
          </div>
          <div className="flex justify-between items-baseline mb-4">
            <span className="font-bold">Total</span>
            <span className="font-display text-2xl font-extrabold text-primary">{formatPrice(total)}</span>
          </div>
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon (try PROLINK10)" className="pl-9 h-10" />
            </div>
            <Button variant="outline" onClick={apply}>Apply</Button>
          </div>
          <Button size="lg" className="w-full gap-2 h-12" onClick={() => setLocation("/checkout")} data-testid="button-checkout">
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </Button>
        </aside>
      </div>
    </div>
  );
};
