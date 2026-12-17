import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Terminal, Shield } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import { portfolioApi } from '../../api/portfolioApi';

const SECTION_TO_LABEL = {
  home: 'Start',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  education: 'Experience',
  projects: 'Projects',
  'currently-working': 'Building',
  learning: 'Learning',
  certification: 'Credentials',
  contact: 'Contact',
};
const SECTION_IDS = Object.keys(SECTION_TO_LABEL);

const EASE = [0.76, 0, 0.24, 1];
const ENTER_EASE = [0.16, 1, 0.3, 1];

export function NavMenu() {
  const { data, previewMode } = usePortfolio();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('home');
  const [hovered, setHovered] = useState(null);
  const [btnHovered, setBtnHovered] = useState(false);
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onProjectsPage = pathname.startsWith('/projects');

  const profile = data?.profile;
  const activeResume = data?.activeResume;
  const accent = data?.settings?.accent_primary || '#2563EB';

  const items = useMemo(() => {
    const dbNav = (data?.navigation || []).filter((n) => n.location === 'header' && n.is_enabled);
    if (dbNav.length > 0) {
      return [
        { label: 'Start', href: '#home', subtitle: 'Theatrical Stage & Intro' },
        ...dbNav.map((n) => ({
          label: n.label,
          href: n.href,
          isRoute: n.href.startsWith('/'),
          isExternal: n.is_external,
          subtitle: n.href.startsWith('#') ? 'Portfolio Section' : 'Dedicated View',
        })),
      ];
    }
    return [
      { label: 'Start', href: '#home', subtitle: 'Theatrical Stage & Intro' },
      { label: 'About', href: '#about', subtitle: 'Engineering Philosophy' },
      { label: 'Skills', href: '#skills', subtitle: 'Technical Ecosystem' },
      { label: 'Projects', href: '#projects', subtitle: '3D Case Study Dossier' },
      { label: 'Building', href: '#currently-working', subtitle: 'Active Work Log' },
      { label: 'Learning', href: '#learning', subtitle: 'Continuous Exploration' },
      { label: 'Contact', href: '#contact', subtitle: 'Direct Inquiry' },
    ];
  }, [data?.navigation]);

  useEffect(() => {
    if (onProjectsPage) return;
    const onScroll = () => {
      if (document.body.dataset.menu === 'open') return;
      const pos = window.scrollY + window.innerHeight * 0.35;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && pos >= el.offsetTop) {
          setSection(SECTION_IDS[i]);
          return;
        }
      }
      setSection('home');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [onProjectsPage]);

  const currentLabel = onProjectsPage ? 'Projects' : (SECTION_TO_LABEL[section] ?? 'Start');
  const activeLabel = hovered ?? currentLabel;
  const activeItem = useMemo(
    () => items.find((i) => i.label === activeLabel) ?? items[0],
    [items, activeLabel]
  );

  const emitToggle = useCallback((nextOpen, immediate = false) => {
    document.body.dataset.menu = nextOpen ? 'open' : 'closed';
    window.dispatchEvent(new CustomEvent('nav-menu-toggle', { detail: { open: nextOpen, immediate } }));
  }, []);

  useEffect(() => {
    emitToggle(open);
    if (!open) return;

    const prevOverflow = document.documentElement.style.overflow;
    const prevBg = document.body.style.backgroundColor;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.backgroundColor = '#0C0C0B';

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onRequestClose = () => setOpen(false);

    window.addEventListener('keydown', onKey);
    window.addEventListener('nav-menu-request-close', onRequestClose);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.body.style.backgroundColor = prevBg;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('nav-menu-request-close', onRequestClose);
    };
  }, [open, emitToggle]);

  const scrollTo = (target) => {
    window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target } }));
    if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHomeBadgeClick = () => {
    setHovered(null);
    if (open) {
      emitToggle(false, true);
      setOpen(false);
    }
    setTimeout(() => {
      if (onProjectsPage) {
        navigate('/');
        return;
      }
      scrollTo(0);
    }, 60);
  };

  const go = useCallback(
    (item) => {
      emitToggle(false, true);
      setOpen(false);
      setHovered(null);
      setTimeout(() => {
        if (item.isExternal) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
          return;
        }
        if (item.isRoute || item.href.startsWith('/')) {
          if (pathname === item.href) scrollTo(0);
          else navigate(item.href);
          return;
        }
        if (onProjectsPage) {
          navigate('/');
          setTimeout(() => scrollTo(item.href), 320);
          return;
        }
        scrollTo(item.href);
      }, 90);
    },
    [emitToggle, navigate, onProjectsPage, pathname]
  );

  const handleResumeDownload = () => {
    if (!activeResume) return;
    portfolioApi.trackResumeDownload(activeResume.id);
    portfolioApi.trackAnalytics({ event_type: 'resume_download', path: pathname });
    window.open(activeResume.file_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {previewMode && (
        <div className="fixed top-0 inset-x-0 z-[80] bg-amber-500 text-[#141414] text-xs py-1.5 px-4 text-center font-mono font-semibold">
          ADMIN PREVIEW MODE — Showing drafts &amp; disabled sections.{' '}
          <Link to="/admin" className="underline ml-2">
            Return to Admin
          </Link>
        </div>
      )}

      {/* FULL-SCREEN EDITORIAL SHEET */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
            className="fixed inset-0 z-[48] overflow-y-auto bg-[#0C0C0B] text-[#F2F0EC]"
          >
            <div className="mx-auto w-[min(1120px,calc(100%-32px))] pb-32 pt-[calc(22px+42vh+20px)] md:w-[min(1120px,calc(100%-48px))]">
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.28, duration: reduced ? 0 : 0.7, ease: ENTER_EASE }}
                className="flex items-center justify-between border-b border-[#F2F0EC]/15 pb-[10px] text-[13px] font-mono text-[#F2F0EC]/55"
              >
                <span>(Menu)</span>
                <span>
                  {profile?.full_name || 'Mohit Kumar'} · {profile?.location || 'India'}
                </span>
              </motion.div>

              <div className="mt-[22px] grid items-center gap-[clamp(24px,4vw,64px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                {/* Left: Numbered uppercase condensed list */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : 0.34, duration: reduced ? 0 : 0.75, ease: ENTER_EASE }}
                >
                  <ul className="flex flex-col" onMouseLeave={() => setHovered(null)}>
                    {items.map((item, i) => {
                      const isActive = item.label === activeLabel;
                      const isCurrent = item.label === currentLabel;
                      return (
                        <li key={`${item.label}-${i}`}>
                          <button
                            type="button"
                            onClick={() => go(item)}
                            onMouseEnter={() => setHovered(item.label)}
                            onFocus={() => setHovered(item.label)}
                            className={`group flex items-start gap-3 text-left transition-all duration-300 ease-out ${
                              isActive ? 'translate-x-[10px] opacity-100' : 'translate-x-0 opacity-30'
                            }`}
                          >
                            <span className="mt-[0.45em] w-6 text-[12px] font-mono font-medium leading-none tabular-nums opacity-60">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="flex items-center font-['Anton'] text-[clamp(28px,4.7vh,58px)] uppercase leading-[0.95] text-[#F2F0EC]">
                              {item.label}
                              {isCurrent && (
                                <span
                                  aria-hidden="true"
                                  className="ml-3 inline-block h-[0.15em] w-[0.15em] rounded-full"
                                  style={{ background: accent }}
                                />
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Quick chips */}
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : 0.44, duration: reduced ? 0 : 0.75, ease: ENTER_EASE }}
                    className="mt-6 flex flex-wrap gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => go({ label: 'Projects', href: '/projects', isRoute: true })}
                      className="inline-flex min-h-[38px] items-center rounded-full border border-[#F2F0EC]/22 px-[14px] text-[13px] font-mono text-[#F2F0EC] transition-colors duration-200 hover:bg-[#F2F0EC] hover:text-[#141413]"
                    >
                      All Projects ({data?.projects?.length || 10})
                    </button>
                    {profile?.email && (
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex min-h-[38px] items-center rounded-full border border-[#F2F0EC]/22 px-[14px] text-[13px] font-mono text-[#F2F0EC] transition-colors duration-200 hover:bg-[#F2F0EC] hover:text-[#141413]"
                      >
                        {profile.email}
                      </a>
                    )}
                    {activeResume && (
                      <button
                        type="button"
                        onClick={() => {
                          emitToggle(false, true);
                          setOpen(false);
                          handleResumeDownload();
                        }}
                        className="inline-flex min-h-[38px] items-center rounded-full border border-[#F2F0EC]/22 px-[14px] text-[13px] font-mono text-[#F2F0EC] transition-colors duration-200 hover:bg-[#F2F0EC] hover:text-[#141413]"
                      >
                        Resume PDF
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => go({ label: 'Admin', href: isAuthenticated ? '/admin' : '/admin/login', isRoute: true })}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#F2F0EC]/22 px-[14px] text-[13px] font-mono text-[#F2F0EC] transition-colors duration-200 hover:bg-[#F2F0EC] hover:text-[#141413]"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      {isAuthenticated ? 'Admin Dashboard' : 'Admin'}
                    </button>
                  </motion.div>
                </motion.div>

                {/* Right: 16:10 dynamic editorial preview card */}
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : 0.38, duration: reduced ? 0 : 0.8, ease: ENTER_EASE }}
                  className="relative hidden aspect-[16/10] w-full max-w-[472px] justify-self-end overflow-hidden rounded-[14px] bg-[#161614] border border-white/10 md:block"
                >
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: `radial-gradient(circle at 75% 25%, ${accent}, transparent 60%)`,
                    }}
                  />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeItem?.label}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.35, ease: ENTER_EASE }}
                      className="absolute inset-0 p-7 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[#F2F0EC]/60">
                        <span>SECTION PREVIEW</span>
                        <span style={{ color: accent }}>{activeItem?.href}</span>
                      </div>
                      <div className="font-['Big_Shoulders_Display'] font-black uppercase text-6xl tracking-tight text-[#F2F0EC]/90 leading-[0.88]">
                        {activeItem?.label}
                      </div>
                      <p className="font-mono text-xs text-[#F2F0EC]/65">
                        {activeItem?.subtitle || 'Interactive Portfolio Experience'}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                  <span className="absolute bottom-3 right-3 z-[2] rounded-full bg-[#0C0C0B]/70 px-[11px] py-[7px] text-[11px] font-mono leading-none text-[#F2F0EC] border border-white/10">
                    mohitkumar.dev
                  </span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING BOTTOM PILL */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom,0px))] z-[70] flex justify-center px-3">
        <motion.div
          initial={reduced ? false : { y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.65, delay: 0.2, ease: ENTER_EASE }}
          className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full bg-[#141413] p-2 text-[#F2F0EC] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-[#F2F0EC]/15 sm:gap-3"
        >
          <button
            type="button"
            onClick={handleHomeBadgeClick}
            aria-label="Scroll to top"
            className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#262624] text-[#F2F0EC] transition-colors duration-200 hover:bg-[#3A3936] sm:h-[56px] sm:w-[56px]"
          >
            <motion.span
              animate={{ rotate: open ? -12 : 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="grid place-items-center"
            >
              <Terminal size={22} strokeWidth={1.75} />
            </motion.span>
          </button>

          <div className="min-w-[132px] max-w-[240px] pl-1 pr-3 leading-[1.25] sm:min-w-[152px]">
            <div className="text-[11px] tracking-[0.02em] text-[#F2F0EC]/55 sm:text-[12px]">
              You&apos;re here
            </div>
            <div className="relative h-[20px] overflow-hidden text-[15px] font-medium text-[#F2F0EC] sm:text-[16px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={currentLabel}
                  initial={reduced ? false : { y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduced ? undefined : { y: -6, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.25 }}
                  className="block truncate"
                >
                  {currentLabel}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={() => setOpen((o) => !o)}
            onMouseEnter={() => setBtnHovered(true)}
            onMouseLeave={() => setBtnHovered(false)}
            aria-expanded={open}
            aria-controls="site-menu"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            className="flex h-[52px] items-center gap-[12px] rounded-full pl-[20px] pr-[24px] text-[15px] font-medium leading-none transition-colors duration-200 sm:h-[56px] sm:pl-[22px] sm:pr-[26px] sm:text-[16px]"
            style={{
              backgroundColor: btnHovered ? accent : '#F2F0EC',
              color: btnHovered ? '#FFFFFF' : '#141413',
            }}
          >
            <span aria-hidden="true" className="relative block h-[11px] w-[18px] shrink-0">
              <span
                className="absolute left-0 block h-[1.8px] w-full bg-current transition-all duration-[450ms]"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                  top: open ? '4.6px' : '0px',
                  transform: open ? 'rotate(45deg)' : 'rotate(0deg)',
                }}
              />
              <span
                className="absolute left-0 block h-[1.8px] w-full bg-current transition-all duration-[450ms]"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
                  top: open ? '4.6px' : '9.2px',
                  transform: open ? 'rotate(-45deg)' : 'rotate(0deg)',
                }}
              />
            </span>
            <span>{open ? 'Close' : 'Menu'}</span>
          </motion.button>
        </motion.div>
      </div>
    </>
  );
}
