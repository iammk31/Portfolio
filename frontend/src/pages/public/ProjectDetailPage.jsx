import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Github,
  Layers,
  Server,
  Database,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  X,
} from 'lucide-react';
import { portfolioApi } from '../../api/portfolioApi';
import { Navbar } from '../../components/public/Navbar';
import { Footer } from '../../components/public/Footer';
import { FormattedText } from '../../components/common/RichTextEditor';
import { InteractiveArchitectureDiagram } from '../../components/common/InteractiveArchitectureDiagram';

const LAYER_LABELS = {
  frontend: 'Frontend Technologies',
  backend: 'Backend Technologies',
  database: 'Databases & Caching',
  architecture: 'Architecture & Messaging',
  tools: 'Tools & Integrations',
  hosting: 'Hosting & Deployment',
};

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    portfolioApi
      .getProject(slug, isPreview)
      .then((data) => {
        if (!active) return;
        setProject(data);
        document.title = `${data.name} — Case Study | Mohit Kumar`;
        if (!isPreview) {
          portfolioApi.trackAnalytics({
            event_type: 'project_view',
            path: `/projects/${slug}`,
            project_slug: slug,
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Project not found.');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug, isPreview]);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-slate-400 font-mono text-sm">
          Loading engineering case study...
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-2xl font-bold text-white">Project Not Found</h1>
          <p className="text-slate-400 mt-2">{error}</p>
          <Link to="/projects" className="mt-5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
            Browse All Projects
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const cs = project.case_study || {};
  const groupedTech = (project.technologies || []).reduce((acc, t) => {
    const layer = t.layer || 'backend';
    if (!acc[layer]) acc[layer] = [];
    acc[layer].push(t);
    return acc;
  }, {});

  const screenshots = (project.media || []).filter((m) => m.media_url);
  const diagrams = project.architecture_diagrams || [];

  return (
    <div className="min-h-screen bg-obsidian flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-12">
        <Link to="/projects" className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          Back to All Projects
        </Link>

        {/* Header Banner */}
        <header className="glass-panel rounded-3xl p-6 sm:p-10 border border-white/10 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {project.logo_url ? (
                <img src={project.logo_url} alt={project.name} className="w-16 h-16 rounded-2xl object-contain bg-slate-900 p-2 border border-white/10" />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600/25 to-violet-600/25 border border-blue-500/30 flex items-center justify-center">
                  <Layers className="w-7 h-7 text-blue-400" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {project.category_name && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      {project.category_name}
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono capitalize bg-white/5 text-slate-300 border border-white/10">
                    {project.status?.replace('_', ' ')}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">{project.name}</h1>
                <p className="text-violet-300 font-mono text-sm sm:text-base mt-1">{project.tagline}</p>
              </div>
            </div>

            {(project.start_date || project.completion_date) && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-300">
                <Calendar className="w-4 h-4 text-blue-400" />
                {project.start_date ? project.start_date.slice(0, 10) : 'Start'} →{' '}
                {project.completion_date ? project.completion_date.slice(0, 10) : 'Ongoing'}
              </div>
            )}
          </div>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">{project.short_description}</p>

          {(project.links || []).length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {project.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-blue-600 border border-white/15 hover:border-blue-500 text-white transition-all"
                >
                  {link.link_type?.startsWith('github') ? <Github className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {project.thumbnail_url && (
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
              <img src={project.thumbnail_url} alt={project.name} className="w-full max-h-[480px] object-cover" />
            </div>
          )}
        </header>

        {/* 1. Overview & Objectives */}
        {(cs.overview || project.detailed_description || cs.objectives) && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(cs.overview || project.detailed_description) && (
              <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">Project Overview</h2>
                <FormattedText text={cs.overview || project.detailed_description} />
              </div>
            )}
            {cs.objectives && (
              <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">Project Objectives</h2>
                <FormattedText text={cs.objectives} />
              </div>
            )}
          </section>
        )}

        {/* 2. My Role & Contribution + Responsibilities */}
        {(cs.my_role || cs.my_contribution || (cs.responsibilities || []).length > 0) && (
          <section className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-white">My Contribution</h2>
              {cs.my_role && (
                <span className="px-3 py-1 rounded-full text-xs font-mono bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  Role: {cs.my_role}
                </span>
              )}
            </div>
            {cs.my_contribution && <FormattedText text={cs.my_contribution} />}
            {(cs.responsibilities || []).length > 0 && (
              <div>
                <h3 className="text-xs font-mono uppercase text-slate-400 mb-3">Key Responsibilities</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {cs.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 3. Key Features Implemented */}
        {(cs.features_implemented || []).length > 0 && (
          <section className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Key Features Implemented</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cs.features_implemented.map((feat, idx) => (
                <div key={idx} className="rounded-xl bg-slate-900/70 border border-white/10 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-200">{feat}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. Technical Stack */}
        {Object.keys(groupedTech).length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Technical Stack</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(groupedTech).map(([layer, items]) => (
                <div key={layer} className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-blue-400">
                    {LAYER_LABELS[layer] || layer}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {items.map((t) => (
                      <span key={t.id} className="px-3 py-1 rounded-lg text-xs font-mono bg-slate-900 text-slate-200 border border-white/10">
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Architecture Diagrams */}
        {diagrams.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">System &amp; Database Architecture</h2>
            <div className="space-y-6">
              {diagrams.map((d) => (
                <InteractiveArchitectureDiagram key={d.id} diagram={d} />
              ))}
            </div>
          </section>
        )}

        {/* 6. Architecture Overview, Database & API/Microservices Info */}
        {(cs.architecture_overview || cs.database_overview || cs.api_microservices_info) && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {cs.architecture_overview && (
              <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-blue-400">
                  <Layers className="w-5 h-5" />
                  <h3 className="font-display font-bold text-white">Architecture Overview</h3>
                </div>
                <FormattedText text={cs.architecture_overview} />
              </div>
            )}
            {cs.database_overview && (
              <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Database className="w-5 h-5" />
                  <h3 className="font-display font-bold text-white">Database Design</h3>
                </div>
                <FormattedText text={cs.database_overview} />
              </div>
            )}
            {cs.api_microservices_info && (
              <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-violet-400">
                  <Server className="w-5 h-5" />
                  <h3 className="font-display font-bold text-white">API &amp; Microservices</h3>
                </div>
                <FormattedText text={cs.api_microservices_info} />
              </div>
            )}
          </section>
        )}

        {/* 7. Challenges & Solutions */}
        {((cs.technical_challenges || []).length > 0 || (cs.solutions_implemented || []).length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(cs.technical_challenges || []).length > 0 && (
              <div className="glass-panel rounded-2xl p-6 border border-amber-500/20 space-y-3">
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Technical Challenges
                </h2>
                <ul className="space-y-2.5">
                  {cs.technical_challenges.map((ch, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(cs.solutions_implemented || []).length > 0 && (
              <div className="glass-panel rounded-2xl p-6 border border-emerald-500/20 space-y-3">
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-emerald-400" />
                  Solutions Implemented
                </h2>
                <ul className="space-y-2.5">
                  {cs.solutions_implemented.map((sol, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 8. Screenshots & Media Gallery */}
        {screenshots.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">Screenshots &amp; Media Gallery</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {screenshots.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLightboxUrl(m.media_url)}
                  className="group glass-panel rounded-2xl overflow-hidden border border-white/10 text-left"
                >
                  <div className="aspect-video bg-slate-950 overflow-hidden">
                    <img
                      src={m.media_url}
                      alt={m.alt_text || m.title || project.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  {(m.title || m.caption) && (
                    <div className="p-4">
                      {m.title && <p className="text-sm font-semibold text-white">{m.title}</p>}
                      {m.caption && <p className="text-xs text-slate-400 mt-0.5">{m.caption}</p>}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 9. Key Learnings */}
        {(cs.key_learnings || []).length > 0 && (
          <section className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              Key Takeaways &amp; Learnings
            </h2>
            <ul className="space-y-2.5">
              {cs.key_learnings.map((item, idx) => (
                <li key={idx} className="text-sm text-slate-300 flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
          <img src={lightboxUrl} alt="Project Screenshot" className="max-w-5xl max-h-[85vh] rounded-xl object-contain" />
        </div>
      )}

      <Footer />
    </div>
  );
}
