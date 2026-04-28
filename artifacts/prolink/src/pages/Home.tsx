import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Truck, Shield, Headphones, RefreshCw, Smartphone, Laptop, Headphones as HpIcon, Gamepad2, Watch, Camera, Cable, Tv, HardDrive, Tablet } from "lucide-react";
import * as Lucide from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductSection } from "@/components/product/ProductSection";
import { useProducts } from "@/contexts/ProductsContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { categories, brands } from "@/data/categories";

const heroSlides = [
  {
    badge: "New Arrival",
    title: "iPhone 15 Pro Max",
    subtitle: "Forged in titanium. Powered by A17 Pro.",
    cta: "Shop iPhones",
    href: "/category/smartphones?sub=iphone",
    bg: "linear-gradient(135deg, hsl(226 76% 48%) 0%, hsl(240 76% 30%) 100%)",
    image: "iPhone 15 Pro Max",
  },
  {
    badge: "Hot Deal",
    title: "MacBook Air M2",
    subtitle: "Save KSh 20,000 — limited time only.",
    cta: "Grab the deal",
    href: "/product/macbook-air-m2",
    bg: "linear-gradient(135deg, hsl(28 96% 54%) 0%, hsl(14 96% 40%) 100%)",
    image: "MacBook Air M2",
  },
  {
    badge: "Gaming Zone",
    title: "PlayStation 5 Slim",
    subtitle: "Stunning games. Lightning-fast SSD.",
    cta: "Enter Gaming",
    href: "/category/gaming",
    bg: "linear-gradient(135deg, hsl(199 89% 48%) 0%, hsl(226 76% 48%) 100%)",
    image: "PlayStation 5 Slim",
  },
];

const heroSvg = (label: string) => {
  const enc = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.05"/></linearGradient></defs><rect width="600" height="600" rx="60" fill="url(#g)"/><text x="300" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="42" font-weight="800" fill="#ffffff" opacity="0.9">${label}</text></svg>`,
  );
  return `data:image/svg+xml;utf8,${enc}`;
};

export const HomePage = () => {
  const { products } = useProducts();
  const { t } = useAppSettings();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), 6000);
    return () => clearInterval(i);
  }, []);

  const phones = products.filter((p) => p.category === "smartphones");
  const laptops = products.filter((p) => p.category === "laptops");
  const audio = products.filter((p) => p.category === "audio");
  const gaming = products.filter((p) => p.category === "gaming");
  const accessories = products.filter((p) => p.category === "accessories" && p.price < 5000);
  const newArrivals = Array.from(new Map([...products.filter((p) => p.badge === "New"), ...products.slice(0, 8)].map((p) => [p.id, p])).values()).slice(0, 10);
  const clearance = products.filter((p) => p.oldPrice).sort((a, b) => (b.oldPrice! - b.price) - (a.oldPrice! - a.price));

  return (
    <div>
      {/* Hero */}
      <section className="container mx-auto px-4 pt-6">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 relative rounded-3xl overflow-hidden h-[320px] md:h-[420px]" style={{ background: heroSlides[slide].bg }}>
            <div className="absolute inset-0 grid grid-cols-2 items-center px-8 md:px-12 text-white">
              <div className="space-y-4 z-10">
                <span className="inline-block bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">{heroSlides[slide].badge}</span>
                <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">{heroSlides[slide].title}</h1>
                <p className="text-sm md:text-base opacity-90 max-w-md">{heroSlides[slide].subtitle}</p>
                <Link href={heroSlides[slide].href}>
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-bold gap-2">
                    {heroSlides[slide].cta} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="hidden md:flex items-center justify-center">
                <img src={heroSvg(heroSlides[slide].image)} alt="" className="w-full max-w-md drop-shadow-2xl" />
              </div>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlide(i)}
                  className={`h-1.5 rounded-full transition-all ${i === slide ? "w-8 bg-white" : "w-1.5 bg-white/40"}`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4">
            <div className="relative rounded-3xl overflow-hidden gradient-accent text-white p-5 flex flex-col justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wide font-bold opacity-90">Limited Time</div>
                <div className="font-display text-xl font-extrabold mt-1">Up to 30% off</div>
                <div className="text-sm opacity-90">Audio gear & accessories</div>
              </div>
              <Link href="/category/audio" className="text-sm font-bold inline-flex items-center gap-1">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative rounded-3xl overflow-hidden bg-card border border-card-border p-5 flex flex-col justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wide font-bold text-primary">Trending</div>
                <div className="font-display text-xl font-extrabold mt-1">Smartwatches</div>
                <div className="text-sm text-muted-foreground">Apple, Samsung & more</div>
              </div>
              <Link href="/category/smartwatches" className="text-sm font-bold inline-flex items-center gap-1 text-primary">
                Browse <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Truck, title: "Countrywide Delivery", desc: "Same-day in Nairobi" },
            { icon: Shield, title: "Genuine Products", desc: "Manufacturer warranty" },
            { icon: Headphones, title: "24/7 Support", desc: "Call or WhatsApp us" },
            { icon: RefreshCw, title: "7-Day Returns", desc: "Hassle-free policy" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3 p-4 bg-card border border-card-border rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{title}</div>
                <div className="text-xs text-muted-foreground truncate">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-4">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">{t("label.topCategories")}</h2>
            <p className="text-sm text-muted-foreground mt-1">Shop by what you love</p>
          </div>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {categories.map((c) => {
            const IconComp = (Lucide as any)[c.icon] || Lucide.Tag;
            return (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="group flex flex-col items-center gap-2 p-3 bg-card border border-card-border rounded-2xl hover-elevate"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                  <IconComp className="h-6 w-6" />
                </div>
                <span className="text-xs font-bold text-center leading-tight">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <ProductSection title="Hot Smartphone Deals" subtitle="Latest releases from top brands" products={phones} viewAllHref="/category/smartphones" accent />
      <ProductSection title="Laptop Deals" subtitle="From students to pros" products={laptops} viewAllHref="/category/laptops" />

      <section className="container mx-auto px-4 py-4">
        <div className="rounded-3xl gradient-hero text-white p-8 md:p-12 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-90 mb-2">Pay with M-Pesa</div>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-3">Instant. Secure. Lipa na M-Pesa.</h2>
            <p className="opacity-90 mb-5 max-w-md">
              Pay for your order with M-Pesa STK Push. Just enter your number, approve on your phone, and we'll dispatch immediately.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/category/smartphones">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-bold">Start Shopping</Button>
              </Link>
              <a href="https://wa.me/254712345678" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 hover:text-white">
                  Order on WhatsApp
                </Button>
              </a>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[{ k: "10K+", v: "Happy customers" }, { k: "50+", v: "Trusted brands" }, { k: "47", v: "Counties served" }].map((s) => (
              <div key={s.k} className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                <div className="font-display text-2xl md:text-3xl font-extrabold">{s.k}</div>
                <div className="text-xs opacity-90 mt-1">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductSection title="Audio Best Sellers" subtitle="Headphones, earbuds, speakers" products={audio} viewAllHref="/category/audio" />
      <ProductSection title="Gaming Zone" subtitle="Consoles, controllers and games" products={gaming} viewAllHref="/category/gaming" accent />
      <ProductSection title="Accessories Under KSh 5,000" subtitle="Pocket-friendly add-ons" products={accessories} viewAllHref="/category/accessories" />
      <ProductSection title="New Arrivals" subtitle="Fresh from the warehouse" products={newArrivals} viewAllHref="/category/smartphones" />
      <ProductSection title="Clearance Deals" subtitle="Biggest savings on selected products" products={clearance} viewAllHref="/deals" />

      {/* Brands */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Top Brands</h2>
            <p className="text-sm text-muted-foreground mt-1">Authorized dealer for all major brands</p>
          </div>
          <Link href="/category/smartphones" className="text-sm font-bold text-primary inline-flex items-center gap-1">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-3">
          {brands.slice(0, 14).map((b) => (
            <div key={b} className="bg-card border border-card-border rounded-xl h-20 flex items-center justify-center font-display font-extrabold text-foreground hover-elevate cursor-pointer">
              {b}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
