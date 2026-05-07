import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Star, Search, CheckCircle2, XCircle, Clock, MessageSquare,
  ThumbsUp, ThumbsDown, Filter, Eye, Trash2, BarChart3, Users
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

/* ── Types ── */
interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  helpful: number;
  reported: boolean;
}

/* ── Mock Data ── */
const initialReviews: Review[] = [
  { id: '1', productId: 'iphone-15-pro', productName: 'iPhone 15 Pro', productImage: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=100&q=80', customerName: 'გიორგი ბერიძე', rating: 5, title: 'საუკეთესო ტელეფონი!', comment: 'წარმოუდგენლად კარგი კამერა და პერფორმანსი. A17 Pro ჩიპი მართლა ძლიერია.', date: '2026-05-05', status: 'approved', helpful: 12, reported: false },
  { id: '2', productId: 'samsung-s24-ultra', productName: 'Samsung Galaxy S24 Ultra', productImage: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100&q=80', customerName: 'ნინო ქებურია', rating: 4, title: 'ძალიან კარგია, მაგრამ...', comment: 'S Pen ფანტასტიკურია, კამერა კარგია, მაგრამ ბატარეა ცოტა სუსტია.', date: '2026-05-04', status: 'pending', helpful: 5, reported: false },
  { id: '3', productId: 'sony-wh1000xm5', productName: 'Sony WH-1000XM5', productImage: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=100&q=80', customerName: 'დავით მამულია', rating: 5, title: 'ნოიზ-კენსელინგის მეფე', comment: 'უკეთესი ხმის ხარისხი ვიდრე XM4. ნოიზ-კენსელინგი ბრწყინვალეა.', date: '2026-05-03', status: 'approved', helpful: 8, reported: false },
  { id: '4', productId: 'jbl-charge-5', productName: 'JBL Charge 5', productImage: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=100&q=80', customerName: 'მარიამ გელაშვილი', rating: 2, title: 'იმედი გაცრუდა', comment: 'ხმის ხარისხი კარგია, მაგრამ 2 თვეში Bluetooth-მა მუშაობა შეწყვიტა.', date: '2026-05-02', status: 'pending', helpful: 3, reported: true },
  { id: '5', productId: 'airpods-pro-2', productName: 'AirPods Pro 2', productImage: 'https://images.unsplash.com/photo-1588423771073-b8903fbd3236?w=100&q=80', customerName: 'ლუკა სვანიძე', rating: 5, title: 'სრულყოფილი!', comment: 'Adaptive Audio ფიჩერი გასაოცარია. ხმის ხარისხი top tier.', date: '2026-05-01', status: 'approved', helpful: 15, reported: false },
  { id: '6', productId: 'iphone-15-pro', productName: 'iPhone 15 Pro', productImage: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=100&q=80', customerName: 'ანა ხაჩიძე', rating: 1, title: 'სპამი / ფეიკი', comment: 'asdfasfasf test test', date: '2026-04-30', status: 'rejected', helpful: 0, reported: true },
  { id: '7', productId: 'samsung-s24-ultra', productName: 'Samsung Galaxy S24 Ultra', productImage: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100&q=80', customerName: 'თამარ ლომიძე', rating: 4, title: 'AI ფიჩერები მაგარია', comment: 'Circle to Search და Live Translate ნამდვილად გამოსადეგია ყოველდღიურ ცხოვრებაში.', date: '2026-04-29', status: 'pending', helpful: 7, reported: false },
];

export default function Reviews() {
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [query, setQuery] = useState('');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  const filtered = reviews.filter(r => {
    const matchFilter = filter === 'all' || r.status === filter;
    const matchQuery = r.productName.toLowerCase().includes(query.toLowerCase()) ||
      r.customerName.toLowerCase().includes(query.toLowerCase()) ||
      r.comment.toLowerCase().includes(query.toLowerCase());
    return matchFilter && matchQuery;
  });

  const approve = (id: string) => setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' as const } : r));
  const reject = (id: string) => setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' as const } : r));
  const deleteReview = (id: string) => { setReviews(prev => prev.filter(r => r.id !== id)); setSelectedReview(null); };

  const avgRating = reviews.length > 0 ? (reviews.filter(r => r.status === 'approved').reduce((s, r) => s + r.rating, 0) / reviews.filter(r => r.status === 'approved').length).toFixed(1) : '0';
  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star && r.status === 'approved').length,
    pct: reviews.filter(r => r.status === 'approved').length > 0
      ? Math.round((reviews.filter(r => r.rating === star && r.status === 'approved').length / reviews.filter(r => r.status === 'approved').length) * 100)
      : 0,
  }));

  const Stars = ({ rating, size = 12 }: { rating: number; size?: number }) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} size={size} className={s <= rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'} />
      ))}
    </div>
  );

  const statusIcon = (s: Review['status']) => {
    if (s === 'approved') return <CheckCircle2 size={12} className="text-emerald-500" />;
    if (s === 'rejected') return <XCircle size={12} className="text-destructive" />;
    return <Clock size={12} className="text-amber-500" />;
  };
  const statusLabel = (s: Review['status']) => s === 'approved' ? 'დამტკიცებული' : s === 'rejected' ? 'უარყოფილი' : 'მოლოდინი';
  const statusCls = (s: Review['status']) => s === 'approved' ? 'bg-emerald-500/10 text-emerald-600' : s === 'rejected' ? 'bg-destructive/10 text-destructive' : 'bg-amber-500/10 text-amber-600';

  return (
    <AdminLayout title="შეფასებები" subtitle={`${reviews.length} შეფასება • ${reviews.filter(r => r.status === 'pending').length} მოლოდინში`}>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-card border border-border rounded-2xl p-5 col-span-2 lg:col-span-1">
          <p className="text-xs text-muted-foreground mb-2">საშუალო რეიტინგი</p>
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-3xl text-amber-500">{avgRating}</span>
            <Star size={20} className="text-amber-400 fill-amber-400" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{reviews.filter(r => r.status === 'approved').length} შეფასება</p>
        </div>
        {/* Rating distribution */}
        <div className="bg-card border border-border rounded-2xl p-5 col-span-2 lg:col-span-2">
          <p className="text-xs text-muted-foreground mb-3">რეიტინგის განაწილება</p>
          <div className="space-y-1.5">
            {ratingDist.map(d => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="text-xs font-mono w-3">{d.star}</span>
                <Star size={10} className="text-amber-400 fill-amber-400" />
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${d.pct}%` }} />
                </div>
                <span className="text-xs font-mono text-muted-foreground w-8">{d.pct}%</span>
              </div>
            ))}
          </div>
        </div>
        {[
          { label: 'მოლოდინში', value: reviews.filter(r => r.status === 'pending').length, color: 'text-amber-500', icon: Clock },
          { label: 'დამტკიცებული', value: reviews.filter(r => r.status === 'approved').length, color: 'text-emerald-500', icon: CheckCircle2 },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2"><s.icon size={14} className={s.color} /><span className="text-xs text-muted-foreground">{s.label}</span></div>
            <p className="font-display font-bold text-2xl">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ძებნა: პროდუქტი, მომხმარებელი..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-primary focus:outline-none text-sm" />
        </div>
        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl transition-all ${filter === f ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              {f === 'all' ? 'ყველა' : f === 'pending' ? 'მოლოდინი' : f === 'approved' ? 'დამტკიც.' : 'უარყოფ.'}
              <span className="ml-1 opacity-70">({f === 'all' ? reviews.length : reviews.filter(r => r.status === f).length})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Reviews list */}
      <div className="space-y-3">
        {filtered.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className={`bg-card border rounded-2xl p-5 transition-all ${r.reported ? 'border-destructive/30' : 'border-border hover:border-primary/30'}`}>
            <div className="flex gap-4">
              <img src={r.productImage} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm">{r.customerName}</span>
                      <Stars rating={r.rating} />
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusCls(r.status)}`}>
                        {statusIcon(r.status)} {statusLabel(r.status)}
                      </span>
                      {r.reported && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">⚠ რეპორტი</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{r.productName} • {r.date}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {r.status === 'pending' && (
                      <>
                        <button onClick={() => approve(r.id)} className="p-2 rounded-lg hover:bg-emerald-500/10 text-emerald-600" title="დამტკიცება">
                          <CheckCircle2 size={14} />
                        </button>
                        <button onClick={() => reject(r.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive" title="უარყოფა">
                          <XCircle size={14} />
                        </button>
                      </>
                    )}
                    <button onClick={() => deleteReview(r.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive" title="წაშლა">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {r.title && <p className="font-semibold text-sm mb-1">{r.title}</p>}
                <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <ThumbsUp size={10} /> {r.helpful} სასარგებლო
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <MessageSquare size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">შეფასება ვერ მოიძებნა</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
