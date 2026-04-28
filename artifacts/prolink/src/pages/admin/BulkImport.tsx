import { useState, useRef } from "react";
import { Upload, Download, AlertTriangle, CheckCircle2, Zap, FileSpreadsheet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useProducts } from "@/contexts/ProductsContext";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@/data/products";

const TEMPLATE = `name,brand,category,price,oldPrice,stock,sku,shortDescription,imageUrl
Sample Phone X,Samsung,smartphones,45000,52000,12,SKU-PHN-001,Latest 5G smartphone,
Sample Laptop Pro,HP,laptops,72000,,8,SKU-LAP-001,Powerful business laptop,`;

const REQUIRED = ["name", "brand", "category", "price"];

const placeholderImage = (label: string) => {
  const enc = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f1f5f9"/><text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#94a3b8" font-weight="700">${label.slice(0, 20)}</text></svg>`,
  );
  return `data:image/svg+xml;utf8,${enc}`;
};

const parseCSV = (text: string): Record<string, string>[] => {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    // simple CSV split (no quoted commas)
    const cells = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = (cells[i] || "").trim(); });
    return row;
  });
};

interface RowResult {
  row: number;
  name: string;
  status: "added" | "skipped" | "forced";
  message: string;
}

export const AdminBulkImportPage = () => {
  const { addProduct } = useProducts();
  const { toast } = useToast();
  const [csv, setCsv] = useState("");
  const [forceImport, setForceImport] = useState(false);
  const [results, setResults] = useState<RowResult[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prolink-product-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setCsv(String(reader.result || ""));
    reader.readAsText(file);
  };

  const runImport = () => {
    const rows = parseCSV(csv);
    if (!rows.length) {
      toast({ title: "Nothing to import", description: "Paste CSV data or upload a file.", variant: "destructive" });
      return;
    }
    const out: RowResult[] = [];
    rows.forEach((row, idx) => {
      const rowNum = idx + 2; // header is row 1
      const missing = REQUIRED.filter((k) => !row[k]?.trim());
      if (missing.length && !forceImport) {
        out.push({ row: rowNum, name: row.name || "(unnamed)", status: "skipped", message: `Missing: ${missing.join(", ")}` });
        return;
      }
      const name = row.name?.trim() || `Imported Product ${rowNum}`;
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `imported-${Date.now()}-${rowNum}`;
      const price = Number(row.price) || (forceImport ? 999 : 0);
      const product: Product = {
        id: `imp-${Date.now()}-${rowNum}`,
        name,
        slug,
        brand: row.brand || "Generic",
        category: row.category || "accessories",
        subcategory: row.subcategory || undefined,
        price,
        oldPrice: Number(row.oldPrice) || undefined,
        sku: row.sku || `SKU-${Date.now().toString().slice(-6)}-${rowNum}`,
        stock: Number(row.stock) || 0,
        rating: Number(row.rating) || 4.5,
        reviewCount: Number(row.reviewCount) || 0,
        badge: (row.badge as Product["badge"]) || undefined,
        shortDescription: row.shortDescription || name,
        description: row.description || row.shortDescription || name,
        warranty: row.warranty || "1 Year Manufacturer Warranty",
        images: [
          row.imageUrl?.trim() || placeholderImage(name),
          row.imageUrl?.trim() || placeholderImage(name),
          row.imageUrl?.trim() || placeholderImage(name),
          row.imageUrl?.trim() || placeholderImage(name),
        ],
        specs: row.specs ? row.specs.split(";").map((s) => {
          const [l, v] = s.split(":");
          return { label: l?.trim() || "Spec", value: v?.trim() || "" };
        }) : [],
        tags: row.tags ? row.tags.split(";").map((t) => t.trim()).filter(Boolean) : [],
      };
      addProduct(product);
      out.push({
        row: rowNum,
        name,
        status: missing.length ? "forced" : "added",
        message: missing.length ? `Force-imported with missing: ${missing.join(", ")}` : "Added successfully",
      });
    });
    setResults(out);
    const added = out.filter((r) => r.status !== "skipped").length;
    const skipped = out.filter((r) => r.status === "skipped").length;
    toast({
      title: `Import complete: ${added} added`,
      description: skipped > 0 ? `${skipped} rows skipped (enable Force Import to include them).` : `All ${added} rows imported successfully.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">Bulk Product Import</h1>
          <p className="text-sm text-muted-foreground">Upload many products at once via CSV.</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={downloadTemplate}>
          <Download className="h-4 w-4" /> Download CSV Template
        </Button>
      </div>

      <Card className="p-5 border-2 border-dashed">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Upload className="h-7 w-7" />
          </div>
          <div>
            <h3 className="font-bold mb-1">Upload a CSV file</h3>
            <p className="text-xs text-muted-foreground">Drag & drop or click to browse. Your file will be parsed in your browser.</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
            data-testid="input-csv-file"
          />
          <Button onClick={() => fileRef.current?.click()} className="gap-2">
            <FileSpreadsheet className="h-4 w-4" /> Choose CSV File
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3 gap-4 flex-wrap">
          <h3 className="font-bold">CSV Data</h3>
          <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg">
            <Zap className={`h-5 w-5 ${forceImport ? "text-amber-600" : "text-muted-foreground"}`} />
            <div className="flex-1 min-w-0">
              <Label className="font-bold text-sm cursor-pointer flex items-center gap-2" htmlFor="force-toggle">
                Force Import
                {forceImport && <Badge className="bg-amber-500">ON</Badge>}
              </Label>
              <p className="text-[11px] text-muted-foreground">Skip validation and import rows even with missing required fields</p>
            </div>
            <Switch id="force-toggle" checked={forceImport} onCheckedChange={setForceImport} data-testid="switch-force-import" />
          </div>
        </div>
        <Textarea
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          placeholder={`Paste your CSV here, or upload a file above.\n\nFirst line must be headers. Required: name,brand,category,price\n\n${TEMPLATE}`}
          rows={12}
          className="font-mono text-xs"
          data-testid="textarea-csv"
        />
        <div className="flex items-center justify-between mt-3 flex-wrap gap-3">
          <p className="text-xs text-muted-foreground">
            {csv.trim() ? `${parseCSV(csv).length} rows ready` : "No data yet"}
          </p>
          <Button onClick={runImport} disabled={!csv.trim()} className="gap-2" data-testid="button-import">
            <Upload className="h-4 w-4" /> Import Products
          </Button>
        </div>
      </Card>

      {results.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-bold">Import Results</h3>
            <div className="flex gap-2 text-xs">
              <Badge className="bg-emerald-500">{results.filter((r) => r.status === "added").length} added</Badge>
              {results.some((r) => r.status === "forced") && (
                <Badge className="bg-amber-500">{results.filter((r) => r.status === "forced").length} forced</Badge>
              )}
              {results.some((r) => r.status === "skipped") && (
                <Badge variant="destructive">{results.filter((r) => r.status === "skipped").length} skipped</Badge>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left p-3 font-bold">Row</th>
                  <th className="text-left p-3 font-bold">Product</th>
                  <th className="text-left p-3 font-bold">Status</th>
                  <th className="text-left p-3 font-bold">Message</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-3 font-mono">{r.row}</td>
                    <td className="p-3 font-medium">{r.name}</td>
                    <td className="p-3">
                      {r.status === "added" && <span className="inline-flex items-center gap-1 text-emerald-600 font-bold"><CheckCircle2 className="h-3.5 w-3.5" /> Added</span>}
                      {r.status === "forced" && <span className="inline-flex items-center gap-1 text-amber-600 font-bold"><Zap className="h-3.5 w-3.5" /> Force-imported</span>}
                      {r.status === "skipped" && <span className="inline-flex items-center gap-1 text-red-500 font-bold"><AlertTriangle className="h-3.5 w-3.5" /> Skipped</span>}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{r.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

const Label = ({ children, htmlFor, className = "" }: { children: React.ReactNode; htmlFor?: string; className?: string }) => (
  <label htmlFor={htmlFor} className={`text-sm ${className}`}>{children}</label>
);
