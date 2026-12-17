import React, { useState } from 'react';
import { CornerDownRight, ExternalLink, X } from 'lucide-react';

const ITEMS_PER_PAGE = 9;

export function CertificationsSection({ certifications = [], achievements = [] }) {
  const [tab, setTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const combined = [
    ...certifications.map((c) => ({
      id: c.id,
      kind: 'certification',
      title: c.name,
      issuer: c.issuing_organization,
      date: c.issue_date?.slice(0, 10) || 'Verified',
      url: c.credential_url,
      image: c.certificate_image_url,
      description: c.description,
    })),
    ...achievements.map((a) => ({
      id: a.id,
      kind: 'achievement',
      title: a.title,
      issuer: a.issuer_or_context || a.category || 'Recognition',
      date: a.achieved_date?.slice(0, 10) || 'Verified',
      url: a.reference_url,
      image: a.badge_image_url,
      description: a.description,
    })),
  ];

  if (combined.length === 0) return null;

  const filtered = combined.filter((item) => {
    if (tab === 'certifications') return item.kind === 'certification';
    if (tab === 'achievements') return item.kind === 'achievement';
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  return (
    <section id="certification" className="relative w-full bg-[#F4F1EA] text-[#141414] py-20 md:py-28 px-6 md:px-16">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-14">
          <h2
            className="font-black text-5xl sm:text-6xl md:text-7xl tracking-tight uppercase text-[#141414] inline-flex items-start justify-center"
            style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
          >
            <span>Certifications</span>
            <sup className="ml-1.5 mt-1 text-lg sm:text-2xl font-bold text-[#2563EB] tracking-normal">
              ({filtered.length})
            </sup>
          </h2>
        </div>

        <div className="max-w-3xl mx-auto mb-8 flex flex-wrap items-center justify-center gap-8 font-mono text-xs tracking-widest uppercase">
          {[
            { id: 'all', label: 'ALL' },
            { id: 'certifications', label: 'CERTIFICATIONS' },
            { id: 'achievements', label: 'ACHIEVEMENTS' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setCurrentPage(1);
                setHoveredKey(null);
              }}
              className={`pb-1 transition-colors border-b ${
                tab === t.id ? 'text-[#141414] font-semibold border-[#141414]' : 'text-[#5E5A54] hover:text-[#141414] border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div onMouseLeave={() => setHoveredKey(null)} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {paginated.map((item, idx) => {
            const key = `${item.id}-${idx}`;
            const isHovered = hoveredKey === key;
            const isDimmed = hoveredKey !== null && !isHovered;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedItem(item)}
                onMouseEnter={() => setHoveredKey(key)}
                className={`text-left rounded-lg px-6 py-7 flex flex-col justify-between min-h-[124px] transition-all duration-200 cursor-pointer border ${
                  isHovered
                    ? 'bg-white border-[rgba(20,20,20,0.16)] shadow-[0_10px_28px_rgba(20,20,20,0.08)]'
                    : isDimmed
                      ? 'bg-transparent border-transparent opacity-40'
                      : 'bg-white border-[rgba(20,20,20,0.06)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4 w-full">
                  <h3 className="font-semibold text-base sm:text-lg text-[#141414] leading-snug line-clamp-2">{item.title}</h3>
                  <CornerDownRight
                    size={14}
                    className={`flex-shrink-0 mt-1 transition-colors ${isHovered ? 'text-[#2563EB]' : 'text-[#5E5A54]'}`}
                  />
                </div>
                <p className="font-mono text-xs text-[#5E5A54] truncate w-full mt-3">
                  {item.issuer} · {item.date}
                </p>
              </button>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-10 font-mono text-xs tracking-widest uppercase">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="text-[#141414] disabled:opacity-35 hover:text-[#2563EB]"
            >
              ← PREV
            </button>
            <span className="text-[#5E5A54]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="text-[#141414] disabled:opacity-35 hover:text-[#2563EB]"
            >
              NEXT →
            </button>
          </div>
        )}
      </div>

      {selectedItem && (
        <div
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-[#F4F1EA] text-[#141414] rounded-2xl max-w-2xl w-full p-6 sm:p-8 border border-[rgba(20,20,20,0.15)] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#2563EB]">{selectedItem.kind}</span>
                <h3 className="text-2xl font-bold mt-1">{selectedItem.title}</h3>
                <p className="font-mono text-xs text-[#5E5A54] mt-1">
                  {selectedItem.issuer} · {selectedItem.date}
                </p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-1.5 rounded-full hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedItem.image && (
              <img src={selectedItem.image} alt={selectedItem.title} className="w-full max-h-[380px] object-contain rounded-xl bg-white border border-black/10" />
            )}
            {selectedItem.description && <p className="font-mono text-xs text-[#5E5A54] leading-relaxed">{selectedItem.description}</p>}
            {selectedItem.url && (
              <a
                href={selectedItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-[#F4F1EA] hover:bg-[#2563EB] font-mono text-xs uppercase transition-colors"
              >
                Verify Credential <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
