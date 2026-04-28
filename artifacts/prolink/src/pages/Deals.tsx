import { ProductCard } from "@/components/product/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";

export const DealsPage = () => {
  const { products } = useProducts();
  const deals = products.filter((p) => p.oldPrice || p.badge === "Offer" || p.badge === "Hot")
    .sort((a, b) => {
      const ad = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
      const bd = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
      return bd - ad;
    });
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="rounded-3xl gradient-accent text-white p-8 mb-8 text-center">
        <div className="text-xs font-bold uppercase tracking-wider opacity-90 mb-2">Limited Time</div>
        <h1 className="font-display text-3xl md:text-5xl font-extrabold mb-2">Mega Deals & Discounts</h1>
        <p className="opacity-90 max-w-md mx-auto">Save up to 30% on selected electronics. While stocks last.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {deals.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
};
