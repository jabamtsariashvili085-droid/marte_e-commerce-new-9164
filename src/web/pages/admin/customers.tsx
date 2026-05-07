import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Search, Eye, Lock, Unlock, Mail, Phone, MapPin, ShoppingBag,
  Calendar, TrendingUp, Star, X, ChevronDown, Download, Filter,
  CreditCard, Package, Clock, CheckCircle2, XCircle, Crown, User
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  registeredAt: string;
  lastActive: string;
  status: 'active' | 'blocked';
  totalOrders: number;
  totalSpent: number;
  avgOrder: number;
  tier: 'standard' | 'silver' | 'gold' | 'vip';
  orders: CustomerOrder[];
}

interface CustomerOrder {
  id: string;
  date: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: 'delivered' | 'shipped' | 'processing' | 'cancelled' | 'returned';
  paymentMethod: string;
}

/* ── Mock Data ── */
const customers: Customer[] = [
  {
    id: 'C001', name: 'გიორგი ბერიძე', email: 'giorgi@gmail.com', phone: '+995 599 12 34 56',
    city: 'თბილისი', address: 'რუსთაველის 12, თბილისი', registeredAt: '2025-08-15', lastActive: '2026-05-07',
    status: 'active', totalOrders: 12, totalSpent: 18450, avgOrder: 1537, tier: 'gold',
    orders: [
      { id: 'ORD-1042', date: '2026-05-06', items: [{ name: 'iPhone 15 Pro', qty: 1, price: 3299 }], total: 3299, status: 'delivered', paymentMethod: 'ბარათი (TBC)' },
      { id: 'ORD-1035', date: '2026-04-22', items: [{ name: 'AirPods Pro 2', qty: 1, price: 999 }, { name: 'iPhone Case', qty: 2, price: 79 }], total: 1157, status: 'delivered', paymentMethod: 'ბარათი (BOG)' },
      { id: 'ORD-1028', date: '2026-04-10', items: [{ name: 'MacBook Charger', qty: 1, price: 289 }], total: 289, status: 'delivered', paymentMethod: 'ნაღდი' },
    ],
  },
  {
    id: 'C002', name: 'ნინო ქებურია', email: 'nino.k@outlook.com', phone: '+995 577 98 76 54',
    city: 'ბათუმი', address: 'ჭავჭავაძის 45, ბათუმი', registeredAt: '2025-11-03', lastActive: '2026-05-05',
    status: 'active', totalOrders: 8, totalSpent: 9820, avgOrder: 1228, tier: 'silver',
    orders: [
      { id: 'ORD-1041', date: '2026-05-05', items: [{ name: 'Sony WH-1000XM5', qty: 1, price: 1199 }], total: 1199, status: 'processing', paymentMethod: 'ბარათი (TBC)' },
      { id: 'ORD-1030', date: '2026-04-15', items: [{ name: 'Samsung Galaxy Buds', qty: 1, price: 549 }], total: 549, status: 'delivered', paymentMethod: 'ბარათი (BOG)' },
    ],
  },
  {
    id: 'C003', name: 'დავით მამულია', email: 'davit.m@gmail.com', phone: '+995 555 44 33 22',
    city: 'თბილისი', address: 'აღმაშენებლის 78, თბილისი', registeredAt: '2026-01-20', lastActive: '2026-05-07',
    status: 'active', totalOrders: 24, totalSpent: 42300, avgOrder: 1763, tier: 'vip',
    orders: [
      { id: 'ORD-1043', date: '2026-05-07', items: [{ name: 'Samsung Galaxy S24 Ultra', qty: 1, price: 3799 }, { name: 'Samsung Case', qty: 1, price: 99 }], total: 3898, status: 'shipped', paymentMethod: 'ბარათი (TBC)' },
      { id: 'ORD-1040', date: '2026-05-03', items: [{ name: 'JBL Charge 5', qty: 2, price: 649 }], total: 1298, status: 'delivered', paymentMethod: 'ბარათი (BOG)' },
      { id: 'ORD-1025', date: '2026-04-01', items: [{ name: 'iPad Pro M4', qty: 1, price: 2899 }], total: 2899, status: 'delivered', paymentMethod: 'ბარათი (TBC)' },
    ],
  },
  {
    id: 'C004', name: 'მარიამ გელაშვილი', email: 'mariam.g@yahoo.com', phone: '+995 591 11 22 33',
    city: 'ქუთაისი', address: 'წერეთლის 15, ქუთაისი', registeredAt: '2026-02-10', lastActive: '2026-04-28',
    status: 'active', totalOrders: 3, totalSpent: 2847, avgOrder: 949, tier: 'standard',
    orders: [
      { id: 'ORD-1039', date: '2026-04-28', items: [{ name: 'AirPods Pro 2', qty: 1, price: 999 }], total: 999, status: 'delivered', paymentMethod: 'ნაღდი' },
      { id: 'ORD-1033', date: '2026-04-18', items: [{ name: 'JBL Charge 5', qty: 1, price: 649 }], total: 649, status: 'returned', paymentMethod: 'ბარათი (TBC)' },
    ],
  },
  {
    id: 'C005', name: 'ლუკა სვანიძე', email: 'luka.svanidze@gmail.com', phone: '+995 598 77 88 99',
    city: 'თბილისი', address: 'თამარ მეფის 33, თბილისი', registeredAt: '2025-09-01', lastActive: '2026-05-06',
    status: 'active', totalOrders: 15, totalSpent: 28900, avgOrder: 1927, tier: 'vip',
    orders: [
      { id: 'ORD-1038', date: '2026-05-01', items: [{ name: 'iPad Pro M4', qty: 1, price: 2899 }], total: 2899, status: 'delivered', paymentMethod: 'ბარათი (BOG)' },
    ],
  },
  {
    id: 'C006', name: 'თამარ ლომიძე', email: 'tamar.l@mail.ru', phone: '+995 574 55 66 77',
    city: 'რუსთავი', address: 'მშვიდობის 22, რუსთავი', registeredAt: '2026-03-05', lastActive: '2026-04-10',
    status: 'blocked', totalOrders: 2, totalSpent: 1598, avgOrder: 799, tier: 'standard',
    orders: [
      { id: 'ORD-1020', date: '2026-03-20', items: [{ name: 'Sony WH-1000XM5', qty: 1, price: 1199 }], total: 1199, status: 'cancelled', paymentMethod: 'ბარათი (TBC)' },
      { id: 'ORD-1015', date: '2026-03-10', items: [{ name: 'USB-C Cable', qty: 3, price: 39 }], total: 117, status: 'delivered', paymentMethod: 'ნაღდი' },
    ],
  },
  {
    id: 'C007', name: 'ანა ხაჩიძე', email: 'ana.kh@gmail.com', phone: '+995 593 22 11 00',
    city: 'თბილისი', address: 'პეკინის 5, თბილისი', registeredAt: '2025-12-20', lastActive: '2026-05-04',
    status: 'active', totalOrders: 6, totalSpent: 7240, avgOrder: 1207, tier: 'silver',
    orders: [
      { id: 'ORD-1036', date: '2026-04-25', items: [{ name: 'Samsung Galaxy S24 Ultra', qty: 1, price: 3799 }], total: 3799, status: 'delivered', paymentMethod: 'განვადება (TBC)' },
    ],
  },
];

export default function Customers() {
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerList, setCustomerList] = useState(customers);

  const filtered = customerList.filter(c => {
    const q = query.toLowerCase();
    const matchQuery = c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(query) || c.city.toLowerCase().includes(q);
    const matchTier = tierFilter === 'all' || c.tier === tierFilter;
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchQuery && matchTier && matchStatus;
  });

  const toggleBlock = (id: string) => setCustomerList(prev => prev.map(c => c.id === id ? { ...c, status: c.status === 'active' ? 'blocked' as const : 'active' as const } : c));

  const tierColors: Record<string, string> = { standard: 'bg-muted text-muted-foreground', silver: 'bg-slate-400/10 text-slate-500', gold: 'bg-amber-500/10 text-amber-500', vip: 'bg-primary/10 text-primary' };
  const tierLabels: Record<string, string> = { standard: 'სტანდარტ', silver: 'ვერცხლი', gold: 'ოქრო', vip: 'VIP' };
  const tierIcons: Record<string, typeof User> = { standard: User, silver: Star, gold: Crown, vip: Crown };
  const statusColors: Record<string, string> = { delivered: 'bg-emerald-500/10 text-emerald-600', shipped: 'bg-violet-500/10 text-violet-600', processing: 'bg-blue-500/10 text-blue-600', cancelled: 'bg-destructive/10 text-destructive', returned: 'bg-amber-500/10 text-amber-600' };
  const statusLabels: Record<string, string> = { delivered: 'მიტანილი', shipped: 'გზაში', processing: 'მუშავდება', cancelled: 'გაუქმებული', returned: 'დაბრუნებული' };

  const totalCustomers = customerList.length;
  const activeCustomers = customerList.filter(c => c.status === 'active').length;
  const totalRevenue = customerList.reduce((s, c) => s + c.totalSpent, 0);
  const avgLifetimeValue = totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers) : 0;

  return (
    <AdminLayout title="მომხმარებლები" subtitle={`${totalCustomers} რეგისტრირებული • ${activeCustomers} აქტიური`}>
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'სულ მომხმარებელი', value: totalCustomers.toString(), icon: Users, color: 'text-primary bg-primary/10' },
          { label: 'აქტიური', value: activeCustomers.toString(), icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'ჯამური შემოსავალი', value: `${totalRevenue.toLocaleString()} ₾`, icon: TrendingUp, color: 'text-violet-500 bg-violet-500/10' },
          { label: 'საშ. LTV', value: `${avgLifetimeValue.toLocaleString()} ₾`, icon: CreditCard, color: 'text-amber-500 bg-amber-500/10' },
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
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ძებნა: სახელი, ელ-ფოსტა, ტელეფონი, ქალაქი..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
        </div>
        <select value={tierFilter} onChange={e => setTierFilter(e.target.value)} className="px-4 py-2.5 rounded-xl bg-card border border-border text-sm focus:outline-none">
          <option value="all">ყველა დონე</option>
          {Object.entries(tierLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 rounded-xl bg-card border border-border text-sm focus:outline-none">
          <option value="all">ყველა სტატუსი</option>
          <option value="active">აქტიური</option>
          <option value="blocked">დაბლოკილი</option>
        </select>
        <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-muted text-sm font-semibold text-muted-foreground hover:bg-muted/80 shrink-0">
          <Download size={14} /> ექსპორტი
        </button>
      </div>

      {/* Customer Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                {['მომხმარებელი', 'ქალაქი', 'დონე', 'შეკვეთები', 'ხარჯი', 'ბოლო ვიზიტი', 'სტატუსი', ''].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const TierIcon = tierIcons[c.tier];
                return (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 gradient-bg rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{c.name}</p>
                          <p className="text-[11px] text-muted-foreground">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{c.city}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full ${tierColors[c.tier]}`}>
                        <TierIcon size={10} /> {tierLabels[c.tier]}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono text-sm font-bold">{c.totalOrders}</td>
                    <td className="px-5 py-3 font-mono text-sm">{c.totalSpent.toLocaleString()} ₾</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground font-mono">{c.lastActive}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                        c.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                      }`}>
                        {c.status === 'active' ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                        {c.status === 'active' ? 'აქტიური' : 'ბლოკი'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => setSelectedCustomer(c)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground" title="დეტალები"><Eye size={14} /></button>
                        <button onClick={() => toggleBlock(c.id)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground" title={c.status === 'active' ? 'დაბლოკვა' : 'განბლოკვა'}>
                          {c.status === 'active' ? <Lock size={14} /> : <Unlock size={14} className="text-emerald-500" />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center py-16 text-muted-foreground text-sm">მომხმარებელი ვერ მოიძებნა</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══ Customer Detail Drawer ═══ */}
      <AnimatePresence>
        {selectedCustomer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setSelectedCustomer(null)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-card border-l border-border z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="font-display font-bold text-lg">მომხმარებლის პროფილი</h2>
                <button onClick={() => setSelectedCustomer(null)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Profile header */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center text-white text-xl font-bold">
                    {selectedCustomer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl">{selectedCustomer.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${tierColors[selectedCustomer.tier]}`}>
                        <Crown size={10} /> {tierLabels[selectedCustomer.tier]}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                        selectedCustomer.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                      }`}>
                        {selectedCustomer.status === 'active' ? 'აქტიური' : 'ბლოკი'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact info */}
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { icon: Mail, label: selectedCustomer.email },
                    { icon: Phone, label: selectedCustomer.phone },
                    { icon: MapPin, label: selectedCustomer.address },
                    { icon: Calendar, label: `რეგისტრაცია: ${selectedCustomer.registeredAt}` },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm p-3 bg-muted/30 rounded-xl">
                      <item.icon size={14} className="text-muted-foreground shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-muted/30 rounded-xl p-3 text-center">
                    <p className="font-display font-bold text-lg">{selectedCustomer.totalOrders}</p>
                    <p className="text-[10px] text-muted-foreground">შეკვეთები</p>
                  </div>
                  <div className="bg-muted/30 rounded-xl p-3 text-center">
                    <p className="font-display font-bold text-lg">{selectedCustomer.totalSpent.toLocaleString()} ₾</p>
                    <p className="text-[10px] text-muted-foreground">სულ ხარჯი</p>
                  </div>
                  <div className="bg-muted/30 rounded-xl p-3 text-center">
                    <p className="font-display font-bold text-lg">{selectedCustomer.avgOrder.toLocaleString()} ₾</p>
                    <p className="text-[10px] text-muted-foreground">საშ. შეკვეთა</p>
                  </div>
                </div>

                {/* Order history */}
                <div>
                  <h4 className="font-display font-bold text-sm mb-3 flex items-center gap-2">
                    <ShoppingBag size={14} className="text-primary" /> შეკვეთების ისტორია
                  </h4>
                  <div className="space-y-3">
                    {selectedCustomer.orders.map(order => (
                      <div key={order.id} className="bg-muted/20 border border-border rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-primary">{order.id}</span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                              {statusLabels[order.status]}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground font-mono">{order.date}</span>
                        </div>
                        {order.items.map((item, ii) => (
                          <div key={ii} className="flex items-center justify-between text-sm py-1">
                            <span className="text-muted-foreground">{item.name} ×{item.qty}</span>
                            <span className="font-mono">{(item.price * item.qty).toLocaleString()} ₾</span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-2 mt-2 border-t border-border">
                          <span className="text-xs text-muted-foreground flex items-center gap-1"><CreditCard size={10} /> {order.paymentMethod}</span>
                          <span className="font-mono font-bold text-sm">{order.total.toLocaleString()} ₾</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-border font-semibold text-sm hover:bg-muted transition-colors">
                    <Mail size={14} /> წერილის გაგზავნა
                  </button>
                  <button
                    onClick={() => { toggleBlock(selectedCustomer.id); setSelectedCustomer({ ...selectedCustomer, status: selectedCustomer.status === 'active' ? 'blocked' : 'active' }); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-colors ${
                      selectedCustomer.status === 'active' ? 'bg-destructive/10 text-destructive hover:bg-destructive/20' : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                    }`}>
                    {selectedCustomer.status === 'active' ? <><Lock size={14} /> დაბლოკვა</> : <><Unlock size={14} /> განბლოკვა</>}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
