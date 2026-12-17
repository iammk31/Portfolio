import React, { useEffect, useState } from 'react';
import { portfolioApi } from '../../../api/portfolioApi';
import { useToast } from '../../../context/ToastContext';
import { useAuth } from '../../../context/AuthContext';
import {
  AdminHeader,
  Field,
  inputClass,
  MediaUrlField,
  RowActions,
  FormModal,
  reorderItems,
} from '../../../components/admin/AdminUi';
import { RichTextEditor } from '../../../components/common/RichTextEditor';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { AVAILABLE_ICONS } from '../../../components/common/IconResolver';
import { Check, Plus, FileDown } from 'lucide-react';

// 1. Profile Management + Interests
export function ProfileManagementModule() {
  const toast = useToast();
  const [profile, setProfile] = useState({
    full_name: '',
    professional_title: '',
    subtitle: '',
    short_intro: '',
    summary: '',
    profile_image_url: '',
    email: '',
    phone: '',
    location: '',
    availability_status: '',
    availability_badge: true,
    years_experience_label: '',
  });
  const [interests, setInterests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [interestModal, setInterestModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    const [p, ints] = await Promise.all([portfolioApi.getProfile(), portfolioApi.listInterests(true)]);
    if (p) setProfile((prev) => ({ ...prev, ...p }));
    setInterests(ints || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.saveProfile(profile);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInterest = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (interestModal.id) {
        await portfolioApi.updateInterest(interestModal.id, interestModal);
        toast.success('Interest updated.');
      } else {
        await portfolioApi.createInterest(interestModal);
        toast.success('Interest added.');
      }
      setInterestModal(null);
      await load();
    } catch {
      toast.error('Failed to save interest.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <AdminHeader title="Profile Management" subtitle="Manage your Hero identity, photo, summary, and animated interests." />

      <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Full Name">
            <input required value={profile.full_name || ''} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Professional Title">
            <input required value={profile.professional_title || ''} onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Subtitle">
            <input value={profile.subtitle || ''} onChange={(e) => setProfile({ ...profile, subtitle: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Engineering Focus Label">
            <input value={profile.years_experience_label || ''} onChange={(e) => setProfile({ ...profile, years_experience_label: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Email">
            <input value={profile.email || ''} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Location">
            <input value={profile.location || ''} onChange={(e) => setProfile({ ...profile, location: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Availability Status">
            <input value={profile.availability_status || ''} onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })} className={inputClass} />
          </Field>
          <MediaUrlField
            label="Profile Photograph"
            value={profile.profile_image_url}
            onChange={(url) => setProfile({ ...profile, profile_image_url: url })}
            category="profile"
          />
        </div>

        <Field label="Short Hero Introduction">
          <textarea required rows={3} value={profile.short_intro || ''} onChange={(e) => setProfile({ ...profile, short_intro: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Professional Summary">
          <textarea required rows={4} value={profile.summary || ''} onChange={(e) => setProfile({ ...profile, summary: e.target.value })} className={inputClass} />
        </Field>

        <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(profile.availability_badge)}
            onChange={(e) => setProfile({ ...profile, availability_badge: e.target.checked })}
          />
          Show availability badge in Hero
        </label>

        <div className="pt-2">
          <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Professional Interests */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Animated Professional Interests</h2>
            <p className="text-xs text-slate-400">Displayed in Hero typing animation.</p>
          </div>
          <button
            type="button"
            onClick={() => setInterestModal({ label: '', description: '', icon_name: 'Cpu', is_published: true })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Plus className="w-4 h-4" /> Add Interest
          </button>
        </div>

        <div className="space-y-2">
          {interests.map((item, idx) => (
            <div key={item.id} className="p-3.5 rounded-xl bg-slate-900/70 border border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">{item.label}</p>
                {item.description && <p className="text-xs text-slate-400">{item.description}</p>}
              </div>
              <RowActions
                onMoveUp={() => reorderItems(interests, idx, -1, portfolioApi.reorderInterests, load, toast)}
                onMoveDown={() => reorderItems(interests, idx, 1, portfolioApi.reorderInterests, load, toast)}
                disableUp={idx === 0}
                disableDown={idx === interests.length - 1}
                isPublished={item.is_published}
                onTogglePublish={async () => {
                  await portfolioApi.updateInterest(item.id, { is_published: !item.is_published });
                  await load();
                }}
                onEdit={() => setInterestModal(item)}
                onDelete={() => setDeleteTarget(item)}
              />
            </div>
          ))}
        </div>
      </div>

      <FormModal
        open={Boolean(interestModal)}
        title={interestModal?.id ? 'Edit Interest' : 'Add Professional Interest'}
        onClose={() => setInterestModal(null)}
        onSubmit={handleSaveInterest}
        saving={saving}
      >
        {interestModal && (
          <>
            <Field label="Label">
              <input required value={interestModal.label} onChange={(e) => setInterestModal({ ...interestModal, label: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Description">
              <textarea rows={2} value={interestModal.description || ''} onChange={(e) => setInterestModal({ ...interestModal, description: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Icon Name">
              <select value={interestModal.icon_name || 'Cpu'} onChange={(e) => setInterestModal({ ...interestModal, icon_name: e.target.value })} className={inputClass}>
                {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Interest"
        message={`Delete "${deleteTarget?.label}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await portfolioApi.deleteInterest(deleteTarget.id);
          setDeleteTarget(null);
          await load();
          toast.success('Deleted.');
        }}
      />
    </div>
  );
}

// 2. About Management
export function AboutManagementModule() {
  const toast = useToast();
  const [about, setAbout] = useState({
    headline: '',
    journey: '',
    background: '',
    areas_of_expertise: '',
    engineering_interests: '',
    development_philosophy: '',
    career_goals: '',
    show_verified_stats: true,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    portfolioApi.getAbout().then((d) => d && setAbout((prev) => ({ ...prev, ...d })));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.saveAbout(about);
      toast.success('About section updated.');
    } catch {
      toast.error('Failed to update About section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="About Management" subtitle="Edit your development journey, philosophy, expertise, and career goals." />
      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
        <Field label="Section Headline">
          <input required value={about.headline || ''} onChange={(e) => setAbout({ ...about, headline: e.target.value })} className={inputClass} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <RichTextEditor label="Development Journey" value={about.journey} onChange={(v) => setAbout({ ...about, journey: v })} rows={4} />
          <RichTextEditor label="Professional Background" value={about.background} onChange={(v) => setAbout({ ...about, background: v })} rows={4} />
          <RichTextEditor label="Areas of Expertise" value={about.areas_of_expertise} onChange={(v) => setAbout({ ...about, areas_of_expertise: v })} rows={4} />
          <RichTextEditor label="Engineering Interests" value={about.engineering_interests} onChange={(v) => setAbout({ ...about, engineering_interests: v })} rows={4} />
          <RichTextEditor label="Development Philosophy" value={about.development_philosophy} onChange={(v) => setAbout({ ...about, development_philosophy: v })} rows={4} />
          <RichTextEditor label="Career Goals" value={about.career_goals} onChange={(v) => setAbout({ ...about, career_goals: v })} rows={4} />
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
          <input type="checkbox" checked={Boolean(about.show_verified_stats)} onChange={(e) => setAbout({ ...about, show_verified_stats: e.target.checked })} />
          Display live verified database counters (Projects, Skills, Learning Topics, Credentials)
        </label>
        <div>
          <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
            {saving ? 'Saving...' : 'Save About Details'}
          </button>
        </div>
      </form>
    </div>
  );
}

// 3. Education Management
export function EducationManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listEducation(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateEducation(modal.id, modal);
      else await portfolioApi.createEducation(modal);
      toast.success('Education record saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save education record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Education Management"
        subtitle="Manage academic degrees, coursework, and institutions."
        actionLabel="Add Education"
        onAction={() => setModal({ institution: '', degree: '', field_of_study: '', start_date: '', end_date: '', is_current: false, location: '', description: '', is_published: true })}
      />
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">No education records added yet.</div>
        ) : items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white">{item.degree}</h3>
              <p className="text-sm text-blue-300">{item.institution} {item.field_of_study ? `· ${item.field_of_study}` : ''}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderEducation, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderEducation, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateEducation(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal({ ...item, start_date: item.start_date?.slice(0, 10) || '', end_date: item.end_date?.slice(0, 10) || '' })}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Education' : 'Add Education'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Institution"><input required value={modal.institution} onChange={(e) => setModal({ ...modal, institution: e.target.value })} className={inputClass} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Degree"><input required value={modal.degree} onChange={(e) => setModal({ ...modal, degree: e.target.value })} className={inputClass} /></Field>
              <Field label="Field of Study"><input value={modal.field_of_study || ''} onChange={(e) => setModal({ ...modal, field_of_study: e.target.value })} className={inputClass} /></Field>
              <Field label="Start Date"><input type="date" value={modal.start_date || ''} onChange={(e) => setModal({ ...modal, start_date: e.target.value })} className={inputClass} /></Field>
              <Field label="End Date"><input type="date" disabled={modal.is_current} value={modal.end_date || ''} onChange={(e) => setModal({ ...modal, end_date: e.target.value })} className={inputClass} /></Field>
              <Field label="Grade / GPA"><input value={modal.grade_or_gpa || ''} onChange={(e) => setModal({ ...modal, grade_or_gpa: e.target.value })} className={inputClass} /></Field>
              <Field label="Location"><input value={modal.location || ''} onChange={(e) => setModal({ ...modal, location: e.target.value })} className={inputClass} /></Field>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={Boolean(modal.is_current)} onChange={(e) => setModal({ ...modal, is_current: e.target.checked })} />
              Currently Studying
            </label>
            <Field label="Description"><textarea rows={3} value={modal.description || ''} onChange={(e) => setModal({ ...modal, description: e.target.value })} className={inputClass} /></Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education"
        message={`Delete ${deleteTarget?.degree} at ${deleteTarget?.institution}?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteEducation(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 4. Social Media Management
export function SocialManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listSocialLinks(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateSocialLink(modal.id, modal);
      else await portfolioApi.createSocialLink(modal);
      toast.success('Social link saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save social link.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Social Media Management"
        subtitle="Configure GitHub, LinkedIn, Email, X, and developer profiles."
        actionLabel="Add Social Link"
        onAction={() => setModal({ platform: '', label: '', url: '', icon_name: 'Github', is_published: true })}
      />
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-white">{item.label} <span className="text-xs font-mono text-slate-400">({item.platform})</span></p>
              <p className="text-xs text-blue-300 truncate max-w-md">{item.url}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderSocialLinks, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderSocialLinks, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_published}
              onTogglePublish={async () => { await portfolioApi.updateSocialLink(item.id, { is_published: !item.is_published }); await load(); }}
              onEdit={() => setModal(item)}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Social Link' : 'Add Social Link'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Platform"><input required value={modal.platform} onChange={(e) => setModal({ ...modal, platform: e.target.value })} className={inputClass} /></Field>
              <Field label="Display Label"><input required value={modal.label} onChange={(e) => setModal({ ...modal, label: e.target.value })} className={inputClass} /></Field>
            </div>
            <Field label="URL"><input required value={modal.url} onChange={(e) => setModal({ ...modal, url: e.target.value })} className={inputClass} /></Field>
            <Field label="Icon Name">
              <select value={modal.icon_name || 'Link'} onChange={(e) => setModal({ ...modal, icon_name: e.target.value })} className={inputClass}>
                {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </Field>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Social Link"
        message={`Delete "${deleteTarget?.label}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteSocialLink(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 5. Resume Management
export function ResumeManagementModule() {
  const toast = useToast();
  const [resumes, setResumes] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setResumes((await portfolioApi.listResumes()) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateResume(modal.id, modal);
      else await portfolioApi.createResume(modal);
      toast.success('Resume saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save resume.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Resume Management"
        subtitle="Upload resume PDFs, track downloads, and mark the active public resume."
        actionLabel="Add Resume"
        onAction={() => setModal({ title: 'Mohit Kumar Resume', version: '1.0', file_url: '', file_name: 'Mohit_Kumar_Resume.pdf', is_active: true, notes: '' })}
      />

      <div className="space-y-3">
        {resumes.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
            No resume uploaded yet. Click &quot;Add Resume&quot; and upload a PDF via the Media Library.
          </div>
        ) : resumes.map((r) => (
          <div key={r.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileDown className="w-5 h-5 text-blue-400" />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-white">{r.title}</h3>
                  <span className="text-xs font-mono text-slate-400">v{r.version}</span>
                  {r.is_active && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{r.file_name} · {r.download_count} downloads</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!r.is_active && (
                <button
                  type="button"
                  onClick={async () => { await portfolioApi.updateResume(r.id, { is_active: true }); await load(); toast.success('Active resume updated.'); }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-medium"
                >
                  <Check className="w-3.5 h-3.5" /> Set Active
                </button>
              )}
              <RowActions onEdit={() => setModal(r)} onDelete={() => setDeleteTarget(r)} />
            </div>
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Resume' : 'Upload / Add Resume'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Title"><input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} className={inputClass} /></Field>
              <Field label="Version"><input required value={modal.version} onChange={(e) => setModal({ ...modal, version: e.target.value })} className={inputClass} /></Field>
            </div>
            <MediaUrlField label="Resume PDF File" value={modal.file_url} onChange={(url) => setModal({ ...modal, file_url: url })} category="resume" acceptPdf />
            <Field label="Download Filename"><input required value={modal.file_name} onChange={(e) => setModal({ ...modal, file_name: e.target.value })} className={inputClass} /></Field>
            <Field label="Notes"><textarea rows={2} value={modal.notes || ''} onChange={(e) => setModal({ ...modal, notes: e.target.value })} className={inputClass} /></Field>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={Boolean(modal.is_active)} onChange={(e) => setModal({ ...modal, is_active: e.target.checked })} />
              Set as Active Public Resume
            </label>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteResume(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 6. Admin Account Management
export function AdminAccountModule() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: admin?.fullName || '',
    email: admin?.email || '',
    username: admin?.username || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { fullName: form.fullName, email: form.email, username: form.username };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const updated = await portfolioApi.updateAccount(payload);
      setAdmin(updated);
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
      toast.success('Admin account updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Admin Account" subtitle="Manage your single ADMIN credentials and password." />
      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 border border-white/10 max-w-2xl space-y-4">
        <Field label="Full Name"><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputClass} /></Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Email"><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} /></Field>
          <Field label="Username"><input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} /></Field>
        </div>
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Current Password (only if changing)"><input type="password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className={inputClass} /></Field>
          <Field label="New Password (min 8 chars)"><input type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className={inputClass} /></Field>
        </div>
        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
          {saving ? 'Saving...' : 'Update Account'}
        </button>
      </form>
    </div>
  );
}
