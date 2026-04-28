# Prolink — Kenyan Electronics eCommerce

A frontend-only React + Vite + Tailwind v4 + shadcn/ui storefront with a full admin panel. Single artifact (free tier).

## Stack
- React 18 + Vite 7 + TypeScript
- Tailwind CSS v4 + shadcn/ui components
- Wouter for routing, React Query for caching, Framer Motion, Lucide icons, Recharts
- All data is client-side: products & orders persist in **localStorage**
- No backend, no real payment gateway — M-Pesa STK push is **simulated** for demo

## Artifact
- `artifacts/prolink/` (id: `artifacts/prolink`, port `19134`, previewPath `/`)

## Brand
- **Primary:** Deep electric blue `hsl(226 76% 48%)`
- **Accent:** Bright orange `hsl(28 96% 54%)`
- **Fonts:** Plus Jakarta Sans (display), Inter (body)
- Footer: "© 2026 Prolink. All Rights Reserved."

## Features
**Storefront**
- Home with hero slider, categories, deals, brands, testimonials
- Category pages with filters (brand, price, rating, stock, sub-category) + sort
- Product detail page with gallery, variants, specs, tabs, related products
- Live search bar with suggestions, dedicated search results page
- Cart, Wishlist, Compare (table view), Checkout
- Bilingual EN/SW + currency switcher KSh/USD (USD rate: 130)
- Customer login/register with mock Google sign-in
- Account page with orders history (from localStorage)
- Blog (5 articles), Deals, About, Contact, Shipping, Warranty, Privacy, Terms
- M-Pesa STK Push simulation: phone → sending → PIN → verifying → success (Q-code)
- Floating WhatsApp button (0712 345 678) and AI chatbot assistant
- Mobile bottom nav

**Admin Panel** (`/admin`)
- Mobile-number + password login (no Google)
- Pre-seeded admin: phone `0750091877` / password `Arafat6r1`
- Dashboard with stats, revenue chart, category pie, recent orders, stock alerts
- Products: full CRUD with working "Add Product" dialog (placeholder image fallback)
- Bulk Import: CSV paste/upload with **Force Import** toggle that skips validation
- Orders: live list, status updates, detail dialog
- Customers, Categories, Coupons, Banners, Blog, Settings (read/edit basic)

## Important Numbers
- M-Pesa merchant: **0116210895** (display only, simulated)
- WhatsApp/Sales: **+254 712 345 678**
- Email: **sales@prolink.co.ke**

## File Structure
```
artifacts/prolink/src/
├── App.tsx                  # Routes + provider tree
├── index.css                # Theme tokens + gradients
├── main.tsx
├── data/
│   ├── categories.ts        # 10 categories + brands
│   ├── products.ts          # ~50 sample products with SVG placeholder images
│   └── blog.ts              # 5 blog posts
├── lib/
│   ├── i18n.ts              # EN/SW dictionary
│   ├── queryClient.ts
│   └── utils.ts
├── contexts/                # 8 React contexts (settings, auth, cart, etc.)
├── components/
│   ├── layout/              # Header, Footer, MegaMenu, Layout, etc.
│   ├── product/             # ProductCard, QuickViewDialog, ProductSection
│   ├── ui/                  # shadcn/ui primitives
│   ├── AIAssistant.tsx
│   ├── MpesaDialog.tsx
│   └── WhatsAppFloat.tsx
└── pages/
    ├── Home / Category / Product / Cart / Checkout / Wishlist / Compare
    ├── Login / Register / Account / Search / Deals / Blog / BlogPost
    ├── Static.tsx (About, Contact, Shipping, Warranty, Privacy, Terms)
    └── admin/
        ├── AdminLogin / AdminLayout / Dashboard / Products / BulkImport
        ├── Orders / Misc.tsx (Categories, Customers, Coupons, Banners, Blog, Settings)
```

## How to test
- Storefront: `/`
- Admin login: `/admin/login` (use `0750091877` / `Arafat6r1`)
- Add a product: Admin → Products → "Add Product"
- Bulk import: Admin → Bulk Import → paste CSV → toggle "Force Import" to skip validation
- M-Pesa demo: Add to cart → Checkout → choose M-Pesa → STK push flow
