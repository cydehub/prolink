import { useMemo } from "react";
import { useSearch, Link } from "wouter";
import { Search as SearchIcon } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";
import { Button } from "@/components/ui/button";

export const SearchPage = () => {
  const search = useSearch();
  const q = (new URLSearchParams(search).get("q") || "").trim();
  const { products } = useProducts();

  const results = useMemo(() => {
    if (!q) return [];
    const ql = q.toLowerCase();
    return products.filter((p) =>
      p.name.toLowerCase().includes(ql) ||
      p.brand.toLowerCase().includes(ql) ||
      p.category.includes(ql) ||
      p.tags?.some((t) => t.toLowerCase().includes(ql)),
    );
  }, [q, products]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <SearchIcon className="h-6 w-6 text-primary" />
        <h1 className="font-display text-2xl font-extrabold">
          Search results {q && <span className="text-muted-foreground font-medium">for "{q}"</span>}
        </h1>
      </div>
      {!q ? (
        <div className="text-center py-16 text-muted-foreground">Type something in the search bar to find products.</div>
      ) : results.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-2xl">
          <h3 className="font-bold mb-2">No products found for "{q}"</h3>
          <p className="text-muted-foreground mb-4">Try different keywords or browse all categories.</p>
          <Link href="/"><Button>Browse all</Button></Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">{results.length} products found</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      )}
    </div>
  );
};
