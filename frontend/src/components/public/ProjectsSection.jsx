import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, FolderGit2 } from 'lucide-react';
import { ProjectCard } from './ProjectCard';

export function ProjectsSection({ projects = [], categories = [], previewMode = false }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (onlyFeatured && !p.is_featured) return false;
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
  }, [projects, selectedCategory, onlyFeatured, search]);

  return (
    <section id="projects" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-blue-400">
              Engineering Showcase
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Projects &amp; System Case Studies
            </h2>
            <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
              Full-stack applications, enterprise platforms, verification systems, and backend architectures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects or tech..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => setOnlyFeatured((f) => !f)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                onlyFeatured
                  ? 'bg-violet-600 border-violet-500 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              Featured Only
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              selectedCategory === 'all'
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            All Projects ({projects.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/10">
            <FolderGit2 className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-300 font-medium">No projects match the current filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} previewMode={previewMode} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass-panel hover:bg-white/10 border border-white/15 text-sm font-semibold text-white transition-all"
          >
            Open Full Projects Directory
            <ArrowRight className="w-4 h-4 text-blue-400" />
          </Link>
        </div>
      </div>
    </section>
  );
}
