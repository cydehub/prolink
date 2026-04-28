import { ReactNode } from "react";
import { Link, useLocation, Redirect } from "wouter";
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, Image as ImgIcon,
  Upload, FileText, Settings, LogOut, Store, Bell, Search, Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/import", label: "Bulk Import", icon: Upload },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/banners", label: "Banners", icon: ImgIcon },
  { href: "/admin/blog", label: "Blog Posts", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { admin, logout } = useAdminAuth();
  const [loc, setLocation] = useLocation();

  if (!admin) return <Redirect to="/admin/login" />;

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <aside className="hidden lg:flex w-64 bg-card border-r border-card-border flex-col fixed h-screen">
        <Link href="/admin" className="flex items-center gap-2 px-5 h-16 border-b">
          <div className="w-9 h-9 rounded-xl gradient-hero text-white flex items-center justify-center font-display font-extrabold">P</div>
          <div>
            <div className="font-display font-extrabold leading-tight">Prolink</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Admin</div>
          </div>
        </Link>
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {nav.map((n) => {
            const active = loc === n.href || (n.href !== "/admin" && loc.startsWith(n.href));
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "text-foreground hover-elevate"
                }`}
                data-testid={`admin-nav-${n.label.toLowerCase().replace(" ", "-")}`}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-3 mb-2 px-2">
            <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">A</div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">Administrator</div>
              <div className="text-xs text-muted-foreground truncate">{admin.phone}</div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => { logout(); setLocation("/admin/login"); }}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b h-16 flex items-center px-4 md:px-6 gap-4">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search admin..." className="pl-9 h-9" />
          </div>
          <Button variant="ghost" size="icon"><Bell className="h-4 w-4" /></Button>
          <Link href="/"><Button variant="outline" size="sm" className="gap-1.5"><Store className="h-4 w-4" /> View Store</Button></Link>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};
