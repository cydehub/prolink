import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";

interface Props {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  accent?: boolean;
}

export const ProductSection = ({ title, subtitle, products, viewAllHref, accent }: Props) => {
  if (!products.length) return null;
  return (
    <section className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          {accent && (
            <div className="text-xs font-bold uppercase tracking-wider text-accent mb-1">Featured</div>
          )}
          <h2 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 whitespace-nowrap">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {products.slice(0, 10).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};
