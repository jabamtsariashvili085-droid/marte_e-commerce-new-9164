import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, BellOff, CheckCircle2, ShoppingBag, Package, AlertTriangle,
  CreditCard, TrendingDown, Users, Settings, Trash2, Eye, EyeOff,
  Volume2, VolumeX, Filter, Clock, ChevronDown, XCircle, Star,
  ArrowDownCircle, MessageSquare, RefreshCw, Zap
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface Notification {
  id: string;
  type: 'order' | 'stock' | 'payment' | 'review' | 'system' | 'customer';
  priority: 'high' | 'medium' | 'low';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  meta?: Record<string, string>;
}

interface NotifSetting {
  id: string;
  label: string;
  description: string;
  icon: typeof Bell;
  enabled: boolean;
  channels: { push: boolean; email: boolean; sms: boolean };
}

/* ── Mock Data ── */
const initialNotifs: Notification[] = [
  { id: '1', type: 'order', priority: 'high', title: 'ახალი შეკვეთა #ORD-1044', message: 'გიორგი ბერიძე — Samsung Galaxy S24 Ultra × 1, ჯამი: 3,799 ₾', timestamp: '2026-05-07 15:45:22', read: false, actionUrl: '/admin/orders', meta: { customer: 'გიორგი ბერიძე', amount: '3,799 ₾' } },
  { id: '2', type: 'payment', priority: 'high', title: 'გადახდა მიღებულია', message: 'TBC Pay — 3,799 ₾ შეკვეთაზე #ORD-1044', timestamp: '2026-05-07 15:45:30', read: false, meta: { method: 'TBC Pay', amount: '3,799 ₾' } },
  { id: '3', type: 'stock', priority: 'high', title: '⚠ დაბალი მარაგი: iPhone 15 Pro', message: 'მარაგი 3 ერთეულამდე შემცირდა. მინ. ზღვარი: 5', timestamp: '2026-05-07 14:30:10', read: false, actionUrl: '/admin/inventory', meta: { product: 'iPhone 15 Pro', remaining: '3' } },
  { id: '4', type: 'order', priority: 'medium', title: 'შეკვეთა მიტანილია #ORD-1042', message: 'კურიერმა დაადასტურა მიტანა — გიორგი ბერიძე', timestamp: '2026-05-07 13:20:00', read: true, actionUrl: '/admin/orders' },
  { id: '5', type: 'review', priority: 'low', title: 'ახალი შეფასება: Samsung Galaxy S24 Ultra', message: 'თამარ ლომიძე — ★★★★☆ (4/5) "AI ფიჩერები მაგარია"', timestamp: '2026-05-07 12:15:44', read: false, actionUrl: '/admin/reviews', meta: { rating: '4', customer: 'თამარ ლომიძე' } },
  { id: '6', type: 'stock', priority: 'medium', title: 'მარაგი ამოიწურა: JBL Flip 6', message: 'მარაგი 0-ია. შეკვეთის შესრულება შეუძლებელია.', timestamp: '2026-05-07 11:45:00', read: true, actionUrl: '/admin/inventory', meta: { product: 'JBL Flip 6', remaining: '0' } },
  { id: '7', type: 'payment', priority: 'high', title: 'გადახდა წარუმატებელია', message: 'BOG Pay — შეკვეთა #ORD-1043, ბარათი უარყოფილია', timestamp: '2026-05-07 11:00:15', read: true, meta: { method: 'BOG Pay', error: 'Card declined' } },
  { id: '8', type: 'customer', priority: 'low', title: 'ახალი რეგისტრაცია', message: 'ზურაბ კაპანაძე — zurabi@gmail.com დარეგისტრირდა', timestamp: '2026-05-07 10:30:00', read: true },
  { id: '9', type: 'system', priority: 'low', title: 'FINA სინქრონიზაცია დასრულდა', message: '23 ტრანზაქცია გადაიგზავნა წარმატებით', timestamp: '2026-05-07 09:00:00', read: true },
  { id: '10', type: 'order', priority: 'high', title: 'შეკვეთა გაუქმდა #ORD-1040', message: 'მომხმარებლის მოთხოვნით — თანხა დასაბრუნებელია 1,298 ₾', timestamp: '2026-05-06 17:20:00', read: true, meta: { amount: '1,298 ₾' } },
  { id: '11', type: 'stock', priority: 'medium', title: 'მარაგის შემოსვლა: Sony WH-1000XM5', message: '+10 ერთეული შემოვიდა მომწოდებლისგან', timestamp: '2026-05-06 15:00:00', read: true },
  { id: '12', type: 'payment', priority: 'medium', title: 'დღიური ანგარიში', message: 'დღევანდელი შემოსავალი: 12,450 ₾ (8 ტრანზაქცია)', timestamp: '2026-05-06 23:59:59', read: true },
];

const defaultSettings: NotifSetting[] = [
  { id: 'new_order', label: 'ახალი შეკვეთა', description: 'ყოველი ახალი შეკვეთის შეტყობინება', icon: ShoppingBag, enabled: true, channels: { push: true, email: true, sms: false } },
  { id: 'payment', label: 'გადახდა', description: 'გადახდის დადასტურება ან წარუმატებლობა', icon: CreditCard, enabled: true, channels: { push: true, email: true, sms: true } },
  { id: 'low_stock', label: 'დაბალი მარაგი', description: 'როცა მარაგი მინიმუმ ზღვარს ქვემოთ ჩამოვა', icon: AlertTriangle, enabled: true, channels: { push: true, email: true, sms: false } },
  { id: 'out_of_stock', label: 'ამოწურული მარაგი', description: 'როცა პროდუქტის მარაგი 0-ია', icon: Package, enabled: true, channels: { push: true, email: true, sms: true } },
  { id: 'new_review', label: 'ახალი შეფასება', description: 'მომხმარებლის ახალი შეფასება/რევიუ', icon: Star, enabled: true, channels: { push: true, email: false, sms: false } },
  { id: 'new_customer', label: 'ახალი რეგისტრაცია', description: 'ახალი მომხმარებლის რეგისტრაცია', icon: Users, enabled: false, channels: { push: false, email: true, sms: false } },
  { id: 'order_status', label: 'შეკვეთის სტატუსი', description: 'მიტანა, გაუქმება, დაბრუნება', icon: RefreshCw, enabled: true, channels: { push: true, email: false, sms: false } },
  { id: 'daily_report', label: 'დღიური ანგარიში', description: 'ყოველდღიური შეჯამება — შემოსავალი, შეკვეთები', icon: TrendingDown, enabled: true, channels: { push: false, email: true, sms: false } },
];

type TabKey = 'feed' | 'settings';

export default function Notifications() {
  const [tab, setTab] = useState<TabKey>('feed');
  const [notifs, setNotifs] = useState(initialNotifs);
  const [settings, setSettings] = useState(defaultSettings);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Simulated real-time notification
  const [liveIndicator, setLiveIndicator] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setLiveIndicator(prev => !prev);
    }, 2000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const unreadCount = notifs.filter(n => !n.read).length;

  const filtered = notifs.filter(n => {
    const matchType = typeFilter === 'all' || n.type === typeFilter;
    const matchRead = !showUnreadOnly || !n.read;
    return matchType && matchRead;
  });

  const markRead = (id: string) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const deleteNotif = (id: string) => setNotifs(prev => prev.filter(n => n.id !== id));
  const clearAll = () => setNotifs([]);

  const toggleSetting = (id: string) => setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  const toggleChannel = (id: string, channel: 'push' | 'email' | 'sms') => {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, channels: { ...s.channels, [channel]: !s.channels[channel] } } : s));
  };

  const typeIcons: Record<string, typeof Bell> = { order: ShoppingBag, stock: Package, payment: CreditCard, review: Star, system: Settings, customer: Users };
  const typeColors: Record<string, string> = { order: 'bg-blue-500/10 text-blue-500', stock: 'bg-amber-500/10 text-amber-500', payment: 'bg-emerald-500/10 text-emerald-500', review: 'bg-violet-500/10 text-violet-500', system: 'bg-muted text-muted-foreground', customer: 'bg-primary/10 text-primary' };
  const typeLabels: Record<string, string> = { order: 'შეკვეთა', stock: 'მარაგი', payment: 'გადახდა', review: 'შეფასება', system: 'სისტემა', customer: 'მომხმარებელი' };
  const priorityColors: Record<string, string> = { high: 'bg-destructive/10 text-destructive', medium: 'bg-amber-500/10 text-amber-500', low: 'bg-muted text-muted-foreground' };

  const tabBtnCls = (a: boolean) => `px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${a ? 'gradient-bg text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'}`;

  const timeSince = (ts: string) => {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} წთ-ის წინ`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} სთ-ის წინ`;
    return `${Math.floor(hrs / 24)} დღ-ის წინ`;
  };

  return (
    <AdminLayout title="შეტყობინებები" subtitle={`${unreadCount} წაუკითხავი`}>
      {/* Header with live indicator */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <button onClick={() => setTab('feed')} className={tabBtnCls(tab === 'feed')}>
            <Bell size={14} className="inline mr-1.5 -mt-0.5" />
            შეტყობინებები
            {unreadCount > 0 && <span className="ml-2 w-5 h-5 rounded-full bg-white/20 text-[10px] font-bold inline-flex items-center justify-center">{unreadCount}</span>}
          </button>
          <button onClick={() => setTab('settings')} className={tabBtnCls(tab === 'settings')}>
            <Settings size={14} className="inline mr-1.5 -mt-0.5" />
            პარამეტრები
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={`w-2 h-2 rounded-full transition-all ${liveIndicator ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-emerald-400/40'}`} />
            <span>Live</span>
          </div>
          <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground" title={soundEnabled ? 'ხმის გათიშვა' : 'ხმის ჩართვა'}>
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>

      {/* ═══ FEED TAB ═══ */}
      {tab === 'feed' && (
        <>
          {/* Quick stats */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {[
              { type: 'all', label: 'ყველა', count: notifs.length },
              ...Object.entries(typeLabels).map(([k, v]) => ({ type: k, label: v, count: notifs.filter(n => n.type === k).length })),
            ].map(s => (
              <button key={s.type} onClick={() => setTypeFilter(s.type)}
                className={`p-3 rounded-xl border text-center transition-all ${typeFilter === s.type ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'}`}>
                <p className="font-display font-bold text-lg">{s.count}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <button onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${showUnreadOnly ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                {showUnreadOnly ? <EyeOff size={12} /> : <Eye size={12} />}
                {showUnreadOnly ? 'წაუკითხავი' : 'ყველა'}
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={markAllRead} className="px-3 py-2 text-xs font-semibold rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 flex items-center gap-1.5">
                <CheckCircle2 size={12} /> ყველა წაკითხული
              </button>
              <button onClick={clearAll} className="px-3 py-2 text-xs font-semibold rounded-xl bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex items-center gap-1.5">
                <Trash2 size={12} /> გასუფთავება
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="space-y-2">
            {filtered.map((n, i) => {
              const Icon = typeIcons[n.type] || Bell;
              return (
                <motion.div key={n.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                  className={`bg-card border rounded-2xl p-4 transition-all cursor-pointer group ${
                    !n.read ? 'border-primary/30 bg-primary/[0.02]' : 'border-border hover:border-border/80'
                  }`}
                  onClick={() => markRead(n.id)}>
                  <div className="flex gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${typeColors[n.type]}`}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className={`text-sm ${!n.read ? 'font-bold' : 'font-medium'}`}>{n.title}</h4>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${priorityColors[n.priority]}`}>
                            {n.priority === 'high' ? '!' : n.priority === 'medium' ? '•' : '○'}
                          </span>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[11px] text-muted-foreground">{timeSince(n.timestamp)}</span>
                          <button onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                            className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all">
                            <XCircle size={12} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{n.message}</p>
                      {n.meta && (
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {Object.entries(n.meta).map(([k, v]) => (
                            <span key={k} className="text-[10px] bg-muted px-2 py-0.5 rounded-lg font-mono">
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Bell size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">შეტყობინებები არ არის</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ═══ SETTINGS TAB ═══ */}
      {tab === 'settings' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={16} className="text-primary" />
              <h3 className="font-display font-bold text-sm">შეტყობინებების კონფიგურაცია</h3>
            </div>
            <p className="text-xs text-muted-foreground">აირჩიეთ რომელი მოვლენებისთვის გინდათ შეტყობინება და რომელი არხებით</p>
          </div>

          {settings.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`bg-card border rounded-2xl p-5 transition-all ${s.enabled ? 'border-border' : 'border-border/50 opacity-60'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    <s.icon size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">{s.label}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
                    {s.enabled && (
                      <div className="flex gap-2 mt-3">
                        {(['push', 'email', 'sms'] as const).map(ch => (
                          <button key={ch} onClick={() => toggleChannel(s.id, ch)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                              s.channels[ch] ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-muted text-muted-foreground border border-border'
                            }`}>
                            {s.channels[ch] ? <CheckCircle2 size={9} className="inline mr-1 -mt-0.5" /> : <XCircle size={9} className="inline mr-1 -mt-0.5" />}
                            {ch === 'push' ? 'Push' : ch === 'email' ? 'Email' : 'SMS'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => toggleSetting(s.id)}
                  className={`relative w-11 h-6 rounded-full transition-all ${s.enabled ? 'bg-primary' : 'bg-muted-foreground/20'}`}>
                  <motion.div
                    animate={{ x: s.enabled ? 20 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                  />
                </button>
              </div>
            </motion.div>
          ))}

          {/* Global settings */}
          <div className="bg-card border border-border rounded-2xl p-5 mt-6">
            <h4 className="font-display font-bold text-sm mb-4">გლობალური პარამეტრები</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 size={14} className="text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">ხმოვანი შეტყობინება</p>
                    <p className="text-xs text-muted-foreground">ახალი შეტყობინებისას ხმა</p>
                  </div>
                </div>
                <button onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`relative w-11 h-6 rounded-full transition-all ${soundEnabled ? 'bg-primary' : 'bg-muted-foreground/20'}`}>
                  <motion.div animate={{ x: soundEnabled ? 20 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock size={14} className="text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Do Not Disturb</p>
                    <p className="text-xs text-muted-foreground">22:00 — 08:00 შეტყობინებების გაჩუმება</p>
                  </div>
                </div>
                <button className="relative w-11 h-6 rounded-full bg-muted-foreground/20 transition-all">
                  <div className="absolute top-1 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
