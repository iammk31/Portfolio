import React from 'react';
import { motion } from 'framer-motion';
import { Milestone } from 'lucide-react';

export function TimelineSection({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <section id="timeline" className="py-20 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Milestones</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            Development Journey
          </h2>
        </div>

        <div className="relative pl-8 border-l border-violet-500/30 space-y-6">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="relative glass-panel rounded-2xl p-5 border border-white/10"
            >
              <span className="absolute -left-[41px] top-5 w-4 h-4 rounded-full bg-violet-600 ring-4 ring-obsidian border border-violet-300" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Milestone className="w-4 h-4 text-violet-400" />
                  <h3 className="font-semibold text-white">{item.title}</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {item.date_label || item.event_date?.slice(0, 10) || item.milestone_type}
                </span>
              </div>
              {item.organization && <p className="text-xs text-blue-300 mt-1">{item.organization}</p>}
              {item.description && <p className="text-sm text-slate-300 mt-2">{item.description}</p>}
              {(item.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {item.tags.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-white/5 text-[11px] font-mono text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
