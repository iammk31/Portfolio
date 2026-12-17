import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MapPin, Copy, Check, ArrowUpRight, Send, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { portfolioApi } from '../../api/portfolioApi';
import { IconResolver } from '../common/IconResolver';

export function ContactSection({ profile, socialLinks = [], settings }) {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const primaryEmail = profile?.email || settings?.primary_email || 'mohit@mohitkumar.dev';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(primaryEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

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
      setStatus({ type: 'success', text: res.message || 'Your message has been received.' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to send message right now. Please use direct email.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative w-full bg-[#ECE8DF] text-[#141414] py-20 md:py-28 px-6 md:px-16 flex flex-col justify-between overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#2563EB]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 flex items-center justify-center font-mono text-xs tracking-widest text-[#5E5A54] uppercase mb-8 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2 text-[#141414]/80">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>{profile?.availability_status || 'AVAILABLE FOR WORK • READY FOR DEPLOYMENT'}</span>
        </div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center justify-center w-full">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-black text-5xl sm:text-7xl md:text-8xl tracking-[-0.02em] uppercase text-[#141414] leading-[0.88] select-none"
          style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
        >
          LET&apos;S CONSTRUCT <br />
          <span className="text-[#2563EB] underline decoration-[#2563EB]/35 underline-offset-8">THE NEXT SYSTEM</span>.
        </motion.h2>

        {/* Direct Email Transmitter */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-10 w-full max-w-xl"
        >
          <div className="flex items-center justify-between font-mono text-[11px] text-[#5E5A54] mb-2 px-1">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[#141414] font-semibold">
              <Mail size={12} className="text-[#2563EB]" />
              DIRECT EMAIL TRANSMITTER
            </span>
            <span>PRIMARY CONTACT</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full border border-[rgba(20,20,20,0.12)] bg-white rounded-xl p-2.5 shadow-[0_12px_30px_rgba(20,20,20,0.06)]">
            <div className="flex-1 px-4 py-2 font-mono text-xs sm:text-sm text-[#141414] truncate select-all text-left">
              {primaryEmail}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[rgba(20,20,20,0.14)] bg-[#F4F1EA] text-[#141414] hover:border-[#2563EB] font-mono text-xs tracking-wider uppercase transition-colors"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copied ? 'COPIED' : 'COPY'}</span>
              </button>
              <a
                href={`mailto:${primaryEmail}`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] border border-[#2563EB] text-white font-mono text-xs font-bold tracking-wider uppercase hover:bg-[#1D4ED8] transition-colors"
              >
                <Mail size={14} />
                <span>TRANSMIT</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* Connect Cards */}
        <div className="mt-10 w-full grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {socialLinks.map((card) => (
            <a
              key={card.id}
              href={card.url}
              target={card.url.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="p-5 rounded-xl border border-[rgba(20,20,20,0.1)] bg-white flex flex-col justify-between group hover:border-[#2563EB] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(20,20,20,0.08)] transition-all duration-300 text-left"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] flex items-center justify-center group-hover:border-[#2563EB]/40 group-hover:bg-[#2563EB]/10 transition-colors">
                  <IconResolver name={card.icon_name} className="w-4 h-4 text-[#141414] group-hover:text-[#2563EB]" />
                </div>
                <ArrowUpRight size={15} className="text-[#5E5A54] group-hover:text-[#2563EB] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div>
                <span className="font-bold text-sm uppercase text-[#141414] group-hover:text-[#2563EB] block">{card.platform}</span>
                <span className="font-mono text-xs text-[#5E5A54] block mt-0.5 truncate">{card.label}</span>
              </div>
            </a>
          ))}

          <div className="p-5 rounded-xl border border-[rgba(20,20,20,0.1)] bg-white flex flex-col justify-between text-left">
            <div className="flex items-center justify-between mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.08)] flex items-center justify-center">
                <MapPin size={17} className="text-[#141414]" />
              </div>
            </div>
            <div>
              <span className="font-bold text-sm uppercase text-[#141414] block">LOCATION</span>
              <span className="font-mono text-xs text-[#5E5A54] block mt-0.5 truncate">{profile?.location || 'India'}</span>
            </div>
          </div>
        </div>

        {/* Integrated Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-12 w-full max-w-2xl bg-white rounded-2xl p-6 sm:p-8 border border-[rgba(20,20,20,0.1)] shadow-[0_14px_34px_rgba(20,20,20,0.06)] text-left space-y-4"
        >
          <div className="font-mono text-xs uppercase tracking-widest text-[#2563EB] font-semibold">
            SEND DIRECT MESSAGE
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#5E5A54] mb-1">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.12)] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#5E5A54] mb-1">Email</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.12)] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#5E5A54] mb-1">Subject</label>
            <input
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Software Engineering Opportunity / Collaboration"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.12)] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#5E5A54] mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share role details or project scope..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F1EA] border border-[rgba(20,20,20,0.12)] font-mono text-xs text-[#141414] focus:outline-none focus:border-[#2563EB] resize-y"
            />
          </div>

          {status && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg font-mono text-xs border ${
                status.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-red-50 border-red-300 text-red-800'
              }`}
            >
              {status.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{status.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141414] hover:bg-[#2563EB] text-[#F4F1EA] font-mono text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            <Send size={14} />
            {submitting ? 'SENDING...' : 'SEND MESSAGE'}
          </button>
        </form>
      </div>

      <footer className="relative z-10 w-full mt-20 pb-16 pt-6 border-t border-[rgba(20,20,20,0.1)] flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-[#5E5A54] max-w-6xl mx-auto">
        <span>{settings?.copyright_text || `© ${new Date().getFullYear()} MOHIT KUMAR. ALL RIGHTS RESERVED.`}</span>
        <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-[#5E5A54] hover:text-[#2563EB] transition-colors">
          <Lock className="w-3 h-3" />
          ADMIN PORTAL
        </Link>
      </footer>
    </section>
  );
}
