import React, { useEffect, useState } from 'react';
import { portfolioApi } from '../../../api/portfolioApi';
import { useToast } from '../../../context/ToastContext';
import {
  AdminHeader,
  AdminToolbar,
  ArrayInput,
  Field,
  FormModal,
  RowActions,
  inputClass,
  reorderItems,
} from '../../../components/admin/AdminUi';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { AVAILABLE_ICONS } from '../../../components/common/IconResolver';
import { Check, Upload, RefreshCw, Copy, FileText, Trash2, Edit3 } from 'lucide-react';

// 1. Currently Working On
export function CurrentlyWorkingModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listCurrentWork(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...modal, progress_percentage: Number(modal.progress_percentage || 0) };
      if (modal.id) await portfolioApi.updateCurrentWork(modal.id, payload);
      else await portfolioApi.createCurrentWork(payload);
      toast.success('Update saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save update.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Currently Working On"
        subtitle='Manage updates for the "What I&#39;m Building Right Now" section.'
        actionLabel="Add Update"
        onAction={() =>
          setModal({
            project_name: '',
            activity_title: '',
            description: '',
            features_being_implemented: [],
            technologies: [],
            current_challenges: [],
            progress_percentage: 50,
            progress_status: 'In Progress',
            latest_update_date: new Date().toISOString().slice(0, 10),
            is_active: true,
            is_published: true,
          })
        }
      />

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-white">{item.project_name}</h3>
                {item.is_active && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    CURRENTLY ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-300 mt-0.5">{item.activity_title} · {item.progress_percentage}%</p>
            </div>
            <div className="flex items-center gap-2">
              {!item.is_active && (
                <button
                  type="button"
                  onClick={async () => { await portfolioApi.updateCurrentWork(item.id, { is_active: true }); await load(); toast.success('Marked as active.'); }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs"
                >
                  <Check className="w-3.5 h-3.5" /> Set Active
                </button>
              )}
              <RowActions
                onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderCurrentWork, load, toast)}
                onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderCurrentWork, load, toast)}
                disableUp={idx === 0}
                disableDown={idx === items.length - 1}
                isPublished={item.is_published}
                onTogglePublish={async () => { await portfolioApi.updateCurrentWork(item.id, { is_published: !item.is_published }); await load(); }}
                onEdit={() => setModal({ ...item, latest_update_date: item.latest_update_date?.slice(0, 10) || '' })}
                onDelete={() => setDeleteTarget(item)}
              />
            </div>
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Building Update' : 'Add Building Update'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving} wide>
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Project Name"><input required value={modal.project_name} onChange={(e) => setModal({ ...modal, project_name: e.target.value })} className={inputClass} /></Field>
              <Field label="Activity Title"><input required value={modal.activity_title} onChange={(e) => setModal({ ...modal, activity_title: e.target.value })} className={inputClass} /></Field>
              <Field label="Progress Status"><input value={modal.progress_status || ''} onChange={(e) => setModal({ ...modal, progress_status: e.target.value })} className={inputClass} /></Field>
              <Field label="Latest Update Date"><input type="date" value={modal.latest_update_date || ''} onChange={(e) => setModal({ ...modal, latest_update_date: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label={`Progress: ${modal.progress_percentage}%`}>
              <input type="range" min="0" max="100" value={modal.progress_percentage} onChange={(e) => setModal({ ...modal, progress_percentage: Number(e.target.value) })} className="w-full" />
            </Field>
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
            <ArrayInput label="Features Being Implemented" items={modal.features_being_implemented} onChange={(v) => setModal({ ...modal, features_being_implemented: v })} />
            <ArrayInput label="Technologies Being Used" items={modal.technologies} onChange={(v) => setModal({ ...modal, technologies: v })} />
            <ArrayInput label="Current Challenges" items={modal.current_challenges} onChange={(v) => setModal({ ...modal, current_challenges: v })} />
            <div className="flex gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={Boolean(modal.is_active)} onChange={(e) => setModal({ ...modal, is_active: e.target.checked })} />
                Mark as Currently Active
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={Boolean(modal.is_published)} onChange={(e) => setModal({ ...modal, is_published: e.target.checked })} />
                Published
              </label>
            </div>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Update"
        message={`Delete "${deleteTarget?.activity_title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteCurrentWork(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 2. Learning Journey
export function LearningJourneyModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listLearning(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...modal, progress_percentage: Number(modal.progress_percentage || 0) };
      if (modal.id) await portfolioApi.updateLearning(modal.id, payload);
      else await portfolioApi.createLearning(payload);
      toast.success('Learning topic saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save learning topic.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Learning Journey"
        subtitle='Manage topics for "Always Learning. Always Building."'
        actionLabel="Add Learning Topic"
        onAction={() => setModal({ topic_name: '', description: '', learning_status: 'exploring', progress_percentage: 40, start_date: '', completion_date: '', related_resources: [], icon_name: 'BookOpen', is_published: true })}
      />

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.topic_name}</h3>
              <p className="text-xs text-violet-300 font-mono">{item.learning_status} · {item.progress_percentage}%</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderLearning, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderLearning, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateLearning(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, start_date: item.start_date?.slice(0, 10) || '', completion_date: item.completion_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Learning Topic' : 'Add Learning Topic'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Topic Name"><input required value={modal.topic_name} onChange={(e) => setModal({ ...modal, topic_name: e.target.value })} className={inputClass} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Status">
                <select value={modal.learning_status} onChange={(e) => setModal({ ...modal, learning_status: e.target.value })} className={inputClass}>
                  <option value="exploring">Exploring</option>
                  <option value="in_progress">In Progress</option>
                  <option value="practicing">Practicing</option>
                  <option value="completed">Completed</option>
                </select>
              </Field>
              <Field label="Icon Name">
                <select value={modal.icon_name || 'BookOpen'} onChange={(e) => setModal({ ...modal, icon_name: e.target.value })} className={inputClass}>
                  {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
              </Field>
              <Field label="Start Date"><input type="date" value={modal.start_date || ''} onChange={(e) => setModal({ ...modal, start_date: e.target.value })} className={inputClass} /></Field>
              <Field label="Completion Date"><input type="date" value={modal.completion_date || ''} onChange={(e) => setModal({ ...modal, completion_date: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label={`Progress: ${modal.progress_percentage}%`}>
              <input type="range" min="0" max="100" value={modal.progress_percentage} onChange={(e) => setModal({ ...modal, progress_percentage: Number(e.target.value) })} className="w-full" />
            </Field>
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Learning Topic"
        message={`Delete "${deleteTarget?.topic_name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteLearning(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 3. Development Timeline
export function DevelopmentTimelineModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listTimeline(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateTimeline(modal.id, modal);
      else await portfolioApi.createTimeline(modal);
      toast.success('Milestone saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save milestone.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Development Timeline"
        subtitle="Chronicle career milestones, projects completed, technologies mastered, and growth."
        actionLabel="Add Milestone"
        onAction={() => setModal({ title: '', milestone_type: 'growth', event_date: '', date_label: '', organization: '', description: '', tags: [], is_published: true })}
      />

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">No timeline milestones yet.</div>
        ) : items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="text-xs font-mono text-slate-400">{item.milestone_type} · {item.date_label || item.event_date?.slice(0, 10)}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderTimeline, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderTimeline, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateTimeline(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, event_date: item.event_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Milestone' : 'Add Milestone'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Title"><input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} className={inputClass} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Type">
                <select value={modal.milestone_type} onChange={(e) => setModal({ ...modal, milestone_type: e.target.value })} className={inputClass}>
                  <option value="career">Career</option>
                  <option value="project">Project</option>
                  <option value="technology">Technology</option>
                  <option value="achievement">Achievement</option>
                  <option value="growth">Growth</option>
                  <option value="education">Education</option>
                </select>
              </Field>
              <Field label="Event Date"><input type="date" value={modal.event_date || ''} onChange={(e) => setModal({ ...modal, event_date: e.target.value })} className={inputClass} /></Field>
              <Field label="Custom Date Label"><input placeholder="e.g. 2025 Q4" value={modal.date_label || ''} onChange={(e) => setModal({ ...modal, date_label: e.target.value })} className={inputClass} /></Field>
              <Field label="Organization / Context"><input value={modal.organization || ''} onChange={(e) => setModal({ ...modal, organization: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
            <ArrayInput label="Tags" items={modal.tags} onChange={(v) => setModal({ ...modal, tags: v })} />
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Milestone"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteTimeline(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 4. Contact Inquiries
export function ContactInquiriesModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => setItems((await portfolioApi.listInquiries({ status: statusFilter, search })) || []);
  useEffect(() => { load(); }, [statusFilter, search]);

  const updateStatus = async (id, status, admin_notes) => {
    await portfolioApi.updateInquiry(id, { status, admin_notes });
    toast.success(`Inquiry marked ${status}.`);
    await load();
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Contact Inquiries" subtitle="Review, annotate, and manage messages submitted via your portfolio." />

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { value: 'all', label: 'All Status' },
          { value: 'unread', label: 'Unread' },
          { value: 'read', label: 'Read' },
          { value: 'replied', label: 'Replied' },
          { value: 'archived', label: 'Archived' },
        ]}
      />

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">No contact inquiries found.</div>
        ) : items.map((inq) => (
          <div key={inq.id} className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{inq.subject}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-blue-500/15 text-blue-300 border border-blue-500/30">
                    {inq.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  From <strong className="text-slate-200">{inq.name}</strong> ({inq.email}) · {new Date(inq.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq.id, e.target.value, inq.admin_notes)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-white"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSelected(inq)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200"
                >
                  Notes
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(inq)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-200 whitespace-pre-wrap bg-slate-950/60 p-3.5 rounded-xl border border-white/5">
              {inq.message}
            </p>
            {inq.admin_notes && <p className="text-xs text-amber-300 font-mono">Note: {inq.admin_notes}</p>}
          </div>
        ))}
      </div>

      <FormModal
        open={Boolean(selected)}
        title="Admin Inquiry Notes"
        onClose={() => setSelected(null)}
        onSubmit={async (e) => {
          e.preventDefault();
          await updateStatus(selected.id, selected.status, selected.admin_notes);
          setSelected(null);
        }}
      >
        {selected && (
          <Field label="Private Notes">
            <textarea rows={4} value={selected.admin_notes || ''} onChange={(e) => setSelected({ ...selected, admin_notes: e.target.value })} className={inputClass} />
          </Field>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        message={`Delete inquiry "${deleteTarget?.subject}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteInquiry(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 5. Media Library
export function MediaLibraryModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [uploadCat, setUploadCat] = useState('project_thumbnail');
  const [uploading, setUploading] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => setItems((await portfolioApi.listMedia({ category, search })) || []);
  useEffect(() => { load(); }, [category, search]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', uploadCat);
      fd.append('alt_text', file.name);
      await portfolioApi.uploadMedia(fd);
      toast.success('Uploaded to Media Library.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id, file) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      await portfolioApi.replaceMedia(id, fd);
      toast.success('Media asset replaced.');
      await load();
    } catch {
      toast.error('Failed to replace asset.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Media Library"
        subtitle="Upload, organize, replace, and manage images, certificates, screenshots, and resume PDFs."
        extra={
          <div className="flex items-center gap-2">
            <select value={uploadCat} onChange={(e) => setUploadCat(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white">
              <option value="profile">Profile</option>
              <option value="project_logo">Project Logo</option>
              <option value="project_thumbnail">Project Thumbnail</option>
              <option value="screenshot">Screenshot</option>
              <option value="certificate">Certificate</option>
              <option value="resume">Resume PDF</option>
              <option value="diagram">Diagram</option>
              <option value="other">Other</option>
            </select>
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload File'}
              <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>
        }
      />

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        filterValue={category}
        onFilterChange={setCategory}
        filterOptions={[
          { value: 'all', label: 'All Categories' },
          { value: 'profile', label: 'Profile' },
          { value: 'project_logo', label: 'Project Logos' },
          { value: 'project_thumbnail', label: 'Project Thumbnails' },
          { value: 'screenshot', label: 'Screenshots' },
          { value: 'certificate', label: 'Certificates' },
          { value: 'resume', label: 'Resumes' },
          { value: 'diagram', label: 'Diagrams' },
          { value: 'other', label: 'Other' },
        ]}
      />

      {items.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-400">No media files in this category yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((asset) => {
            const isPdf = asset.mime_type === 'application/pdf';
            return (
              <div key={asset.id} className="glass-panel rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between">
                <div className="aspect-video bg-slate-950 flex items-center justify-center overflow-hidden">
                  {isPdf ? (
                    <FileText className="w-12 h-12 text-blue-400" />
                  ) : (
                    <img src={asset.url} alt={asset.alt_text || asset.original_name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-4 space-y-2">
                  <p className="text-sm font-semibold text-white truncate">{asset.original_name}</p>
                  <p className="text-xs font-mono text-slate-400">{asset.category} · {(asset.size_bytes / 1024).toFixed(1)} KB</p>
                  {asset.alt_text && <p className="text-xs text-slate-400 truncate">Alt: {asset.alt_text}</p>}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => { navigator.clipboard.writeText(asset.url); toast.info('URL copied.'); }}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Copy URL"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <label className="cursor-pointer p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300" title="Replace File">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <input type="file" className="hidden" accept="image/*,application/pdf" onChange={(e) => handleReplace(asset.id, e.target.files?.[0])} />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditModal(asset)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-blue-500/20 text-slate-300"
                      title="Edit Metadata"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-red-400 ml-auto"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FormModal
        open={Boolean(editModal)}
        title="Edit Media Metadata"
        onClose={() => setEditModal(null)}
        onSubmit={async (e) => {
          e.preventDefault();
          await portfolioApi.updateMediaMeta(editModal.id, {
            category: editModal.category,
            alt_text: editModal.alt_text,
            description: editModal.description,
          });
          setEditModal(null);
          await load();
          toast.success('Metadata updated.');
        }}
      >
        {editModal && (
          <>
            <Field label="Category">
              <select value={editModal.category} onChange={(e) => setEditModal({ ...editModal, category: e.target.value })} className={inputClass}>
                <option value="profile">Profile</option>
                <option value="project_logo">Project Logo</option>
                <option value="project_thumbnail">Project Thumbnail</option>
                <option value="screenshot">Screenshot</option>
                <option value="certificate">Certificate</option>
                <option value="resume">Resume</option>
                <option value="diagram">Diagram</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Alt Text"><input value={editModal.alt_text || ''} onChange={(e) => setEditModal({ ...editModal, alt_text: e.target.value })} className={inputClass} /></Field>
            <Field label="Description"><textarea rows={3} value={editModal.description || ''} onChange={(e) => setEditModal({ ...editModal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={`Permanently delete "${deleteTarget?.original_name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteMedia(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}
