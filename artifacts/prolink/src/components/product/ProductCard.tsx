import { useState } from "react";
import { Link } from "wouter";
import { Heart, GitCompare, Eye, Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCompare } from "@/contexts/CompareContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useToast } from "@/hooks/use-toast";
import { QuickViewDialog } from "./QuickViewDialog";

const badgeStyles: Record<string, string> = {
  New: "bg-emerald-500 text-white",
  Hot: "bg-red-500 text-white",
  Offer: "bg-accent text-accent-foreground",
  "Sold Out": "bg-muted text-muted-foreground",
  "Best Seller": "bg-primary text-primary-foreground",
};

export const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();
  const { toggle: toggleWish, has: hasWish } = useWishlist();
  const { toggle: toggleCompare, has: hasCompare } = useCompare();
  const { formatPrice } = useAppSettings();
  const { toast } = useToast();
  const [quickOpen, setQuickOpen] = useState(false);

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  return (
    <>
      <div
        className="group bg-card border border-card-border rounded-2xl overflow-hidden flex flex-col transition-all hover:shadow-xl hover:-translate-y-0.5"
        data-testid={`card-product-${product.slug}`}
      >
        <div className="relative aspect-square overflow-hidden product-img">
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            {product.badge && (
              <Badge className={`${badgeStyles[product.badge]} font-bold text-[10px] px-2`}>
                {product.badge}
              </Badge>
            )}
            {discount > 0 && (
              <Badge className="bg-red-500 text-white font-bold text-[10px] px-2">-{discount}%</Badge>
            )}
          </div>

          <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon"
              variant="secondary"
              className={`h-8 w-8 rounded-full bg-white shadow ${hasWish(product.id) ? "text-red-500" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                toggleWish(product);
                toast({ title: hasWish(product.id) ? "Removed from wishlist" : "Added to wishlist" });
              }}
              aria-label="Wishlist"
              data-testid={`button-wish-${product.slug}`}
            >
              <Heart className="h-4 w-4" fill={hasWish(product.id) ? "currentColor" : "none"} />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className={`h-8 w-8 rounded-full bg-white shadow ${hasCompare(product.id) ? "text-primary" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                toggleCompare(product);
                toast({ title: hasCompare(product.id) ? "Removed from compare" : "Added to compare" });
              }}
              aria-label="Compare"
            >
              <GitCompare className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full bg-white shadow"
              onClick={(e) => {
                e.preventDefault();
                setQuickOpen(true);
              }}
              aria-label="Quick view"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-3 flex flex-col gap-1.5 flex-1">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">{product.brand}</div>
          <Link href={`/product/${product.slug}`} className="font-medium text-sm leading-snug line-clamp-2 hover:text-primary min-h-[2.5rem]">
            {product.name}
          </Link>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 text-amber-400" fill="currentColor" />
            <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
          <div className="mt-auto flex items-baseline gap-2 pt-1">
            <span className="font-display text-lg font-extrabold text-foreground">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="text-xs text-muted-foreground line-through">{formatPrice(product.oldPrice)}</span>
            )}
          </div>
          <div className="text-[11px] mt-0.5">
            {product.stock === 0 ? (
              <span className="text-red-500 font-medium">Out of stock</span>
            ) : product.stock < 5 ? (
              <span className="text-amber-600 font-medium">Only {product.stock} left</span>
            ) : (
              <span className="text-emerald-600 font-medium">In stock</span>
            )}
          </div>
          <Button
            size="sm"
            className="w-full mt-1.5 h-9 gap-1.5 rounded-lg"
            disabled={product.stock === 0}
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
              toast({ title: "Added to cart", description: product.name });
            }}
            data-testid={`button-add-cart-${product.slug}`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </Button>
        </div>
      </div>
      <QuickViewDialog product={product} open={quickOpen} onOpenChange={setQuickOpen} />
    </>
  );
};
