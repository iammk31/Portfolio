import React, { useState } from 'react';
import { Award, Trophy, ExternalLink, X } from 'lucide-react';

export function CertificationsSection({ certifications = [], achievements = [] }) {
  const [previewImg, setPreviewImg] = useState(null);

  if (certifications.length === 0 && achievements.length === 0) return null;

  return (
    <section id="certifications" className="py-20 sm:py-24 bg-slate-950/35 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {certifications.length > 0 && (
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Credentials</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2 mb-8">
              Certifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {certifications.map((cert) => (
                <div key={cert.id} className="glass-panel rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between">
                  {cert.certificate_image_url && (
                    <button
                      type="button"
                      onClick={() => setPreviewImg(cert.certificate_image_url)}
                      className="aspect-[16/10] bg-slate-950 overflow-hidden border-b border-white/10"
                    >
                      <img src={cert.certificate_image_url} alt={cert.name} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                    </button>
                  )}
                  <div className="p-5 flex-1">
                    <div className="flex items-start gap-3">
                      <Award className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-white">{cert.name}</h3>
                        <p className="text-xs text-blue-300 mt-0.5">{cert.issuing_organization}</p>
                      </div>
                    </div>
                    {cert.description && <p className="text-sm text-slate-300 mt-3">{cert.description}</p>}
                  </div>
                  <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>{cert.issue_date?.slice(0, 10) || 'Verified'}</span>
                    {cert.credential_url && (
                      <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1">
                        Verify <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {achievements.length > 0 && (
          <div>
            <h3 className="font-display text-2xl font-bold text-white mb-6 flex items-center gap-2.5">
              <Trophy className="w-6 h-6 text-amber-400" />
              Achievements
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {achievements.map((ach) => (
                <div key={ach.id} className="glass-panel rounded-2xl p-5 border border-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-white">{ach.title}</h4>
                      {ach.issuer_or_context && <p className="text-xs text-amber-300 mt-0.5">{ach.issuer_or_context}</p>}
                    </div>
                    {ach.achieved_date && <span className="text-xs font-mono text-slate-400">{ach.achieved_date.slice(0, 10)}</span>}
                  </div>
                  {ach.description && <p className="text-sm text-slate-300 mt-3">{ach.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <button className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white">
            <X className="w-5 h-5" />
          </button>
          <img src={previewImg} alt="Certificate" className="max-w-4xl max-h-[85vh] rounded-xl object-contain" />
        </div>
      )}
    </section>
  );
}
