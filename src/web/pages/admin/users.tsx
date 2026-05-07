import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Shield, Plus, Edit3, Trash2, X, Save, Search,
  CheckCircle2, XCircle, Lock, Eye, EyeOff, Crown,
  UserPlus, Settings, ShoppingBag, Package, BarChart3,
  Calculator, Star, Download, Activity, Globe, Monitor
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface Permission {
  id: string;
  label: string;
  icon: typeof Package;
}

interface Role {
  id: string;
  name: string;
  nameKa: string;
  color: string;
  permissions: string[];
  userCount: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'suspended';
  lastLogin: string;
  createdAt: string;
  avatar?: string;
}

/* ── Permissions ── */
const allPermissions: Permission[] = [
  { id: 'dashboard', label: 'მიმოხილვა', icon: BarChart3 },
  { id: 'inventory', label: 'ინვენტარი', icon: Package },
  { id: 'orders', label: 'შეკვეთები', icon: ShoppingBag },
  { id: 'analytics', label: 'ანალიტიკა', icon: BarChart3 },
  { id: 'accounting', label: 'ბუღალტერია', icon: Calculator },
  { id: 'content', label: 'კონტენტი', icon: Globe },
  { id: 'reviews', label: 'შეფასებები', icon: Star },
  { id: 'import_export', label: 'იმპორტი/ექსპორტი', icon: Download },
  { id: 'users', label: 'მომხმარებლები', icon: Users },
  { id: 'activity_log', label: 'აქტივობის ლოგი', icon: Activity },
  { id: 'pos', label: 'POS', icon: Monitor },
  { id: 'settings', label: 'პარამეტრები', icon: Settings },
];

/* ── Mock Data ── */
const initialRoles: Role[] = [
  { id: 'admin', name: 'Administrator', nameKa: 'ადმინისტრატორი', color: 'primary', permissions: allPermissions.map(p => p.id), userCount: 1 },
  { id: 'manager', name: 'Manager', nameKa: 'მენეჯერი', color: 'violet', permissions: ['dashboard', 'inventory', 'orders', 'analytics', 'reviews', 'content'], userCount: 1 },
  { id: 'cashier', name: 'Cashier', nameKa: 'კასსირი', color: 'amber', permissions: ['dashboard', 'pos', 'orders'], userCount: 1 },
  { id: 'warehouse', name: 'Warehouse', nameKa: 'საწყობი', color: 'emerald', permissions: ['dashboard', 'inventory', 'import_export'], userCount: 1 },
];

const initialUsers: AdminUser[] = [
  { id: '1', name: 'ადმინი', email: 'admin@marte.ge', role: 'admin', status: 'active', lastLogin: '2026-05-07 15:42', createdAt: '2026-01-01' },
  { id: '2', name: 'ნინო ბერიძე', email: 'nino@marte.ge', role: 'manager', status: 'active', lastLogin: '2026-05-07 14:55', createdAt: '2026-02-15' },
  { id: '3', name: 'მარიამ ჩიქოვანი', email: 'mariam@marte.ge', role: 'cashier', status: 'active', lastLogin: '2026-05-07 13:45', createdAt: '2026-03-01' },
  { id: '4', name: 'დავით ლომიძე', email: 'davit@marte.ge', role: 'warehouse', status: 'active', lastLogin: '2026-05-06 17:20', createdAt: '2026-03-15' },
  { id: '5', name: 'ანა ხაჩიძე', email: 'ana@marte.ge', role: 'manager', status: 'suspended', lastLogin: '2026-04-20 10:00', createdAt: '2026-04-01' },
];

type TabKey = 'users' | 'roles';
const genId = () => Math.random().toString(36).slice(2, 10);

export default function UsersRoles() {
  const [tab, setTab] = useState<TabKey>('users');
  const [roles, setRoles] = useState(initialRoles);
  const [users, setUsers] = useState(initialUsers);

  /* User state */
  const [userModal, setUserModal] = useState(false);
  const [userForm, setUserForm] = useState<AdminUser>({ id: '', name: '', email: '', role: 'manager', status: 'active', lastLogin: '', createdAt: '' });
  const [userEditing, setUserEditing] = useState(false);
  const [userQuery, setUserQuery] = useState('');

  /* Role state */
  const [roleModal, setRoleModal] = useState(false);
  const [roleForm, setRoleForm] = useState<Role>({ id: '', name: '', nameKa: '', color: 'primary', permissions: [], userCount: 0 });
  const [roleEditing, setRoleEditing] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setUserModal(false); setRoleModal(false); } };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, []);

  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';
  const tabBtnCls = (a: boolean) => `px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${a ? 'gradient-bg text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'}`;

  const colorMap: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    violet: 'bg-violet-500/10 text-violet-500',
    amber: 'bg-amber-500/10 text-amber-500',
    emerald: 'bg-emerald-500/10 text-emerald-500',
    rose: 'bg-rose-500/10 text-rose-500',
  };

  /* User handlers */
  const openAddUser = () => { setUserForm({ id: genId(), name: '', email: '', role: 'manager', status: 'active', lastLogin: '', createdAt: new Date().toISOString().split('T')[0] }); setUserEditing(false); setUserModal(true); };
  const openEditUser = (u: AdminUser) => { setUserForm({ ...u }); setUserEditing(true); setUserModal(true); };
  const saveUser = () => {
    if (!userForm.name || !userForm.email) return;
    if (userEditing) setUsers(prev => prev.map(u => u.id === userForm.id ? { ...userForm } : u));
    else setUsers(prev => [...prev, { ...userForm }]);
    setUserModal(false);
  };
  const deleteUser = (id: string) => setUsers(prev => prev.filter(u => u.id !== id));
  const toggleUserStatus = (id: string) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u));

  /* Role handlers */
  const openAddRole = () => { setRoleForm({ id: '', name: '', nameKa: '', color: 'primary', permissions: [], userCount: 0 }); setRoleEditing(false); setRoleModal(true); };
  const openEditRole = (r: Role) => { setRoleForm({ ...r }); setRoleEditing(true); setRoleModal(true); };
  const saveRole = () => {
    if (!roleForm.nameKa) return;
    const id = roleForm.id || roleForm.name.toLowerCase().replace(/\s+/g, '-');
    const updated = { ...roleForm, id };
    if (roleEditing) setRoles(prev => prev.map(r => r.id === roleForm.id ? updated : r));
    else setRoles(prev => [...prev, updated]);
    setRoleModal(false);
  };
  const deleteRole = (id: string) => { if (id === 'admin') return; setRoles(prev => prev.filter(r => r.id !== id)); };
  const togglePermission = (permId: string) => {
    setRoleForm(f => ({
      ...f,
      permissions: f.permissions.includes(permId) ? f.permissions.filter(p => p !== permId) : [...f.permissions, permId],
    }));
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(userQuery.toLowerCase())
  );

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
  );

  return (
    <AdminLayout title="მომხმარებლები & როლები" subtitle={`${users.length} მომხმარებელი • ${roles.length} როლი`}>
      <div className="flex gap-2 mb-6">
        {([
          { key: 'users' as TabKey, label: 'მომხმარებლები', icon: Users },
          { key: 'roles' as TabKey, label: 'როლები & უფლებები', icon: Shield },
        ]).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={tabBtnCls(tab === t.key)}>
            <t.icon size={14} className="inline mr-1.5 -mt-0.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ═══ USERS TAB ═══ */}
      {tab === 'users' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={userQuery} onChange={e => setUserQuery(e.target.value)} placeholder="ძებნა: სახელი, ელ-ფოსტა..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
            </div>
            <button onClick={openAddUser} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
              <UserPlus size={16} /> ახალი მომხმარებელი
            </button>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-border bg-muted/30">
                  <tr>
                    {['მომხმარებელი', 'ელ-ფოსტა', 'როლი', 'სტატუსი', 'ბოლო შესვლა', ''].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, i) => {
                    const role = roles.find(r => r.id === u.role);
                    return (
                      <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                        className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 gradient-bg rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <span className="text-sm font-semibold flex items-center gap-1.5">
                                {u.name}
                                {u.role === 'admin' && <Crown size={12} className="text-amber-400" />}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm text-muted-foreground">{u.email}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colorMap[role?.color || 'primary']}`}>
                            {role?.nameKa || u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                            u.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                          }`}>
                            {u.status === 'active' ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                            {u.status === 'active' ? 'აქტიური' : 'დაბლოკილი'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs font-mono text-muted-foreground">{u.lastLogin || '—'}</td>
                        <td className="px-5 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openEditUser(u)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Edit3 size={14} /></button>
                            <button onClick={() => toggleUserStatus(u.id)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground" title={u.status === 'active' ? 'დაბლოკვა' : 'განბლოკვა'}>
                              {u.status === 'active' ? <Lock size={14} /> : <CheckCircle2 size={14} className="text-emerald-500" />}
                            </button>
                            {u.role !== 'admin' && (
                              <button onClick={() => deleteUser(u.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ═══ ROLES TAB ═══ */}
      {tab === 'roles' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-muted-foreground">{roles.length} როლი კონფიგურირებული</p>
            <button onClick={openAddRole} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90">
              <Plus size={16} /> ახალი როლი
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {roles.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[r.color]}`}>
                      <Shield size={18} />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base flex items-center gap-2">
                        {r.nameKa}
                        {r.id === 'admin' && <Crown size={14} className="text-amber-400" />}
                      </h3>
                      <p className="text-xs text-muted-foreground">{r.name} • {users.filter(u => u.role === r.id).length} მომხმარებელი</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEditRole(r)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground"><Edit3 size={13} /></button>
                    {r.id !== 'admin' && (
                      <button onClick={() => deleteRole(r.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={13} /></button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {allPermissions.map(p => {
                    const has = r.permissions.includes(p.id);
                    return (
                      <span key={p.id} className={`text-[10px] font-semibold px-2 py-1 rounded-lg flex items-center gap-1 ${
                        has ? 'bg-emerald-500/10 text-emerald-600' : 'bg-muted text-muted-foreground/40'
                      }`}>
                        {has ? <CheckCircle2 size={9} /> : <XCircle size={9} />}
                        {p.label}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ═══ USER MODAL ═══ */}
      <AnimatePresence>
        {userModal && (
          <>
            <Overlay onClose={() => setUserModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg">{userEditing ? 'მომხმარებლის რედაქტირება' : 'ახალი მომხმარებელი'}</h2>
                <button onClick={() => setUserModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div><label className={labelCls}>სახელი</label><input value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="სახელი გვარი" /></div>
                <div><label className={labelCls}>ელ-ფოსტა</label><input type="email" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))} className={inputCls} placeholder="user@marte.ge" /></div>
                <div>
                  <label className={labelCls}>როლი</label>
                  <select value={userForm.role} onChange={e => setUserForm(f => ({ ...f, role: e.target.value }))} className={inputCls}>
                    {roles.map(r => <option key={r.id} value={r.id}>{r.nameKa}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>სტატუსი</label>
                  <select value={userForm.status} onChange={e => setUserForm(f => ({ ...f, status: e.target.value as 'active' | 'suspended' }))} className={inputCls}>
                    <option value="active">აქტიური</option>
                    <option value="suspended">დაბლოკილი</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setUserModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={saveUser} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ ROLE MODAL ═══ */}
      <AnimatePresence>
        {roleModal && (
          <>
            <Overlay onClose={() => setRoleModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[10%] bottom-[10%] max-w-lg mx-auto bg-card border border-border rounded-2xl z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="font-display font-bold text-lg">{roleEditing ? 'როლის რედაქტირება' : 'ახალი როლი'}</h2>
                <button onClick={() => setRoleModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>სახელი (KA)</label><input value={roleForm.nameKa} onChange={e => setRoleForm(f => ({ ...f, nameKa: e.target.value }))} className={inputCls} placeholder="მენეჯერი" /></div>
                  <div><label className={labelCls}>სახელი (EN)</label><input value={roleForm.name} onChange={e => setRoleForm(f => ({ ...f, name: e.target.value }))} className={inputCls} placeholder="Manager" /></div>
                </div>
                <div>
                  <label className={labelCls}>ფერი</label>
                  <div className="flex gap-2">
                    {(['primary', 'violet', 'amber', 'emerald', 'rose'] as const).map(c => (
                      <button key={c} onClick={() => setRoleForm(f => ({ ...f, color: c }))}
                        className={`w-8 h-8 rounded-xl ${colorMap[c]} flex items-center justify-center transition-all ${
                          roleForm.color === c ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                        }`}>
                        {roleForm.color === c && <CheckCircle2 size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={labelCls}>უფლებები</label>
                  <div className="grid grid-cols-2 gap-2">
                    {allPermissions.map(p => {
                      const has = roleForm.permissions.includes(p.id);
                      return (
                        <button key={p.id} onClick={() => togglePermission(p.id)}
                          className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${
                            has ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-border hover:bg-muted'
                          }`}>
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${has ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                            {has ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{p.label}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border shrink-0">
                <button onClick={() => setRoleModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={saveRole} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
