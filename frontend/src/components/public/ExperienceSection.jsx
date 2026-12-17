import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Building2, CheckCircle2 } from 'lucide-react';

export function ExperienceSection({ experiences = [], previewMode = false }) {
  if (experiences.length === 0 && !previewMode) return null;

  return (
    <section
      id="experience"
      className="relative w-full bg-[#ECE8DF] text-[#141414] py-20 md:py-28 px-6 md:px-16"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 max-w-6xl mx-auto">
        <h2
          className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86]"
          style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
        >
          WORK <span className="text-[#2563EB]">EXPERIENCE</span>.
        </h2>
        <p className="font-mono text-xs sm:text-sm text-[#5E5A54] max-w-md">
          Engineering full-stack applications, scalable REST APIs, microservices, and multi-tenant backend architectures.
        </p>
      </div>

      {experiences.length === 0 ? (
        <div className="max-w-4xl mx-auto border border-dashed border-[rgba(20,20,20,0.2)] bg-white/70 rounded-2xl p-8 text-center font-mono text-xs text-[#5E5A54]">
          No published experience records yet. Add verified career history in Admin Dashboard → Experience Management.
        </div>
      ) : (
        <div className="relative max-w-5xl mx-auto">
          <div className="absolute top-0 bottom-0 left-4 md:left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-[#2563EB] via-[#2563EB]/40 to-transparent pointer-events-none" />

          <div className="space-y-14">
            {experiences.map((exp, index) => {
              const isEven = index % 2 === 0;
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.1 }}
                  className={`relative flex flex-col md:flex-row gap-8 items-start ${isEven ? 'md:flex-row-reverse' : ''}`}
                >
                  <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full border-2 border-[#2563EB] bg-[#ECE8DF] flex items-center justify-center z-10 shadow-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                  </div>

                  <div className="ml-12 md:ml-0 md:w-[45%] border border-[rgba(20,20,20,0.1)] p-6 sm:p-8 bg-white rounded-2xl transition-all duration-300 group hover:border-[#2563EB]/60 hover:shadow-[0_14px_34px_rgba(20,20,20,0.08)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(20,20,20,0.08)] pb-3 mb-4 font-mono text-[11px]">
                      <span className="text-[#141414] font-semibold tracking-wider flex items-center gap-1.5">
                        <Building2 size={13} className="text-[#2563EB]" />
                        {exp.company_name}
                      </span>
                      <span className="text-[#5E5A54] flex items-center gap-1.5">
                        <Calendar size={12} className="text-[#2563EB]" />
                        {exp.start_date?.slice(0, 7)} — {exp.is_current ? 'Present' : exp.end_date?.slice(0, 7) || ''}
                      </span>
                    </div>

                    <h3
                      className="font-bold text-3xl text-[#141414] tracking-tight uppercase group-hover:text-[#2563EB] transition-colors"
                      style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
                    >
                      {exp.job_title}
                    </h3>

                    {exp.location && (
                      <div className="font-mono text-[11px] text-[#5E5A54] flex items-center gap-1.5 mt-1.5 mb-4">
                        <MapPin size={12} className="text-[#2563EB]" />
                        <span>{exp.location}</span>
                      </div>
                    )}

                    {exp.description && (
                      <p className="font-mono text-xs text-[#5E5A54] leading-relaxed border-l border-[rgba(20,20,20,0.14)] pl-3 mb-4">
                        {exp.description}
                      </p>
                    )}

                    {(exp.responsibilities || []).length > 0 && (
                      <div className="space-y-1.5 mb-4 font-mono text-xs text-[#5E5A54]">
                        {exp.responsibilities.map((r, i) => (
                          <p key={i} className="border-l border-[rgba(20,20,20,0.14)] pl-3">
                            {r}
                          </p>
                        ))}
                      </div>
                    )}

                    {(exp.achievements || []).length > 0 && (
                      <div className="mb-4 pt-3 border-t border-[rgba(20,20,20,0.08)]">
                        <div className="font-mono text-[10px] tracking-wider uppercase text-[#2563EB] mb-2 flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 size={11} /> Key Achievements
                        </div>
                        <div className="space-y-1">
                          {exp.achievements.map((ach, i) => (
                            <div key={i} className="font-mono text-[11px] text-[#141414]/85">
                              • {ach}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(exp.technologies || []).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgba(20,20,20,0.08)]">
                        {exp.technologies.map((tech, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] rounded-md font-mono text-[10px] text-[#141414]/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="hidden md:block md:w-[45%]" />
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
