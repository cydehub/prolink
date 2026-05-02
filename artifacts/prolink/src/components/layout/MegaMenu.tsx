import { Link } from "wouter";
import * as Lucide from "lucide-react";
import { useStoreContent } from "@/contexts/StoreContentContext";

interface MegaMenuProps {
  onClose: () => void;
}

export const MegaMenu = ({ onClose }: MegaMenuProps) => {
  const { categories } = useStoreContent();
  return (
    <div className="absolute left-0 right-0 top-full bg-popover border-b border-border shadow-2xl z-50">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4">
          {categories.map((cat) => {
            const IconComp = (Lucide as any)[cat.icon] || Lucide.Tag;
            return (
              <div key={cat.slug}>
                <Link
                  href={`/category/${cat.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-2 text-sm font-bold text-foreground hover:text-primary mb-2"
                >
                  <IconComp className="h-4 w-4" />
                  {cat.name}
                </Link>
                <ul className="space-y-1.5">
                  {cat.subcategories.slice(0, 6).map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/category/${cat.slug}?sub=${sub.slug}`}
                        onClick={onClose}
                        className="text-xs text-muted-foreground hover:text-primary"
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
