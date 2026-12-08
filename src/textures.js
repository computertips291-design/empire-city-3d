import * as THREE from 'three';

export function makeViceSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#1d4ed8'); g.addColorStop(0.28, '#3b82f6');
  g.addColorStop(0.50, '#93c5fd'); g.addColorStop(0.64, '#e0f2fe');
  g.addColorStop(0.74, '#fed7aa'); g.addColorStop(0.84, '#fbbf24');
  g.addColorStop(1.0, '#64748b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 512);
  return new THREE.CanvasTexture(c);
}

export function makeAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14151a'; ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1400; i++) {
    const v = 18 + Math.floor(Math.random() * 22);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 1);
  return tex;
}

export function makeSidewalkTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 32, 32); ctx.strokeRect(32, 32, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function makeBuildingTexture(baseHex, accentHex, seed) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bgGrad.addColorStop(0, baseHex); bgGrad.addColorStop(1, '#334155');
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 2, 256);
  let rng = (seed + 1) * 9301;
  const rand = () => { rng = (rng * 49297 + 233280) % 233280; return rng / 233280; };
  for (let r = 0; r < 16; r++) {
    for (let col = 0; col < 8; col++) {
      const p = rand();
      ctx.fillStyle = r === 15 ? '#0f172a' : (p > 0.82 ? '#fde68a' : (p > 0.45 ? accentHex : '#1e293b'));
      ctx.fillRect(col * 16 + 2, r * 16 + 2, 12, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(col * 16 + 2, r * 16 + 2, 12, 2);
    }
  }
  return new THREE.CanvasTexture(c);
}

export function makeWaterTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
  for (let i = 0; i < 40; i++) ctx.fillRect(Math.random() * 128, Math.random() * 128, 14 + Math.random() * 18, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 14);
  return tex;
}

export function makeNeonSignTexture(text, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = fg; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = fg; ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 34);
  return new THREE.CanvasTexture(c);
}

export function makeContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
