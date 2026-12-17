import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Search } from 'lucide-react';
import { ProjectBinder } from './ProjectBinder';
import { ProjectCard } from './ProjectCard';

export function ProjectsSection({ projects = [], categories = [], previewMode = false }) {
  const navigate = useNavigate();
  const [showArchive, setShowArchive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.tagline || '').toLowerCase().includes(q) ||
        (p.short_description || '').toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.name.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, search]);

  const handleProjectClick = (project) => {
    const path = previewMode ? `/projects/${project.slug}?preview=true` : `/projects/${project.slug}`;
    navigate(path);
  };

  const skipToNext = () => {
    const target = document.getElementById('currently-working') || document.getElementById('learning') || document.getElementById('certification') || document.getElementById('contact');
    if (target) {
      window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: `#${target.id}`, duration: 1.2 } }));
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="projects" className="relative w-full bg-[#ECE8DF] text-[#141414]">
      <div className="max-w-6xl mx-auto px-6 md:px-16 pt-16 md:pt-24 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#2563EB] block mb-2">
            CASE DOSSIER // SHIPPED SYSTEMS
          </span>
          <h2
            className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.86]"
            style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
          >
            SHIPPED <span className="text-[#2563EB]">SYSTEMS</span>.
          </h2>
          <p className="font-mono text-xs sm:text-sm text-[#5E5A54] max-w-xl mt-4 leading-relaxed">
            Full-stack applications, enterprise workflows, AI platforms, and distributed backends—scroll or drag to flip through the 3D dossier, or open the full archive.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowArchive((prev) => !prev)}
          className="self-start md:self-end inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[rgba(20,20,20,0.16)] bg-white/85 hover:bg-[#141414] hover:text-[#F4F1EA] text-[#141414] font-mono text-xs uppercase tracking-wider transition-colors"
        >
          <Layers size={14} className="text-[#2563EB]" />
          <span>{showArchive ? 'Back to 3D Binder' : `All Projects (${projects.length})`}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {showArchive ? (
          <motion.div
            key="archive"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="max-w-6xl mx-auto px-6 md:px-16 py-10 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-full font-mono text-xs border transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#141414] border-[rgba(20,20,20,0.14)]'
                  }`}
                >
                  All ({projects.length})
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full font-mono text-xs border transition-colors ${
                      selectedCategory === c.id
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white text-[#141414] border-[rgba(20,20,20,0.14)]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#5E5A54] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-[rgba(20,20,20,0.14)] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p, idx) => (
                <ProjectCard key={p.id} project={p} index={idx} previewMode={previewMode} />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="binder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ProjectBinder
              projects={projects}
              allCount={projects.length}
              onProjectClick={handleProjectClick}
              onOpenArchive={() => setShowArchive(true)}
              onSkipSection={skipToNext}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
