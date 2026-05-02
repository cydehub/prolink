import { useMemo, useState, useEffect } from "react";
import { useRoute, Link, useSearch } from "wouter";
import { ChevronRight, SlidersHorizontal, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ProductCard } from "@/components/product/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";

const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
];

export const CategoryPage = () => {
  const [, params] = useRoute("/category/:slug");
  const search = useSearch();
  const subParam = new URLSearchParams(search).get("sub");
  const slug = params?.slug || "";
  const { products } = useProducts();
  const { formatPrice } = useAppSettings();
  const { categories } = useStoreContent();

  const category = categories.find((c) => c.slug === slug);
  const allInCat = useMemo(() => products.filter((p) => p.category === slug), [products, slug]);

  const brands = Array.from(new Set(allInCat.map((p) => p.brand))).sort();
  const maxPrice = Math.max(0, ...allInCat.map((p) => p.price));

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice || 100000]);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("popular");
  const [activeSub, setActiveSub] = useState<string | null>(subParam);

  useEffect(() => {
    setSelectedBrands([]);
    setPriceRange([0, maxPrice || 100000]);
    setMinRating(0);
    setInStockOnly(false);
    setActiveSub(subParam);
  }, [slug, maxPrice, subParam]);

  const filtered = useMemo(() => {
    let list = allInCat;
    if (activeSub) list = list.filter((p) => p.subcategory === activeSub);
    if (selectedBrands.length) list = list.filter((p) => selectedBrands.includes(p.brand));
    list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
      case "new": list = [...list].sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0)); break;
      case "discount":
        list = [...list].sort((a, b) => {
          const ad = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
          const bd = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
          return bd - ad;
        });
        break;
    }
    return list;
  }, [allInCat, selectedBrands, priceRange, minRating, inStockOnly, sort, activeSub]);

  const FilterPanel = () => (
    <div className="space-y-6">
      {category?.subcategories && (
        <div>
          <h3 className="font-bold text-sm mb-3">Sub-Categories</h3>
          <div className="space-y-1.5">
            <button
              onClick={() => setActiveSub(null)}
              className={`block w-full text-left text-sm px-2 py-1.5 rounded-md ${!activeSub ? "bg-primary/10 text-primary font-bold" : "hover-elevate"}`}
            >
              All {category.name}
            </button>
            {category.subcategories.map((s) => (
              <button
                key={s.slug}
                onClick={() => setActiveSub(s.slug)}
                className={`block w-full text-left text-sm px-2 py-1.5 rounded-md ${activeSub === s.slug ? "bg-primary/10 text-primary font-bold" : "hover-elevate"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-bold text-sm mb-3">Brand</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {brands.map((b) => (
            <label key={b} className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox
                checked={selectedBrands.includes(b)}
                onCheckedChange={(v) => {
                  setSelectedBrands((prev) => (v ? [...prev, b] : prev.filter((x) => x !== b)));
                }}
              />
              {b}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold text-sm mb-3">Price (KSh)</h3>
        <Slider
          value={priceRange}
          onValueChange={(v) => setPriceRange([v[0], v[1]] as [number, number])}
          min={0}
          max={maxPrice || 100000}
          step={1000}
          className="my-4"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatPrice(priceRange[0])}</span>
          <span>{formatPrice(priceRange[1])}</span>
        </div>
      </div>

      <div>
        <h3 className="font-bold text-sm mb-3">Rating</h3>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => setMinRating(minRating === r ? 0 : r)}
              className={`flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md text-sm ${minRating === r ? "bg-primary/10" : "hover-elevate"}`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < r ? "text-amber-400" : "text-muted-foreground/30"}`} fill={i < r ? "currentColor" : "none"} />
              ))}
              <span className="text-muted-foreground">& up</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <Checkbox checked={inStockOnly} onCheckedChange={(v) => setInStockOnly(!!v)} />
          In stock only
        </label>
      </div>
    </div>
  );

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
        <Link href="/" className="text-primary mt-3 inline-block">Back to home</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Breadcrumbs */}
      <nav className="text-xs text-muted-foreground flex items-center gap-1 mb-4">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium">{category.name}</span>
        {activeSub && (
          <>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">
              {category.subcategories.find((s) => s.slug === activeSub)?.name}
            </span>
          </>
        )}
      </nav>

      <div className="flex items-end justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">{category.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} products</p>
        </div>
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden gap-1.5">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto p-4">
              <FilterPanel />
            </SheetContent>
          </Sheet>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-44 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="hidden lg:block sticky top-32 self-start max-h-[calc(100vh-9rem)] overflow-y-auto pr-2">
          <FilterPanel />
        </aside>
        <div>
          {filtered.length === 0 ? (
            <div className="text-center py-20 border border-dashed rounded-2xl">
              <h3 className="font-bold mb-2">No products match your filters</h3>
              <Button variant="outline" onClick={() => { setSelectedBrands([]); setPriceRange([0, maxPrice]); setMinRating(0); setInStockOnly(false); }}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
