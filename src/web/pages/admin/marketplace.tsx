import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Store, Link2, Unlink, RefreshCw, CheckCircle2, XCircle, Clock,
  Package, ShoppingBag, TrendingUp, ArrowUpRight, ArrowDownRight,
  Settings, Search, Filter, Eye, ChevronDown, ChevronRight,
  Zap, AlertCircle, Edit3, Save, X, Plus, Trash2, BarChart3,
  ExternalLink, Copy, ToggleLeft, ToggleRight, Truck, MapPin
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface PlatformConfig {
  id: string;
  name: string;
  logo: string;
  color: string;
  bgColor: string;
  connected: boolean;
  apiKey: string;
  storeId: string;
  webhookUrl: string;
  autoAccept: boolean;
  syncProducts: boolean;
  syncPrices: boolean;
  syncStock: boolean;
  markupPercent: number;
  lastSync: string;
  status: 'active' | 'paused' | 'error' | 'disconnected';
}

interface MarketplaceOrder {
  id: string;
  platformId: string;
  platformOrderId: string;
  customerName: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: 'new' | 'accepted' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
  createdAt: string;
  estimatedPickup: string;
  courierName?: string;
  courierPhone?: string;
  deliveryAddress: string;
  note?: string;
}

interface MenuMapping {
  id: string;
  localProductId: string;
  localProductName: string;
  localPrice: number;
  platforms: {
    platformId: string;
    externalId: string;
    externalName: string;
    price: number;
    synced: boolean;
    available: boolean;
    lastSync: string;
  }[];
}

interface PlatformStats {
  platformId: string;
  todayOrders: number;
  todayRevenue: number;
  weekOrders: number;
  weekRevenue: number;
  avgOrderValue: number;
  avgPrepTime: number;
  cancelRate: number;
  rating: number;
}

type TabKey = 'overview' | 'orders' | 'menu' | 'settings';

/* ── Mock Data ── */
const initialPlatforms: PlatformConfig[] = [
  {
    id: 'glovo', name: 'Glovo', logo: '🟡', color: '#FFC244', bgColor: 'bg-yellow-500/10',
    connected: true, apiKey: 'glv_sk_live_••••••••3f8a', storeId: 'GEO-TB-4821',
    webhookUrl: 'https://marte.ge/api/webhooks/glovo',
    autoAccept: true, syncProducts: true, syncPrices: true, syncStock: true,
    markupPercent: 15, lastSync: '2026-05-07T14:32:00', status: 'active',
  },
  {
    id: 'wolt', name: 'Wolt', logo: '🔵', color: '#009DE0', bgColor: 'bg-blue-500/10',
    connected: true, apiKey: 'wlt_api_••••••••9c2b', storeId: 'wolt-marte-tbilisi',
    webhookUrl: 'https://marte.ge/api/webhooks/wolt',
    autoAccept: false, syncProducts: true, syncPrices: true, syncStock: true,
    markupPercent: 12, lastSync: '2026-05-07T14:28:00', status: 'active',
  },
  {
    id: 'bolt', name: 'Bolt Food', logo: '🟢', color: '#34D186', bgColor: 'bg-green-500/10',
    connected: false, apiKey: '', storeId: '',
    webhookUrl: 'https://marte.ge/api/webhooks/bolt',
    autoAccept: false, syncProducts: false, syncPrices: false, syncStock: false,
    markupPercent: 10, lastSync: '', status: 'disconnected',
  },
];

const initialOrders: MarketplaceOrder[] = [
  {
    id: 'mo1', platformId: 'glovo', platformOrderId: 'GLV-892341',
    customerName: 'გიორგი მ.', items: [
      { name: 'iPhone 15 Pro Case', qty: 1, price: 45 },
      { name: 'USB-C კაბელი 2მ', qty: 2, price: 15 },
    ],
    total: 75, status: 'new', createdAt: '2026-05-07T14:45:00',
    estimatedPickup: '2026-05-07T15:15:00',
    deliveryAddress: 'ვაჟა-ფშაველას გამზ. 71, თბილისი',
    note: 'დარეკეთ კარზე',
  },
  {
    id: 'mo2', platformId: 'wolt', platformOrderId: 'WLT-12984',
    customerName: 'ანა კ.', items: [
      { name: 'AirPods Pro 2', qty: 1, price: 520 },
    ],
    total: 520, status: 'accepted', createdAt: '2026-05-07T14:30:00',
    estimatedPickup: '2026-05-07T15:00:00',
    courierName: 'დავით ბ.', courierPhone: '+995 555 12 34 56',
    deliveryAddress: 'რუსთაველის გამზ. 24, თბილისი',
  },
  {
    id: 'mo3', platformId: 'glovo', platformOrderId: 'GLV-892298',
    customerName: 'ლუკა ჯ.', items: [
      { name: 'Samsung Galaxy Buds FE', qty: 1, price: 180 },
      { name: 'სამსუნგის ქეისი', qty: 1, price: 35 },
    ],
    total: 215, status: 'preparing', createdAt: '2026-05-07T14:10:00',
    estimatedPickup: '2026-05-07T14:40:00',
    deliveryAddress: 'მარჯანიშვილის 9, თბილისი',
  },
  {
    id: 'mo4', platformId: 'wolt', platformOrderId: 'WLT-12971',
    customerName: 'მარიამ თ.', items: [
      { name: 'MagSafe დამტენი', qty: 1, price: 89 },
    ],
    total: 89, status: 'ready', createdAt: '2026-05-07T13:50:00',
    estimatedPickup: '2026-05-07T14:20:00',
    courierName: 'ნიკა შ.', courierPhone: '+995 555 98 76 54',
    deliveryAddress: 'ჭავჭავაძის 33, თბილისი',
  },
  {
    id: 'mo5', platformId: 'glovo', platformOrderId: 'GLV-892105',
    customerName: 'თორნიკე წ.', items: [
      { name: 'JBL Flip 6', qty: 1, price: 280 },
    ],
    total: 280, status: 'delivered', createdAt: '2026-05-07T11:20:00',
    estimatedPickup: '2026-05-07T11:50:00',
    deliveryAddress: 'აბაშიძის 42, თბილისი',
  },
  {
    id: 'mo6', platformId: 'wolt', platformOrderId: 'WLT-12940',
    customerName: 'ელენე გ.', items: [
      { name: 'Apple Watch Ultra Band', qty: 1, price: 120 },
      { name: 'iPhone 15 დამცავი შუშა', qty: 2, price: 25 },
    ],
    total: 170, status: 'picked_up', createdAt: '2026-05-07T12:45:00',
    estimatedPickup: '2026-05-07T13:15:00',
    courierName: 'ზურაბ ხ.', courierPhone: '+995 555 33 22 11',
    deliveryAddress: 'პეკინის 45, თბილისი',
  },
  {
    id: 'mo7', platformId: 'glovo', platformOrderId: 'GLV-891988',
    customerName: 'ნინო დ.', items: [
      { name: 'iPad Mini Case', qty: 1, price: 55 },
    ],
    total: 55, status: 'cancelled', createdAt: '2026-05-07T10:15:00',
    estimatedPickup: '2026-05-07T10:45:00',
    deliveryAddress: 'ნუცუბიძის 88, თბილისი',
    note: 'მომხმარებელმა გააუქმა',
  },
];

const initialMappings: MenuMapping[] = [
  {
    id: 'mm1', localProductId: 'p1', localProductName: 'iPhone 15 Pro Max 256GB', localPrice: 4299,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-001', externalName: 'iPhone 15 Pro Max', price: 4944, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
      { platformId: 'wolt', externalId: 'WLT-SKU-001', externalName: 'iPhone 15 Pro Max 256GB', price: 4815, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
    ],
  },
  {
    id: 'mm2', localProductId: 'p2', localProductName: 'AirPods Pro 2nd Gen', localPrice: 520,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-002', externalName: 'AirPods Pro 2', price: 598, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
      { platformId: 'wolt', externalId: 'WLT-SKU-002', externalName: 'AirPods Pro (2nd Gen)', price: 582, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
    ],
  },
  {
    id: 'mm3', localProductId: 'p3', localProductName: 'Samsung Galaxy S24 Ultra', localPrice: 3899,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-003', externalName: 'Galaxy S24 Ultra', price: 4484, synced: true, available: true, lastSync: '2026-05-07T13:30:00' },
      { platformId: 'wolt', externalId: 'WLT-SKU-003', externalName: 'Samsung Galaxy S24 Ultra', price: 4367, synced: false, available: true, lastSync: '2026-05-06T22:00:00' },
    ],
  },
  {
    id: 'mm4', localProductId: 'p4', localProductName: 'JBL Flip 6', localPrice: 280,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-004', externalName: 'JBL Flip 6 Speaker', price: 322, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
      { platformId: 'wolt', externalId: '', externalName: '', price: 0, synced: false, available: false, lastSync: '' },
    ],
  },
  {
    id: 'mm5', localProductId: 'p5', localProductName: 'MagSafe Charger', localPrice: 89,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-005', externalName: 'Apple MagSafe', price: 102, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
      { platformId: 'wolt', externalId: 'WLT-SKU-005', externalName: 'MagSafe Charger', price: 100, synced: true, available: false, lastSync: '2026-05-07T14:00:00' },
    ],
  },
  {
    id: 'mm6', localProductId: 'p6', localProductName: 'USB-C კაბელი 2მ', localPrice: 15,
    platforms: [
      { platformId: 'glovo', externalId: 'GLV-SKU-006', externalName: 'USB-C Cable 2m', price: 17, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
      { platformId: 'wolt', externalId: 'WLT-SKU-006', externalName: 'USB Type-C Cable', price: 17, synced: true, available: true, lastSync: '2026-05-07T14:00:00' },
    ],
  },
];

const initialStats: PlatformStats[] = [
  { platformId: 'glovo', todayOrders: 12, todayRevenue: 3420, weekOrders: 67, weekRevenue: 18950, avgOrderValue: 285, avgPrepTime: 18, cancelRate: 3.2, rating: 4.8 },
  { platformId: 'wolt', todayOrders: 8, todayRevenue: 2180, weekOrders: 43, weekRevenue: 12400, avgOrderValue: 272, avgPrepTime: 15, cancelRate: 1.8, rating: 4.9 },
  { platformId: 'bolt', todayOrders: 0, todayRevenue: 0, weekOrders: 0, weekRevenue: 0, avgOrderValue: 0, avgPrepTime: 0, cancelRate: 0, rating: 0 },
];

/* ── Helpers ── */
const inputCls = 'w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all';
const labelCls = 'block text-sm font-medium text-foreground mb-1.5';
const badgeBase = 'px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1';

const statusMap: Record<MarketplaceOrder['status'], { label: string; color: string; icon: any }> = {
  new: { label: 'ახალი', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: AlertCircle },
  accepted: { label: 'მიღებული', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400', icon: CheckCircle2 },
  preparing: { label: 'მზადდება', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  ready: { label: 'მზადაა', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', icon: Package },
  picked_up: { label: 'წაიღეს', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', icon: Truck },
  delivered: { label: 'მიტანილი', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle2 },
  cancelled: { label: 'გაუქმებული', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
};

const platformStatusMap: Record<PlatformConfig['status'], { label: string; color: string }> = {
  active: { label: 'აქტიური', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  paused: { label: 'შეჩერებული', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  error: { label: 'შეცდომა', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  disconnected: { label: 'გათიშული', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
};

function formatTime(iso: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' });
}

function timeAgo(iso: string) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'ახლახანს';
  if (mins < 60) return `${mins} წთ წინ`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} სთ წინ`;
  return `${Math.floor(hrs / 24)} დღის წინ`;
}

/* ── Main Component ── */
export default function Marketplace() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [platforms, setPlatforms] = useState(initialPlatforms);
  const [orders, setOrders] = useState(initialOrders);
  const [mappings] = useState(initialMappings);
  const [stats] = useState(initialStats);
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [searchQ, setSearchQ] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<MarketplaceOrder | null>(null);
  const [settingsPlatform, setSettingsPlatform] = useState<string>('glovo');
  const [syncing, setSyncing] = useState<string | null>(null);
  const [connectModal, setConnectModal] = useState(false);
  const [connectForm, setConnectForm] = useState({ apiKey: '', storeId: '' });

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setConnectModal(false); setSelectedOrder(null); } };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, []);

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: 'overview', label: 'მიმოხილვა', icon: BarChart3 },
    { key: 'orders', label: 'შეკვეთები', icon: ShoppingBag },
    { key: 'menu', label: 'მენიუ Mapping', icon: Package },
    { key: 'settings', label: 'პარამეტრები', icon: Settings },
  ];

  const activePlatforms = platforms.filter(p => p.connected);
  const totalTodayOrders = stats.filter(s => platforms.find(p => p.id === s.platformId)?.connected).reduce((a, s) => a + s.todayOrders, 0);
  const totalTodayRevenue = stats.filter(s => platforms.find(p => p.id === s.platformId)?.connected).reduce((a, s) => a + s.todayRevenue, 0);
  const totalWeekOrders = stats.filter(s => platforms.find(p => p.id === s.platformId)?.connected).reduce((a, s) => a + s.weekOrders, 0);
  const totalWeekRevenue = stats.filter(s => platforms.find(p => p.id === s.platformId)?.connected).reduce((a, s) => a + s.weekRevenue, 0);

  const filteredOrders = orders.filter(o => {
    if (orderFilter !== 'all' && o.platformId !== orderFilter) return false;
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      return o.customerName.toLowerCase().includes(q) || o.platformOrderId.toLowerCase().includes(q) || o.deliveryAddress.toLowerCase().includes(q);
    }
    return true;
  });

  function handleSync(platformId: string) {
    setSyncing(platformId);
    setTimeout(() => {
      setPlatforms(prev => prev.map(p => p.id === platformId ? { ...p, lastSync: new Date().toISOString() } : p));
      setSyncing(null);
    }, 2000);
  }

  function handleOrderAction(orderId: string, action: 'accept' | 'ready' | 'cancel') {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      if (action === 'accept') return { ...o, status: 'accepted' as const };
      if (action === 'ready') return { ...o, status: 'ready' as const };
      if (action === 'cancel') return { ...o, status: 'cancelled' as const };
      return o;
    }));
    setSelectedOrder(null);
  }

  function handleConnect() {
    if (!connectForm.apiKey || !connectForm.storeId) return;
    setPlatforms(prev => prev.map(p =>
      p.id === 'bolt' ? {
        ...p,
        connected: true,
        apiKey: connectForm.apiKey.substring(0, 8) + '••••••••',
        storeId: connectForm.storeId,
        status: 'active' as const,
        lastSync: new Date().toISOString(),
        syncProducts: true, syncPrices: true, syncStock: true,
      } : p
    ));
    setConnectModal(false);
    setConnectForm({ apiKey: '', storeId: '' });
  }

  function togglePlatformSetting(platformId: string, key: keyof PlatformConfig) {
    setPlatforms(prev => prev.map(p =>
      p.id === platformId ? { ...p, [key]: !(p as any)[key] } : p
    ));
  }

  function updateMarkup(platformId: string, value: number) {
    setPlatforms(prev => prev.map(p =>
      p.id === platformId ? { ...p, markupPercent: value } : p
    ));
  }

  /* ── OVERVIEW TAB ── */
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'დღეს შეკვეთები', value: totalTodayOrders, icon: ShoppingBag, color: 'text-blue-600', trend: '+18%', up: true },
          { label: 'დღეს შემოსავალი', value: `₾${totalTodayRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-600', trend: '+24%', up: true },
          { label: 'კვირის შეკვეთები', value: totalWeekOrders, icon: Package, color: 'text-purple-600', trend: '+12%', up: true },
          { label: 'კვირის შემოსავალი', value: `₾${totalWeekRevenue.toLocaleString()}`, icon: BarChart3, color: 'text-orange-600', trend: '+15%', up: true },
        ].map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${kpi.color} bg-current/10 flex items-center justify-center`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
              <span className={`text-xs font-medium flex items-center gap-0.5 ${kpi.up ? 'text-emerald-600' : 'text-red-500'}`}>
                {kpi.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {kpi.trend}
              </span>
            </div>
            <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {platforms.map((platform, i) => {
          const stat = stats.find(s => s.platformId === platform.id);
          return (
            <motion.div key={platform.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}
              className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{platform.logo}</span>
                    <div>
                      <h3 className="font-semibold text-foreground">{platform.name}</h3>
                      <span className={`${badgeBase} ${platformStatusMap[platform.status].color}`}>
                        {platformStatusMap[platform.status].label}
                      </span>
                    </div>
                  </div>
                  {platform.connected && (
                    <button onClick={() => handleSync(platform.id)}
                      className="p-2 rounded-lg hover:bg-muted transition-colors" title="სინქრონიზაცია">
                      <RefreshCw className={`w-4 h-4 text-muted-foreground ${syncing === platform.id ? 'animate-spin' : ''}`} />
                    </button>
                  )}
                </div>

                {platform.connected && stat ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted/50 rounded-xl p-3">
                        <div className="text-lg font-bold text-foreground">{stat.todayOrders}</div>
                        <div className="text-xs text-muted-foreground">დღეს შეკვეთები</div>
                      </div>
                      <div className="bg-muted/50 rounded-xl p-3">
                        <div className="text-lg font-bold text-foreground">₾{stat.todayRevenue.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">დღეს შემოსავალი</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>⭐ {stat.rating}</span>
                      <span>საშ. მოსამზ: {stat.avgPrepTime} წთ</span>
                      <span>გაუქმება: {stat.cancelRate}%</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ბოლო სინქრო: {timeAgo(platform.lastSync)}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-3">პლატფორმა არ არის დაკავშირებული</p>
                    <button onClick={() => setConnectModal(true)}
                      className="gradient-bg text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity">
                      <Plus className="w-4 h-4 inline mr-1" /> დაკავშირება
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Orders Quick View */}
      <div className="bg-card border border-border rounded-2xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-foreground">ბოლო შეკვეთები</h3>
          <button onClick={() => setTab('orders')} className="text-sm text-primary hover:underline flex items-center gap-1">
            ყველა <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="divide-y divide-border">
          {orders.slice(0, 5).map(order => {
            const platform = platforms.find(p => p.id === order.platformId);
            const st = statusMap[order.status];
            return (
              <div key={order.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => { setSelectedOrder(order); setTab('orders'); }}>
                <span className="text-lg">{platform?.logo}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-foreground">{order.platformOrderId}</span>
                    <span className={`${badgeBase} ${st.color}`}>
                      <st.icon className="w-3 h-3" /> {st.label}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{order.customerName} · {order.items.length} ნივთი</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm text-foreground">₾{order.total}</div>
                  <div className="text-xs text-muted-foreground">{formatTime(order.createdAt)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  /* ── ORDERS TAB ── */
  const OrdersTab = () => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="ძებნა..." value={searchQ} onChange={e => setSearchQ(e.target.value)} className={`${inputCls} pl-10`} />
        </div>
        <select value={orderFilter} onChange={e => setOrderFilter(e.target.value)} className={`${inputCls} w-auto`}>
          <option value="all">ყველა პლატფორმა</option>
          {activePlatforms.map(p => <option key={p.id} value={p.id}>{p.logo} {p.name}</option>)}
        </select>
        <select value={orderStatusFilter} onChange={e => setOrderStatusFilter(e.target.value)} className={`${inputCls} w-auto`}>
          <option value="all">ყველა სტატუსი</option>
          {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Live Orders Banner */}
      {orders.filter(o => o.status === 'new').length > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-blue-800 dark:text-blue-300">
              {orders.filter(o => o.status === 'new').length} ახალი შეკვეთა ელოდება!
            </span>
            <p className="text-xs text-blue-600 dark:text-blue-400">სწრაფად მიიღეთ შეკვეთები</p>
          </div>
          <button onClick={() => { orders.filter(o => o.status === 'new').forEach(o => handleOrderAction(o.id, 'accept')); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            ყველას მიღება
          </button>
        </motion.div>
      )}

      {/* Orders List */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="divide-y divide-border">
          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">შეკვეთები არ მოიძებნა</div>
          ) : filteredOrders.map((order, i) => {
            const platform = platforms.find(p => p.id === order.platformId);
            const st = statusMap[order.status];
            return (
              <motion.div key={order.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className={`p-4 hover:bg-muted/30 transition-colors cursor-pointer ${selectedOrder?.id === order.id ? 'bg-primary/5' : ''}`}
                onClick={() => setSelectedOrder(order)}>
                <div className="flex items-start gap-4">
                  <span className="text-xl mt-0.5">{platform?.logo}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-foreground">{order.platformOrderId}</span>
                      <span className={`${badgeBase} ${st.color}`}>
                        <st.icon className="w-3 h-3" /> {st.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{platform?.name}</span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">{order.customerName}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {order.deliveryAddress}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {order.items.map(it => `${it.name} ×${it.qty}`).join(', ')}
                    </div>
                    {order.note && (
                      <div className="text-xs text-orange-600 dark:text-orange-400 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {order.note}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-foreground">₾{order.total}</div>
                    <div className="text-xs text-muted-foreground mt-1">{formatTime(order.createdAt)}</div>
                    {order.courierName && (
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1 justify-end">
                        <Truck className="w-3 h-3" /> {order.courierName}
                      </div>
                    )}
                  </div>
                </div>
                {/* Action Buttons */}
                {(order.status === 'new' || order.status === 'accepted' || order.status === 'preparing') && (
                  <div className="flex gap-2 mt-3 ml-9">
                    {order.status === 'new' && (
                      <button onClick={(e) => { e.stopPropagation(); handleOrderAction(order.id, 'accept'); }}
                        className="gradient-bg text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity">
                        მიღება
                      </button>
                    )}
                    {(order.status === 'accepted' || order.status === 'preparing') && (
                      <button onClick={(e) => { e.stopPropagation(); handleOrderAction(order.id, 'ready'); }}
                        className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors">
                        მზადაა ✓
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); handleOrderAction(order.id, 'cancel'); }}
                      className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">
                      გაუქმება
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );

  /* ── MENU MAPPING TAB ── */
  const MenuTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="პროდუქტის ძებნა..." className={`${inputCls} pl-10`} />
        </div>
        <button onClick={() => handleSync('all')}
          className="gradient-bg text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity">
          <RefreshCw className={`w-4 h-4 ${syncing === 'all' ? 'animate-spin' : ''}`} /> სრული სინქრონიზაცია
        </button>
      </div>

      {/* Sync Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {activePlatforms.map(platform => {
          const mapped = mappings.filter(m => m.platforms.find(p => p.platformId === platform.id && p.synced));
          const total = mappings.length;
          return (
            <div key={platform.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <span className="text-xl">{platform.logo}</span>
              <div className="flex-1">
                <div className="font-medium text-sm text-foreground">{platform.name}</div>
                <div className="text-xs text-muted-foreground">{mapped.length}/{total} სინქრონიზებული</div>
              </div>
              <div className="w-12 h-12 relative">
                <svg className="w-12 h-12 -rotate-90">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="4" />
                  <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor"
                    className="text-primary" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${(mapped.length / total) * 125.6} 125.6`} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground">
                  {Math.round((mapped.length / total) * 100)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mapping Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">პროდუქტი</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">ლოკალური ფასი</th>
                {activePlatforms.map(p => (
                  <th key={p.id} className="text-center py-3 px-4 font-medium text-muted-foreground">
                    {p.logo} {p.name}
                  </th>
                ))}
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">სტატუსი</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {mappings.map((mapping, i) => (
                <motion.tr key={mapping.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-muted/20 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-foreground">{mapping.localProductName}</div>
                    <div className="text-xs text-muted-foreground">ID: {mapping.localProductId}</div>
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-foreground">₾{mapping.localPrice}</td>
                  {activePlatforms.map(platform => {
                    const pm = mapping.platforms.find(p => p.platformId === platform.id);
                    if (!pm || !pm.externalId) {
                      return (
                        <td key={platform.id} className="py-3 px-4 text-center">
                          <span className="text-xs text-muted-foreground italic">არ არის</span>
                        </td>
                      );
                    }
                    const markup = pm.price > 0 ? Math.round(((pm.price - mapping.localPrice) / mapping.localPrice) * 100) : 0;
                    return (
                      <td key={platform.id} className="py-3 px-4 text-center">
                        <div className="font-medium text-foreground">₾{pm.price}</div>
                        <div className="text-xs text-muted-foreground">+{markup}%</div>
                        <div className="flex items-center justify-center gap-1 mt-0.5">
                          {pm.synced ? (
                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-yellow-500" />
                          )}
                          {pm.available ? (
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                          ) : (
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-center">
                    {mapping.platforms.every(p => p.synced) ? (
                      <span className={`${badgeBase} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`}>
                        <CheckCircle2 className="w-3 h-3" /> სინქრო
                      </span>
                    ) : (
                      <span className={`${badgeBase} bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400`}>
                        <Clock className="w-3 h-3" /> მოლოდინი
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  /* ── SETTINGS TAB ── */
  const SettingsTab = () => {
    const p = platforms.find(pl => pl.id === settingsPlatform);
    if (!p) return null;

    return (
      <div className="space-y-6">
        {/* Platform selector */}
        <div className="flex gap-2">
          {platforms.map(pl => (
            <button key={pl.id} onClick={() => setSettingsPlatform(pl.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                settingsPlatform === pl.id ? 'gradient-bg text-white' : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}>
              <span>{pl.logo}</span> {pl.name}
            </button>
          ))}
        </div>

        {!p.connected ? (
          <div className="bg-card border border-border rounded-2xl p-12 text-center">
            <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg text-foreground mb-2">{p.name} არ არის დაკავშირებული</h3>
            <p className="text-muted-foreground text-sm mb-6">API key და Store ID საჭიროა კავშირისთვის</p>
            <button onClick={() => setConnectModal(true)}
              className="gradient-bg text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity">
              <Link2 className="w-4 h-4 inline mr-2" /> დაკავშირება
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Connection Info */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Link2 className="w-5 h-5" /> კავშირის ინფორმაცია
              </h3>
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>API Key</label>
                  <div className="flex gap-2">
                    <input type="text" value={p.apiKey} readOnly className={`${inputCls} font-mono text-xs`} />
                    <button className="p-2.5 rounded-xl border border-border hover:bg-muted transition-colors">
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Store ID</label>
                  <input type="text" value={p.storeId} readOnly className={`${inputCls} font-mono text-xs`} />
                </div>
                <div>
                  <label className={labelCls}>Webhook URL</label>
                  <div className="flex gap-2">
                    <input type="text" value={p.webhookUrl} readOnly className={`${inputCls} font-mono text-xs`} />
                    <button className="p-2.5 rounded-xl border border-border hover:bg-muted transition-colors">
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-foreground">სტატუსი</span>
                  <span className={`${badgeBase} ${platformStatusMap[p.status].color}`}>
                    {platformStatusMap[p.status].label}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">ბოლო სინქრო</span>
                  <span className="text-sm text-muted-foreground">{timeAgo(p.lastSync)}</span>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <button onClick={() => handleSync(p.id)}
                  className="flex-1 gradient-bg text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                  <RefreshCw className={`w-4 h-4 ${syncing === p.id ? 'animate-spin' : ''}`} /> სინქრონიზაცია
                </button>
                <button className="px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950 transition-colors">
                  <Unlink className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sync Settings */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" /> სინქრონიზაციის პარამეტრები
              </h3>
              <div className="space-y-4">
                {[
                  { key: 'autoAccept' as const, label: 'ავტო მიღება', desc: 'შეკვეთები ავტომატურად მიიღება' },
                  { key: 'syncProducts' as const, label: 'პროდუქტების სინქრო', desc: 'ახალი პროდუქტები ავტომატურად აიტვირთება' },
                  { key: 'syncPrices' as const, label: 'ფასების სინქრო', desc: 'ფასები ავტომატურად განახლდება' },
                  { key: 'syncStock' as const, label: 'მარაგის სინქრო', desc: 'მარაგის რაოდენობა ავტომატურად განახლდება' },
                ].map(setting => (
                  <div key={setting.key} className="flex items-center justify-between py-2">
                    <div>
                      <div className="text-sm font-medium text-foreground">{setting.label}</div>
                      <div className="text-xs text-muted-foreground">{setting.desc}</div>
                    </div>
                    <button onClick={() => togglePlatformSetting(p.id, setting.key)}
                      className="transition-colors">
                      {(p as any)[setting.key] ? (
                        <ToggleRight className="w-10 h-6 text-primary" />
                      ) : (
                        <ToggleLeft className="w-10 h-6 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                ))}

                <div className="pt-2 border-t border-border">
                  <label className={labelCls}>ფასნამატი (%)</label>
                  <div className="flex items-center gap-3">
                    <input type="range" min="0" max="50" value={p.markupPercent}
                      onChange={e => updateMarkup(p.id, parseInt(e.target.value))}
                      className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary" />
                    <span className="text-sm font-bold text-foreground w-12 text-right">{p.markupPercent}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    ლოკალურ ფასზე {p.markupPercent}% ნამატი {p.name}-ზე
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <AdminLayout title="მარკეტფლეისი" subtitle="Glovo, Wolt, Bolt Food ინტეგრაცია">
      {/* Tabs */}
      <div className="flex gap-1 bg-muted/50 p-1 rounded-xl mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              tab === t.key ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
          {tab === 'overview' && <OverviewTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'menu' && <MenuTab />}
          {tab === 'settings' && <SettingsTab />}
        </motion.div>
      </AnimatePresence>

      {/* Connect Modal */}
      <AnimatePresence>
        {connectModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setConnectModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
                  <span className="text-xl">🟢</span> Bolt Food დაკავშირება
                </h3>
                <button onClick={() => setConnectModal(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>API Key</label>
                  <input type="text" placeholder="bolt_api_..." value={connectForm.apiKey}
                    onChange={e => setConnectForm(f => ({ ...f, apiKey: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Store ID</label>
                  <input type="text" placeholder="bolt-store-..." value={connectForm.storeId}
                    onChange={e => setConnectForm(f => ({ ...f, storeId: e.target.value }))} className={inputCls} />
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-xs text-muted-foreground">
                    API Key და Store ID შეგიძლიათ იპოვოთ Bolt Food Partner Dashboard-ში.
                    Webhook URL ავტომატურად დარეგისტრირდება კავშირის დროს.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setConnectModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
                  გაუქმება
                </button>
                <button onClick={handleConnect}
                  className="flex-1 gradient-bg text-white py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                  <Link2 className="w-4 h-4" /> დაკავშირება
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && tab === 'orders' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              {(() => {
                const o = selectedOrder;
                const platform = platforms.find(p => p.id === o.platformId);
                const st = statusMap[o.status];
                return (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{platform?.logo}</span>
                        <div>
                          <h3 className="font-semibold text-lg text-foreground">{o.platformOrderId}</h3>
                          <span className={`${badgeBase} ${st.color}`}>
                            <st.icon className="w-3 h-3" /> {st.label}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <X className="w-5 h-5 text-muted-foreground" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-muted/30 rounded-xl p-4">
                        <div className="text-sm font-medium text-foreground mb-1">{o.customerName}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {o.deliveryAddress}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">ნივთები</h4>
                        <div className="space-y-2">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-muted-foreground">{item.name} ×{item.qty}</span>
                              <span className="font-medium text-foreground">₾{item.price * item.qty}</span>
                            </div>
                          ))}
                          <div className="border-t border-border pt-2 flex justify-between">
                            <span className="font-semibold text-foreground">ჯამი</span>
                            <span className="font-bold text-foreground">₾{o.total}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">შექმნილი:</span>
                          <div className="font-medium text-foreground">{formatTime(o.createdAt)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">პიკაპი:</span>
                          <div className="font-medium text-foreground">{formatTime(o.estimatedPickup)}</div>
                        </div>
                      </div>

                      {o.courierName && (
                        <div className="bg-purple-50 dark:bg-purple-950/30 rounded-xl p-3">
                          <div className="text-xs text-muted-foreground mb-1">კურიერი</div>
                          <div className="text-sm font-medium text-foreground">{o.courierName}</div>
                          <div className="text-xs text-muted-foreground">{o.courierPhone}</div>
                        </div>
                      )}

                      {o.note && (
                        <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-xl p-3">
                          <div className="text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> შენიშვნა: {o.note}
                          </div>
                        </div>
                      )}
                    </div>

                    {(o.status === 'new' || o.status === 'accepted' || o.status === 'preparing') && (
                      <div className="flex gap-3 mt-6">
                        {o.status === 'new' && (
                          <button onClick={() => handleOrderAction(o.id, 'accept')}
                            className="flex-1 gradient-bg text-white py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity">
                            მიღება
                          </button>
                        )}
                        {(o.status === 'accepted' || o.status === 'preparing') && (
                          <button onClick={() => handleOrderAction(o.id, 'ready')}
                            className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">
                            მზადაა ✓
                          </button>
                        )}
                        <button onClick={() => handleOrderAction(o.id, 'cancel')}
                          className="px-6 py-2.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950 transition-colors">
                          გაუქმება
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
