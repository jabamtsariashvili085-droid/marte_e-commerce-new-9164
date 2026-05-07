import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, DollarSign, Users, CreditCard, FileText,
  ArrowUpRight, ArrowDownLeft, Building2, Wallet, Receipt, BarChart3,
  PieChart, Download, Plus, Search, Filter, ChevronRight, AlertCircle,
  CheckCircle2, Clock, Calendar, Banknote, ShoppingCart, Package,
  Briefcase, UserCheck, Calculator, Scale, RefreshCw, ExternalLink,
  Layers, X, Save, Trash2, ArrowRight, AlertTriangle
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

// ── Mock data ──────────────────────────────────────────────

const kpis = [
  {
    id: 'revenue',
    label: 'მთლიანი შემოსავალი',
    value: '84,320 ₾',
    raw: 84320,
    change: '+18.4%',
    up: true,
    icon: TrendingUp,
    color: 'emerald',
    sub: 'ამ თვეში',
  },
  {
    id: 'expenses',
    label: 'მთლიანი ხარჯები',
    value: '31,750 ₾',
    raw: 31750,
    change: '+5.2%',
    up: false,
    icon: TrendingDown,
    color: 'rose',
    sub: 'ამ თვეში',
  },
  {
    id: 'profit',
    label: 'წმინდა მოგება',
    value: '52,570 ₾',
    raw: 52570,
    change: '+24.1%',
    up: true,
    icon: DollarSign,
    color: 'primary',
    sub: '62.3% მარჟა',
  },
  {
    id: 'cashflow',
    label: 'ფულის ბრუნვა',
    value: '67,140 ₾',
    raw: 67140,
    change: '+11.8%',
    up: true,
    icon: Banknote,
    color: 'violet',
    sub: 'cash flow',
  },
];

const salesData = [
  { month: 'იან', revenue: 52000, expenses: 24000, profit: 28000 },
  { month: 'თებ', revenue: 61000, expenses: 26000, profit: 35000 },
  { month: 'მარ', revenue: 58000, expenses: 27500, profit: 30500 },
  { month: 'აპრ', revenue: 74000, expenses: 29000, profit: 45000 },
  { month: 'მაი', revenue: 69000, expenses: 28000, profit: 41000 },
  { month: 'ივნ', revenue: 84320, expenses: 31750, profit: 52570 },
];

const maxRevenue = Math.max(...salesData.map(d => d.revenue));

const transactions = [
  { id: 'TX-001', type: 'income', desc: 'iPhone 15 Pro — გიორგი მ.', amount: 3299, date: '2025-06-15', status: 'completed', cat: 'გაყიდვა' },
  { id: 'TX-002', type: 'income', desc: 'Sony WH-1000XM5 × 3', amount: 3297, date: '2025-06-15', status: 'completed', cat: 'გაყიდვა' },
  { id: 'TX-003', type: 'expense', desc: 'Apple Inc. — მომწოდებელი', amount: -12400, date: '2025-06-14', status: 'completed', cat: 'შესყიდვა' },
  { id: 'TX-004', type: 'income', desc: 'Samsung Galaxy Tab S9+', amount: 2199, date: '2025-06-14', status: 'completed', cat: 'გაყიდვა' },
  { id: 'TX-005', type: 'expense', desc: 'TBC Bank — კომისია', amount: -145, date: '2025-06-13', status: 'completed', cat: 'საბანკო' },
  { id: 'TX-006', type: 'expense', desc: 'ოფისის ქირა — ივნისი', amount: -2400, date: '2025-06-12', status: 'completed', cat: 'ხარჯი' },
  { id: 'TX-007', type: 'income', desc: 'JBL Charge 5 × 5', amount: 2595, date: '2025-06-12', status: 'pending', cat: 'გაყიდვა' },
  { id: 'TX-008', type: 'expense', desc: 'Samsung — მომწოდებელი', amount: -8900, date: '2025-06-11', status: 'completed', cat: 'შესყიდვა' },
  { id: 'TX-009', type: 'income', desc: 'AirPods Pro 2 × 2', amount: 2198, date: '2025-06-11', status: 'completed', cat: 'გაყიდვა' },
  { id: 'TX-010', type: 'expense', desc: 'მარკეტინგი — Meta Ads', amount: -890, date: '2025-06-10', status: 'completed', cat: 'ხარჯი' },
];

const employees = [
  { id: 1, name: 'ნინო ბერიძე', role: 'გაყიდვების მენეჯერი', salary: 2800, bonus: 420, status: 'paid', hours: 176 },
  { id: 2, name: 'გიორგი კვარაცხელია', role: 'ბუღალტერი', salary: 3200, bonus: 0, status: 'paid', hours: 176 },
  { id: 3, name: 'მარიამ ჩიქოვანი', role: 'POS ოპერატორი', salary: 1800, bonus: 200, status: 'paid', hours: 160 },
  { id: 4, name: 'დავით ლომიძე', role: 'საწყობის მენეჯერი', salary: 2200, bonus: 150, status: 'pending', hours: 172 },
  { id: 5, name: 'ანა ხაჩიძე', role: 'IT სპეციალისტი', salary: 3800, bonus: 500, status: 'paid', hours: 176 },
];

const expenseCategories = [
  { name: 'შესყიდვები', amount: 18400, percent: 58, color: '#6366f1' },
  { name: 'ხელფასები', amount: 7250, percent: 23, color: '#8b5cf6' },
  { name: 'ქირა + კომუნ.', amount: 2850, percent: 9, color: '#10b981' },
  { name: 'მარკეტინგი', amount: 1890, percent: 6, color: '#f59e0b' },
  { name: 'სხვა', amount: 1360, percent: 4, color: '#f43f5e' },
];

const TABS = [
  { id: 'overview', label: 'მიმოხილვა', icon: BarChart3 },
  { id: 'fifo', label: 'FIFO', icon: Layers },
  { id: 'transactions', label: 'ტრანზაქციები', icon: Receipt },
  { id: 'payroll', label: 'ხელფასები', icon: Users },
  { id: 'reports', label: 'რეპორტები', icon: FileText },
  { id: 'integrations', label: 'ინტეგრაციები', icon: Building2 },
];

// ── Color helpers ──────────────────────────────────────────
const colorMap: Record<string, string> = {
  emerald: 'text-emerald-500 bg-emerald-500/10',
  rose: 'text-rose-500 bg-rose-500/10',
  primary: 'text-primary bg-primary/10',
  violet: 'text-violet-500 bg-violet-500/10',
};

// ── Overview Tab ───────────────────────────────────────────
function OverviewTab() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-card border border-border rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[kpi.color]}`}>
                <kpi.icon size={18} />
              </div>
              <span className={`text-xs font-mono font-bold flex items-center gap-0.5 ${kpi.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                {kpi.change}
              </span>
            </div>
            <p className="font-display font-black text-2xl leading-tight">{kpi.value}</p>
            <p className="text-xs font-semibold text-foreground/80 mt-0.5">{kpi.label}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart + Expense breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-base">შემოსავალი vs ხარჯები</h3>
              <p className="text-xs text-muted-foreground">ბოლო 6 თვე</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary/80 inline-block" />შემოსავალი</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-500/60 inline-block" />ხარჯები</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500/60 inline-block" />მოგება</span>
            </div>
          </div>
          <div className="flex items-end gap-3 h-48">
            {salesData.map((d, i) => {
              const rH = (d.revenue / maxRevenue) * 100;
              const eH = (d.expenses / maxRevenue) * 100;
              const pH = (d.profit / maxRevenue) * 100;
              const isLast = i === salesData.length - 1;
              return (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end gap-0.5" style={{ height: '168px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${rH}%` }}
                      transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex-1 rounded-t-md ${isLast ? 'bg-primary' : 'bg-primary/40'}`}
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${eH}%` }}
                      transition={{ delay: i * 0.05 + 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 rounded-t-md bg-rose-500/50"
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pH}%` }}
                      transition={{ delay: i * 0.05 + 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="flex-1 rounded-t-md bg-emerald-500/60"
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground font-mono">{d.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expense donut */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-display font-bold text-base mb-1">ხარჯების სტრუქტურა</h3>
          <p className="text-xs text-muted-foreground mb-5">ივნისი 2025</p>
          {/* Simple visual donut using stacked bars */}
          <div className="relative mb-5">
            <div className="flex rounded-xl overflow-hidden h-4">
              {expenseCategories.map(c => (
                <motion.div
                  key={c.name}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: `${c.percent}%`, background: c.color }}
                  className="origin-left"
                />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {expenseCategories.map(cat => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: cat.color }} />
                  <span className="text-xs text-muted-foreground">{cat.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-muted-foreground">{cat.percent}%</span>
                  <span className="text-xs font-bold font-mono">{cat.amount.toLocaleString()} ₾</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions preview */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-base">ბოლო ოპერაციები</h3>
          <span className="text-xs text-primary cursor-pointer hover:underline">ყველა ნახვა →</span>
        </div>
        <div className="space-y-2">
          {transactions.slice(0, 5).map(tx => (
            <div key={tx.id} className="flex items-center gap-3 py-2 border-b border-border/40 last:border-0">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
              }`}>
                {tx.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{tx.desc}</p>
                <p className="text-[11px] text-muted-foreground">{tx.date} · {tx.cat}</p>
              </div>
              <span className={`text-sm font-mono font-bold ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {tx.type === 'income' ? '+' : ''}{tx.amount.toLocaleString()} ₾
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* P&L summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'ბრუნვითი უწყისი', icon: Scale, desc: 'სადებეტო/საკრედიტო ბალანსი', status: 'balanced', value: '0 ₾' },
          { label: 'მოგება/ზარალი', icon: PieChart, desc: 'EBITDA 62.3%', status: 'profit', value: '+52,570 ₾' },
          { label: 'ბალანსი', icon: Calculator, desc: 'აქტივები: 184,200 ₾', status: 'positive', value: '184,200 ₾' },
        ].map(item => (
          <div key={item.label} className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
                <item.icon size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-[11px] text-muted-foreground">{item.desc}</p>
              </div>
            </div>
            <p className="font-display font-black text-xl text-emerald-500">{item.value}</p>
            <button className="mt-3 text-xs text-primary hover:underline flex items-center gap-1">
              სრული ანგარიში <ChevronRight size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Transactions Tab ───────────────────────────────────────
function TransactionsTab() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');

  const filtered = transactions.filter(tx => {
    const matchType = typeFilter === 'all' || tx.type === typeFilter;
    const matchSearch = tx.desc.toLowerCase().includes(search.toLowerCase()) || tx.cat.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ოპერაციის ძებნა..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-muted/50 border border-border rounded-xl focus:outline-none focus:border-primary/50"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'income', 'expense'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                typeFilter === t ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {t === 'all' ? 'ყველა' : t === 'income' ? 'შემოსავალი' : 'ხარჯები'}
            </button>
          ))}
          <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-all">
            <Download size={13} /> ექსპორტი
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg gradient-bg text-white shadow-md shadow-primary/20">
            <Plus size={13} /> ოპერაცია
          </button>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'სულ შემოსავალი', val: transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0), color: 'text-emerald-500' },
          { label: 'სულ ხარჯები', val: Math.abs(transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0)), color: 'text-rose-500' },
          { label: 'სალდო', val: transactions.reduce((a, b) => a + b.amount, 0), color: 'text-primary' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={`font-display font-black text-lg ${s.color}`}>{s.val.toLocaleString()} ₾</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">ID</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">აღწერა</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">კატეგ.</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">თარიღი</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">სტატუსი</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">თანხა</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx, i) => (
                <motion.tr
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{tx.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}>
                        {tx.type === 'income' ? <ArrowUpRight size={11} /> : <ArrowDownLeft size={11} />}
                      </div>
                      <span className="font-medium text-sm">{tx.desc}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-muted px-2 py-1 rounded-lg font-medium">{tx.cat}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{tx.date}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full ${
                      tx.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {tx.status === 'completed' ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                      {tx.status === 'completed' ? 'შესრულდა' : 'მოლოდინი'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-mono font-bold text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {tx.type === 'income' ? '+' : ''}{tx.amount.toLocaleString()} ₾
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Payroll Tab ────────────────────────────────────────────
function PayrollTab() {
  const totalSalary = employees.reduce((a, b) => a + b.salary + b.bonus, 0);
  const paidCount = employees.filter(e => e.status === 'paid').length;

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'სულ თანამშრომელი', value: employees.length.toString(), icon: Users, color: 'primary' },
          { label: 'ხელფასების ფონდი', value: `${totalSalary.toLocaleString()} ₾`, icon: Wallet, color: 'emerald' },
          { label: 'გადახდილი', value: `${paidCount}/${employees.length}`, icon: CheckCircle2, color: 'emerald' },
          { label: 'მომლოდინე', value: `${employees.length - paidCount}`, icon: Clock, color: 'amber' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="bg-card border border-border rounded-2xl p-5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${colorMap[s.color] || 'bg-amber-500/10 text-amber-500'}`}>
              <s.icon size={16} />
            </div>
            <p className="font-display font-black text-xl">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Employee table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h3 className="font-display font-bold text-base">თანამშრომლები</h3>
            <p className="text-xs text-muted-foreground">ივნისი 2025 — ხელფასების ვედომობა</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 transition-all">
              <Download size={13} /> RS.ge-ზე ატვირთვა
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl gradient-bg text-white shadow-md shadow-primary/20">
              <Plus size={13} /> დამატება
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-5 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">თანამშრომელი</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">პოზიცია</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">სამ. საათები</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">სარგო</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">ბონუსი</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">სულ</th>
                <th className="text-center px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wide">სტატუსი</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp, i) => (
                <motion.tr
                  key={emp.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {emp.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="font-medium">{emp.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{emp.role}</td>
                  <td className="px-4 py-3 text-right font-mono text-sm">{emp.hours}h</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{emp.salary.toLocaleString()} ₾</td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-500">
                    {emp.bonus > 0 ? `+${emp.bonus} ₾` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-black">{(emp.salary + emp.bonus).toLocaleString()} ₾</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                      emp.status === 'paid'
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-amber-500/10 text-amber-600'
                    }`}>
                      {emp.status === 'paid' ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                      {emp.status === 'paid' ? 'გადახდილი' : 'მომლოდინე'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-muted/20 border-t-2 border-border">
                <td colSpan={3} className="px-5 py-3 font-bold text-sm">სულ</td>
                <td className="px-4 py-3 text-right font-mono font-black">{employees.reduce((a, b) => a + b.salary, 0).toLocaleString()} ₾</td>
                <td className="px-4 py-3 text-right font-mono font-black text-emerald-500">+{employees.reduce((a, b) => a + b.bonus, 0).toLocaleString()} ₾</td>
                <td className="px-4 py-3 text-right font-mono font-black text-primary">{totalSalary.toLocaleString()} ₾</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Payroll breakdown */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-display font-bold text-base mb-4">გადასახადების გაანგარიშება</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'საშემოსავლო გადასახ. (20%)', value: `${Math.round(totalSalary * 0.2).toLocaleString()} ₾`, note: 'RS.ge' },
            { label: 'პენსიის ფონდი (2%)', value: `${Math.round(totalSalary * 0.02).toLocaleString()} ₾`, note: 'ავტომ.' },
            { label: 'დამსაქმ. პენსია (2%)', value: `${Math.round(totalSalary * 0.02).toLocaleString()} ₾`, note: 'ავტომ.' },
            { label: 'სულ გადასახდელი', value: `${Math.round(totalSalary * 1.04).toLocaleString()} ₾`, note: 'ჯამი', highlight: true },
          ].map(item => (
            <div key={item.label} className={`p-4 rounded-xl border ${item.highlight ? 'border-primary/30 bg-primary/5' : 'border-border bg-muted/30'}`}>
              <p className="text-xs text-muted-foreground mb-2">{item.label}</p>
              <p className={`font-display font-black text-lg ${item.highlight ? 'text-primary' : ''}`}>{item.value}</p>
              <span className="text-[10px] font-mono text-muted-foreground/60 bg-muted px-1.5 py-0.5 rounded mt-1 inline-block">{item.note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Reports Tab ────────────────────────────────────────────
function ReportsTab() {
  const reports = [
    {
      id: 'turnover',
      title: 'ბრუნვითი უწყისი',
      desc: 'ყველა ანგარიშის სადებეტო/საკრედიტო ბრუნვა პერიოდის მიხედვით',
      icon: RefreshCw,
      color: 'primary',
      format: 'XLS / PDF',
    },
    {
      id: 'balance',
      title: 'ბალანსი',
      desc: 'კომპანიის ფინანსური მდგომარეობა — აქტივები, ვალდებულებები, კაპიტალი',
      icon: Scale,
      color: 'violet',
      format: 'XLS / PDF',
    },
    {
      id: 'pnl',
      title: 'მოგება/ზარალი',
      desc: 'შემოსავლები, ხარჯები, EBITDA, წმინდა მოგება',
      icon: PieChart,
      color: 'emerald',
      format: 'XLS / PDF',
    },
    {
      id: 'cashflow',
      title: 'ფულის მოძრაობა',
      desc: 'ოპერაციული, საინვესტიციო და საფინანსო cash flow',
      icon: Banknote,
      color: 'amber',
      format: 'XLS / PDF',
    },
    {
      id: 'sales',
      title: 'გაყიდვების ანგარიში',
      desc: 'გაყიდვები პროდუქტის, კატეგორიის, ბრენდის, თარიღის მიხედვით',
      icon: ShoppingCart,
      color: 'primary',
      format: 'XLS / PDF / CSV',
    },
    {
      id: 'inventory',
      title: 'მარაგების ანგარიში',
      desc: 'საწყობის ნაშთები, შემოვარდნა, გაცემა, შეფასება',
      icon: Package,
      color: 'rose',
      format: 'XLS / PDF',
    },
    {
      id: 'payroll',
      title: 'ხელფასების ვედომობა',
      desc: 'ხელფასების დარიცხვა, გადასახადები, RS.ge ფაილი',
      icon: UserCheck,
      color: 'violet',
      format: 'RS.ge XML / XLS',
    },
    {
      id: 'debtors',
      title: 'დებიტ/კრედიტ ანაგარიში',
      desc: 'მიღებული და გასაცემი ვალდებულებები პარტნიორების მიხედვით',
      icon: Briefcase,
      color: 'amber',
      format: 'XLS / PDF',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-base">ფინანსური ანგარიშები</h3>
          <p className="text-xs text-muted-foreground">FINA & ORIS-ის სტანდარტის მიხედვით</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-2 rounded-xl">
            <Calendar size={13} />
            ივნისი 2025
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {reports.map((rep, i) => (
          <motion.div
            key={rep.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[rep.color] || 'bg-amber-500/10 text-amber-500'}`}>
                <rep.icon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">{rep.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{rep.desc}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] font-mono bg-muted px-2 py-1 rounded-lg text-muted-foreground">{rep.format}</span>
                  <button className="flex items-center gap-1 text-xs text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download size={11} /> გადმოწერა
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Integrations Tab ───────────────────────────────────────
function IntegrationsTab() {
  const integrations = [
    {
      id: 'fina',
      name: 'FINA',
      desc: 'ბუღალტრული პლატფორმა — გაყიდვების, შესყიდვების, ხელფასების, ბალანსის სინქრონიზაცია',
      logo: '🏛️',
      status: 'connected',
      lastSync: '5 წუთის წინ',
      features: ['ტრანზაქციები', 'ხელფასები', 'ბალანსი', 'RS.ge'],
      url: 'https://fina.ge',
    },
    {
      id: 'oris',
      name: 'ORIS',
      desc: 'ERP სისტემა — ბუღალტრული აღრიცხვა, მარაგები, დისტრიბუცია, ანგარიშები',
      logo: '⚙️',
      status: 'connected',
      lastSync: '1 საათის წინ',
      features: ['ERP', 'მარაგები', 'ანგარიში', 'გაყიდვები'],
      url: 'https://oris.ge',
    },
    {
      id: 'rs',
      name: 'RS.ge',
      desc: 'შემოსავლების სამსახური — ელ-ანგარიშ-ფაქტურები, ხელფასების ფაილი',
      logo: '🇬🇪',
      status: 'connected',
      lastSync: '30 წუთის წინ',
      features: ['ა/ფაქტურა', 'ხელფასი', 'VAT', 'ექსპორტი'],
      url: 'https://rs.ge',
    },
    {
      id: 'tbc',
      name: 'TBC Bank API',
      desc: 'საბანკო ამონაწერის ავტომატური ჩატვირთვა, ლარის კონვერტაცია',
      logo: '🏦',
      status: 'connected',
      lastSync: '1 ს-ის წინ',
      features: ['ამონაწერი', 'კონვერტ.', 'გადახდა'],
      url: '#',
    },
    {
      id: 'bog',
      name: 'Bank of Georgia API',
      desc: 'საქართველოს ბანკის ინტეგრაცია — ონლაინ გადახდები, ამონაწერი',
      logo: '🏦',
      status: 'disconnected',
      lastSync: null,
      features: ['ამონაწერი', 'გადახდა'],
      url: '#',
    },
    {
      id: 'nbg',
      name: 'ეროვნული ბანკი (NBG)',
      desc: 'ვალუტის კურსების ავტომატური განახლება NBG-ს API-დან',
      logo: '💱',
      status: 'connected',
      lastSync: '10 წუთის წინ',
      features: ['კურსები', 'ვალუტა'],
      url: '#',
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display font-bold text-base">ინტეგრაციები</h3>
        <p className="text-xs text-muted-foreground">გარე სისტემებთან კავშირი — FINA, ORIS, RS.ge, ბანკები</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((int, i) => (
          <motion.div
            key={int.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`bg-card border rounded-2xl p-5 transition-all ${
              int.status === 'connected' ? 'border-border hover:border-emerald-500/30' : 'border-border/60 opacity-70'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{int.logo}</span>
                <div>
                  <p className="font-display font-bold text-sm">{int.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${int.status === 'connected' ? 'bg-emerald-400' : 'bg-muted-foreground/40'}`} />
                    <span className="text-[11px] text-muted-foreground">
                      {int.status === 'connected' ? `სინქრ.: ${int.lastSync}` : 'გათიშული'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {int.url !== '#' && (
                  <a href={int.url} target="_blank" rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                    <ExternalLink size={13} />
                  </a>
                )}
                <button className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition-all ${
                  int.status === 'connected'
                    ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                    : 'gradient-bg text-white shadow-md shadow-primary/20'
                }`}>
                  {int.status === 'connected' ? 'დაკავშირ.' : 'დაკავშირება'}
                </button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">{int.desc}</p>
            <div className="flex flex-wrap gap-1.5">
              {int.features.map(f => (
                <span key={f} className="text-[10px] font-medium bg-muted px-2 py-1 rounded-lg text-muted-foreground">{f}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Sync log */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <RefreshCw size={14} className="text-primary" /> სინქრონიზაციის ჟურნალი
        </h4>
        <div className="space-y-2">
          {[
            { time: '15:42', sys: 'FINA', action: 'ტრანზაქციები სინქრ. (23 ჩანაწერი)', ok: true },
            { time: '15:30', sys: 'NBG', action: 'ვალუტის კურსი განახლდა — USD 2.72, EUR 2.98', ok: true },
            { time: '15:12', sys: 'ORIS', action: 'მარაგების ნაშთი სინქრ. (127 პოზ.)', ok: true },
            { time: '14:55', sys: 'RS.ge', action: 'ა/ფაქტურა #INV-2024-0891 გაიგზავნა', ok: true },
            { time: '14:20', sys: 'TBC Bank', action: 'ამონაწერი ჩაიტვირთა (8 ოპ.)', ok: true },
          ].map((log, i) => (
            <div key={i} className="flex items-center gap-3 text-xs">
              <span className="font-mono text-muted-foreground/60 w-10 shrink-0">{log.time}</span>
              <span className="font-bold text-primary w-16 shrink-0">{log.sys}</span>
              <span className="text-muted-foreground flex-1">{log.action}</span>
              <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── FIFO Tab ──────────────────────────────────────────────
interface FifoLot {
  id: string;
  productId: string;
  productName: string;
  date: string;
  qty: number;
  remaining: number;
  unitCost: number;
  supplier: string;
}

interface FifoSale {
  id: string;
  productName: string;
  date: string;
  qty: number;
  salePrice: number;
  cogs: number;
  profit: number;
  lotsConsumed: { lotDate: string; qty: number; unitCost: number }[];
}

const initialLots: FifoLot[] = [
  { id: 'L1', productId: 'iphone-15-pro', productName: 'iPhone 15 Pro', date: '2026-04-20', qty: 10, remaining: 3, unitCost: 2400, supplier: 'Apple Inc.' },
  { id: 'L2', productId: 'iphone-15-pro', productName: 'iPhone 15 Pro', date: '2026-05-01', qty: 8, remaining: 8, unitCost: 2500, supplier: 'Apple Inc.' },
  { id: 'L3', productId: 'iphone-15-pro', productName: 'iPhone 15 Pro', date: '2026-05-05', qty: 5, remaining: 5, unitCost: 2550, supplier: 'iStyle Georgia' },
  { id: 'L4', productId: 'samsung-s24-ultra', productName: 'Samsung Galaxy S24 Ultra', date: '2026-04-15', qty: 6, remaining: 2, unitCost: 2800, supplier: 'Samsung Georgia' },
  { id: 'L5', productId: 'samsung-s24-ultra', productName: 'Samsung Galaxy S24 Ultra', date: '2026-05-03', qty: 5, remaining: 5, unitCost: 2900, supplier: 'Samsung Georgia' },
  { id: 'L6', productId: 'sony-wh1000xm5', productName: 'Sony WH-1000XM5', date: '2026-04-25', qty: 20, remaining: 12, unitCost: 750, supplier: 'Sony Dist.' },
  { id: 'L7', productId: 'jbl-charge-5', productName: 'JBL Charge 5', date: '2026-04-28', qty: 15, remaining: 9, unitCost: 380, supplier: 'JBL Georgia' },
  { id: 'L8', productId: 'airpods-pro-2', productName: 'AirPods Pro 2', date: '2026-05-02', qty: 12, remaining: 7, unitCost: 650, supplier: 'Apple Inc.' },
];

const initialSales: FifoSale[] = [
  { id: 'S1', productName: 'iPhone 15 Pro', date: '2026-05-06', qty: 2, salePrice: 3299, cogs: 4800, profit: 1798, lotsConsumed: [{ lotDate: '2026-04-20', qty: 2, unitCost: 2400 }] },
  { id: 'S2', productName: 'iPhone 15 Pro', date: '2026-05-07', qty: 5, salePrice: 3199, cogs: 12400, profit: 3595, lotsConsumed: [{ lotDate: '2026-04-20', qty: 5, unitCost: 2400 }] },
  { id: 'S3', productName: 'Samsung Galaxy S24 Ultra', date: '2026-05-05', qty: 4, salePrice: 3799, cogs: 11200, profit: 3996, lotsConsumed: [{ lotDate: '2026-04-15', qty: 4, unitCost: 2800 }] },
  { id: 'S4', productName: 'Sony WH-1000XM5', date: '2026-05-06', qty: 8, salePrice: 1199, cogs: 6000, profit: 3592, lotsConsumed: [{ lotDate: '2026-04-25', qty: 8, unitCost: 750 }] },
  { id: 'S5', productName: 'AirPods Pro 2', date: '2026-05-07', qty: 5, salePrice: 999, cogs: 3250, profit: 1745, lotsConsumed: [{ lotDate: '2026-05-02', qty: 5, unitCost: 650 }] },
];

function FifoTab() {
  const [lots, setLots] = useState(initialLots);
  const [sales] = useState(initialSales);
  const [addLotModal, setAddLotModal] = useState(false);
  const [sellModal, setSellModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [lotForm, setLotForm] = useState({ productId: '', productName: '', qty: 0, unitCost: 0, supplier: '', date: '' });
  const [sellForm, setSellForm] = useState({ productId: '', qty: 1, salePrice: 0 });
  const [saleHistory, setSaleHistory] = useState(initialSales);
  const [showSaleDetail, setShowSaleDetail] = useState<string | null>(null);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAddLotModal(false); setSellModal(false); setShowSaleDetail(null); } };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, []);

  // Group lots by product
  const products = [...new Set(lots.map(l => l.productId))];
  const productLots = products.map(pid => ({
    productId: pid,
    productName: lots.find(l => l.productId === pid)!.productName,
    lots: lots.filter(l => l.productId === pid).sort((a, b) => a.date.localeCompare(b.date)),
    totalRemaining: lots.filter(l => l.productId === pid).reduce((s, l) => s + l.remaining, 0),
    avgCost: lots.filter(l => l.productId === pid && l.remaining > 0).reduce((s, l) => s + l.unitCost * l.remaining, 0) /
      (lots.filter(l => l.productId === pid).reduce((s, l) => s + l.remaining, 0) || 1),
    totalValue: lots.filter(l => l.productId === pid).reduce((s, l) => s + l.unitCost * l.remaining, 0),
  }));

  const totalInventoryValue = lots.reduce((s, l) => s + l.unitCost * l.remaining, 0);
  const totalCogs = saleHistory.reduce((s, sl) => s + sl.cogs, 0);
  const totalProfit = saleHistory.reduce((s, sl) => s + sl.profit, 0);
  const profitMargin = totalCogs + totalProfit > 0 ? Math.round((totalProfit / (totalCogs + totalProfit)) * 100) : 0;

  const genId = () => 'L' + Math.random().toString(36).slice(2, 6);

  const addLot = () => {
    if (!lotForm.productId || lotForm.qty <= 0) return;
    setLots(prev => [...prev, {
      id: genId(),
      productId: lotForm.productId,
      productName: lotForm.productName || lotForm.productId,
      date: lotForm.date || new Date().toISOString().split('T')[0],
      qty: lotForm.qty,
      remaining: lotForm.qty,
      unitCost: lotForm.unitCost,
      supplier: lotForm.supplier,
    }]);
    setAddLotModal(false);
  };

  // FIFO sell logic
  const executeSale = () => {
    if (!sellForm.productId || sellForm.qty <= 0) return;
    const prodLots = lots
      .filter(l => l.productId === sellForm.productId && l.remaining > 0)
      .sort((a, b) => a.date.localeCompare(b.date)); // FIFO: oldest first

    let remaining = sellForm.qty;
    let cogs = 0;
    const consumed: FifoSale['lotsConsumed'] = [];
    const updatedLots = [...lots];

    for (const lot of prodLots) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, lot.remaining);
      cogs += take * lot.unitCost;
      consumed.push({ lotDate: lot.date, qty: take, unitCost: lot.unitCost });
      // Update lot
      const idx = updatedLots.findIndex(l => l.id === lot.id);
      if (idx !== -1) updatedLots[idx] = { ...updatedLots[idx], remaining: updatedLots[idx].remaining - take };
      remaining -= take;
    }

    if (remaining > 0) {
      alert(`არ არის საკმარისი მარაგი! აკლია ${remaining} ერთეული.`);
      return;
    }

    const totalRevenue = sellForm.qty * sellForm.salePrice;
    const profit = totalRevenue - cogs;

    const newSale: FifoSale = {
      id: 'S' + Math.random().toString(36).slice(2, 6),
      productName: lots.find(l => l.productId === sellForm.productId)?.productName || sellForm.productId,
      date: new Date().toISOString().split('T')[0],
      qty: sellForm.qty,
      salePrice: sellForm.salePrice,
      cogs,
      profit,
      lotsConsumed: consumed,
    };

    setLots(updatedLots);
    setSaleHistory(prev => [newSale, ...prev]);
    setSellModal(false);
  };

  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';

  return (
    <div className="space-y-6">
      {/* FIFO explanation */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <Layers size={20} className="text-primary shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display font-bold text-sm mb-1">FIFO — First In, First Out</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              ჯერ ძველი შესყიდვის ლოტები გაიყიდება. მაგ: თუ გუშინ 10₾-ად იყიდეთ და დღეს 11₾-ად, პირველ რიგში 10₾-იანი ლოტი გაიყიდება.
              ეს საშუალებას გაძლევთ ზუსტად დათვალოთ COGS (გაყიდული საქონლის ღირებულება) და მოგება.
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'მარაგის ღირებულება', value: `${totalInventoryValue.toLocaleString()} ₾`, color: 'text-primary bg-primary/10', icon: Package },
          { label: 'COGS (თვიური)', value: `${totalCogs.toLocaleString()} ₾`, color: 'text-rose-500 bg-rose-500/10', icon: TrendingDown },
          { label: 'მოგება (FIFO)', value: `${totalProfit.toLocaleString()} ₾`, color: 'text-emerald-500 bg-emerald-500/10', icon: TrendingUp },
          { label: 'მოგების მარჟა', value: `${profitMargin}%`, color: 'text-violet-500 bg-violet-500/10', icon: PieChart },
        ].map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="bg-card border border-border rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${k.color}`}>
              <k.icon size={18} />
            </div>
            <p className="font-display font-black text-xl">{k.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{k.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={() => { setLotForm({ productId: products[0] || '', productName: '', qty: 0, unitCost: 0, supplier: '', date: new Date().toISOString().split('T')[0] }); setAddLotModal(true); }}
          className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90">
          <Plus size={16} /> ლოტის დამატება (შესყიდვა)
        </button>
        <button onClick={() => { setSellForm({ productId: products[0] || '', qty: 1, salePrice: 0 }); setSellModal(true); }}
          className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90">
          <ShoppingCart size={16} /> FIFO გაყიდვა
        </button>
      </div>

      {/* Inventory by product with FIFO lots */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-base">მარაგის ლოტები (FIFO რიგით)</h3>
        {productLots.map((p, pi) => (
          <motion.div key={p.productId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pi * 0.05 }}
            className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-muted/20">
              <div>
                <h4 className="font-display font-bold text-sm">{p.productName}</h4>
                <p className="text-xs text-muted-foreground">ნაშთი: {p.totalRemaining} ცალი • საშუალო ღირებულება: {Math.round(p.avgCost).toLocaleString()} ₾ • ჯამური: {p.totalValue.toLocaleString()} ₾</p>
              </div>
              <span className="font-mono font-bold text-primary">{p.totalValue.toLocaleString()} ₾</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/10">
                    <th className="text-left px-5 py-2 text-[11px] font-bold text-muted-foreground uppercase">რიგი</th>
                    <th className="text-left px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">თარიღი</th>
                    <th className="text-left px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">მომწოდებელი</th>
                    <th className="text-right px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">შეძენილი</th>
                    <th className="text-right px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">ნაშთი</th>
                    <th className="text-right px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">ერთ. ფასი</th>
                    <th className="text-right px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">ღირებულება</th>
                    <th className="text-center px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase">სტატუსი</th>
                  </tr>
                </thead>
                <tbody>
                  {p.lots.map((lot, li) => (
                    <tr key={lot.id} className={`border-b border-border/40 last:border-0 ${lot.remaining === 0 ? 'opacity-40' : ''} ${li === 0 && lot.remaining > 0 ? 'bg-emerald-500/5' : ''}`}>
                      <td className="px-5 py-2.5">
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${li === 0 && lot.remaining > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                          {li === 0 && lot.remaining > 0 ? '→ NEXT' : `#${li + 1}`}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs">{lot.date}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{lot.supplier}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{lot.qty}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold">{lot.remaining}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{lot.unitCost.toLocaleString()} ₾</td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold">{(lot.unitCost * lot.remaining).toLocaleString()} ₾</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          lot.remaining === 0 ? 'bg-muted text-muted-foreground' :
                          lot.remaining <= 3 ? 'bg-amber-500/10 text-amber-500' :
                          'bg-emerald-500/10 text-emerald-500'
                        }`}>
                          {lot.remaining === 0 ? 'გაყიდული' : lot.remaining <= 3 ? 'მცირე' : 'აქტიური'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ))}
      </div>

      {/* FIFO Sales History */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border bg-muted/20">
          <h3 className="font-display font-bold text-sm">FIFO გაყიდვების ისტორია</h3>
          <p className="text-xs text-muted-foreground">თითოეული გაყიდვის COGS და მოგება FIFO მეთოდით</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/10">
                <th className="text-left px-5 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">პროდუქტი</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">თარიღი</th>
                <th className="text-right px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">რაოდ.</th>
                <th className="text-right px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">გას. ფასი</th>
                <th className="text-right px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">COGS</th>
                <th className="text-right px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">მოგება</th>
                <th className="text-right px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">მარჟა</th>
                <th className="text-center px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase">ლოტები</th>
              </tr>
            </thead>
            <tbody>
              {saleHistory.map((s, i) => {
                const revenue = s.qty * s.salePrice;
                const margin = revenue > 0 ? Math.round((s.profit / revenue) * 100) : 0;
                return (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/40 last:border-0 hover:bg-muted/30 cursor-pointer"
                    onClick={() => setShowSaleDetail(showSaleDetail === s.id ? null : s.id)}>
                    <td className="px-5 py-3 font-semibold">{s.productName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.date}</td>
                    <td className="px-4 py-3 text-right font-mono">{s.qty}</td>
                    <td className="px-4 py-3 text-right font-mono">{s.salePrice.toLocaleString()} ₾</td>
                    <td className="px-4 py-3 text-right font-mono text-rose-500">{s.cogs.toLocaleString()} ₾</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-500">+{s.profit.toLocaleString()} ₾</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${margin >= 20 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        {margin}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-[10px] bg-muted px-2 py-1 rounded font-mono">{s.lotsConsumed.length} ლოტი</span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-muted/20 border-t-2 border-border">
                <td colSpan={4} className="px-5 py-3 font-bold text-sm">სულ</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-rose-500">{totalCogs.toLocaleString()} ₾</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-emerald-500">+{totalProfit.toLocaleString()} ₾</td>
                <td className="px-4 py-3 text-right"><span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">{profitMargin}%</span></td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Add Lot Modal */}
      <AnimatePresence>
        {addLotModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setAddLotModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg flex items-center gap-2"><Plus size={18} className="text-primary" /> ახალი ლოტი (შესყიდვა)</h2>
                <button onClick={() => setAddLotModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className={labelCls}>პროდუქტი</label>
                  <select value={lotForm.productId} onChange={e => {
                    const name = lots.find(l => l.productId === e.target.value)?.productName || e.target.value;
                    setLotForm(f => ({ ...f, productId: e.target.value, productName: name }));
                  }} className={inputCls}>
                    {products.map(pid => <option key={pid} value={pid}>{lots.find(l => l.productId === pid)?.productName}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>რაოდენობა</label><input type="number" min={1} value={lotForm.qty || ''} onChange={e => setLotForm(f => ({ ...f, qty: Number(e.target.value) }))} className={inputCls} /></div>
                  <div><label className={labelCls}>შესყიდვის ფასი (ერთ.)</label><input type="number" value={lotForm.unitCost || ''} onChange={e => setLotForm(f => ({ ...f, unitCost: Number(e.target.value) }))} className={inputCls} placeholder="₾" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>მომწოდებელი</label><input value={lotForm.supplier} onChange={e => setLotForm(f => ({ ...f, supplier: e.target.value }))} className={inputCls} /></div>
                  <div><label className={labelCls}>თარიღი</label><input type="date" value={lotForm.date} onChange={e => setLotForm(f => ({ ...f, date: e.target.value }))} className={inputCls} /></div>
                </div>
                {lotForm.qty > 0 && lotForm.unitCost > 0 && (
                  <div className="bg-muted/50 rounded-xl p-3 text-sm">
                    <span className="text-muted-foreground">ჯამური ღირებულება: </span>
                    <span className="font-mono font-bold">{(lotForm.qty * lotForm.unitCost).toLocaleString()} ₾</span>
                  </div>
                )}
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setAddLotModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={addLot} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> დამატება</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FIFO Sell Modal */}
      <AnimatePresence>
        {sellModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setSellModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg flex items-center gap-2"><ShoppingCart size={18} className="text-emerald-500" /> FIFO გაყიდვა</h2>
                <button onClick={() => setSellModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className={labelCls}>პროდუქტი</label>
                  <select value={sellForm.productId} onChange={e => setSellForm(f => ({ ...f, productId: e.target.value }))} className={inputCls}>
                    {products.map(pid => {
                      const rem = lots.filter(l => l.productId === pid).reduce((s, l) => s + l.remaining, 0);
                      return <option key={pid} value={pid}>{lots.find(l => l.productId === pid)?.productName} (ნაშთი: {rem})</option>;
                    })}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>რაოდენობა</label><input type="number" min={1} value={sellForm.qty} onChange={e => setSellForm(f => ({ ...f, qty: Number(e.target.value) }))} className={inputCls} /></div>
                  <div><label className={labelCls}>გასაყიდი ფასი (ერთ.)</label><input type="number" value={sellForm.salePrice || ''} onChange={e => setSellForm(f => ({ ...f, salePrice: Number(e.target.value) }))} className={inputCls} placeholder="₾" /></div>
                </div>

                {/* FIFO preview */}
                {sellForm.productId && sellForm.qty > 0 && (
                  <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">FIFO რიგი — ეს ლოტები გაიყიდება:</p>
                    {(() => {
                      const prodL = lots.filter(l => l.productId === sellForm.productId && l.remaining > 0).sort((a, b) => a.date.localeCompare(b.date));
                      let rem = sellForm.qty;
                      let cogs = 0;
                      const preview: { date: string; qty: number; cost: number }[] = [];
                      for (const l of prodL) {
                        if (rem <= 0) break;
                        const take = Math.min(rem, l.remaining);
                        cogs += take * l.unitCost;
                        preview.push({ date: l.date, qty: take, cost: l.unitCost });
                        rem -= take;
                      }
                      const revenue = sellForm.qty * sellForm.salePrice;
                      const profit = revenue - cogs;
                      return (
                        <>
                          {preview.map((p, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                              <ArrowRight size={10} className="text-primary shrink-0" />
                              <span className="font-mono">{p.date}</span>
                              <span>×{p.qty}</span>
                              <span className="font-mono text-muted-foreground">@ {p.cost.toLocaleString()} ₾</span>
                              <span className="font-mono font-bold ml-auto">{(p.qty * p.cost).toLocaleString()} ₾</span>
                            </div>
                          ))}
                          {rem > 0 && (
                            <div className="flex items-center gap-2 text-xs text-destructive">
                              <AlertTriangle size={10} /> აკლია {rem} ერთეული!
                            </div>
                          )}
                          <div className="border-t border-border pt-2 mt-2 space-y-1">
                            <div className="flex justify-between text-xs"><span className="text-muted-foreground">COGS:</span><span className="font-mono font-bold text-rose-500">{cogs.toLocaleString()} ₾</span></div>
                            {sellForm.salePrice > 0 && (
                              <>
                                <div className="flex justify-between text-xs"><span className="text-muted-foreground">შემოსავალი:</span><span className="font-mono font-bold">{revenue.toLocaleString()} ₾</span></div>
                                <div className="flex justify-between text-xs"><span className="text-muted-foreground">მოგება:</span><span className={`font-mono font-bold ${profit >= 0 ? 'text-emerald-500' : 'text-destructive'}`}>{profit >= 0 ? '+' : ''}{profit.toLocaleString()} ₾</span></div>
                              </>
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setSellModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={executeSale} className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><ShoppingCart size={16} /> გაყიდვა (FIFO)</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────
export default function Accounting() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <AdminLayout title="ბუღალტერია" subtitle="ფინანსური მიმოხილვა · ივნისი 2025">
      {/* Tab Bar */}
      <div className="flex items-center gap-1 mb-6 bg-muted/40 p-1 rounded-2xl w-full overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeTab === tab.id ? 'text-white' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="accounting-tab"
                className="absolute inset-0 gradient-bg rounded-xl shadow-lg shadow-primary/20 pointer-events-none"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <tab.icon size={15} className="relative z-10 shrink-0" />
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' ? <OverviewTab /> :
       activeTab === 'fifo' ? <FifoTab /> :
       activeTab === 'transactions' ? <TransactionsTab /> :
       activeTab === 'payroll' ? <PayrollTab /> :
       activeTab === 'reports' ? <ReportsTab /> :
       activeTab === 'integrations' ? <IntegrationsTab /> : null}
    </AdminLayout>
  );
}
