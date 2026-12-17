import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Wrench, AlertCircle, Calendar, CheckCircle2 } from 'lucide-react';

export function CurrentlyWorkingSection({ updates = [] }) {
  if (updates.length === 0) return null;

  const active = updates.find((u) => u.is_active) || updates[0];
  const others = updates.filter((u) => u.id !== active.id);

  return (
    <section id="currently-working" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Live Engineering Log
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            What I&apos;m Building Right Now
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel rounded-3xl p-6 sm:p-8 border border-emerald-500/25 shadow-2xl shadow-emerald-500/5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 mb-3">
                <Activity className="w-3.5 h-3.5" />
                {active.progress_status || 'In Progress'}
              </div>
              <h3 className="font-display text-2xl font-bold text-white">{active.project_name}</h3>
              <p className="text-blue-300 font-medium mt-1">{active.activity_title}</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                Updated {active.latest_update_date?.slice(0, 10)}
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-white">{active.progress_percentage}%</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-5">
            <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden border border-white/5">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${active.progress_percentage}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-blue-500 to-violet-500"
              />
            </div>
          </div>

          {active.description && (
            <p className="text-slate-300 mt-5 leading-relaxed text-sm sm:text-base">{active.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-white/10">
            <div>
              <h4 className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                Features Being Implemented
              </h4>
              <ul className="space-y-2">
                {(active.features_being_implemented || []).map((f, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5 mb-3">
                <Wrench className="w-4 h-4 text-violet-400" />
                Technologies Used
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(active.technologies || []).map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-900 text-slate-200 border border-white/10">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5 mb-3">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                Current Engineering Challenges
              </h4>
              <ul className="space-y-2">
                {(active.current_challenges || []).map((c, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {others.length > 0 && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {others.map((item) => (
              <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-400">{item.latest_update_date?.slice(0, 10)}</p>
                  <h4 className="font-semibold text-white mt-0.5">{item.project_name}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{item.activity_title}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-white/5 text-blue-300 border border-white/10 shrink-0">
                  {item.progress_percentage}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
