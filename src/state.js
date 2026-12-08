export const state = {
  cash: 500, health: 100, armor: 50, weaponIdx: 0, weaponsOwned: [0],
  joyX: 0, joyY: 0, camYaw: 0, camPitch: 0.32, nitro: 100, wanted: 0, wantedTimer: 0,
  muted: false, radioOn: false, radioStation: 0, radioStep: 0,
  raceActive: false, raceStep: 0, raceTimer: 0, paused: false, inTitle: true,
  ultraGfx: false, skyMode: 0, gameMode: 'survival', stamina: 100,
  shadesOn: false, expressionTimer: 0, expressionType: 'neutral',
  inInterior: null, savedOutdoorPos: { x: -28, z: 32 },
  mpCode: '', mpChannel: null,
  playerName: 'Guest_' + Math.floor(100 + Math.random() * 900),
  mpClientId: 'P_' + Math.floor(1000 + Math.random() * 9000),
  inCar: null, homesOwned: ['starter'], activeHome: 'starter',
  missionIndex: 0, missionsCompleted: 0, heistStage: 0,
  avatarStyle: 0, activeChar: 0,
  charPositions: [{ x: -28, z: 32 }, { x: 86, z: 2 }],
  keys: {}, audioCtx: null, audioStarted: false,
  velY: 0, onGround: true, stuntCooldown: 0, shopCooldown: 0, pulseCooldown: 0
};

export const WEAPONS = [
  { name: 'Pistol', color: 0x22d3ee, cooldown: 0.28, speed: 42, cost: 0 },
  { name: 'Vice SMG', color: 0xfacc15, cooldown: 0.11, speed: 52, cost: 350 },
  { name: 'EMP Launcher', color: 0xf43f5e, cooldown: 0.65, speed: 36, cost: 600, isEMP: true }
];

export const AVATAR_STYLES = [
  { name: 'Vice Protagonist', jacket: 0xfef3c7, shirt: 0xffffff, pants: 0x1e293b, hair: 0x292524, shades: 0x09090b },
  { name: 'Ocean Drive Coral', jacket: 0xfb7185, shirt: 0xfef08a, pants: 0x0f172a, hair: 0x451a03, shades: 0x18181b },
  { name: 'Midnight CEO', jacket: 0x111827, shirt: 0x38bdf8, pants: 0x1f2937, hair: 0x09090b, shades: 0xfacc15 }
];

export const HOMES = [
  { id: 'starter', name: 'Ocean View Motel', price: 0, x: -34, z: 34, desc: 'Starter safehouse. Visit to clear wanted stars.' },
  { id: 'loft', name: 'Neon Midtown Loft', price: 750, x: 34, z: -34, desc: 'Unlocks faster Turbo Coupe with cyan underglow.' },
  { id: 'penthouse', name: 'Starfish Penthouse', price: 1800, x: 0, z: -68, desc: 'Top-tier penthouse with Apex Supercar spawn.' }
];

export const MISSIONS = [
  { title: 'Ocean Drive Drop', desc: 'Reach the cyan marker near Vice Beach ($300)', x: 72, z: 0, reward: 300 },
  { title: 'Vice Bank Heist (1/2)', desc: 'Grab the Vault Key at Midtown Bank ($0)', x: 0, z: -36, reward: 0, isHeistStart: true },
  { title: 'Vice Bank Heist (2/2)', desc: 'Escape the Police to Harbor Safehouse! ($1,500)', x: -34, z: 34, reward: 1500 },
  { title: 'Getaway Pickup', desc: 'Drive to the Docks checkpoint ($450)', x: -36, z: -36, reward: 450 },
  { title: 'South Beach Sprint', desc: 'High-speed run to South Beach ($800)', x: 72, z: 72, reward: 800 }
];

export const RADIO_STATIONS = [
  { name: 'Off', bass: [], lead: [] },
  { name: 'Vice FM', bass: [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8], lead: [440, 523.25, 659.25, 587.33, 440, 659.25, 783.99, 659.25] },
  { name: 'Nightwave', bass: [98, 98, 116.5, 130.8, 98, 98, 146.8, 130.8], lead: [392, 466.16, 587.33, 523.25, 392, 587.33, 698.46, 587.33] },
  { name: 'Bassline', bass: [82.4, 82.4, 98, 110, 82.4, 82.4, 123.5, 110], lead: [329.6, 392, 493.9, 440, 329.6, 493.9, 587.3, 493.9] }
];

export function initAudio() {
  if (state.audioStarted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    state.audioCtx = new AudioCtx();
    state.audioStarted = true;
  } catch (e) {}
}

export function playTone(freq, duration, type, volume) {
  if (state.muted || !state.audioCtx) return;
  try {
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(volume || 0.08, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + duration);
    osc.connect(gain); gain.connect(state.audioCtx.destination);
    osc.start(); osc.stop(state.audioCtx.currentTime + duration);
  } catch (e) {}
}

export function playHorn() { initAudio(); playTone(340, 0.18, 'sawtooth', 0.09); setTimeout(() => playTone(420, 0.22, 'sawtooth', 0.08), 60); }
export function playCash() { playTone(587, 0.1, 'triangle', 0.1); setTimeout(() => playTone(880, 0.2, 'triangle', 0.12), 90); saveProfile(); }
export function playSirenTick() { if (state.wanted > 0 && !state.muted && state.audioCtx) { const t = Math.floor(Date.now() / 350) % 2; playTone(t ? 780 : 590, 0.16, 'sine', 0.03); } }
export function playRadioBeat() {
  if (!state.radioOn || state.muted || !state.audioCtx) return;
  const st = RADIO_STATIONS[state.radioStation];
  if (!st || !st.bass.length) return;
  const idx = state.radioStep % st.bass.length;
  playTone(st.bass[idx], 0.18, 'sawtooth', 0.025);
  if (state.radioStep % 2 === 0) playTone(st.lead[idx], 0.14, 'triangle', 0.022);
  state.radioStep += 1;
}

export function saveProfile() {
  try {
    localStorage.setItem('empire_city_save', JSON.stringify({
      playerName: state.playerName, cash: state.cash, homesOwned: state.homesOwned,
      weaponsOwned: state.weaponsOwned, avatarStyle: state.avatarStyle
    }));
  } catch (e) {}
}
