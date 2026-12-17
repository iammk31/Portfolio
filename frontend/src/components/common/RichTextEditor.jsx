import React, { useRef, useState } from 'react';
import { Bold, Italic, List, Code, Heading2, Eye, Edit3 } from 'lucide-react';

export function RichTextEditor({ label, value = '', onChange, rows = 5, placeholder = 'Write content...' }) {
  const [preview, setPreview] = useState(false);
  const textareaRef = useRef(null);

  const wrapSelection = (before, after = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = (value || '').slice(start, end);
    const next = (value || '').slice(0, start) + before + selected + after + (value || '').slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-slate-300 uppercase tracking-wider">{label}</label>}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 bg-slate-950/60">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => wrapSelection('## ', '')}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Heading"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('**', '**')}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('*', '*')}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('- ', '')}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Bullet item"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('`', '`')}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300"
              title="Inline code"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-2 py-1 rounded hover:bg-white/10"
          >
            {preview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {preview ? 'Edit' : 'Preview'}
          </button>
        </div>
        {preview ? (
          <div className="p-3.5 min-h-[120px] text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
            {value || <span className="text-slate-500 italic">Nothing to preview yet.</span>}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            rows={rows}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-y"
          />
        )}
      </div>
    </div>
  );
}

export function FormattedText({ text, className = 'text-slate-300 leading-relaxed space-y-2' }) {
  if (!text) return null;
  const lines = String(text).split('\n');
  return (
    <div className={className}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;
        if (trimmed.startsWith('## ')) {
          return (
            <h4 key={idx} className="text-base font-semibold text-white pt-2">
              {trimmed.slice(3)}
            </h4>
          );
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 text-sm sm:text-base">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return (
          <p key={idx} className="text-sm sm:text-base">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(str) {
  const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded bg-slate-800 text-blue-300 font-mono text-xs">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
