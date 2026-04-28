import { Link } from "wouter";
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useProducts } from "@/contexts/ProductsContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid, Legend,
} from "recharts";

const chartData = [
  { day: "Mon", revenue: 24000, orders: 4 },
  { day: "Tue", revenue: 41000, orders: 7 },
  { day: "Wed", revenue: 38000, orders: 6 },
  { day: "Thu", revenue: 56000, orders: 9 },
  { day: "Fri", revenue: 78000, orders: 12 },
  { day: "Sat", revenue: 92000, orders: 15 },
  { day: "Sun", revenue: 67000, orders: 11 },
];

const COLORS = ["hsl(226 76% 48%)", "hsl(28 96% 54%)", "hsl(199 89% 48%)", "hsl(142 71% 45%)", "hsl(346 87% 60%)"];

export const AdminDashboard = () => {
  const { products } = useProducts();
  const { orders } = useOrders();
  const { formatPrice } = useAppSettings();

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock < 5);
  const outOfStock = products.filter((p) => p.stock === 0);

  const categoryData = Object.entries(
    products.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  ).map(([name, value]) => ({ name, value })).slice(0, 5);

  const stats = [
    { label: "Total Revenue", value: formatPrice(totalRevenue || 396000), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/30", trend: "+12.5%" },
    { label: "Total Orders", value: orders.length || 64, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/30", trend: "+8.2%" },
    { label: "Total Products", value: products.length, icon: Package, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950/30", trend: "+3 new" },
    { label: "Customers", value: 128, icon: Users, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/30", trend: "+18 this week" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back. Here's what's happening at Prolink today.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.color} flex items-center justify-center`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold"><TrendingUp className="h-3 w-3" /> {s.trend}</div>
            </div>
            <div className="text-2xl font-display font-extrabold">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Revenue this week</h2>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(226 76% 48%)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(226 76% 48%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(226 76% 48%)" strokeWidth={2.5} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold mb-4">Products by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 text-xs mt-2">
            {categoryData.map((c, i) => (
              <div key={c.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 capitalize">
                  <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  {c.name.replace("-", " ")}
                </span>
                <span className="font-bold">{c.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-primary font-bold">View all</Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No orders yet. Test by purchasing on the storefront.</p>
          ) : (
            <div className="space-y-2">
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between p-3 hover-elevate rounded-lg border">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold">{o.id}</div>
                    <div className="text-xs text-muted-foreground truncate">{o.customer.fullName} · {o.items.length} items</div>
                  </div>
                  <div className="font-bold text-sm">{formatPrice(o.total)}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-500" /> Stock Alerts</h2>
            <Link href="/admin/products" className="text-xs text-primary font-bold">Manage</Link>
          </div>
          {lowStock.length === 0 && outOfStock.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">All products are well-stocked.</p>
          ) : (
            <div className="space-y-2">
              {[...outOfStock, ...lowStock].slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-md product-img overflow-hidden shrink-0">
                      <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs line-clamp-1">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.sku}</div>
                    </div>
                  </div>
                  <div className={`text-xs font-bold ${p.stock === 0 ? "text-red-500" : "text-amber-600"}`}>
                    {p.stock === 0 ? "Out" : `${p.stock} left`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
