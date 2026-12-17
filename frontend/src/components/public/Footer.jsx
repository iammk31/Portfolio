import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Lock } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { IconResolver } from '../common/IconResolver';

export function Footer() {
  const { data } = usePortfolio();
  const profile = data?.profile;
  const settings = data?.settings;
  const socials = data?.socialLinks || [];
  const footerNav = (data?.navigation || []).filter((n) => n.location === 'footer' && n.is_enabled);

  return (
    <footer className="border-t border-white/10 bg-slate-950/60 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-white text-base">
                {profile?.full_name || 'Mohit Kumar'}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-400 max-w-sm leading-relaxed">
              {settings?.footer_text || profile?.short_intro}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 md:justify-center">
            {footerNav.map((item) =>
              item.href.startsWith('/') ? (
                <Link key={item.id} to={item.href} className="text-sm text-slate-400 hover:text-white transition-colors">
                  {item.label}
                </Link>
              ) : (
                <a key={item.id} href={item.href} className="text-sm text-slate-400 hover:text-white transition-colors">
                  {item.label}
                </a>
              )
            )}
          </div>

          <div className="flex items-center gap-3 md:justify-end">
            {socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-blue-500/20 border border-white/10 hover:border-blue-500/40 text-slate-300 hover:text-white transition-all"
                title={s.label}
              >
                <IconResolver name={s.icon_name} className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{settings?.copyright_text || `© ${new Date().getFullYear()} Mohit Kumar. All rights reserved.`}</p>
          <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-300 transition-colors">
            <Lock className="w-3 h-3" />
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
