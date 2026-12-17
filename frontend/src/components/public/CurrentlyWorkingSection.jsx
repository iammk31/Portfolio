import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Wrench, AlertCircle, Calendar, CheckCircle2 } from 'lucide-react';

export function CurrentlyWorkingSection({ updates = [] }) {
  if (updates.length === 0) return null;

  const active = updates.find((u) => u.is_active) || updates[0];
  const others = updates.filter((u) => u.id !== active.id);

  return (
    <section id="currently-working" className="relative w-full bg-[#F4F1EA] text-[#141414] py-20 md:py-28 px-6 md:px-16">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#2563EB] inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
            Live Engineering Log
          </span>
          <h2
            className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86] mt-2"
            style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
          >
            WHAT I&apos;M <span className="text-[#2563EB]">BUILDING</span> RIGHT NOW.
          </h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[rgba(20,20,20,0.1)] shadow-[0_14px_34px_rgba(20,20,20,0.06)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgba(20,20,20,0.08)] pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono uppercase bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/25 mb-3">
                <Activity className="w-3.5 h-3.5" />
                {active.progress_status || 'In Progress'}
              </div>
              <h3
                className="font-black text-3xl sm:text-4xl uppercase text-[#141414]"
                style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
              >
                {active.project_name}
              </h3>
              <p className="font-mono text-xs sm:text-sm text-[#2563EB] mt-1">{active.activity_title}</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#5E5A54]">
                <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                Updated {active.latest_update_date?.slice(0, 10)}
              </div>
              <div
                className="mt-1 font-black text-4xl text-[#141414]"
                style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
              >
                {active.progress_percentage}%
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="h-2.5 rounded-full bg-[#ECE8DF] overflow-hidden border border-[rgba(20,20,20,0.08)]">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${active.progress_percentage}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                className="h-full rounded-full bg-[#2563EB]"
              />
            </div>
          </div>

          {active.description && (
            <p className="font-mono text-xs sm:text-sm text-[#5E5A54] mt-5 leading-relaxed">{active.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-[rgba(20,20,20,0.08)]">
            <div>
              <h4 className="text-[11px] font-mono uppercase text-[#141414] font-semibold flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                Features In Progress
              </h4>
              <ul className="space-y-2">
                {(active.features_being_implemented || []).map((f, i) => (
                  <li key={i} className="font-mono text-xs text-[#5E5A54] flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-mono uppercase text-[#141414] font-semibold flex items-center gap-1.5 mb-3">
                <Wrench className="w-4 h-4 text-[#2563EB]" />
                Active Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(active.technologies || []).map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#F4F1EA] text-[#141414] border border-[rgba(20,20,20,0.1)]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-mono uppercase text-[#141414] font-semibold flex items-center gap-1.5 mb-3">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Engineering Focus
              </h4>
              <ul className="space-y-2">
                {(active.current_challenges || []).map((c, i) => (
                  <li key={i} className="font-mono text-xs text-[#5E5A54] flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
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
              <div key={item.id} className="bg-white rounded-2xl p-5 border border-[rgba(20,20,20,0.08)] flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono text-[#5E5A54]">{item.latest_update_date?.slice(0, 10)}</p>
                  <h4 className="font-semibold text-[#141414] mt-0.5">{item.project_name}</h4>
                  <p className="text-xs font-mono text-[#5E5A54] mt-0.5">{item.activity_title}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-[#F4F1EA] text-[#2563EB] border border-[rgba(20,20,20,0.1)] shrink-0">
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
