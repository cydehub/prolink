import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ShoppingCart, Heart, GitCompare, User, ChevronDown, Menu, X, Globe, Wallet, Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCompare } from "@/contexts/CompareContext";
import { useAuth } from "@/contexts/AuthContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";
import { AnnouncementBar } from "./AnnouncementBar";
import { MegaMenu } from "./MegaMenu";
import { SearchBar } from "./SearchBar";

export const Header = () => {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count: cartCount, subtotal } = useCart();
  const { count: wishCount } = useWishlist();
  const { count: compareCount } = useCompare();
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, currency, setCurrency, t, formatPrice } = useAppSettings();
  const { categories, profile } = useStoreContent();
  const [, setLocation] = useLocation();

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 border-b border-border">
      <AnnouncementBar />
      <div className="container mx-auto px-4 py-3 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center text-white font-extrabold font-display">
            {profile.logoText || "P"}
          </div>
          <div className="leading-tight">
            <div className="font-display text-xl font-extrabold tracking-tight">{profile.storeName}</div>
            <div className="text-[10px] text-muted-foreground -mt-0.5">{t("footer.tagline")}</div>
          </div>
        </Link>

        <div className="flex-1 hidden md:block">
          <SearchBar />
        </div>

        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden md:flex gap-1 h-10" data-testid="button-currency">
                <Wallet className="h-4 w-4" />
                <span className="text-xs font-medium">{currency === "KSH" ? "KSh" : "USD"}</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Currency</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setCurrency("KSH")}>Kenyan Shillings (KSh)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrency("USD")}>US Dollars (USD)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden md:flex gap-1 h-10" data-testid="button-language">
                <Globe className="h-4 w-4" />
                <span className="text-xs font-medium">{language === "en" ? "EN" : "SW"}</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Language</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setLanguage("en")}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage("sw")}>Kiswahili</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 relative" data-testid="button-account">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {isAuthenticated ? (
                <>
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-sm font-bold">{user?.name}</div>
                    <div className="text-xs text-muted-foreground">{user?.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/account")}>My Account</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/account/orders")}>Orders</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/wishlist")}>Wishlist</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>Sign out</DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuLabel>{t("nav.signInRegister")}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/login")}>Sign in</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/register")}>Create account</DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/wishlist">
            <Button variant="ghost" size="icon" className="h-10 w-10 relative hidden md:inline-flex" data-testid="button-wishlist">
              <Heart className="h-5 w-5" />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                  {wishCount}
                </span>
              )}
            </Button>
          </Link>

          <Link href="/compare">
            <Button variant="ghost" size="icon" className="h-10 w-10 relative hidden md:inline-flex" data-testid="button-compare">
              <GitCompare className="h-5 w-5" />
              {compareCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                  {compareCount}
                </span>
              )}
            </Button>
          </Link>

          <Link href="/cart">
            <Button variant="default" className="h-10 gap-2 rounded-full" data-testid="button-cart">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline text-xs font-bold">{cartCount}</span>
              <span className="hidden lg:inline text-xs font-medium opacity-90">· {formatPrice(subtotal)}</span>
            </Button>
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden h-10 w-10">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <div className="p-4 border-b">
                <SearchBar autoFocus />
              </div>
              <nav className="p-2">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2.5 rounded-lg hover-elevate text-sm font-medium"
                  >
                    {c.name}
                  </Link>
                ))}
                <div className="mt-3 border-t pt-3 px-3 space-y-1.5 text-sm">
                  <Link href="/blog" onClick={() => setMobileOpen(false)} className="block py-2">Blog</Link>
                  <Link href="/about" onClick={() => setMobileOpen(false)} className="block py-2">About</Link>
                  <Link href="/contact" onClick={() => setMobileOpen(false)} className="block py-2">Contact</Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-3 md:hidden">
        <SearchBar />
      </div>

      <div className="border-t border-border hidden md:block relative">
        <div className="container mx-auto px-4 flex items-center gap-1 h-11">
          <button
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((p) => !p)}
            className="flex items-center gap-2 px-3 h-full rounded-md hover-elevate text-sm font-bold text-primary"
            data-testid="button-mega-menu"
          >
            <Menu className="h-4 w-4" />
            {t("nav.allCategories")}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <Link href="/" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">{t("nav.home")}</Link>
          <Link href="/category/smartphones" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">Phones</Link>
          <Link href="/category/laptops" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">Laptops</Link>
          <Link href="/category/audio" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">Audio</Link>
          <Link href="/category/gaming" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">Gaming</Link>
          <Link href="/deals" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-bold text-accent">{t("nav.deals")}</Link>
          <Link href="/blog" className="px-3 h-full inline-flex items-center hover-elevate rounded-md text-sm font-medium">{t("nav.blog")}</Link>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <Phone className="h-3.5 w-3.5" />
            <a href={`tel:${profile.whatsapp}`} className="font-medium text-foreground hover:text-primary">{profile.phone}</a>
          </div>
        </div>
        {megaOpen && (
          <div onMouseLeave={() => setMegaOpen(false)}>
            <MegaMenu onClose={() => setMegaOpen(false)} />
          </div>
        )}
      </div>
    </header>
  );
};
