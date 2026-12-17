import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Layers, Target, Sparkles, GraduationCap, Code2 } from 'lucide-react';
import { FormattedText } from '../common/RichTextEditor';

function AnimatedCounter({ value, label }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setCount(0);
      return;
    }
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="glass-panel rounded-2xl p-5 border border-white/10 text-center">
      <div className="font-display text-3xl sm:text-4xl font-extrabold gradient-text">{count}</div>
      <div className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">{label}</div>
    </div>
  );
}

export function AboutSection({ about, profile, education = [], stats = {} }) {
  if (!about && !profile) return null;

  const cards = [
    { title: 'Development Journey', content: about?.journey, Icon: Compass, color: 'text-blue-400' },
    { title: 'Professional Background', content: about?.background || profile?.summary, Icon: Code2, color: 'text-cyan-400' },
    { title: 'Areas of Expertise', content: about?.areas_of_expertise, Icon: Layers, color: 'text-violet-400' },
    { title: 'Engineering Interests', content: about?.engineering_interests, Icon: Sparkles, color: 'text-emerald-400' },
    { title: 'Development Philosophy', content: about?.development_philosophy, Icon: Target, color: 'text-amber-400' },
    { title: 'Career Goals', content: about?.career_goals, Icon: Target, color: 'text-pink-400' },
  ].filter((c) => Boolean(c.content));

  return (
    <section id="about" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="max-w-3xl mb-12"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-blue-400">About Me</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            {about?.headline || 'Engineering Software Systems End-to-End'}
          </h2>
        </motion.div>

        {/* Verified Portfolio Statistics */}
        {about?.show_verified_stats !== false && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <AnimatedCounter value={stats.projectsCount || 0} label="Published Projects" />
            <AnimatedCounter value={stats.skillsCount || 0} label="Technical Skills" />
            <AnimatedCounter value={stats.learningCount || 0} label="Active Learning Topics" />
            <AnimatedCounter value={stats.certificationsCount || 0} label="Certifications & Awards" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map(({ title, content, Icon, color }, idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: idx * 0.05 }}
              className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-blue-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="font-display font-semibold text-white text-base">{title}</h3>
              </div>
              <FormattedText text={content} className="text-sm text-slate-300 leading-relaxed space-y-1.5" />
            </motion.div>
          ))}
        </div>

        {/* Education (shown only when Admin populates Education records) */}
        {education.length > 0 && (
          <div className="mt-12">
            <h3 className="font-display text-xl font-bold text-white flex items-center gap-2.5 mb-5">
              <GraduationCap className="w-5 h-5 text-blue-400" />
              Education
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {education.map((edu) => (
                <div key={edu.id} className="glass-panel rounded-2xl p-5 border border-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-white">{edu.degree}</h4>
                      <p className="text-sm text-blue-300">{edu.institution}</p>
                      {edu.field_of_study && <p className="text-xs text-slate-400 mt-0.5">{edu.field_of_study}</p>}
                    </div>
                    <span className="text-xs font-mono text-slate-400 shrink-0">
                      {edu.start_date ? edu.start_date.slice(0, 4) : ''} — {edu.is_current ? 'Present' : edu.end_date ? edu.end_date.slice(0, 4) : ''}
                    </span>
                  </div>
                  {edu.description && <p className="text-sm text-slate-300 mt-3">{edu.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
