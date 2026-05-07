import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search, ShoppingCart, Sun, Moon, Monitor, Menu, X, Sparkles } from 'lucide-react';
import { useCartStore, useThemeStore, useLanguageStore, useUIStore } from '../lib/store';
import i18n from '../lib/i18n';
import MegaMenu from './MegaMenu';

const NAV_LINKS = [
  { href: '/', labelKey: 'nav.home' },
  { href: '/products', labelKey: 'nav.products' },
];

export default function Navbar() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const { itemCount } = useCartStore();
  const { theme, setTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const { setCartOpen, setSearchOpen, menuOpen, setMenuOpen } = useUIStore();

  const count = itemCount();
  const isHomepage = location === '/';
  const isHero = isHomepage && !scrolled;

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const handleLang = (lang: 'ka' | 'en' | 'ru') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const cycleTheme = () => {
    const next = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system';
    setTheme(next);
  };

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const isAdmin = location.startsWith('/admin') || location.startsWith('/pos');

  return (
    <>
      {/* ── Announcement bar ── */}
      <AnimatePresence>
        {announcementVisible && !scrolled && (
          <motion.div
            initial={{ height: 36, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 right-0 z-50 overflow-hidden"
          >
            <div className="h-9 bg-primary flex items-center justify-center px-4 text-xs font-medium text-white relative">
              <Sparkles size={12} className="mr-2 opacity-70" />
              უფასო მიტანა 200₾-ზე მეტი შეკვეთისთვის &nbsp;·&nbsp; გამოიყენე კოდი{' '}
              <span className="font-mono font-bold mx-1 bg-white/20 px-1.5 py-0.5 rounded">MARTE24</span>
              <button
                onClick={() => setAnnouncementVisible(false)}
                className="absolute right-4 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 transition-opacity"
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main header ── */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ top: announcementVisible && !scrolled ? 36 : 0 }}
        className="fixed left-0 right-0 z-50 transition-[top] duration-300"
      >
        {/* Frosted container */}
        <div
          className={`transition-all duration-500 ${
            scrolled
              ? 'mx-4 mt-3 rounded-2xl border border-border/50 shadow-[0_8px_32px_rgba(0,0,0,0.12)] bg-background/80 backdrop-blur-2xl'
              : 'mx-0 mt-0 rounded-none border-b border-transparent bg-transparent'
          }`}
        >
          <div className="max-w-[1400px] mx-auto px-5 md:px-8">
            <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-14' : 'h-16'}`}>

              {/* ── Left: Logo ── */}
              <Link href="/">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2.5 cursor-pointer shrink-0"
                >
                  {/* Logo mark */}
                  <div className="relative">
                    <div className="w-8 h-8 gradient-bg rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
                      <span className="text-white font-display font-black text-sm tracking-tight">M</span>
                    </div>
                    {/* Glow dot */}
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full border-2 border-background" />
                  </div>
                  <div className="flex flex-col leading-none">
                    <span className={`font-display font-black text-[17px] tracking-tight transition-colors duration-300 ${isHero ? 'text-white' : ''}`}>MARTE</span>
                    <span className={`text-[9px] font-mono uppercase tracking-[0.2em] transition-colors duration-300 ${isHero ? 'text-white/60' : 'text-muted-foreground/70'}`}>Electronics</span>
                  </div>
                </motion.div>
              </Link>

              {/* ── Center: Nav ── */}
              <nav className="hidden md:flex items-center">
                {/* Pill container */}
                <div className={`flex items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-300 ${
                  scrolled ? 'bg-transparent' : isHero ? 'bg-white/8' : 'bg-foreground/5'
                }`}>
                  {NAV_LINKS.map(({ href, labelKey }) => {
                    const active = location === href;
                    return (
                      <Link key={href} href={href}>
                        <div className="relative px-3.5 py-1.5 cursor-pointer group">
                          <span className={`text-[13px] font-medium transition-colors relative z-10 ${
                            active
                              ? isHero ? 'text-white' : 'text-foreground'
                              : isHero ? 'text-white/60 group-hover:text-white' : 'text-muted-foreground group-hover:text-foreground'
                          }`}>
                            {t(labelKey)}
                          </span>
                          {active && (
                            <motion.div
                              layoutId="nav-pill"
                              className={`absolute inset-0 rounded-lg shadow-sm border transition-colors duration-300 ${
                                isHero ? 'bg-white/10 border-white/15' : 'bg-background border-border/40'
                              }`}
                              transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                            />
                          )}
                        </div>
                      </Link>
                    );
                  })}

                  {/* Mega menu inline */}
                  <MegaMenu />

                  {/* Admin / POS — only show when not already in admin */}
                  {!isAdmin && (
                    <>
                      <Link href="/admin">
                        <div className="relative px-3.5 py-1.5 cursor-pointer group">
                          <span className={`text-[13px] font-medium transition-colors ${
                            location === '/admin'
                              ? isHero ? 'text-white' : 'text-foreground'
                              : isHero ? 'text-white/60 group-hover:text-white' : 'text-muted-foreground group-hover:text-foreground'
                          }`}>
                            {t('nav.admin')}
                          </span>
                        </div>
                      </Link>
                      <Link href="/pos">
                        <div className="relative px-3.5 py-1.5 cursor-pointer group">
                          <span className={`text-[13px] font-medium transition-colors ${
                            location === '/pos'
                              ? isHero ? 'text-white' : 'text-foreground'
                              : isHero ? 'text-white/60 group-hover:text-white' : 'text-muted-foreground group-hover:text-foreground'
                          }`}>
                            {t('nav.pos')}
                          </span>
                        </div>
                      </Link>
                    </>
                  )}
                </div>
              </nav>

              {/* ── Right: Actions ── */}
              <div className="flex items-center gap-0.5">

                {/* Search */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setSearchOpen(true)}
                  className={`p-2 rounded-xl transition-colors ${isHero ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground hover:bg-foreground/6'}`}
                >
                  <Search size={17} strokeWidth={1.8} />
                </motion.button>

                {/* Theme toggle */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={cycleTheme}
                  className={`p-2 rounded-xl transition-colors ${isHero ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground hover:bg-foreground/6'}`}
                >
                  <motion.div
                    key={theme}
                    initial={{ rotate: -30, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ThemeIcon size={17} strokeWidth={1.8} />
                  </motion.div>
                </motion.button>

                {/* Language — compact segmented pill */}
                <div className="hidden sm:flex items-center rounded-xl overflow-hidden border border-border/60 bg-muted/50 ml-1">
                  {(['ka', 'en', 'ru'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleLang(lang)}
                      className={`px-2.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider transition-all relative ${
                        language === lang
                          ? 'text-white'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {language === lang && (
                        <motion.span
                          layoutId="lang-active"
                          className="absolute inset-0 gradient-bg rounded-[10px]"
                          transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
                        />
                      )}
                      <span className="relative z-10">{lang}</span>
                    </button>
                  ))}
                </div>

                {/* Divider */}
                <div className={`w-px h-5 mx-1.5 hidden sm:block transition-colors duration-300 ${isHero ? 'bg-white/15' : 'bg-border/60'}`} />

                {/* Cart */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setCartOpen(true)}
                  className={`relative flex items-center gap-2 pl-2 pr-3 py-2 rounded-xl border transition-all text-sm font-medium ${
                    isHero
                      ? 'border-white/15 hover:border-white/30 bg-white/8 hover:bg-white/12 text-white'
                      : 'border-border/60 hover:border-primary/40 bg-muted/40 hover:bg-primary/5'
                  }`}
                >
                  <div className="relative">
                    <ShoppingCart size={16} strokeWidth={1.8} />
                    <AnimatePresence>
                      {count > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 gradient-bg text-white text-[8px] font-bold rounded-full flex items-center justify-center"
                        >
                          {count > 9 ? '9+' : count}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <span className={`hidden sm:block text-[13px] font-medium transition-colors duration-300 ${isHero ? 'text-white/70' : 'text-muted-foreground'}`}>
                    {count > 0 ? `${count}` : 'კალათა'}
                  </span>
                </motion.button>

                {/* Mobile hamburger */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  className="md:hidden ml-1 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-foreground/6 transition-colors"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={menuOpen ? 'x' : 'menu'}
                      initial={{ rotate: -20, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 20, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {menuOpen ? <X size={18} strokeWidth={1.8} /> : <Menu size={18} strokeWidth={1.8} />}
                    </motion.div>
                  </AnimatePresence>
                </motion.button>
              </div>

            </div>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden mx-4 mt-1 rounded-2xl border border-border/50 bg-background/95 backdrop-blur-2xl shadow-xl overflow-hidden"
            >
              <div className="p-3 space-y-0.5">
                {[
                  { href: '/', label: t('nav.home') },
                  { href: '/products', label: t('nav.products') },
                  { href: '/admin', label: t('nav.admin') },
                  { href: '/pos', label: t('nav.pos') },
                ].map(item => (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                        location === item.href
                          ? 'bg-primary/8 text-primary'
                          : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                      }`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </div>
                  </Link>
                ))}

                {/* Lang */}
                <div className="pt-2 mt-1 border-t border-border/50 flex gap-1.5 px-1">
                  {(['ka', 'en', 'ru'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => { handleLang(lang); setMenuOpen(false); }}
                      className={`flex-1 py-2.5 text-xs font-mono font-bold uppercase rounded-xl transition-all ${
                        language === lang ? 'gradient-bg text-white shadow-md shadow-primary/20' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
