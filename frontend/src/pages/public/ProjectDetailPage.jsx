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
import { NavMenu } from '../../components/public/NavMenu';
import { MenuStage } from '../../components/public/MenuStage';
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
      <div className="min-h-screen bg-[#F4F1EA] text-[#141414] flex items-center justify-center font-mono text-xs">
        Loading engineering case study...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] text-[#141414] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-heading text-4xl font-black uppercase">Project Not Found</h1>
        <p className="font-mono text-xs text-[#5E5A54] mt-2">{error}</p>
        <Link to="/projects" className="mt-5 px-5 py-2.5 rounded-full bg-[#2563EB] text-white font-mono text-xs uppercase font-semibold">
          Browse All Projects
        </Link>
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
    <div className="min-h-screen bg-[#F4F1EA] text-[#141414]">
      <NavMenu />
      <MenuStage>
        <main className="max-w-6xl mx-auto px-6 md:px-12 py-12 pb-32 w-full space-y-10">
          <Link to="/projects" className="inline-flex items-center gap-2 text-xs font-mono text-[#5E5A54] hover:text-[#2563EB]">
            <ArrowLeft className="w-4 h-4" />
            BACK TO ALL PROJECTS
          </Link>

          <header className="bg-white rounded-3xl p-6 sm:p-10 border border-[rgba(20,20,20,0.1)] shadow-sm space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                {project.logo_url ? (
                  <img src={project.logo_url} alt={project.name} className="w-16 h-16 rounded-2xl object-contain bg-[#F4F1EA] p-2 border border-[rgba(20,20,20,0.1)]" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-[#2563EB]/10 border border-[#2563EB]/25 flex items-center justify-center">
                    <Layers className="w-7 h-7 text-[#2563EB]" />
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {project.category_name && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/25">
                        {project.category_name}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase bg-[#F4F1EA] text-[#5E5A54] border border-[rgba(20,20,20,0.1)]">
                      {project.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <h1
                    className="font-black text-4xl sm:text-6xl uppercase text-[#141414] leading-[0.88]"
                    style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
                  >
                    {project.name}
                  </h1>
                  <p className="text-[#2563EB] font-mono text-xs sm:text-sm mt-1">{project.tagline}</p>
                </div>
              </div>

              {(project.start_date || project.completion_date) && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F1EA] border border-[rgba(20,20,20,0.1)] text-xs font-mono text-[#141414]">
                  <Calendar className="w-4 h-4 text-[#2563EB]" />
                  {project.start_date ? project.start_date.slice(0, 10) : 'Start'} →{' '}
                  {project.completion_date ? project.completion_date.slice(0, 10) : 'Ongoing'}
                </div>
              )}
            </div>

            <p className="text-[#5E5A54] font-mono text-xs sm:text-sm leading-relaxed">{project.short_description}</p>

            {(project.links || []).length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {project.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase bg-[#141414] hover:bg-[#2563EB] text-[#F4F1EA] transition-colors"
                  >
                    {link.link_type?.startsWith('github') ? <Github className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            {project.thumbnail_url && (
              <div className="rounded-2xl overflow-hidden border border-[rgba(20,20,20,0.1)] bg-[#0f172a]">
                <img src={project.thumbnail_url} alt={project.name} className="w-full max-h-[480px] object-cover" />
              </div>
            )}
          </header>

          {(cs.overview || project.detailed_description || cs.objectives) && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(cs.overview || project.detailed_description) && (
                <div className="bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)] space-y-3">
                  <h2 className="font-heading font-bold text-2xl uppercase text-[#141414]">Project Overview</h2>
                  <FormattedText text={cs.overview || project.detailed_description} className="font-mono text-xs sm:text-sm text-[#5E5A54] leading-relaxed space-y-2" />
                </div>
              )}
              {cs.objectives && (
                <div className="bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)] space-y-3">
                  <h2 className="font-heading font-bold text-2xl uppercase text-[#141414]">Project Objectives</h2>
                  <FormattedText text={cs.objectives} className="font-mono text-xs sm:text-sm text-[#5E5A54] leading-relaxed space-y-2" />
                </div>
              )}
            </section>
          )}

          {(cs.my_role || cs.my_contribution || (cs.responsibilities || []).length > 0) && (
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[rgba(20,20,20,0.1)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading font-bold text-2xl uppercase text-[#141414]">My Contribution</h2>
                {cs.my_role && (
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/25">
                    Role: {cs.my_role}
                  </span>
                )}
              </div>
              {cs.my_contribution && <FormattedText text={cs.my_contribution} className="font-mono text-xs sm:text-sm text-[#5E5A54] leading-relaxed space-y-2" />}
              {(cs.responsibilities || []).length > 0 && (
                <div>
                  <h3 className="text-xs font-mono uppercase text-[#5E5A54] mb-3">Key Responsibilities</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {cs.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 font-mono text-xs text-[#141414]">
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {(cs.features_implemented || []).length > 0 && (
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[rgba(20,20,20,0.1)] space-y-4">
              <h2 className="font-heading font-bold text-2xl uppercase text-[#141414]">Key Features Implemented</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cs.features_implemented.map((feat, idx) => (
                  <div key={idx} className="rounded-xl bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] p-4 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-mono text-xs text-[#141414]">{feat}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {Object.keys(groupedTech).length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading font-bold text-3xl uppercase text-[#141414]">Technical Stack</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(groupedTech).map(([layer, items]) => (
                  <div key={layer} className="bg-white rounded-2xl p-5 border border-[rgba(20,20,20,0.1)] space-y-3">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
                      {LAYER_LABELS[layer] || layer}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {items.map((t) => (
                        <span key={t.id} className="px-3 py-1 rounded-lg text-xs font-mono bg-[#F4F1EA] text-[#141414] border border-[rgba(20,20,20,0.1)]">
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {diagrams.length > 0 && (
            <section className="space-y-5">
              <h2 className="font-heading font-bold text-3xl uppercase text-[#141414]">System &amp; Database Architecture</h2>
              <div className="space-y-6">
                {diagrams.map((d) => (
                  <InteractiveArchitectureDiagram key={d.id} diagram={d} />
                ))}
              </div>
            </section>
          )}

          {(cs.architecture_overview || cs.database_overview || cs.api_microservices_info) && (
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {cs.architecture_overview && (
                <div className="bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)] space-y-3">
                  <div className="flex items-center gap-2 text-[#2563EB]">
                    <Layers className="w-5 h-5" />
                    <h3 className="font-bold text-[#141414]">Architecture Overview</h3>
                  </div>
                  <FormattedText text={cs.architecture_overview} className="font-mono text-xs text-[#5E5A54] leading-relaxed" />
                </div>
              )}
              {cs.database_overview && (
                <div className="bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)] space-y-3">
                  <div className="flex items-center gap-2 text-emerald-600">
                    <Database className="w-5 h-5" />
                    <h3 className="font-bold text-[#141414]">Database Design</h3>
                  </div>
                  <FormattedText text={cs.database_overview} className="font-mono text-xs text-[#5E5A54] leading-relaxed" />
                </div>
              )}
              {cs.api_microservices_info && (
                <div className="bg-white rounded-2xl p-6 border border-[rgba(20,20,20,0.1)] space-y-3">
                  <div className="flex items-center gap-2 text-indigo-600">
                    <Server className="w-5 h-5" />
                    <h3 className="font-bold text-[#141414]">API &amp; Microservices</h3>
                  </div>
                  <FormattedText text={cs.api_microservices_info} className="font-mono text-xs text-[#5E5A54] leading-relaxed" />
                </div>
              )}
            </section>
          )}

          {((cs.technical_challenges || []).length > 0 || (cs.solutions_implemented || []).length > 0) && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(cs.technical_challenges || []).length > 0 && (
                <div className="bg-white rounded-2xl p-6 border border-amber-300 space-y-3">
                  <h2 className="font-bold text-lg text-[#141414] flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    Technical Challenges
                  </h2>
                  <ul className="space-y-2">
                    {cs.technical_challenges.map((ch, idx) => (
                      <li key={idx} className="font-mono text-xs text-[#5E5A54] flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                        <span>{ch}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(cs.solutions_implemented || []).length > 0 && (
                <div className="bg-white rounded-2xl p-6 border border-emerald-300 space-y-3">
                  <h2 className="font-bold text-lg text-[#141414] flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-emerald-600" />
                    Solutions Implemented
                  </h2>
                  <ul className="space-y-2">
                    {cs.solutions_implemented.map((sol, idx) => (
                      <li key={idx} className="font-mono text-xs text-[#5E5A54] flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{sol}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {screenshots.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading font-bold text-3xl uppercase text-[#141414]">Screenshots &amp; Media Gallery</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {screenshots.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLightboxUrl(m.media_url)}
                    className="group bg-white rounded-2xl overflow-hidden border border-[rgba(20,20,20,0.1)] text-left"
                  >
                    <div className="aspect-video bg-[#0f172a] overflow-hidden">
                      <img
                        src={m.media_url}
                        alt={m.alt_text || m.title || project.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    {(m.title || m.caption) && (
                      <div className="p-4">
                        {m.title && <p className="text-sm font-semibold text-[#141414]">{m.title}</p>}
                        {m.caption && <p className="text-xs font-mono text-[#5E5A54] mt-0.5">{m.caption}</p>}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )}

          {(cs.key_learnings || []).length > 0 && (
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[rgba(20,20,20,0.1)] space-y-4">
              <h2 className="font-heading font-bold text-2xl uppercase text-[#141414] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#2563EB]" />
                Key Takeaways &amp; Learnings
              </h2>
              <ul className="space-y-2">
                {cs.key_learnings.map((item, idx) => (
                  <li key={idx} className="font-mono text-xs text-[#5E5A54] flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      </MenuStage>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
          <img src={lightboxUrl} alt="Project Screenshot" className="max-w-5xl max-h-[85vh] rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
