import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, Calendar, ExternalLink } from 'lucide-react';

export function ExperienceSection({ experiences = [], previewMode = false }) {
  if (experiences.length === 0 && !previewMode) return null;

  return (
    <section id="experience" className="py-20 sm:py-24 bg-slate-950/35 border-y border-white/5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Career Timeline</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            Professional Experience
          </h2>
        </div>

        {experiences.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 border border-dashed border-white/15 text-center text-sm text-slate-400">
            No published experience records yet. Add verified career history in Admin Dashboard → Experience Management.
          </div>
        ) : (
          <div className="relative pl-8 border-l border-blue-500/30 space-y-8">
            {experiences.map((exp, idx) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: idx * 0.08 }}
                className="relative glass-panel rounded-2xl p-6 border border-white/10"
              >
                <span className="absolute -left-[41px] top-6 w-4 h-4 rounded-full bg-blue-600 ring-4 ring-obsidian border border-blue-300" />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{exp.job_title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-blue-300 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4" />
                        {exp.company_name}
                      </span>
                      {exp.company_url && (
                        <a href={exp.company_url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {exp.location && (
                        <span className="inline-flex items-center gap-1 text-slate-400 text-xs">
                          <MapPin className="w-3.5 h-3.5" />
                          {exp.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white/5 border border-white/10 text-slate-300">
                    <Calendar className="w-3.5 h-3.5 text-violet-400" />
                    {exp.start_date?.slice(0, 7)} — {exp.is_current ? 'Present' : exp.end_date?.slice(0, 7) || ''}
                  </span>
                </div>

                {exp.description && <p className="text-sm text-slate-300 mt-4 leading-relaxed">{exp.description}</p>}

                {(exp.responsibilities || []).length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-mono uppercase text-slate-400 mb-2">Responsibilities</p>
                    <ul className="space-y-1.5">
                      {exp.responsibilities.map((r, i) => (
                        <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(exp.achievements || []).length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-mono uppercase text-slate-400 mb-2">Key Achievements</p>
                    <ul className="space-y-1.5">
                      {exp.achievements.map((a, i) => (
                        <li key={i} className="text-sm text-emerald-200/90 flex items-start gap-2">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(exp.technologies || []).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-1.5">
                    {exp.technologies.map((t, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-slate-900 text-blue-300 border border-white/10">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
