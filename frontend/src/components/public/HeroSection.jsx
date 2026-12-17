import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { portfolioApi } from '../../api/portfolioApi';
import { IconResolver } from '../common/IconResolver';

const BH = 188;
const ASP = 936 / 1024;
const HEAD_Y = 0.32;
const HEAD_H = 0.44;
const R2 = Math.PI / 180;

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => {
  const t = cl((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const eob = (t, s) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const eio3 = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

// Velvet Cloth Pleating in Deep Sapphire-Cobalt
const CN = 120;
const CK = 6;
const PLEAT = 100 / 7.4;
const GATHER = 0.09;
const PSTOP = [
  [0, [0x06, 0x0f, 0x29]],
  [1.5, [0x0f, 0x24, 0x5c]],
  [3, [0x1c, 0x42, 0x99]],
  [3.9, [0x2f, 0x62, 0xd4]],
  [5.1, [0x18, 0x39, 0x87]],
  [6.5, [0x0b, 0x1a, 0x44]],
  [7.4, [0x06, 0x0f, 0x29]],
];

const pleatCol = (ph) => {
  const p = (ph - Math.floor(ph)) * 7.4;
  for (let i = 1; i < PSTOP.length; i++) {
    if (p <= PSTOP[i][0]) {
      const a = PSTOP[i - 1];
      const b = PSTOP[i];
      const k = (p - a[0]) / (b[0] - a[0]);
      return a[1].map((v, j) => v + (b[1][j] - v) * k);
    }
  }
  return PSTOP[0][1];
};

const CBASE = Array.from({ length: CN }, (_, j) => pleatCol(((j + 0.5) / CN) * PLEAT));

function buildProceduralStagehand() {
  const group = new THREE.Group();
  const darkCoat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.35 });
  const accentTrim = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.45, roughness: 0.25 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  group.add(hips);

  const spine = new THREE.Group();
  spine.position.y = 0.14;
  hips.add(spine);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.52, 12), darkCoat);
  torso.position.y = 0.26;
  spine.add(torso);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), accentTrim);
  core.position.set(0, 0.32, 0.16);
  spine.add(core);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), skinMat);
  head.position.y = 0.65;
  spine.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.48, 0);
  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 10), darkCoat);
  lUpper.position.y = -0.14;
  leftArm.add(lUpper);
  const leftForeArm = new THREE.Group();
  leftForeArm.position.y = -0.28;
  const lLower = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.26, 10), accentTrim);
  lLower.position.y = -0.13;
  leftForeArm.add(lLower);
  leftArm.add(leftForeArm);
  spine.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.48, 0);
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 10), darkCoat);
  rUpper.position.y = -0.14;
  rightArm.add(rUpper);
  const rightForeArm = new THREE.Group();
  rightForeArm.position.y = -0.28;
  const rLower = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.26, 10), accentTrim);
  rLower.position.y = -0.13;
  rightForeArm.add(rLower);
  rightArm.add(rightForeArm);
  spine.add(rightArm);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0, 0);
  const lLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.88, 10), darkCoat);
  lLegMesh.position.y = -0.44;
  leftLeg.add(lLegMesh);
  hips.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0, 0);
  const rLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.88, 10), darkCoat);
  rLegMesh.position.y = -0.44;
  rightLeg.add(rLegMesh);
  hips.add(rightLeg);

  group.scale.setScalar(BH / 1.72);
  return { group, bones: { Spine1: spine, LeftArm: leftArm, RightArm: rightArm, LeftForeArm: leftForeArm, RightForeArm: rightForeArm, LeftLeg: leftLeg, RightLeg: rightLeg } };
}

export function HeroSection({ profile, interests = [], socialLinks = [], activeResume, settings }) {
  const heroRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);
  const frameRef = useRef(null);
  const stageRef = useRef(null);

  const stageCanvasRef = useRef(null);
  const curtainCanvasRef = useRef(null);
  const emberCanvasRef = useRef(null);
  const dustCanvasRef = useRef(null);

  const [isIntroRunning, setIsIntroRunning] = useState(true);
  const [interestIdx, setInterestIdx] = useState(0);

  const accent = settings?.accent_primary || '#2563EB';
  const accentDeep = settings?.accent_secondary || '#1D4ED8';

  const fullName = profile?.full_name || 'Mohit Kumar';
  const nameParts = fullName.trim().split(/\s+/);
  const firstName = (nameParts[0] || 'MOHIT').toUpperCase();
  const lastName = (nameParts.slice(1).join(' ') || 'KUMAR').toUpperCase() + '.';
  const initials = nameParts.map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'MK';

  const interestLabels = interests.length > 0 ? interests.map((i) => i.label) : ['Backend Engineering', 'Microservices Architecture', 'Full Stack Development'];

  useEffect(() => {
    const id = setInterval(() => setInterestIdx((i) => (i + 1) % interestLabels.length), 2600);
    return () => clearInterval(id);
  }, [interestLabels.length]);

  const threeRef = useRef({ renderer: null, scene: null, camera: null, manGroup: null, bones: {}, walkPhase: 0 });
  const animStateRef = useRef({
    name: 'idle',
    t: 0,
    man: { x: -70, yaw: Math.PI / 2, amp: 0, ampT: 0, alpha: 1, vis: false, v: 195, x0: 0, armWeight: 0, armPull: 0, lean: 0 },
    target: null,
    particles: [],
    a0: undefined,
  });
  const curtainModeRef = useRef('idle');
  const curtainStateRef = useRef({
    mode: '',
    t0: 0,
    X: [new Float32Array((CN + 1) * (CK + 1)), new Float32Array((CN + 1) * (CK + 1))],
  });
  const goRef = useRef(null);

  const measureTarget = useCallback(() => {
    if (!heroRef.current || !frameRef.current) return null;
    const hr = heroRef.current.getBoundingClientRect();
    const fr = frameRef.current.getBoundingClientRect();
    const cH = Math.min(fr.height, (fr.width * 1.06) / ASP);
    return { x: fr.left - hr.left + fr.width / 2, fTop: fr.bottom - hr.top - cH, fH: cH, fW: cH * ASP };
  }, []);

  const go = useCallback(
    (n) => {
      const state = animStateRef.current;
      state.name = n;
      state.t = 0;
      const hero = heroRef.current;
      const stage = stageRef.current;

      if (n === 'enter') {
        Object.assign(state.man, { x: -70, yaw: Math.PI / 2, amp: 1, ampT: 1, vis: true, alpha: 1, armWeight: 0, armPull: 0, lean: 0 });
        state.a0 = undefined;
        curtainModeRef.current = 'idle';
        if (stage) stage.className = 'stage';
      } else if (n === 'turnIn') {
        state.man.x0 = state.man.x;
      } else if (n === 'tug') {
        curtainModeRef.current = 'tug';
        if (stage) stage.className = 'stage tug';
      } else if (n === 'pull') {
        curtainModeRef.current = 'open';
        if (stage) stage.className = 'stage open';
        if (hero) hero.classList.add('flashing');
      } else if (n === 'release') {
        if (hero) hero.classList.add('show-text');
      } else if (n === 'walk2') {
        state.target = measureTarget();
        if (hero) hero.classList.add('show-arch');
        Object.assign(state.man, { yaw: Math.PI / 2, ampT: 1 });
      } else if (n === 'dissolve') {
        const t = state.target || measureTarget();
        state.particles = [];
        if (t && heroRef.current) {
          const H = heroRef.current.clientHeight;
          const groundY = H * 0.93;
          const headR = t.fH * HEAD_H * 0.5;
          const fW = t.fW * 0.62;
          for (let i = 0; i < 360; i++) {
            let tx;
            let ty;
            if (Math.random() < 0.4) {
              const a = Math.random() * 6.283;
              const rr = Math.sqrt(Math.random()) * headR;
              tx = t.x + Math.cos(a) * rr * 0.7;
              ty = t.fTop + t.fH * HEAD_Y + Math.sin(a) * rr;
            } else {
              const v = Math.random();
              tx = t.x + (Math.random() - 0.5) * fW * lerp(0.45, 1, v);
              ty = t.fTop + t.fH * lerp(0.66, 1, v);
            }
            const sx = state.man.x + (Math.random() - 0.5) * 50;
            const sy = groundY - Math.random() * BH;
            state.particles.push({
              sx,
              sy,
              tx,
              ty,
              cx: lerp(sx, tx, 0.25) + (Math.random() - 0.5) * 140,
              cy: Math.min(sy, ty) - 70 - Math.random() * 150,
              delay: Math.random() * 0.4,
              dur: 0.95 + Math.random() * 0.5,
              t: 0,
              s: 1.5 + Math.random() * 1.6,
              c: Math.random() > 0.35 ? '#60A5FA' : '#C4B5FD',
            });
          }
        }
      } else if (n === 'done') {
        curtainModeRef.current = 'opened';
        if (stage) stage.className = 'stage opened';
        if (hero) {
          hero.classList.add('show-text', 'show-arch', 'show-photo', 'done');
          hero.classList.remove('flashing');
        }
        setIsIntroRunning(false);
        state.man.vis = false;
      }
    },
    [measureTarget]
  );
  goRef.current = go;

  const finalState = useCallback(() => {
    const state = animStateRef.current;
    state.name = 'done';
    state.particles = [];
    state.man.vis = false;
    curtainModeRef.current = 'opened';
    if (stageRef.current) stageRef.current.className = 'stage opened';
    if (heroRef.current) {
      heroRef.current.classList.add('show-text', 'show-arch', 'show-photo', 'done');
      heroRef.current.classList.remove('flashing');
    }
    setIsIntroRunning(false);
  }, []);

  const replayIntro = useCallback(() => {
    if (heroRef.current) {
      heroRef.current.classList.remove('show-text', 'show-arch', 'show-photo', 'done', 'flashing');
    }
    if (frameRef.current) {
      frameRef.current.classList.remove('lit');
      frameRef.current.style.setProperty('--r', '0px');
    }
    setIsIntroRunning(true);
    go('enter');
  }, [go]);

  const bloomRadiusRef = useRef({ current: 0, target: 0, raf: 0 });

  const handlePointerMove = (e) => {
    const frame = frameRef.current;
    if (!frame) return;
    const b = frame.getBoundingClientRect();
    frame.style.setProperty('--x', `${e.clientX - b.left}px`);
    frame.style.setProperty('--y', `${e.clientY - b.top}px`);
  };

  const setBloomLight = (on) => {
    const frame = frameRef.current;
    if (!frame) return;
    const maxR = Math.hypot(frame.clientWidth, frame.clientHeight) * 1.15;
    bloomRadiusRef.current.target = on ? maxR : 0;
    frame.classList.toggle('lit', on);

    if (!bloomRadiusRef.current.raf) {
      const tick = () => {
        const b = bloomRadiusRef.current;
        b.current += (b.target - b.current) * 0.075;
        if (Math.abs(b.target - b.current) < 0.5) b.current = b.target;
        if (frameRef.current) {
          frameRef.current.style.setProperty('--r', `${b.current}px`);
        }
        if (b.current !== b.target) {
          bloomRadiusRef.current.raf = requestAnimationFrame(tick);
        } else {
          bloomRadiusRef.current.raf = 0;
        }
      };
      bloomRadiusRef.current.raf = requestAnimationFrame(tick);
    }
  };

  useEffect(() => {
    const heroEl = heroRef.current;
    const stageCanvas = stageCanvasRef.current;
    const curtainCanvas = curtainCanvasRef.current;
    const emberCanvas = emberCanvasRef.current;
    const dustCanvas = dustCanvasRef.current;
    if (!heroEl || !stageCanvas || !curtainCanvas || !emberCanvas || !dustCanvas) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || window.innerWidth < 768) {
      finalState();
      return;
    }

    let destroyed = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, heroEl.clientWidth, heroEl.clientHeight, 0, -500, 500);
    const renderer = new THREE.WebGLRenderer({ canvas: stageCanvas, alpha: true, antialias: true });
    renderer.setPixelRatio(dpr);
    renderer.setSize(heroEl.clientWidth, heroEl.clientHeight);

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const keyLight = new THREE.DirectionalLight(0xe0e7ff, 1.5);
    keyLight.position.set(120, 220, 200);
    scene.add(keyLight);

    const { group: manGroup, bones } = buildProceduralStagehand();
    scene.add(manGroup);
    threeRef.current = { renderer, scene, camera, manGroup, bones, walkPhase: 0 };

    const curtainCtx = curtainCanvas.getContext('2d');
    const emberCtx = emberCanvas.getContext('2d');
    const dustCtx = dustCanvas.getContext('2d');

    const resize = () => {
      const W = heroEl.clientWidth;
      const H = heroEl.clientHeight;
      camera.right = W;
      camera.top = H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
      [curtainCanvas, emberCanvas, dustCanvas].forEach((c) => {
        c.width = W * dpr;
        c.height = H * dpr;
      });
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(heroEl);

    // Floating Stage Dust
    const dustMotes = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.015,
      vy: -0.008 - Math.random() * 0.015,
      a: 0.15 + Math.random() * 0.35,
    }));

    const drawCurtainCloth = (now) => {
      if (!curtainCtx) return;
      const Ww = heroEl.clientWidth;
      const Hh = heroEl.clientHeight;
      curtainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      curtainCtx.clearRect(0, 0, Ww, Hh);

      const mode = curtainModeRef.current;
      if (mode === 'opened') return;

      const cState = curtainStateRef.current;
      if (mode !== cState.mode) {
        cState.mode = mode;
        cState.t0 = now;
      }
      const el = now - cState.t0;
      const openAmt = mode === 'open' ? eio3(cl(el / 1.55)) : 0;
      if (mode === 'open' && openAmt >= 0.999) {
        curtainModeRef.current = 'opened';
        return;
      }
      const tugAmt = mode === 'tug' ? Math.sin(cl(el / 0.42) * Math.PI) : 0;

      for (let side = 0; side < 2; side++) {
        const s = side === 0 ? -1 : 1;
        const X = cState.X[side];
        const edge = Ww / 2;
        const openTarget = side === 0 ? Ww * 0.08 : Ww * 0.92;
        const tugShift = s * -22 * tugAmt;

        for (let k = 0; k <= CK; k++) {
          const v = k / CK;
          const gatherCurve = Math.sin(v * Math.PI * 0.72);
          const span = lerp(Ww / 2, Ww * GATHER, openAmt);
          const innerX = lerp(edge + tugShift, openTarget, openAmt) + s * gatherCurve * openAmt * 18;
          const outerX = side === 0 ? innerX - span : innerX + span;

          for (let j = 0; j <= CN; j++) {
            const u = j / CN;
            const wave = Math.sin(u * PLEAT * Math.PI * 2 + now * 1.4 + v * 1.8) * (1.8 + openAmt * 2.5);
            X[k * (CN + 1) + j] = lerp(outerX, innerX, side === 0 ? u : 1 - u) + wave;
          }
        }

        for (let j = 0; j < CN; j++) {
          const col = CBASE[j];
          const shade = 0.85 + 0.15 * Math.sin((j / CN) * PLEAT * Math.PI * 2);
          curtainCtx.fillStyle = `rgb(${Math.round(col[0] * shade)},${Math.round(col[1] * shade)},${Math.round(col[2] * shade)})`;
          for (let k = 0; k < CK; k++) {
            const i0 = k * (CN + 1) + j;
            const i1 = (k + 1) * (CN + 1) + j;
            const y0 = (k / CK) * Hh;
            const y1 = ((k + 1) / CK) * Hh;
            curtainCtx.beginPath();
            curtainCtx.moveTo(X[i0], y0);
            curtainCtx.lineTo(X[i0 + 1], y0);
            curtainCtx.lineTo(X[i1 + 1], y1);
            curtainCtx.lineTo(X[i1], y1);
            curtainCtx.closePath();
            curtainCtx.fill();
          }
        }
      }

      curtainCtx.globalCompositeOperation = 'source-atop';
      const vg = curtainCtx.createLinearGradient(0, 0, 0, Hh);
      vg.addColorStop(0, 'rgba(0,0,0,0.62)');
      vg.addColorStop(0.25, 'rgba(0,0,0,0)');
      vg.addColorStop(0.75, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.68)');
      curtainCtx.fillStyle = vg;
      curtainCtx.fillRect(0, 0, Ww, Hh);
      curtainCtx.globalCompositeOperation = 'source-over';
    };

    go('enter');

    let lastTime = performance.now();
    let rafId = 0;
    const renderLoop = (nowMs) => {
      if (destroyed) return;
      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      const now = nowMs / 1000;
      lastTime = nowMs;

      const state = animStateRef.current;
      state.t += dt;
      const t = state.t;
      const W = heroEl.clientWidth;
      const H = heroEl.clientHeight;
      const groundY = H * 0.93;

      switch (state.name) {
        case 'enter':
          state.man.amp += (1 - state.man.amp) * Math.min(1, dt * 5);
          state.man.x += state.man.v * dt;
          if (state.man.x >= W / 2 - 85) go('turnIn');
          break;
        case 'turnIn': {
          const u = cl(t / 0.7);
          state.man.yaw = Math.PI / 2 + (Math.PI / 2) * eio(u);
          state.man.amp = 1 - ss(0, 0.85, u);
          state.man.x = state.man.x0 + (W / 2 - state.man.x0) * (1 - (1 - u) * (1 - u));
          if (u >= 1) {
            state.man.amp = 0;
            go('reach');
          }
          break;
        }
        case 'reach':
          state.man.armWeight = eio(cl(t / 0.5));
          state.man.lean = lerp(0, 4 * R2, eio(cl(t / 0.5)));
          if (t > 0.6) go('tug');
          break;
        case 'tug':
          state.man.armWeight = 1;
          state.man.lean = lerp(4 * R2, 1 * R2, eio(cl(t / 0.3)));
          if (t > 0.35) go('pull');
          break;
        case 'pull':
          state.man.armPull = eob(cl(t / 0.45), 1.15);
          state.man.lean = lerp(1 * R2, -4 * R2, eio(cl(t / 0.45)));
          if (t > 0.65) go('release');
          break;
        case 'release':
          state.man.armWeight = 1 - eio(cl(t / 0.55));
          state.man.armPull = 1 - eio(cl(t / 0.55));
          state.man.lean = lerp(-4 * R2, 0, eio(cl(t / 0.55)));
          if (t > 0.75) go('turnOut');
          break;
        case 'turnOut': {
          const u = cl(t / 0.65);
          state.man.yaw = Math.PI - (Math.PI / 2) * eio(u);
          state.man.amp = 0.6 * ss(0, 0.35, u);
          state.man.x += state.man.v * state.man.amp * Math.sin(state.man.yaw) * dt;
          if (u >= 1) go('walk2');
          break;
        }
        case 'walk2': {
          const stop = (state.target ? state.target.x : W * 0.75) - 38;
          if (state.man.x >= stop) state.man.ampT = 0;
          state.man.amp += (state.man.ampT - state.man.amp) * Math.min(1, dt * (state.man.ampT ? 5 : 4));
          if (state.man.amp > 0.03) state.man.x += state.man.v * state.man.amp * dt;
          if (state.man.ampT === 0 && state.man.amp < 0.03) {
            state.man.amp = 0;
            go('pause');
          }
          break;
        }
        case 'pause':
          if (t > 0.25) go('dissolve');
          break;
        case 'dissolve':
          if (state.a0 === undefined) state.a0 = state.man.alpha;
          state.man.alpha = state.a0 * (1 - ss(0, 0.45, t));
          if (t > 0.45 && heroEl && !heroEl.classList.contains('show-photo')) {
            heroEl.classList.add('show-photo');
          }
          if (t > 1.7) go('done');
          break;
        default:
          break;
      }

      drawCurtainCloth(now);

      // Dust motes
      if (dustCtx) {
        dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dustCtx.clearRect(0, 0, W, H);
        for (const m of dustMotes) {
          m.x = (m.x + m.vx * dt + 1) % 1;
          m.y = (m.y + m.vy * dt + 1) % 1;
          dustCtx.fillStyle = `rgba(37, 99, 235, ${m.a})`;
          dustCtx.beginPath();
          dustCtx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }

      // Procedural 3D Stagehand update
      const tState = threeRef.current;
      tState.walkPhase += dt * 7 * state.man.amp;
      manGroup.position.set(state.man.x, H - groundY, 0);
      manGroup.rotation.y = state.man.yaw;
      manGroup.visible = state.man.vis && state.man.alpha > 0.01;
      if (manGroup.visible) {
        manGroup.traverse((o) => {
          if (o.isMesh && o.material) {
            o.material.transparent = true;
            o.material.opacity = state.man.alpha;
          }
        });
        const swing = Math.sin(tState.walkPhase) * 0.55 * state.man.amp;
        bones.LeftLeg.rotation.x = swing;
        bones.RightLeg.rotation.x = -swing;
        bones.Spine1.rotation.x = state.man.lean;

        const w = state.man.armWeight;
        const p = state.man.armPull;
        bones.LeftArm.rotation.x = lerp(-swing * 0.6, -1.15, w) + p * 0.65;
        bones.RightArm.rotation.x = lerp(swing * 0.6, -1.15, w) + p * 0.65;
        bones.LeftArm.rotation.z = lerp(0.08, 0.45, w) + p * 0.9;
        bones.RightArm.rotation.z = lerp(-0.08, -0.45, w) - p * 0.9;
        bones.LeftForeArm.rotation.x = lerp(0, -0.6, w);
        bones.RightForeArm.rotation.x = lerp(0, -0.6, w);
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }

      if (emberCtx) {
        emberCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        emberCtx.clearRect(0, 0, W, H);
        if (state.particles.length) {
          let alive = 0;
          for (const q of state.particles) {
            q.t += dt;
            const u = (q.t - q.delay) / q.dur;
            if (u < 0 || u >= 1) {
              if (u < 1) alive++;
              continue;
            }
            alive++;
            const e = eio(u);
            const m = 1 - e;
            emberCtx.globalAlpha = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25;
            emberCtx.fillStyle = q.c;
            emberCtx.fillRect(m * m * q.sx + 2 * m * e * q.cx + e * e * q.tx, m * m * q.sy + 2 * m * e * q.cy + e * e * q.ty, q.s, q.s);
          }
          emberCtx.globalAlpha = 1;
          if (!alive) state.particles = [];
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    const handleScroll = () => {
      const p = Math.min(1, window.scrollY / window.innerHeight);
      if (leftColRef.current) {
        leftColRef.current.style.transform = `translateY(${-p * 90}px)`;
        leftColRef.current.style.opacity = String(1 - p * 1.15);
      }
      if (rightColRef.current) {
        rightColRef.current.style.transform = `translateY(${p * 70}px) scale(${1 + p * 0.06})`;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', handleScroll);
      renderer.dispose();
    };
  }, [finalState, go]);

  const scrollToSection = (e, targetId) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: targetId } }));
    const el = document.querySelector(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDownloadResume = () => {
    if (!activeResume) return;
    portfolioApi.trackResumeDownload(activeResume.id);
    portfolioApi.trackAnalytics({ event_type: 'resume_download', path: '/' });
    window.open(activeResume.file_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="theatrical-hero relative w-full h-[100svh] min-h-[640px] overflow-hidden bg-[#F4F1EA] text-[#141414]"
      style={{
        background:
          'radial-gradient(120% 80% at 70% 110%, #EAE4D7 0, transparent 60%), radial-gradient(80% 60% at 20% 0, #FAF8F3 0, transparent 70%), #F4F1EA',
      }}
    >
      <style>{`
        .theatrical-hero .stage{position:absolute;inset:0;z-index:5;pointer-events:none}
        .theatrical-hero.show-text .curtaincv{-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 82%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 82%,transparent 100%)}
        .theatrical-hero .cspot{position:absolute;inset:0;background:radial-gradient(28% 46% at 50% 78%,rgba(191,219,254,0.2),transparent 70%);transition:opacity .8s}
        .theatrical-hero .stage.open .cspot,.theatrical-hero .stage.opened .cspot{opacity:0}
        .theatrical-hero .brand-nav{position:absolute;top:0;left:0;z-index:8;padding:24px clamp(28px,9vw,150px);opacity:0;transform:translateY(-12px);transition:opacity .8s .5s,transform .8s .5s}
        .theatrical-hero.show-text .brand-nav{opacity:1;transform:none}
        .theatrical-hero .brand{font:900 28px/1 'Big Shoulders Display',Impact,sans-serif;letter-spacing:.02em;color:#141414;text-decoration:none}
        .theatrical-hero .brand i{font-style:normal;color:${accent}}
        .theatrical-hero .beam{position:absolute;top:-12%;right:4%;width:min(70vw,900px);height:125%;z-index:1;pointer-events:none;clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);background:linear-gradient(rgba(37,99,235,0.09),rgba(37,99,235,0.02) 70%,transparent);filter:blur(10px);opacity:0;transition:opacity 1.4s}
        .theatrical-hero.show-arch .beam{opacity:1}
        .theatrical-hero .ghost{position:absolute;top:2%;left:-6%;right:-10%;text-align:center;font:900 clamp(200px,34vw,520px)/0.8 'Big Shoulders Display',Impact,sans-serif;color:transparent;-webkit-text-stroke:1px rgba(20,20,20,0.09);user-select:none;pointer-events:none;opacity:0;transform:translateY(30px);transition:opacity 1.4s .2s,transform 1.4s .2s}
        .theatrical-hero.show-arch .ghost{opacity:1;transform:none}
        .theatrical-hero .arch{position:absolute;left:12%;right:8%;bottom:0;height:74%;border-radius:999px 999px 0 0;background:linear-gradient(165deg,#3B82F6,${accent} 55%,#1E3A8A);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.22),inset 0 -80px 120px rgba(10,15,40,0.35);clip-path:inset(100% 0 0 0);transition:clip-path 1.4s cubic-bezier(.7,0,.2,1)}
        .theatrical-hero .arch::after{content:"";position:absolute;inset:14px 14px 0;border-radius:inherit;border:1px solid rgba(255,255,255,0.25);border-bottom:0}
        .theatrical-hero.show-arch .arch{clip-path:inset(0)}
        .theatrical-hero .dots{position:absolute;left:0;width:46%;bottom:6%;height:52%;background:radial-gradient(rgba(20,20,20,0.16) 1.1px,transparent 1.7px) 0 0/10px 10px;mask-image:linear-gradient(90deg,#000,transparent);-webkit-mask-image:linear-gradient(90deg,#000,transparent);opacity:0;transition:opacity 1.2s .4s}
        .theatrical-hero.show-arch .dots{opacity:1}
        .theatrical-hero .stagein{position:relative;z-index:2;height:100%;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,0.92fr);padding:0 clamp(28px,9vw,150px);gap:2vw}
        .theatrical-hero .left{align-self:center;padding-top:36px;will-change:transform}
        .theatrical-hero .right{position:relative;align-self:end;height:88%;will-change:transform}
        @media (max-width:760px){
          .theatrical-hero{height:auto;min-height:100svh}
          .theatrical-hero .stagein{grid-template-columns:minmax(0,1fr);padding:92px 7vw 32px;gap:28px;height:auto;min-height:100svh}
          .theatrical-hero .left{padding-top:0}
          .theatrical-hero .right{height:52svh;min-height:340px}
          .theatrical-hero dl.spec-grid{grid-template-columns:repeat(2,minmax(0,auto))}
        }
        .theatrical-hero .left .rv{opacity:0;transform:translateY(22px);transition:opacity .9s,transform .9s cubic-bezier(.2,.8,.2,1);transition-delay:var(--d,0s)}
        .theatrical-hero.show-text .left .rv{opacity:1;transform:none}
        .theatrical-hero h1.headline{margin:0;font-family:'Big Shoulders Display',Impact,sans-serif!important;font-weight:900!important;font-size:clamp(76px,13.5vw,210px)!important;line-height:.8!important;letter-spacing:-0.01em!important;text-transform:uppercase!important}
        .theatrical-hero h1.headline .line{display:block;overflow:hidden;padding-bottom:.04em;white-space:nowrap}
        .theatrical-hero h1.headline .ch{display:inline-block;transform:translateY(110%) rotate(6deg);transition:transform 1s cubic-bezier(.16,.9,.2,1);transition-delay:calc(var(--i)*50ms + .08s)}
        .theatrical-hero.show-text h1.headline .ch{transform:none}
        .theatrical-hero h1.headline .ch:hover{color:${accent}}
        .theatrical-hero h1.headline .kr .ch{color:transparent;-webkit-text-stroke:2px #141414}
        .theatrical-hero h1.headline .kr .ch:hover{color:${accent};-webkit-text-stroke-color:${accent}}
        .theatrical-hero .role-desc{margin:22px 0 0;font-family:'Manrope',system-ui,sans-serif;font-size:clamp(16px,1.4vw,20px);max-width:34ch;text-wrap:balance;line-height:1.5;color:#141414}
        .theatrical-hero .role-desc em{font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-size:1.3em;line-height:1;color:${accent}}
        .theatrical-hero dl.spec-grid{display:grid;grid-template-columns:repeat(3,minmax(0,auto));gap:10px clamp(16px,3vw,40px);margin:24px 0 0;justify-content:start}
        .theatrical-hero dl.spec-grid dt{font-family:'JetBrains Mono',monospace;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#5E5A54}
        .theatrical-hero dl.spec-grid dd{font-family:'Manrope',system-ui,sans-serif;margin:3px 0 0;font-weight:600;font-size:14px;color:#141414;white-space:nowrap}
        .theatrical-hero .cta-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
        .theatrical-hero .stage-btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(20,20,20,0.16);background:#FFFFFF;color:#141414;text-decoration:none;font-weight:600;font-size:14px;font-family:'Manrope',system-ui,sans-serif;transition:all .25s;cursor:pointer}
        .theatrical-hero .stage-btn:hover{border-color:#141414;transform:translateY(-2px)}
        .theatrical-hero .stage-btn.primary{background:${accent};border-color:${accent};color:#FFFFFF}
        .theatrical-hero .stage-btn.primary:hover{background:${accentDeep};box-shadow:0 10px 28px rgba(37,99,235,0.28)}
        .theatrical-hero .valance{position:absolute;top:0;left:0;right:0;height:14vh;z-index:7;pointer-events:none;background:linear-gradient(rgba(0,0,0,.78),transparent 70%),repeating-linear-gradient(90deg,#0b1a44 0,#2563eb 2.2%,#0b1a44 4.4%);-webkit-mask:linear-gradient(#000,#000) top/100% calc(100% - 3vh) no-repeat,radial-gradient(circle at 50% 0,#000 2.95vh,transparent 3vh) bottom/6vh 3vh repeat-x;mask:linear-gradient(#000,#000) top/100% calc(100% - 3vh) no-repeat,radial-gradient(circle at 50% 0,#000 2.95vh,transparent 3vh) bottom/6vh 3vh repeat-x;transition:transform 1.5s cubic-bezier(.7,0,.2,1)}
        .theatrical-hero.show-text .valance{transform:translateY(-102%)}
        .theatrical-hero .flash{position:absolute;inset:0;z-index:6;pointer-events:none;opacity:0;background:radial-gradient(60% 70% at 50% 55%,#dbeafe,rgba(191,219,254,0) 70%);mix-blend-mode:screen}
        .theatrical-hero.flashing .flash{animation:stageFlash 1.5s ease-out}
        @keyframes stageFlash{0%{opacity:0}14%{opacity:.55}100%{opacity:0}}
        .theatrical-hero .frame{position:absolute;inset:0;--x:50%;--y:30%;--r:0px;touch-action:manipulation}
        .theatrical-hero .frame img{position:absolute;left:50%;bottom:0;height:90%;width:auto;max-width:106%;transform:translateX(-50%);object-fit:contain;object-position:bottom;pointer-events:none;user-select:none}
        .theatrical-hero #edge{opacity:0;transition:opacity 1.1s .15s;filter:drop-shadow(0 6px 18px rgba(15,23,42,0.55))}
        .theatrical-hero.show-photo #edge{opacity:1}
        .theatrical-hero #bw{opacity:0;filter:grayscale(1) contrast(1.12) brightness(1.7) blur(14px);transition:opacity 1.1s,filter 1.4s cubic-bezier(.2,.8,.2,1)}
        .theatrical-hero.show-photo #bw{opacity:1;filter:grayscale(1) contrast(1.12) brightness(.82) blur(0)}
        .theatrical-hero.show-photo .frame.lit #bw{filter:grayscale(1) contrast(1.05) brightness(1.08) blur(0);transition:filter .6s}
        .theatrical-hero #col{opacity:0;transition:opacity .4s;-webkit-mask-image:radial-gradient(circle at var(--x) var(--y),#000 calc(var(--r)*.72),transparent var(--r));mask-image:radial-gradient(circle at var(--x) var(--y),#000 calc(var(--r)*.72),transparent var(--r));filter:saturate(1.08)}
        .theatrical-hero.show-photo #col,.theatrical-hero.done #col{opacity:1}
      `}</style>

      <div className="absolute left-0 right-0 bottom-0 h-[24%] bg-gradient-to-t from-[#F4F1EA] via-[#ECE7DC]/65 to-transparent z-[1] pointer-events-none" />
      <div aria-hidden="true" className="absolute left-0 right-0 bottom-0 h-16 bg-gradient-to-b from-transparent via-[#F4F1EA]/70 to-[#F4F1EA] z-[4] pointer-events-none" />

      <div className="beam" />
      <canvas ref={dustCanvasRef} className="absolute inset-0 w-full h-full z-[3] pointer-events-none" />

      <nav className="brand-nav">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('lenis-scroll-to', { detail: { target: 0 } }));
          }}
        >
          {initials}
          <i>.</i>
        </a>
      </nav>

      <div className="stagein">
        <div ref={leftColRef} className="left">
          <h1 aria-label={fullName} className="headline">
            <span className="line">
              {firstName.split('').map((char, i) => (
                <span key={i} className="ch" style={{ '--i': i }}>
                  {char}
                </span>
              ))}
            </span>
            <span className="line kr">
              {lastName.split('').map((char, i) => (
                <span key={i} className="ch" style={{ '--i': i + firstName.length }}>
                  {char}
                </span>
              ))}
            </span>
          </h1>

          <p className="rv role-desc" style={{ '--d': '.35s' }}>
            {profile?.professional_title || 'Full Stack Developer | Software Engineer'}.{' '}
            <em>{interestLabels[interestIdx % interestLabels.length]}</em>
          </p>

          <dl className="rv spec-grid" style={{ '--d': '.52s' }}>
            <div>
              <dt>Focus</dt>
              <dd>{profile?.years_experience_label || 'Full-Stack × Microservices'}</dd>
            </div>
            <div>
              <dt>Core Stack</dt>
              <dd>React · Node · PostgreSQL</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{profile?.location || 'India'}</dd>
            </div>
          </dl>

          <div className="rv cta-row" style={{ '--d': '.68s' }}>
            <a href="#projects" onClick={(e) => scrollToSection(e, '#projects')} className="stage-btn primary">
              View My Projects <span aria-hidden="true">↓</span>
            </a>
            {activeResume && (
              <button type="button" onClick={handleDownloadResume} className="stage-btn">
                Download Resume
              </button>
            )}
            <a href="#contact" onClick={(e) => scrollToSection(e, '#contact')} className="stage-btn">
              Contact Me
            </a>
          </div>

          {socialLinks.length > 0 && (
            <div className="rv flex flex-wrap items-center gap-2.5 mt-4" style={{ '--d': '.82s' }}>
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#141414]/15 bg-white/80 hover:border-[#2563EB] hover:text-[#2563EB] font-mono text-[11px] text-[#141414] transition-colors"
                >
                  <IconResolver name={link.icon_name} className="w-3.5 h-3.5" />
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>

        <div ref={rightColRef} className="right">
          <div className="ghost" aria-hidden="true">
            {initials}
          </div>
          <div className="arch" />
          <div className="dots" />

          <div
            ref={frameRef}
            className="frame"
            role="img"
            aria-label={`Portrait of ${fullName}`}
            onPointerMove={handlePointerMove}
            onPointerEnter={(e) => {
              handlePointerMove(e);
              setBloomLight(true);
            }}
            onPointerLeave={() => setBloomLight(false)}
          >
            <img id="edge" src="/mohit-edge.png" alt="" aria-hidden="true" />
            <img id="bw" src={profile?.profile_image_url || '/mohit-cutout.png'} alt={fullName} />
            <img id="col" src={profile?.profile_image_url || '/mohit-cutout.png'} alt={fullName} />
          </div>
        </div>
      </div>

      <div ref={stageRef} className="stage">
        <canvas ref={curtainCanvasRef} className="curtaincv absolute inset-0 w-full h-full" />
        <div className="cspot" />
      </div>

      <canvas ref={stageCanvasRef} className="absolute inset-0 w-full h-full z-[6] pointer-events-none" />
      <canvas ref={emberCanvasRef} className="absolute inset-0 w-full h-full z-[6] pointer-events-none" />

      <div className="flash" />
      <div className="valance" />

      {isIntroRunning ? (
        <button
          type="button"
          onClick={finalState}
          className="ctrl absolute right-5 bottom-24 sm:bottom-6 z-[25] inline-flex items-center min-h-[40px] px-4 rounded-full border border-[#141414]/20 bg-white/90 text-[#141414] text-xs font-mono tracking-wider backdrop-blur-md transition-all hover:border-[#2563EB] hover:-translate-y-0.5"
        >
          Skip intro
        </button>
      ) : (
        <button
          type="button"
          onClick={replayIntro}
          className="ctrl absolute right-5 bottom-24 sm:bottom-6 z-[25] inline-flex items-center min-h-[40px] px-4 rounded-full border border-[#141414]/20 bg-white/90 text-[#141414] text-xs font-mono tracking-wider backdrop-blur-md transition-all hover:border-[#2563EB] hover:-translate-y-0.5"
        >
          ↺ Replay intro
        </button>
      )}
    </section>
  );
}
