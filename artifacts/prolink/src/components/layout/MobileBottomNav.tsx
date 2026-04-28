import { Link, useLocation } from "wouter";
import { Home, Grid3x3, Search, User, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export const MobileBottomNav = () => {
  const [location] = useLocation();
  const { count } = useCart();
  const item = "flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium flex-1";
  const active = "text-primary";
  const inactive = "text-muted-foreground";
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t border-border z-30">
      <nav className="flex items-stretch h-14 px-1">
        <Link href="/" className={`${item} ${location === "/" ? active : inactive}`}>
          <Home className="h-5 w-5" /> Home
        </Link>
        <Link href="/category/smartphones" className={`${item} ${location.startsWith("/category") ? active : inactive}`}>
          <Grid3x3 className="h-5 w-5" /> Shop
        </Link>
        <Link href="/search" className={`${item} ${location.startsWith("/search") ? active : inactive}`}>
          <Search className="h-5 w-5" /> Search
        </Link>
        <Link href="/account" className={`${item} ${location.startsWith("/account") || location.startsWith("/login") ? active : inactive}`}>
          <User className="h-5 w-5" /> Account
        </Link>
        <Link href="/cart" className={`${item} relative ${location === "/cart" ? active : inactive}`}>
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-2 bg-accent text-accent-foreground text-[9px] font-bold rounded-full min-w-[16px] h-[16px] px-1 flex items-center justify-center">{count}</span>
            )}
          </div>
          Cart
        </Link>
      </nav>
    </div>
  );
};
