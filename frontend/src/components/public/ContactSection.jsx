import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { portfolioApi } from '../../api/portfolioApi';
import { IconResolver } from '../common/IconResolver';

export function ContactSection({ profile, socialLinks = [] }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (form.name.trim().length < 2 || !form.email.includes('@') || form.subject.trim().length < 2 || form.message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Please fill in all fields (message must be at least 10 characters).' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await portfolioApi.submitInquiry(form);
      portfolioApi.trackAnalytics({ event_type: 'contact_submit', path: '/' });
      setStatus({ type: 'success', text: res.message || 'Your message has been sent successfully!' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to send your message right now. Please try email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-blue-400">Contact</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Let&apos;s Build Something Great
              </h2>
              <p className="text-slate-400 mt-3 text-sm sm:text-base leading-relaxed">
                Open to software engineering roles, full-stack &amp; backend architecture discussions, and technical collaborations.
              </p>
            </div>

            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="glass-panel rounded-2xl p-4 border border-white/10 hover:border-blue-500/40 flex items-center gap-3.5 transition-all"
              >
                <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-slate-400">Direct Email</p>
                  <p className="text-sm font-semibold text-white">{profile.email}</p>
                </div>
              </a>
            )}

            <div className="space-y-2.5">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="glass-panel rounded-xl p-3.5 border border-white/10 hover:border-violet-500/40 flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-3">
                    <IconResolver name={link.icon_name} className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-medium text-white">{link.label}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 truncate max-w-[180px]">{link.platform}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Your Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Recruiter or Developer Name"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.com"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject</label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Software Engineer Opportunity / Project Inquiry"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell me about the role, team, or engineering problem..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                />
              </div>

              {status && (
                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl text-sm border ${
                    status.type === 'success'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-red-500/15 border-red-500/30 text-red-200'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
