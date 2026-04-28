import { Link } from "wouter";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { useWishlist } from "@/contexts/WishlistContext";

export const WishlistPage = () => {
  const { items, clear } = useWishlist();
  if (!items.length) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
          <Heart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-display font-extrabold mb-2">Your wishlist is empty</h1>
        <p className="text-muted-foreground mb-6">Save products you love by tapping the heart icon.</p>
        <Link href="/"><Button size="lg">Browse Products</Button></Link>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">My Wishlist ({items.length})</h1>
        <Button variant="ghost" onClick={clear} className="text-destructive">Clear all</Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
};
