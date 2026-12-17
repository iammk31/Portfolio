import React, { useEffect, useState } from 'react';
import { portfolioApi } from '../../../api/portfolioApi';
import { useToast } from '../../../context/ToastContext';
import {
  AdminHeader,
  Field,
  FormModal,
  MediaUrlField,
  RowActions,
  inputClass,
  reorderItems,
} from '../../../components/admin/AdminUi';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';

// 1. SEO Management
export function SeoManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listSeo()) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.saveSeo(modal.page_key, modal);
      toast.success('SEO metadata updated.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save SEO metadata.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="SEO Management"
        subtitle="Configure meta titles, descriptions, keywords, and Open Graph tags."
        actionLabel="Add / Edit Page SEO"
        onAction={() => setModal({ page_key: 'custom', meta_title: '', meta_description: '', meta_keywords: '', og_image_url: '', robots: 'index, follow' })}
      />

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase text-blue-400">Page: {item.page_key}</span>
              <h3 className="font-semibold text-white mt-0.5">{item.meta_title}</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">{item.meta_description}</p>
            </div>
            <RowActions onEdit={() => setModal(item)} />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={`SEO Metadata: ${modal?.page_key || ''}`} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Page Key"><input required value={modal.page_key} onChange={(e) => setModal({ ...modal, page_key: e.target.value })} className={inputClass} /></Field>
            <Field label="Meta Title"><input required value={modal.meta_title} onChange={(e) => setModal({ ...modal, meta_title: e.target.value })} className={inputClass} /></Field>
            <Field label="Meta Description"><textarea required rows={3} value={modal.meta_description} onChange={(e) => setModal({ ...modal, meta_description: e.target.value })} className={inputClass} /></Field>
            <Field label="Meta Keywords"><input value={modal.meta_keywords || ''} onChange={(e) => setModal({ ...modal, meta_keywords: e.target.value })} className={inputClass} /></Field>
            <MediaUrlField label="Open Graph Image" value={modal.og_image_url} onChange={(url) => setModal({ ...modal, og_image_url: url })} category="other" />
          </>
        )}
      </FormModal>
    </div>
  );
}

// 2. Website Appearance
export function AppearanceModule() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    portfolioApi.getSettings().then((s) => s && setSettings(s));
  }, []);

  if (!settings) return <div className="py-12 text-center text-slate-400">Loading appearance settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.saveSettings({ ...settings, glass_opacity: Number(settings.glass_opacity) });
      toast.success('Website appearance updated.');
    } catch {
      toast.error('Failed to save appearance.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Website Appearance" subtitle="Customize theme accents, glass surfaces, and interactive animations." />
      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 border border-white/10 max-w-2xl space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Primary Accent (Electric Blue)">
            <div className="flex items-center gap-3">
              <input type="color" value={settings.accent_primary || '#3b82f6'} onChange={(e) => setSettings({ ...settings, accent_primary: e.target.value })} className="h-10 w-16 rounded bg-transparent" />
              <span className="text-xs font-mono text-slate-300">{settings.accent_primary}</span>
            </div>
          </Field>
          <Field label="Secondary Accent (Violet)">
            <div className="flex items-center gap-3">
              <input type="color" value={settings.accent_secondary || '#8b5cf6'} onChange={(e) => setSettings({ ...settings, accent_secondary: e.target.value })} className="h-10 w-16 rounded bg-transparent" />
              <span className="text-xs font-mono text-slate-300">{settings.accent_secondary}</span>
            </div>
          </Field>
        </div>

        <Field label={`Glass Surface Opacity: ${settings.glass_opacity}`}>
          <input type="range" min="0.2" max="0.95" step="0.05" value={settings.glass_opacity ?? 0.65} onChange={(e) => setSettings({ ...settings, glass_opacity: Number(e.target.value) })} className="w-full" />
        </Field>

        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={Boolean(settings.enable_animations)} onChange={(e) => setSettings({ ...settings, enable_animations: e.target.checked })} />
            Enable Framer Motion scroll &amp; hover animations
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={Boolean(settings.enable_custom_cursor)} onChange={(e) => setSettings({ ...settings, enable_custom_cursor: e.target.checked })} />
            Enable Hero interactive mouse spotlight
          </label>
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
          {saving ? 'Saving...' : 'Save Appearance'}
        </button>
      </form>
    </div>
  );
}

// 3. Navigation Management
export function NavigationManagementModule() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => setItems((await portfolioApi.listNavigation(true)) || []);
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.id) await portfolioApi.updateNavigation(modal.id, modal);
      else await portfolioApi.createNavigation(modal);
      toast.success('Navigation link saved.');
      setModal(null);
      await load();
    } catch {
      toast.error('Failed to save navigation link.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Navigation Management"
        subtitle="Manage header and footer navigation links, ordering, and visibility."
        actionLabel="Add Link"
        onAction={() => setModal({ label: '', href: '#', location: 'header', is_external: false, is_enabled: true })}
      />

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-blue-500/15 text-blue-300">{item.location}</span>
                <h3 className="font-semibold text-white">{item.label}</h3>
              </div>
              <p className="text-xs font-mono text-slate-400 mt-0.5">{item.href}</p>
            </div>
            <RowActions
              onMoveUp={() => reorderItems(items, idx, -1, portfolioApi.reorderNavigation, load, toast)}
              onMoveDown={() => reorderItems(items, idx, 1, portfolioApi.reorderNavigation, load, toast)}
              disableUp={idx === 0}
              disableDown={idx === items.length - 1}
              isPublished={item.is_enabled}
              onTogglePublish={async () => { await portfolioApi.updateNavigation(item.id, { is_enabled: !item.is_enabled }); await load(); }}
              onEdit={() => setModal(item)}
              onDelete={() => setDeleteTarget(item)}
            />
          </div>
        ))}
      </div>

      <FormModal open={Boolean(modal)} title={modal?.id ? 'Edit Navigation Item' : 'Add Navigation Item'} onClose={() => setModal(null)} onSubmit={handleSave} saving={saving}>
        {modal && (
          <>
            <Field label="Label"><input required value={modal.label} onChange={(e) => setModal({ ...modal, label: e.target.value })} className={inputClass} /></Field>
            <Field label="Target URL or Section Hash"><input required value={modal.href} onChange={(e) => setModal({ ...modal, href: e.target.value })} className={inputClass} /></Field>
            <Field label="Location">
              <select value={modal.location} onChange={(e) => setModal({ ...modal, location: e.target.value })} className={inputClass}>
                <option value="header">Header</option>
                <option value="footer">Footer</option>
              </select>
            </Field>
            <label className="inline-flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={Boolean(modal.is_external)} onChange={(e) => setModal({ ...modal, is_external: e.target.checked })} />
              Open in new tab (External)
            </label>
          </>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Navigation Item"
        message={`Delete "${deleteTarget?.label}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => { await portfolioApi.deleteNavigation(deleteTarget.id); setDeleteTarget(null); await load(); toast.success('Deleted.'); }}
      />
    </div>
  );
}

// 4. General Settings + Homepage Section Control
export function GeneralSettingsModule() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [sections, setSections] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [st, sec] = await Promise.all([portfolioApi.getSettings(), portfolioApi.listSections()]);
    if (st) setSettings(st);
    setSections(sec || []);
  };
  useEffect(() => { load(); }, []);

  if (!settings) return <div className="py-12 text-center text-slate-400">Loading settings...</div>;

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await portfolioApi.saveSettings({ ...settings, glass_opacity: Number(settings.glass_opacity) });
      toast.success('General settings updated.');
    } catch {
      toast.error('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <AdminHeader title="General Settings" subtitle="Configure site metadata, maintenance mode, and homepage section order & visibility." />

      <form onSubmit={handleSaveSettings} className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Site Title"><input required value={settings.site_title || ''} onChange={(e) => setSettings({ ...settings, site_title: e.target.value })} className={inputClass} /></Field>
          <Field label="Primary Email"><input value={settings.primary_email || ''} onChange={(e) => setSettings({ ...settings, primary_email: e.target.value })} className={inputClass} /></Field>
        </div>
        <Field label="Site Tagline"><input value={settings.site_tagline || ''} onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })} className={inputClass} /></Field>
        <Field label="Footer Text"><textarea rows={2} value={settings.footer_text || ''} onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })} className={inputClass} /></Field>
        <Field label="Copyright Text"><input value={settings.copyright_text || ''} onChange={(e) => setSettings({ ...settings, copyright_text: e.target.value })} className={inputClass} /></Field>
        <label className="inline-flex items-center gap-2 text-sm text-amber-300 cursor-pointer">
          <input type="checkbox" checked={Boolean(settings.maintenance_mode)} onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })} />
          Enable Maintenance Mode (hides public site; Admin preview remains active)
        </label>
        <div>
          <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white">
            {saving ? 'Saving...' : 'Save General Settings'}
          </button>
        </div>
      </form>

      {/* Homepage Section Ordering & Enable/Disable */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Homepage Sections Order &amp; Visibility</h2>
          <p className="text-xs text-slate-400">Reorder or enable/disable any public portfolio section dynamically.</p>
        </div>
        <div className="space-y-2">
          {sections.map((sec, idx) => (
            <div key={sec.id} className="p-3.5 rounded-xl bg-slate-900/70 border border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">{sec.title}</p>
                <p className="text-xs font-mono text-slate-400">key: {sec.section_key}</p>
              </div>
              <RowActions
                onMoveUp={() => reorderItems(sections, idx, -1, portfolioApi.reorderSections, load, toast)}
                onMoveDown={() => reorderItems(sections, idx, 1, portfolioApi.reorderSections, load, toast)}
                disableUp={idx === 0}
                disableDown={idx === sections.length - 1}
                isPublished={sec.is_enabled}
                onTogglePublish={async () => {
                  await portfolioApi.updateSection(sec.id, { is_enabled: !sec.is_enabled });
                  await load();
                  toast.success(`Section "${sec.title}" ${!sec.is_enabled ? 'enabled' : 'disabled'}.`);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
