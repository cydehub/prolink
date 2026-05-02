import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Tag, Image as ImgIcon, Ticket, FileText, Settings as SettingsIcon, Mail, Smartphone, Globe, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useStoreContent } from "@/contexts/StoreContentContext";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const placeholderCustomers = [
  { name: "John Mwangi", email: "john@email.com", phone: "0712 345 678", orders: 5, spent: 84500 },
  { name: "Grace Wanjiku", email: "grace@email.com", phone: "0723 456 789", orders: 3, spent: 47200 },
  { name: "David Kiprop", email: "david@email.com", phone: "0734 567 890", orders: 8, spent: 156800 },
  { name: "Mary Akinyi", email: "mary@email.com", phone: "0745 678 901", orders: 2, spent: 32100 },
  { name: "Peter Otieno", email: "peter@email.com", phone: "0756 789 012", orders: 12, spent: 287900 },
];
export const AdminCategoriesPage = () => {
  const { toast } = useToast();
  const { categories, brands, addCategory, addBrand, removeBrand } = useStoreContent();
  const [newCategory, setNewCategory] = useState("");
  const [newBrand, setNewBrand] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Categories & Brands</h1>
          <p className="text-sm text-muted-foreground">Manage product taxonomies</p>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2"><Tag className="h-4 w-4 text-primary" /> Categories ({categories.length})</h2>
          </div>
          <div className="flex gap-2 mb-4">
            <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name" />
            <Button size="sm" className="gap-1.5" onClick={() => {
              const res = addCategory(newCategory);
              if (res.ok) {
                toast({ title: "Category added" });
                setNewCategory("");
              } else toast({ title: "Could not add category", description: res.error, variant: "destructive" });
            }}><Plus className="h-3.5 w-3.5" /> Add</Button>
          </div>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.slug} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-bold text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.subcategories.length} sub-categories</div>
                </div>
                <Badge>{c.slug}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Brands ({brands.length})</h2>
          </div>
          <div className="flex gap-2 mb-4">
            <Input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="New brand name" />
            <Button size="sm" className="gap-1.5" onClick={() => {
              const res = addBrand(newBrand);
              if (res.ok) {
                toast({ title: "Brand added" });
                setNewBrand("");
              } else toast({ title: "Could not add brand", description: res.error, variant: "destructive" });
            }}><Plus className="h-3.5 w-3.5" /> Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <Badge key={b} variant="outline" className="text-sm flex items-center gap-1">
                {b}
                <button onClick={() => removeBrand(b)}><Trash2 className="h-3.5 w-3.5" /></button>
              </Badge>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const AdminCustomersPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Customers</h1>
      <p className="text-sm text-muted-foreground">{placeholderCustomers.length} registered customers (sample)</p>
    </div>
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-xs uppercase tracking-wide">
          <tr>
            <th className="text-left p-3 font-bold">Name</th>
            <th className="text-left p-3 font-bold">Email</th>
            <th className="text-left p-3 font-bold">Phone</th>
            <th className="text-right p-3 font-bold">Orders</th>
            <th className="text-right p-3 font-bold">Total Spent</th>
          </tr>
        </thead>
        <tbody>
          {placeholderCustomers.map((c) => (
            <tr key={c.email} className="border-t hover:bg-muted/30">
              <td className="p-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full gradient-hero text-white flex items-center justify-center font-bold">{c.name.charAt(0)}</div>
                  <div className="font-bold">{c.name}</div>
                </div>
              </td>
              <td className="p-3 text-xs text-muted-foreground">{c.email}</td>
              <td className="p-3 text-xs">{c.phone}</td>
              <td className="p-3 text-right font-bold">{c.orders}</td>
              <td className="p-3 text-right font-bold">KSh {c.spent.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

export const AdminCouponsPage = () => {
  const { toast } = useToast();
  const { coupons, addCoupon, removeCoupon } = useStoreContent();
  const [form, setForm] = useState({ code: "", desc: "", status: "active" as "active" | "expired" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Coupons</h1>
          <p className="text-sm text-muted-foreground">Discount codes & promotions</p>
        </div>
      </div>
      <Card className="p-4 grid md:grid-cols-4 gap-2">
        <Input placeholder="Code" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} />
        <Input placeholder="Description" value={form.desc} onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))} />
        <Input placeholder="Status (active/expired)" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value === "expired" ? "expired" : "active" }))} />
        <Button className="gap-2" onClick={() => {
          const res = addCoupon(form);
          if (res.ok) {
            toast({ title: "Coupon added" });
            setForm({ code: "", desc: "", status: "active" });
          } else toast({ title: "Could not add coupon", description: res.error, variant: "destructive" });
        }}><Plus className="h-4 w-4" /> Add Coupon</Button>
      </Card>
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left p-3 font-bold">Code</th>
              <th className="text-left p-3 font-bold">Description</th>
              <th className="text-right p-3 font-bold">Uses</th>
              <th className="text-center p-3 font-bold">Status</th>
              <th className="text-right p-3 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((r) => (
              <tr key={r.id} className="border-t hover:bg-muted/30">
                <td className="p-3 font-mono font-bold flex items-center gap-2"><Ticket className="h-4 w-4 text-primary" />{r.code}</td>
                <td className="p-3">{r.desc}</td>
                <td className="p-3 text-right">{r.uses}</td>
                <td className="p-3 text-center"><Badge className={r.status === "active" ? "bg-emerald-500" : "bg-muted-foreground"}>{r.status}</Badge></td>
                <td className="p-3 text-right"><Button variant="ghost" size="sm" onClick={() => removeCoupon(r.id)}><Trash2 className="h-4 w-4" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export const AdminBannersPage = () => {
  const { toast } = useToast();
  const { banners, addBanner, updateBanner, removeBanner } = useStoreContent();
  const [form, setForm] = useState({ badge: "New", title: "", subtitle: "", cta: "Shop now", href: "/", bg: "linear-gradient(135deg, hsl(226 76% 48%) 0%, hsl(240 76% 30%) 100%)", image: "Banner" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Banners & Promotions</h1>
          <p className="text-sm text-muted-foreground">Manage homepage hero slides and promotional banners</p>
        </div>
      </div>
      <Card className="p-4 grid md:grid-cols-3 gap-2">
        <Input placeholder="Badge" value={form.badge} onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))} />
        <Input placeholder="Title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
        <Input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} />
        <Input placeholder="Button text" value={form.cta} onChange={(e) => setForm((p) => ({ ...p, cta: e.target.value }))} />
        <Input placeholder="Target link (e.g /category/smartphones)" value={form.href} onChange={(e) => setForm((p) => ({ ...p, href: e.target.value }))} />
        <Input placeholder="Banner image label" value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} />
        <Input className="md:col-span-2" placeholder="Background CSS gradient" value={form.bg} onChange={(e) => setForm((p) => ({ ...p, bg: e.target.value }))} />
        <Button className="gap-2" onClick={() => {
          if (!form.title.trim()) {
            toast({ title: "Banner title required", variant: "destructive" });
            return;
          }
          addBanner(form);
          toast({ title: "Banner added" });
          setForm((p) => ({ ...p, title: "", subtitle: "" }));
        }}><Plus className="h-4 w-4" /> Add Banner</Button>
      </Card>
      <div className="grid sm:grid-cols-2 gap-4">
        {banners.map((b) => (
          <Card key={b.id} className="p-5 space-y-3">
            <div className="aspect-[3/1] rounded-xl mb-1 flex items-center justify-center text-white font-display font-extrabold" style={{ background: b.bg }}>
              <ImgIcon className="h-8 w-8 opacity-60" />
            </div>
            <Input value={b.title} onChange={(e) => updateBanner(b.id, { title: e.target.value })} />
            <Input value={b.subtitle} onChange={(e) => updateBanner(b.id, { subtitle: e.target.value })} />
            <Input value={b.image} onChange={(e) => updateBanner(b.id, { image: e.target.value })} placeholder="Image label" />
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-emerald-500">active</Badge>
              <Button variant="ghost" size="sm" onClick={() => removeBanner(b.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminBlogPage = () => {
  const { toast } = useToast();
  const { blogPosts, addBlogPost, removeBlogPost } = useStoreContent();
  const [form, setForm] = useState({ title: "", excerpt: "", content: "", author: "Prolink Team", category: "General", readTime: "5 min read", cover: "" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Blog Posts</h1>
          <p className="text-sm text-muted-foreground">{blogPosts.length} published articles</p>
        </div>
      </div>
      <Card className="p-4 space-y-2">
        <div className="grid md:grid-cols-2 gap-2">
          <Input placeholder="Title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <Input placeholder="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
          <Input placeholder="Author" value={form.author} onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))} />
          <Input placeholder="Read time" value={form.readTime} onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))} />
          <Input className="md:col-span-2" placeholder="Cover image data/url (optional)" value={form.cover} onChange={(e) => setForm((p) => ({ ...p, cover: e.target.value }))} />
        </div>
        <Textarea placeholder="Excerpt" value={form.excerpt} onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))} rows={2} />
        <Textarea placeholder="Post content" value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} rows={5} />
        <Button className="gap-2" onClick={() => {
          const res = addBlogPost({ ...form, date: "", slug: "" });
          if (res.ok) {
            toast({ title: "Blog post added" });
            setForm({ title: "", excerpt: "", content: "", author: "Prolink Team", category: "General", readTime: "5 min read", cover: "" });
          } else toast({ title: "Could not add post", description: res.error, variant: "destructive" });
        }}><Plus className="h-4 w-4" /> Add Blog</Button>
      </Card>
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left p-3 font-bold">Title</th>
              <th className="text-left p-3 font-bold">Category</th>
              <th className="text-left p-3 font-bold">Author</th>
              <th className="text-left p-3 font-bold">Date</th>
              <th className="text-center p-3 font-bold">Status</th>
              <th className="text-right p-3 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {blogPosts.map((p) => (
              <tr key={p.slug} className="border-t hover:bg-muted/30">
                <td className="p-3 font-bold flex items-center gap-2"><FileText className="h-4 w-4 text-primary" />{p.title}</td>
                <td className="p-3 text-xs">{p.category}</td>
                <td className="p-3 text-xs">{p.author}</td>
                <td className="p-3 text-xs text-muted-foreground">{p.date}</td>
                <td className="p-3 text-center"><Badge className="bg-emerald-500">Published</Badge></td>
                <td className="p-3 text-right"><Button variant="ghost" size="sm" onClick={() => removeBlogPost(p.slug)}><Trash2 className="h-4 w-4" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export const AdminSettingsPage = () => {
  const { toast } = useToast();
  const { profile, updateProfile } = useStoreContent();
  const { admin, admins, createAdmin, removeAdmin, updatePassword } = useAdminAuth();
  const [adminForm, setAdminForm] = useState({ name: "", phone: "", password: "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", nextPassword: "" });
  const [localProfile, setLocalProfile] = useState(profile);

  const canManageUsers = useMemo(() => admin?.role === "super-admin", [admin?.role]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure store-wide preferences</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><SettingsIcon className="h-4 w-4 text-primary" /> Store Information</h2>
          <div><label className="text-xs font-bold">Store name</label><Input value={localProfile.storeName} onChange={(e) => setLocalProfile((p) => ({ ...p, storeName: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Tagline</label><Input value={localProfile.tagline} onChange={(e) => setLocalProfile((p) => ({ ...p, tagline: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Logo letter</label><Input value={localProfile.logoText} onChange={(e) => setLocalProfile((p) => ({ ...p, logoText: e.target.value.slice(0, 2).toUpperCase() }))} /></div>
          <div><label className="text-xs font-bold">Default currency</label><Input defaultValue="KSh (KES)" /></div>
          <Button onClick={() => { updateProfile(localProfile); toast({ title: "Settings saved" }); }}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Contact Details</h2>
          <div><label className="text-xs font-bold">Sales email</label><Input value={localProfile.salesEmail} onChange={(e) => setLocalProfile((p) => ({ ...p, salesEmail: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Phone / WhatsApp (display)</label><Input value={localProfile.phone} onChange={(e) => setLocalProfile((p) => ({ ...p, phone: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">WhatsApp number (international digits)</label><Input value={localProfile.whatsapp} onChange={(e) => setLocalProfile((p) => ({ ...p, whatsapp: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Office address</label><Input value={localProfile.address} onChange={(e) => setLocalProfile((p) => ({ ...p, address: e.target.value }))} /></div>
          <Button onClick={() => { updateProfile(localProfile); toast({ title: "Contact details saved" }); }}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Smartphone className="h-4 w-4 text-emerald-600" /> M-Pesa Integration</h2>
          <div><label className="text-xs font-bold">Merchant number</label><Input value={localProfile.mpesaMerchant} onChange={(e) => setLocalProfile((p) => ({ ...p, mpesaMerchant: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Business name</label><Input value={localProfile.mpesaName} onChange={(e) => setLocalProfile((p) => ({ ...p, mpesaName: e.target.value }))} /></div>
          <div><label className="text-xs font-bold">Confirmation prompt text</label><Input defaultValue="Pay to Prolink Merchant" /></div>
          <Button onClick={() => { updateProfile(localProfile); toast({ title: "M-Pesa settings saved" }); }}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Localization</h2>
          <div><label className="text-xs font-bold">Languages enabled</label><Input defaultValue="English, Swahili" /></div>
          <div><label className="text-xs font-bold">USD exchange rate (1 USD = KSh)</label><Input defaultValue="130" type="number" /></div>
          <div><label className="text-xs font-bold">Tax rate (%)</label><Input defaultValue="16" type="number" /></div>
          <Button onClick={() => toast({ title: "Localization saved" })}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Admin Users</h2>
          <div className="grid gap-2">
            <Input placeholder="Name" value={adminForm.name} onChange={(e) => setAdminForm((p) => ({ ...p, name: e.target.value }))} />
            <Input placeholder="Phone" value={adminForm.phone} onChange={(e) => setAdminForm((p) => ({ ...p, phone: e.target.value }))} />
            <Input placeholder="Password" type="password" value={adminForm.password} onChange={(e) => setAdminForm((p) => ({ ...p, password: e.target.value }))} />
          </div>
          <Button disabled={!canManageUsers} onClick={() => {
            const res = createAdmin({ ...adminForm, role: "admin" });
            if (res.ok) {
              toast({ title: "Admin created" });
              setAdminForm({ name: "", phone: "", password: "" });
            } else toast({ title: "Could not create admin", description: res.error, variant: "destructive" });
          }}>Create admin user</Button>
          <div className="space-y-2">
            {admins.map((a) => (
              <div key={a.id} className="flex items-center justify-between border rounded p-2 text-sm">
                <div>
                  <div className="font-semibold">{a.name} <span className="text-muted-foreground">({a.role})</span></div>
                  <div className="text-xs text-muted-foreground">{a.phone}</div>
                </div>
                {a.id !== "admin-root" && <Button variant="ghost" size="sm" disabled={!canManageUsers} onClick={() => removeAdmin(a.id)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            ))}
          </div>
          {!canManageUsers && <p className="text-xs text-muted-foreground">Only super admin can add/remove other admin users.</p>}
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold">Reset My Admin Password</h2>
          <Input type="password" placeholder="Current password" value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} />
          <Input type="password" placeholder="New password" value={pwForm.nextPassword} onChange={(e) => setPwForm((p) => ({ ...p, nextPassword: e.target.value }))} />
          <Button onClick={() => {
            if (!admin) return;
            const res = updatePassword(admin.id, pwForm.currentPassword, pwForm.nextPassword);
            if (res.ok) {
              toast({ title: "Password updated" });
              setPwForm({ currentPassword: "", nextPassword: "" });
            } else toast({ title: "Password update failed", description: res.error, variant: "destructive" });
          }}>Reset password</Button>
        </Card>
      </div>
    </div>
  );
};
