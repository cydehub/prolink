import { useState, useMemo } from "react";
import { Plus, Search, Edit, Trash2, Eye, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProducts } from "@/contexts/ProductsContext";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useStoreContent } from "@/contexts/StoreContentContext";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@/data/products";

const blankSpec = (name: string) => ({
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  brand: "Apple",
  category: "smartphones",
  subcategory: "",
  price: 0,
  oldPrice: 0,
  sku: `SKU-${Date.now().toString().slice(-6)}`,
  stock: 10,
  rating: 4.5,
  reviewCount: 0,
  badge: "" as string,
  shortDescription: "",
  description: "",
  warranty: "1 Year Manufacturer Warranty",
  imageUrl: "",
  tags: "",
  specs: "",
});

type FormState = ReturnType<typeof blankSpec>;

const placeholderImage = (label: string) => {
  const enc = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f1f5f9"/><text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#94a3b8" font-weight="700">${label.slice(0, 20)}</text></svg>`,
  );
  return `data:image/svg+xml;utf8,${enc}`;
};

export const AdminProductsPage = () => {
  const { products, addProduct, updateProduct, removeProduct } = useProducts();
  const { categories, brands: allBrands } = useStoreContent();
  const { formatPrice } = useAppSettings();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(blankSpec(""));

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (filterCat !== "all" && p.category !== filterCat) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [products, search, filterCat]);

  const openNew = () => {
    setEditing(null);
    setForm(blankSpec(""));
    setOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      brand: p.brand,
      category: p.category,
      subcategory: p.subcategory || "",
      price: p.price,
      oldPrice: p.oldPrice || 0,
      sku: p.sku,
      stock: p.stock,
      rating: p.rating,
      reviewCount: p.reviewCount,
      badge: p.badge || "",
      shortDescription: p.shortDescription,
      description: p.description,
      warranty: p.warranty,
      imageUrl: p.images[0] || "",
      tags: p.tags?.join(", ") || "",
      specs: p.specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
    });
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    if (form.price <= 0) {
      toast({ title: "Price must be greater than 0", variant: "destructive" });
      return;
    }
    const slug = (form.slug || form.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const image = form.imageUrl.trim() || placeholderImage(form.name);
    const specs = form.specs
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const idx = line.indexOf(":");
        return { label: idx > 0 ? line.slice(0, idx).trim() : line, value: idx > 0 ? line.slice(idx + 1).trim() : "" };
      });
    const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);

    const data: Product = {
      id: editing?.id || `p-${Date.now()}`,
      name: form.name,
      slug,
      brand: form.brand,
      category: form.category,
      subcategory: form.subcategory || undefined,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice) || undefined,
      sku: form.sku,
      stock: Number(form.stock),
      rating: Number(form.rating) || 4.5,
      reviewCount: Number(form.reviewCount) || 0,
      badge: (form.badge as Product["badge"]) || undefined,
      shortDescription: form.shortDescription || form.name,
      description: form.description || form.shortDescription || form.name,
      warranty: form.warranty,
      images: [image, image, image, image],
      specs,
      tags,
    };
    if (editing) {
      updateProduct(data.id, data);
      toast({ title: "Product updated", description: data.name });
    } else {
      addProduct(data);
      toast({ title: "Product added", description: data.name });
    }
    setOpen(false);
  };

  const remove = (p: Product) => {
    if (confirm(`Delete "${p.name}"? This cannot be undone.`)) {
      removeProduct(p.id);
      toast({ title: "Product deleted" });
    }
  };

  const selectedCat = categories.find((c) => c.slug === form.category);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} of {products.length} products</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="gap-2" data-testid="button-add-product">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>{editing ? "Update product details below." : "Fill in product details. Use placeholder image if you don't have one."}</DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label>Product name *</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="input-product-name" /></div>
                <div><Label>Slug (auto if empty)</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated" /></div>
                <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v, subcategory: "" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Sub-category</Label>
                  <Select value={form.subcategory || "none"} onValueChange={(v) => setForm({ ...form, subcategory: v === "none" ? "" : v })}>
                    <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {selectedCat?.subcategories.map((s) => <SelectItem key={s.slug} value={s.slug}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Brand</Label>
                  <Select value={form.brand} onValueChange={(v) => setForm({ ...form, brand: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-72">
                      {allBrands.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Badge</Label>
                  <Select value={form.badge || "none"} onValueChange={(v) => setForm({ ...form, badge: v === "none" ? "" : v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Hot">Hot</SelectItem>
                      <SelectItem value="Offer">Offer</SelectItem>
                      <SelectItem value="Best Seller">Best Seller</SelectItem>
                      <SelectItem value="Sold Out">Sold Out</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Price (KSh) *</Label><Input type="number" min={0} required value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} data-testid="input-product-price" /></div>
                <div><Label>Old price (optional)</Label><Input type="number" min={0} value={form.oldPrice || ""} onChange={(e) => setForm({ ...form, oldPrice: Number(e.target.value) })} /></div>
                <div><Label>Stock</Label><Input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
                <div><Label>Rating (0-5)</Label><Input type="number" min={0} max={5} step={0.1} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} /></div>
                <div><Label>Review count</Label><Input type="number" min={0} value={form.reviewCount} onChange={(e) => setForm({ ...form, reviewCount: Number(e.target.value) })} /></div>
                <div className="sm:col-span-2"><Label>Image URL (leave empty for placeholder)</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." /></div>
                <div className="sm:col-span-2"><Label>Short description</Label><Input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>Full description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>Warranty</Label><Input value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>Tags (comma separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="trending, deal, new" /></div>
                <div className="sm:col-span-2">
                  <Label>Specifications (one per line, format <code>Label: Value</code>)</Label>
                  <Textarea rows={5} value={form.specs} onChange={(e) => setForm({ ...form, specs: e.target.value })} placeholder={`Display: 6.7" OLED\nProcessor: A17 Pro\nStorage: 256GB`} />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" data-testid="button-save-product">{editing ? "Update Product" : "Add Product"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, brand or SKU..." className="pl-9" />
          </div>
          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left p-3 font-bold">Product</th>
                <th className="text-left p-3 font-bold">SKU</th>
                <th className="text-left p-3 font-bold">Category</th>
                <th className="text-right p-3 font-bold">Price</th>
                <th className="text-right p-3 font-bold">Stock</th>
                <th className="text-center p-3 font-bold">Status</th>
                <th className="text-right p-3 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t hover:bg-muted/30" data-testid={`row-product-${p.slug}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md product-img overflow-hidden shrink-0">
                        <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold line-clamp-1">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-xs">{p.sku}</td>
                  <td className="p-3 capitalize text-xs">{p.category.replace("-", " ")}</td>
                  <td className="p-3 text-right font-bold">{formatPrice(p.price)}</td>
                  <td className="p-3 text-right">{p.stock}</td>
                  <td className="p-3 text-center">
                    {p.stock === 0 ? <Badge variant="destructive">Out</Badge> : p.stock < 5 ? <Badge className="bg-amber-500">Low</Badge> : <Badge className="bg-emerald-500">Active</Badge>}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <a href={`/product/${p.slug}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                      </a>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)} data-testid={`button-edit-${p.slug}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(p)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center p-10 text-muted-foreground">No products match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
