import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Calendar } from 'lucide-react';
import { FormattedText } from '../common/RichTextEditor';

const FOCUS_BOTTOM = 0.49;
const FADE_END = 0.84;

function AnimatedStat({ value, label }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setShown(0);
      return;
    }
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 20));
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) {
        setShown(target);
        clearInterval(timer);
      } else {
        setShown(cur);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="border border-[rgba(20,20,20,0.1)] bg-white/80 rounded-xl px-4 py-3 text-left">
      <div
        className="font-black text-3xl text-[#2563EB] leading-none"
        style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
      >
        {shown}
      </div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E5A54] mt-1">{label}</div>
    </div>
  );
}

function renderWithAccentDot(text) {
  const upper = String(text || '').toUpperCase();
  const idx = upper.indexOf('I');
  if (idx === -1) return upper;
  return (
    <span>
      {upper.slice(0, idx)}
      <span className="relative inline-block">
        I
        <span
          aria-hidden="true"
          className="absolute -top-[0.06em] left-1/2 -translate-x-1/2 w-[0.095em] h-[0.095em] rounded-full bg-[#2563EB]"
        />
      </span>
      {upper.slice(idx + 1)}
    </span>
  );
}

export function AboutSection({ about, profile, interests = [], education = [], stats = {} }) {
  const itemRefs = useRef([]);

  const disciplines =
    interests.length > 0
      ? interests.map((i) => i.label.toUpperCase())
      : ['BACKEND ENGINEERING', 'FULL-STACK WEB', 'MICROSERVICES ARCHITECTURE', 'DISTRIBUTED SYSTEMS', 'API DEVELOPMENT', 'CLOUD & DEVOPS'];

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      itemRefs.current.forEach((el) => {
        if (el) {
          el.style.opacity = '1';
          el.style.filter = 'blur(0px)';
        }
      });
      return;
    }

    let rafId = 0;
    const updateFocus = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      for (let i = 0; i < itemRefs.current.length; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const centerNorm = (rect.top + rect.height * 0.5) / vh;
        if (centerNorm <= FOCUS_BOTTOM) {
          el.style.opacity = '1';
          el.style.filter = 'blur(0px)';
        } else {
          const raw = (centerNorm - FOCUS_BOTTOM) / (FADE_END - FOCUS_BOTTOM);
          const t = Math.min(1, Math.max(0, raw));
          const eased = t * t * (3 - 2 * t);
          el.style.opacity = (1 - eased * 0.9).toFixed(3);
          el.style.filter = `blur(${(eased * 4.5).toFixed(2)}px)`;
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFocus);
    };
    updateFocus();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [disciplines.length]);

  const scrollToContact = (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: '#contact' } }));
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!about && !profile) return null;

  return (
    <section
      id="about"
      className="relative w-full bg-[#F4F1EA] text-[#141414] border-t border-[rgba(20,20,20,0.08)] px-6 md:px-12 lg:px-16"
    >
      <div className="max-w-[1520px] mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
        {/* Left Column: Sticky Statement & Narrative */}
        <div className="md:col-span-6 md:sticky md:top-0 md:min-h-screen flex flex-col justify-center items-start md:items-end md:text-right pt-24 md:py-16">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#5E5A54] mb-3">
            01 // ABOUT &amp; PHILOSOPHY
          </span>
          <h2
            className="font-black uppercase text-[#2563EB] leading-[0.92] tracking-[-0.02em]"
            style={{
              fontFamily: "'Big Shoulders Display', Impact, sans-serif",
              fontSize: 'clamp(2.3rem, 3.6vw, 4rem)',
            }}
          >
            {about?.headline || 'ENGINEERING SCALABLE BACKENDS & MODERN WEB SYSTEMS'}
          </h2>

          <div className="mt-5 max-w-[560px] text-[15px] md:text-[17px] leading-[1.5] text-[#141414] font-body space-y-3">
            <FormattedText
              text={about?.background || profile?.summary}
              className="text-[15px] md:text-[17px] leading-[1.5] text-[#141414] space-y-2"
            />
            {about?.development_philosophy && (
              <p className="text-sm text-[#5E5A54] italic font-mono">{about.development_philosophy}</p>
            )}
          </div>

          {about?.show_verified_stats !== false && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-[540px]">
              <AnimatedStat value={stats.projectsCount || 0} label="Projects" />
              <AnimatedStat value={stats.skillsCount || 0} label="Skills" />
              <AnimatedStat value={stats.learningCount || 0} label="Exploring" />
              <AnimatedStat value={stats.certificationsCount || 0} label="Credentials" />
            </div>
          )}

          <a
            href="#contact"
            onClick={scrollToContact}
            className="mt-7 font-mono text-xs md:text-[13.5px] tracking-[0.14em] uppercase text-[#2563EB] hover:text-[#141414] transition-colors font-semibold"
          >
            [ PUT ME TO WORK ]
          </a>
        </div>

        {/* Right Column: Monumental Scroll-Driven Discipline Stack */}
        <div
          className="md:col-span-6 flex flex-col items-start gap-2 md:gap-2.5 pt-4 pb-24 md:pt-[48vh] md:pb-[50vh] select-none"
          style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
        >
          {disciplines.map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="flex flex-col items-start font-black leading-[0.84] tracking-[-0.015em] uppercase text-[#141414] will-change-[opacity,filter]"
              style={{ fontSize: 'clamp(3.2rem, 6.8vw, 7rem)' }}
            >
              {idx === 0 ? renderWithAccentDot(label) : label}
            </div>
          ))}
        </div>
      </div>

      {/* Education Sub-Grid if populated by Admin */}
      {education.length > 0 && (
        <div id="education" className="max-w-6xl mx-auto py-16 border-t border-[rgba(20,20,20,0.08)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <h3
              className="font-black text-4xl sm:text-6xl uppercase tracking-tight text-[#141414]"
              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
            >
              EDUCATIONAL <span className="text-[#2563EB]">JOURNEY</span>.
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {education.map((edu, index) => (
              <motion.div
                key={edu.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="border border-[rgba(20,20,20,0.1)] bg-white rounded-2xl p-6 sm:p-8 hover:border-[#2563EB]/60 hover:shadow-[0_14px_34px_rgba(20,20,20,0.08)] transition-all"
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#2563EB] uppercase font-semibold">
                    <GraduationCap size={14} />
                    <span>{edu.degree}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#5E5A54] flex items-center gap-1">
                    <Calendar size={12} className="text-[#2563EB]" />
                    {edu.start_date?.slice(0, 4)} — {edu.is_current ? 'Present' : edu.end_date?.slice(0, 4)}
                  </span>
                </div>
                <h4 className="font-heading font-bold text-2xl uppercase text-[#141414]">{edu.institution}</h4>
                {edu.field_of_study && <p className="font-mono text-xs text-[#5E5A54] mt-1">{edu.field_of_study}</p>}
                {edu.description && (
                  <p className="font-mono text-xs text-[#5E5A54] mt-4 border-l border-[rgba(20,20,20,0.14)] pl-3 leading-relaxed">
                    {edu.description}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
