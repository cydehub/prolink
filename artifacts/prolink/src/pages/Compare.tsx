import { Link } from "wouter";
import { GitCompare, X, Star, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/contexts/CompareContext";
import { useCart } from "@/contexts/CartContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useToast } from "@/hooks/use-toast";

export const ComparePage = () => {
  const { items, remove, clear } = useCompare();
  const { addToCart } = useCart();
  const { formatPrice } = useAppSettings();
  const { toast } = useToast();

  if (!items.length) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
          <GitCompare className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-display font-extrabold mb-2">Compare list is empty</h1>
        <p className="text-muted-foreground mb-6">Add up to 4 products and compare them side-by-side.</p>
        <Link href="/"><Button size="lg">Browse Products</Button></Link>
      </div>
    );
  }

  const allSpecs = Array.from(
    new Set(items.flatMap((p) => p.specs.map((s) => s.label))),
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Compare Products ({items.length})</h1>
        <Button variant="ghost" onClick={clear} className="text-destructive">Clear all</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <tbody>
            <tr>
              <th className="text-left p-3 w-32 align-bottom"></th>
              {items.map((p) => (
                <td key={p.id} className="p-3 min-w-[220px] align-bottom">
                  <div className="bg-card border border-card-border rounded-2xl p-4 relative">
                    <button
                      onClick={() => remove(p.id)}
                      className="absolute top-2 right-2 text-muted-foreground hover:text-destructive p-1 rounded-full"
                      aria-label="Remove"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <Link href={`/product/${p.slug}`}>
                      <div className="aspect-square rounded-xl product-img overflow-hidden mb-2">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="font-bold text-sm line-clamp-2 hover:text-primary">{p.name}</div>
                    </Link>
                    <div className="font-display font-extrabold text-primary mt-2">{formatPrice(p.price)}</div>
                    <Button
                      size="sm"
                      className="w-full mt-3"
                      disabled={p.stock === 0}
                      onClick={() => {
                        addToCart(p);
                        toast({ title: "Added to cart", description: p.name });
                      }}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </td>
              ))}
            </tr>
            <tr className="bg-muted/40">
              <th className="text-left p-3 text-sm font-bold">Brand</th>
              {items.map((p) => <td key={p.id} className="p-3 text-sm">{p.brand}</td>)}
            </tr>
            <tr>
              <th className="text-left p-3 text-sm font-bold">Rating</th>
              {items.map((p) => (
                <td key={p.id} className="p-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-400" fill="currentColor" />
                    <span className="font-bold">{p.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground text-xs">({p.reviewCount})</span>
                  </div>
                </td>
              ))}
            </tr>
            <tr className="bg-muted/40">
              <th className="text-left p-3 text-sm font-bold">Stock</th>
              {items.map((p) => (
                <td key={p.id} className="p-3 text-sm">
                  {p.stock > 0 ? <span className="text-emerald-600 flex items-center gap-1"><Check className="h-3.5 w-3.5" /> {p.stock} units</span> : <span className="text-red-500">Out of stock</span>}
                </td>
              ))}
            </tr>
            <tr>
              <th className="text-left p-3 text-sm font-bold">Warranty</th>
              {items.map((p) => <td key={p.id} className="p-3 text-sm">{p.warranty}</td>)}
            </tr>
            {allSpecs.map((label, idx) => (
              <tr key={label} className={idx % 2 ? "" : "bg-muted/40"}>
                <th className="text-left p-3 text-sm font-bold">{label}</th>
                {items.map((p) => {
                  const s = p.specs.find((sp) => sp.label === label);
                  return <td key={p.id} className="p-3 text-sm text-muted-foreground">{s?.value || "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
