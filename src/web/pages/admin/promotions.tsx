import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Percent, Tag, Plus, Edit3, Trash2, X, Save, Search, Copy,
  Calendar, CheckCircle2, XCircle, Clock, Eye, EyeOff,
  ShoppingBag, Users, TrendingUp, Zap, Gift, BarChart3
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface Coupon {
  id: string;
  code: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  perCustomer: number;
  startDate: string;
  endDate: string;
  active: boolean;
  categories: string[];
  description: string;
}

/* ── Mock Data ── */
const initialCoupons: Coupon[] = [
  {
    id: '1', code: 'SUMMER2026', name: 'ზაფხულის ფასდაკლება', type: 'percentage', value: 15,
    minOrder: 100, maxDiscount: 500, usageLimit: 500, usedCount: 187, perCustomer: 1,
    startDate: '2026-05-01', endDate: '2026-08-31', active: true,
    categories: ['phones', 'headphones', 'speakers'], description: '15% ფასდაკლება ტელეფონებზე, ყურსასმენებსა და დინამიკებზე',
  },
  {
    id: '2', code: 'FIRST10', name: 'პირველი შეკვეთა', type: 'percentage', value: 10,
    minOrder: 50, usageLimit: 0, usedCount: 342, perCustomer: 1,
    startDate: '2026-01-01', endDate: '2026-12-31', active: true,
    categories: [], description: 'ახალი მომხმარებლის 10% ფასდაკლება',
  },
  {
    id: '3', code: 'SAVE50', name: '50₾ ფასდაკლება', type: 'fixed', value: 50,
    minOrder: 300, usageLimit: 100, usedCount: 78, perCustomer: 2,
    startDate: '2026-04-15', endDate: '2026-06-15', active: true,
    categories: [], description: '50₾ ფასდაკლება 300₾-ზე მეტ შეკვეთაზე',
  },
  {
    id: '4', code: 'VIP20', name: 'VIP 20%', type: 'percentage', value: 20,
    minOrder: 500, maxDiscount: 1000, usageLimit: 50, usedCount: 50, perCustomer: 3,
    startDate: '2026-03-01', endDate: '2026-05-01', active: false,
    categories: [], description: 'VIP მომხმარებლებისთვის 20% ფასდაკლება (ვადაგასული)',
  },
  {
    id: '5', code: 'IPHONE500', name: 'iPhone ფასდაკლება', type: 'fixed', value: 500,
    minOrder: 2000, usageLimit: 30, usedCount: 12, perCustomer: 1,
    startDate: '2026-05-01', endDate: '2026-07-31', active: true,
    categories: ['phones'], description: '500₾ ფასდაკლება iPhone-ის შეძენისას',
  },
  {
    id: '6', code: 'BIRTHDAY', name: 'დაბადების დღე', type: 'percentage', value: 25,
    minOrder: 0, maxDiscount: 300, usageLimit: 0, usedCount: 56, perCustomer: 1,
    startDate: '2026-01-01', endDate: '2026-12-31', active: true,
    categories: [], description: 'დაბადების დღის სპეციალური ფასდაკლება 25%',
  },
];

const genId = () => Math.random().toString(36).slice(2, 10);

export default function Promotions() {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [query, setQuery] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'expired'>('all');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Coupon>({
    id: '', code: '', name: '', type: 'percentage', value: 10, minOrder: 0,
    usageLimit: 0, usedCount: 0, perCustomer: 1, startDate: '', endDate: '',
    active: true, categories: [], description: '',
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setModal(false); };
    if (modal) { document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler); }
  }, [modal]);

  const now = new Date().toISOString().split('T')[0];

  const filtered = coupons.filter(c => {
    const q = query.toLowerCase();
    const matchQuery = c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
    const isExpired = c.endDate < now || (c.usageLimit > 0 && c.usedCount >= c.usageLimit);
    const matchFilter = filterActive === 'all' || (filterActive === 'active' ? (c.active && !isExpired) : (!c.active || isExpired));
    return matchQuery && matchFilter;
  });

  const openAdd = () => {
    setForm({
      id: genId(), code: '', name: '', type: 'percentage', value: 10, minOrder: 0,
      usageLimit: 0, usedCount: 0, perCustomer: 1,
      startDate: new Date().toISOString().split('T')[0], endDate: '',
      active: true, categories: [], description: '',
    });
    setEditing(false);
    setModal(true);
  };
  const openEdit = (c: Coupon) => { setForm({ ...c }); setEditing(true); setModal(true); };
  const save = () => {
    if (!form.code || !form.name) return;
    const updated = { ...form, code: form.code.toUpperCase().replace(/\s/g, '') };
    if (editing) setCoupons(prev => prev.map(c => c.id === updated.id ? updated : c));
    else setCoupons(prev => [updated, ...prev]);
    setModal(false);
  };
  const deleteCoupon = (id: string) => setCoupons(prev => prev.filter(c => c.id !== id));
  const toggleActive = (id: string) => setCoupons(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activeCoupons = coupons.filter(c => c.active && c.endDate >= now);
  const totalUsed = coupons.reduce((s, c) => s + c.usedCount, 0);
  // Approximate total discount given
  const estDiscountGiven = coupons.reduce((s, c) => s + c.usedCount * (c.type === 'percentage' ? (c.maxDiscount || c.value * 10) : c.value), 0);

  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
  );

  return (
    <AdminLayout title="ფასდაკლებები & პრომოკოდები" subtitle={`${activeCoupons.length} აქტიური კუპონი`}>
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'აქტიური კუპონები', value: activeCoupons.length.toString(), icon: Tag, color: 'text-primary bg-primary/10' },
          { label: 'სულ გამოყენება', value: totalUsed.toString(), icon: ShoppingBag, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'სავარ. ფასდაკლება', value: `~${estDiscountGiven.toLocaleString()} ₾`, icon: TrendingUp, color: 'text-violet-500 bg-violet-500/10' },
          { label: 'ვადაგასული', value: coupons.filter(c => c.endDate < now || !c.active).length.toString(), icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}><s.icon size={16} /></div>
            <p className="font-display font-bold text-xl">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ძებნა: კოდი, სახელი..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'expired'] as const).map(f => (
            <button key={f} onClick={() => setFilterActive(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${filterActive === f ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground'}`}>
              {f === 'all' ? 'ყველა' : f === 'active' ? 'აქტიური' : 'ვადაგასული'}
            </button>
          ))}
        </div>
        <button onClick={openAdd} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
          <Plus size={16} /> ახალი კუპონი
        </button>
      </div>

      {/* Coupons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c, i) => {
          const isExpired = c.endDate < now;
          const isExhausted = c.usageLimit > 0 && c.usedCount >= c.usageLimit;
          const isLive = c.active && !isExpired && !isExhausted;
          const usagePct = c.usageLimit > 0 ? Math.round((c.usedCount / c.usageLimit) * 100) : 0;

          return (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`bg-card border rounded-2xl overflow-hidden transition-all group ${isLive ? 'border-border hover:border-primary/40' : 'border-border/50 opacity-70'}`}>
              {/* Header strip */}
              <div className={`px-5 py-3 flex items-center justify-between ${isLive ? 'bg-primary/5' : 'bg-muted/30'}`}>
                <div className="flex items-center gap-2">
                  <button onClick={() => copyCode(c.code, c.id)} className="flex items-center gap-1.5 font-mono font-black text-sm tracking-wider hover:text-primary transition-colors"
                    title="კოპირება">
                    {c.code}
                    <Copy size={11} className={copiedId === c.id ? 'text-emerald-500' : 'text-muted-foreground'} />
                  </button>
                  {copiedId === c.id && <span className="text-[10px] text-emerald-500 font-semibold">კოპირდა!</span>}
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  isLive ? 'bg-emerald-500/10 text-emerald-500' :
                  isExpired ? 'bg-muted text-muted-foreground' :
                  'bg-destructive/10 text-destructive'
                }`}>
                  {isLive ? 'აქტიური' : isExpired ? 'ვადაგასული' : isExhausted ? 'ამოწურული' : 'გათიშული'}
                </span>
              </div>

              <div className="p-5">
                <h3 className="font-display font-bold text-sm mb-1">{c.name}</h3>
                <p className="text-xs text-muted-foreground mb-3">{c.description}</p>

                {/* Value display */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-black text-3xl text-primary">{c.value}</span>
                    <span className="font-display font-bold text-lg text-primary">{c.type === 'percentage' ? '%' : '₾'}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {c.minOrder > 0 && <p>მინ. {c.minOrder} ₾</p>}
                    {c.maxDiscount && <p>მაქს. -{c.maxDiscount} ₾</p>}
                  </div>
                </div>

                {/* Usage bar */}
                {c.usageLimit > 0 && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                      <span>გამოყენება</span>
                      <span className="font-mono">{c.usedCount}/{c.usageLimit}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${usagePct >= 90 ? 'bg-destructive' : usagePct >= 60 ? 'bg-amber-500' : 'bg-primary'}`}
                        style={{ width: `${Math.min(usagePct, 100)}%` }} />
                    </div>
                  </div>
                )}

                {/* Meta */}
                <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground mb-3">
                  <span className="flex items-center gap-1"><Calendar size={9} /> {c.startDate} — {c.endDate}</span>
                  <span className="flex items-center gap-1"><Users size={9} /> {c.perCustomer}×/მომხმ.</span>
                  {c.categories.length > 0 && <span className="flex items-center gap-1"><Tag size={9} /> {c.categories.join(', ')}</span>}
                </div>

                {/* Actions */}
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(c)} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border border-border hover:bg-muted"><Edit3 size={12} /> რედაქტ.</button>
                  <button onClick={() => toggleActive(c.id)} className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border border-border hover:bg-muted">
                    {c.active ? <><EyeOff size={12} /> გათიშვა</> : <><Eye size={12} /> ჩართვა</>}
                  </button>
                  <button onClick={() => deleteCoupon(c.id)} className="py-2 px-3 rounded-xl text-xs border border-border hover:bg-destructive/10 text-destructive"><Trash2 size={12} /></button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            <Gift size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">კუპონი ვერ მოიძებნა</p>
          </div>
        )}
      </div>

      {/* ═══ COUPON MODAL ═══ */}
      <AnimatePresence>
        {modal && (
          <>
            <Overlay onClose={() => setModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[5%] bottom-[5%] max-w-xl mx-auto bg-card border border-border rounded-2xl z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="font-display font-bold text-lg">{editing ? 'კუპონის რედაქტირება' : 'ახალი კუპონი'}</h2>
                <button onClick={() => setModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>კუპონის კოდი</label><input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} className={inputCls + ' font-mono'} placeholder="SUMMER2026" /></div>
                  <div><label className={labelCls}>სახელი</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="ზაფხულის ფასდაკლება" /></div>
                </div>

                <div><label className={labelCls}>აღწერა</label><input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputCls} /></div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>ტიპი</label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percentage' | 'fixed' }))} className={inputCls}>
                      <option value="percentage">პროცენტული (%)</option>
                      <option value="fixed">ფიქსირებული (₾)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>ღირებულება ({form.type === 'percentage' ? '%' : '₾'})</label>
                    <input type="number" min={1} value={form.value || ''} onChange={e => setForm(f => ({ ...f, value: Number(e.target.value) }))} className={inputCls} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div><label className={labelCls}>მინ. შეკვეთა (₾)</label><input type="number" value={form.minOrder || ''} onChange={e => setForm(f => ({ ...f, minOrder: Number(e.target.value) }))} className={inputCls} placeholder="0" /></div>
                  {form.type === 'percentage' && (
                    <div><label className={labelCls}>მაქს. ფასდაკლ. (₾)</label><input type="number" value={form.maxDiscount || ''} onChange={e => setForm(f => ({ ...f, maxDiscount: Number(e.target.value) || undefined }))} className={inputCls} placeholder="∞" /></div>
                  )}
                  <div><label className={labelCls}>ლიმიტი (0=∞)</label><input type="number" value={form.usageLimit} onChange={e => setForm(f => ({ ...f, usageLimit: Number(e.target.value) }))} className={inputCls} placeholder="0" /></div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div><label className={labelCls}>მომხმ./ჯერ</label><input type="number" min={1} value={form.perCustomer} onChange={e => setForm(f => ({ ...f, perCustomer: Number(e.target.value) }))} className={inputCls} /></div>
                  <div><label className={labelCls}>დაწყება</label><input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className={inputCls} /></div>
                  <div><label className={labelCls}>დასრულება</label><input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className={inputCls} /></div>
                </div>

                <div>
                  <label className={labelCls}>კატეგორიები (ცარიელი = ყველა)</label>
                  <input value={form.categories.join(', ')} onChange={e => setForm(f => ({ ...f, categories: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} className={inputCls} placeholder="phones, headphones, speakers" />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 rounded" />
                  <span className="text-sm font-medium">აქტიური</span>
                </label>

                {/* Preview */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <p className="text-xs font-semibold text-primary mb-2">პრევიუ:</p>
                  <p className="text-sm">{form.name || 'კუპონი'} — <strong>{form.value}{form.type === 'percentage' ? '%' : '₾'}</strong> ფასდაკლება</p>
                  {form.minOrder > 0 && <p className="text-xs text-muted-foreground mt-1">მინ. შეკვეთა: {form.minOrder}₾</p>}
                  {form.maxDiscount && form.type === 'percentage' && <p className="text-xs text-muted-foreground">მაქს. ფასდაკლება: {form.maxDiscount}₾</p>}
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border shrink-0">
                <button onClick={() => setModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={save} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
