import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  ChevronRight, Star, ShoppingCart, Heart, GitCompare, Truck, Shield,
  RefreshCw, Phone, Smartphone, MessageCircle, CreditCard, Check, Minus, Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts } from "@/contexts/ProductsContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCompare } from "@/contexts/CompareContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useToast } from "@/hooks/use-toast";
import { ProductCard } from "@/components/product/ProductCard";
import { MpesaDialog } from "@/components/MpesaDialog";

export const ProductPage = () => {
  const [, params] = useRoute("/product/:slug");
  const slug = params?.slug || "";
  const { products } = useProducts();
  const product = products.find((p) => p.slug === slug);
  const { addToCart } = useCart();
  const { toggle: toggleWish, has: hasWish } = useWishlist();
  const { toggle: toggleCompare, has: hasCompare } = useCompare();
  const { formatPrice } = useAppSettings();
  const { toast } = useToast();

  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState<Record<string, string>>({});
  const [mpesaOpen, setMpesaOpen] = useState(false);

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">Product not found</h1>
        <Link href="/" className="text-primary">Back to home</Link>
      </div>
    );
  }

  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 5);
  const total = product.price * qty;

  const whatsapp = `https://wa.me/254712345678?text=${encodeURIComponent(`Hi Prolink, I would like to order: ${product.name} - ${formatPrice(product.price)} (SKU: ${product.sku})`)}`;

  return (
    <div className="container mx-auto px-4 py-6">
      <nav className="text-xs text-muted-foreground flex items-center gap-1 mb-4 flex-wrap">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/category/${product.category}`} className="hover:text-primary capitalize">{product.category.replace("-", " ")}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Gallery */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden product-img mb-3 border border-card-border">
            <img src={product.images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {product.images.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 product-img ${i === activeImage ? "border-primary" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="text-xs uppercase tracking-wide text-primary font-bold">{product.brand}</div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">{product.name}</h1>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating) ? "text-amber-400" : "text-muted-foreground/30"}`} fill={i < Math.round(product.rating) ? "currentColor" : "none"} />
              ))}
              <span className="font-medium ml-1">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-xs font-mono text-muted-foreground">SKU: {product.sku}</span>
          </div>

          <div className="border-y py-4">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-4xl font-extrabold text-primary">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{formatPrice(product.oldPrice)}</span>
                  <Badge className="bg-red-500 text-white font-bold">Save {discount}%</Badge>
                </>
              )}
            </div>
            <div className="text-sm mt-2 flex items-center gap-2">
              {product.stock === 0 ? (
                <span className="text-red-500 font-bold">Out of Stock</span>
              ) : (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <Check className="h-4 w-4" /> In Stock — {product.stock} units available
                </span>
              )}
            </div>
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          {product.variants?.map((v) => (
            <div key={v.label}>
              <div className="text-sm font-bold mb-2">{v.label}: <span className="font-normal text-muted-foreground">{variant[v.label] || v.options[0]}</span></div>
              <div className="flex flex-wrap gap-2">
                {v.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setVariant((prev) => ({ ...prev, [v.label]: opt }))}
                    className={`px-3 py-1.5 rounded-lg border text-sm font-medium hover-elevate ${
                      (variant[v.label] || v.options[0]) === opt ? "border-primary bg-primary/10 text-primary" : "border-border"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex items-center gap-3">
            <div className="flex items-center border rounded-lg">
              <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></Button>
              <span className="w-10 text-center font-bold">{qty}</span>
              <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQty(Math.min(product.stock, qty + 1))}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="text-sm text-muted-foreground">Total: <span className="font-bold text-foreground">{formatPrice(total)}</span></div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              size="lg"
              className="gap-2 h-12"
              disabled={product.stock === 0}
              onClick={() => {
                addToCart(product, qty, variant);
                toast({ title: "Added to cart", description: `${qty} × ${product.name}` });
              }}
              data-testid="button-product-add-cart"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </Button>
            <Button size="lg" variant="default" className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 h-12" onClick={() => setMpesaOpen(true)} data-testid="button-product-mpesa">
              <Smartphone className="h-4 w-4" /> Pay with M-Pesa
            </Button>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="col-span-1">
              <Button size="lg" variant="outline" className="gap-2 w-full bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700 h-12">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </Button>
            </a>
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" variant="outline" className="gap-2 h-12" onClick={() => toggleWish(product)}>
                <Heart className="h-4 w-4" fill={hasWish(product.id) ? "currentColor" : "none"} />
              </Button>
              <Button size="lg" variant="outline" className="gap-2 h-12" onClick={() => toggleCompare(product)}>
                <GitCompare className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-2 p-3 border rounded-lg"><Truck className="h-4 w-4 text-primary" /> Free delivery in Nairobi</div>
            <div className="flex items-center gap-2 p-3 border rounded-lg"><Shield className="h-4 w-4 text-primary" /> {product.warranty}</div>
            <div className="flex items-center gap-2 p-3 border rounded-lg"><RefreshCw className="h-4 w-4 text-primary" /> 7-day returns</div>
          </div>

          <div className="rounded-xl bg-muted/40 border p-4 text-sm space-y-1">
            <div className="font-bold mb-1">Payment options</div>
            <div className="flex items-center gap-2 text-muted-foreground"><Smartphone className="h-3.5 w-3.5" /> M-Pesa STK Push to <strong>0116210895</strong></div>
            <div className="flex items-center gap-2 text-muted-foreground"><CreditCard className="h-3.5 w-3.5" /> Visa, Mastercard, Bank transfer</div>
            <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5" /> Pay on delivery (Nairobi)</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="description" className="mt-10">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
          <TabsTrigger value="delivery">Delivery & Returns</TabsTrigger>
          <TabsTrigger value="warranty">Warranty</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
          <TabsTrigger value="faqs">FAQs</TabsTrigger>
        </TabsList>
        <TabsContent value="description" className="prose prose-sm max-w-none py-6 text-foreground">
          <p>{product.description}</p>
          <p className="text-muted-foreground">All Prolink products are 100% genuine and come with full manufacturer warranty. Buy with confidence.</p>
        </TabsContent>
        <TabsContent value="specs" className="py-6">
          <div className="border rounded-xl overflow-hidden">
            {product.specs.map((s, i) => (
              <div key={s.label} className={`grid grid-cols-2 gap-4 p-4 text-sm ${i % 2 ? "bg-muted/40" : ""}`}>
                <span className="font-bold">{s.label}</span>
                <span className="text-muted-foreground">{s.value}</span>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="delivery" className="py-6 space-y-2 text-sm">
          <p><strong>Same-day delivery</strong> within Nairobi for orders placed before 2 PM.</p>
          <p><strong>Countrywide:</strong> 1-4 days via G4S, Wells Fargo or Modern Coast couriers.</p>
          <p><strong>Returns:</strong> 7 days for unopened items. 14 days for faulty items. Customer pays return shipping unless the item is defective.</p>
        </TabsContent>
        <TabsContent value="warranty" className="py-6 text-sm">
          <p><strong>{product.warranty}</strong></p>
          <p className="text-muted-foreground mt-2">Bring or ship the device to our Nairobi service centre with proof of purchase. Diagnosis usually takes 24-48 hours. Genuine parts only.</p>
        </TabsContent>
        <TabsContent value="reviews" className="py-6 text-sm">
          <p className="text-muted-foreground">Customer reviews coming soon. Share your experience by emailing reviews@prolink.co.ke.</p>
        </TabsContent>
        <TabsContent value="faqs" className="py-6 text-sm space-y-3">
          <div><strong>Is this product brand new?</strong><p className="text-muted-foreground">Yes, all units sold by Prolink are 100% brand new and sealed.</p></div>
          <div><strong>Can I pay on delivery?</strong><p className="text-muted-foreground">Yes, pay-on-delivery is available for orders within Nairobi.</p></div>
          <div><strong>Do you offer instalments?</strong><p className="text-muted-foreground">Yes, we partner with M-Kopa, Lipa Later and select banks. Contact us for details.</p></div>
        </TabsContent>
      </Tabs>

      {/* Related */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold tracking-tight mb-5">Related Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <MpesaDialog
        open={mpesaOpen}
        onOpenChange={setMpesaOpen}
        amount={total}
        reference={product.sku}
      />
    </div>
  );
};
