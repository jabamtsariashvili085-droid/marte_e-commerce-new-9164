import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Download, Upload, FileSpreadsheet, FileText, Package, CheckCircle2,
  AlertCircle, Clock, ArrowRight, Database, RefreshCw, Trash2
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { products } from '../../lib/products';

/* ── Types ── */
interface ImportJob {
  id: string;
  fileName: string;
  type: 'products' | 'categories' | 'stock';
  status: 'completed' | 'failed' | 'processing';
  rows: number;
  errors: number;
  date: string;
}

/* ── Mock history ── */
const initialJobs: ImportJob[] = [
  { id: '1', fileName: 'products_may_2026.csv', type: 'products', status: 'completed', rows: 45, errors: 0, date: '2026-05-05 14:30' },
  { id: '2', fileName: 'stock_update.xlsx', type: 'stock', status: 'completed', rows: 120, errors: 3, date: '2026-05-03 10:15' },
  { id: '3', fileName: 'categories_new.csv', type: 'categories', status: 'failed', rows: 0, errors: 1, date: '2026-05-01 09:00' },
  { id: '4', fileName: 'products_april.csv', type: 'products', status: 'completed', rows: 38, errors: 1, date: '2026-04-28 16:45' },
];

const genId = () => Math.random().toString(36).slice(2, 10);

export default function ImportExport() {
  const [jobs, setJobs] = useState(initialJobs);
  const [importing, setImporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'xlsx'>('csv');
  const [exportType, setExportType] = useState<'products' | 'categories' | 'stock' | 'orders'>('products');
  const [exported, setExported] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  /* ── Export handler ── */
  const handleExport = () => {
    setExported(false);
    if (exportType === 'products') {
      const headers = ['ID', 'Name', 'Brand', 'Category', 'SKU', 'Barcode', 'Price', 'OriginalPrice', 'StockCount', 'InStock', 'Rating', 'Image'];
      const rows = products.map(p => [p.id, p.name, p.brand, p.category, p.sku, p.barcode, p.price, p.originalPrice || '', p.stockCount, p.inStock, p.rating, p.image].join(','));
      const csv = [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      // For other types, show success feedback
      const csv = exportType === 'stock'
        ? ['SKU,Name,StockCount,Value', ...products.map(p => `${p.sku},${p.name},${p.stockCount},${p.price * p.stockCount}`)].join('\n')
        : 'id,name\n1,phones\n2,headphones';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${exportType}_export_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  /* ── Import handler (simulated) ── */
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    // Simulate processing
    setTimeout(() => {
      const newJob: ImportJob = {
        id: genId(),
        fileName: file.name,
        type: 'products',
        status: 'completed',
        rows: Math.floor(Math.random() * 50) + 10,
        errors: Math.floor(Math.random() * 3),
        date: new Date().toLocaleString('ka-GE'),
      };
      setJobs(prev => [newJob, ...prev]);
      setImporting(false);
    }, 2000);
    if (fileRef.current) fileRef.current.value = '';
  };

  const deleteJob = (id: string) => setJobs(prev => prev.filter(j => j.id !== id));

  const statusIcon = (s: ImportJob['status']) => {
    if (s === 'completed') return <CheckCircle2 size={14} className="text-emerald-500" />;
    if (s === 'failed') return <AlertCircle size={14} className="text-destructive" />;
    return <RefreshCw size={14} className="text-primary animate-spin" />;
  };
  const statusLabel = (s: ImportJob['status']) => s === 'completed' ? 'დასრულებული' : s === 'failed' ? 'წარუმატებელი' : 'მუშავდება...';
  const statusCls = (s: ImportJob['status']) => s === 'completed' ? 'bg-emerald-500/10 text-emerald-600' : s === 'failed' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary';

  const typeIcons: Record<string, typeof Package> = { products: Package, categories: FileText, stock: Database, orders: FileSpreadsheet };

  return (
    <AdminLayout title="იმპორტი / ექსპორტი" subtitle="პროდუქტების მასობრივი მართვა">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* ═══ EXPORT CARD ═══ */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Download size={18} className="text-emerald-500" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base">ექსპორტი</h3>
              <p className="text-xs text-muted-foreground">მონაცემების ექსპორტი CSV/Excel ფორმატში</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">მონაცემის ტიპი</label>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { key: 'products' as const, label: 'პროდუქტები', icon: Package, count: products.length },
                  { key: 'stock' as const, label: 'მარაგები', icon: Database, count: products.length },
                  { key: 'categories' as const, label: 'კატეგორიები', icon: FileText, count: 8 },
                  { key: 'orders' as const, label: 'შეკვეთები', icon: FileSpreadsheet, count: 234 },
                ]).map(t => (
                  <button key={t.key} onClick={() => setExportType(t.key)}
                    className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${
                      exportType === t.key ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'
                    }`}>
                    <t.icon size={16} className={exportType === t.key ? 'text-primary' : 'text-muted-foreground'} />
                    <div>
                      <p className="text-sm font-semibold">{t.label}</p>
                      <p className="text-[11px] text-muted-foreground">{t.count} ჩანაწერი</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">ფორმატი</label>
              <div className="flex gap-2">
                {(['csv', 'xlsx'] as const).map(f => (
                  <button key={f} onClick={() => setExportFormat(f)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      exportFormat === f ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}>
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleExport}
              className="w-full gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              <Download size={16} />
              {exported ? '✓ ექსპორტირდა!' : `ექსპორტი ${exportFormat.toUpperCase()}`}
            </button>
          </div>
        </motion.div>

        {/* ═══ IMPORT CARD ═══ */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Upload size={18} className="text-primary" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base">იმპორტი</h3>
              <p className="text-xs text-muted-foreground">CSV/Excel ფაილიდან მასობრივი დამატება</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Drag & drop area */}
            <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center hover:border-primary/40 transition-all cursor-pointer"
              onClick={() => fileRef.current?.click()}>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleImport} />
              {importing ? (
                <div className="flex flex-col items-center gap-3">
                  <RefreshCw size={28} className="text-primary animate-spin" />
                  <p className="text-sm font-semibold">იმპორტი მიმდინარეობს...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Upload size={24} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-1">ფაილის ატვირთვა</p>
                    <p className="text-xs text-muted-foreground">CSV ან Excel (.xlsx) ფაილი</p>
                  </div>
                </div>
              )}
            </div>

            {/* Template download */}
            <div className="bg-muted/50 rounded-xl p-4">
              <p className="text-xs font-semibold mb-2">შაბლონის გადმოწერა</p>
              <p className="text-[11px] text-muted-foreground mb-3">სწორი ფორმატისთვის გამოიყენეთ ჩვენი შაბლონი</p>
              <div className="flex gap-2">
                <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-card border border-border hover:bg-muted transition-all">
                  <FileSpreadsheet size={12} /> პროდუქტების შაბლონი
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-card border border-border hover:bg-muted transition-all">
                  <FileSpreadsheet size={12} /> მარაგების შაბლონი
                </button>
              </div>
            </div>

            {/* Import rules */}
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground">მოთხოვნები:</p>
              <p>• პირველი ხაზი = სვეტების სახელები (Name, SKU, Price...)</p>
              <p>• SKU უნიკალური უნდა იყოს</p>
              <p>• ფასი რიცხვითი (მაგ. 1299, არა "1,299 ₾")</p>
              <p>• არსებული SKU-ს შემთხვევაში მონაცემი განახლდება</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ═══ IMPORT HISTORY ═══ */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h3 className="font-display font-bold text-base">იმპორტის ისტორია</h3>
            <p className="text-xs text-muted-foreground">ბოლო იმპორტ/ექსპორტ ოპერაციები</p>
          </div>
        </div>
        <div className="divide-y divide-border">
          {jobs.map((job, i) => {
            const Icon = typeIcons[job.type] || Package;
            return (
              <motion.div key={job.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{job.fileName}</p>
                  <p className="text-xs text-muted-foreground">{job.date}</p>
                </div>
                <div className="text-right shrink-0">
                  {job.rows > 0 && <p className="text-xs font-mono">{job.rows} ხაზი</p>}
                  {job.errors > 0 && <p className="text-[11px] text-amber-500">{job.errors} შეცდომა</p>}
                </div>
                <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusCls(job.status)}`}>
                  {statusIcon(job.status)} {statusLabel(job.status)}
                </span>
                <button onClick={() => deleteJob(job.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                  <Trash2 size={13} />
                </button>
              </motion.div>
            );
          })}
          {jobs.length === 0 && (
            <div className="py-12 text-center text-muted-foreground text-sm">ისტორია ცარიელია</div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
