import * as THREE from 'three';
import { state, HOMES, MISSIONS } from './state.js';
import { makeViceSkyTexture, makeAsphaltTexture, makeSidewalkTexture, makeBuildingTexture, makeWaterTexture, makeNeonSignTexture } from './textures.js';

export const ROAD_COORDS = [-72, -36, 0, 36, 72];
export const SHOPS = [
  { id: 'customs', name: 'Vice Customs Garage', x: -12, z: 36, color: 0x22c55e, cost: 100 },
  { id: 'diner', name: 'Starfish 24/7 Diner', x: 36, z: 12, color: 0xf97316, cost: 50 },
  { id: 'gear', name: 'Ammu-Nation Gear Shop', x: -12, z: -36, color: 0xa855f7, cost: 150 }
];
export const stuntRamps = [{ x: 0, z: 18 }, { x: 36, z: -18 }, { x: 72, z: -36 }];

export function buildWorld(scene) {
  const buildings = [], propColliders = [], trafficLights = [], buoys = [], clouds = [], pickups = [], medkits = [], homeMarkers = [];

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 24, 16), new THREE.MeshBasicMaterial({ map: makeViceSkyTexture(), side: THREE.BackSide, fog: false }));
  scene.add(skyDome);

  const rainCount = 260, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 90;
    rainPos[i * 3 + 1] = Math.random() * 32;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.25, transparent: true, opacity: 0.65 }));
  rainPoints.visible = false;
  scene.add(rainPoints);

  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(24, 32), new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false }));
  sunDisc.position.set(135, 36, -120); sunDisc.lookAt(0, 0, 0); scene.add(sunDisc);

  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 1, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 + p * 1.2, 10, 8), cloudMat);
      puff.scale.set(1.8, 0.55, 1.1); puff.position.set((p - 1) * 5.2, p === 1 ? 1.2 : 0, (p % 2) * 1.5); cg.add(puff);
    }
    cg.position.set(-120 + i * 35, 58 + (i % 3) * 8, -90 + (i % 4) * 55); scene.add(cg); clouds.push(cg);
  }

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const beach = new THREE.Mesh(new THREE.PlaneGeometry(36, 260), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.95 }));
  beach.rotation.x = -Math.PI / 2; beach.position.set(96, 0.015, 0); beach.receiveShadow = true; scene.add(beach);

  const lgGroup = new THREE.Group();
  const lgBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
  lgBase.position.y = 2.1; lgBase.castShadow = true; lgGroup.add(lgBase);
  const lgRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 4), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }));
  lgRoof.position.y = 3.8; lgRoof.rotation.y = Math.PI / 4; lgGroup.add(lgRoof);
  lgGroup.position.set(104, 0, -30); scene.add(lgGroup); propColliders.push({ x: 104, z: -30, r: 2.1 });

  const waterTex = makeWaterTexture();
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(140, 360), new THREE.MeshStandardMaterial({ map: waterTex, color: 0x0ea5e9, metalness: 0.8, roughness: 0.15 }));
  ocean.rotation.x = -Math.PI / 2; ocean.position.set(184, 0.02, 0); scene.add(ocean);

  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 0.35, 5.5), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }));
  pierDeck.position.set(118, 0.65, 0); scene.add(pierDeck);

  [-40, 0, 40].forEach((bz) => {
    const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
    buoy.position.set(122, 0.4, bz); scene.add(buoy); buoys.push(buoy);
  });

  const roadMat = new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(), roughness: 0.32, metalness: 0.35 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  ROAD_COORDS.forEach((coord) => {
    const hRoad = new THREE.Mesh(new THREE.PlaneGeometry(168, 10), roadMat);
    hRoad.rotation.x = -Math.PI / 2; hRoad.position.set(0, 0.02, coord); hRoad.receiveShadow = true; scene.add(hRoad);
    const vRoad = new THREE.Mesh(new THREE.PlaneGeometry(10, 220), roadMat);
    vRoad.rotation.x = -Math.PI / 2; vRoad.position.set(coord, 0.03, 0); vRoad.receiveShadow = true; scene.add(vRoad);
    ROAD_COORDS.forEach((c2) => {
      if (Math.abs(coord) <= 36 && Math.abs(c2) <= 36) {
        const tlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
        tlBulb.position.set(coord + 5.8, 3.78, c2 + 5.56); scene.add(tlBulb); trafficLights.push(tlBulb);
      }
    });
  });

  const rampGeo = new THREE.BoxGeometry(5.2, 0.35, 7.5), rampMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 });
  stuntRamps.forEach((r) => {
    const ramp = new THREE.Mesh(rampGeo, rampMat);
    ramp.position.set(r.x, 1.0, r.z); ramp.rotation.x = -0.28; scene.add(ramp);
  });

  SHOPS.forEach((s) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.2, 10, 28), new THREE.MeshBasicMaterial({ color: s.color }));
    ring.rotation.x = Math.PI / 2; ring.position.set(s.x, 0.25, s.z); scene.add(ring);
  });

  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }), palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
  function addPalmTree(x, z) {
    const g = new THREE.Group();
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 5.2, 8), palmTrunkMat);
    seg.position.y = 2.6; seg.castShadow = true; g.add(seg);
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.6, 5), palmLeafMat);
      frond.position.set(Math.cos(ang) * 1.1, 5.1, Math.sin(ang) * 1.1);
      frond.rotation.z = -Math.PI / 2 + 0.32; frond.rotation.y = -ang; g.add(frond);
    }
    g.position.set(x, 0, z); scene.add(g); propColliders.push({ x, z, r: 0.45 });
  }
  for (let pz = -84; pz <= 84; pz += 18) addPalmTree(82, pz);

  const sidewalkMat = new THREE.MeshStandardMaterial({ map: makeSidewalkTexture(), roughness: 0.8 });
  const bMats = [
    new THREE.MeshStandardMaterial({ map: makeBuildingTexture('#cbd5e1', '#60a5fa', 1), roughness: 0.22, metalness: 0.55 }),
    new THREE.MeshStandardMaterial({ map: makeBuildingTexture('#94a3b8', '#38bdf8', 2), roughness: 0.2, metalness: 0.65 }),
    new THREE.MeshStandardMaterial({ map: makeBuildingTexture('#e2e8f0', '#93c5fd', 3), roughness: 0.28, metalness: 0.45 }),
    new THREE.MeshStandardMaterial({ map: makeBuildingTexture('#64748b', '#bae6fd', 4), roughness: 0.22, metalness: 0.6 })
  ];
  const BLOCK_CENTERS = [-54, -18, 18, 54];
  BLOCK_CENTERS.forEach((bx, bi) => {
    BLOCK_CENTERS.forEach((bz, bj) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 24), sidewalkMat);
      pad.position.set(bx, 0.16, bz); pad.receiveShadow = true; scene.add(pad);
      const isOceanDrive = (bx === 54);
      const seed = (bi * 7 + bj * 13) % 10;
      const height = isOceanDrive ? (9.5 + (seed % 4) * 1.6) : (20 + seed * 3.8);
      const mat = isOceanDrive ? new THREE.MeshStandardMaterial({ color: [0xfef3c7, 0xfecdd3, 0xccfbf1, 0xfde68a][bj % 4], roughness: 0.65 }) : bMats[(bi + bj) % bMats.length];
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(14.5, height, 14.5), mat);
      bMesh.position.set(bx, height / 2 + 0.3, bz); bMesh.castShadow = true; bMesh.receiveShadow = true; scene.add(bMesh);
      buildings.push({ x: bx, z: bz, hw: 7.25, hd: 7.25 });
      addPalmTree(bx + 9.8, bz + 9.8);
    });
  });

  [[-10, 34], [14, -10], [44, 14], [90, -24], [90, 24], [-44, -12], [116, 0]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.6 }));
    p.position.set(px, 1.2, pz); p.userData = { active: true }; scene.add(p); pickups.push(p);
  });
  [[104, -25], [-24, 30], [32, 12], [-8, -32]].forEach(([mx, mz]) => {
    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.5 }));
    mk.position.set(mx, 0.9, mz); mk.userData = { active: true, timer: 0 }; scene.add(mk); medkits.push(mk);
  });

  const missionRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.25, 12, 32), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  missionRing.rotation.x = Math.PI / 2; scene.add(missionRing);
  const missionBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 28, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.24, side: THREE.DoubleSide }));
  scene.add(missionBeacon);
  function placeMissionMarker() {
    const m = MISSIONS[state.missionIndex % MISSIONS.length];
    missionRing.position.set(m.x, 0.4, m.z); missionBeacon.position.set(m.x, 14, m.z);
  }
  placeMissionMarker();

  HOMES.forEach((h) => {
    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.7 }));
    marker.position.set(h.x, 2.2, h.z); scene.add(marker); homeMarkers.push({ home: h, mesh: marker });
  });

  const interiorGroup = new THREE.Group();
  interiorGroup.position.set(320, 0, 0); scene.add(interiorGroup);
  const intFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
  intFloor.rotation.x = -Math.PI / 2; interiorGroup.add(intFloor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.9 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, -1); interiorGroup.add(rug);
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 0.25), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  exitDoor.position.set(0, 1.7, 7.75); interiorGroup.add(exitDoor);
  const intLight = new THREE.PointLight(0xfef08a, 1.4, 24);
  intLight.position.set(0, 4.2, 0); interiorGroup.add(intLight);

  return { buildings, propColliders, trafficLights, buoys, waterTex, rainPoints, rainGeo, rainCount, clouds, pickups, medkits, missionRing, homeMarkers, placeMissionMarker, rug };
}
