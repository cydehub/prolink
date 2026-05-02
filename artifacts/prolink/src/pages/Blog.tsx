import { Link } from "wouter";
import { Calendar, Clock } from "lucide-react";
import { useStoreContent } from "@/contexts/StoreContentContext";

export const BlogPage = () => {
  const { blogPosts } = useStoreContent();
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Prolink Blog</h1>
      <p className="text-muted-foreground mb-8">Tech reviews, buying guides and tips for Kenyan shoppers.</p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {blogPosts.map((p) => (
          <Link href={`/blog/${p.slug}`} key={p.slug} className="group bg-card border border-card-border rounded-2xl overflow-hidden hover:shadow-lg transition-all">
            <div className="aspect-video bg-gradient-to-br from-primary to-blue-700 product-img">
              <img src={p.cover} alt={p.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <div className="text-xs text-primary font-bold uppercase tracking-wide mb-2">{p.category}</div>
              <h3 className="font-display font-extrabold text-lg leading-tight group-hover:text-primary mb-2">{p.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{p.excerpt}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {p.date}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {p.readTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
