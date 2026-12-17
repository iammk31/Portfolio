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
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.28) }}
      className="group bg-white rounded-2xl border border-[rgba(20,20,20,0.1)] hover:border-[#2563EB]/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(20,20,20,0.08)]"
    >
      <div>
        <Link to={detailPath} className="block relative aspect-[16/10] bg-[#0f172a] overflow-hidden border-b border-[rgba(20,20,20,0.08)]">
          {project.thumbnail_url ? (
            <img
              src={project.thumbnail_url}
              alt={project.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full relative flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 group-hover:scale-105 transition-transform duration-500">
              <div
                className="w-24 h-24 rounded-full blur-2xl opacity-35 absolute"
                style={{ backgroundColor: project.category_color || '#2563EB' }}
              />
              {project.logo_url ? (
                <img src={project.logo_url} alt={project.name} className="w-12 h-12 object-contain relative z-10 mb-2" />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center relative z-10 mb-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                </div>
              )}
              <span
                className="relative z-10 font-black uppercase text-2xl text-white text-center tracking-tight"
                style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
              >
                {project.name}
              </span>
              <span className="relative z-10 text-[11px] font-mono text-slate-300 text-center mt-0.5">{project.tagline}</span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {project.category_name && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#F4F1EA]/95 text-[#141414] border border-[rgba(20,20,20,0.12)]">
                {project.category_name}
              </span>
            )}
            {!project.is_published && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-400 text-[#141414] font-bold">
                DRAFT
              </span>
            )}
          </div>

          {project.is_featured && (
            <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#2563EB] text-white inline-flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              Featured
            </div>
          )}
        </Link>

        <div className="p-5 sm:p-6 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                to={detailPath}
                className="font-black text-2xl uppercase tracking-tight text-[#141414] group-hover:text-[#2563EB] transition-colors block leading-none"
                style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
              >
                {project.name}
              </Link>
              <p className="text-xs font-mono text-[#2563EB] mt-1">{project.tagline}</p>
            </div>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F4F1EA] text-[#5E5A54] border border-[rgba(20,20,20,0.1)] shrink-0">
              {project.status?.replace('_', ' ')}
            </span>
          </div>

          <p className="text-xs font-mono text-[#5E5A54] leading-relaxed line-clamp-3">{project.short_description}</p>

          {(project.technologies || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.technologies.slice(0, 5).map((tech) => (
                <span
                  key={tech.id}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#F4F1EA] text-[#141414] border border-[rgba(20,20,20,0.08)]"
                >
                  {tech.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[rgba(20,20,20,0.08)] bg-[#FAF8F3] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {githubLink && (
            <a
              href={githubLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white hover:border-[#141414] text-[#141414] border border-[rgba(20,20,20,0.15)] transition-colors"
              title="GitHub Repository"
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          )}
          {liveLink && (
            <a
              href={liveLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white hover:border-[#2563EB] hover:text-[#2563EB] text-[#141414] border border-[rgba(20,20,20,0.15)] transition-colors"
              title="Live Demo"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <Link
          to={detailPath}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] group-hover:bg-[#2563EB] px-4 py-1.5 font-mono text-[11px] font-semibold text-[#F4F1EA] transition-colors"
        >
          Inspect Case
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.article>
  );
}
