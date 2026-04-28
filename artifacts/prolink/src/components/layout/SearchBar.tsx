import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useProducts } from "@/contexts/ProductsContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export const SearchBar = ({ className = "", autoFocus = false }: { className?: string; autoFocus?: boolean }) => {
  const { products } = useProducts();
  const { t, formatPrice } = useAppSettings();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.tags?.some((t) => t.toLowerCase().includes(q)) ?? false),
      )
      .slice(0, 7);
  }, [query, products]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <form onSubmit={submit} className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query && setOpen(true)}
          autoFocus={autoFocus}
          placeholder={t("nav.search")}
          className="pl-10 pr-10 h-11 rounded-full bg-muted/60 border-transparent focus:bg-background"
          data-testid="input-search"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>
      {open && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 left-0 right-0 bg-popover border rounded-2xl shadow-xl overflow-hidden">
          {suggestions.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-3 hover-elevate"
            >
              <img src={p.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover product-img" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.brand} · {p.category}</div>
              </div>
              <div className="text-sm font-bold text-primary whitespace-nowrap">{formatPrice(p.price)}</div>
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
            }}
            className="w-full text-center py-3 text-sm font-medium border-t hover-elevate text-primary"
          >
            See all results for "{query}"
          </button>
        </div>
      )}
    </div>
  );
};
