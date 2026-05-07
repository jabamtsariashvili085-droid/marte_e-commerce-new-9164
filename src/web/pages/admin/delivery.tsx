import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, MapPin, Plus, Edit3, Trash2, X, Save, Search,
  CheckCircle2, Clock, XCircle, Phone, Package, Navigation,
  Route, DollarSign, AlertCircle, RefreshCw, Eye, User,
  ArrowRight, Calendar, Zap, Map
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface DeliveryZone {
  id: string;
  name: string;
  cities: string[];
  rate: number;
  freeAbove: number;
  estimatedDays: string;
  active: boolean;
}

interface Courier {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: 'available' | 'delivering' | 'offline';
  activeDeliveries: number;
  totalDelivered: number;
  rating: number;
  zone: string;
}

interface Delivery {
  id: string;
  orderId: string;
  customerName: string;
  address: string;
  city: string;
  phone: string;
  courierId: string;
  courierName: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'failed' | 'returned';
  createdAt: string;
  estimatedDelivery: string;
  deliveredAt?: string;
  trackingNote?: string;
  items: string;
}

type TabKey = 'tracking' | 'zones' | 'couriers';

/* ── Mock Data ── */
const initialZones: DeliveryZone[] = [
  { id: 'z1', name: 'თბილისი', cities: ['თბილისი', 'რუსთავი'], rate: 5, freeAbove: 100, estimatedDays: '1 დღე', active: true },
  { id: 'z2', name: 'აღმოსავლეთი', cities: ['ქუთაისი', 'ზესტაფონი', 'სამტრედია', 'ხაშური', 'გორი'], rate: 10, freeAbove: 200, estimatedDays: '1-2 დღე', active: true },
  { id: 'z3', name: 'დასავლეთი', cities: ['ბათუმი', 'ქობულეთი', 'ოზურგეთი', 'ფოთი', 'ზუგდიდი'], rate: 12, freeAbove: 200, estimatedDays: '2-3 დღე', active: true },
  { id: 'z4', name: 'მთიანი რეგიონი', cities: ['მესტია', 'ყაზბეგი', 'ახალციხე', 'თელავი'], rate: 18, freeAbove: 300, estimatedDays: '3-5 დღე', active: true },
  { id: 'z5', name: 'პიკ აპ პუნქტი', cities: ['თბილისი — ვაკე', 'თბილისი — გლდანი', 'ბათუმი — ცენტრი'], rate: 0, freeAbove: 0, estimatedDays: 'იმავე დღეს', active: true },
];

const initialCouriers: Courier[] = [
  { id: 'cr1', name: 'ზურაბ ქარდავა', phone: '+995 599 11 22 33', vehicle: 'მინივენი', status: 'delivering', activeDeliveries: 3, totalDelivered: 342, rating: 4.8, zone: 'თბილისი' },
  { id: 'cr2', name: 'ბექა ჯანელიძე', phone: '+995 577 44 55 66', vehicle: 'სკუტერი', status: 'available', activeDeliveries: 0, totalDelivered: 218, rating: 4.9, zone: 'თბილისი' },
  { id: 'cr3', name: 'ლაშა გოგიჩაიშვილი', phone: '+995 591 77 88 99', vehicle: 'ავტომობილი', status: 'delivering', activeDeliveries: 2, totalDelivered: 156, rating: 4.6, zone: 'აღმოსავლეთი' },
  { id: 'cr4', name: 'გიორგი ფერაძე', phone: '+995 598 00 11 22', vehicle: 'მინივენი', status: 'offline', activeDeliveries: 0, totalDelivered: 89, rating: 4.5, zone: 'დასავლეთი' },
  { id: 'cr5', name: 'დავით ნოზაძე', phone: '+995 574 33 44 55', vehicle: 'ავტომობილი', status: 'available', activeDeliveries: 0, totalDelivered: 412, rating: 4.9, zone: 'თბილისი' },
];

const initialDeliveries: Delivery[] = [
  { id: 'D001', orderId: 'ORD-1044', customerName: 'გიორგი ბერიძე', address: 'რუსთაველის 12, თბილისი', city: 'თბილისი', phone: '+995 599 12 34 56', courierId: 'cr1', courierName: 'ზურაბ ქარდავა', status: 'in_transit', createdAt: '2026-05-07 15:50', estimatedDelivery: '2026-05-07 17:30', trackingNote: 'საბურთალოზეა, 20 წთ-ში მიტანს', items: 'Samsung Galaxy S24 Ultra × 1' },
  { id: 'D002', orderId: 'ORD-1043', customerName: 'დავით მამულია', address: 'აღმაშენებლის 78, თბილისი', city: 'თბილისი', phone: '+995 555 44 33 22', courierId: 'cr1', courierName: 'ზურაბ ქარდავა', status: 'picked_up', createdAt: '2026-05-07 14:30', estimatedDelivery: '2026-05-07 18:00', items: 'iPhone 15 Pro × 1, Case × 1' },
  { id: 'D003', orderId: 'ORD-1041', customerName: 'ნინო ქებურია', address: 'ჭავჭავაძის 45, ბათუმი', city: 'ბათუმი', phone: '+995 577 98 76 54', courierId: 'cr4', courierName: 'გიორგი ფერაძე', status: 'pending', createdAt: '2026-05-07 11:00', estimatedDelivery: '2026-05-09', items: 'Sony WH-1000XM5 × 1' },
  { id: 'D004', orderId: 'ORD-1042', customerName: 'გიორგი ბერიძე', address: 'რუსთაველის 12, თბილისი', city: 'თბილისი', phone: '+995 599 12 34 56', courierId: 'cr2', courierName: 'ბექა ჯანელიძე', status: 'delivered', createdAt: '2026-05-06 10:00', estimatedDelivery: '2026-05-06 14:00', deliveredAt: '2026-05-06 13:45', items: 'AirPods Pro 2 × 1' },
  { id: 'D005', orderId: 'ORD-1040', customerName: 'მარიამ გელაშვილი', address: 'წერეთლის 15, ქუთაისი', city: 'ქუთაისი', phone: '+995 591 11 22 33', courierId: 'cr3', courierName: 'ლაშა გოგიჩაიშვილი', status: 'delivered', createdAt: '2026-05-05 09:00', estimatedDelivery: '2026-05-06', deliveredAt: '2026-05-06 11:30', items: 'JBL Charge 5 × 2' },
  { id: 'D006', orderId: 'ORD-1038', customerName: 'ლუკა სვანიძე', address: 'თამარ მეფის 33, თბილისი', city: 'თბილისი', phone: '+995 598 77 88 99', courierId: 'cr5', courierName: 'დავით ნოზაძე', status: 'delivered', createdAt: '2026-05-04 14:00', estimatedDelivery: '2026-05-04 18:00', deliveredAt: '2026-05-04 17:20', items: 'iPad Pro M4 × 1' },
  { id: 'D007', orderId: 'ORD-1033', customerName: 'მარიამ გელაშვილი', address: 'წერეთლის 15, ქუთაისი', city: 'ქუთაისი', phone: '+995 591 11 22 33', courierId: 'cr3', courierName: 'ლაშა გოგიჩაიშვილი', status: 'returned', createdAt: '2026-04-18 10:00', estimatedDelivery: '2026-04-19', trackingNote: 'მომხმარებელმა უარი თქვა', items: 'JBL Charge 5 × 1' },
];

const genId = () => Math.random().toString(36).slice(2, 10);

export default function DeliveryPage() {
  const [tab, setTab] = useState<TabKey>('tracking');
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [zones, setZones] = useState(initialZones);
  const [couriers] = useState(initialCouriers);
  const [deliveryQuery, setDeliveryQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  /* Zone state */
  const [zoneModal, setZoneModal] = useState(false);
  const [zoneForm, setZoneForm] = useState<DeliveryZone>({ id: '', name: '', cities: [], rate: 0, freeAbove: 0, estimatedDays: '', active: true });
  const [zoneEditing, setZoneEditing] = useState(false);

  /* Status update */
  const [statusModal, setStatusModal] = useState(false);
  const [statusTarget, setStatusTarget] = useState<Delivery | null>(null);
  const [newStatus, setNewStatus] = useState<Delivery['status']>('pending');
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setZoneModal(false); setStatusModal(false); } };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, []);

  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';
  const tabBtnCls = (a: boolean) => `px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${a ? 'gradient-bg text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'}`;

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-600', picked_up: 'bg-blue-500/10 text-blue-600',
    in_transit: 'bg-violet-500/10 text-violet-600', delivered: 'bg-emerald-500/10 text-emerald-600',
    failed: 'bg-destructive/10 text-destructive', returned: 'bg-rose-500/10 text-rose-600',
  };
  const statusLabels: Record<string, string> = {
    pending: 'მოლოდინი', picked_up: 'აიღო', in_transit: 'გზაში',
    delivered: 'მიტანილი', failed: 'წარუმატებელი', returned: 'დაბრუნდა',
  };
  const statusIcons: Record<string, typeof Clock> = {
    pending: Clock, picked_up: Package, in_transit: Truck, delivered: CheckCircle2, failed: XCircle, returned: RefreshCw,
  };
  const courierStatusColors: Record<string, string> = { available: 'bg-emerald-500/10 text-emerald-500', delivering: 'bg-blue-500/10 text-blue-500', offline: 'bg-muted text-muted-foreground' };
  const courierStatusLabels: Record<string, string> = { available: 'თავისუფალი', delivering: 'მიტანაზე', offline: 'ოფლაინ' };

  const filteredDeliveries = deliveries.filter(d => {
    const q = deliveryQuery.toLowerCase();
    const matchQuery = d.customerName.toLowerCase().includes(q) || d.orderId.toLowerCase().includes(q) || d.courierName.toLowerCase().includes(q) || d.city.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const activeDeliveries = deliveries.filter(d => ['pending', 'picked_up', 'in_transit'].includes(d.status));
  const deliveredToday = deliveries.filter(d => d.status === 'delivered' && d.deliveredAt?.startsWith('2026-05-07')).length;

  /* Zone handlers */
  const openAddZone = () => { setZoneForm({ id: genId(), name: '', cities: [], rate: 0, freeAbove: 0, estimatedDays: '', active: true }); setZoneEditing(false); setZoneModal(true); };
  const openEditZone = (z: DeliveryZone) => { setZoneForm({ ...z }); setZoneEditing(true); setZoneModal(true); };
  const saveZone = () => {
    if (!zoneForm.name) return;
    if (zoneEditing) setZones(prev => prev.map(z => z.id === zoneForm.id ? { ...zoneForm } : z));
    else setZones(prev => [...prev, { ...zoneForm }]);
    setZoneModal(false);
  };
  const deleteZone = (id: string) => setZones(prev => prev.filter(z => z.id !== id));
  const toggleZone = (id: string) => setZones(prev => prev.map(z => z.id === id ? { ...z, active: !z.active } : z));

  /* Status update */
  const openStatusUpdate = (d: Delivery) => { setStatusTarget(d); setNewStatus(d.status); setStatusNote(''); setStatusModal(true); };
  const saveStatus = () => {
    if (!statusTarget) return;
    setDeliveries(prev => prev.map(d => d.id === statusTarget.id ? {
      ...d, status: newStatus, trackingNote: statusNote || d.trackingNote,
      deliveredAt: newStatus === 'delivered' ? new Date().toISOString().replace('T', ' ').slice(0, 16) : d.deliveredAt,
    } : d));
    setStatusModal(false);
  };

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
  );

  return (
    <AdminLayout title="მიწოდება" subtitle={`${activeDeliveries.length} აქტიური მიტანა`}>
      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          { key: 'tracking' as TabKey, label: 'ტრეკინგი', icon: Truck },
          { key: 'zones' as TabKey, label: 'ზონები & ტარიფები', icon: Map },
          { key: 'couriers' as TabKey, label: 'კურიერები', icon: User },
        ]).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={tabBtnCls(tab === t.key)}>
            <t.icon size={14} className="inline mr-1.5 -mt-0.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ═══ TRACKING TAB ═══ */}
      {tab === 'tracking' && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'აქტიური მიტანები', value: activeDeliveries.length.toString(), icon: Truck, color: 'text-blue-500 bg-blue-500/10' },
              { label: 'მოლოდინში', value: deliveries.filter(d => d.status === 'pending').length.toString(), icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
              { label: 'გზაში', value: deliveries.filter(d => d.status === 'in_transit').length.toString(), icon: Navigation, color: 'text-violet-500 bg-violet-500/10' },
              { label: 'დღეს მიტანილი', value: deliveredToday.toString(), icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-500/10' },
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
              <input value={deliveryQuery} onChange={e => setDeliveryQuery(e.target.value)} placeholder="ძებნა: შეკვეთა, მომხმარებელი, კურიერი..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
            </div>
            <div className="flex gap-1 flex-wrap">
              {['all', 'pending', 'picked_up', 'in_transit', 'delivered', 'failed', 'returned'].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-3 py-2 text-[11px] font-semibold rounded-xl transition-all ${statusFilter === s ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground'}`}>
                  {s === 'all' ? 'ყველა' : statusLabels[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery cards */}
          <div className="space-y-3">
            {filteredDeliveries.map((d, i) => {
              const StatusIcon = statusIcons[d.status] || Clock;
              return (
                <motion.div key={d.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-primary">{d.orderId}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full ${statusColors[d.status]}`}>
                          <StatusIcon size={10} /> {statusLabels[d.status]}
                        </span>
                        <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{d.city}</span>
                      </div>
                      <p className="font-semibold text-sm mb-1">{d.customerName}</p>
                      <div className="text-xs text-muted-foreground space-y-0.5">
                        <p className="flex items-center gap-1.5"><MapPin size={10} /> {d.address}</p>
                        <p className="flex items-center gap-1.5"><Phone size={10} /> {d.phone}</p>
                        <p className="flex items-center gap-1.5"><Package size={10} /> {d.items}</p>
                      </div>
                      {d.trackingNote && (
                        <p className="text-xs mt-2 p-2 bg-primary/5 rounded-lg text-primary font-medium">📍 {d.trackingNote}</p>
                      )}
                    </div>
                    <div className="sm:text-right shrink-0 space-y-2">
                      <div className="text-xs text-muted-foreground">
                        <p className="flex items-center gap-1 sm:justify-end"><User size={10} /> {d.courierName}</p>
                        <p className="flex items-center gap-1 sm:justify-end"><Calendar size={10} /> შეიქმნა: {d.createdAt}</p>
                        <p className="flex items-center gap-1 sm:justify-end"><Clock size={10} /> სავარ.: {d.estimatedDelivery}</p>
                        {d.deliveredAt && <p className="flex items-center gap-1 sm:justify-end text-emerald-500"><CheckCircle2 size={10} /> {d.deliveredAt}</p>}
                      </div>
                      {['pending', 'picked_up', 'in_transit'].includes(d.status) && (
                        <button onClick={() => openStatusUpdate(d)}
                          className="px-3 py-2 rounded-xl text-xs font-semibold gradient-bg text-white flex items-center gap-1.5 hover:opacity-90 sm:ml-auto">
                          <RefreshCw size={12} /> სტატუსის განახლება
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {filteredDeliveries.length === 0 && (
              <div className="text-center py-16 text-muted-foreground"><Truck size={32} className="mx-auto mb-3 opacity-30" /><p className="text-sm">მიტანა ვერ მოიძებნა</p></div>
            )}
          </div>
        </>
      )}

      {/* ═══ ZONES TAB ═══ */}
      {tab === 'zones' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-muted-foreground">{zones.length} ზონა კონფიგურირებული</p>
            <button onClick={openAddZone} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90">
              <Plus size={16} /> ახალი ზონა
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {zones.map((z, i) => (
              <motion.div key={z.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`bg-card border rounded-2xl p-5 transition-all group ${z.active ? 'border-border hover:border-primary/40' : 'border-border/50 opacity-60'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><MapPin size={18} className="text-primary" /></div>
                    <div>
                      <h3 className="font-display font-bold text-sm">{z.name}</h3>
                      <p className="text-xs text-muted-foreground">{z.estimatedDays}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditZone(z)} className="p-1.5 rounded-lg hover:bg-muted"><Edit3 size={13} /></button>
                    <button onClick={() => toggleZone(z.id)} className="p-1.5 rounded-lg hover:bg-muted">{z.active ? <Eye size={13} /> : <EyeOff size={13} />}</button>
                    <button onClick={() => deleteZone(z.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={13} /></button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {z.cities.map(c => <span key={c} className="text-[10px] bg-muted px-2 py-0.5 rounded-lg font-medium">{c}</span>)}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-display font-bold text-lg">{z.rate === 0 ? 'უფასო' : `${z.rate} ₾`}</span>
                    {z.freeAbove > 0 && <p className="text-[10px] text-muted-foreground">{z.freeAbove}₾+ უფასო</p>}
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${z.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                    {z.active ? 'აქტიური' : 'გათიშული'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ═══ COURIERS TAB ═══ */}
      {tab === 'couriers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'თავისუფალი', value: couriers.filter(c => c.status === 'available').length, color: 'text-emerald-500' },
              { label: 'მიტანაზე', value: couriers.filter(c => c.status === 'delivering').length, color: 'text-blue-500' },
              { label: 'ოფლაინ', value: couriers.filter(c => c.status === 'offline').length, color: 'text-muted-foreground' },
            ].map(s => (
              <div key={s.label} className="bg-card border border-border rounded-xl p-3 text-center">
                <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          {couriers.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 gradient-bg rounded-2xl flex items-center justify-center text-white font-bold shrink-0">
                  {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="font-semibold text-sm">{c.name}</h4>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${courierStatusColors[c.status]}`}>
                      {courierStatusLabels[c.status]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Phone size={10} /> {c.phone}</span>
                    <span className="flex items-center gap-1"><Truck size={10} /> {c.vehicle}</span>
                    <span className="flex items-center gap-1"><MapPin size={10} /> {c.zone}</span>
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="text-amber-400">★</span>
                    <span className="font-mono font-bold text-sm">{c.rating}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{c.totalDelivered} მიტანა</p>
                  {c.activeDeliveries > 0 && (
                    <span className="text-[10px] bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-semibold">{c.activeDeliveries} აქტიური</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ═══ ZONE MODAL ═══ */}
      <AnimatePresence>
        {zoneModal && (
          <>
            <Overlay onClose={() => setZoneModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg">{zoneEditing ? 'ზონის რედაქტირება' : 'ახალი ზონა'}</h2>
                <button onClick={() => setZoneModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div><label className={labelCls}>ზონის სახელი</label><input value={zoneForm.name} onChange={e => setZoneForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="თბილისი" /></div>
                <div><label className={labelCls}>ქალაქები (მძიმით გამოყოფილი)</label><input value={zoneForm.cities.join(', ')} onChange={e => setZoneForm(f => ({ ...f, cities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} className={inputCls} placeholder="თბილისი, რუსთავი" /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className={labelCls}>ტარიფი (₾)</label><input type="number" value={zoneForm.rate} onChange={e => setZoneForm(f => ({ ...f, rate: Number(e.target.value) }))} className={inputCls} /></div>
                  <div><label className={labelCls}>უფასო (₾+)</label><input type="number" value={zoneForm.freeAbove} onChange={e => setZoneForm(f => ({ ...f, freeAbove: Number(e.target.value) }))} className={inputCls} /></div>
                  <div><label className={labelCls}>ვადა</label><input value={zoneForm.estimatedDays} onChange={e => setZoneForm(f => ({ ...f, estimatedDays: e.target.value }))} className={inputCls} placeholder="1-2 დღე" /></div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={zoneForm.active} onChange={e => setZoneForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 rounded" />
                  <span className="text-sm font-medium">აქტიური</span>
                </label>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setZoneModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={saveZone} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ STATUS UPDATE MODAL ═══ */}
      <AnimatePresence>
        {statusModal && statusTarget && (
          <>
            <Overlay onClose={() => setStatusModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg">სტატუსის განახლება</h2>
                <button onClick={() => setStatusModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="font-mono text-xs text-primary font-bold">{statusTarget.orderId}</p>
                  <p className="text-sm font-semibold">{statusTarget.customerName}</p>
                  <p className="text-xs text-muted-foreground">{statusTarget.address}</p>
                </div>
                <div>
                  <label className={labelCls}>ახალი სტატუსი</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['picked_up', 'in_transit', 'delivered', 'failed', 'returned'] as Delivery['status'][]).map(s => {
                      const SIcon = statusIcons[s];
                      return (
                        <button key={s} onClick={() => setNewStatus(s)}
                          className={`flex items-center gap-1.5 p-2.5 rounded-xl text-xs font-semibold border transition-all ${
                            newStatus === s ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'
                          }`}>
                          <SIcon size={12} /> {statusLabels[s]}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div><label className={labelCls}>შენიშვნა</label><input value={statusNote} onChange={e => setStatusNote(e.target.value)} className={inputCls} placeholder="სადმაარს, რა ვითარებაა..." /></div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setStatusModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={saveStatus} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> განახლება</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
