import { Link } from "wouter";
import { ShoppingCart, Heart, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Product } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useToast } from "@/hooks/use-toast";

interface Props {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const QuickViewDialog = ({ product, open, onOpenChange }: Props) => {
  const { addToCart } = useCart();
  const { toggle, has } = useWishlist();
  const { formatPrice } = useAppSettings();
  const { toast } = useToast();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-display font-extrabold">{product.name}</DialogTitle>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="aspect-square rounded-xl overflow-hidden product-img">
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-3">
            <div className="text-xs uppercase tracking-wide text-muted-foreground font-bold">{product.brand}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-extrabold text-primary">{formatPrice(product.price)}</span>
              {product.oldPrice && <span className="text-sm text-muted-foreground line-through">{formatPrice(product.oldPrice)}</span>}
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-amber-400" fill="currentColor" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{product.shortDescription}</p>
            <ul className="text-xs space-y-1 border rounded-lg p-3 bg-muted/40">
              {product.specs.slice(0, 5).map((s) => (
                <li key={s.label} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-medium text-right">{s.value}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2 mt-2">
              <Button className="flex-1 gap-1.5" disabled={product.stock === 0} onClick={() => {
                addToCart(product);
                toast({ title: "Added to cart", description: product.name });
              }}>
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </Button>
              <Button variant="outline" size="icon" onClick={() => toggle(product)}>
                <Heart className="h-4 w-4" fill={has(product.id) ? "currentColor" : "none"} />
              </Button>
            </div>
            <Link href={`/product/${product.slug}`} onClick={() => onOpenChange(false)} className="text-sm text-primary font-medium inline-flex items-center gap-1 mt-2">
              View full details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
