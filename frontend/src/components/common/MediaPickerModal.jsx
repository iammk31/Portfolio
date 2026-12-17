import React, { useEffect, useState } from 'react';
import { Upload, X, Search, Check, FileText, Image as ImageIcon } from 'lucide-react';
import { portfolioApi } from '../../api/portfolioApi';
import { useToast } from '../../context/ToastContext';

export function MediaPickerModal({ open, onClose, onSelect, category = 'other', acceptPdf = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await portfolioApi.listMedia({ category: filterCat, search });
      setItems(data);
    } catch {
      toast.error('Failed to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open, filterCat]);

  if (!open) return null;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('alt_text', file.name);
      const uploaded = await portfolioApi.uploadMedia(formData);
      toast.success('File uploaded to Media Library.');
      setItems((prev) => [uploaded, ...prev]);
      onSelect(uploaded);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="glass-panel rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h3 className="text-lg font-semibold text-white">Select or Upload Media</h3>
            <p className="text-xs text-slate-400">Choose an existing asset or upload a new file directly.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center gap-3 bg-slate-950/50">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search filename or alt text..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-sm text-white"
          >
            <option value="all">All Categories</option>
            <option value="profile">Profile</option>
            <option value="project_logo">Project Logos</option>
            <option value="project_thumbnail">Project Thumbnails</option>
            <option value="screenshot">Screenshots</option>
            <option value="certificate">Certificates</option>
            <option value="resume">Resumes</option>
            <option value="diagram">Diagrams</option>
            <option value="other">Other</option>
          </select>
          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium text-white transition-colors">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload New'}
            <input
              type="file"
              className="hidden"
              accept={acceptPdf ? 'image/*,application/pdf' : 'image/*'}
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading media assets...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              No media assets found. Upload a file above to get started.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((asset) => {
                const isPdf = asset.mime_type === 'application/pdf';
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    className="group relative rounded-xl border border-white/10 bg-slate-900/70 hover:border-blue-500/60 overflow-hidden text-left transition-all"
                  >
                    <div className="aspect-video bg-slate-950 flex items-center justify-center overflow-hidden">
                      {isPdf ? (
                        <FileText className="w-10 h-10 text-blue-400" />
                      ) : asset.url ? (
                        <img src={asset.url} alt={asset.alt_text || asset.original_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-slate-500" />
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-slate-200 truncate">{asset.original_name}</p>
                      <p className="text-[11px] text-slate-400 capitalize mt-0.5">{asset.category.replace('_', ' ')}</p>
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-blue-600 text-white p-1 rounded-full">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
