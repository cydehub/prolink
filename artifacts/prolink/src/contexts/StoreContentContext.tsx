import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import {
  categories as seedCategories,
  brands as seedBrands,
  type Category,
  type SubCategory,
} from "@/data/categories";
import { blogPosts as seedBlogPosts, type BlogPost } from "@/data/blog";

export interface BannerItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  bg: string;
  image: string;
}

export interface CouponItem {
  id: string;
  code: string;
  desc: string;
  status: "active" | "expired";
  uses: number;
}

interface StoreProfile {
  storeName: string;
  tagline: string;
  logoText: string;
  salesEmail: string;
  phone: string;
  whatsapp: string;
  address: string;
  mpesaMerchant: string;
  mpesaName: string;
}

interface StoreContentContextValue {
  categories: Category[];
  brands: string[];
  blogPosts: BlogPost[];
  banners: BannerItem[];
  coupons: CouponItem[];
  profile: StoreProfile;
  addCategory: (name: string) => { ok: true } | { ok: false; error: string };
  addBrand: (name: string) => { ok: true } | { ok: false; error: string };
  removeBrand: (name: string) => void;
  addBlogPost: (post: Omit<BlogPost, "slug"> & { slug?: string }) => { ok: true; slug: string } | { ok: false; error: string };
  removeBlogPost: (slug: string) => void;
  addBanner: (banner: Omit<BannerItem, "id">) => void;
  updateBanner: (id: string, patch: Partial<Omit<BannerItem, "id">>) => void;
  removeBanner: (id: string) => void;
  addCoupon: (coupon: Omit<CouponItem, "id" | "uses">) => { ok: true } | { ok: false; error: string };
  removeCoupon: (id: string) => void;
  updateProfile: (patch: Partial<StoreProfile>) => void;
}

const StoreContentContext = createContext<StoreContentContextValue | null>(null);

const CATEGORIES_KEY = "prolink:content:categories";
const BRANDS_KEY = "prolink:content:brands";
const BLOG_KEY = "prolink:content:blog";
const BANNERS_KEY = "prolink:content:banners";
const COUPONS_KEY = "prolink:content:coupons";
const PROFILE_KEY = "prolink:content:profile";

const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: "bn-iphone",
    badge: "New Arrival",
    title: "iPhone 15 Pro Max",
    subtitle: "Forged in titanium. Powered by A17 Pro.",
    cta: "Shop iPhones",
    href: "/category/smartphones?sub=iphone",
    bg: "linear-gradient(135deg, hsl(226 76% 48%) 0%, hsl(240 76% 30%) 100%)",
    image: "iPhone 15 Pro Max",
  },
  {
    id: "bn-macbook",
    badge: "Hot Deal",
    title: "MacBook Air M2",
    subtitle: "Save KSh 20,000 — limited time only.",
    cta: "Grab the deal",
    href: "/product/macbook-air-m2",
    bg: "linear-gradient(135deg, hsl(28 96% 54%) 0%, hsl(14 96% 40%) 100%)",
    image: "MacBook Air M2",
  },
  {
    id: "bn-ps5",
    badge: "Gaming Zone",
    title: "PlayStation 5 Slim",
    subtitle: "Stunning games. Lightning-fast SSD.",
    cta: "Enter Gaming",
    href: "/category/gaming",
    bg: "linear-gradient(135deg, hsl(199 89% 48%) 0%, hsl(226 76% 48%) 100%)",
    image: "PlayStation 5 Slim",
  },
];

const DEFAULT_COUPONS: CouponItem[] = [
  { id: "cp-1", code: "PROLINK10", desc: "10% off all orders", uses: 142, status: "active" },
  { id: "cp-2", code: "FREESHIP", desc: "Free delivery in Nairobi", uses: 87, status: "active" },
  { id: "cp-3", code: "WELCOME5", desc: "5% off for new customers", uses: 213, status: "active" },
  { id: "cp-4", code: "MPESA200", desc: "KSh 200 off M-Pesa orders", uses: 64, status: "expired" },
];

const DEFAULT_PROFILE: StoreProfile = {
  storeName: "Prolink",
  tagline: "Kenya's premier electronics destination",
  logoText: "P",
  salesEmail: "sales@prolink.co.ke",
  phone: "0712 345 678",
  whatsapp: "+254712345678",
  address: "Tom Mboya Street, Nairobi CBD",
  mpesaMerchant: "0116210895",
  mpesaName: "Prolink Merchant",
};

const safeRead = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

const makeCover = (label: string) => {
  const enc = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3fcf"/><stop offset="1" stop-color="#0b1d8a"/></linearGradient></defs><rect width="1200" height="600" fill="url(#g)"/><text x="600" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="72" font-weight="800" fill="#fff">${label}</text></svg>`,
  );
  return `data:image/svg+xml;utf8,${enc}`;
};

export const StoreContentProvider = ({ children }: { children: ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>(() => safeRead(CATEGORIES_KEY, seedCategories));
  const [brands, setBrands] = useState<string[]>(() => safeRead(BRANDS_KEY, seedBrands));
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => safeRead(BLOG_KEY, seedBlogPosts));
  const [banners, setBanners] = useState<BannerItem[]>(() => safeRead(BANNERS_KEY, DEFAULT_BANNERS));
  const [coupons, setCoupons] = useState<CouponItem[]>(() => safeRead(COUPONS_KEY, DEFAULT_COUPONS));
  const [profile, setProfile] = useState<StoreProfile>(() => safeRead(PROFILE_KEY, DEFAULT_PROFILE));

  useEffect(() => localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem(BRANDS_KEY, JSON.stringify(brands)), [brands]);
  useEffect(() => localStorage.setItem(BLOG_KEY, JSON.stringify(blogPosts)), [blogPosts]);
  useEffect(() => localStorage.setItem(BANNERS_KEY, JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem(COUPONS_KEY, JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)), [profile]);

  const value = useMemo<StoreContentContextValue>(
    () => ({
      categories,
      brands,
      blogPosts,
      banners,
      coupons,
      profile,
      addCategory: (name) => {
        const clean = name.trim();
        if (!clean) return { ok: false, error: "Category name is required." };
        const slug = slugify(clean);
        if (!slug) return { ok: false, error: "Invalid category name." };
        if (categories.some((c) => c.slug === slug)) return { ok: false, error: "Category already exists." };
        const newCategory: Category = {
          name: clean,
          slug,
          icon: "Tag",
          subcategories: [] as SubCategory[],
        };
        setCategories((prev) => [...prev, newCategory]);
        return { ok: true };
      },
      addBrand: (name) => {
        const clean = name.trim();
        if (!clean) return { ok: false, error: "Brand name is required." };
        if (brands.some((b) => b.toLowerCase() === clean.toLowerCase())) {
          return { ok: false, error: "Brand already exists." };
        }
        setBrands((prev) => [...prev, clean]);
        return { ok: true };
      },
      removeBrand: (name) => {
        setBrands((prev) => prev.filter((b) => b !== name));
      },
      addBlogPost: (post) => {
        const title = post.title.trim();
        if (!title) return { ok: false, error: "Post title is required." };
        const rawSlug = post.slug?.trim() || slugify(title);
        const uniqueSlug = blogPosts.some((p) => p.slug === rawSlug) ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
        const entry: BlogPost = {
          slug: uniqueSlug,
          title,
          excerpt: post.excerpt.trim(),
          content: post.content,
          author: post.author.trim() || "Prolink Team",
          date: post.date.trim() || new Date().toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" }),
          readTime: post.readTime.trim() || "5 min read",
          cover: post.cover.trim() || makeCover(title),
          category: post.category.trim() || "General",
        };
        setBlogPosts((prev) => [entry, ...prev]);
        return { ok: true, slug: uniqueSlug };
      },
      removeBlogPost: (slug) => setBlogPosts((prev) => prev.filter((p) => p.slug !== slug)),
      addBanner: (banner) => {
        setBanners((prev) => [{ id: `bn-${Date.now()}`, ...banner }, ...prev]);
      },
      updateBanner: (id, patch) => {
        setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
      },
      removeBanner: (id) => setBanners((prev) => prev.filter((b) => b.id !== id)),
      addCoupon: (coupon) => {
        const code = coupon.code.trim().toUpperCase();
        if (!code) return { ok: false, error: "Coupon code is required." };
        if (coupons.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
          return { ok: false, error: "Coupon already exists." };
        }
        setCoupons((prev) => [{ id: `cp-${Date.now()}`, code, desc: coupon.desc, status: coupon.status, uses: 0 }, ...prev]);
        return { ok: true };
      },
      removeCoupon: (id) => setCoupons((prev) => prev.filter((c) => c.id !== id)),
      updateProfile: (patch) => setProfile((prev) => ({ ...prev, ...patch })),
    }),
    [categories, brands, blogPosts, banners, coupons, profile],
  );

  return <StoreContentContext.Provider value={value}>{children}</StoreContentContext.Provider>;
};

export const useStoreContent = () => {
  const ctx = useContext(StoreContentContext);
  if (!ctx) throw new Error("useStoreContent must be used within StoreContentProvider");
  return ctx;
};
