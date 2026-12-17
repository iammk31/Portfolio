import React, { useEffect, useMemo, useState } from 'react';
import { portfolioApi } from '../../../api/portfolioApi';
import { useToast } from '../../../context/ToastContext';
import {
  AdminHeader,
  AdminToolbar,
  ArrayInput,
  Field,
  FormModal,
  MediaUrlField,
  RowActions,
  inputClass,
  reorderItems,
} from '../../../components/admin/AdminUi';
import { RichTextEditor } from '../../../components/common/RichTextEditor';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { InteractiveArchitectureDiagram } from '../../../components/common/InteractiveArchitectureDiagram';
import { Star, ExternalLink, Plus, Trash2 } from 'lucide-react';

const EMPTY_PROJECT = {
  name: '',
  slug: '',
  tagline: '',
  category_id: '',
  short_description: '',
  detailed_description: '',
  logo_url: '',
  thumbnail_url: '',
  start_date: '',
  completion_date: '',
  status: 'completed',
  is_featured: false,
  is_published: true,
  technologies: [],
  media: [],
  links: [],
  case_study: {
    overview: '',
    objectives: '',
    my_role: '',
    my_contribution: '',
    responsibilities: [],
    features_implemented: [],
    technical_challenges: [],
    solutions_implemented: [],
    key_learnings: [],
    architecture_overview: '',
    database_overview: '',
    api_microservices_info: '',
  },
};

export function ProjectsManagementModule() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sort, setSort] = useState('order');
  const [modal, setModal] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [p, c] = await Promise.all([portfolioApi.listProjects({ includeAll: true }), portfolioApi.listProjectCategories(true)]);
    setProjects(p || []);
    setCategories(c || []);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const list = projects.filter((p) => {
      if (catFilter !== 'all' && p.category_id !== catFilter) return false;
      const q = search.trim().toLowerCase();
      return !q || p.name.toLowerCase().includes(q) || (p.tagline || '').toLowerCase().includes(q);
    });
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'views') return [...list].sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
    return list;
  }, [projects, catFilter, search, sort]);

  const openEdit = (p) => {
    setActiveTab('basic');
    setModal({
      ...EMPTY_PROJECT,
      ...p,
      start_date: p.start_date?.slice(0, 10) || '',
      completion_date: p.completion_date?.slice(0, 10) || '',
      case_study: { ...EMPTY_PROJECT.case_study, ...(p.case_study || {}) },
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateProject(modal.id, modal);
      else await portfolioApi.createProject(modal);
      toast.success('Project saved successfully.');
      setModal(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Projects Management"
        subtitle="Manage all portfolio case studies, tech stacks, screenshots, links, and visibility."
        actionLabel="New Project"
        onAction={() => {
          setActiveTab('basic');
          setModal({ ...EMPTY_PROJECT, category_id: categories[0]?.id || '' });
        }}
      />

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        filterValue={catFilter}
        onFilterChange={setCatFilter}
        filterOptions={[{ value: 'all', label: 'All Categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        sortValue={sort}
        onSortChange={setSort}
        sortOptions={[
          { value: 'order', label: 'Sort: Display Order' },
          { value: 'name', label: 'Sort: Name' },
          { value: 'views', label: 'Sort: Views' },
        ]}
      />

      <div className="space-y-3">
        {filtered.map((p, idx) => (
          <div key={p.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display font-bold text-white text-lg">{p.name}</h3>
                <span className="text-xs font-mono text-violet-300">{p.tagline}</span>
                {p.category_name && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    {p.category_name}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 line-clamp-1 max-w-2xl">{p.short_description}</p>
            </div>

            <RowActions
              onMoveUp={sort === 'order' && catFilter === 'all' && !search ? () => reorderItems(projects, idx, -1, portfolioApi.reorderProjects, load, toast) : undefined}
              onMoveDown={sort === 'order' && catFilter === 'all' && !search ? () => reorderItems(projects, idx, 1, portfolioApi.reorderProjects, load, toast) : undefined}
              disableUp={idx === 0}
              disableDown={idx === filtered.length - 1}
              isPublished={p.is_published}
              onTogglePublish={async () => { await portfolioApi.patchProjectStatus(p.id, { is_published: !p.is_published }); await load(); }}
              onEdit={() => openEdit(p)}
              onDelete={() => setDeleteTarget(p)}
              extra={
                <>
                  <button
                    type="button"
                    onClick={async () => { await portfolioApi.patchProjectStatus(p.id, { is_featured: !p.is_featured }); await load(); }}
                    className={`p-1.5 rounded-lg border ${p.is_featured ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-white/5 border-white/10 text-slate-400'}`}
                    title="Toggle Featured"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`/projects/${p.slug}?preview=true`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                    title="Preview Project"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              }
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? `Edit Project: ${modal.name}` : 'Create New Project'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving} wide>
        {modal && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
              {[
                { id: 'basic', label: 'Basic & Media' },
                { id: 'tech', label: 'Tech Stack & Links' },
                { id: 'case', label: 'Case Study' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                    activeTab === t.id ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === 'basic' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Project Name"><input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} className={inputClass} /></Field>
                  <Field label="Tagline"><input required value={modal.tagline} onChange={(e) => setModal({ ...modal, tagline: e.target.value })} className={inputClass} /></Field>
                  <Field label="Category">
                    <select value={modal.category_id || ''} onChange={(e) => setModal({ ...modal, category_id: e.target.value || null })} className={inputClass}>
                      <option value="">Uncategorized</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Status">
                    <select value={modal.status} onChange={(e) => setModal({ ...modal, status: e.target.value })} className={inputClass}>
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="prototype">Prototype</option>
                      <option value="planned">Planned</option>
                      <option value="archived">Archived</option>
                    </select>
                  </Field>
                  <Field label="Start Date"><input type="date" value={modal.start_date || ''} onChange={(e) => setModal({ ...modal, start_date: e.target.value })} className={inputClass} /></Field>
                  <Field label="Completion Date"><input type="date" value={modal.completion_date || ''} onChange={(e) => setModal({ ...modal, completion_date: e.target.value })} className={inputClass} /></Field>
                </div>

                <Field label="Short Description"><textarea required rows={2} value={modal.short_description} onChange={(e) => setModal({ ...modal, short_description: e.target.value })} className={inputClass} /></Field>
                <RichTextEditor label="Detailed Description" value={modal.detailed_description} onChange={(v) => setModal({ ...modal, detailed_description: v })} rows={4} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MediaUrlField label="Project Logo" value={modal.logo_url} onChange={(url) => setModal({ ...modal, logo_url: url })} category="project_logo" />
                  <MediaUrlField label="Project Thumbnail" value={modal.thumbnail_url} onChange={(url) => setModal({ ...modal, thumbnail_url: url })} category="project_thumbnail" />
                </div>

                {/* Screenshots */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300 uppercase">Screenshots &amp; Gallery</span>
                    <button
                      type="button"
                      onClick={() => setModal({ ...modal, media: [...(modal.media || []), { media_url: '', title: '', caption: '', media_type: 'screenshot' }] })}
                      className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Screenshot
                    </button>
                  </div>
                  {(modal.media || []).map((m, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-900/70 border border-white/10 space-y-2">
                      <MediaUrlField
                        label={`Screenshot #${i + 1}`}
                        value={m.media_url}
                        onChange={(url) => {
                          const next = [...modal.media];
                          next[i] = { ...next[i], media_url: url };
                          setModal({ ...modal, media: next });
                        }}
                        category="screenshot"
                      />
                      <div className="flex gap-2">
                        <input
                          placeholder="Title"
                          value={m.title || ''}
                          onChange={(e) => {
                            const next = [...modal.media];
                            next[i] = { ...next[i], title: e.target.value };
                            setModal({ ...modal, media: next });
                          }}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => setModal({ ...modal, media: modal.media.filter((_, idx) => idx !== i) })}
                          className="p-2 rounded-xl bg-red-500/15 text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                    <input type="checkbox" checked={Boolean(modal.is_featured)} onChange={(e) => setModal({ ...modal, is_featured: e.target.checked })} />
                    Featured Project
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                    <input type="checkbox" checked={Boolean(modal.is_published)} onChange={(e) => setModal({ ...modal, is_published: e.target.checked })} />
                    Published
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'tech' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300 uppercase">Layered Technical Stack</span>
                    <button
                      type="button"
                      onClick={() => setModal({ ...modal, technologies: [...(modal.technologies || []), { name: '', layer: 'backend' }] })}
                      className="inline-flex items-center gap-1 text-xs text-blue-400"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Tech
                    </button>
                  </div>
                  {(modal.technologies || []).map((t, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        placeholder="Technology (e.g. Node.js, PostgreSQL)"
                        value={t.name}
                        onChange={(e) => {
                          const next = [...modal.technologies];
                          next[i] = { ...next[i], name: e.target.value };
                          setModal({ ...modal, technologies: next });
                        }}
                        className={`col-span-6 ${inputClass}`}
                      />
                      <select
                        value={t.layer || 'backend'}
                        onChange={(e) => {
                          const next = [...modal.technologies];
                          next[i] = { ...next[i], layer: e.target.value };
                          setModal({ ...modal, technologies: next });
                        }}
                        className={`col-span-5 ${inputClass}`}
                      >
                        <option value="frontend">Frontend</option>
                        <option value="backend">Backend</option>
                        <option value="database">Database</option>
                        <option value="architecture">Architecture</option>
                        <option value="tools">Tools</option>
                        <option value="hosting">Hosting</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setModal({ ...modal, technologies: modal.technologies.filter((_, idx) => idx !== i) })}
                        className="col-span-1 p-2 rounded-xl bg-red-500/15 text-red-400 flex justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300 uppercase">Project Links (Live, GitHub, Docs, Demo)</span>
                    <button
                      type="button"
                      onClick={() => setModal({ ...modal, links: [...(modal.links || []), { label: 'GitHub Repository', link_type: 'github_fullstack', url: '' }] })}
                      className="inline-flex items-center gap-1 text-xs text-blue-400"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Link
                    </button>
                  </div>
                  {(modal.links || []).map((l, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <select
                        value={l.link_type || 'other'}
                        onChange={(e) => {
                          const next = [...modal.links];
                          next[i] = { ...next[i], link_type: e.target.value };
                          setModal({ ...modal, links: next });
                        }}
                        className={`col-span-3 ${inputClass}`}
                      >
                        <option value="live">Live Website</option>
                        <option value="github_frontend">GitHub Frontend</option>
                        <option value="github_backend">GitHub Backend</option>
                        <option value="github_fullstack">GitHub Fullstack</option>
                        <option value="documentation">Documentation</option>
                        <option value="demo">Demo</option>
                        <option value="other">Other</option>
                      </select>
                      <input
                        placeholder="Button Label"
                        value={l.label}
                        onChange={(e) => {
                          const next = [...modal.links];
                          next[i] = { ...next[i], label: e.target.value };
                          setModal({ ...modal, links: next });
                        }}
                        className={`col-span-3 ${inputClass}`}
                      />
                      <input
                        placeholder="https://..."
                        value={l.url}
                        onChange={(e) => {
                          const next = [...modal.links];
                          next[i] = { ...next[i], url: e.target.value };
                          setModal({ ...modal, links: next });
                        }}
                        className={`col-span-5 ${inputClass}`}
                      />
                      <button
                        type="button"
                        onClick={() => setModal({ ...modal, links: modal.links.filter((_, idx) => idx !== i) })}
                        className="col-span-1 p-2 rounded-xl bg-red-500/15 text-red-400 flex justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'case' && (
              <div className="space-y-4">
                <Field label="My Role"><input value={modal.case_study.my_role || ''} onChange={(e) => setModal({ ...modal, case_study: { ...modal.case_study, my_role: e.target.value } })} className={inputClass} /></Field>
                <RichTextEditor label="Overview" value={modal.case_study.overview} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, overview: v } })} rows={3} />
                <RichTextEditor label="Objectives" value={modal.case_study.objectives} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, objectives: v } })} rows={3} />
                <RichTextEditor label="My Contribution" value={modal.case_study.my_contribution} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, my_contribution: v } })} rows={3} />
                <ArrayInput label="Responsibilities" items={modal.case_study.responsibilities} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, responsibilities: v } })} />
                <ArrayInput label="Features Implemented" items={modal.case_study.features_implemented} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, features_implemented: v } })} />
                <ArrayInput label="Technical Challenges" items={modal.case_study.technical_challenges} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, technical_challenges: v } })} />
                <ArrayInput label="Solutions Implemented" items={modal.case_study.solutions_implemented} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, solutions_implemented: v } })} />
                <ArrayInput label="Key Learnings" items={modal.case_study.key_learnings} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, key_learnings: v } })} />
                <RichTextEditor label="Architecture Overview" value={modal.case_study.architecture_overview} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, architecture_overview: v } })} rows={3} />
                <RichTextEditor label="Database Architecture Overview" value={modal.case_study.database_overview} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, database_overview: v } })} rows={3} />
                <RichTextEditor label="API & Microservices Info" value={modal.case_study.api_microservices_info} onChange={(v) => setModal({ ...modal, case_study: { ...modal.case_study, api_microservices_info: v } })} rows={3} />
              </div>
            )}
          </div>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}"? This will remove all associated case study details and diagrams.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteProject(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Project deleted.'); }}
      />
    </div>
  );
}

// Project Categories
export function ProjectCategoriesModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listProjectCategories(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateProjectCategory(modal.id, modal);
      else await portfolioApi.createProjectCategory(modal);
      toast.success('Project category saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Project Categories"
        subtitle="Organize projects into domain categories with color accents."
        actionLabel="Add Category"
        onAction={() => setModal({ name: '', description: '', color_accent: '#3b82f6', is_published: true })}
      />
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color_accent || '#3b82f6' }} />
              <div>
                <h3 className="font-semibold text-white">{item.name}</h3>
                <p className="text-xs text-slate-400">{item.project_count} projects</p>
              </div>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderProjectCategories, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderProjectCategories, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateProjectCategory(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal(item)}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Category' : 'Add Category'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Name"><input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Accent Color"><input type="color" value={modal.color_accent || '#3b82f6'} onChange={(e) => setModal({ ...modal, color_accent: e.target.value })} className="h-10 w-24 rounded bg-transparent" /></Field>
            <Field label="Description"><textarea rows={2} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteProjectCategory(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// Project Architecture Diagrams Builder
export function ArchitectureDiagramsModule() {
  const toast = useToast();
  const [diagrams, setDiagrams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [d, p] = await Promise.all([portfolioApi.listDiagrams({ includeAll: true }), portfolioApi.listProjects({ includeAll: true })]);
    setDiagrams(d || []);
    setProjects(p || []);
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateDiagram(modal.id, modal);
      else await portfolioApi.createDiagram(modal);
      toast.success('Architecture diagram saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save diagram.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Project Architecture Diagrams"
        subtitle="Build interactive system architecture, microservices, and ER diagrams for any project."
        actionLabel="Create Diagram"
        onAction={() =>
          setModal({
            project_id: projects[0]?.id || '',
            title: '',
            diagram_type: 'system',
            description: '',
            nodes_json: [
              { id: 'client', label: 'React Client', type: 'client', tech: 'React + Vite', x: 40, y: 160, description: 'Interactive frontend SPA.' },
              { id: 'gateway', label: 'API Gateway', type: 'gateway', tech: 'Express Proxy', x: 280, y: 160, description: 'Central routing and auth boundary.' },
              { id: 'db', label: 'Primary DB', type: 'database', tech: 'PostgreSQL', x: 540, y: 160, description: 'Normalized relational storage.' },
            ],
            edges_json: [
              { from: 'client', to: 'gateway', label: 'HTTPS / REST' },
              { from: 'gateway', to: 'db', label: 'SQL / Pool' },
            ],
            mermaid_definition: '',
            image_url: '',
            is_published: true,
          })
        }
      />

      <div className="space-y-4">
        {diagrams.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No architecture diagrams configured yet. Click &quot;Create Diagram&quot; to attach an interactive diagram to a project.
          </div>
        ) : diagrams.map((d) => (
          <div key={d.id} className="space-y-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-mono text-blue-300">Project: {d.project_name}</span>
              <RowActions
                isPublished={d.is_published}
                onTogglePublish={async () => { await portfolioApi.updateDiagram(d.id, { is_published: !d.is_published }); await load(); }}
                onEdit={() => setModal(d)}
                onDelete={() => setDeleteTarget(d)}
              />
            </div>
            <InteractiveArchitectureDiagram diagram={d} />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Architecture Diagram' : 'Create Architecture Diagram'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving} wide>
        {modal && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Project">
                <select required value={modal.project_id} onChange={(e) => setModal({ ...modal, project_id: e.target.value })} className={inputClass}>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Diagram Title"><input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} className={inputClass} /></Field>
              <Field label="Type">
                <select value={modal.diagram_type} onChange={(e) => setModal({ ...modal, diagram_type: e.target.value })} className={inputClass}>
                  <option value="system">System Architecture</option>
                  <option value="microservices">Microservices</option>
                  <option value="database_er">Database ER</option>
                  <option value="data_flow">Data Flow</option>
                </select>
              </Field>
            </div>
            <Field label="Description"><textarea rows={2} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>

            {/* Interactive Nodes Editor */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-300">Interactive Nodes</span>
                <button
                  type="button"
                  onClick={() => setModal({ ...modal, nodes_json: [...(modal.nodes_json || []), { id: `node_${Date.now()}`, label: 'New Service', type: 'service', tech: 'Node.js', x: 300, y: 80, description: '' }] })}
                  className="text-xs text-blue-400"
                >
                  + Add Node
                </button>
              </div>
              {(modal.nodes_json || []).map((n, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center bg-slate-900/60 p-2 rounded-xl">
                  <input placeholder="ID" value={n.id} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, id: e.target.value }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-2 ${inputClass}`} />
                  <input placeholder="Label" value={n.label} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, label: e.target.value }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-3 ${inputClass}`} />
                  <select value={n.type || 'service'} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, type: e.target.value }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-2 ${inputClass}`}>
                    <option value="client">Client</option>
                    <option value="gateway">Gateway</option>
                    <option value="service">Service</option>
                    <option value="database">Database</option>
                    <option value="queue">Queue</option>
                  </select>
                  <input placeholder="Tech" value={n.tech || ''} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, tech: e.target.value }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-2 ${inputClass}`} />
                  <input type="number" placeholder="X" value={n.x ?? 60} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, x: Number(e.target.value) }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-1 ${inputClass}`} />
                  <input type="number" placeholder="Y" value={n.y ?? 60} onChange={(e) => { const next = [...modal.nodes_json]; next[i] = { ...n, y: Number(e.target.value) }; setModal({ ...modal, nodes_json: next }); }} className={`col-span-1 ${inputClass}`} />
                  <button type="button" onClick={() => setModal({ ...modal, nodes_json: modal.nodes_json.filter((_, idx) => idx !== i) })} className="col-span-1 text-red-400 text-center">×</button>
                </div>
              ))}
            </div>

            {/* Interactive Edges Editor */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-300">Connections (Edges)</span>
                <button
                  type="button"
                  onClick={() => setModal({ ...modal, edges_json: [...(modal.edges_json || []), { from: modal.nodes_json?.[0]?.id || '', to: modal.nodes_json?.[1]?.id || '', label: 'REST' }] })}
                  className="text-xs text-blue-400"
                >
                  + Add Connection
                </button>
              </div>
              {(modal.edges_json || []).map((ed, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input placeholder="From Node ID" value={ed.from} onChange={(e) => { const next = [...modal.edges_json]; next[i] = { ...ed, from: e.target.value }; setModal({ ...modal, edges_json: next }); }} className={`col-span-4 ${inputClass}`} />
                  <input placeholder="To Node ID" value={ed.to} onChange={(e) => { const next = [...modal.edges_json]; next[i] = { ...ed, to: e.target.value }; setModal({ ...modal, edges_json: next }); }} className={`col-span-4 ${inputClass}`} />
                  <input placeholder="Protocol / Label" value={ed.label || ''} onChange={(e) => { const next = [...modal.edges_json]; next[i] = { ...ed, label: e.target.value }; setModal({ ...modal, edges_json: next }); }} className={`col-span-3 ${inputClass}`} />
                  <button type="button" onClick={() => setModal({ ...modal, edges_json: modal.edges_json.filter((_, idx) => idx !== i) })} className="col-span-1 text-red-400 text-center">×</button>
                </div>
              ))}
            </div>

            <MediaUrlField label="Optional Static Diagram Image" value={modal.image_url} onChange={(url) => setModal({ ...modal, image_url: url })} category="diagram" />
            <Field label="Optional Mermaid Specification"><textarea rows={3} value={modal.mermaid_definition || ''} onChange={(e) => setModal({ ...modal, mermaid_definition: e.target.value })} className={`${inputClass} font-mono text-xs`} /></Field>
          </div>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Diagram"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteDiagram(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}
