import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, Search, Filter, User, Package, Edit3, Trash2, Plus,
  LogIn, LogOut, Settings, ShoppingBag, Tag, DollarSign, Eye,
  Calendar, ChevronDown, Download, Shield
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface LogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'export' | 'import' | 'settings' | 'order' | 'view';
  entity: 'product' | 'category' | 'order' | 'user' | 'settings' | 'system' | 'stock' | 'review';
  description: string;
  details?: string;
  ip: string;
  timestamp: string;
}

/* ── Mock Data ── */
const logs: LogEntry[] = [
  { id: '1', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'update', entity: 'product', description: 'iPhone 15 Pro — ფასი შეიცვალა 3299₾ → 3199₾', details: 'price: 3299 → 3199', ip: '185.139.56.xx', timestamp: '2026-05-07 15:42:18' },
  { id: '2', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'create', entity: 'product', description: 'ახალი პროდუქტი დაემატა: Samsung Galaxy S25', ip: '185.139.56.xx', timestamp: '2026-05-07 15:30:05' },
  { id: '3', userId: '2', userName: 'ნინო ბერიძე', userRole: 'manager', action: 'order', entity: 'order', description: 'შეკვეთა #ORD-1043 სტატუსი: processing → shipped', ip: '185.139.56.xx', timestamp: '2026-05-07 14:55:22' },
  { id: '4', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'update', entity: 'stock', description: 'Sony WH-1000XM5 — მარაგი +10 (12 → 22)', details: 'stockCount: 12 → 22', ip: '185.139.56.xx', timestamp: '2026-05-07 14:20:10' },
  { id: '5', userId: '3', userName: 'მარიამ ჩიქოვანი', userRole: 'cashier', action: 'create', entity: 'order', description: 'POS გაყიდვა #POS-0891 — 2 ერთეული, 4498₾', ip: '10.0.1.xx', timestamp: '2026-05-07 13:45:33' },
  { id: '6', userId: '2', userName: 'ნინო ბერიძე', userRole: 'manager', action: 'update', entity: 'review', description: 'შეფასება #REV-42 დამტკიცდა (Samsung Galaxy S24 Ultra)', ip: '185.139.56.xx', timestamp: '2026-05-07 13:12:07' },
  { id: '7', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'delete', entity: 'product', description: 'წაიშალა პროდუქტი: Test Product (ID: test-123)', ip: '185.139.56.xx', timestamp: '2026-05-07 12:30:00' },
  { id: '8', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'settings', entity: 'settings', description: 'საიტის პარამეტრები განახლდა — ენა: ka, ვალუტა: GEL', ip: '185.139.56.xx', timestamp: '2026-05-07 11:45:15' },
  { id: '9', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'export', entity: 'system', description: 'პროდუქტების ექსპორტი CSV (45 ჩანაწერი)', ip: '185.139.56.xx', timestamp: '2026-05-07 11:20:44' },
  { id: '10', userId: '2', userName: 'ნინო ბერიძე', userRole: 'manager', action: 'login', entity: 'system', description: 'სისტემაში შესვლა', ip: '185.139.56.xx', timestamp: '2026-05-07 09:00:12' },
  { id: '11', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'login', entity: 'system', description: 'სისტემაში შესვლა', ip: '185.139.56.xx', timestamp: '2026-05-07 08:30:00' },
  { id: '12', userId: '4', userName: 'დავით ლომიძე', userRole: 'warehouse', action: 'update', entity: 'stock', description: 'JBL Charge 5 — მარაგი -3 (15 → 12) / გაყიდვა', ip: '10.0.1.xx', timestamp: '2026-05-06 17:20:55' },
  { id: '13', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'create', entity: 'category', description: 'ახალი კატეგორია: ტაბლეტები', ip: '185.139.56.xx', timestamp: '2026-05-06 16:10:30' },
  { id: '14', userId: '3', userName: 'მარიამ ჩიქოვანი', userRole: 'cashier', action: 'logout', entity: 'system', description: 'სისტემიდან გასვლა', ip: '10.0.1.xx', timestamp: '2026-05-06 18:00:00' },
  { id: '15', userId: '1', userName: 'ადმინი', userRole: 'admin', action: 'import', entity: 'system', description: 'მარაგების იმპორტი — stock_update.xlsx (120 ხაზი)', ip: '185.139.56.xx', timestamp: '2026-05-06 10:15:22' },
];

export default function ActivityLogPage() {
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = logs.filter(l => {
    const matchAction = actionFilter === 'all' || l.action === actionFilter;
    const matchEntity = entityFilter === 'all' || l.entity === entityFilter;
    const matchQuery = l.description.toLowerCase().includes(query.toLowerCase()) ||
      l.userName.toLowerCase().includes(query.toLowerCase());
    return matchAction && matchEntity && matchQuery;
  });

  const actionIcons: Record<string, typeof Plus> = {
    create: Plus, update: Edit3, delete: Trash2, login: LogIn,
    logout: LogOut, export: Download, import: Download, settings: Settings,
    order: ShoppingBag, view: Eye,
  };
  const actionColors: Record<string, string> = {
    create: 'bg-emerald-500/10 text-emerald-500',
    update: 'bg-blue-500/10 text-blue-500',
    delete: 'bg-destructive/10 text-destructive',
    login: 'bg-primary/10 text-primary',
    logout: 'bg-muted text-muted-foreground',
    export: 'bg-violet-500/10 text-violet-500',
    import: 'bg-amber-500/10 text-amber-500',
    settings: 'bg-primary/10 text-primary',
    order: 'bg-emerald-500/10 text-emerald-500',
    view: 'bg-muted text-muted-foreground',
  };
  const actionLabels: Record<string, string> = {
    create: 'შექმნა', update: 'განახლება', delete: 'წაშლა', login: 'შესვლა',
    logout: 'გასვლა', export: 'ექსპორტი', import: 'იმპორტი', settings: 'პარამეტრები',
    order: 'შეკვეთა', view: 'ნახვა',
  };
  const entityLabels: Record<string, string> = {
    product: 'პროდუქტი', category: 'კატეგორია', order: 'შეკვეთა', user: 'მომხმარებელი',
    settings: 'პარამეტრები', system: 'სისტემა', stock: 'მარაგი', review: 'შეფასება',
  };
  const roleColors: Record<string, string> = {
    admin: 'bg-primary/10 text-primary',
    manager: 'bg-violet-500/10 text-violet-500',
    cashier: 'bg-amber-500/10 text-amber-500',
    warehouse: 'bg-emerald-500/10 text-emerald-500',
  };
  const roleLabels: Record<string, string> = {
    admin: 'ადმინი', manager: 'მენეჯერი', cashier: 'კასსირი', warehouse: 'საწყობი',
  };

  // Stats
  const todayLogs = logs.filter(l => l.timestamp.startsWith('2026-05-07'));
  const uniqueUsers = [...new Set(todayLogs.map(l => l.userId))].length;

  return (
    <AdminLayout title="აქტივობის ლოგი" subtitle="ვინ რა შეცვალა — აუდიტის ჟურნალი">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'დღევანდელი მოქმედებები', value: todayLogs.length.toString(), icon: Activity, color: 'text-primary bg-primary/10' },
          { label: 'აქტიური მომხმარებლები', value: uniqueUsers.toString(), icon: User, color: 'text-violet-500 bg-violet-500/10' },
          { label: 'ცვლილებები', value: logs.filter(l => l.action === 'update').length.toString(), icon: Edit3, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'წაშლები', value: logs.filter(l => l.action === 'delete').length.toString(), icon: Trash2, color: 'text-destructive bg-destructive/10' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-2xl p-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${s.color}`}>
              <s.icon size={16} />
            </div>
            <p className="font-display font-bold text-xl">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ძებნა: მოქმედება, მომხმარებელი..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
        </div>
        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-card border border-border text-sm focus:outline-none focus:border-primary">
          <option value="all">ყველა მოქმედება</option>
          {Object.entries(actionLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={entityFilter} onChange={e => setEntityFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-card border border-border text-sm focus:outline-none focus:border-primary">
          <option value="all">ყველა ობიექტი</option>
          {Object.entries(entityLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* Log entries */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.map((log, i) => {
            const ActionIcon = actionIcons[log.action] || Activity;
            return (
              <motion.div key={log.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className="px-5 py-4 hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                <div className="flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${actionColors[log.action]}`}>
                    <ActionIcon size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="font-semibold text-sm">{log.userName}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleColors[log.userRole] || 'bg-muted text-muted-foreground'}`}>
                        {roleLabels[log.userRole] || log.userRole}
                      </span>
                      <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-mono">
                        {entityLabels[log.entity]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{log.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono text-muted-foreground">{log.timestamp.split(' ')[1]}</p>
                    <p className="text-[11px] text-muted-foreground">{log.timestamp.split(' ')[0]}</p>
                  </div>
                  <ChevronDown size={14} className={`text-muted-foreground transition-transform shrink-0 ${expanded === log.id ? 'rotate-180' : ''}`} />
                </div>
                {expanded === log.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    className="mt-3 ml-13 pl-13 border-l-2 border-border ml-[52px] pl-4 pb-1">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div><span className="text-muted-foreground">მოქმედება:</span> <span className="font-semibold">{actionLabels[log.action]}</span></div>
                      <div><span className="text-muted-foreground">ობიექტი:</span> <span className="font-semibold">{entityLabels[log.entity]}</span></div>
                      <div><span className="text-muted-foreground">IP:</span> <span className="font-mono">{log.ip}</span></div>
                      <div><span className="text-muted-foreground">დრო:</span> <span className="font-mono">{log.timestamp}</span></div>
                    </div>
                    {log.details && (
                      <div className="mt-2 p-2 bg-muted/50 rounded-lg text-xs font-mono text-muted-foreground">
                        {log.details}
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-16 text-center text-muted-foreground">
              <Activity size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">ლოგი ცარიელია</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
