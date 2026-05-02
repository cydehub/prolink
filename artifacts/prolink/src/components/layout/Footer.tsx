import { Link } from "wouter";
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useStoreContent } from "@/contexts/StoreContentContext";

export const Footer = () => {
  const { toast } = useToast();
  const { profile } = useStoreContent();
  const subscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = (e.currentTarget.elements.namedItem("email") as HTMLInputElement)?.value;
    if (input) toast({ title: "Subscribed!", description: `${input} has been added to our newsletter.` });
    e.currentTarget.reset();
  };
  return (
    <footer className="bg-sidebar text-sidebar-foreground mt-12">
      <div className="border-b border-sidebar-border">
        <div className="container mx-auto px-4 py-10 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <h3 className="font-display text-2xl font-extrabold mb-1">Subscribe & Save</h3>
            <p className="text-sm text-sidebar-foreground/75">
              Get exclusive deals on smartphones, laptops, and the latest tech in Kenya. No spam.
            </p>
          </div>
          <form onSubmit={subscribe} className="flex gap-2">
            <Input
              name="email"
              type="email"
              required
              placeholder="Enter your email address"
              className="bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/60 h-12"
            />
            <Button type="submit" size="lg" className="bg-accent hover:bg-accent text-accent-foreground rounded-md">Subscribe</Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center text-white font-extrabold font-display">{profile.logoText || "P"}</div>
            <span className="font-display text-xl font-extrabold text-white">{profile.storeName}</span>
          </Link>
          <p className="text-sm text-sidebar-foreground/75 mb-4 max-w-sm">
            Kenya's smart electronics store. Genuine products, countrywide delivery, M-Pesa payments and warranty support.
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" /> {profile.address}</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /> {profile.phone}</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-accent" /> {profile.salesEmail}</li>
            <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> Mon-Sat, 8:30 AM - 6:30 PM</li>
          </ul>
          <div className="flex gap-2 mt-4">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" aria-label="social" className="w-9 h-9 rounded-full bg-sidebar-accent hover-elevate flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/category/smartphones" className="hover:text-white">Smartphones</Link></li>
            <li><Link href="/category/laptops" className="hover:text-white">Laptops</Link></li>
            <li><Link href="/category/tablets" className="hover:text-white">Tablets</Link></li>
            <li><Link href="/category/audio" className="hover:text-white">Audio</Link></li>
            <li><Link href="/category/gaming" className="hover:text-white">Gaming</Link></li>
            <li><Link href="/category/accessories" className="hover:text-white">Accessories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/account" className="hover:text-white">My Account</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">Orders</Link></li>
            <li><Link href="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/compare" className="hover:text-white">Compare</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
            <li><Link href="/login" className="hover:text-white">Sign in</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3">Help</h4>
          <ul className="space-y-2 text-sm text-sidebar-foreground/80">
            <li><Link href="/about" className="hover:text-white">About Prolink</Link></li>
            <li><Link href="/shipping" className="hover:text-white">Delivery & Shipping</Link></li>
            <li><Link href="/warranty" className="hover:text-white">Warranty</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-sidebar-foreground/70">
          <div>© 2026 Prolink. All Rights Reserved.</div>
          <div className="flex items-center gap-4">
            <span>Pay with: M-Pesa · Visa · Mastercard · Bank Transfer</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
