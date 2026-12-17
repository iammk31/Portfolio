import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileDown, Mail, Server, Database, Boxes, Code2, Cpu, Terminal } from 'lucide-react';
import { IconResolver } from '../common/IconResolver';
import { portfolioApi } from '../../api/portfolioApi';

const FLOATING_BADGES = [
  { Icon: Server, label: 'Node.js', pos: 'top-16 right-[10%]', delay: 0 },
  { Icon: Database, label: 'PostgreSQL', pos: 'bottom-24 right-[6%]', delay: 1.2 },
  { Icon: Boxes, label: 'Microservices', pos: 'top-36 left-[4%]', delay: 0.6 },
  { Icon: Code2, label: 'React.js', pos: 'bottom-20 left-[8%]', delay: 1.8 },
];

export function HeroSection({ profile, interests = [], socialLinks = [], activeResume, settings }) {
  const [mousePos, setMousePos] = useState({ x: 50, y: 30 });
  const [interestIdx, setInterestIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const interestLabels = interests.length > 0
    ? interests.map((i) => i.label)
    : ['Backend Engineering', 'Full Stack Development', 'Microservices Architecture'];

  useEffect(() => {
    const currentWord = interestLabels[interestIdx % interestLabels.length] || '';
    const speed = deleting ? 35 : 65;

    const timer = setTimeout(() => {
      if (!deleting && typedText.length < currentWord.length) {
        setTypedText(currentWord.slice(0, typedText.length + 1));
      } else if (!deleting && typedText.length === currentWord.length) {
        setTimeout(() => setDeleting(true), 1600);
      } else if (deleting && typedText.length > 0) {
        setTypedText(currentWord.slice(0, typedText.length - 1));
      } else if (deleting && typedText.length === 0) {
        setDeleting(false);
        setInterestIdx((i) => (i + 1) % interestLabels.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, deleting, interestIdx, interestLabels]);

  const handleMouseMove = (e) => {
    if (settings && settings.enable_custom_cursor === false) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleDownloadResume = () => {
    if (!activeResume) return;
    portfolioApi.trackResumeDownload(activeResume.id);
    portfolioApi.trackAnalytics({ event_type: 'resume_download', path: '/' });
    window.open(activeResume.file_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative min-h-[90vh] flex items-center overflow-hidden bg-grid-pattern bg-[size:44px_44px] py-16 lg:py-24"
    >
      {/* Interactive Gradient Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}% ${mousePos.y}%, rgba(59,130,246,0.16), rgba(139,92,246,0.08) 40%, transparent 72%)`,
        }}
      />
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-violet-600/15 blur-[120px]" />

      {/* Floating Tech Badges */}
      <div className="hidden xl:block pointer-events-none">
        {FLOATING_BADGES.map(({ Icon, label, pos, delay }) => (
          <motion.div
            key={label}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay }}
            className={`absolute ${pos} glass-panel px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-mono text-slate-300 shadow-xl`}
          >
            <Icon className="w-4 h-4 text-blue-400" />
            {label}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            {profile?.availability_badge && (
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {profile.availability_status || 'Open to Opportunities'}
              </div>
            )}

            <div className="space-y-3">
              <p className="text-sm sm:text-base font-mono text-blue-400 tracking-wide">
                &gt; Hello, I&apos;m
              </p>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05]">
                {profile?.full_name || 'Mohit Kumar'}
              </h1>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold gradient-text">
                {profile?.professional_title || 'Full Stack Developer | Software Engineer'}
              </h2>
            </div>

            <div className="flex items-center gap-2.5 text-sm sm:text-base font-mono text-slate-300 bg-slate-900/70 border border-white/10 rounded-xl px-4 py-2.5 w-fit">
              <Cpu className="w-4 h-4 text-violet-400 shrink-0" />
              <span className="text-slate-400">Focused on:</span>
              <span className="text-blue-300 font-semibold min-w-[210px]">
                {typedText}
                <span className="animate-pulse text-violet-400">|</span>
              </span>
            </div>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {profile?.short_intro || profile?.summary}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-lg shadow-blue-600/25 transition-all"
              >
                View My Projects
                <ArrowRight className="w-4 h-4" />
              </a>

              {activeResume && (
                <button
                  onClick={handleDownloadResume}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold glass-panel hover:bg-white/10 text-white transition-all"
                >
                  <FileDown className="w-4 h-4 text-blue-400" />
                  Download Resume
                </button>
              )}

              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border border-white/15 hover:border-blue-400/50 text-slate-200 hover:text-white transition-all"
              >
                <Mail className="w-4 h-4 text-violet-400" />
                Contact Me
              </a>
            </div>

            {/* Social Links */}
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-all"
                  >
                    <IconResolver name={link.icon_name} className="w-4 h-4 text-blue-400" />
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right Column: Profile Photo + Engineering System Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-blue-600/40 via-violet-600/30 to-cyan-500/30 blur-xl opacity-70" />
              <div className="relative glass-panel rounded-3xl p-6 border border-white/15 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">developer.profile.ts</span>
                </div>

                <div className="flex items-center gap-4">
                  {profile?.profile_image_url ? (
                    <img
                      src={profile.profile_image_url}
                      alt={profile.full_name}
                      className="w-24 h-24 rounded-2xl object-cover border-2 border-blue-500/40 shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 border border-blue-400/30 flex items-center justify-center shrink-0">
                      <span className="font-display text-3xl font-bold text-white">MK</span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{profile?.full_name || 'Mohit Kumar'}</h3>
                    <p className="text-xs text-blue-300 font-medium mt-0.5">{profile?.years_experience_label || 'Full Stack & Backend Systems'}</p>
                    {profile?.location && (
                      <p className="text-xs text-slate-400 mt-1 font-mono">{profile.location}</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-4 font-mono text-xs space-y-1.5 text-slate-300">
                  <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    <span>core_architecture</span>
                  </div>
                  <p>
                    <span className="text-violet-400">const</span> stack = [<span className="text-emerald-300">&apos;React&apos;</span>,{' '}
                    <span className="text-emerald-300">&apos;Node.js&apos;</span>, <span className="text-emerald-300">&apos;Spring Boot&apos;</span>];
                  </p>
                  <p>
                    <span className="text-violet-400">const</span> data = [<span className="text-cyan-300">&apos;PostgreSQL&apos;</span>,{' '}
                    <span className="text-cyan-300">&apos;Redis&apos;</span>, <span className="text-cyan-300">&apos;RabbitMQ&apos;</span>];
                  </p>
                  <p>
                    <span className="text-violet-400">const</span> focus = <span className="text-blue-300">&apos;Microservices &amp; Multi-Tenant APIs&apos;</span>;
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
