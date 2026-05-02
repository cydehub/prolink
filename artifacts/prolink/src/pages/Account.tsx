import { useState } from "react";
import { Link, useLocation } from "wouter";
import { User, Package, Heart, MapPin, LogOut, Settings, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export const AccountPage = () => {
  const { user, logout } = useAuth();
  const { orders } = useOrders();
  const { formatPrice } = useAppSettings();
  const [, setLocation] = useLocation();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-display font-extrabold mb-2">Sign in to view your account</h1>
        <p className="text-muted-foreground mb-6">Track orders, save addresses and more.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login"><Button size="lg">Sign In</Button></Link>
          <Link href="/register"><Button size="lg" variant="outline">Create Account</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="bg-card border border-card-border rounded-2xl p-5 h-fit">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full gradient-hero text-white flex items-center justify-center font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold truncate">{user.name}</div>
              <div className="text-xs text-muted-foreground truncate">{user.email}</div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => { logout(); setLocation("/"); }}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </aside>

        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders" className="gap-2"><Package className="h-4 w-4" /> Orders</TabsTrigger>
            <TabsTrigger value="profile" className="gap-2"><User className="h-4 w-4" /> Profile</TabsTrigger>
            <TabsTrigger value="addresses" className="gap-2"><MapPin className="h-4 w-4" /> Addresses</TabsTrigger>
            <TabsTrigger value="settings" className="gap-2"><Settings className="h-4 w-4" /> Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-4">
            {orders.length === 0 ? (
              <div className="bg-card border rounded-2xl p-10 text-center">
                <Package className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <h3 className="font-bold mb-1">No orders yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Start shopping and track your orders here.</p>
                <Link href="/"><Button>Start Shopping</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="bg-card border rounded-2xl p-5">
                    <div className="flex justify-between items-start gap-3 flex-wrap mb-3">
                      <div>
                        <div className="font-mono font-bold text-sm">{o.id}</div>
                        <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString("en-KE")}</div>
                      </div>
                      <Badge className="capitalize">{o.status}</Badge>
                    </div>
                    <div className="space-y-2">
                      {o.items.map((it) => (
                        <div key={it.product.id} className="flex gap-3 items-center text-sm">
                          <div className="w-12 h-12 rounded-md overflow-hidden product-img shrink-0">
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
                    <div className="border-t mt-3 pt-3 flex justify-between text-sm">
                      <span className="text-muted-foreground">Total ({o.payment.toUpperCase()})</span>
                      <span className="font-display font-extrabold text-primary">{formatPrice(o.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile" className="mt-4">
            <div className="bg-card border rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3"><User className="h-5 w-5 text-primary" /><div><div className="text-xs text-muted-foreground">Full name</div><div className="font-bold">{user.name}</div></div></div>
              <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary" /><div><div className="text-xs text-muted-foreground">Email</div><div className="font-bold">{user.email}</div></div></div>
              <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary" /><div><div className="text-xs text-muted-foreground">Phone</div><div className="font-bold">{user.phone || "Not set"}</div></div></div>
            </div>
          </TabsContent>
          <TabsContent value="addresses" className="mt-4">
            <div className="bg-card border rounded-2xl p-10 text-center text-muted-foreground">
              Saved addresses appear here after your first delivery.
            </div>
          </TabsContent>
          <TabsContent value="settings" className="mt-4">
            <div className="bg-card border rounded-2xl p-6 space-y-3">
              <h3 className="font-bold">Notifications</h3>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="rounded" /> Email me about deals and offers</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="rounded" /> SMS notifications for order updates</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="rounded" /> Newsletter subscription</label>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
