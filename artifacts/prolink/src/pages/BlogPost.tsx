import { useRoute, Link } from "wouter";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import { useStoreContent } from "@/contexts/StoreContentContext";

export const BlogPostPage = () => {
  const [, params] = useRoute("/blog/:slug");
  const { blogPosts } = useStoreContent();
  const post = blogPosts.find((p) => p.slug === params?.slug);
  if (!post) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Post not found</h1>
        <Link href="/blog" className="text-primary mt-3 inline-block">Back to blog</Link>
      </div>
    );
  }
  return (
    <article className="container mx-auto px-4 py-8 max-w-3xl">
      <Link href="/blog" className="text-sm text-primary inline-flex items-center gap-1 mb-4"><ArrowLeft className="h-4 w-4" /> All posts</Link>
      <div className="text-xs text-primary font-bold uppercase tracking-wide mb-2">{post.category}</div>
      <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-3">{post.title}</h1>
      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
        <span>By {post.author}</span>
        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {post.date}</span>
        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {post.readTime}</span>
      </div>
      <div className="aspect-video rounded-2xl overflow-hidden product-img mb-6">
        <img src={post.cover} alt={post.title} className="w-full h-full object-cover" />
      </div>
      <div className="prose prose-sm max-w-none text-foreground space-y-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
};
