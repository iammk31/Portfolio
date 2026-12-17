import React, { useState } from 'react';
import {
  Search,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { MediaPickerModal } from '../common/MediaPickerModal';

export function AdminHeader({ title, subtitle, actionLabel, onAction, extra }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {extra}
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export function AdminToolbar({ search, onSearch, filterValue, onFilterChange, filterOptions, sortValue, onSortChange, sortOptions }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {onSearch && (
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search records..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
      )}
      {filterOptions && (
        <select
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white"
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
      {sortOptions && (
        <select
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export function RowActions({
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
  isPublished,
  onTogglePublish,
  onEdit,
  onDelete,
  extra,
}) {
  return (
    <div className="flex items-center gap-1.5">
      {onMoveUp && (
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disableUp}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30"
          title="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          onClick={onMoveDown}
          disabled={disableDown}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30"
          title="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}
      {onTogglePublish && (
        <button
          type="button"
          onClick={onTogglePublish}
          className={`p-1.5 rounded-lg border transition-colors ${
            isPublished
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
          }`}
          title={isPublished ? 'Unpublish' : 'Publish'}
        >
          {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
      )}
      {extra}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 text-slate-300 hover:text-blue-300"
          title="Edit"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function FormModal({ open, title, onClose, onSubmit, saving, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div
        className={`glass-panel rounded-2xl w-full ${
          wide ? 'max-w-4xl' : 'max-w-2xl'
        } max-h-[90vh] flex flex-col border border-white/15 overflow-hidden shadow-2xl`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h3 className="text-lg font-display font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto space-y-4 flex-1">{children}</div>
          <div className="px-6 py-4 border-t border-white/10 bg-slate-950/60 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500';

export function ArrayInput({ label, items = [], onChange, placeholder = 'Add item and press Enter...' }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const val = draft.trim();
    if (!val) return;
    onChange([...(items || []), val]);
    setDraft('');
  };

  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className={inputClass}
        />
        <button
          type="button"
          onClick={add}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white shrink-0"
        >
          Add
        </button>
      </div>
      {(items || []).length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {items.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-white/10 text-xs text-slate-200"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </Field>
  );
}

export function MediaUrlField({ label, value, onChange, category = 'other', acceptPdf = false }) {
  const [open, setOpen] = useState(false);
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /uploads/..."
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white shrink-0"
        >
          <ImageIcon className="w-4 h-4 text-blue-400" />
          Library
        </button>
      </div>
      <MediaPickerModal
        open={open}
        onClose={() => setOpen(false)}
        category={category}
        acceptPdf={acceptPdf}
        onSelect={(asset) => onChange(asset.url)}
      />
    </Field>
  );
}

export async function reorderItems(list, index, direction, persistFn, reloadFn, toast) {
  const targetIdx = index + direction;
  if (targetIdx < 0 || targetIdx >= list.length) return;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIdx, 0, moved);
  const payload = copy.map((item, idx) => ({ id: item.id, display_order: idx + 1 }));
  try {
    await persistFn(payload);
    await reloadFn();
    toast.success('Order updated.');
  } catch {
    toast.error('Failed to reorder items.');
  }
}
