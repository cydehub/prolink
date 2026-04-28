import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Tag, Image as ImgIcon, Ticket, FileText, Settings as SettingsIcon, Mail, Smartphone, Globe } from "lucide-react";
import { categories, brands } from "@/data/categories";
import { blogPosts } from "@/data/blog";
import { useToast } from "@/hooks/use-toast";

const placeholderRows = [
  { code: "PROLINK10", desc: "10% off all orders", uses: 142, status: "active" },
  { code: "FREESHIP", desc: "Free delivery in Nairobi", uses: 87, status: "active" },
  { code: "WELCOME5", desc: "5% off for new customers", uses: 213, status: "active" },
  { code: "MPESA200", desc: "KSh 200 off M-Pesa orders", uses: 64, status: "expired" },
];

const placeholderCustomers = [
  { name: "John Mwangi", email: "john@email.com", phone: "0712 345 678", orders: 5, spent: 84500 },
  { name: "Grace Wanjiku", email: "grace@email.com", phone: "0723 456 789", orders: 3, spent: 47200 },
  { name: "David Kiprop", email: "david@email.com", phone: "0734 567 890", orders: 8, spent: 156800 },
  { name: "Mary Akinyi", email: "mary@email.com", phone: "0745 678 901", orders: 2, spent: 32100 },
  { name: "Peter Otieno", email: "peter@email.com", phone: "0756 789 012", orders: 12, spent: 287900 },
];

const placeholderBanners = [
  { title: "iPhone 15 Pro Max launch", placement: "Hero slider", status: "active" },
  { title: "MacBook Air M2 deal", placement: "Hero slider", status: "active" },
  { title: "Audio gear 30% off", placement: "Side promo", status: "active" },
  { title: "Black Friday teaser", placement: "Announcement bar", status: "draft" },
];

export const AdminCategoriesPage = () => (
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
          <Button size="sm" variant="outline" className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Add</Button>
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
          <Button size="sm" variant="outline" className="gap-1.5"><Plus className="h-3.5 w-3.5" /> Add</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <Badge key={b} variant="outline" className="text-sm">{b}</Badge>
          ))}
        </div>
      </Card>
    </div>
  </div>
);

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

export const AdminCouponsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Coupons</h1>
        <p className="text-sm text-muted-foreground">Discount codes & promotions</p>
      </div>
      <Button className="gap-2"><Plus className="h-4 w-4" /> New Coupon</Button>
    </div>
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-xs uppercase tracking-wide">
          <tr>
            <th className="text-left p-3 font-bold">Code</th>
            <th className="text-left p-3 font-bold">Description</th>
            <th className="text-right p-3 font-bold">Uses</th>
            <th className="text-center p-3 font-bold">Status</th>
          </tr>
        </thead>
        <tbody>
          {placeholderRows.map((r) => (
            <tr key={r.code} className="border-t hover:bg-muted/30">
              <td className="p-3 font-mono font-bold flex items-center gap-2"><Ticket className="h-4 w-4 text-primary" />{r.code}</td>
              <td className="p-3">{r.desc}</td>
              <td className="p-3 text-right">{r.uses}</td>
              <td className="p-3 text-center"><Badge className={r.status === "active" ? "bg-emerald-500" : "bg-muted-foreground"}>{r.status}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

export const AdminBannersPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Banners & Promotions</h1>
        <p className="text-sm text-muted-foreground">Manage homepage hero slides and promotional banners</p>
      </div>
      <Button className="gap-2"><Plus className="h-4 w-4" /> New Banner</Button>
    </div>
    <div className="grid sm:grid-cols-2 gap-4">
      {placeholderBanners.map((b) => (
        <Card key={b.title} className="p-5">
          <div className="aspect-[3/1] gradient-hero rounded-xl mb-3 flex items-center justify-center text-white font-display font-extrabold">
            <ImgIcon className="h-8 w-8 opacity-50" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold">{b.title}</div>
              <div className="text-xs text-muted-foreground">{b.placement}</div>
            </div>
            <Badge className={b.status === "active" ? "bg-emerald-500" : "bg-muted-foreground"}>{b.status}</Badge>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

export const AdminBlogPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Blog Posts</h1>
        <p className="text-sm text-muted-foreground">{blogPosts.length} published articles</p>
      </div>
      <Button className="gap-2"><Plus className="h-4 w-4" /> New Post</Button>
    </div>
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-xs uppercase tracking-wide">
          <tr>
            <th className="text-left p-3 font-bold">Title</th>
            <th className="text-left p-3 font-bold">Category</th>
            <th className="text-left p-3 font-bold">Author</th>
            <th className="text-left p-3 font-bold">Date</th>
            <th className="text-center p-3 font-bold">Status</th>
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
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

export const AdminSettingsPage = () => {
  const { toast } = useToast();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure store-wide preferences</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><SettingsIcon className="h-4 w-4 text-primary" /> Store Information</h2>
          <div><label className="text-xs font-bold">Store name</label><Input defaultValue="Prolink" /></div>
          <div><label className="text-xs font-bold">Tagline</label><Input defaultValue="Kenya's premier electronics destination" /></div>
          <div><label className="text-xs font-bold">Default currency</label><Input defaultValue="KSh (KES)" /></div>
          <Button onClick={() => toast({ title: "Settings saved" })}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Contact Details</h2>
          <div><label className="text-xs font-bold">Sales email</label><Input defaultValue="sales@prolink.co.ke" /></div>
          <div><label className="text-xs font-bold">Phone / WhatsApp</label><Input defaultValue="+254 712 345 678" /></div>
          <div><label className="text-xs font-bold">Office address</label><Input defaultValue="Tom Mboya Street, Nairobi CBD" /></div>
          <Button onClick={() => toast({ title: "Contact details saved" })}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Smartphone className="h-4 w-4 text-emerald-600" /> M-Pesa Integration</h2>
          <div><label className="text-xs font-bold">Merchant number</label><Input defaultValue="0116210895" /></div>
          <div><label className="text-xs font-bold">Business name</label><Input defaultValue="Prolink Merchant" /></div>
          <div><label className="text-xs font-bold">Confirmation prompt text</label><Input defaultValue="Pay to Prolink Merchant" /></div>
          <Button onClick={() => toast({ title: "M-Pesa settings saved" })}>Save changes</Button>
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Localization</h2>
          <div><label className="text-xs font-bold">Languages enabled</label><Input defaultValue="English, Swahili" /></div>
          <div><label className="text-xs font-bold">USD exchange rate (1 USD = KSh)</label><Input defaultValue="130" type="number" /></div>
          <div><label className="text-xs font-bold">Tax rate (%)</label><Input defaultValue="16" type="number" /></div>
          <Button onClick={() => toast({ title: "Localization saved" })}>Save changes</Button>
        </Card>
      </div>
    </div>
  );
};
