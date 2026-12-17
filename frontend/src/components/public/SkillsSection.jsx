import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { IconResolver } from '../common/IconResolver';

const STATUS_BADGE = {
  core: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  proficient: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  learning: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  exploring: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export function SkillsSection({ categories = [], skills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const catMatch = selectedCategory === 'all' || s.category_id === selectedCategory;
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
    <section id="skills" className="py-20 sm:py-24 bg-slate-950/35 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Technical Skills</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Technologies &amp; Engineering Stack
            </h2>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter technologies..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
              selectedCategory === 'all'
                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            All ({skills.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <IconResolver name={cat.icon_name} className="w-3.5 h-3.5" />
              {cat.name}
            </button>
          ))}
        </div>

        {filteredSkills.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No matching technologies found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSkills.map((skill, idx) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                whileHover={{ y: -4 }}
                className="group glass-panel rounded-2xl p-5 border border-white/10 hover:border-blue-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-blue-500/30 flex items-center justify-center text-blue-300 group-hover:scale-110 transition-transform">
                        {skill.icon_url ? (
                          <img src={skill.icon_url} alt={skill.name} className="w-5 h-5 object-contain" />
                        ) : (
                          <IconResolver name={skill.icon_name} className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-sm">{skill.name}</h3>
                        <p className="text-[11px] text-slate-400">{skill.category_name}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase border ${
                        STATUS_BADGE[skill.status] || STATUS_BADGE.proficient
                      }`}
                    >
                      {skill.status}
                    </span>
                  </div>

                  {skill.description && (
                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">{skill.description}</p>
                  )}
                </div>

                {(skill.proficiency_level || skill.experience_years) && (
                  <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      {skill.experience_years ? <span>{skill.experience_years} yrs</span> : <span />}
                      {skill.proficiency_level ? <span>{skill.proficiency_level}%</span> : null}
                    </div>
                    {skill.proficiency_level && (
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                          style={{ width: `${skill.proficiency_level}%` }}
                        />
                      </div>
                    )}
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
