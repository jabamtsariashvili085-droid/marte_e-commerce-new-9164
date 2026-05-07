import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, FileText, Image, Tag, Search, Plus, Edit3, Trash2, X, Save,
  Eye, EyeOff, Calendar, ChevronRight, Link as LinkIcon, Megaphone,
  CheckCircle2, Clock, ArrowUpRight
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface MetaTag { page: string; title: string; description: string; ogImage: string; keywords: string; }
interface BlogPost { id: string; title: string; slug: string; excerpt: string; content: string; image: string; author: string; date: string; published: boolean; category: string; }
interface Banner { id: string; title: string; subtitle: string; image: string; link: string; position: 'hero' | 'promo' | 'sidebar'; active: boolean; startDate: string; endDate: string; }

type TabKey = 'seo' | 'blog' | 'banners';

/* ── Mock Data ── */
const initialMeta: MetaTag[] = [
  { page: 'მთავარი', title: 'MARTE — პრემიუმ ელექტრონიკა', description: 'iPhone, Samsung, Sony — პრემიუმ ელექტრონიკა საუკეთესო ფასად', ogImage: '/og-home.jpg', keywords: 'ელექტრონიკა, ტელეფონი, ლეპტოპი' },
  { page: 'პროდუქტები', title: 'პროდუქტები — MARTE', description: 'აღმოაჩინეთ ჩვენი ფართო ასორტიმენტი', ogImage: '/og-products.jpg', keywords: 'პროდუქტები, კატალოგი' },
  { page: 'კონტაქტი', title: 'კონტაქტი — MARTE', description: 'დაგვიკავშირდით', ogImage: '/og-contact.jpg', keywords: 'კონტაქტი, მისამართი' },
];

const initialPosts: BlogPost[] = [
  { id: '1', title: 'iPhone 16 Pro — რა ახალი არის?', slug: 'iphone-16-pro-review', excerpt: 'Apple-ის ახალი ფლაგმანი ბევრ სიახლეს გვთავაზობს...', content: 'სრული სტატია...', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80', author: 'ადმინი', date: '2026-05-01', published: true, category: 'მიმოხილვა' },
  { id: '2', title: 'Samsung Galaxy S25 vs iPhone 16', slug: 'samsung-vs-iphone-2026', excerpt: 'ორი გიგანტის შედარება — ვინ გაიმარჯვებს 2026-ში?', content: 'დეტალური შედარება...', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80', author: 'ადმინი', date: '2026-04-28', published: true, category: 'შედარება' },
  { id: '3', title: 'საუკეთესო ყურსასმენები 2026', slug: 'best-headphones-2026', excerpt: 'TOP 10 ყურსასმენი — ხმის ხარისხი, ნოიზ-კენსელინგი...', content: 'რეიტინგი...', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&q=80', author: 'ადმინი', date: '2026-04-20', published: false, category: 'რეიტინგი' },
];

const initialBanners: Banner[] = [
  { id: '1', title: 'ზაფხულის ფასდაკლება', subtitle: '40%-მდე ფასდაკლება ყველაფერზე', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&q=80', link: '/products?sale=true', position: 'hero', active: true, startDate: '2026-05-01', endDate: '2026-06-30' },
  { id: '2', title: 'ახალი AirPods Pro 3', subtitle: 'შეუკვეთე ახლავე', image: 'https://images.unsplash.com/photo-1588423771073-b8903fbd3236?w=600&q=80', link: '/product/airpods-pro-3', position: 'promo', active: true, startDate: '2026-05-01', endDate: '2026-07-31' },
  { id: '3', title: 'უფასო მიწოდება', subtitle: '100₾-ზე მეტ შეკვეთაზე', image: '', link: '/products', position: 'sidebar', active: false, startDate: '2026-04-01', endDate: '2026-05-31' },
];

const genId = () => Math.random().toString(36).slice(2, 10);

export default function Content() {
  const [tab, setTab] = useState<TabKey>('seo');
  const [meta, setMeta] = useState(initialMeta);
  const [posts, setPosts] = useState(initialPosts);
  const [banners, setBanners] = useState(initialBanners);

  /* SEO state */
  const [editingMeta, setEditingMeta] = useState<number | null>(null);
  const [metaForm, setMetaForm] = useState<MetaTag>({ page: '', title: '', description: '', ogImage: '', keywords: '' });

  /* Blog state */
  const [postModal, setPostModal] = useState(false);
  const [postForm, setPostForm] = useState<BlogPost>({ id: '', title: '', slug: '', excerpt: '', content: '', image: '', author: 'ადმინი', date: '', published: false, category: '' });
  const [postEditing, setPostEditing] = useState(false);
  const [blogQuery, setBlogQuery] = useState('');

  /* Banner state */
  const [bannerModal, setBannerModal] = useState(false);
  const [bannerForm, setBannerForm] = useState<Banner>({ id: '', title: '', subtitle: '', image: '', link: '', position: 'hero', active: true, startDate: '', endDate: '' });
  const [bannerEditing, setBannerEditing] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPostModal(false); setBannerModal(false); } };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, []);

  const inputCls = 'w-full px-4 py-2.5 rounded-xl bg-muted border border-border focus:border-primary focus:outline-none text-sm';
  const labelCls = 'block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider';
  const tabBtnCls = (a: boolean) => `px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${a ? 'gradient-bg text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'}`;

  /* SEO handlers */
  const startEditMeta = (i: number) => { setEditingMeta(i); setMetaForm({ ...meta[i] }); };
  const saveMeta = () => {
    if (editingMeta === null) return;
    setMeta(prev => prev.map((m, i) => i === editingMeta ? { ...metaForm } : m));
    setEditingMeta(null);
  };

  /* Blog handlers */
  const openAddPost = () => { setPostForm({ id: genId(), title: '', slug: '', excerpt: '', content: '', image: '', author: 'ადმინი', date: new Date().toISOString().split('T')[0], published: false, category: '' }); setPostEditing(false); setPostModal(true); };
  const openEditPost = (p: BlogPost) => { setPostForm({ ...p }); setPostEditing(true); setPostModal(true); };
  const savePost = () => {
    if (!postForm.title) return;
    const slug = postForm.slug || postForm.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const updated = { ...postForm, slug };
    if (postEditing) setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
    else setPosts(prev => [updated, ...prev]);
    setPostModal(false);
  };
  const deletePost = (id: string) => setPosts(prev => prev.filter(p => p.id !== id));
  const togglePublish = (id: string) => setPosts(prev => prev.map(p => p.id === id ? { ...p, published: !p.published } : p));

  /* Banner handlers */
  const openAddBanner = () => { setBannerForm({ id: genId(), title: '', subtitle: '', image: '', link: '', position: 'hero', active: true, startDate: new Date().toISOString().split('T')[0], endDate: '' }); setBannerEditing(false); setBannerModal(true); };
  const openEditBanner = (b: Banner) => { setBannerForm({ ...b }); setBannerEditing(true); setBannerModal(true); };
  const saveBanner = () => {
    if (!bannerForm.title) return;
    if (bannerEditing) setBanners(prev => prev.map(b => b.id === bannerForm.id ? { ...bannerForm } : b));
    else setBanners(prev => [{ ...bannerForm }, ...prev]);
    setBannerModal(false);
  };
  const deleteBanner = (id: string) => setBanners(prev => prev.filter(b => b.id !== id));
  const toggleBanner = (id: string) => setBanners(prev => prev.map(b => b.id === id ? { ...b, active: !b.active } : b));

  const Overlay = ({ onClose }: { onClose: () => void }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
  );

  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(blogQuery.toLowerCase()));

  const positionLabels: Record<string, string> = { hero: 'მთავარი ბანერი', promo: 'პრომო', sidebar: 'გვერდითი' };

  return (
    <AdminLayout title="კონტენტი & SEO" subtitle="მეტა ტეგები • ბლოგი • ბანერები">
      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          { key: 'seo' as TabKey, label: 'SEO & მეტა', icon: Globe },
          { key: 'blog' as TabKey, label: 'ბლოგი / სიახლეები', icon: FileText },
          { key: 'banners' as TabKey, label: 'ბანერები', icon: Megaphone },
        ]).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={tabBtnCls(tab === t.key)}>
            <t.icon size={14} className="inline mr-1.5 -mt-0.5" />{t.label}
          </button>
        ))}
      </div>

      {/* ═══ SEO TAB ═══ */}
      {tab === 'seo' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Globe size={16} className="text-primary" />
              <h3 className="font-display font-bold text-sm">გვერდების მეტა ტეგები</h3>
            </div>
            <p className="text-xs text-muted-foreground">თითოეული გვერდის SEO პარამეტრები — title, description, Open Graph</p>
          </div>
          {meta.map((m, i) => (
            <motion.div key={m.page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-5">
              {editingMeta === i ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-bold text-base">{m.page}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => setEditingMeta(null)} className="px-3 py-1.5 rounded-lg text-xs border border-border hover:bg-muted">გაუქმება</button>
                      <button onClick={saveMeta} className="px-3 py-1.5 rounded-lg text-xs gradient-bg text-white flex items-center gap-1"><Save size={11} /> შენახვა</button>
                    </div>
                  </div>
                  <div><label className={labelCls}>Title</label><input value={metaForm.title} onChange={e => setMetaForm(f => ({ ...f, title: e.target.value }))} className={inputCls} /></div>
                  <div><label className={labelCls}>Description</label><textarea rows={2} value={metaForm.description} onChange={e => setMetaForm(f => ({ ...f, description: e.target.value }))} className={inputCls + ' resize-none'} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className={labelCls}>OG Image URL</label><input value={metaForm.ogImage} onChange={e => setMetaForm(f => ({ ...f, ogImage: e.target.value }))} className={inputCls} /></div>
                    <div><label className={labelCls}>Keywords</label><input value={metaForm.keywords} onChange={e => setMetaForm(f => ({ ...f, keywords: e.target.value }))} className={inputCls} /></div>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-bold text-base">{m.page}</h3>
                      <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Active</span>
                    </div>
                    <p className="text-sm font-semibold text-primary mb-0.5">{m.title}</p>
                    <p className="text-xs text-muted-foreground mb-2">{m.description}</p>
                    <div className="flex gap-3 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1"><Image size={10} /> {m.ogImage}</span>
                      <span className="flex items-center gap-1"><Tag size={10} /> {m.keywords}</span>
                    </div>
                  </div>
                  <button onClick={() => startEditMeta(i)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"><Edit3 size={14} /></button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* ═══ BLOG TAB ═══ */}
      {tab === 'blog' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={blogQuery} onChange={e => setBlogQuery(e.target.value)} placeholder="სტატიის ძებნა..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
            </div>
            <button onClick={openAddPost} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
              <Plus size={16} /> ახალი სტატია
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPosts.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-2xl overflow-hidden group hover:border-primary/40 transition-all">
                {p.image && <img src={p.image} alt="" className="w-full h-36 object-cover" />}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${p.published ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                      {p.published ? 'გამოქვეყნებული' : 'დრაფტი'}
                    </span>
                    {p.category && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">{p.category}</span>}
                  </div>
                  <h3 className="font-display font-bold text-sm mb-1 line-clamp-2">{p.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{p.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Calendar size={10} /> {p.date}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => togglePublish(p.id)} className="p-1.5 rounded-lg hover:bg-muted" title={p.published ? 'გამოქვეყნების გაუქმება' : 'გამოქვეყნება'}>
                        {p.published ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button onClick={() => openEditPost(p)} className="p-1.5 rounded-lg hover:bg-muted"><Edit3 size={13} /></button>
                      <button onClick={() => deletePost(p.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={13} /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ═══ BANNERS TAB ═══ */}
      {tab === 'banners' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <div className="grid grid-cols-3 gap-3 flex-1 mr-4">
              {(['hero', 'promo', 'sidebar'] as const).map(pos => {
                const count = banners.filter(b => b.position === pos && b.active).length;
                return (
                  <div key={pos} className="bg-card border border-border rounded-xl p-3 text-center">
                    <p className="text-xs text-muted-foreground">{positionLabels[pos]}</p>
                    <p className="font-display font-bold text-lg">{count}</p>
                    <p className="text-[10px] text-emerald-500">აქტიური</p>
                  </div>
                );
              })}
            </div>
            <button onClick={openAddBanner} className="gradient-bg text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 hover:opacity-90 shrink-0">
              <Plus size={16} /> ახალი ბანერი
            </button>
          </div>

          <div className="space-y-3">
            {banners.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={`bg-card border rounded-2xl p-5 flex gap-4 items-center transition-all ${b.active ? 'border-border hover:border-primary/40' : 'border-border/50 opacity-60'}`}>
                {b.image && <img src={b.image} alt="" className="w-24 h-16 rounded-xl object-cover shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">{b.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${b.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                      {b.active ? 'აქტიური' : 'გათიშული'}
                    </span>
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">{positionLabels[b.position]}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{b.subtitle}</p>
                  <div className="flex gap-3 text-[11px] text-muted-foreground">
                    {b.link && <span className="flex items-center gap-1"><LinkIcon size={10} /> {b.link}</span>}
                    <span className="flex items-center gap-1"><Calendar size={10} /> {b.startDate} — {b.endDate || '∞'}</span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => toggleBanner(b.id)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                    {b.active ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button onClick={() => openEditBanner(b)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground"><Edit3 size={14} /></button>
                  <button onClick={() => deleteBanner(b.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={14} /></button>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {/* ═══ BLOG MODAL ═══ */}
      <AnimatePresence>
        {postModal && (
          <>
            <Overlay onClose={() => setPostModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-[5%] bottom-[5%] max-w-2xl mx-auto bg-card border border-border rounded-2xl z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="font-display font-bold text-lg">{postEditing ? 'სტატიის რედაქტირება' : 'ახალი სტატია'}</h2>
                <button onClick={() => setPostModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div><label className={labelCls}>სათაური</label><input value={postForm.title} onChange={e => setPostForm(f => ({ ...f, title: e.target.value }))} className={inputCls} placeholder="iPhone 16 Pro — მიმოხილვა" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>Slug</label><input value={postForm.slug} onChange={e => setPostForm(f => ({ ...f, slug: e.target.value }))} className={inputCls} placeholder="iphone-16-review" /></div>
                  <div><label className={labelCls}>კატეგორია</label><input value={postForm.category} onChange={e => setPostForm(f => ({ ...f, category: e.target.value }))} className={inputCls} placeholder="მიმოხილვა" /></div>
                </div>
                <div><label className={labelCls}>სურათის URL</label><input value={postForm.image} onChange={e => setPostForm(f => ({ ...f, image: e.target.value }))} className={inputCls} placeholder="https://..." /></div>
                <div><label className={labelCls}>მოკლე აღწერა</label><textarea rows={2} value={postForm.excerpt} onChange={e => setPostForm(f => ({ ...f, excerpt: e.target.value }))} className={inputCls + ' resize-none'} /></div>
                <div><label className={labelCls}>კონტენტი</label><textarea rows={8} value={postForm.content} onChange={e => setPostForm(f => ({ ...f, content: e.target.value }))} className={inputCls + ' resize-none'} placeholder="სრული სტატია..." /></div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={postForm.published} onChange={e => setPostForm(f => ({ ...f, published: e.target.checked }))}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                    <span className="text-sm font-medium">გამოქვეყნება</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t border-border shrink-0">
                <button onClick={() => setPostModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted transition-colors">გაუქმება</button>
                <button onClick={savePost} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ BANNER MODAL ═══ */}
      <AnimatePresence>
        {bannerModal && (
          <>
            <Overlay onClose={() => setBannerModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-lg mx-auto bg-card border border-border rounded-2xl z-50 shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-display font-bold text-lg">{bannerEditing ? 'ბანერის რედაქტირება' : 'ახალი ბანერი'}</h2>
                <button onClick={() => setBannerModal(false)} className="p-2 rounded-lg hover:bg-muted"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div><label className={labelCls}>სათაური</label><input value={bannerForm.title} onChange={e => setBannerForm(f => ({ ...f, title: e.target.value }))} className={inputCls} /></div>
                <div><label className={labelCls}>ქვესათაური</label><input value={bannerForm.subtitle} onChange={e => setBannerForm(f => ({ ...f, subtitle: e.target.value }))} className={inputCls} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls}>სურათის URL</label><input value={bannerForm.image} onChange={e => setBannerForm(f => ({ ...f, image: e.target.value }))} className={inputCls} /></div>
                  <div><label className={labelCls}>ბმული</label><input value={bannerForm.link} onChange={e => setBannerForm(f => ({ ...f, link: e.target.value }))} className={inputCls} placeholder="/products" /></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>პოზიცია</label>
                    <select value={bannerForm.position} onChange={e => setBannerForm(f => ({ ...f, position: e.target.value as Banner['position'] }))} className={inputCls}>
                      <option value="hero">მთავარი ბანერი</option>
                      <option value="promo">პრომო</option>
                      <option value="sidebar">გვერდითი</option>
                    </select>
                  </div>
                  <div><label className={labelCls}>დაწყება</label><input type="date" value={bannerForm.startDate} onChange={e => setBannerForm(f => ({ ...f, startDate: e.target.value }))} className={inputCls} /></div>
                  <div><label className={labelCls}>დასრულება</label><input type="date" value={bannerForm.endDate} onChange={e => setBannerForm(f => ({ ...f, endDate: e.target.value }))} className={inputCls} /></div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={bannerForm.active} onChange={e => setBannerForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 rounded" />
                  <span className="text-sm font-medium">აქტიური</span>
                </label>
              </div>
              <div className="flex gap-3 p-5 border-t border-border">
                <button onClick={() => setBannerModal(false)} className="flex-1 border border-border py-3 rounded-xl font-semibold hover:bg-muted">გაუქმება</button>
                <button onClick={saveBanner} className="flex-1 gradient-bg text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90"><Save size={16} /> შენახვა</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
