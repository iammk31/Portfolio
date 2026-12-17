import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, FolderGit2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Navbar } from '../../components/public/Navbar';
import { Footer } from '../../components/public/Footer';
import { ProjectCard } from '../../components/public/ProjectCard';

export function ProjectsArchivePage() {
  const { data, loading, previewMode } = usePortfolio();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('order');

  const projects = data?.projects || [];
  const categories = data?.projectCategories || [];

  const filtered = useMemo(() => {
    const list = projects.filter((p) => {
      if (categoryId !== 'all' && p.category_id !== categoryId) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.tagline || '').toLowerCase().includes(q) ||
        (p.short_description || '').toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.name.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'views') return [...list].sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
    if (sortBy === 'featured') return [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    return list;
  }, [projects, categoryId, statusFilter, search, sortBy]);

  return (
    <div className="min-h-screen bg-obsidian flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Portfolio
        </Link>

        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Case Study Directory</span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mt-2">All Engineering Projects</h1>
          <p className="text-slate-400 mt-2 max-w-2xl">
            Complete catalog of software platforms, distributed systems, and full-stack applications.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4 border border-white/10 mb-8 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name, domain, or technology..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="prototype">Prototype</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white"
            >
              <option value="order">Default Order</option>
              <option value="featured">Featured First</option>
              <option value="name">Name (A-Z)</option>
              <option value="views">Most Viewed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400">Loading projects...</div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/10">
            <FolderGit2 className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-300">No projects match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p, idx) => (
              <ProjectCard key={p.id} project={p} index={idx} previewMode={previewMode} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
