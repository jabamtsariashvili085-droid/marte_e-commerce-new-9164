import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronRight, Zap, Shield, Truck, Headphones, Star, Play, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'wouter';
import { useRef } from 'react';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../lib/products';

/* ── Animations ── */
const ease = [0.25, 0.46, 0.45, 0.94] as const;
function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Brand logos (SVG text placeholders) ── */
const brands = ['Apple', 'Samsung', 'Sony', 'JBL', 'Bose', 'Anker', 'Google', 'Marshall'];

/* ── Category images ── */
const categoryImages: Record<string, string> = {
  phones: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80',
  speakers: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&q=80',
  headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
  tablets: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80',
  smartwatches: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80',
  accessories: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80',
};

/* ── Hero product images for the floating gallery ── */
const heroProducts = [
  { img: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=85', name: 'iPhone 15 Pro', price: '3,299 ₾' },
  { img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=85', name: 'Sony WH-1000XM5', price: '1,199 ₾' },
  { img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=85', name: 'Apple Watch Ultra', price: '2,699 ₾' },
];

export default function Index() {
  const { t } = useTranslation();
  const featured = products.filter(p => p.badge).slice(0, 8);
  const newArrivals = products.filter(p => p.badge === 'new').slice(0, 4);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ═══════════════════════════════════════════════
          HERO — Immersive, Premium, Full-Width
      ═══════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
        {/* ── Layered Background ── */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Base gradient — warm dark to cool */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#0f0f2e] to-[#0a0a1a]" />
          
          {/* Mesh gradient orbs */}
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[-10%] right-[-5%] w-[700px] h-[700px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)' }}
          />
          <motion.div
            animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)' }}
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
            className="absolute top-[40%] left-[30%] w-[500px] h-[500px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
          />

          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }}
          />

          {/* Noise texture */}
          <div className="absolute inset-0 opacity-[0.015]"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }}
          />

          {/* Top fade for navbar blend */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#0a0a1a] to-transparent" />
        </div>

        {/* ── Hero Content ── */}
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 w-full">
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-28 pb-16">
            <div className="grid lg:grid-cols-[1fr,1fr] gap-8 lg:gap-16 items-center min-h-[75vh]">

              {/* ── Left: Text ── */}
              <div className="space-y-8 z-10">
                {/* Badge */}
                <FadeUp delay={0.1}>
                  <span className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-white/80 text-xs font-mono font-bold uppercase tracking-[0.2em]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
                    </span>
                    {t('hero.badge')}
                  </span>
                </FadeUp>

                {/* Title */}
                <FadeUp delay={0.2}>
                  <h1 className="font-display font-black text-5xl sm:text-6xl lg:text-7xl xl:text-[5.5rem] leading-[0.9] tracking-tight text-white">
                    <span className="block">ტექნოლოგია,</span>
                    <span className="block mt-2 bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
                      ახალ დონეზე
                    </span>
                  </h1>
                </FadeUp>

                {/* Subtitle */}
                <FadeUp delay={0.35}>
                  <p className="text-white/50 text-lg md:text-xl leading-relaxed max-w-lg font-light">
                    {t('hero.subtitle')}
                  </p>
                </FadeUp>

                {/* CTAs */}
                <FadeUp delay={0.5} className="flex flex-wrap gap-4 pt-2">
                  <Link href="/products">
                    <motion.button
                      whileHover={{ scale: 1.03, boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}
                      whileTap={{ scale: 0.97 }}
                      className="group relative px-8 py-4 rounded-2xl font-semibold text-white overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600" />
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <span className="relative flex items-center gap-2">
                        {t('hero.cta_primary')}
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </motion.button>
                  </Link>
                  <Link href="/products">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="group px-8 py-4 rounded-2xl font-semibold text-white/80 border border-white/15 hover:border-white/30 hover:bg-white/5 backdrop-blur-sm transition-all duration-300 flex items-center gap-2"
                    >
                      <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-indigo-400/50 transition-colors">
                        <Play size={12} className="text-white/70 ml-0.5" />
                      </div>
                      {t('hero.cta_secondary')}
                    </motion.button>
                  </Link>
                </FadeUp>

                {/* Stats row */}
                <FadeUp delay={0.65} className="flex gap-10 pt-6 border-t border-white/8">
                  {[
                    { label: 'პროდუქტი', value: '500+' },
                    { label: 'ბრენდი', value: '50+' },
                    { label: 'კლიენტი', value: '10K+' },
                  ].map(s => (
                    <div key={s.label}>
                      <p className="font-display font-black text-3xl text-white">{s.value}</p>
                      <p className="text-xs text-white/40 mt-1 font-medium">{s.label}</p>
                    </div>
                  ))}
                </FadeUp>
              </div>

              {/* ── Right: Floating Product Gallery ── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="relative h-[550px] lg:h-[650px] hidden md:flex items-center justify-center"
              >
                {/* Main center product */}
                <motion.div
                  initial={{ y: 40, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="relative z-20"
                >
                  <div className="w-[300px] h-[400px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-indigo-500/20 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl">
                    <img src={heroProducts[0].img} alt={heroProducts[0].name} className="w-full h-[70%] object-cover" />
                    <div className="p-5">
                      <p className="text-white/50 text-xs font-medium uppercase tracking-wider">ტოპ გაყიდვადი</p>
                      <p className="text-white font-display font-bold text-lg mt-1">{heroProducts[0].name}</p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-white font-mono font-bold text-lg">{heroProducts[0].price}</p>
                        <Link href="/product/iphone-15-pro">
                          <motion.div whileHover={{ scale: 1.1 }} className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 flex items-center justify-center cursor-pointer">
                            <ArrowUpRight size={16} className="text-white" />
                          </motion.div>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Floating card — top right */}
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.9 }}
                  className="absolute top-8 -right-4 lg:right-0 z-10"
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <div className="w-[180px] rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl">
                      <img src={heroProducts[1].img} alt={heroProducts[1].name} className="w-full h-[120px] object-cover" />
                      <div className="p-3">
                        <p className="text-white font-semibold text-sm">{heroProducts[1].name}</p>
                        <p className="text-white/60 font-mono text-xs mt-0.5">{heroProducts[1].price}</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Floating card — bottom left */}
                <motion.div
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 1.1 }}
                  className="absolute bottom-12 -left-8 lg:left-0 z-10"
                >
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  >
                    <div className="w-[180px] rounded-2xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl">
                      <img src={heroProducts[2].img} alt={heroProducts[2].name} className="w-full h-[120px] object-cover" />
                      <div className="p-3">
                        <p className="text-white font-semibold text-sm">{heroProducts[2].name}</p>
                        <p className="text-white/60 font-mono text-xs mt-0.5">{heroProducts[2].price}</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Glassmorphic stat pill — top left */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.3, duration: 0.6 }}
                  className="absolute top-16 -left-4 lg:left-8 z-30"
                >
                  <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-lg">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                        <Zap size={16} className="text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-white font-display font-bold text-sm">+1,240</p>
                        <p className="text-white/40 text-[10px]">შეკვეთა ამ თვეში</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Rating pill — bottom right */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.5, duration: 0.6 }}
                  className="absolute bottom-20 -right-2 lg:right-4 z-30"
                >
                  <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2 }}>
                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl shadow-lg">
                      <Star size={14} className="text-amber-400 fill-amber-400" />
                      <span className="text-white font-bold text-sm">4.9</span>
                      <span className="text-white/40 text-xs">· 2,100+ შეფასება</span>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Decorative rings */}
                <div className="absolute inset-0 pointer-events-none">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full border border-white/[0.03]"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full border border-dashed border-white/[0.04]"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-20"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center"
          >
            <span className="text-[10px] text-white/30 font-mono uppercase tracking-widest mb-3">Scroll</span>
            <div className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent" />
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════
          BRAND MARQUEE
      ═══════════════════════════════════════════════ */}
      <section className="py-10 border-y border-border/50 bg-muted/30 overflow-hidden">
        <div className="flex items-center gap-12 animate-marquee">
          {[...brands, ...brands, ...brands].map((brand, i) => (
            <span key={i} className="text-muted-foreground/30 font-display font-black text-2xl whitespace-nowrap select-none hover:text-muted-foreground/60 transition-colors duration-300 cursor-default">
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          CATEGORIES — Visual Grid
      ═══════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <SectionHeader
            label="კატეგორიები"
            title="აირჩიეთ კატეგორია"
          />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-12">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/products?category=${cat.id}`}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="group relative rounded-2xl overflow-hidden cursor-pointer aspect-[3/4] bg-card border border-border hover:border-primary/30 transition-all duration-300"
                  >
                    {/* Image */}
                    <img
                      src={categoryImages[cat.id] || ''}
                      alt={cat.id}
                      className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    {/* Content */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="text-2xl mb-1 block">{cat.icon}</span>
                      <p className="text-white font-display font-bold text-sm">
                        {t(`categories.${cat.id}`)}
                      </p>
                      <p className="text-white/50 text-xs font-mono mt-0.5">{cat.count} პროდუქტი</p>
                    </div>
                    {/* Hover arrow */}
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <ArrowUpRight size={14} className="text-white" />
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          FEATURED PRODUCTS
      ═══════════════════════════════════════════════ */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="flex items-end justify-between mb-12">
            <SectionHeader
              label="Collection"
              title={t('featured.title')}
              noMargin
            />
            <Link href="/products">
              <motion.button
                whileHover={{ x: 4 }}
                className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
              >
                {t('common.view_all')} <ChevronRight size={16} />
              </motion.button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>

          <div className="flex justify-center mt-10 md:hidden">
            <Link href="/products">
              <button className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                {t('common.view_all')} <ChevronRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          EDITORIAL — Split Banner
      ═══════════════════════════════════════════════ */}
      <section className="py-12">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Banner 1 — iPhone */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden group cursor-pointer h-[400px]"
            >
              <img
                src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=85"
                alt="iPhone"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
              <div className="relative z-10 p-10 flex flex-col justify-end h-full">
                <p className="text-white/50 font-mono text-xs uppercase tracking-widest mb-2">New Collection 2025</p>
                <h2 className="font-display font-black text-4xl md:text-5xl text-white leading-tight mb-3">
                  iPhone 15 Pro
                </h2>
                <p className="text-white/60 mb-6 max-w-xs text-sm">
                  ტიტანის ჩარჩო, A17 Pro ჩიპი, 48MP კამერა.
                </p>
                <Link href="/product/iphone-15-pro">
                  <motion.span
                    whileHover={{ gap: '12px' }}
                    className="inline-flex items-center gap-2 text-white font-semibold text-sm"
                  >
                    გაიგე მეტი <ArrowRight size={16} />
                  </motion.span>
                </Link>
              </div>
            </motion.div>

            {/* Banner 2 — Headphones */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden group cursor-pointer h-[400px]"
            >
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=85"
                alt="Headphones"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/30 to-transparent" />
              <div className="relative z-10 p-10 flex flex-col justify-end h-full items-end text-right">
                <p className="text-white/50 font-mono text-xs uppercase tracking-widest mb-2">Premium Audio</p>
                <h2 className="font-display font-black text-4xl md:text-5xl text-white leading-tight mb-3">
                  Sony XM5
                </h2>
                <p className="text-white/60 mb-6 max-w-xs text-sm">
                  ხმაურის ჩახშობის ინდუსტრიის ლიდერი.
                </p>
                <Link href="/product/sony-wh1000xm5">
                  <motion.span
                    whileHover={{ gap: '12px' }}
                    className="inline-flex items-center gap-2 text-white font-semibold text-sm"
                  >
                    გაიგე მეტი <ArrowRight size={16} />
                  </motion.span>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          NEW ARRIVALS
      ═══════════════════════════════════════════════ */}
      <section className="py-24">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <SectionHeader
            label="Just In"
            title="ახალი პროდუქტები"
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-12">
            {newArrivals.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          WHY MARTE — Feature Bento
      ═══════════════════════════════════════════════ */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <SectionHeader
            label="რატომ ჩვენ"
            title="ნდობის მიზეზები"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {[
              { icon: Truck, title: 'სწრაფი მიწოდება', sub: 'თბილისში 1-2 დღეში მიგიტანთ უფასოდ 200₾+ შეკვეთაზე', color: 'from-blue-500 to-cyan-500' },
              { icon: Shield, title: 'ოფიციალური გარანტია', sub: '12-24 თვიანი სრული გარანტია ავტორიზებული სერვისით', color: 'from-emerald-500 to-teal-500' },
              { icon: Headphones, title: '24/7 მხარდაჭერა', sub: 'ჩვენი გუნდი მზადაა დაგეხმაროთ ნებისმიერ დროს', color: 'from-violet-500 to-purple-500' },
              { icon: Zap, title: '100% ორიგინალი', sub: 'მხოლოდ ავთენტური პროდუქტები ოფიციალური დისტრიბუტორებისგან', color: 'from-amber-500 to-orange-500' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <motion.div
                  whileHover={{ y: -4 }}
                  className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all duration-300 h-full"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <item.icon size={22} className="text-white" />
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.sub}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          CTA BANNER — Full Width Gradient
      ═══════════════════════════════════════════════ */}
      <section className="py-12">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f2e] via-[#1a1040] to-[#0a0a1a]" />
            <div className="absolute inset-0 opacity-20"
              style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(99,102,241,0.4), transparent 60%)' }}
            />
            <div className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                backgroundSize: '40px 40px'
              }}
            />

            <div className="relative z-10 py-20 px-10 md:px-20 text-center">
              <motion.div
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
              >
                <Sparkles size={32} className="text-indigo-400 mx-auto mb-6" />
                <h2 className="font-display font-black text-4xl md:text-6xl text-white leading-tight mb-6">
                  მზად ხართ<br />
                  <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                    ახალი ტექნოლოგიისთვის?
                  </span>
                </h2>
                <p className="text-white/50 max-w-md mx-auto mb-10 text-lg">
                  შეარჩიეთ საუკეთესო აქსესუარები და გაიუმჯობესეთ თქვენი ციფრული გამოცდილება.
                </p>
                <Link href="/products">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(99,102,241,0.5)' }}
                    whileTap={{ scale: 0.97 }}
                    className="px-10 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 shadow-2xl shadow-indigo-500/30 text-lg"
                  >
                    კატალოგის ნახვა
                    <ArrowRight className="inline ml-2" size={20} />
                  </motion.button>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════ */}
      <footer className="border-t border-border bg-card/50">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          {/* Main footer */}
          <div className="py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                  <span className="text-white font-display font-black text-sm">M</span>
                </div>
                <div>
                  <span className="font-display font-black text-lg">MARTE</span>
                  <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">Electronics</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                პრემიუმ ელექტრონიკისა და აქსესუარების მაღაზია. ოფიციალური პროდუქტები საუკეთესო ფასად.
              </p>
            </div>

            {/* Links */}
            {[
              { title: 'მაღაზია', links: ['ყველა პროდუქტი', 'ახალი', 'ფასდაკლება', 'პოპულარული'] },
              { title: 'კომპანია', links: ['ჩვენ შესახებ', 'კარიერა', 'ბლოგი', 'კონტაქტი'] },
              { title: 'დახმარება', links: ['მიწოდება', 'გარანტია', 'დაბრუნება', 'FAQ'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-display font-bold text-sm mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <span className="text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                        {link}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="py-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              © 2025 Marte. ყველა უფლება დაცულია.
            </p>
            <div className="flex gap-6 text-xs text-muted-foreground">
              <span className="hover:text-foreground cursor-pointer transition-colors">კონფიდენციალურობა</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">პირობები</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">Cookie პოლიტიკა</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── Reusable Section Header ── */
function SectionHeader({ label, title, noMargin }: { label: string; title: string; noMargin?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={noMargin ? '' : ''}
    >
      <p className="text-xs text-primary font-mono font-bold uppercase tracking-[0.2em] mb-3">{label}</p>
      <h2 className="font-display font-black text-3xl md:text-5xl">{title}</h2>
    </motion.div>
  );
}
