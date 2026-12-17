import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Terminal, FileDown, Shield } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import { portfolioApi } from '../../api/portfolioApi';

export function Navbar() {
  const { data, previewMode } = usePortfolio();
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerLinks = (data?.navigation || []).filter((n) => n.location === 'header' && n.is_enabled);
  const activeResume = data?.activeResume;
  const profile = data?.profile;

  const handleNavClick = (item) => {
    setMobileOpen(false);
    if (item.href.startsWith('#')) {
      if (location.pathname !== '/') {
        navigate(`/${item.href}`);
      } else {
        const el = document.querySelector(item.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    if (item.is_external) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
    } else {
      navigate(item.href);
    }
  };

  const handleResumeDownload = () => {
    if (!activeResume) return;
    portfolioApi.trackResumeDownload(activeResume.id);
    portfolioApi.trackAnalytics({ event_type: 'resume_download', path: location.pathname });
    window.open(activeResume.file_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {previewMode && (
        <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-200 text-xs py-2 px-4 text-center font-medium">
          ADMIN PREVIEW MODE — Showing unpublished drafts & disabled sections.{' '}
          <Link to="/admin" className="underline font-semibold ml-2">
            Back to Admin
          </Link>
        </div>
      )}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-obsidian/85 backdrop-blur-xl border-b border-white/10 shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Terminal className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-white tracking-tight text-base block leading-none">
                {profile?.full_name || 'Mohit Kumar'}
              </span>
              <span className="text-[11px] font-mono text-slate-400">Software Engineer</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {headerLinks.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {activeResume && (
              <button
                onClick={handleResumeDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-all"
              >
                <FileDown className="w-3.5 h-3.5 text-blue-400" />
                Resume
              </button>
            )}
            <Link
              to="/projects"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-md shadow-blue-500/20 transition-all"
            >
              Projects
            </Link>
            {isAuthenticated && (
              <Link
                to="/admin"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white"
                title="Admin Dashboard"
              >
                <Shield className="w-4 h-4 text-violet-400" />
              </Link>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-slate-200"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-obsidian/95 backdrop-blur-xl border-b border-white/10 px-4 py-4 space-y-2">
            {headerLinks.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-white/5"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              {activeResume && (
                <button
                  onClick={handleResumeDownload}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold bg-white/5 border border-white/10 text-white"
                >
                  Download Resume
                </button>
              )}
              <Link
                to="/projects"
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white text-center"
              >
                Explore All Projects
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
