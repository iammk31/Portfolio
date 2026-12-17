import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ChevronsDown, ExternalLink, Github, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import './binder.css';

const STOP_OFFSET = 1.4;
const STOP_STEP = 1.1;
const SHEET_Z = 2;
const RING_Y = [208, 344, 480, 928, 1064, 1200];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const windowEase = (t, start, end) => easeInOutCubic(clamp((t - start) / Math.max(0.001, end - start)));

function RingSvg({ y, id, front }) {
  return (
    <svg className="rbk-ring" viewBox="0 0 240 70" style={{ top: `calc(${y} * var(--k))` }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfaf6" />
          <stop offset="0.38" stopColor="#bdbab2" />
          <stop offset="0.62" stopColor="#6d6a63" />
          <stop offset="1" stopColor="#e4e1d9" />
        </linearGradient>
        <radialGradient id={`${id}-g`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#d9d6ce" />
          <stop offset="1" stopColor="#a8a59d" />
        </radialGradient>
      </defs>
      {front ? (
        <>
          <ellipse cx="120" cy="35" rx="98" ry="22" fill="none" stroke="rgba(20,20,20,0.22)" strokeWidth="13" transform="translate(0 4)" />
          <ellipse cx="120" cy="35" rx="98" ry="22" fill="none" stroke={`url(#${id}-m)`} strokeWidth="11" />
          <ellipse cx="120" cy="33" rx="98" ry="22" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" strokeDasharray="120 400" strokeDashoffset="-20" />
          <circle cx="22" cy="35" r="13" fill={`url(#${id}-g)`} stroke="rgba(20,20,20,0.3)" strokeWidth="1.5" />
          <circle cx="218" cy="35" r="13" fill={`url(#${id}-g)`} stroke="rgba(20,20,20,0.3)" strokeWidth="1.5" />
        </>
      ) : (
        <ellipse cx="120" cy="35" rx="97" ry="22" fill="none" stroke="#5a5750" strokeWidth="7" />
      )}
    </svg>
  );
}

function ProjectVisualPlate({ project, idx }) {
  if (project.thumbnail_url) {
    return <img src={project.thumbnail_url} alt={project.name} className="w-full h-full object-cover" />;
  }
  const color = project.category_color || '#2563EB';
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between p-[6%] text-[#F4F1EA] overflow-hidden"
      style={{
        background: `radial-gradient(circle at 80% 20%, ${color}40, transparent 55%), linear-gradient(145deg, #0f172a 0%, #090d16 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #f4f1ea 1px, transparent 0)',
          backgroundSize: 'calc(28 * var(--k)) calc(28 * var(--k))',
        }}
      />
      <div className="relative z-10 w-full flex items-center justify-between font-mono text-[calc(18*var(--k))] tracking-widest uppercase">
        <span style={{ color }}>CASE {String(idx + 1).padStart(2, '0')}</span>
        <span className="text-slate-400">{project.status?.replace('_', ' ') || 'COMPLETED'}</span>
      </div>

      <div className="relative z-10 text-center my-auto px-4">
        <div
          className="font-black uppercase leading-[0.86] tracking-tight text-white"
          style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(118 * var(--k))' }}
        >
          {project.name}
        </div>
        <div className="font-mono text-[calc(22*var(--k))] text-blue-300 mt-[calc(14*var(--k))]">{project.tagline}</div>
      </div>

      <div className="relative z-10 w-full flex items-center justify-between border-t border-white/15 pt-[2.5%] font-mono text-[calc(16*var(--k))] uppercase tracking-wider text-slate-400">
        <span>{project.category_name || 'Software Engineering'}</span>
        <span>MOHIT KUMAR</span>
      </div>
    </div>
  );
}

function MobileDossier({ projects, allCount, onProjectClick, onOpenArchive }) {
  return (
    <div className="px-4 pb-20 pt-6 space-y-5">
      {projects.map((project, idx) => {
        const liveLink = (project.links || []).find((l) => l.link_type === 'live' || l.link_type === 'demo');
        const githubLink = (project.links || []).find((l) => l.link_type?.startsWith('github'));
        return (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 35, rotate: idx % 2 ? 1.2 : -1.2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.55 }}
            className="sticky rounded-3xl border border-[rgba(20,20,20,0.12)] bg-[#F4F0E7] p-4 shadow-[0_18px_40px_-18px_rgba(20,20,20,0.35)]"
            style={{ top: 72 + idx * 10 }}
          >
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="font-bold text-[#2563EB]">CASE {String(idx + 1).padStart(2, '0')}</span>
              <span className="text-[#5E5A54]">{project.category_name || project.status}</span>
            </div>

            <div className="aspect-[3/2] rounded-xl overflow-hidden bg-slate-950" style={{ containerType: 'inline-size', '--k': 'calc(100cqw / 700)' }}>
              <ProjectVisualPlate project={project} idx={idx} />
            </div>

            <h3
              className="mt-4 font-black uppercase leading-[0.9] tracking-[-0.02em] text-[#141414]"
              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: '2rem' }}
            >
              {project.name}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-[#5E5A54]">{project.tagline}</p>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[rgba(20,20,20,0.12)] pt-3">
              <div className="flex items-center gap-2">
                {liveLink && (
                  <a href={liveLink.url} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(20,20,20,0.2)] bg-white/80 text-[#141414]">
                    <ExternalLink size={15} />
                  </a>
                )}
                {githubLink && (
                  <a href={githubLink.url} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(20,20,20,0.2)] bg-white/80 text-[#141414]">
                    <Github size={15} />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => onProjectClick(project)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] px-4 py-2 font-mono text-[11px] font-semibold text-[#F4F1EA]"
              >
                <ArrowUpRight size={13} className="text-[#2563EB]" />
                Inspect Case
              </button>
            </div>
          </motion.article>
        );
      })}
      <button
        type="button"
        onClick={onOpenArchive}
        className="mx-auto mt-6 flex items-center gap-2 rounded-full bg-[#141414] px-5 py-3 font-mono text-xs font-semibold text-[#F4F1EA]"
      >
        <Layers size={14} className="text-[#2563EB]" />
        Open Full Archive ({allCount})
      </button>
    </div>
  );
}

export function ProjectBinder({ projects = [], allCount = 0, onProjectClick, onOpenArchive, onSkipSection }) {
  const runwayRef = useRef(null);
  const frameRef = useRef(null);
  const stageRef = useRef(null);
  const clipRef = useRef(null);
  const progressBarRef = useRef(null);
  const sheetRefs = useRef([]);
  const pointerRaf = useRef(0);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const flagshipProjects = useMemo(() => {
    const featured = projects.filter((p) => p.is_featured);
    const rest = projects.filter((p) => !p.is_featured);
    return [...featured, ...rest].slice(0, 6);
  }, [projects]);

  const N = flagshipProjects.length;
  const sheetCount = 2 * N + 2;
  const lastTurnEnd = STOP_OFFSET + Math.max(0, N - 1) * STOP_STEP + 0.83;
  const closeTurnStart = lastTurnEnd + 0.22;
  const closeTurnEnd = closeTurnStart + 0.92;
  const totalUnits = closeTurnEnd + 0.65;

  const [activeIndex, setActiveIndex] = useState(0);
  const [binderState, setBinderState] = useState('closed');

  const animRef = useRef({
    currentT: 0,
    targetT: 0,
    lastActive: -1,
    lastState: '',
    isDragging: false,
    dragStartX: 0,
  });

  const scrollToUnit = useCallback(
    (targetUnit) => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetY = runwayTop + clamp(targetUnit / totalUnits) * scrollable;
      window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: targetY, duration: 1.15 } }));
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [totalUnits]
  );

  const jumpToProject = useCallback(
    (idx) => {
      scrollToUnit(STOP_OFFSET + clamp(idx, 0, Math.max(0, N - 1)) * STOP_STEP);
    },
    [N, scrollToUnit]
  );

  const sheetWindows = useMemo(() => {
    const windows = [{ start: 0.08, end: 0.96 }];
    for (let i = 0; i < N; i++) {
      const vStart = i === 0 ? 0.54 : STOP_OFFSET + (i - 1) * STOP_STEP + 0.3;
      const vEnd = i === 0 ? 1.32 : STOP_OFFSET + i * STOP_STEP - 0.04;
      windows.push({ start: vStart, end: vEnd });
      const pStart = STOP_OFFSET + i * STOP_STEP + 0.05;
      windows.push({ start: pStart, end: pStart + 0.78 });
    }
    windows.push({ start: closeTurnStart, end: closeTurnEnd });
    return windows;
  }, [N, closeTurnStart, closeTurnEnd]);

  useEffect(() => {
    if (isMobile || N === 0) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const applyPose = (t) => {
      const open = windowEase(t, 0.05, 0.92);
      const close = windowEase(t, closeTurnStart + 0.06, closeTurnEnd + 0.14);

      if (frameRef.current) {
        frameRef.current.style.setProperty('--sh', `${(-23 * (1 - open) + 23 * close).toFixed(2)}%`);
        frameRef.current.style.setProperty('--sc', (0.84 + 0.16 * open - 0.16 * close).toFixed(4));
        frameRef.current.style.setProperty('--rot', `${(-9 * (1 - open) + 9 * close).toFixed(2)}deg`);
      }
      if (stageRef.current) {
        stageRef.current.style.setProperty('--rx', `${(18 - 10 * open + 10 * close).toFixed(2)}deg`);
        stageRef.current.style.setProperty('--lo', windowEase(t, 0.72, 0.98).toFixed(3));
        stageRef.current.style.setProperty('--ro', (1 - windowEase(t, closeTurnStart, closeTurnStart + 0.28)).toFixed(3));
      }
      if (clipRef.current) {
        const fade = 1 - windowEase(t, lastTurnEnd - 0.1, closeTurnStart + 0.08);
        clipRef.current.style.opacity = (clamp(open * 1.5) * fade).toFixed(3);
      }
      if (progressBarRef.current) {
        const p = clamp((t - STOP_OFFSET) / Math.max(0.01, (N - 1) * STOP_STEP));
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      for (let i = 0; i < sheetWindows.length; i++) {
        const el = sheetRefs.current[i];
        if (!el) continue;
        const win = sheetWindows[i];
        const u = windowEase(t, win.start, win.end);
        const deg = -180 * u;
        const flipped = deg <= -90;
        const swinging = deg < -1.5 && deg > -178.5;
        const peak = swinging ? 1 - Math.abs(deg + 90) / 90 : 0;
        const z = flipped ? (i + 1) * SHEET_Z : (sheetCount - i) * SHEET_Z;
        el.style.transform = `translateZ(calc(var(--k) * ${z.toFixed(2)})) rotateY(${deg.toFixed(2)}deg)`;
        el.style.setProperty('--sw', peak.toFixed(3));
        el.classList.toggle('is-f', flipped);
      }

      const rawIdx = Math.round((t - STOP_OFFSET) / STOP_STEP);
      const nextIdx = Math.max(0, Math.min(N - 1, rawIdx));
      if (nextIdx !== animRef.current.lastActive) {
        animRef.current.lastActive = nextIdx;
        setActiveIndex(nextIdx);
      }
      const nextState = t < 0.75 ? 'closed' : t > closeTurnEnd - 0.08 ? 'finished' : 'open';
      if (nextState !== animRef.current.lastState) {
        animRef.current.lastState = nextState;
        setBinderState(nextState);
      }
    };

    const tick = () => {
      const runway = runwayRef.current;
      if (runway) {
        const rect = runway.getBoundingClientRect();
        const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
        animRef.current.targetT = clamp(-rect.top / scrollable) * totalUnits;
      }
      const st = animRef.current;
      if (prefersReduced) st.currentT = st.targetT;
      else {
        st.currentT += (st.targetT - st.currentT) * 0.16;
        if (Math.abs(st.targetT - st.currentT) < 0.001) st.currentT = st.targetT;
      }
      applyPose(st.currentT);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [N, sheetWindows, sheetCount, lastTurnEnd, closeTurnStart, closeTurnEnd, totalUnits, isMobile]);

  if (N === 0) return null;

  if (isMobile) {
    return (
      <MobileDossier projects={flagshipProjects} allCount={allCount} onProjectClick={onProjectClick} onOpenArchive={onOpenArchive} />
    );
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  return (
    <div ref={runwayRef} className="rbk" style={{ height: `calc(${totalUnits + 0.4} * 56svh + 100svh)` }}>
      <div className="rbk-stick">
        {/* HUD */}
        <div className="z-30 mx-auto mb-3 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-2 md:mb-5">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E5A54]">
            {binderState === 'closed'
              ? 'SCROLL OR DRAG TO OPEN DOSSIER'
              : binderState === 'finished'
                ? 'DOSSIER COMPLETE'
                : `CASE ${pad2(activeIndex + 1)} // ${flagshipProjects[activeIndex]?.name.toUpperCase()}`}
          </span>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(20,20,20,0.14)] bg-white/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#141414] transition-colors hover:bg-[#141414] hover:text-white"
            >
              <Layers size={12} className="text-[#2563EB]" />
              <span>All ({allCount})</span>
            </button>

            <div className="hidden items-center gap-2 font-mono text-xs text-[#141414] sm:flex">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => (binderState === 'finished' ? jumpToProject(N - 1) : jumpToProject(activeIndex - 1))}
                disabled={binderState === 'open' && activeIndex === 0}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(20,20,20,0.16)] bg-white/80 hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-35"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="font-semibold tabular-nums">{pad2(activeIndex + 1)}</span>
              <div className="relative h-[2px] w-16 overflow-hidden rounded-full bg-[rgba(20,20,20,0.15)] md:w-24">
                <div ref={progressBarRef} className="absolute inset-0 origin-left bg-[#2563EB]" style={{ transform: 'scaleX(0)' }} />
              </div>
              <span className="tabular-nums text-[#5E5A54]">{pad2(N)}</span>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => {
                  if (binderState === 'closed') jumpToProject(0);
                  else if (activeIndex < N - 1) jumpToProject(activeIndex + 1);
                  else scrollToUnit(closeTurnEnd + 0.15);
                }}
                disabled={binderState === 'finished'}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(20,20,20,0.16)] bg-white/80 hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-35"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <button
              type="button"
              onClick={onSkipSection}
              title="Skip Projects Binder"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(20,20,20,0.2)] bg-[#141414] text-[#F4F1EA] hover:border-[#2563EB] hover:bg-[#2563EB]"
            >
              <ChevronsDown size={14} />
            </button>
          </div>
        </div>

        {/* 3D Binder Stage */}
        <div
          ref={frameRef}
          className="rbk-frame"
          onPointerDown={(e) => {
            if (e.target.closest('button, a')) return;
            animRef.current.isDragging = true;
            animRef.current.dragStartX = e.clientX;
            frameRef.current?.classList.add('is-drag');
          }}
          onPointerMove={(e) => {
            const frame = frameRef.current;
            if (frame && !pointerRaf.current && e.pointerType === 'mouse') {
              const cx = e.clientX;
              const cy = e.clientY;
              pointerRaf.current = requestAnimationFrame(() => {
                pointerRaf.current = 0;
                const r = frame.getBoundingClientRect();
                const nx = clamp((cx - r.left) / r.width);
                const ny = clamp((cy - r.top) / r.height);
                frame.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
                frame.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
                stageRef.current?.style.setProperty('--ry', `${((nx - 0.5) * 5).toFixed(2)}deg`);
                stageRef.current?.style.setProperty('--py', `${((0.5 - ny) * 3).toFixed(2)}deg`);
              });
            }
            if (!animRef.current.isDragging) return;
            const dx = e.clientX - animRef.current.dragStartX;
            animRef.current.dragStartX = e.clientX;
            window.scrollBy({ top: -dx * 3.2, behavior: 'instant' });
          }}
          onPointerUp={() => {
            animRef.current.isDragging = false;
            frameRef.current?.classList.remove('is-drag');
          }}
          onPointerLeave={() => {
            animRef.current.isDragging = false;
            frameRef.current?.classList.remove('is-drag');
            stageRef.current?.style.setProperty('--ry', '0deg');
            stageRef.current?.style.setProperty('--py', '0deg');
          }}
        >
          <div className="rbk-persp">
            <div ref={stageRef} className="rbk-stage">
              <div className="rbk-floor rbk-floor-r" />
              <div className="rbk-floor rbk-floor-l" />

              <div className="rbk-rings rbk-rings-back" aria-hidden="true">
                {RING_Y.map((y, i) => (
                  <RingSvg key={y} y={y} id={`rb${i}`} front={false} />
                ))}
              </div>

              {/* Front Cover */}
              <div ref={(el) => (sheetRefs.current[0] = el)} className="rbk-sh rbk-plate">
                <span className="rbk-ss" />
                <div className="rbk-face rf1">
                  <div className="rbk-metal rbk-cv-front absolute inset-0" />
                  <div className="rbk-cv-rim" />
                  <div className="rbk-cv-label">ENGINEERING DOSSIER · VOL. 01</div>
                  <div className="rbk-cv-brand">MK.</div>
                </div>
                <div className="rbk-face rb2 rbk-metal">
                  <div className="rbk-ix">
                    <div>
                      <div className="mb-[calc(18*var(--k))] font-mono text-[calc(22*var(--k))] uppercase tracking-[0.18em] text-[#5E5A54]">
                        DOSSIER INDEX // SELECT CASE
                      </div>
                      <h3
                        className="font-black uppercase leading-[0.88] tracking-[-0.02em] text-[#141414]"
                        style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(84 * var(--k))' }}
                      >
                        SHIPPED SYSTEMS
                      </h3>
                    </div>

                    <div className="my-auto space-y-[calc(12*var(--k))]">
                      {flagshipProjects.map((proj, idx) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => jumpToProject(idx)}
                          className={`flex w-full items-center justify-between rounded-[calc(12*var(--k))] border px-[calc(22*var(--k))] py-[calc(15*var(--k))] text-left transition-colors ${
                            activeIndex === idx && binderState !== 'closed'
                              ? 'border-[#141414] bg-[#141414] text-[#F4F1EA]'
                              : 'border-[rgba(20,20,20,0.12)] bg-white/45 text-[#141414] hover:bg-white/80'
                          }`}
                        >
                          <div className="flex items-center gap-[calc(18*var(--k))]">
                            <span className="font-mono text-[calc(22*var(--k))] font-bold text-[#2563EB]">{pad2(idx + 1)}</span>
                            <span
                              className="font-bold uppercase tracking-tight"
                              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(38 * var(--k))' }}
                            >
                              {proj.name}
                            </span>
                          </div>
                          <ArrowUpRight className="h-[calc(26*var(--k))] w-[calc(26*var(--k))] opacity-70" />
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-[rgba(20,20,20,0.15)] pt-[calc(18*var(--k))]">
                      <span className="font-mono text-[calc(20*var(--k))] text-[#5E5A54]">
                        {N} FLAGSHIP CASES · {allCount} TOTAL BUILDS
                      </span>
                      <button
                        type="button"
                        onClick={onOpenArchive}
                        className="font-mono text-[calc(20*var(--k))] font-bold uppercase tracking-wider text-[#2563EB] hover:underline"
                      >
                        BROWSE ARCHIVE →
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Vellum + Cotton Paper Sheets */}
              {flagshipProjects.map((project, idx) => {
                const vi = 1 + idx * 2;
                const pi = 2 + idx * 2;
                const liveLink = (project.links || []).find((l) => l.link_type === 'live' || l.link_type === 'demo');
                const githubLink = (project.links || []).find((l) => l.link_type?.startsWith('github'));
                return (
                  <React.Fragment key={project.id}>
                    <div ref={(el) => (sheetRefs.current[vi] = el)} className="rbk-sh rbk-paper rbk-vellum">
                      <span className="rbk-ss" />
                      <div className="rbk-face rf1 rbk-vl rbk-holes">
                        <div className="rbk-vl-wm">
                          <span>{project.name}</span>
                        </div>
                      </div>
                      <div className="rbk-face rb2 rbk-vl rbk-holes-left">
                        <div className="rbk-vl-wm">
                          <span>{project.name}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => jumpToProject(idx)}
                        style={{ top: `calc(${90 + idx * 170} * var(--k))` }}
                        className="rbk-tab"
                      >
                        <span>{project.name.slice(0, 12)}</span>
                      </button>
                    </div>

                    <div ref={(el) => (sheetRefs.current[pi] = el)} className="rbk-sh rbk-paper">
                      <span className="rbk-ss" />
                      {/* Right Face */}
                      <div className="rbk-face rf1 rbk-pp rbk-holes">
                        <div className="absolute inset-0 flex flex-col pl-[calc(96*var(--k))] pr-[calc(54*var(--k))] pb-[calc(44*var(--k))]">
                          <figure className="rbk-im shrink-0" style={{ height: 'calc(760 * var(--k))', flex: '0 0 auto' }}>
                            <ProjectVisualPlate project={project} idx={idx} />
                          </figure>
                          <figcaption className="mt-[calc(16*var(--k))] font-mono text-[calc(19*var(--k))] leading-snug text-[#5E5A54] line-clamp-2">
                            {project.short_description}
                          </figcaption>

                          <div className="mt-auto">
                            <h3
                              className="font-black uppercase leading-[0.9] tracking-[-0.02em] text-[#141414]"
                              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(80 * var(--k))' }}
                            >
                              {project.name}
                            </h3>
                            <p className="mt-[calc(8*var(--k))] font-mono text-[calc(21*var(--k))] text-[#5E5A54]">
                              {project.tagline}
                            </p>

                            <div className="mt-[calc(18*var(--k))] flex items-center justify-between gap-[calc(16*var(--k))]">
                              <div className="flex items-center gap-[calc(12*var(--k))]">
                                <button
                                  type="button"
                                  onClick={() => onProjectClick(project)}
                                  className="inline-flex items-center gap-[calc(12*var(--k))] rounded-full bg-[#141414] px-[calc(34*var(--k))] py-[calc(17*var(--k))] font-mono text-[calc(22*var(--k))] font-semibold tracking-wide text-[#F4F1EA] transition-colors hover:bg-[#2563EB]"
                                >
                                  <span className="text-[#60A5FA]">→</span>
                                  <span>Inspect Case</span>
                                </button>
                                {liveLink && (
                                  <a
                                    href={liveLink.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-[calc(58*var(--k))] w-[calc(58*var(--k))] items-center justify-center rounded-full border border-[rgba(20,20,20,0.2)] bg-white/70 text-[#141414] hover:border-[#2563EB] hover:text-[#2563EB]"
                                  >
                                    <ExternalLink className="h-[calc(24*var(--k))] w-[calc(24*var(--k))]" />
                                  </a>
                                )}
                                {githubLink && (
                                  <a
                                    href={githubLink.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-[calc(58*var(--k))] w-[calc(58*var(--k))] items-center justify-center rounded-full border border-[rgba(20,20,20,0.2)] bg-white/70 text-[#141414] hover:border-[#141414]"
                                  >
                                    <Github className="h-[calc(24*var(--k))] w-[calc(24*var(--k))]" />
                                  </a>
                                )}
                              </div>
                              <span className="font-mono text-[calc(26*var(--k))] font-semibold tabular-nums text-[#5E5A54]">
                                {pad2(idx + 1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Left Face (Back of Cotton Paper — Verified Case Overview) */}
                      <div className="rbk-face rb2 rbk-pp rbk-pp-back rbk-holes-left">
                        <div className="absolute inset-0 flex flex-col justify-between p-[calc(64*var(--k))] pr-[calc(100*var(--k))]">
                          <div>
                            <div className="mb-[calc(20*var(--k))] font-mono text-[calc(20*var(--k))] uppercase tracking-[0.18em] text-[#2563EB]">
                              CASE {pad2(idx + 1)} // {project.category_name || 'SYSTEM DOSSIER'}
                            </div>
                            <p
                              className="font-black uppercase leading-[0.9] tracking-[-0.02em] text-[#141414]"
                              style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(88 * var(--k))' }}
                            >
                              {project.tagline}
                            </p>
                          </div>

                          <div className="space-y-[calc(20*var(--k))]">
                            <p className="font-mono text-[calc(24*var(--k))] leading-relaxed text-[#5E5A54]">
                              {project.case_study?.overview || project.short_description}
                            </p>
                            {(project.technologies || []).length > 0 && (
                              <div className="flex flex-wrap gap-[calc(10*var(--k))]">
                                {project.technologies.slice(0, 6).map((t) => (
                                  <span
                                    key={t.id}
                                    className="px-[calc(16*var(--k))] py-[calc(8*var(--k))] rounded-full border border-[rgba(20,20,20,0.16)] bg-white/70 font-mono text-[calc(18*var(--k))] text-[#141414]"
                                  >
                                    {t.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between border-t border-[rgba(20,20,20,0.16)] pt-[calc(20*var(--k))] font-mono text-[calc(20*var(--k))] uppercase tracking-[0.14em] text-[#5E5A54]">
                            <span>{project.case_study?.my_role || 'Full Stack Developer'}</span>
                            <span>MOHIT KUMAR</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}

              {/* Back Cover */}
              <div ref={(el) => (sheetRefs.current[sheetCount - 1] = el)} className="rbk-sh rbk-plate">
                <span className="rbk-ss" />
                <div className="rbk-face rf1 rbk-metal">
                  <div className="flex h-full flex-col justify-between p-[calc(74*var(--k))] pl-[calc(94*var(--k))] text-[#141414]">
                    <span className="font-mono text-[calc(21*var(--k))] uppercase tracking-[0.18em] text-[rgba(20,20,20,0.52)]">
                      END OF FLAGSHIP SELECTION
                    </span>
                    <div>
                      <p
                        className="font-black uppercase leading-[0.88] tracking-[-0.02em] text-[#141414]"
                        style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif", fontSize: 'calc(108 * var(--k))' }}
                      >
                        WANT TO INSPECT ALL {allCount} BUILDS?
                      </p>
                      <button
                        type="button"
                        onClick={onOpenArchive}
                        className="mt-[calc(32*var(--k))] inline-flex items-center gap-[calc(14*var(--k))] rounded-full bg-[#141414] px-[calc(38*var(--k))] py-[calc(20*var(--k))] font-mono text-[calc(22*var(--k))] font-semibold text-[#F4F1EA] transition-colors hover:bg-[#2563EB]"
                      >
                        <Layers className="h-[calc(24*var(--k))] w-[calc(24*var(--k))] text-[#60A5FA]" />
                        <span>Open Full Archive ({allCount})</span>
                      </button>
                    </div>
                    <span className="font-mono text-[calc(20*var(--k))] text-[rgba(20,20,20,0.55)]">
                      MOHIT KUMAR // PORTFOLIO ARCHIVE
                    </span>
                  </div>
                </div>
                <div className="rbk-face rb2 rbk-metal">
                  <div className="rbk-cv-label" style={{ left: 'auto', right: 'calc(58 * var(--k))' }}>
                    MOHIT KUMAR · ENGINEERING ARCHIVE
                  </div>
                  <div className="rbk-cv-brand" style={{ right: 'auto', left: 'calc(58 * var(--k))' }}>
                    MK.
                  </div>
                </div>
              </div>

              <div className="rbk-rings rbk-rings-front" aria-hidden="true">
                {RING_Y.map((y, i) => (
                  <RingSvg key={y} y={y} id={`rf${i}`} front />
                ))}
              </div>

              <div ref={clipRef} className="rbk-clip" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
