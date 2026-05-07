import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Plus, Search, Edit3, Trash2, Package, AlertTriangle, X, Save,
  Tag, Warehouse, ArrowDownCircle, ArrowUpCircle, BarChart3, Eye,
  ImagePlus, Upload, Link2
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { products as initialProducts, categories as initialCategories } from '../../lib/products';
import type { Product } from '../../lib/store';

/* ───── Types ───── */
interface Category {
  id: string;
  icon: string;
  count: number;
  nameKa?: string;
  nameEn?: string;
  nameRu?: string;
}

interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  date: string;
}

type TabKey = 'products' | 'categories' | 'warehouse';

/* ───── Helpers ───── */
const genId = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().split('T')[0];

const categoryIcons = ['📱','🔊','🎧','📲','⌚','🔌','💻','🖥️','🎮','📷','🖨️','🔋','🛡️','📦','🎒'];

/* ───── Empty form templates ───── */
const emptyProduct: Product = {
  id: '', name: '', nameKa: '', nameRu: '', brand: '', category: '',
  price: 0, image: '', images: [], inStock: true, stockCount: 0,
  barcode: '', sku: '', specs: {},
  descriptionKa: '', descriptionEn: '', descriptionRu: '',
  rating: 0, reviewCount: 0,
};

const emptyCategory: Category = { id: '', icon: '📦', count: 0, nameKa: '', nameEn: '', nameRu: '' };

/* ═══════════════════════════════════════════════ */
export default function Inventory() {
  const { t } = useTranslation();

  /* ── Shared state ── */
  const [tab, setTab] = useState<TabKey>('products');
  const [prods, setProds] = useState<Product[]>(initialProducts);
  const [cats, setCats] = useState<Category[]>(
    initialCategories.map(c => ({ ...c, nameKa: c.id, nameEn: c.id, nameRu: c.id }))
  );
  const [movements, setMovements] = useState<StockMovement[]>([]);

  /* ── Product state ── */
  const [prodQuery, setProdQuery] = useState('');
  const [prodModal, setProdModal] = useState(false);
  const [prodForm, setProdForm] = useState<Product>(emptyProduct);
  const [prodEditing, setProdEditing] = useState(false);
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<string | null>(null);
  const [specKey, setSpecKey] = useState('');
  const [specVal, setSpecVal] = useState('');

  /* ── Category state ── */
  const [catModal, setCatModal] = useState(false);
  const [catForm, setCatForm] = useState<Category>(emptyCategory);
  const [catEditing, setCatEditing] = useState(false);
  const [confirmDeleteCat, setConfirmDeleteCat] = useState<string | null>(null);

  /* ── Warehouse state ── */
  const [stockModal, setStockModal] = useState(false);
  const [stockType, setStockType] = useState<'in' | 'out'>('in');
  const [stockProductId, setStockProductId] = useState('');
  const [stockQty, setStockQty] = useState(1);
  const [stockReason, setStockReason] = useState('');

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") { setProdModal(false); setCatModal(false); setStockModal(false); setConfirmDeleteProd(null); setConfirmDeleteCat(null); } };
    document.addEventListener("keydown", h); return () => document.removeEventListener("keydown", h);
  }, []);
  const [whQuery, setWhQuery] = useState('');

  /* ── Derived ── */
  const filteredProds = prods.filter(p =>
    p.name.toLowerCase().includes(prodQuery.toLowerCase()) ||
    p.brand.toLowerCase().includes(prodQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(prodQuery.toLowerCase()) ||
    p.barcode.includes(prodQuery)
  );
  const lowStock = prods.filter(p => p.stockCount <= 5 && p.inStock);
  const outOfStock = prods.filter(p => !p.inStock || p.stockCount === 0);
  const totalValue = prods.reduce((s, p) => s + p.price * p.stockCount, 0);

  /* ════════════════════════════════════════════ */
  /*  PRODUCT handlers                           */
  /* ════════════════════════════════════════════ */
  const openAddProduct = () => {
    setProdForm({ ...emptyProduct, id: genId() });
    setProdEditing(false);
    setProdModal(true);
  };
  const openEditProduct = (p: Product) => {
    setProdForm({ ...p });
    setProdEditing(true);
    setProdModal(true);
  };
  const saveProduct = () => {
    if (!prodForm.name || !prodForm.sku) return;
    const updated = { ...prodForm, inStock: prodForm.stockCount > 0 };
    if (prodEditing) {
      setProds(prev => prev.map(p => (p.id === updated.id ? updated : p)));
    } else {
      setProds(prev => [...prev, updated]);
    }
    // update category counts
    setCats(prev => prev.map(c => ({
      ...c,
      count: (prodEditing ? prods.map(p => p.id === updated.id ? updated : p) : [...prods, updated])
        .filter(p => p.category === c.id).length,
    })));
    setProdModal(false);
  };
  const deleteProduct = (id: string) => {
    setProds(prev => prev.filter(p => p.id !== id));
    setConfirmDeleteProd(null);
  };
  const addSpec = () => {
    if (!specKey.trim()) return;
    setProdForm(f => ({ ...f, specs: { ...f.specs, [specKey]: specVal } }));
    setSpecKey('');
    setSpecVal('');
  };
  const removeSpec = (key: string) => {
    setProdForm(f => {
      const s = { ...f.specs };
      delete s[key];
      return { ...f, specs: s };
    });
  };

  /* ════════════════════════════════════════════ */
  /*  CATEGORY handlers                          */
  /* ════════════════════════════════════════════ */
  const openAddCat = () => {
    setCatForm({ ...emptyCategory, id: '' });
    setCatEditing(false);
    setCatModal(true);
  };
  const openEditCat = (c: Category) => {
    setCatForm({ ...c });
    setCatEditing(true);
    setCatModal(true);
  };
  const saveCat = () => {
    if (!catForm.id) return;
    const slug = catForm.id.toLowerCase().replace(/\s+/g, '-');
    const updated = { ...catForm, id: slug, count: prods.filter(p => p.category === slug).length };
    if (catEditing) {
      setCats(prev => prev.map(c => (c.id === catForm.id ? updated : c)));
    } else {
      if (cats.find(c => c.id === slug)) return; // no dups
      setCats(prev => [...prev, updated]);
    }
    setCatModal(false);
  };
  const deleteCat = (id: string) => {
    setCats(prev => prev.filter(c => c.id !== id));
    setConfirmDeleteCat(null);
  };

  /* ════════════════════════════════════════════ */
  /*  WAREHOUSE handlers                         */
  /* ════════════════════════════════════════════ */
  const openStockModal = (type: 'in' | 'out', productId?: string) => {
    setStockType(type);
    setStockProductId(productId || (prods[0]?.id ?? ''));
    setStockQty(1);
    setStockReason('');
    setStockModal(true);
  };
  const saveStockMovement = () => {
    if (!stockProductId || stockQty <= 0) return;
    const prod = prods.find(p => p.id === stockProductId);
    if (!prod) return;
    const newCount = stockType === 'in'
      ? prod.stockCount + stockQty
      : Math.max(0, prod.stockCount - stockQty);
    setProds(prev => prev.map(p =>
      p.id === stockProductId ? { ...p, stockCount: newCount, inStock: newCount > 0 } : p
    ));
    setMovements(prev => [{
      id: genId(),
      productId: stockProductId,
      productName: prod.name,
      type: stockType,
      quantity: stockQty,
      reason: stockReason || (stockType === 'in' ? 'შემოსვლა' : 'გასვლა'),
      date: today(),
    }, ...prev]);
    setStockModal(false);
  };

  const filteredWarehouse = prods.filter(p =>
    p.name.toLowerCase().includes(whQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(whQuery.toLowerCase())
  );

  /* ═══════════════════════════════════════════════ */
  /*  Shared UI pieces                              */
  /* ═══════════════════════════════════════════════ */
  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';
  const tabBtnCls = (active: boolean) =>
    `px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      active ? 'gradient-bg text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'
    }`;

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
  );

  /* ═══════════════════════════════════════════════ */
  /*  RENDER                                        */
  /* ═══════════════════════════════════════════════ */
  return (
    <AdminLayout title="ინვენტარი" subtitle={`${prods.length} პროდუქტი • ${cats.length} კატეგორია`}>
      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          { key: 'products' as TabKey, label: 'პროდუქტები', icon: Package },
          { key: 'categories' as TabKey, label: 'კატეგორიები', icon: Tag },
          { key: 'warehouse' as TabKey, label: 'საწყობი', icon: Warehouse },
        ]).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={tabBtnCls(tab === t.key)}>
            <t.icon size={14} className="inline mr-1.5 -mt-0.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══════════  TAB: PRODUCTS  ═══════════ */}
      {tab === 'products' && (
        <>
          {lowStock.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3">
              <AlertTriangle size={16} className="text-amber-500 shrink-0" />
              <p className="text-sm text-amber-600 dark:text-amber-400">
                <strong>{lowStock.length}</strong> პროდუქტს ამოეწურა მარაგი
              </p>
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={prodQuery} onChange={e => setProdQuery(e.target.value)}
                placeholder="ძებნა: სახელი, SKU, ბარკოდი..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
            </div>
            <button onClick={openAddProduct}
              className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
              <Plus size={16} /> პროდუქტის დამატება
            </button>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border bg-muted/30">
                  <tr>
                    {['პროდუქტი','SKU','კატეგორია','ფასი','მარაგი','სტატუსი',''].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredProds.map((p, i) => (
                    <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image || 'https://placehold.co/40x40/1a1a2e/ffffff?text=?'} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                          <div><p className="text-sm font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.brand}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3"><span className="font-mono text-xs text-muted-foreground">{p.sku}</span></td>
                      <td className="px-5 py-3"><span className="text-xs px-2.5 py-1 rounded-full bg-muted font-medium">{p.category}</span></td>
                      <td className="px-5 py-3">
                        <p className="font-mono font-bold text-sm">{p.price.toLocaleString()} ₾</p>
                        {p.originalPrice && <p className="font-mono text-xs text-muted-foreground line-through">{p.originalPrice.toLocaleString()} ₾</p>}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-bold text-sm ${p.stockCount <= 5 ? 'text-amber-500' : ''}`}>{p.stockCount}</span>
                          {p.stockCount <= 5 && <AlertTriangle size={12} className="text-amber-500" />}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          p.inStock && p.stockCount > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'
                        }`}>{p.inStock && p.stockCount > 0 ? 'მარაგშია' : 'ამოიწურა'}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditProduct(p)} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Edit3 size={14} /></button>
                          <button onClick={() => setConfirmDeleteProd(p.id)} className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                  {filteredProds.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-12 text-muted-foreground text-sm">პროდუქტი ვერ მოიძებნა</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ═══════════  TAB: CATEGORIES  ═══════════ */}
      {tab === 'categories' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-muted-foreground">{cats.length} კატეგორია</p>
            <button onClick={openAddCat}
              className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity">
              <Plus size={16} /> კატეგორიის დამატება
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cats.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{c.icon}</span>
                    <div>
                      <h3 className="font-display font-bold text-base">{c.nameKa || c.id}</h3>
                      <p className="text-xs text-muted-foreground font-mono">/{c.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditCat(c)} className="p-1.5 rounded-lg hover:bg-muted"><Edit3 size={13} /></button>
                    <button onClick={() => setConfirmDeleteCat(c.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={13} /></button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-muted font-semibold">
                    {prods.filter(p => p.category === c.id).length} პროდუქტი
                  </span>
                  {c.nameEn && <span className="text-xs text-muted-foreground">EN: {c.nameEn}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ═══════════  TAB: WAREHOUSE  ═══════════ */}
      {tab === 'warehouse' && (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'ჯამური ღირებულება', value: `${totalValue.toLocaleString()} ₾`, icon: BarChart3, color: 'text-primary' },
              { label: 'ჯამური პროდუქტი', value: prods.reduce((s, p) => s + p.stockCount, 0).toString(), icon: Package, color: 'text-blue-500' },
              { label: 'დაბალი მარაგი', value: lowStock.length.toString(), icon: AlertTriangle, color: 'text-amber-500' },
              { label: 'ამოწურული', value: outOfStock.length.toString(), icon: Trash2, color: 'text-destructive' },
            ].map(k => (
              <div key={k.label} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <k.icon size={14} className={k.color} />
                  <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{k.label}</span>
                </div>
                <p className="font-display font-bold text-xl">{k.value}</p>
              </div>
            ))}
          </div>

          {/* Actions & search */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={whQuery} onChange={e => setWhQuery(e.target.value)}
                placeholder="ძებნა..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
            </div>
            <button onClick={() => openStockModal('in')}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
              <ArrowDownCircle size={16} /> შემოსვლა
            </button>
            <button onClick={() => openStockModal('out')}
              className="bg-orange-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
              <ArrowUpCircle size={16} /> გასვლა
            </button>
          </div>

          {/* Stock table */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border bg-muted/30">
                  <tr>
                    {['პროდუქტი','SKU','მარაგი','ღირებულება','სტატუსი',''].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredWarehouse.map(p => {
                    const status = p.stockCount === 0 ? 'empty' : p.stockCount <= 5 ? 'low' : 'ok';
                    return (
                      <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={p.image || 'https://placehold.co/40x40/1a1a2e/ffffff?text=?'} alt="" className="w-9 h-9 rounded-lg object-cover" />
                            <span className="text-sm font-semibold">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                        <td className="px-5 py-3">
                          <span className={`font-mono font-bold text-sm ${status === 'low' ? 'text-amber-500' : status === 'empty' ? 'text-destructive' : ''}`}>
                            {p.stockCount}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono text-sm">{(p.price * p.stockCount).toLocaleString()} ₾</td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            status === 'ok' ? 'bg-emerald-500/10 text-emerald-500' :
                            status === 'low' ? 'bg-amber-500/10 text-amber-500' :
                            'bg-destructive/10 text-destructive'
                          }`}>
                            {status === 'ok' ? 'ნორმა' : status === 'low' ? 'დაბალი' : 'ამოწურული'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openStockModal('in', p.id)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-600" title="შემოსვლა">
                              <ArrowDownCircle size={14} />
                            </button>
                            <button onClick={() => openStockModal('out', p.id)} className="p-1.5 rounded-lg hover:bg-orange-500/10 text-orange-600" title="გასვლა">
                              <ArrowUpCircle size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Movement history */}
          {movements.length > 0 && (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-muted/30">
                <h3 className="font-display font-bold text-sm">მოძრაობის ისტორია</h3>
              </div>
              <div className="divide-y divide-border max-h-80 overflow-y-auto">
                {movements.map(m => (
                  <div key={m.id} className="px-5 py-3 flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      m.type === 'in' ? 'bg-emerald-500/10' : 'bg-orange-500/10'
                    }`}>
                      {m.type === 'in'
                        ? <ArrowDownCircle size={14} className="text-emerald-500" />
                        : <ArrowUpCircle size={14} className="text-orange-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{m.productName}</p>
                      <p className="text-xs text-muted-foreground">{m.reason}</p>
                    </div>
                    <span className={`font-mono font-bold text-sm ${m.type === 'in' ? 'text-emerald-500' : 'text-orange-500'}`}>
                      {m.type === 'in' ? '+' : '-'}{m.quantity}
                    </span>
                    <span className="text-xs text-muted-foreground">{m.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════ */}
      {/*  MODALS                                    */}
      {/* ═══════════════════════════════════════════ */}

      {/* ── Product Add/Edit Modal ── */}
      <AnimatePresence>
        {prodModal && (
          <>
            <Overlay onClose={() => setProdModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[5%] bottom-[5%] max-w-3xl mx-auto bg-card border border-border rounded-2xl z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="font-display font-bold text-lg">{prodEditing ? 'პროდუქტის რედაქტირება' : 'ახალი პროდუქტი'}</h2>
                <button onClick={() => setProdModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Basic info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>სახელი (EN)</label>
                    <input value={prodForm.name} onChange={e => setProdForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="Product Name" />
                  </div>
                  <div>
                    <label className={labelCls}>სახელი (KA)</label>
                    <input value={prodForm.nameKa} onChange={e => setProdForm(f => ({ ...f, nameKa: e.target.value }))} className={inputCls} placeholder="პროდუქტის სახელი" />
                  </div>
                  <div>
                    <label className={labelCls}>სახელი (RU)</label>
                    <input value={prodForm.nameRu} onChange={e => setProdForm(f => ({ ...f, nameRu: e.target.value }))} className={inputCls} placeholder="Название" />
                  </div>
                  <div>
                    <label className={labelCls}>ბრენდი</label>
                    <input value={prodForm.brand} onChange={e => setProdForm(f => ({ ...f, brand: e.target.value }))} className={inputCls} placeholder="Apple, Samsung..." />
                  </div>
                  <div>
                    <label className={labelCls}>კატეგორია</label>
                    <select value={prodForm.category} onChange={e => setProdForm(f => ({ ...f, category: e.target.value }))}
                      className={inputCls}>
                      <option value="">აირჩიეთ...</option>
                      {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.nameKa || c.id}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>SKU</label>
                    <input value={prodForm.sku} onChange={e => setProdForm(f => ({ ...f, sku: e.target.value }))} className={inputCls} placeholder="APL-IP15P-BLK" />
                  </div>
                  <div>
                    <label className={labelCls}>ბარკოდი</label>
                    <input value={prodForm.barcode} onChange={e => setProdForm(f => ({ ...f, barcode: e.target.value }))} className={inputCls} placeholder="194253713456" />
                  </div>
                  <div>
                    <label className={labelCls}>ფასი (₾)</label>
                    <input type="number" value={prodForm.price || ''} onChange={e => setProdForm(f => ({ ...f, price: Number(e.target.value) }))} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>ძველი ფასი (₾)</label>
                    <input type="number" value={prodForm.originalPrice || ''} onChange={e => setProdForm(f => ({ ...f, originalPrice: Number(e.target.value) || undefined }))} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>მარაგი (ცალი)</label>
                    <input type="number" value={prodForm.stockCount} onChange={e => setProdForm(f => ({ ...f, stockCount: Number(e.target.value) }))} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>ბეჯი</label>
                    <select value={prodForm.badge || ''} onChange={e => setProdForm(f => ({ ...f, badge: (e.target.value || undefined) as Product['badge'] }))}
                      className={inputCls}>
                      <option value="">არცერთი</option>
                      <option value="new">ახალი</option>
                      <option value="sale">ფასდაკლება</option>
                      <option value="popular">პოპულარული</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>რეიტინგი</label>
                    <input type="number" step="0.1" min="0" max="5" value={prodForm.rating} onChange={e => setProdForm(f => ({ ...f, rating: Number(e.target.value) }))} className={inputCls} />
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className={labelCls}>პროდუქტის სურათი</label>
                  <div className="space-y-3">
                    {/* Upload area */}
                    <label className="relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all group">
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        setProdForm(f => ({ ...f, image: url, images: [url] }));
                      }} />
                      {prodForm.image ? (
                        <div className="relative w-full h-full p-2">
                          <img src={prodForm.image} alt="" className="w-full h-full object-contain rounded-xl" />
                          <button type="button" onClick={e => { e.preventDefault(); e.stopPropagation(); setProdForm(f => ({ ...f, image: '', images: [] })); }}
                            className="absolute top-3 right-3 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow-lg">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
                          <ImagePlus className="w-8 h-8" />
                          <span className="text-sm font-medium">ატვირთეთ სურათი</span>
                          <span className="text-xs">ან ჩააგდეთ აქ · JPG, PNG, WebP</span>
                        </div>
                      )}
                    </label>
                    {/* URL fallback */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-px bg-border" />
                      <span className="text-xs text-muted-foreground">ან URL</span>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className="relative">
                      <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input value={prodForm.image?.startsWith('blob:') ? '' : prodForm.image} onChange={e => setProdForm(f => ({ ...f, image: e.target.value, images: [e.target.value] }))} className={inputCls + ' pl-10'} placeholder="https://example.com/image.jpg" />
                    </div>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-3">
                  <div>
                    <label className={labelCls}>აღწერა (KA)</label>
                    <textarea rows={2} value={prodForm.descriptionKa} onChange={e => setProdForm(f => ({ ...f, descriptionKa: e.target.value }))} className={inputCls + ' resize-none'} />
                  </div>
                  <div>
                    <label className={labelCls}>აღწერა (EN)</label>
                    <textarea rows={2} value={prodForm.descriptionEn} onChange={e => setProdForm(f => ({ ...f, descriptionEn: e.target.value }))} className={inputCls + ' resize-none'} />
                  </div>
                  <div>
                    <label className={labelCls}>აღწერა (RU)</label>
                    <textarea rows={2} value={prodForm.descriptionRu} onChange={e => setProdForm(f => ({ ...f, descriptionRu: e.target.value }))} className={inputCls + ' resize-none'} />
                  </div>
                </div>

                {/* Specs */}
                <div>
                  <label className={labelCls}>სპეციფიკაციები</label>
                  <div className="flex gap-2 mb-2">
                    <input value={specKey} onChange={e => setSpecKey(e.target.value)} placeholder="Key (ეკრანი)" className={inputCls} />
                    <input value={specVal} onChange={e => setSpecVal(e.target.value)} placeholder="Value (6.1 inch)" className={inputCls} />
                    <button onClick={addSpec} className="px-3 py-2 rounded-xl bg-primary text-white text-sm font-semibold shrink-0">+</button>
                  </div>
                  {Object.entries(prodForm.specs).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(prodForm.specs).map(([k, v]) => (
                        <span key={k} className="inline-flex items-center gap-1.5 text-xs bg-muted px-3 py-1.5 rounded-full">
                          <strong>{k}:</strong> {v}
                          <button onClick={() => removeSpec(k)} className="text-muted-foreground hover:text-destructive ml-1"><X size={10} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border shrink-0">
                <button onClick={() => setProdModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">გაუქმება</button>
                <button onClick={saveProduct}
                  className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                  <Save size={16} /> შენახვა
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Category Add/Edit Modal ── */}
      <AnimatePresence>
        {catModal && (
          <>
            <Overlay onClose={() => setCatModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg">{catEditing ? 'კატეგორიის რედაქტირება' : 'ახალი კატეგორია'}</h2>
                <button onClick={() => setCatModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className={labelCls}>Slug (ID)</label>
                  <input value={catForm.id} onChange={e => setCatForm(f => ({ ...f, id: e.target.value }))}
                    disabled={catEditing} className={inputCls + (catEditing ? ' opacity-50' : '')} placeholder="phones" />
                </div>
                <div>
                  <label className={labelCls}>აიკონი</label>
                  <div className="flex flex-wrap gap-2">
                    {categoryIcons.map(ic => (
                      <button key={ic} onClick={() => setCatForm(f => ({ ...f, icon: ic }))}
                        className={`text-2xl p-2 rounded-xl border transition-all ${catForm.icon === ic ? 'border-primary bg-primary/10 scale-110' : 'border-border hover:bg-muted'}`}>
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>სახელი (KA)</label>
                    <input value={catForm.nameKa || ''} onChange={e => setCatForm(f => ({ ...f, nameKa: e.target.value }))} className={inputCls} placeholder="ტელეფონები" />
                  </div>
                  <div>
                    <label className={labelCls}>სახელი (EN)</label>
                    <input value={catForm.nameEn || ''} onChange={e => setCatForm(f => ({ ...f, nameEn: e.target.value }))} className={inputCls} placeholder="Phones" />
                  </div>
                  <div>
                    <label className={labelCls}>სახელი (RU)</label>
                    <input value={catForm.nameRu || ''} onChange={e => setCatForm(f => ({ ...f, nameRu: e.target.value }))} className={inputCls} placeholder="Телефоны" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setCatModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">გაუქმება</button>
                <button onClick={saveCat}
                  className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                  <Save size={16} /> შენახვა
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Stock Movement Modal ── */}
      <AnimatePresence>
        {stockModal && (
          <>
            <Overlay onClose={() => setStockModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  {stockType === 'in'
                    ? <><ArrowDownCircle size={18} className="text-emerald-500" /> მარაგის შემოსვლა</>
                    : <><ArrowUpCircle size={18} className="text-orange-500" /> მარაგის გასვლა</>}
                </h2>
                <button onClick={() => setStockModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className={labelCls}>პროდუქტი</label>
                  <select value={stockProductId} onChange={e => setStockProductId(e.target.value)} className={inputCls}>
                    {prods.map(p => <option key={p.id} value={p.id}>{p.name} (მარაგი: {p.stockCount})</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>რაოდენობა</label>
                  <input type="number" min={1} value={stockQty} onChange={e => setStockQty(Number(e.target.value))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>მიზეზი / კომენტარი</label>
                  <input value={stockReason} onChange={e => setStockReason(e.target.value)} className={inputCls}
                    placeholder={stockType === 'in' ? 'მიწოდება მომწოდებლისგან' : 'გაყიდვა / დაბრუნება'} />
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setStockModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">გაუქმება</button>
                <button onClick={saveStockMovement}
                  className={`flex-1 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity ${
                    stockType === 'in' ? 'bg-emerald-600' : 'bg-orange-600'
                  }`}>
                  <Save size={16} /> დადასტურება
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Delete Confirm Modals ── */}
      <AnimatePresence>
        {(confirmDeleteProd || confirmDeleteCat) && (
          <>
            <Overlay onClose={() => { setConfirmDeleteProd(null); setConfirmDeleteCat(null); }} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-sm mx-auto bg-card border border-border rounded-2xl z-50 p-6 text-center shadow-2xl">
              <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={20} className="text-destructive" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">
                {confirmDeleteProd ? 'პროდუქტის წაშლა' : 'კატეგორიის წაშლა'}
              </h3>
              <p className="text-sm text-muted-foreground mb-6">ეს მოქმედება შეუქცევადია.</p>
              <div className="flex gap-3">
                <button onClick={() => { setConfirmDeleteProd(null); setConfirmDeleteCat(null); }}
                  className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">გაუქმება</button>
                <button onClick={() => confirmDeleteProd ? deleteProduct(confirmDeleteProd) : confirmDeleteCat ? deleteCat(confirmDeleteCat) : null}
                  className="flex-1 bg-destructive text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity">წაშლა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
