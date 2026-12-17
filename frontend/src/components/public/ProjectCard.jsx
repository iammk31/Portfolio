import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, ExternalLink, Star, Layers } from 'lucide-react';

export function ProjectCard({ project, index = 0, previewMode = false }) {
  const liveLink = (project.links || []).find((l) => l.link_type === 'live' || l.link_type === 'demo');
  const githubLink = (project.links || []).find((l) => l.link_type?.startsWith('github'));
  const detailPath = previewMode ? `/projects/${project.slug}?preview=true` : `/projects/${project.slug}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.35) }}
      className="group glass-panel rounded-2xl border border-white/10 hover:border-blue-500/40 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10"
    >
      <div>
        {/* Thumbnail / Visual Header */}
        <Link to={detailPath} className="block relative aspect-[16/9] bg-slate-950 overflow-hidden border-b border-white/10">
          {project.thumbnail_url ? (
            <img
              src={project.thumbnail_url}
              alt={project.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full relative flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 bg-grid-pattern bg-[size:24px_24px] group-hover:scale-105 transition-transform duration-500">
              <div
                className="w-24 h-24 rounded-full blur-2xl opacity-30 absolute"
                style={{ backgroundColor: project.category_color || '#3b82f6' }}
              />
              {project.logo_url ? (
                <img src={project.logo_url} alt={project.name} className="w-14 h-14 object-contain relative z-10 mb-2" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center relative z-10 mb-2">
                  <Layers className="w-6 h-6 text-blue-400" />
                </div>
              )}
              <span className="relative z-10 font-display font-bold text-lg text-white/90 text-center">
                {project.name}
              </span>
              <span className="relative z-10 text-xs font-mono text-slate-400 text-center mt-0.5">
                {project.tagline}
              </span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {project.category_name && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-obsidian/80 backdrop-blur-md text-slate-200 border border-white/15">
                {project.category_name}
              </span>
            )}
            {!project.is_published && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                DRAFT
              </span>
            )}
          </div>

          {project.is_featured && (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-600/90 backdrop-blur-md text-white inline-flex items-center gap-1 shadow-lg">
              <Star className="w-3 h-3 fill-current" />
              Featured
            </div>
          )}
        </Link>

        {/* Body */}
        <div className="p-6 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link to={detailPath} className="font-display text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                {project.name}
              </Link>
              <p className="text-xs font-mono text-violet-300 mt-0.5">{project.tagline}</p>
            </div>
            <span className="text-[11px] font-mono capitalize px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10 shrink-0">
              {project.status?.replace('_', ' ')}
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
            {project.short_description}
          </p>

          {(project.technologies || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.technologies.slice(0, 6).map((tech) => (
                <span
                  key={tech.id}
                  className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-slate-900/90 text-slate-300 border border-white/10"
                >
                  {tech.name}
                </span>
              ))}
              {project.technologies.length > 6 && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono text-slate-400">
                  +{project.technologies.length - 6}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-white/10 bg-slate-950/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {githubLink && (
            <a
              href={githubLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
              title="GitHub Repository"
            >
              <Github className="w-4 h-4" />
            </a>
          )}
          {liveLink && (
            <a
              href={liveLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
              title="Live Demo"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <Link
          to={detailPath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
        >
          View Case Study
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </motion.article>
  );
}
