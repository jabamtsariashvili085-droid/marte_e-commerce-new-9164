import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { signOut } from '../lib/auth-client';
import {
  LayoutDashboard, Package, ShoppingBag, BarChart3,
  Monitor, Settings, ChevronLeft, ChevronRight,
  Bell, User, LogOut, Menu, X, Home, Calculator,
  FileText, Star, Download, Activity, Users, Globe,
  UserCheck, BellRing, Percent, Truck, Store
} from 'lucide-react';

const navItems = [
  { path: '/admin', icon: LayoutDashboard, labelKey: 'admin.overview', exact: true },
  { path: '/admin/inventory', icon: Package, labelKey: 'admin.inventory' },
  { path: '/admin/orders', icon: ShoppingBag, labelKey: 'admin.orders' },
  { path: '/admin/customers', icon: UserCheck, labelKey: 'admin.customers' },
  { path: '/admin/delivery', icon: Truck, labelKey: 'admin.delivery' },
  { path: '/admin/promotions', icon: Percent, labelKey: 'admin.promotions' },
  { path: '/admin/notifications', icon: BellRing, labelKey: 'admin.notifications' },
  { path: '/admin/analytics', icon: BarChart3, labelKey: 'admin.analytics' },
  { path: '/admin/accounting', icon: Calculator, labelKey: 'admin.accounting' },
  { path: '/admin/content', icon: Globe, labelKey: 'admin.content' },
  { path: '/admin/reviews', icon: Star, labelKey: 'admin.reviews' },
  { path: '/admin/import-export', icon: Download, labelKey: 'admin.importExport' },
  { path: '/admin/users', icon: Users, labelKey: 'admin.users' },
  { path: '/admin/marketplace', icon: Store, labelKey: 'admin.marketplace' },
  { path: '/admin/activity-log', icon: Activity, labelKey: 'admin.activityLog' },
  { path: '/pos', icon: Monitor, labelKey: 'admin.pos' },
  { path: '/admin/settings', icon: Settings, labelKey: 'admin.settings' },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const Sidebar = () => (
    <div className={`flex flex-col h-full`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-sidebar-border ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center shrink-0">
          <span className="text-white font-display font-black text-sm">M</span>
        </div>
        {!collapsed && (
          <div>
            <span className="font-display font-black text-base">MARTE</span>
            <p className="text-xs text-sidebar-foreground/50 font-mono">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = item.exact ? location === item.path : location.startsWith(item.path);
          return (
            <Link key={item.path} href={item.path}>
              <motion.div
                whileHover={{ x: 2 }}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer group ${
                  isActive
                    ? 'gradient-bg text-white shadow-lg shadow-primary/20'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <item.icon size={18} className="shrink-0" />
                {!collapsed && <span className="text-sm font-medium">{t(item.labelKey)}</span>}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <Link href="/">
          <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all cursor-pointer ${collapsed ? 'justify-center' : ''}`}>
            <Home size={18} />
            {!collapsed && <span className="text-sm font-medium">მაღაზია</span>}
          </div>
        </Link>
        <button
          onClick={() => signOut().then(() => { window.location.href = '/sign-in'; })}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-all cursor-pointer ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm font-medium">გასვლა</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="hidden md:flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden"
      >
        <Sidebar />
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              className="fixed left-0 top-0 bottom-0 w-60 bg-sidebar border-r border-sidebar-border z-50 md:hidden"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-border bg-background shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button
              className="hidden md:flex p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">{title}</h1>
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 gradient-bg rounded-full" />
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
              <div className="w-7 h-7 gradient-bg rounded-full flex items-center justify-center">
                <User size={14} className="text-white" />
              </div>
              <span className="hidden sm:block text-sm font-medium">Admin</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
