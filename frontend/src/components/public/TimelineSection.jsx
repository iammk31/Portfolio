import React from 'react';
import { motion } from 'framer-motion';
import { Milestone } from 'lucide-react';

export function TimelineSection({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <section id="timeline" className="relative w-full bg-[#F4F1EA] text-[#141414] py-20 md:py-28 px-6 md:px-16">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#2563EB] block mb-2">MILESTONES</span>
          <h2
            className="font-black text-5xl sm:text-7xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86]"
            style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
          >
            DEVELOPMENT <span className="text-[#2563EB]">JOURNEY</span>.
          </h2>
        </div>

        <div className="relative pl-8 border-l-2 border-[#2563EB]/30 space-y-6">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="relative bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)]"
            >
              <span className="absolute -left-[41px] top-6 w-4 h-4 rounded-full bg-[#2563EB] ring-4 ring-[#F4F1EA]" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Milestone className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="font-semibold text-[#141414]">{item.title}</h3>
                </div>
                <span className="text-xs font-mono text-[#5E5A54]">
                  {item.date_label || item.event_date?.slice(0, 10) || item.milestone_type}
                </span>
              </div>
              {item.organization && <p className="text-xs font-mono text-[#2563EB] mt-1">{item.organization}</p>}
              {item.description && <p className="text-xs font-mono text-[#5E5A54] mt-2 leading-relaxed">{item.description}</p>}
              {(item.tags || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {item.tags.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] text-[10px] font-mono text-[#141414]">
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
