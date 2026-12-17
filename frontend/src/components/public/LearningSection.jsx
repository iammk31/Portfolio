import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { IconResolver } from '../common/IconResolver';

const STATUS_STYLE = {
  exploring: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  in_progress: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  practicing: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export function LearningSection({ topics = [] }) {
  if (topics.length === 0) return null;

  return (
    <section id="learning" className="py-20 sm:py-24 bg-slate-950/35 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-widest text-violet-400">Continuous Growth</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            Always Learning. Always Building.
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
            Technologies, distributed systems patterns, and engineering subjects I am actively exploring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic, idx) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: idx * 0.05 }}
              className="glass-panel rounded-2xl p-6 border border-white/10 hover:border-violet-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                    <IconResolver name={topic.icon_name} className="w-5 h-5" fallback="BookOpen" />
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase border ${
                      STATUS_STYLE[topic.learning_status] || STATUS_STYLE.exploring
                    }`}
                  >
                    {topic.learning_status?.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-white mt-4">{topic.topic_name}</h3>
                {topic.description && (
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{topic.description}</p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-2.5">
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span>Progress</span>
                  <span className="text-white">{topic.progress_percentage}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                    style={{ width: `${topic.progress_percentage}%` }}
                  />
                </div>
                {Array.isArray(topic.related_resources) && topic.related_resources.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {topic.related_resources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-blue-300 hover:text-blue-200"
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
