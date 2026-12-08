import * as THREE from 'three';
import { state, AVATAR_STYLES } from './state.js';
import { makeContactShadowTexture } from './textures.js';

export function buildEntities(scene, world) {
  const contactShadowMat = new THREE.MeshBasicMaterial({ map: makeContactShadowTexture(), transparent: true, depthWrite: false });
  const player = new THREE.Group();
  const avatarMats = {
    jacket: new THREE.MeshStandardMaterial({ color: AVATAR_STYLES[0].jacket, roughness: 0.45, metalness: 0.15 }),
    shirt: new THREE.MeshStandardMaterial({ color: AVATAR_STYLES[0].shirt, roughness: 0.7 }),
    pants: new THREE.MeshStandardMaterial({ color: AVATAR_STYLES[0].pants, roughness: 0.75 }),
    hair: new THREE.MeshStandardMaterial({ color: AVATAR_STYLES[0].hair, roughness: 0.6 }),
    shades: new THREE.MeshStandardMaterial({ color: AVATAR_STYLES[0].shades, metalness: 0.95, roughness: 0.05 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.6 }),
    shoe: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  };

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.88, 14), avatarMats.jacket);
  torso.scale.set(1.15, 1, 0.68); torso.position.y = 1.35; torso.castShadow = true; player.add(torso);
  const armorVest = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.31, 0.56, 14), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }));
  armorVest.scale.set(1.18, 1, 0.74); armorVest.position.y = 1.4; armorVest.visible = state.armor > 0; player.add(armorVest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), avatarMats.skin);
  head.scale.set(0.92, 1.12, 0.96); head.position.y = 2.09; head.castShadow = true; player.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), avatarMats.hair);
  hair.position.set(0, 2.13, -0.02); hair.rotation.x = -0.22; player.add(hair);
  const shades = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.08, 14, 1, false, -0.75, 1.5), avatarMats.shades);
  shades.position.set(0, 2.11, 0.03); shades.visible = false; player.add(shades);

  function makeLimb(rTop, rBot, len, mat, tipMat) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 10), mat);
    m.position.y = -len / 2; m.castShadow = true; g.add(m);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(rBot * 1.1, 10, 10), tipMat);
    tip.position.y = -len; g.add(tip);
    return g;
  }
  const armL = makeLimb(0.11, 0.075, 0.72, avatarMats.jacket, avatarMats.skin); armL.position.set(-0.42, 1.68, 0); player.add(armL);
  const armR = makeLimb(0.11, 0.075, 0.72, avatarMats.jacket, avatarMats.skin); armR.position.set(0.42, 1.68, 0);
  const heldGun = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.38), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 }));
  heldGun.position.set(0, -0.72, 0.18); armR.add(heldGun); player.add(armR);
  const legL = makeLimb(0.135, 0.09, 0.82, avatarMats.pants, avatarMats.shoe); legL.position.set(-0.17, 0.94, 0); player.add(legL);
  const legR = makeLimb(0.135, 0.09, 0.82, avatarMats.pants, avatarMats.shoe); legR.position.set(0.17, 0.94, 0); player.add(legR);

  const playerShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), contactShadowMat);
  playerShadow.rotation.x = -Math.PI / 2; playerShadow.position.y = 0.05; player.add(playerShadow);
  player.position.set(-28, 0, 32); scene.add(player);

  function applyAvatarStyle(idx) {
    const s = AVATAR_STYLES[idx % AVATAR_STYLES.length];
    state.avatarStyle = idx % AVATAR_STYLES.length;
    avatarMats.jacket.color.setHex(s.jacket); avatarMats.shirt.color.setHex(s.shirt);
    avatarMats.pants.color.setHex(s.pants); avatarMats.hair.color.setHex(s.hair);
    avatarMats.shades.color.setHex(s.shades);
  }

  const cars = [], policeCars = [];
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.35, 0.28); bodyShape.lineTo(2.35, 0.28); bodyShape.lineTo(2.35, 0.65);
  bodyShape.lineTo(1.85, 0.85); bodyShape.lineTo(0.9, 0.95); bodyShape.lineTo(0.25, 1.42);
  bodyShape.lineTo(-1.15, 1.42); bodyShape.lineTo(-2.1, 0.98); bodyShape.lineTo(-2.35, 0.82);
  bodyShape.closePath();
  const carBodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 2 });
  carBodyGeo.center(); carBodyGeo.rotateY(-Math.PI / 2);

  function createCar(color, x, z, options) {
    const opts = options || {};
    const group = new THREE.Group();
    const carShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.2), contactShadowMat);
    carShadow.rotation.x = -Math.PI / 2; carShadow.position.y = 0.05; group.add(carShadow);
    const chassisGroup = new THREE.Group(); group.add(chassisGroup);
    const paintMat = new THREE.MeshStandardMaterial({ color, metalness: 0.78, roughness: 0.16 });
    const body = new THREE.Mesh(carBodyGeo, paintMat); body.position.y = 0.78; body.castShadow = true; chassisGroup.add(body);
    const wheels = [];
    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 14), tireMat = new THREE.MeshStandardMaterial({ color: 0x09090b });
    [[-1.06, 0.42, 1.42], [1.06, 0.42, 1.42], [-1.06, 0.42, -1.42], [1.06, 0.42, -1.42]].forEach(([wx, wy, wz]) => {
      const wg = new THREE.Group(); wg.position.set(wx, wy, wz);
      const w = new THREE.Mesh(tireGeo, tireMat); w.rotation.z = Math.PI / 2; wg.add(w);
      group.add(wg); wheels.push(wg);
    });
    let lightBarR = null, lightBarB = null;
    if (opts.isPolice) {
      lightBarR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.32), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      lightBarR.position.set(-0.32, 1.5, -0.35); chassisGroup.add(lightBarR);
      lightBarB = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.32), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      lightBarB.position.set(0.32, 1.5, -0.35); chassisGroup.add(lightBarB);
    }
    group.position.set(x, 0, z);
    group.userData = { speed: 0, velY: 0, stunTimer: 0, maxSpeed: opts.maxSpeed || 24, label: opts.label || 'Street Sedan', isTraffic: !!opts.isTraffic, isPolice: !!opts.isPolice, trafficAxis: opts.trafficAxis || 'z', trafficDir: opts.trafficDir || 1, paintMat, chassisGroup, wheels, lightBarR, lightBarB };
    scene.add(group); cars.push(group); if (opts.isPolice) policeCars.push(group);
    return group;
  }

  createCar(0xec4899, -26, 36, { maxSpeed: 30, label: 'Vice GT' });
  createCar(0xf59e0b, 3, 2, { maxSpeed: 26, label: 'Ocean Taxi' });
  createCar(0x3b82f6, 0, -40, { isTraffic: true, trafficAxis: 'z', trafficDir: 1, label: 'Blue Coupe' });
  createCar(0x10b981, 36, 40, { isTraffic: true, trafficAxis: 'z', trafficDir: -1, label: 'Emerald GT' });
  createCar(0x111827, 36, 72, { isPolice: true, maxSpeed: 30, label: 'Vice PD Cruiser' });
  createCar(0x111827, -72, -36, { isPolice: true, maxSpeed: 30, label: 'Vice PD Cruiser' });

  const boat = createCar(0xf8fafc, 126, 5, { maxSpeed: 34, label: 'Vice Speedboat' });
  boat.userData.isBoat = true; boat.userData.wheels.forEach((w) => { w.visible = false; });

  const playerHeli = createCar(0x0ea5e9, 84, -64, { maxSpeed: 36, label: 'Vice Chopper' });
  playerHeli.userData.isHeli = true; playerHeli.userData.wheels.forEach((w) => { w.visible = false; });
  const pRotor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 0.32), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
  pRotor.position.y = 1.85; playerHeli.userData.chassisGroup.add(pRotor); playerHeli.userData.pRotor = pRotor;

  const cashVan = createCar(0x166534, -36, -18, { isTraffic: true, trafficAxis: 'z', trafficDir: 1, maxSpeed: 20, label: 'Armored Cash Van' });
  cashVan.userData.isArmored = true; cashVan.userData.lootReady = true;

  const criminals = [];
  [[-45, -45], [45, -45], [-45, 45], [45, 45]].forEach(([cx, cz]) => {
    const cr = new THREE.Group();
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 1.25, 10), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
    cb.position.y = 0.85; cr.add(cb);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), avatarMats.skin); ch.position.y = 1.72; cr.add(ch);
    const ct = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), new THREE.MeshBasicMaterial({ color: 0xef4444 })); ct.position.y = 2.25; cr.add(ct);
    cr.position.set(cx, 0, cz); cr.userData = { hp: 3, respawn: 0, homeX: cx, homeZ: cz };
    scene.add(cr); criminals.push(cr);
  });

  const pedestrians = [];
  for (let i = 0; i < 10; i++) {
    const ped = new THREE.Group();
    const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 1.2, 10), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf43f5e : 0x22d3ee }));
    pb.position.y = 0.85; ped.add(pb);
    const ph = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), avatarMats.skin); ph.position.y = 1.7; ped.add(ph);
    const angle = (i / 10) * Math.PI * 2;
    ped.position.set(Math.cos(angle) * 28, 0, Math.sin(angle) * 28);
    ped.userData = { dir: angle + Math.PI / 2 }; scene.add(ped); pedestrians.push(ped);
  }

  function resolveBuildingCollisions(pos, radius) {
    let hit = false;
    for (const b of world.buildings) {
      const dx = pos.x - b.x, dz = pos.z - b.z;
      const ox = b.hw + radius - Math.abs(dx), oz = b.hd + radius - Math.abs(dz);
      if (ox > 0 && oz > 0) { if (ox < oz) pos.x += dx > 0 ? ox : -ox; else pos.z += dz > 0 ? oz : -oz; hit = true; }
    }
    for (const pr of world.propColliders) {
      const dx = pos.x - pr.x, dz = pos.z - pr.z, dist = Math.hypot(dx, dz), minD = pr.r + radius;
      if (dist > 0.001 && dist < minD) { const p = minD - dist; pos.x += (dx / dist) * p; pos.z += (dz / dist) * p; hit = true; }
    }
    pos.x = Math.max(-105, Math.min(132, pos.x)); pos.z = Math.max(-105, Math.min(105, pos.z));
    return hit;
  }

  return { player, armorVest, shades, armL, armR, legL, legR, applyAvatarStyle, cars, policeCars, createCar, criminals, pedestrians, resolveBuildingCollisions };
}
