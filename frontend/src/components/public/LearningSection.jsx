import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { IconResolver } from '../common/IconResolver';

export function LearningSection({ topics = [] }) {
  if (topics.length === 0) return null;

  return (
    <section id="learning" className="relative w-full bg-[#ECE8DF] text-[#141414] py-20 md:py-28 px-6 md:px-16">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#2563EB] block mb-2">
              CONTINUOUS EXPLORATION
            </span>
            <h2
              className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86]"
              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
            >
              ALWAYS LEARNING. <span className="text-[#2563EB]">ALWAYS BUILDING.</span>
            </h2>
          </div>
          <p className="font-mono text-xs sm:text-sm text-[#5E5A54] max-w-md">
            Distributed messaging, caching architectures, enterprise Java services, cloud infrastructure, and applied AI.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic, idx) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="group bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.08)] hover:border-[#2563EB]/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(20,20,20,0.07)] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] flex items-center justify-center text-[#2563EB]">
                    <IconResolver name={topic.icon_name} className="w-5 h-5" fallback="BookOpen" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#F4F1EA] text-[#141414] border border-[rgba(20,20,20,0.1)]">
                    {topic.learning_status?.replace('_', ' ')}
                  </span>
                </div>

                <h3
                  className="font-bold text-2xl uppercase text-[#141414] mt-4 group-hover:text-[#2563EB] transition-colors"
                  style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
                >
                  {topic.topic_name}
                </h3>
                {topic.description && (
                  <p className="font-mono text-xs text-[#5E5A54] mt-2 leading-relaxed">{topic.description}</p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[rgba(20,20,20,0.08)] space-y-2">
                <div className="flex justify-between text-[11px] font-mono text-[#5E5A54]">
                  <span>Progress</span>
                  <span className="text-[#141414] font-semibold">{topic.progress_percentage}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#ECE8DF] overflow-hidden">
                  <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${topic.progress_percentage}%` }} />
                </div>
                {Array.isArray(topic.related_resources) && topic.related_resources.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {topic.related_resources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#2563EB] hover:underline"
                      >
                        {res.title}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
