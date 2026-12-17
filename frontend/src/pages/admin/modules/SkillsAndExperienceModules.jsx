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
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { AVAILABLE_ICONS } from '../../../components/common/IconResolver';
import { Plus } from 'lucide-react';

// 1. Skills Management (Skills + Categories)
export function SkillsManagementModule() {
  const toast = useToast();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sort, setSort] = useState('order');
  const [skillModal, setSkillModal] = useState(null);
  const [catModal, setCatModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [s, c] = await Promise.all([portfolioApi.listSkills({ includeAll: true }), portfolioApi.listSkillCategories(true)]);
    setSkills(s || []);
    setCategories(c || []);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const list = skills.filter((s) => {
      if (catFilter !== 'all' && s.category_id !== catFilter) return false;
      const q = search.trim().toLowerCase();
      return !q || s.name.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q);
    });
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'status') return [...list].sort((a, b) => a.status.localeCompare(b.status));
    return list;
  }, [skills, catFilter, search, sort]);

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...skillModal,
        proficiency_level: skillModal.proficiency_level ? Number(skillModal.proficiency_level) : null,
        experience_years: skillModal.experience_years ? Number(skillModal.experience_years) : null,
      };
      if (skillModal.id) await portfolioApi.updateSkill(skillModal.id, payload);
      else await portfolioApi.createSkill(payload);
      toast.success('Skill saved.');
      setSkillModal(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (catModal.id) await portfolioApi.updateSkillCategory(catModal.id, catModal);
      else await portfolioApi.createSkillCategory(catModal);
      toast.success('Category saved.');
      setCatModal(null);
      await load();
    } catch {
      toast.error('Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Skills Management"
        subtitle="Manage technical skills, categories, icons, proficiency levels, and ordering."
        actionLabel="Add Skill"
        onAction={() =>
          setSkillModal({
            name: '',
            category_id: categories[0]?.id || '',
            icon_name: 'Code2',
            status: 'proficient',
            proficiency_level: '',
            experience_years: '',
            description: '',
            is_featured: false,
            is_published: true,
          })
        }
        extra={
          <button
            type="button"
            onClick={() => setCatModal({ name: '', icon_name: 'Layers', description: '', is_published: true })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        }
      />

      {/* Categories Strip */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3">
        <p className="text-xs font-mono uppercase text-slate-400">Skill Categories ({categories.length})</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div key={cat.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200">
              <span>{cat.name}</span>
              <button type="button" onClick={() => setCatModal(cat)} className="text-blue-400 hover:text-blue-300">Edit</button>
              <button type="button" onClick={() => setDeleteTarget({ type: 'category', item: cat })} className="text-red-400 hover:text-red-300">×</button>
            </div>
          ))}
        </div>
      </div>

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        filterValue={catFilter}
        onFilterChange={setCatFilter}
        filterOptions={[{ value: 'all', label: 'All Categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        sortValue={sort}
        onSortChange={setSort}
        sortOptions={[
          { value: 'order', label: 'Sort: Custom Order' },
          { value: 'name', label: 'Sort: Name' },
          { value: 'status', label: 'Sort: Status' },
        ]}
      />

      <div className="space-y-2.5">
        {filtered.map((skill, idx) => (
          <div key={skill.id} className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white">{skill.name}</h3>
                <span className="text-xs font-mono text-blue-300">{skill.category_name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-white/5 text-slate-300">{skill.status}</span>
              </div>
              {skill.description && <p className="text-xs text-slate-400 mt-1">{skill.description}</p>}
            </div>
            <RowActions
              onMoveUp={sort === 'order' && catFilter === 'all' && !search ? () => reorderItems(skills, idx, -1, portfolioApi.reorderSkills, load, toast) : undefined}
              onMoveDown={sort === 'order' && catFilter === 'all' && !search ? () => reorderItems(skills, idx, 1, portfolioApi.reorderSkills, load, toast) : undefined}
              disableUp={idx === 0}
              disableDown={idx === filtered.length - 1}
              isPublished={skill.is_published}
              onTogglePublish={async () => { await portfolioApi.updateSkill(skill.id, { is_published: !skill.is_published }); await load(); }}
              onEdit={() => setSkillModal(skill)}
              onDelete={() => setDeleteTarget({ type: 'skill', item: skill })}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(skillModal)} title={skillModal?.id ? 'Edit Skill' : 'Add Skill'} onClose={() => setSkillModal(null)} onSubmit={handleSaveSkill} saving={saving}>
        {skillModal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Skill Name"><input required value={skillModal.name} onChange={(e) => setSkillModal({ ...skillModal, name: e.target.value })} className={inputClass} /></Field>
              <Field label="Category">
                <select value={skillModal.category_id || ''} onChange={(e) => setSkillModal({ ...skillModal, category_id: e.target.value || null })} className={inputClass}>
                  <option value="">Uncategorized</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Status">
                <select value={skillModal.status} onChange={(e) => setSkillModal({ ...skillModal, status: e.target.value })} className={inputClass}>
                  <option value="core">Core</option>
                  <option value="proficient">Proficient</option>
                  <option value="learning">Learning</option>
                  <option value="exploring">Exploring</option>
                </select>
              </Field>
              <Field label="Icon Name">
                <select value={skillModal.icon_name || 'Code2'} onChange={(e) => setSkillModal({ ...skillModal, icon_name: e.target.value })} className={inputClass}>
                  {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
              </Field>
              <Field label="Proficiency % (Optional)"><input type="number" min="1" max="100" value={skillModal.proficiency_level ?? ''} onChange={(e) => setSkillModal({ ...skillModal, proficiency_level: e.target.value })} className={inputClass} /></Field>
              <Field label="Experience Years (Optional)"><input type="number" step="0.5" min="0" value={skillModal.experience_years ?? ''} onChange={(e) => setSkillModal({ ...skillModal, experience_years: e.target.value })} className={inputClass} /></Field>
            </div>
            <MediaUrlField label="Custom Icon URL (Optional)" value={skillModal.icon_url} onChange={(url) => setSkillModal({ ...skillModal, icon_url: url })} category="other" />
            <Field label="Description"><textarea rows={3} value={skillModal.description || ''} onChange={(e) => setSkillModal({ ...skillModal, description: e.target.value })} className={inputClass} /></Field>
            <div className="flex gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={Boolean(skillModal.is_featured)} onChange={(e) => setSkillModal({ ...skillModal, is_featured: e.target.checked })} />
                Featured Skill
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={Boolean(skillModal.is_published)} onChange={(e) => setSkillModal({ ...skillModal, is_published: e.target.checked })} />
                Published
              </label>
            </div>
          </>
        )}
      </FormModal>

      <FormModal open={Boolean(catModal)} title={catModal?.id ? 'Edit Skill Category' : 'Add Skill Category'} onClose={() => setCatModal(null)} onSubmit={handleSaveCategory} saving={saving}>
        {catModal && (
          <>
            <Field label="Category Name"><input required value={catModal.name} onChange={(e) => setCatModal({ ...catModal, name: e.target.value })} className={inputClass} /></Field>
            <Field label="Icon Name">
              <select value={catModal.icon_name || 'Layers'} onChange={(e) => setCatModal({ ...catModal, icon_name: e.target.value })} className={inputClass}>
                {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </Field>
            <Field label="Description"><textarea rows={2} value={catModal.description || ''} onChange={(e) => setCatModal({ ...catModal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Delete"
        message={`Delete "${deleteTarget?.item?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget.type === 'category') await portfolioApi.deleteSkillCategory(deleteTarget.item.id);
          else await portfolioApi.deleteSkill(deleteTarget.item.id);
          setDeleteTarget(null);
          await load();
          toast.success('Deleted.');
        }}
      />
    </div>
  );
}

// 2. Experience Management
export function ExperienceManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listExperiences(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateExperience(modal.id, modal);
      else await portfolioApi.createExperience(modal);
      toast.success('Experience saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Experience Management"
        subtitle="Manage your verified professional software engineering history."
        actionLabel="Add Experience"
        onAction={() =>
          setModal({
            company_name: '',
            job_title: '',
            employment_type: 'Full-time',
            location: '',
            start_date: '',
            end_date: '',
            is_current: false,
            description: '',
            responsibilities: [],
            technologies: [],
            achievements: [],
            company_url: '',
            is_published: true,
          })
        }
      />

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No experience records yet. Add verified experience entries above.
          </div>
        ) : items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.job_title}</h3>
              <p className="text-sm text-blue-300">{item.company_name} · {item.start_date?.slice(0, 7)} — {item.is_current ? 'Present' : item.end_date?.slice(0, 7)}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderExperiences, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderExperiences, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateExperience(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, start_date: item.start_date?.slice(0, 10) || '', end_date: item.end_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Experience' : 'Add Experience'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving} wide>
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Company Name"><input required value={modal.company_name} onChange={(e) => setModal({ ...modal, company_name: e.target.value })} className={inputClass} /></Field>
              <Field label="Job Title"><input required value={modal.job_title} onChange={(e) => setModal({ ...modal, job_title: e.target.value })} className={inputClass} /></Field>
              <Field label="Employment Type"><input value={modal.employment_type || ''} onChange={(e) => setModal({ ...modal, employment_type: e.target.value })} className={inputClass} /></Field>
              <Field label="Location"><input value={modal.location || ''} onChange={(e) => setModal({ ...modal, location: e.target.value })} className={inputClass} /></Field>
              <Field label="Start Date"><input required type="date" value={modal.start_date || ''} onChange={(e) => setModal({ ...modal, start_date: e.target.value })} className={inputClass} /></Field>
              <Field label="End Date"><input type="date" disabled={modal.is_current} value={modal.end_date || ''} onChange={(e) => setModal({ ...modal, end_date: e.target.value })} className={inputClass} /></Field>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={Boolean(modal.is_current)} onChange={(e) => setModal({ ...modal, is_current: e.target.checked })} />
              I currently work here
            </label>
            <Field label="Job Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
            <ArrayInput label="Responsibilities" items={modal.responsibilities} onChange={(v) => setModal({ ...modal, responsibilities: v })} />
            <ArrayInput label="Technologies Used" items={modal.technologies} onChange={(v) => setModal({ ...modal, technologies: v })} />
            <ArrayInput label="Achievements" items={modal.achievements} onChange={(v) => setModal({ ...modal, achievements: v })} />
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        message={`Delete "${deleteTarget?.job_title} at ${deleteTarget?.company_name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteExperience(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 3. Certifications Management
export function CertificationsManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listCertifications(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateCertification(modal.id, modal);
      else await portfolioApi.createCertification(modal);
      toast.success('Certification saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save certification.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Certifications"
        subtitle="Manage professional credentials, issuing organizations, and certificate images."
        actionLabel="Add Certification"
        onAction={() => setModal({ name: '', issuing_organization: '', issue_date: '', credential_url: '', certificate_image_url: '', description: '', is_published: true })}
      />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">No certifications added yet.</div>
        ) : items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.name}</h3>
              <p className="text-xs text-blue-300">{item.issuing_organization} · {item.issue_date?.slice(0, 10) || 'No date'}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderCertifications, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderCertifications, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateCertification(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, issue_date: item.issue_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Certification' : 'Add Certification'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Certification Name"><input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} className={inputClass} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Issuing Organization"><input required value={modal.issuing_organization} onChange={(e) => setModal({ ...modal, issuing_organization: e.target.value })} className={inputClass} /></Field>
              <Field label="Issue Date"><input type="date" value={modal.issue_date || ''} onChange={(e) => setModal({ ...modal, issue_date: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label="Credential URL"><input value={modal.credential_url || ''} onChange={(e) => setModal({ ...modal, credential_url: e.target.value })} className={inputClass} /></Field>
            <MediaUrlField label="Certificate Image" value={modal.certificate_image_url} onChange={(url) => setModal({ ...modal, certificate_image_url: url })} category="certificate" />
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        message={`Delete "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteCertification(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 4. Achievements Management
export function AchievementsManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listAchievements(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateAchievement(modal.id, modal);
      else await portfolioApi.createAchievement(modal);
      toast.success('Achievement saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save achievement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Achievements"
        subtitle="Manage awards, hackathon recognitions, and engineering honors."
        actionLabel="Add Achievement"
        onAction={() => setModal({ title: '', category: '', issuer_or_context: '', achieved_date: '', description: '', reference_url: '', is_published: true })}
      />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">No achievements added yet.</div>
        ) : items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="text-xs text-amber-300">{item.issuer_or_context || item.category}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderAchievements, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderAchievements, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateAchievement(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, achieved_date: item.achieved_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Achievement' : 'Add Achievement'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Title"><input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} className={inputClass} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Issuer / Context"><input value={modal.issuer_or_context || ''} onChange={(e) => setModal({ ...modal, issuer_or_context: e.target.value })} className={inputClass} /></Field>
              <Field label="Achieved Date"><input type="date" value={modal.achieved_date || ''} onChange={(e) => setModal({ ...modal, achieved_date: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label="Reference URL"><input value={modal.reference_url || ''} onChange={(e) => setModal({ ...modal, reference_url: e.target.value })} className={inputClass} /></Field>
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Achievement"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteAchievement(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}
