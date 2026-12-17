import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Search, Cpu } from 'lucide-react';
import { IconResolver } from '../common/IconResolver';

export function SkillsSection({ categories = [], skills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const catMatch = selectedCategory === 'ALL' || s.category_id === selectedCategory;
      const q = search.trim().toLowerCase();
      const textMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.category_name || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [skills, selectedCategory, search]);

  return (
    <section
      id="skills"
      className="relative w-full bg-[#F4F1EA] text-[#141414] py-20 md:py-28 px-6 md:px-16 flex flex-col justify-center"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2
              className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86]"
              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
            >
              TECHNICAL <span className="text-[#2563EB]">SKILLS</span>.
            </h2>
            <p className="font-mono text-xs sm:text-sm text-[#5E5A54] max-w-xl mt-3">
              Core languages, frameworks, databases, microservices, and cloud infrastructure used across production systems.
            </p>
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-[#5E5A54] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter skills..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[rgba(20,20,20,0.14)] font-mono text-xs text-[#141414] placeholder-[#5E5A54]/70 focus:outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 border border-[rgba(20,20,20,0.12)] bg-white p-1.5 font-mono text-xs rounded-xl mb-10 w-fit">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg transition-colors uppercase flex items-center gap-1.5 ${
              selectedCategory === 'ALL'
                ? 'bg-[#2563EB] text-white font-bold shadow-sm'
                : 'text-[#5E5A54] hover:text-[#141414]'
            }`}
          >
            <Cpu size={12} />
            <span>ALL ({skills.length})</span>
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors uppercase flex items-center gap-1.5 ${
                  active ? 'bg-[#2563EB] text-white font-bold shadow-sm' : 'text-[#5E5A54] hover:text-[#141414]'
                }`}
              >
                <IconResolver name={cat.icon_name} className="w-3 h-3" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${search}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
          >
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                title={skill.description || skill.name}
                className="group relative border border-[rgba(20,20,20,0.08)] bg-white rounded-xl p-5 flex flex-col items-center justify-center gap-3 hover:border-[#2563EB]/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(20,20,20,0.08)] transition-all duration-200"
              >
                <ArrowUpRight
                  size={12}
                  className="absolute top-3 right-3 text-[#5E5A54]/40 group-hover:text-[#2563EB] transition-colors"
                />

                <div className="w-10 h-10 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] flex items-center justify-center text-[#141414] group-hover:text-[#2563EB] group-hover:scale-110 transition-all duration-200">
                  {skill.icon_url ? (
                    <img src={skill.icon_url} alt={skill.name} className="w-6 h-6 object-contain" loading="lazy" />
                  ) : (
                    <IconResolver name={skill.icon_name} className="w-5 h-5" />
                  )}
                </div>

                <div className="text-center w-full">
                  <span className="font-mono text-xs font-semibold text-[#141414] group-hover:text-[#2563EB] transition-colors block truncate">
                    {skill.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#5E5A54]/85 uppercase tracking-wider block mt-0.5 truncate">
                    {skill.category_name || skill.status}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
