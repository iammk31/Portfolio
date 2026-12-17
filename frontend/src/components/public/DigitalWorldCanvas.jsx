import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SCENE_WAYPOINTS = [
  { pos: new THREE.Vector3(0, 4.5, 20), lookAt: new THREE.Vector3(0, 0.5, 0), coreScale: 1.0, rotSpeed: 0.006 },
  { pos: new THREE.Vector3(-7, 2, 13), lookAt: new THREE.Vector3(1, 0, -4), coreScale: 1.3, rotSpeed: 0.01 },
  { pos: new THREE.Vector3(8, 6, 11), lookAt: new THREE.Vector3(-1.5, -0.5, 0), coreScale: 1.5, rotSpeed: 0.016 },
  { pos: new THREE.Vector3(0, -1.2, 7), lookAt: new THREE.Vector3(0, -0.5, -24), coreScale: 1.1, rotSpeed: 0.008 },
  { pos: new THREE.Vector3(-6, 7, 15), lookAt: new THREE.Vector3(0, 2, -3), coreScale: 1.4, rotSpeed: 0.012 },
  { pos: new THREE.Vector3(0, 1.8, 24), lookAt: new THREE.Vector3(0, 0.2, 0), coreScale: 0.9, rotSpeed: 0.005 },
];

export function DigitalWorldCanvas({ accentHex = '#2563EB' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f1ea);
    scene.fog = new THREE.FogExp2(0xf4f1ea, 0.022);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 150);
    camera.position.copy(SCENE_WAYPOINTS[0].pos);
    const lookTarget = new THREE.Vector3().copy(SCENE_WAYPOINTS[0].lookAt);
    camera.lookAt(lookTarget);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const accentColor = new THREE.Color(accentHex || '#2563EB');

    const ambient = new THREE.AmbientLight(0xf0eae3, 0.45);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(12, 18, 14);
    scene.add(keyLight);
    const accentLight = new THREE.PointLight(accentColor, 2.5, 40, 1.6);
    accentLight.position.set(-4, 3, 6);
    scene.add(accentLight);

    // Monolithic Pillars
    const monolithGroup = new THREE.Group();
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.85 });
    const edgeMat = new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.35 });
    const monolithData = [
      { x: -14, y: 0, z: -10, w: 2.4, h: 18, d: 2.4 },
      { x: 13, y: -2, z: -15, w: 2.8, h: 22, d: 2.8 },
      { x: -18, y: -4, z: -30, w: 3.5, h: 26, d: 3.5 },
      { x: 16, y: -1, z: -35, w: 3.2, h: 24, d: 3.2 },
      { x: -8, y: 4, z: -45, w: 2.0, h: 16, d: 2.0 },
      { x: 9, y: 3, z: -55, w: 2.5, h: 18, d: 2.5 },
    ];
    monolithData.forEach((m) => {
      const geo = new THREE.BoxGeometry(m.w, m.h, m.d);
      const mesh = new THREE.Mesh(geo, pillarMat);
      mesh.position.set(m.x, m.y, m.z);
      monolithGroup.add(mesh);
      const edges = new THREE.EdgesGeometry(geo);
      const line = new THREE.LineSegments(edges, edgeMat);
      line.position.copy(mesh.position);
      monolithGroup.add(line);
    });
    scene.add(monolithGroup);

    // Spatial Grid
    const grid = new THREE.GridHelper(160, 72, accentColor, 0x1e293b);
    grid.position.y = -6;
    if (Array.isArray(grid.material)) {
      grid.material.forEach((mat) => {
        mat.transparent = true;
        mat.opacity = 0.16;
      });
    } else {
      grid.material.transparent = true;
      grid.material.opacity = 0.16;
    }
    scene.add(grid);

    // Kinetic Polyhedral Core
    const coreGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2, 1),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: accentColor,
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.88,
      })
    );
    coreGroup.add(coreMesh);

    const cageMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.2, 1)),
      new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
    );
    coreGroup.add(cageMesh);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.9, 0.035, 16, 100),
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.75 })
    );
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.025, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x141414, transparent: true, opacity: 0.35 })
    );
    ring2.rotation.x = Math.PI / 3;
    coreGroup.add(ring2);
    scene.add(coreGroup);

    // Particle Constellation
    const pCount = isMobile ? 160 : 320;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 65;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 35;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 65 - 10;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: accentColor, size: 0.18, transparent: true, opacity: 0.45 })
    );
    scene.add(particles);

    let rafId = 0;
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const tick = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const scaled = progress * (SCENE_WAYPOINTS.length - 1);
      const i0 = Math.floor(scaled);
      const i1 = Math.min(SCENE_WAYPOINTS.length - 1, i0 + 1);
      const frac = scaled - i0;

      const wp0 = SCENE_WAYPOINTS[i0];
      const wp1 = SCENE_WAYPOINTS[i1];
      const targetPos = new THREE.Vector3().lerpVectors(wp0.pos, wp1.pos, frac);
      const targetLook = new THREE.Vector3().lerpVectors(wp0.lookAt, wp1.lookAt, frac);

      camera.position.lerp(targetPos, 0.06);
      lookTarget.lerp(targetLook, 0.06);
      camera.lookAt(lookTarget);

      const rot = wp0.rotSpeed + (wp1.rotSpeed - wp0.rotSpeed) * frac;
      coreGroup.rotation.y += rot;
      coreGroup.rotation.x += rot * 0.4;
      ring1.rotation.z += rot * 1.4;
      ring2.rotation.y -= rot * 1.2;
      const sc = wp0.coreScale + (wp1.coreScale - wp0.coreScale) * frac;
      coreGroup.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.06);

      particles.rotation.y += 0.0008;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentHex]);

  return <div ref={mountRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none opacity-25" />;
}
