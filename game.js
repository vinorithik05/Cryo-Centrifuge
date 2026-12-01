/* =========================================================================
   CRYO CENTRIFUGE — Complete 5-Level 2D Cryogenic Separation Adventure
   HTML5 Canvas + Vanilla JavaScript + Web Audio API
   ========================================================================= */

'use strict';

// =========================================================================
// 1. CONSTANTS, ORE CATALOG & GAME STATES
// =========================================================================

const GAME_STATES = {
  MAIN_MENU: 'MAIN_MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  HOW_TO_PLAY: 'HOW_TO_PLAY',
  SETTINGS: 'SETTINGS',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY',
  EXIT: 'EXIT'
};

const STORAGE_KEY = 'cryo_centrifuge_save_v1';

const WORLD = {
  DRUM_RADIUS: 50,
  CHAMBER_OUTER_RADIUS: 256,
  COLLECTOR_INNER_RADIUS: 250,
  COLLECTOR_OUTER_RADIUS: 278,
  TOTAL_BOUND_RADIUS: 296
};

const ORE_TYPES = {
  blue: {
    id: 'blue',
    name: 'Cryo-Cobalt',
    short: 'BLUE',
    color: '#38bdf8',
    coreColor: '#bae6fd',
    glow: 'rgba(56, 189, 248, 0.85)',
    density: 0.9,
    radius: 12.5
  },
  orange: {
    id: 'orange',
    name: 'Pyro-Ferrite',
    short: 'ORANGE',
    color: '#fb923c',
    coreColor: '#fed7aa',
    glow: 'rgba(251, 146, 60, 0.85)',
    density: 1.25,
    radius: 13.5
  },
  purple: {
    id: 'purple',
    name: 'Aether-Quartz',
    short: 'PURPLE',
    color: '#c084fc',
    coreColor: '#f3e8ff',
    glow: 'rgba(192, 132, 252, 0.85)',
    density: 1.08,
    radius: 13
  },
  emerald: {
    id: 'emerald',
    name: 'Cryo-Beryl',
    short: 'EMERALD',
    color: '#34d399',
    coreColor: '#d1fae5',
    glow: 'rgba(52, 211, 153, 0.85)',
    density: 1.15,
    radius: 12.5
  }
};

// =========================================================================
// 2. FIVE DISTINCT LEVEL CONFIGURATIONS
// =========================================================================

const LEVELS = [
  {
    id: 1,
    name: 'Frost Ignition',
    difficulty: 'EASY',
    diffClass: 'easy',
    environment: 'Controlled Cryogenic Tutorial Vault',
    description: 'Learn centrifuge spin control and indirect angled-bumper rebounds across dual collectors.',
    tutorial: 'Hold ← / → to rotate the inner centrifuge and angled bumpers. Ores MUST bounce off a glowing bumper wall before entering their matching outer ring. Press SPACE to trigger the Frost Valve.',
    targetOres: 6,
    timeLimit: 120,
    maxAllowedDamage: 5,
    maxActiveOres: 3,
    spawnInterval: 2.35,
    launchSpeed: 98,
    baseOutward: 26,
    maxOreSpeed: 235,
    rotationSensitivity: 1.0,
    maxOmega: 2.75,
    valveDuration: 3.4,
    valveCooldown: 6.0,
    oreTypes: ['blue', 'orange'],
    hasInstability: false,
    instabilityRate: 0,
    launchPoints: [
      { angle: 0.25 },
      { angle: Math.PI + 0.25 }
    ],
    collectors: [
      { oreType: 'blue', startAngle: -0.68, endAngle: 0.68 },
      { oreType: 'orange', startAngle: Math.PI - 0.68, endAngle: Math.PI + 0.68 }
    ],
    bumpers: [
      // Two large angled deflector walls mounted in rotating frame
      { r: 152, localAngle: 0.45, length: 108, tilt: 0.62, kind: 'bumper' },
      { r: 152, localAngle: Math.PI + 0.45, length: 108, tilt: 0.62, kind: 'bumper' }
    ],
    laneWalls: [],
    fractures: [
      {
        id: 'F1',
        baseAngle: Math.PI * 0.52,
        rMin: 112,
        rMax: 215,
        arcWidth: 0.46,
        orbitSpeed: 0,
        dormantDur: 5.5,
        warningDur: 2.4,
        activeDur: 3.0,
        phaseOffset: 1.0
      }
    ]
  },
  {
    id: 2,
    name: 'Dual Chamber',
    difficulty: 'EASY - MEDIUM',
    diffClass: 'medium',
    environment: 'Dual-Chamber Cryogenic Storage Vault',
    description: 'Split-lane central dividers, three ore densities, and three outer collector rings.',
    tutorial: 'Split-lane dividers separate inner & outer channels. Use the transfer gates and bank shots off the 3 angled bumpers into Blue, Orange, or Purple rings.',
    targetOres: 10,
    timeLimit: 110,
    maxAllowedDamage: 5,
    maxActiveOres: 4,
    spawnInterval: 2.05,
    launchSpeed: 108,
    baseOutward: 28,
    maxOreSpeed: 255,
    rotationSensitivity: 1.08,
    maxOmega: 3.0,
    valveDuration: 3.2,
    valveCooldown: 6.5,
    oreTypes: ['blue', 'orange', 'purple'],
    hasInstability: false,
    instabilityRate: 0,
    launchPoints: [
      { angle: 0.0 },
      { angle: Math.PI }
    ],
    collectors: [
      { oreType: 'blue', startAngle: -0.52, endAngle: 0.52 },
      { oreType: 'orange', startAngle: (2 * Math.PI) / 3 - 0.52, endAngle: (2 * Math.PI) / 3 + 0.52 },
      { oreType: 'purple', startAngle: (4 * Math.PI) / 3 - 0.52, endAngle: (4 * Math.PI) / 3 + 0.52 }
    ],
    bumpers: [
      { r: 158, localAngle: 0.25, length: 94, tilt: 0.68, kind: 'bumper' },
      { r: 158, localAngle: (2 * Math.PI) / 3 + 0.25, length: 94, tilt: 0.68, kind: 'bumper' },
      { r: 158, localAngle: (4 * Math.PI) / 3 + 0.25, length: 94, tilt: 0.68, kind: 'bumper' }
    ],
    // Dual chamber ring arc dividers creating two connected centrifuge lanes
    laneWalls: [
      { r: 108, localAngle: Math.PI * 0.5, length: 76, tilt: Math.PI * 0.5, kind: 'lane' },
      { r: 108, localAngle: Math.PI * 1.5, length: 76, tilt: Math.PI * 0.5, kind: 'lane' }
    ],
    fractures: [
      {
        id: 'F1',
        baseAngle: Math.PI * 0.33,
        rMin: 120,
        rMax: 225,
        arcWidth: 0.42,
        orbitSpeed: 0,
        dormantDur: 4.5,
        warningDur: 2.1,
        activeDur: 3.2,
        phaseOffset: 0.5
      },
      {
        id: 'F2',
        baseAngle: Math.PI * 1.33,
        rMin: 120,
        rMax: 225,
        arcWidth: 0.42,
        orbitSpeed: 0,
        dormantDur: 4.5,
        warningDur: 2.1,
        activeDur: 3.2,
        phaseOffset: 4.2
      }
    ]
  },
  {
    id: 3,
    name: 'Frozen Labyrinth',
    difficulty: 'MEDIUM',
    diffClass: 'medium',
    environment: 'Complex Frozen Industrial Maze',
    description: 'Narrow interior corridor baffles, four angled bumpers, and orbiting frost barriers.',
    tutorial: 'Navigate the frozen baffle lanes! Watch for the orbiting frost barrier—use the Frost Valve to freeze hazard progression while threading narrow rebounds.',
    targetOres: 14,
    timeLimit: 100,
    maxAllowedDamage: 5,
    maxActiveOres: 4,
    spawnInterval: 1.85,
    launchSpeed: 115,
    baseOutward: 30,
    maxOreSpeed: 270,
    rotationSensitivity: 1.15,
    maxOmega: 3.15,
    valveDuration: 3.1,
    valveCooldown: 6.8,
    oreTypes: ['blue', 'orange', 'purple'],
    hasInstability: false,
    instabilityRate: 0,
    launchPoints: [
      { angle: 0.4 },
      { angle: Math.PI * 0.66 + 0.4 },
      { angle: Math.PI * 1.33 + 0.4 }
    ],
    collectors: [
      { oreType: 'blue', startAngle: -0.46, endAngle: 0.46 },
      { oreType: 'orange', startAngle: (2 * Math.PI) / 3 - 0.46, endAngle: (2 * Math.PI) / 3 + 0.46 },
      { oreType: 'purple', startAngle: (4 * Math.PI) / 3 - 0.46, endAngle: (4 * Math.PI) / 3 + 0.46 }
    ],
    bumpers: [
      { r: 168, localAngle: 0.15, length: 84, tilt: 0.64, kind: 'bumper' },
      { r: 168, localAngle: Math.PI * 0.5 + 0.15, length: 84, tilt: -0.64, kind: 'bumper' },
      { r: 168, localAngle: Math.PI + 0.15, length: 84, tilt: 0.64, kind: 'bumper' },
      { r: 168, localAngle: Math.PI * 1.5 + 0.15, length: 84, tilt: -0.64, kind: 'bumper' }
    ],
    laneWalls: [
      { r: 112, localAngle: 0.78, length: 64, tilt: 0.12, kind: 'lane' },
      { r: 112, localAngle: Math.PI * 0.5 + 0.78, length: 64, tilt: 0.12, kind: 'lane' },
      { r: 112, localAngle: Math.PI + 0.78, length: 64, tilt: 0.12, kind: 'lane' },
      { r: 112, localAngle: Math.PI * 1.5 + 0.78, length: 64, tilt: 0.12, kind: 'lane' }
    ],
    fractures: [
      {
        id: 'F1',
        baseAngle: 0.9,
        rMin: 128,
        rMax: 222,
        arcWidth: 0.38,
        orbitSpeed: 0.34,
        dormantDur: 3.6,
        warningDur: 1.8,
        activeDur: 3.4,
        phaseOffset: 0.2
      },
      {
        id: 'F2',
        baseAngle: Math.PI + 0.9,
        rMin: 100,
        rMax: 195,
        arcWidth: 0.38,
        orbitSpeed: -0.28,
        dormantDur: 3.8,
        warningDur: 1.8,
        activeDur: 3.2,
        phaseOffset: 3.1
      }
    ]
  },
  {
    id: 4,
    name: 'Pressure Collapse',
    difficulty: 'HARD',
    diffClass: 'hard',
    environment: 'Damaged Cryogenic Pressure Vault',
    description: 'Four ore types, pivoting rotating bumpers, faster ores, and rapid pressure fractures.',
    tutorial: 'High-pressure vault! Emerald Cryo-Beryl enters rotation. Bumpers pivot independently—time your spin and Frost Valve bursts to tame fast rebounds.',
    targetOres: 18,
    timeLimit: 90,
    maxAllowedDamage: 6,
    maxActiveOres: 5,
    spawnInterval: 1.6,
    launchSpeed: 124,
    baseOutward: 33,
    maxOreSpeed: 295,
    rotationSensitivity: 1.28,
    maxOmega: 3.45,
    valveDuration: 3.0,
    valveCooldown: 6.5,
    oreTypes: ['blue', 'orange', 'purple', 'emerald'],
    hasInstability: false,
    instabilityRate: 0,
    launchPoints: [
      { angle: 0.2 },
      { angle: Math.PI * 0.5 + 0.2 },
      { angle: Math.PI + 0.2 },
      { angle: Math.PI * 1.5 + 0.2 }
    ],
    collectors: [
      { oreType: 'blue', startAngle: -0.36, endAngle: 0.36 },
      { oreType: 'orange', startAngle: Math.PI * 0.5 - 0.36, endAngle: Math.PI * 0.5 + 0.36 },
      { oreType: 'purple', startAngle: Math.PI - 0.36, endAngle: Math.PI + 0.36 },
      { oreType: 'emerald', startAngle: Math.PI * 1.5 - 0.36, endAngle: Math.PI * 1.5 + 0.36 }
    ],
    bumpers: [
      { r: 162, localAngle: 0.35, length: 82, tilt: 0.58, oscillateAmp: 0.42, oscillateSpeed: 1.35, kind: 'bumper' },
      { r: 162, localAngle: Math.PI * 0.5 + 0.35, length: 82, tilt: -0.58, oscillateAmp: 0.42, oscillateSpeed: -1.35, kind: 'bumper' },
      { r: 162, localAngle: Math.PI + 0.35, length: 82, tilt: 0.58, oscillateAmp: 0.42, oscillateSpeed: 1.35, kind: 'bumper' },
      { r: 162, localAngle: Math.PI * 1.5 + 0.35, length: 82, tilt: -0.58, oscillateAmp: 0.42, oscillateSpeed: -1.35, kind: 'bumper' }
    ],
    laneWalls: [
      { r: 104, localAngle: 0.0, length: 54, tilt: Math.PI * 0.5, kind: 'lane' },
      { r: 104, localAngle: Math.PI, length: 54, tilt: Math.PI * 0.5, kind: 'lane' }
    ],
    fractures: [
      {
        id: 'F1',
        baseAngle: 0.75,
        rMin: 122,
        rMax: 228,
        arcWidth: 0.36,
        orbitSpeed: 0.42,
        dormantDur: 3.1,
        warningDur: 1.6,
        activeDur: 3.3,
        phaseOffset: 0.0
      },
      {
        id: 'F2',
        baseAngle: 2.85,
        rMin: 112,
        rMax: 210,
        arcWidth: 0.36,
        orbitSpeed: -0.38,
        dormantDur: 3.2,
        warningDur: 1.6,
        activeDur: 3.3,
        phaseOffset: 2.2
      },
      {
        id: 'F3',
        baseAngle: 4.9,
        rMin: 130,
        rMax: 230,
        arcWidth: 0.34,
        orbitSpeed: 0.25,
        dormantDur: 3.4,
        warningDur: 1.6,
        activeDur: 3.0,
        phaseOffset: 4.5
      }
    ]
  },
  {
    id: 5,
    name: 'Cryo Core',
    difficulty: 'FINAL CHALLENGE',
    diffClass: 'final',
    environment: 'Underground Cryogenic Reactor Vault',
    description: 'All mechanics combined with live Reactor Instability. Stabilize the Cryo Core!',
    tutorial: 'FINAL CORE: Reactor stability drains continuously and drops on fracture hits! Correct collections (+6%) and Frost Valve pulses (+20%) restore stability. Collect 24 ores before time or stability runs out!',
    targetOres: 24,
    timeLimit: 100,
    maxAllowedDamage: 6,
    maxActiveOres: 5,
    spawnInterval: 1.45,
    launchSpeed: 128,
    baseOutward: 35,
    maxOreSpeed: 310,
    rotationSensitivity: 1.32,
    maxOmega: 3.65,
    valveDuration: 3.2,
    valveCooldown: 6.0,
    oreTypes: ['blue', 'orange', 'purple', 'emerald'],
    hasInstability: true,
    instabilityRate: 2.45, // stability % drained per second when valve inactive
    launchPoints: [
      { angle: 0.0 },
      { angle: Math.PI * 0.5 },
      { angle: Math.PI },
      { angle: Math.PI * 1.5 }
    ],
    collectors: [
      { oreType: 'blue', startAngle: -0.34, endAngle: 0.34 },
      { oreType: 'orange', startAngle: Math.PI * 0.5 - 0.34, endAngle: Math.PI * 0.5 + 0.34 },
      { oreType: 'purple', startAngle: Math.PI - 0.34, endAngle: Math.PI + 0.34 },
      { oreType: 'emerald', startAngle: Math.PI * 1.5 - 0.34, endAngle: Math.PI * 1.5 + 0.34 }
    ],
    bumpers: [
      { r: 170, localAngle: 0.32, length: 78, tilt: 0.62, oscillateAmp: 0.35, oscillateSpeed: 1.45, kind: 'bumper' },
      { r: 170, localAngle: Math.PI * 0.5 + 0.32, length: 78, tilt: -0.62, oscillateAmp: 0.35, oscillateSpeed: -1.45, kind: 'bumper' },
      { r: 170, localAngle: Math.PI + 0.32, length: 78, tilt: 0.62, oscillateAmp: 0.35, oscillateSpeed: 1.45, kind: 'bumper' },
      { r: 170, localAngle: Math.PI * 1.5 + 0.32, length: 78, tilt: -0.62, oscillateAmp: 0.35, oscillateSpeed: -1.45, kind: 'bumper' },
      { r: 118, localAngle: Math.PI * 0.25, length: 58, tilt: 0.78, oscillateAmp: 0.5, oscillateSpeed: 1.9, kind: 'bumper' }
    ],
    laneWalls: [
      { r: 102, localAngle: Math.PI * 0.75, length: 52, tilt: 0.15, kind: 'lane' },
      { r: 102, localAngle: Math.PI * 1.75, length: 52, tilt: 0.15, kind: 'lane' }
    ],
    fractures: [
      {
        id: 'F1',
        baseAngle: 0.65,
        rMin: 124,
        rMax: 228,
        arcWidth: 0.35,
        orbitSpeed: 0.48,
        dormantDur: 2.9,
        warningDur: 1.5,
        activeDur: 3.4,
        phaseOffset: 0.0
      },
      {
        id: 'F2',
        baseAngle: 2.25,
        rMin: 110,
        rMax: 205,
        arcWidth: 0.35,
        orbitSpeed: -0.44,
        dormantDur: 3.0,
        warningDur: 1.5,
        activeDur: 3.3,
        phaseOffset: 1.8
      },
      {
        id: 'F3',
        baseAngle: 3.85,
        rMin: 128,
        rMax: 230,
        arcWidth: 0.35,
        orbitSpeed: 0.36,
        dormantDur: 3.1,
        warningDur: 1.5,
        activeDur: 3.2,
        phaseOffset: 3.6
      },
      {
        id: 'F4',
        baseAngle: 5.2,
        rMin: 98,
        rMax: 185,
        arcWidth: 0.32,
        orbitSpeed: -0.52,
        dormantDur: 3.3,
        warningDur: 1.5,
        activeDur: 3.0,
        phaseOffset: 5.0
      }
    ]
  }
];

// =========================================================================
// 3. PROCEDURAL WEB AUDIO ENGINE
// =========================================================================

const SoundEngine = {
  ctx: null,
  enabled: true,
  volume: 0.7,
  spinOsc: null,
  spinGain: null,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.14, gain = 0.16, delay = 0 }) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gain * this.volume);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  },

  buttonClick() {
    this.playTone({ freq: 620, endFreq: 920, type: 'triangle', duration: 0.08, gain: 0.1 });
  },

  oreCollision() {
    this.playTone({ freq: 290, endFreq: 180, type: 'sine', duration: 0.07, gain: 0.08 });
  },

  bumperRebound() {
    this.playTone({ freq: 520, endFreq: 960, type: 'triangle', duration: 0.11, gain: 0.14 });
    this.playTone({ freq: 780, endFreq: 1240, type: 'sine', duration: 0.09, gain: 0.07, delay: 0.02 });
  },

  directBlocked() {
    this.playTone({ freq: 310, endFreq: 165, type: 'sawtooth', duration: 0.13, gain: 0.09 });
  },

  correctCollect(streak = 1) {
    const base = 523.25 + Math.min(streak, 6) * 40;
    this.playTone({ freq: base, endFreq: base * 1.25, type: 'triangle', duration: 0.14, gain: 0.16 });
    this.playTone({ freq: base * 1.5, endFreq: base * 2, type: 'sine', duration: 0.2, gain: 0.13, delay: 0.06 });
  },

  wrongCollect() {
    this.playTone({ freq: 210, endFreq: 110, type: 'sawtooth', duration: 0.22, gain: 0.14 });
    this.playTone({ freq: 160, endFreq: 95, type: 'square', duration: 0.18, gain: 0.08, delay: 0.07 });
  },

  fractureWarning() {
    this.playTone({ freq: 740, endFreq: 540, type: 'sine', duration: 0.14, gain: 0.09 });
  },

  fractureImpact() {
    this.playTone({ freq: 180, endFreq: 55, type: 'sawtooth', duration: 0.28, gain: 0.2 });
    this.playTone({ freq: 980, endFreq: 260, type: 'triangle', duration: 0.18, gain: 0.12 });
  },

  frostValve() {
    this.playTone({ freq: 920, endFreq: 260, type: 'sine', duration: 0.38, gain: 0.18 });
    this.playTone({ freq: 1380, endFreq: 540, type: 'triangle', duration: 0.34, gain: 0.1, delay: 0.04 });
  },

  levelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', duration: 0.24, gain: 0.16, delay: idx * 0.09 });
    });
  },

  gameOver() {
    const notes = [320, 260, 195, 130];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'sawtooth', duration: 0.22, gain: 0.13, delay: idx * 0.1 });
    });
  },

  updateRotationHum(omegaRatio, isPlaying) {
    if (!this.enabled || !isPlaying || omegaRatio < 0.04) {
      if (this.spinGain && this.ctx) {
        this.spinGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
      }
      return;
    }
    if (!this.ctx) return;
    if (!this.spinOsc) {
      this.spinOsc = this.ctx.createOscillator();
      this.spinGain = this.ctx.createGain();
      this.spinOsc.type = 'sine';
      this.spinOsc.frequency.value = 72;
      this.spinGain.gain.value = 0.0001;
      this.spinOsc.connect(this.spinGain);
      this.spinGain.connect(this.ctx.destination);
      this.spinOsc.start();
    }
    const targetFreq = 68 + omegaRatio * 88;
    const targetGain = Math.min(0.055, omegaRatio * 0.055 * this.volume);
    this.spinOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.06);
    this.spinGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.06);
  }
};

// =========================================================================
// 4. PERSISTENT PROGRESS & GLOBAL GAME STATE
// =========================================================================

const DEFAULT_PROGRESS = {
  highestUnlockedLevel: 1,
  totalBestScore: 0,
  levelBestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  levelBestAccuracy: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  completedLevels: [],
  settings: {
    sfx: true,
    volume: 70,
    shake: true,
    particles: true
  }
};

const game = {
  state: GAME_STATES.MAIN_MENU,
  currentLevelIndex: 0,
  level: null,
  progress: typeof structuredClone === 'function'
    ? structuredClone(DEFAULT_PROGRESS)
    : JSON.parse(JSON.stringify(DEFAULT_PROGRESS)),

  // Canvas & timing
  canvas: null,
  ctx: null,
  width: 1280,
  height: 720,
  viewScale: 1,
  lastTimestamp: 0,
  elapsedMenuTime: 0,

  // Input flags
  input: {
    left: false,
    right: false,
    mouseLeft: false,
    mouseRight: false
  },

  // Centrifuge physics state
  centrifuge: {
    angle: 0,
    omega: 0,
    accel: 4.8,
    friction: 3.1,
    maxOmega: 2.8,
    drumPulse: 0
  },

  // Frost Valve
  frostValve: {
    activeTimer: 0,
    cooldownTimer: 0,
    waveRadius: 0,
    waveAlpha: 0
  },

  // Gameplay entities & counters
  ores: [],
  bumpers: [],
  laneWalls: [],
  collectors: [],
  fractures: [],
  particles: [],
  floatingTexts: [],
  ambientIce: [],
  victoryFlash: 0,

  // Level stats
  levelTimeLeft: 120,
  levelElapsed: 0,
  spawnTimer: 0,
  nextLauncherIndex: 0,
  levelScore: 0,
  collectedCount: 0,
  correctCount: 0,
  wrongCount: 0,
  damagedOres: 0,
  streak: 0,
  stability: 100,
  shakeTime: 0,
  shakeIntensity: 0,
  screenFlash: { color: '#38bdf8', alpha: 0 },
  lastAudioClashTime: 0,
  nextOreId: 1
};

// =========================================================================
// 5. DOM REFERENCES
// =========================================================================

const dom = {};

function cacheDOM() {
  const ids = [
    'game-canvas', 'hud-layer',
    'hud-level-title', 'hud-score', 'hud-best-score', 'hud-timer', 'hud-timer-card',
    'hud-progress-ratio', 'hud-progress-bar', 'hud-correct-count', 'hud-failed-count',
    'hud-streak', 'hud-accuracy', 'hud-integrity-text', 'hud-integrity-bar',
    'hud-stability-text', 'hud-stability-bar', 'hud-fracture-pill', 'hud-fracture-text',
    'hud-hazard-pill', 'hud-hazard-text', 'hud-ore-legend', 'hud-brief-title',
    'hud-brief-text', 'hud-telemetry-log', 'hud-rpm-value', 'hud-rpm-bar',
    'hud-valve-fill', 'hud-valve-label',
    'btn-rotate-left', 'btn-rotate-right', 'btn-frost-valve', 'btn-pause', 'btn-restart',
    'screen-main-menu', 'screen-level-select', 'screen-how-to-play', 'screen-settings',
    'screen-pause', 'screen-level-complete', 'screen-game-over', 'screen-final-victory', 'screen-exit',
    'menu-unlocked-level', 'menu-best-score', 'menu-play-sub',
    'menu-btn-play', 'menu-btn-levels', 'menu-btn-howto', 'menu-btn-settings', 'menu-btn-exit',
    'level-cards-grid', 'levels-btn-back', 'howto-btn-back', 'settings-btn-back',
    'setting-sfx', 'setting-volume', 'setting-volume-val', 'setting-shake', 'setting-particles',
    'setting-btn-reset',
    'pause-level-info', 'pause-btn-resume', 'pause-btn-restart', 'pause-btn-menu',
    'complete-title', 'complete-score', 'complete-ores', 'complete-time', 'complete-accuracy',
    'complete-btn-next', 'complete-btn-replay', 'complete-btn-menu',
    'gameover-reason', 'gameover-score', 'gameover-ores', 'gameover-btn-retry', 'gameover-btn-menu',
    'victory-total-score', 'victory-total-ores', 'victory-levels-list',
    'victory-btn-again', 'victory-btn-menu', 'exit-btn-reenter'
  ];
  ids.forEach((id) => {
    dom[id] = document.getElementById(id);
  });
}

// =========================================================================
// 6. SAVE / LOAD & STATE TRANSITIONS
// =========================================================================

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      game.progress = {
        ...JSON.parse(JSON.stringify(DEFAULT_PROGRESS)),
        ...parsed,
        levelBestScores: { ...DEFAULT_PROGRESS.levelBestScores, ...(parsed.levelBestScores || {}) },
        levelBestAccuracy: { ...DEFAULT_PROGRESS.levelBestAccuracy, ...(parsed.levelBestAccuracy || {}) },
        settings: { ...DEFAULT_PROGRESS.settings, ...(parsed.settings || {}) }
      };
    }
  } catch (err) {
    console.warn('Could not read localStorage progress:', err);
  }
  applySettingsToEngine();
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game.progress));
  } catch (err) {
    console.warn('Could not save localStorage progress:', err);
  }
}

function applySettingsToEngine() {
  const s = game.progress.settings;
  SoundEngine.enabled = Boolean(s.sfx);
  SoundEngine.volume = Math.max(0, Math.min(1, (s.volume ?? 70) / 100));

  if (dom['setting-sfx']) dom['setting-sfx'].checked = Boolean(s.sfx);
  if (dom['setting-volume']) dom['setting-volume'].value = String(s.volume ?? 70);
  if (dom['setting-volume-val']) dom['setting-volume-val'].textContent = `${s.volume ?? 70}%`;
  if (dom['setting-shake']) dom['setting-shake'].checked = Boolean(s.shake);
  if (dom['setting-particles']) dom['setting-particles'].checked = Boolean(s.particles);
}

function setState(newState) {
  game.state = newState;

  const screens = [
    'screen-main-menu',
    'screen-level-select',
    'screen-how-to-play',
    'screen-settings',
    'screen-pause',
    'screen-level-complete',
    'screen-game-over',
    'screen-final-victory',
    'screen-exit'
  ];

  screens.forEach((id) => dom[id].classList.add('hidden'));

  const showHud = [
    GAME_STATES.PLAYING,
    GAME_STATES.PAUSED,
    GAME_STATES.LEVEL_COMPLETE,
    GAME_STATES.GAME_OVER,
    GAME_STATES.FINAL_VICTORY
  ].includes(newState);

  dom['hud-layer'].classList.toggle('hidden', !showHud);

  if (newState !== GAME_STATES.PLAYING) {
    game.input.left = false;
    game.input.right = false;
    game.input.mouseLeft = false;
    game.input.mouseRight = false;
    SoundEngine.updateRotationHum(0, false);
  }

  switch (newState) {
    case GAME_STATES.MAIN_MENU:
      refreshMainMenuUI();
      dom['screen-main-menu'].classList.remove('hidden');
      break;
    case GAME_STATES.LEVEL_SELECT:
      renderLevelSelectCards();
      dom['screen-level-select'].classList.remove('hidden');
      break;
    case GAME_STATES.HOW_TO_PLAY:
      dom['screen-how-to-play'].classList.remove('hidden');
      break;
    case GAME_STATES.SETTINGS:
      applySettingsToEngine();
      dom['screen-settings'].classList.remove('hidden');
      break;
    case GAME_STATES.PAUSED:
      dom['pause-level-info'].textContent = `Level ${game.level.id} · ${game.level.name}`;
      dom['screen-pause'].classList.remove('hidden');
      break;
    case GAME_STATES.LEVEL_COMPLETE:
      dom['screen-level-complete'].classList.remove('hidden');
      break;
    case GAME_STATES.GAME_OVER:
      dom['screen-game-over'].classList.remove('hidden');
      break;
    case GAME_STATES.FINAL_VICTORY:
      dom['screen-final-victory'].classList.remove('hidden');
      break;
    case GAME_STATES.EXIT:
      dom['screen-exit'].classList.remove('hidden');
      break;
    case GAME_STATES.PLAYING:
      break;
  }
}

function refreshMainMenuUI() {
  const highest = Math.min(LEVELS.length, Math.max(1, game.progress.highestUnlockedLevel));
  const lvl = LEVELS[highest - 1];
  dom['menu-unlocked-level'].textContent = `LEVEL ${lvl.id} — ${lvl.name.toUpperCase()}`;
  dom['menu-best-score'].textContent = String(game.progress.totalBestScore);
  dom['menu-play-sub'].textContent = `Launch Level ${lvl.id}: ${lvl.name}`;
}

function renderLevelSelectCards() {
  const grid = dom['level-cards-grid'];
  grid.innerHTML = '';

  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= game.progress.highestUnlockedLevel;
    const completed = game.progress.completedLevels.includes(lvl.id);
    const bestScore = game.progress.levelBestScores[lvl.id] || 0;
    const bestAcc = game.progress.levelBestAccuracy[lvl.id] || 0;

    const card = document.createElement('div');
    card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;

    card.innerHTML = `
      <div class="level-card-top">
        <span class="level-num">SECTOR 0${lvl.id} ${completed ? '✓' : unlocked ? '' : '🔒'}</span>
        <span class="diff-badge ${lvl.diffClass}">${lvl.difficulty}</span>
      </div>
      <h3>${lvl.name}</h3>
      <p>${lvl.description}</p>
      <div class="level-meta">
        <span>TARGET: ${lvl.targetOres} ORES</span>
        <span>TIME: ${lvl.timeLimit}s</span>
      </div>
      <div class="level-meta">
        <span>BEST: ${bestScore}</span>
        <span>ACC: ${bestAcc}%</span>
      </div>
      <button type="button" class="level-launch-btn" ${unlocked ? '' : 'disabled'}>
        ${unlocked ? (completed ? 'REPLAY SECTOR' : 'LAUNCH SECTOR') : 'LOCKED'}
      </button>
    `;

    const btn = card.querySelector('.level-launch-btn');
    if (unlocked) {
      btn.addEventListener('click', () => {
        SoundEngine.buttonClick();
        loadLevel(idx);
      });
    }
    grid.appendChild(card);
  });
}

// =========================================================================
// 7. VECTOR MATH & GEOMETRY HELPERS
// =========================================================================

function normalizeAngle(a) {
  const twoPi = Math.PI * 2;
  let r = a % twoPi;
  if (r < 0) r += twoPi;
  return r;
}

function shortestAngleDiff(a, b) {
  let d = normalizeAngle(a - b);
  if (d > Math.PI) d -= Math.PI * 2;
  return d;
}

function isAngleInArc(angle, start, end) {
  const a = normalizeAngle(angle);
  const s = normalizeAngle(start);
  const e = normalizeAngle(end);
  if (s <= e) {
    return a >= s && a <= e;
  }
  return a >= s || a <= e;
}

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return { x: ax, y: ay, t: 0 };
  let t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return { x: ax + abx * t, y: ay + aby * t, t };
}

function getWorldSegmentEndpoints(seg, drumAngle, elapsed) {
  const osc = seg.oscillateAmp
    ? Math.sin(elapsed * (seg.oscillateSpeed || 1)) * seg.oscillateAmp
    : 0;
  const centerAngle = seg.localAngle + drumAngle;
  const cx = Math.cos(centerAngle) * seg.r;
  const cy = Math.sin(centerAngle) * seg.r;

  // Tangent direction along the ring + tilt + optional oscillation
  const tangentAngle = centerAngle + Math.PI * 0.5 + seg.tilt + osc;
  const halfLen = seg.length * 0.5;
  const dx = Math.cos(tangentAngle) * halfLen;
  const dy = Math.sin(tangentAngle) * halfLen;

  return {
    ax: cx - dx,
    ay: cy - dy,
    bx: cx + dx,
    by: cy + dy,
    cx,
    cy
  };
}

// =========================================================================
// 8. LEVEL LOADING, RESET & TELEMETRY
// =========================================================================

function loadLevel(levelIndex) {
  const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
  game.currentLevelIndex = safeIndex;
  const cfg = LEVELS[safeIndex];
  game.level = cfg;

  // Reset centrifuge state
  game.centrifuge.angle = 0;
  game.centrifuge.omega = 0;
  game.centrifuge.accel = 4.6 * cfg.rotationSensitivity;
  game.centrifuge.friction = 3.2;
  game.centrifuge.maxOmega = cfg.maxOmega;
  game.centrifuge.drumPulse = 0;

  // Reset frost valve
  game.frostValve.activeTimer = 0;
  game.frostValve.cooldownTimer = 0;
  game.frostValve.waveRadius = 0;
  game.frostValve.waveAlpha = 0;

  // Build runtime level objects from configuration
  game.ores = [];
  game.particles = [];
  game.floatingTexts = [];
  game.victoryFlash = 0;

  game.bumpers = cfg.bumpers.map((b, i) => ({
    ...b,
    id: i,
    hitFlash: 0
  }));

  game.laneWalls = cfg.laneWalls.map((w, i) => ({
    ...w,
    id: i,
    hitFlash: 0
  }));

  game.collectors = cfg.collectors.map((c) => ({
    ...c,
    glow: 0,
    errorGlow: 0
  }));

  game.fractures = cfg.fractures.map((f) => ({
    ...f,
    currentAngle: f.baseAngle,
    cycleTimer: f.phaseOffset || 0,
    state: 'DORMANT',
    warnedThisCycle: false
  }));

  // Reset stats
  game.levelTimeLeft = cfg.timeLimit;
  game.levelElapsed = 0;
  game.spawnTimer = 0.65; // Quick initial spawn
  game.nextLauncherIndex = 0;
  game.levelScore = 0;
  game.collectedCount = 0;
  game.correctCount = 0;
  game.wrongCount = 0;
  game.damagedOres = 0;
  game.streak = 0;
  game.stability = 100;
  game.shakeTime = 0;
  game.shakeIntensity = 0;
  game.screenFlash = { color: '#38bdf8', alpha: 0 };

  // Populate HUD static info
  dom['hud-level-title'].textContent = `LVL ${cfg.id} · ${cfg.name.toUpperCase()}`;
  dom['hud-brief-title'].textContent = `LVL ${cfg.id} BRIEF · ${cfg.difficulty}`;
  dom['hud-brief-text'].textContent = cfg.tutorial;
  dom['hud-telemetry-log'].innerHTML = '';

  renderOreLegend(cfg);
  addTelemetryLog(`Vault ${cfg.id}: ${cfg.name} initialized.`, 'good');
  addTelemetryLog(`Target: ${cfg.targetOres} indirect rebounds.`, 'info');

  setState(GAME_STATES.PLAYING);
  updateHUD();
}

function restartLevel() {
  SoundEngine.buttonClick();
  loadLevel(game.currentLevelIndex);
}

function renderOreLegend(cfg) {
  const box = dom['hud-ore-legend'];
  box.innerHTML = '';
  cfg.oreTypes.forEach((typeKey) => {
    const oreInfo = ORE_TYPES[typeKey];
    const row = document.createElement('div');
    row.className = 'ore-chip';
    row.innerHTML = `
      <div class="ore-chip-left">
        <span class="ore-swatch" style="background:${oreInfo.color}; box-shadow: 0 0 8px ${oreInfo.color}"></span>
        <span>${oreInfo.name}</span>
      </div>
      <span class="mono" style="color:${oreInfo.color}; font-size:0.7rem;">${oreInfo.short} RING</span>
    `;
    box.appendChild(row);
  });
}

function addTelemetryLog(message, kind = 'info') {
  const list = dom['hud-telemetry-log'];
  if (!list) return;
  const li = document.createElement('li');
  if (kind === 'warn') li.className = 'warn';
  else if (kind === 'err') li.className = 'err';
  else if (kind === 'good') li.className = 'good';
  li.textContent = message;
  list.prepend(li);
  while (list.children.length > 6) {
    list.removeChild(list.lastChild);
  }
}

function addFloatingText(x, y, text, color = '#7ef9ff') {
  game.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 1.25,
    maxLife: 1.25,
    vy: -26
  });
}

function triggerShake(intensity, duration = 0.22) {
  if (!game.progress.settings.shake) return;
  game.shakeIntensity = Math.max(game.shakeIntensity, intensity);
  game.shakeTime = Math.max(game.shakeTime, duration);
}

function spawnParticles(x, y, color, count = 14, speed = 130, size = 3.2) {
  const mult = game.progress.settings.particles ? 1 : 0.45;
  const total = Math.max(3, Math.round(count * mult));
  for (let i = 0; i < total; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = speed * (0.35 + Math.random() * 0.85);
    game.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.9,
      color,
      size: size * (0.6 + Math.random() * 0.7)
    });
  }
}

// =========================================================================
// 9. CORE GAMEPLAY SIMULATION FUNCTIONS
// =========================================================================

function updateCentrifuge(dt) {
  const c = game.centrifuge;
  const leftPressed = game.input.left || game.input.mouseLeft;
  const rightPressed = game.input.right || game.input.mouseRight;

  let dir = 0;
  if (leftPressed && !rightPressed) dir = -1;
  else if (rightPressed && !leftPressed) dir = 1;

  if (dir !== 0) {
    c.omega += dir * c.accel * dt;
  } else {
    c.omega *= Math.exp(-c.friction * dt);
    if (Math.abs(c.omega) < 0.01) c.omega = 0;
  }

  c.omega = Math.max(-c.maxOmega, Math.min(c.maxOmega, c.omega));
  c.angle = normalizeAngle(c.angle + c.omega * dt);
  c.drumPulse += dt * (1.8 + Math.abs(c.omega) * 1.4);

  // Update visual press states for bottom control buttons
  dom['btn-rotate-left'].classList.toggle('pressed', leftPressed);
  dom['btn-rotate-right'].classList.toggle('pressed', rightPressed);

  SoundEngine.updateRotationHum(Math.abs(c.omega) / c.maxOmega, true);
}

function activateFrostValve() {
  if (game.state !== GAME_STATES.PLAYING) return;
  const fv = game.frostValve;
  if (fv.cooldownTimer > 0 || fv.activeTimer > 0) return;

  const cfg = game.level;
  fv.activeTimer = cfg.valveDuration;
  fv.cooldownTimer = cfg.valveCooldown;
  fv.waveRadius = WORLD.DRUM_RADIUS;
  fv.waveAlpha = 1.0;

  if (cfg.hasInstability) {
    game.stability = Math.min(100, game.stability + 20);
    addTelemetryLog('Frost Valve stabilized Cryo Core (+20%)!', 'good');
  } else {
    addTelemetryLog('Frost Valve engaged: Ores slowed, fractures paused.', 'good');
  }

  addFloatingText(0, -76, 'FROST VALVE ACTIVE', '#7ef9ff');
  spawnParticles(0, 0, '#7ef9ff', 28, 175, 3.6);
  SoundEngine.frostValve();
}

function spawnNextOre() {
  const cfg = game.level;
  if (game.ores.length >= cfg.maxActiveOres) return;

  const lp = cfg.launchPoints[game.nextLauncherIndex % cfg.launchPoints.length];
  game.nextLauncherIndex++;

  // Pick ore type with balanced cycling + slight randomness
  const typeIndex = (game.nextLauncherIndex + Math.floor(Math.random() * cfg.oreTypes.length)) % cfg.oreTypes.length;
  const typeKey = cfg.oreTypes[typeIndex];
  const spec = ORE_TYPES[typeKey];

  const worldAngle = lp.angle + game.centrifuge.angle;
  const spawnR = WORLD.DRUM_RADIUS + spec.radius + 8;
  const x = Math.cos(worldAngle) * spawnR;
  const y = Math.sin(worldAngle) * spawnR;

  // Launch slightly ahead of radial direction so ores naturally sweep toward bumpers
  const launchDir = worldAngle + (Math.random() - 0.5) * 0.25;
  const spd = cfg.launchSpeed / Math.sqrt(spec.density);

  game.ores.push({
    id: game.nextOreId++,
    type: typeKey,
    x,
    y,
    vx: Math.cos(launchDir) * spd - Math.sin(worldAngle) * game.centrifuge.omega * 26,
    vy: Math.sin(launchDir) * spd + Math.cos(worldAngle) * game.centrifuge.omega * 26,
    radius: spec.radius,
    density: spec.density,
    color: spec.color,
    coreColor: spec.coreColor,
    glow: spec.glow,
    hasRebounded: false,
    reboundCount: 0,
    collected: false,
    dead: false,
    age: 0,
    trail: []
  });

  spawnParticles(x, y, spec.color, 8, 70, 2.4);
}

function updateOres(dt) {
  const cfg = game.level;
  const omega = game.centrifuge.omega;
  const valveSlow = game.frostValve.activeTimer > 0;

  for (let i = 0; i < game.ores.length; i++) {
    const ore = game.ores[i];
    if (ore.dead || ore.collected) continue;

    ore.age += dt;
    const r = Math.hypot(ore.x, ore.y) || 0.001;
    const ux = ore.x / r;
    const uy = ore.y / r;
    const tx = -uy;
    const ty = ux;

    // Centrifugal force based on rotating system + density
    const centrifugalAcc = (omega * omega) * r * (0.26 + 0.14 * ore.density);
    // Gentle baseline separation force so ores keep advancing outward
    const outwardAcc = cfg.baseOutward * (0.8 + 0.25 * ore.density);

    ore.vx += ux * (centrifugalAcc + outwardAcc) * dt;
    ore.vy += uy * (centrifugalAcc + outwardAcc) * dt;

    // Rotational fluid coupling (tangential drag toward spinning drum)
    const vTan = ore.vx * tx + ore.vy * ty;
    const targetTan = omega * r * 0.55;
    const swirlAcc = (targetTan - vTan) * 1.15;
    ore.vx += tx * swirlAcc * dt;
    ore.vy += ty * swirlAcc * dt;

    // Ambient damping + Frost Valve cryo-viscosity brake
    const damping = valveSlow ? Math.exp(-2.8 * dt) : Math.exp(-0.32 * dt);
    ore.vx *= damping;
    ore.vy *= damping;

    // Clamp max velocity
    const maxSpd = valveSlow ? cfg.maxOreSpeed * 0.48 : cfg.maxOreSpeed;
    const spd = Math.hypot(ore.vx, ore.vy);
    if (spd > maxSpd) {
      ore.vx = (ore.vx / spd) * maxSpd;
      ore.vy = (ore.vy / spd) * maxSpd;
    }

    ore.x += ore.vx * dt;
    ore.y += ore.vy * dt;

    // Inner density drum core collision
    const newR = Math.hypot(ore.x, ore.y) || 0.001;
    const minR = WORLD.DRUM_RADIUS + ore.radius + 1;
    if (newR < minR) {
      const nux = ore.x / newR;
      const nuy = ore.y / newR;
      ore.x = nux * minR;
      ore.y = nuy * minR;
      const vDotN = ore.vx * nux + ore.vy * nuy;
      if (vDotN < 0) {
        ore.vx -= 1.85 * vDotN * nux;
        ore.vy -= 1.85 * vDotN * nuy;
      }
    }

    // Record motion trail
    ore.trail.push({ x: ore.x, y: ore.y });
    if (ore.trail.length > 10) ore.trail.shift();
  }

  // Ore-to-ore elastic collisions
  for (let i = 0; i < game.ores.length; i++) {
    const a = game.ores[i];
    if (a.dead || a.collected) continue;
    for (let j = i + 1; j < game.ores.length; j++) {
      const b = game.ores[j];
      if (b.dead || b.collected) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.radius + b.radius;

      if (dist > 0.001 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = (minDist - dist) * 0.5;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const velAlongNormal = rvx * nx + rvy * ny;
        if (velAlongNormal < 0) {
          const restitution = 0.88;
          const jImpulse = (-(1 + restitution) * velAlongNormal) / (1 / a.density + 1 / b.density);
          a.vx -= (jImpulse / a.density) * nx;
          a.vy -= (jImpulse / a.density) * ny;
          b.vx += (jImpulse / b.density) * nx;
          b.vy += (jImpulse / b.density) * ny;

          if (game.levelElapsed - game.lastAudioClashTime > 0.12) {
            SoundEngine.oreCollision();
            game.lastAudioClashTime = game.levelElapsed;
          }
        }
      }
    }
  }
}

function checkSegmentCollisionsForList(segmentList, halfThickness, isBumper) {
  const omega = game.centrifuge.omega;
  const drumAngle = game.centrifuge.angle;

  for (let s = 0; s < segmentList.length; s++) {
    const seg = segmentList[s];
    seg.hitFlash = Math.max(0, seg.hitFlash - 0.06);
    const pts = getWorldSegmentEndpoints(seg, drumAngle, game.levelElapsed);

    for (let i = 0; i < game.ores.length; i++) {
      const ore = game.ores[i];
      if (ore.dead || ore.collected) continue;

      const cp = closestPointOnSegment(ore.x, ore.y, pts.ax, pts.ay, pts.bx, pts.by);
      let dx = ore.x - cp.x;
      let dy = ore.y - cp.y;
      let dist = Math.hypot(dx, dy);
      const minDist = ore.radius + halfThickness;

      if (dist < minDist) {
        if (dist < 0.0001) {
          // Fallback normal perpendicular to segment
          const sx = pts.bx - pts.ax;
          const sy = pts.by - pts.ay;
          const sl = Math.hypot(sx, sy) || 1;
          dx = -sy / sl;
          dy = sx / sl;
          dist = 1;
        }
        const nx = dx / dist;
        const ny = dy / dist;

        // Separate penetration
        const push = minDist - dist + 0.5;
        ore.x += nx * push;
        ore.y += ny * push;

        // Surface velocity at contact point from centrifuge rotation
        const vSurfX = -omega * cp.y;
        const vSurfY = omega * cp.x;

        const relVx = ore.vx - vSurfX;
        const relVy = ore.vy - vSurfY;
        const relDotN = relVx * nx + relVy * ny;

        if (relDotN < 0) {
          const restitution = isBumper ? 1.06 : 0.86;
          const reflVx = relVx - (1 + restitution) * relDotN * nx;
          const reflVy = relVy - (1 + restitution) * relDotN * ny;

          ore.vx = reflVx + vSurfX * 0.65;
          ore.vy = reflVy + vSurfY * 0.65;

          // Ensure crisp minimum rebound energy off bumpers
          if (isBumper) {
            const postSpd = Math.hypot(ore.vx, ore.vy);
            if (postSpd < 92) {
              const boost = 92 / Math.max(1, postSpd);
              ore.vx *= boost;
              ore.vy *= boost;
            }
            const wasRebounded = ore.hasRebounded;
            ore.hasRebounded = true;
            ore.reboundCount += 1;
            seg.hitFlash = 1.0;

            spawnParticles(cp.x, cp.y, wasRebounded ? '#c084fc' : '#7ef9ff', 10, 125, 2.8);
            if (!wasRebounded) {
              addFloatingText(cp.x, cp.y - 14, 'ARMED!', '#7ef9ff');
            }
            SoundEngine.bumperRebound();
          } else {
            seg.hitFlash = 0.7;
            spawnParticles(cp.x, cp.y, '#64748b', 5, 70, 2.0);
            SoundEngine.oreCollision();
          }
        }
      }
    }
  }
}

function checkBumperCollisions() {
  checkSegmentCollisionsForList(game.bumpers, 5.5, true);
  checkSegmentCollisionsForList(game.laneWalls, 5.0, false);
}

function checkFrostCollisions(dt) {
  const valvePaused = game.frostValve.activeTimer > 0;

  for (let f = 0; f < game.fractures.length; f++) {
    const frac = game.fractures[f];

    if (!valvePaused) {
      frac.currentAngle = normalizeAngle(frac.currentAngle + frac.orbitSpeed * dt);
      frac.cycleTimer += dt;
    }

    const totalCycle = frac.dormantDur + frac.warningDur + frac.activeDur;
    const t = frac.cycleTimer % totalCycle;

    if (t < frac.dormantDur) {
      frac.state = 'DORMANT';
      frac.warnedThisCycle = false;
    } else if (t < frac.dormantDur + frac.warningDur) {
      frac.state = 'WARNING';
      if (!frac.warnedThisCycle) {
        frac.warnedThisCycle = true;
        SoundEngine.fractureWarning();
      }
    } else {
      frac.state = 'ACTIVE';
    }

    if (frac.state !== 'ACTIVE') continue;

    for (let i = 0; i < game.ores.length; i++) {
      const ore = game.ores[i];
      if (ore.dead || ore.collected) continue;

      const r = Math.hypot(ore.x, ore.y);
      if (r + ore.radius >= frac.rMin && r - ore.radius <= frac.rMax) {
        const oreAng = normalizeAngle(Math.atan2(ore.y, ore.x));
        const angDiff = Math.abs(shortestAngleDiff(oreAng, frac.currentAngle));
        const halfArc = frac.arcWidth * 0.5;

        if (angDiff <= halfArc) {
          // Shatter ore on frost fracture impact
          ore.dead = true;
          game.damagedOres += 1;
          game.failedCount += 1;
          game.streak = 0;
          game.levelScore = Math.max(0, game.levelScore - 30);

          if (game.level.hasInstability) {
            game.stability = Math.max(0, game.stability - 12);
          }

          spawnParticles(ore.x, ore.y, '#f43f5e', 20, 175, 3.6);
          spawnParticles(ore.x, ore.y, '#bae6fd', 14, 140, 2.8);
          addFloatingText(ore.x, ore.y, 'FRACTURED! -30', '#fb7185');
          addTelemetryLog('Ore shattered in frost fracture (-30 pts).', 'err');
          triggerShake(7, 0.24);
          game.screenFlash = { color: '#f43f5e', alpha: 0.25 };
          SoundEngine.fractureImpact();

          if (game.damagedOres >= game.level.maxAllowedDamage) {
            gameOver(`Frost fracture damage limit reached (${game.damagedOres}/${game.level.maxAllowedDamage} ores shattered).`);
            return;
          }
        }
      }
    }
  }
}

function checkCollectorCollisions() {
  for (let i = 0; i < game.ores.length; i++) {
    const ore = game.ores[i];
    if (ore.dead || ore.collected) continue;

    const r = Math.hypot(ore.x, ore.y);
    const rimLimit = WORLD.COLLECTOR_INNER_RADIUS - ore.radius;

    if (r >= rimLimit) {
      const angle = normalizeAngle(Math.atan2(ore.y, ore.x));
      let matchedCollector = null;

      for (let c = 0; c < game.collectors.length; c++) {
        const col = game.collectors[c];
        if (isAngleInArc(angle, col.startAngle, col.endAngle)) {
          matchedCollector = col;
          break;
        }
      }

      if (!matchedCollector) {
        // Hit solid outer containment wall between collectors — bounce back inside
        const ux = ore.x / r;
        const uy = ore.y / r;
        ore.x = ux * (rimLimit - 1.5);
        ore.y = uy * (rimLimit - 1.5);
        const vDotN = ore.vx * ux + ore.vy * uy;
        if (vDotN > 0) {
          ore.vx -= 1.82 * vDotN * ux;
          ore.vy -= 1.82 * vDotN * uy;
        }
        spawnParticles(ore.x, ore.y, '#60a5fa', 4, 65, 2.0);
        SoundEngine.oreCollision();
        continue;
      }

      // Entered a collector ring arc!
      if (!ore.hasRebounded) {
        // RULE ENFORCEMENT: Direct entry without a bumper rebound does NOT count!
        const ux = ore.x / r;
        const uy = ore.y / r;
        ore.x = ux * (rimLimit - 4);
        ore.y = uy * (rimLimit - 4);

        const inwardSpeed = Math.max(125, Math.hypot(ore.vx, ore.vy) * 0.9);
        ore.vx = -ux * inwardSpeed + (Math.random() - 0.5) * 40;
        ore.vy = -uy * inwardSpeed + (Math.random() - 0.5) * 40;

        matchedCollector.errorGlow = 0.7;
        addFloatingText(ore.x * 0.78, ore.y * 0.78, 'DIRECT ENTRY! REBOUND FIRST', '#fbbf24');
        addTelemetryLog('Direct collector entry blocked — bounce off a bumper first!', 'warn');
        spawnParticles(ore.x, ore.y, '#fbbf24', 10, 100, 2.4);
        SoundEngine.directBlocked();
        continue;
      }

      // Ore HAS rebounded off an angled bumper
      if (matchedCollector.oreType === ore.type) {
        // CORRECT COLLECTION
        ore.collected = true;
        game.collectedCount += 1;
        game.correctCount += 1;
        game.streak += 1;

        const streakBonus = Math.min(game.streak - 1, 5) * 25;
        const pts = 100 + streakBonus;
        game.levelScore += pts;

        if (game.level.hasInstability) {
          game.stability = Math.min(100, game.stability + 6);
        }

        matchedCollector.glow = 1.0;
        const label = streakBonus > 0 ? `+${pts} STREAK x${game.streak}!` : `+${pts}`;
        addFloatingText(ore.x * 0.8, ore.y * 0.8, label, ore.color);
        addTelemetryLog(`Collected ${ORE_TYPES[ore.type].name} (+${pts}).`, 'good');
        spawnParticles(ore.x, ore.y, ore.color, 22, 165, 3.4);
        SoundEngine.correctCollect(game.streak);

        if (game.collectedCount >= game.level.targetOres) {
          completeLevel();
          return;
        }
      } else {
        // WRONG COLLECTOR
        ore.dead = true;
        game.wrongCount += 1;
        game.streak = 0;
        game.levelScore = Math.max(0, game.levelScore - 25);

        matchedCollector.errorGlow = 1.0;
        addFloatingText(ore.x * 0.8, ore.y * 0.8, 'WRONG RING! -25', '#f43f5e');
        addTelemetryLog(`Wrong collector for ${ORE_TYPES[ore.type].name} (-25 pts).`, 'err');
        spawnParticles(ore.x, ore.y, '#f43f5e', 16, 145, 3.0);
        triggerShake(4.5, 0.16);
        SoundEngine.wrongCollect();
      }
    }
  }
}

function computeAccuracy() {
  const attempts = game.correctCount + game.wrongCount + game.damagedOres;
  if (attempts === 0) return 100;
  return Math.round((game.correctCount / attempts) * 100);
}

function completeLevel() {
  if (game.state !== GAME_STATES.PLAYING) return;
  const cfg = game.level;

  const timeBonus = Math.round(game.levelTimeLeft * 5);
  const completionBonus = 250 + cfg.id * 75;
  const accuracy = computeAccuracy();
  game.levelScore += timeBonus + completionBonus;

  // Update saved progression
  if (!game.progress.completedLevels.includes(cfg.id)) {
    game.progress.completedLevels.push(cfg.id);
    game.progress.completedLevels.sort((a, b) => a - b);
  }
  if (cfg.id < LEVELS.length && game.progress.highestUnlockedLevel <= cfg.id) {
    game.progress.highestUnlockedLevel = cfg.id + 1;
  }
  if (game.levelScore > (game.progress.levelBestScores[cfg.id] || 0)) {
    game.progress.levelBestScores[cfg.id] = game.levelScore;
  }
  if (accuracy > (game.progress.levelBestAccuracy[cfg.id] || 0)) {
    game.progress.levelBestAccuracy[cfg.id] = accuracy;
  }

  const campaignSum = LEVELS.reduce((acc, l) => acc + (game.progress.levelBestScores[l.id] || 0), 0);
  game.progress.totalBestScore = Math.max(game.progress.totalBestScore, campaignSum);
  saveProgress();

  SoundEngine.levelComplete();
  game.victoryFlash = 1.0;

  if (cfg.id === LEVELS.length) {
    // Final Level 5 Victory!
    const totalOresAll = LEVELS.reduce((acc, l) => acc + l.targetOres, 0);
    dom['victory-total-score'].textContent = String(campaignSum);
    dom['victory-total-ores'].textContent = `${totalOresAll} ORES SEPARATED`;

    const list = dom['victory-levels-list'];
    list.innerHTML = '';
    LEVELS.forEach((l) => {
      const row = document.createElement('div');
      row.className = 'completed-level-row';
      row.innerHTML = `
        <span><strong>LVL ${l.id}</strong> · ${l.name}</span>
        <span class="mono cyan">${game.progress.levelBestScores[l.id] || 0} pts (${game.progress.levelBestAccuracy[l.id] || 100}%)</span>
      `;
      list.appendChild(row);
    });

    setState(GAME_STATES.FINAL_VICTORY);
  } else {
    dom['complete-title'].textContent = `LEVEL ${cfg.id}: ${cfg.name.toUpperCase()} CLEARED`;
    dom['complete-score'].textContent = String(game.levelScore);
    dom['complete-ores'].textContent = `${game.collectedCount} / ${cfg.targetOres}`;
    dom['complete-time'].textContent = `${game.levelTimeLeft.toFixed(1)}s`;
    dom['complete-accuracy'].textContent = `${accuracy}%`;
    setState(GAME_STATES.LEVEL_COMPLETE);
  }
}

function gameOver(reason) {
  if (game.state !== GAME_STATES.PLAYING) return;
  SoundEngine.gameOver();
  dom['gameover-reason'].textContent = reason;
  dom['gameover-score'].textContent = String(game.levelScore);
  dom['gameover-ores'].textContent = `${game.collectedCount} / ${game.level.targetOres}`;
  setState(GAME_STATES.GAME_OVER);
}

// =========================================================================
// 10. MAIN UPDATE & HUD SYNC
// =========================================================================

function updateGame(dt) {
  game.elapsedMenuTime += dt;
  updateAmbientIce(dt);

  if (game.state !== GAME_STATES.PLAYING) {
    // Still fade effects smoothly when paused/completed
    updateParticlesAndEffects(dt * 0.4);
    return;
  }

  const cfg = game.level;
  game.levelElapsed += dt;
  game.levelTimeLeft = Math.max(0, game.levelTimeLeft - dt);

  if (game.levelTimeLeft <= 0) {
    gameOver('Timer expired before separating the required ore quota.');
    return;
  }

  // Frost Valve timers & wave animation
  const fv = game.frostValve;
  if (fv.activeTimer > 0) fv.activeTimer = Math.max(0, fv.activeTimer - dt);
  if (fv.cooldownTimer > 0) fv.cooldownTimer = Math.max(0, fv.cooldownTimer - dt);
  if (fv.waveAlpha > 0) {
    fv.waveRadius += 380 * dt;
    fv.waveAlpha = Math.max(0, fv.waveAlpha - dt * 1.4);
  }

  // Level 5 Cryo Core Reactor Instability
  if (cfg.hasInstability && fv.activeTimer <= 0) {
    game.stability = Math.max(0, game.stability - cfg.instabilityRate * dt);
    if (game.stability <= 0) {
      gameOver('Cryo Core thermal instability exceeded critical threshold!');
      return;
    }
  }

  // Ore spawning
  game.spawnTimer -= dt;
  if (game.spawnTimer <= 0) {
    spawnNextOre();
    game.spawnTimer = cfg.spawnInterval;
  }

  updateCentrifuge(dt);
  updateOres(dt);
  checkBumperCollisions();
  checkFrostCollisions(dt);
  if (game.state !== GAME_STATES.PLAYING) return;
  checkCollectorCollisions();
  if (game.state !== GAME_STATES.PLAYING) return;

  // Prune collected/dead ores
  game.ores = game.ores.filter((o) => !o.dead && !o.collected);

  // Decay collector glows
  game.collectors.forEach((c) => {
    c.glow = Math.max(0, c.glow - dt * 2.1);
    c.errorGlow = Math.max(0, c.errorGlow - dt * 2.1);
  });

  updateParticlesAndEffects(dt);
  updateHUD();
}

function updateAmbientIce(dt) {
  for (let i = 0; i < game.ambientIce.length; i++) {
    const p = game.ambientIce[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vRot * dt;
    if (p.y > 460) p.y = -460;
    if (p.x > 680) p.x = -680;
    if (p.x < -680) p.x = 680;
  }
}

function updateParticlesAndEffects(dt) {
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-2.2 * dt);
    p.vy *= Math.exp(-2.2 * dt);
    p.life -= dt;
    if (p.life <= 0) game.particles.splice(i, 1);
  }

  for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
    const ft = game.floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) game.floatingTexts.splice(i, 1);
  }

  if (game.shakeTime > 0) {
    game.shakeTime = Math.max(0, game.shakeTime - dt);
    if (game.shakeTime === 0) game.shakeIntensity = 0;
  }

  if (game.screenFlash.alpha > 0) {
    game.screenFlash.alpha = Math.max(0, game.screenFlash.alpha - dt * 1.4);
  }
}

function updateHUD() {
  const cfg = game.level;
  if (!cfg) return;

  dom['hud-score'].textContent = String(game.levelScore).padStart(4, '0');
  const bestLvl = Math.max(game.levelScore, game.progress.levelBestScores[cfg.id] || 0);
  dom['hud-best-score'].textContent = String(bestLvl).padStart(4, '0');

  dom['hud-timer'].textContent = `${game.levelTimeLeft.toFixed(1)}s`;
  dom['hud-timer-card'].classList.toggle('urgent', game.levelTimeLeft <= 15);

  const pct = Math.min(100, (game.collectedCount / cfg.targetOres) * 100);
  dom['hud-progress-ratio'].textContent = `${game.collectedCount} / ${cfg.targetOres}`;
  dom['hud-progress-bar'].style.width = `${pct}%`;

  dom['hud-correct-count'].textContent = String(game.correctCount);
  dom['hud-failed-count'].textContent = String(game.wrongCount + game.damagedOres);
  dom['hud-streak'].textContent = `x${game.streak}`;
  dom['hud-accuracy'].textContent = `${computeAccuracy()}%`;

  const integrityPct = Math.max(0, Math.round(((cfg.maxAllowedDamage - game.damagedOres) / cfg.maxAllowedDamage) * 100));
  dom['hud-integrity-text'].textContent = `${integrityPct}%`;
  dom['hud-integrity-bar'].style.width = `${integrityPct}%`;
  dom['hud-integrity-bar'].classList.toggle('low', integrityPct <= 40);

  // Stability indicator (centrifuge spin smoothness + Level 5 core stability)
  const effectiveStability = cfg.hasInstability
    ? Math.round(game.stability)
    : Math.max(0, Math.round(100 - (Math.abs(game.centrifuge.omega) / game.centrifuge.maxOmega) * 18 - game.damagedOres * 8));
  dom['hud-stability-text'].textContent = `${effectiveStability}%`;
  dom['hud-stability-bar'].style.width = `${effectiveStability}%`;
  dom['hud-stability-bar'].classList.toggle('low', effectiveStability <= 35);

  // Fracture status indicators
  const hasActive = game.fractures.some((f) => f.state === 'ACTIVE');
  const hasWarn = game.fractures.some((f) => f.state === 'WARNING');
  const fracPill = dom['hud-fracture-pill'];
  fracPill.className = 'status-pill';
  if (hasActive) {
    fracPill.classList.add('active');
    dom['hud-fracture-text'].textContent = 'FRACTURES: ACTIVE HAZARD';
  } else if (hasWarn) {
    fracPill.classList.add('warning');
    dom['hud-fracture-text'].textContent = 'FRACTURES: IMMINENT';
  } else {
    dom['hud-fracture-text'].textContent = 'FRACTURES: DORMANT';
  }

  const hazPill = dom['hud-hazard-pill'];
  hazPill.className = 'status-pill';
  if (game.frostValve.activeTimer > 0) {
    dom['hud-hazard-text'].textContent = `FROST VALVE: ${game.frostValve.activeTimer.toFixed(1)}s`;
  } else if (cfg.hasInstability && game.stability < 40) {
    hazPill.classList.add('active');
    dom['hud-hazard-text'].textContent = 'CORE INSTABILITY HIGH';
  } else {
    dom['hud-hazard-text'].textContent = `DAMAGE: ${game.damagedOres} / ${cfg.maxAllowedDamage}`;
  }

  // Angular velocity meter
  const rpm = Math.round(game.centrifuge.omega * 28);
  dom['hud-rpm-value'].textContent = `${rpm >= 0 ? '+' : ''}${rpm} RPM`;
  const ratio = game.centrifuge.omega / game.centrifuge.maxOmega;
  const bar = dom['hud-rpm-bar'];
  const halfWidth = Math.min(50, Math.abs(ratio) * 50);
  if (ratio >= 0) {
    bar.style.left = '50%';
    bar.style.width = `${halfWidth}%`;
  } else {
    bar.style.left = `${50 - halfWidth}%`;
    bar.style.width = `${halfWidth}%`;
  }

  // Frost Valve cooldown button feedback
  const fv = game.frostValve;
  const valveBtn = dom['btn-frost-valve'];
  const valveFill = dom['hud-valve-fill'];
  if (fv.activeTimer > 0) {
    valveBtn.classList.remove('cooldown');
    valveBtn.classList.add('ready');
    valveFill.style.width = `${(fv.activeTimer / cfg.valveDuration) * 100}%`;
    dom['hud-valve-label'].innerHTML = `CRYO SURGE ${fv.activeTimer.toFixed(1)}s`;
  } else if (fv.cooldownTimer > 0) {
    valveBtn.classList.remove('ready');
    valveBtn.classList.add('cooldown');
    const readyPct = ((cfg.valveCooldown - fv.cooldownTimer) / cfg.valveCooldown) * 100;
    valveFill.style.width = `${readyPct}%`;
    dom['hud-valve-label'].innerHTML = `RECHARGING ${fv.cooldownTimer.toFixed(1)}s`;
  } else {
    valveBtn.classList.remove('cooldown');
    valveBtn.classList.add('ready');
    valveFill.style.width = '100%';
    dom['hud-valve-label'].innerHTML = `FROST VALVE <kbd>SPACE</kbd>`;
  }
}

// =========================================================================
// 11. HTML5 CANVAS RENDERING ENGINE
// =========================================================================

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  game.width = window.innerWidth;
  game.height = window.innerHeight;
  game.canvas.width = Math.floor(game.width * dpr);
  game.canvas.height = Math.floor(game.height * dpr);
  game.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Reserve space for side/top/bottom HUD panels based on responsive breakpoints
  const sideUsed = game.width <= 900 ? 375 : game.width <= 1100 ? 430 : 560;
  const availW = Math.max(240, game.width - sideUsed);
  const availH = Math.max(260, game.height - 165);
  game.viewScale = Math.max(0.38, Math.min(availW / 625, availH / 610, 1.32));
}

function renderGame() {
  const ctx = game.ctx;
  const w = game.width;
  const h = game.height;

  ctx.clearRect(0, 0, w, h);

  // Background cryogenic vault gradient
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  bgGrad.addColorStop(0, '#0c2348');
  bgGrad.addColorStop(0.5, '#061329');
  bgGrad.addColorStop(1, '#020713');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);

  // Screen shake offset
  if (game.shakeTime > 0) {
    const sx = (Math.random() - 0.5) * 2 * game.shakeIntensity;
    const sy = (Math.random() - 0.5) * 2 * game.shakeIntensity;
    ctx.translate(sx, sy);
  }

  ctx.scale(game.viewScale, game.viewScale);

  // Draw ambient drifting ice crystals across the vault
  renderAmbientIce(ctx);

  // If in menus (no active level playing), render animated cryogenic silhouette
  const inGameScene = [
    GAME_STATES.PLAYING,
    GAME_STATES.PAUSED,
    GAME_STATES.LEVEL_COMPLETE,
    GAME_STATES.GAME_OVER,
    GAME_STATES.FINAL_VICTORY
  ].includes(game.state);

  if (!inGameScene || !game.level) {
    renderMenuBackdropCentrifuge(ctx);
    ctx.restore();
    return;
  }

  // Render full active centrifuge scene
  renderVaultCasing(ctx);
  renderCollectorRings(ctx);
  renderFrostFractures(ctx);
  renderRotatingMachinery(ctx);
  renderLaneWallsAndBumpers(ctx);
  renderFrostValveWave(ctx);
  renderOres(ctx);
  renderParticles(ctx);
  renderFloatingTexts(ctx);

  ctx.restore();

  // Screen flash overlay on heavy impacts
  if (game.screenFlash.alpha > 0) {
    ctx.save();
    ctx.globalAlpha = game.screenFlash.alpha;
    ctx.fillStyle = game.screenFlash.color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function renderAmbientIce(ctx) {
  ctx.save();
  for (let i = 0; i < game.ambientIce.length; i++) {
    const p = game.ambientIce[i];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-p.size, 0);
    ctx.lineTo(p.size, 0);
    ctx.moveTo(0, -p.size);
    ctx.lineTo(0, p.size);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function renderMenuBackdropCentrifuge(ctx) {
  const t = game.elapsedMenuTime;
  ctx.save();
  ctx.globalAlpha = 0.42;

  // Outer glowing rings
  ctx.strokeStyle = '#1e4e7a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 270, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.rotate(t * 0.22);
  ctx.setLineDash([28, 16]);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 225, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(-t * 0.35);
  ctx.setLineDash([14, 22]);
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 155, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const coreGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 90);
  coreGrad.addColorStop(0, 'rgba(126, 249, 255, 0.5)');
  coreGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderVaultCasing(ctx) {
  // Metallic outer industrial casing
  const outerGrad = ctx.createRadialGradient(0, 0, 60, 0, 0, WORLD.TOTAL_BOUND_RADIUS);
  outerGrad.addColorStop(0, '#0a1c3a');
  outerGrad.addColorStop(0.82, '#07152d');
  outerGrad.addColorStop(1, '#040b18');

  ctx.beginPath();
  ctx.arc(0, 0, WORLD.TOTAL_BOUND_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = outerGrad;
  ctx.fill();

  // Outer industrial flange ring
  ctx.beginPath();
  ctx.arc(0, 0, WORLD.COLLECTOR_OUTER_RADIUS + 8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner chamber wall (between collectors)
  ctx.beginPath();
  ctx.arc(0, 0, WORLD.CHAMBER_OUTER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = '#25456d';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Subtle concentric grid rings inside chamber
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = 1;
  [105, 160, 212].forEach((rad) => {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
}

function renderCollectorRings(ctx) {
  const midR = (WORLD.COLLECTOR_INNER_RADIUS + WORLD.COLLECTOR_OUTER_RADIUS) * 0.5;
  const bandWidth = WORLD.COLLECTOR_OUTER_RADIUS - WORLD.COLLECTOR_INNER_RADIUS;

  for (let i = 0; i < game.collectors.length; i++) {
    const col = game.collectors[i];
    const spec = ORE_TYPES[col.oreType];

    ctx.save();
    // Base collector arc glow
    ctx.beginPath();
    ctx.arc(0, 0, midR, col.startAngle, col.endAngle);
    ctx.strokeStyle = col.errorGlow > 0.05 ? '#f43f5e' : spec.color;
    ctx.lineWidth = bandWidth * (0.72 + col.glow * 0.35);
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 0.35 + col.glow * 0.6;
    ctx.shadowColor = col.errorGlow > 0.05 ? '#f43f5e' : spec.color;
    ctx.shadowBlur = 14 + col.glow * 24;
    ctx.stroke();

    // Inner bright receptor rail
    ctx.beginPath();
    ctx.arc(0, 0, WORLD.COLLECTOR_INNER_RADIUS + 2, col.startAngle + 0.02, col.endAngle - 0.02);
    ctx.strokeStyle = col.errorGlow > 0.05 ? '#fecdd3' : spec.coreColor;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.85;
    ctx.stroke();

    // Collector Label outside rim
    const midA = (col.startAngle + col.endAngle) * 0.5;
    const labelR = WORLD.COLLECTOR_OUTER_RADIUS + 18;
    const lx = Math.cos(midA) * labelR;
    const ly = Math.sin(midA) * labelR;
    ctx.globalAlpha = 0.92;
    ctx.shadowBlur = 0;
    ctx.fillStyle = spec.coreColor;
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.short, lx, ly);
    ctx.restore();
  }
}

function renderFrostFractures(ctx) {
  for (let i = 0; i < game.fractures.length; i++) {
    const frac = game.fractures[i];
    const startA = frac.currentAngle - frac.arcWidth * 0.5;
    const endA = frac.currentAngle + frac.arcWidth * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, frac.rMax, startA, endA);
    ctx.arc(0, 0, frac.rMin, endA, startA, true);
    ctx.closePath();

    if (frac.state === 'DORMANT') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.2)';
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
    } else if (frac.state === 'WARNING') {
      const pulse = 0.5 + 0.5 * Math.sin(game.levelElapsed * 14);
      ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + pulse * 0.18})`;
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.fill();
      ctx.stroke();
    } else {
      // ACTIVE jagged frost fracture
      const pulse = 0.5 + 0.5 * Math.sin(game.levelElapsed * 10);
      ctx.fillStyle = `rgba(244, 63, 94, ${0.22 + pulse * 0.12})`;
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.stroke();

      // Jagged ice crack lines inside sector
      ctx.beginPath();
      const steps = 4;
      for (let s = 0; s <= steps; s++) {
        const a = startA + (frac.arcWidth * s) / steps;
        const rMid = (frac.rMin + frac.rMax) * 0.5 + (s % 2 === 0 ? -14 : 14);
        ctx.moveTo(Math.cos(a) * frac.rMin, Math.sin(a) * frac.rMin);
        ctx.lineTo(Math.cos(a + 0.04) * rMid, Math.sin(a + 0.04) * rMid);
        ctx.lineTo(Math.cos(a) * frac.rMax, Math.sin(a) * frac.rMax);
      }
      ctx.strokeStyle = '#e0f7ff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function renderRotatingMachinery(ctx) {
  const cfg = game.level;
  ctx.save();
  ctx.rotate(game.centrifuge.angle);

  // Rotating spoke lines connecting inner drum to chamber
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * WORLD.DRUM_RADIUS, Math.sin(a) * WORLD.DRUM_RADIUS);
    ctx.lineTo(Math.cos(a) * (WORLD.CHAMBER_OUTER_RADIUS - 6), Math.sin(a) * (WORLD.CHAMBER_OUTER_RADIUS - 6));
    ctx.stroke();
  }

  // Launch nozzles on the inner density drum
  cfg.launchPoints.forEach((lp) => {
    ctx.save();
    ctx.rotate(lp.angle);
    ctx.fillStyle = '#0f2d56';
    ctx.strokeStyle = '#7ef9ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(WORLD.DRUM_RADIUS - 8, -9, 20, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Nozzle indicator light
    ctx.fillStyle = '#7ef9ff';
    ctx.beginPath();
    ctx.arc(WORLD.DRUM_RADIUS + 8, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Inner Density Drum Core
  const drumGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, WORLD.DRUM_RADIUS);
  if (cfg.hasInstability) {
    const unstable = 1 - game.stability / 100;
    drumGrad.addColorStop(0, unstable > 0.55 ? '#fda4af' : '#c084fc');
    drumGrad.addColorStop(0.6, unstable > 0.55 ? '#9f1239' : '#3b0764');
    drumGrad.addColorStop(1, '#091a36');
  } else {
    drumGrad.addColorStop(0, '#7ef9ff');
    drumGrad.addColorStop(0.55, '#0369a1');
    drumGrad.addColorStop(1, '#081b38');
  }

  ctx.beginPath();
  ctx.arc(0, 0, WORLD.DRUM_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = drumGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = game.frostValve.activeTimer > 0 ? '#e0f7ff' : '#38bdf8';
  ctx.stroke();

  // Turbine blades on inner drum
  ctx.strokeStyle = 'rgba(224, 247, 255, 0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    ctx.lineTo(Math.cos(a) * (WORLD.DRUM_RADIUS - 8), Math.sin(a) * (WORLD.DRUM_RADIUS - 8));
    ctx.stroke();
  }

  ctx.restore();
}

function renderLaneWallsAndBumpers(ctx) {
  const drumAngle = game.centrifuge.angle;

  // Lane divider walls (frosted titanium — do NOT arm ores)
  for (let i = 0; i < game.laneWalls.length; i++) {
    const w = game.laneWalls[i];
    const pts = getWorldSegmentEndpoints(w, drumAngle, game.levelElapsed);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = w.hitFlash > 0.1 ? '#94a3b8' : '#334155';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(pts.ax, pts.ay);
    ctx.lineTo(pts.bx, pts.by);
    ctx.stroke();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts.ax, pts.ay);
    ctx.lineTo(pts.bx, pts.by);
    ctx.stroke();
    ctx.restore();
  }

  // Angled Bumper Walls (energized cyan/violet deflectors — ARM ores on rebound!)
  for (let i = 0; i < game.bumpers.length; i++) {
    const b = game.bumpers[i];
    const pts = getWorldSegmentEndpoints(b, drumAngle, game.levelElapsed);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = b.hitFlash > 0.1 ? '#ffffff' : '#38bdf8';
    ctx.shadowBlur = 12 + b.hitFlash * 18;

    // Outer bumper casing
    ctx.strokeStyle = b.hitFlash > 0.1 ? '#e0f7ff' : '#0284c7';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(pts.ax, pts.ay);
    ctx.lineTo(pts.bx, pts.by);
    ctx.stroke();

    // Inner bright plasma rail
    ctx.strokeStyle = b.hitFlash > 0.1 ? '#ffffff' : '#7ef9ff';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(pts.ax, pts.ay);
    ctx.lineTo(pts.bx, pts.by);
    ctx.stroke();

    // Endcaps
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(pts.ax, pts.ay, 4.5, 0, Math.PI * 2);
    ctx.arc(pts.bx, pts.by, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function renderFrostValveWave(ctx) {
  const fv = game.frostValve;
  if (fv.activeTimer > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(126, 249, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(0, 0, WORLD.CHAMBER_OUTER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (fv.waveAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = fv.waveAlpha;
    ctx.strokeStyle = '#7ef9ff';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(WORLD.COLLECTOR_OUTER_RADIUS, fv.waveRadius), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function renderOres(ctx) {
  for (let i = 0; i < game.ores.length; i++) {
    const ore = game.ores[i];

    // Motion trail
    if (ore.trail.length > 1) {
      ctx.save();
      for (let t = 1; t < ore.trail.length; t++) {
        const alpha = (t / ore.trail.length) * (ore.hasRebounded ? 0.55 : 0.22);
        ctx.strokeStyle = ore.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = (t / ore.trail.length) * ore.radius * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ore.trail[t - 1].x, ore.trail[t - 1].y);
        ctx.lineTo(ore.trail[t].x, ore.trail[t].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(ore.x, ore.y);

    // Outer indicator ring: dashed dim if NOT rebounded yet; bright solid halo if ARMED!
    if (ore.hasRebounded) {
      ctx.beginPath();
      ctx.arc(0, 0, ore.radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = '#e0f7ff';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = ore.color;
      ctx.shadowBlur = 16;
      ctx.stroke();
    } else {
      ctx.save();
      ctx.rotate(ore.age * 3);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, ore.radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // Ore metallic-crystal body
    const g = ctx.createRadialGradient(-ore.radius * 0.3, -ore.radius * 0.3, 2, 0, 0, ore.radius);
    g.addColorStop(0, ore.coreColor);
    g.addColorStop(0.65, ore.color);
    g.addColorStop(1, '#09152b');

    ctx.beginPath();
    ctx.arc(0, 0, ore.radius, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.shadowColor = ore.color;
    ctx.shadowBlur = ore.hasRebounded ? 18 : 8;
    ctx.fill();

    ctx.restore();
  }
}

function renderParticles(ctx) {
  ctx.save();
  for (let i = 0; i < game.particles.length; i++) {
    const p = game.particles[i];
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderFloatingTexts(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px Consolas, monospace';
  for (let i = 0; i < game.floatingTexts.length; i++) {
    const ft = game.floatingTexts[i];
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = ft.color;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 6;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();
}

// =========================================================================
// 12. INPUT HANDLING & UI WIRING
// =========================================================================

function bindEvents() {
  window.addEventListener('resize', resizeCanvas);

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      game.input.left = true;
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      game.input.right = true;
    } else if (e.code === 'Space') {
      if (game.state === GAME_STATES.PLAYING) {
        e.preventDefault();
        activateFrostValve();
      }
    } else if (e.code === 'KeyP') {
      if (game.state === GAME_STATES.PLAYING) {
        SoundEngine.buttonClick();
        setState(GAME_STATES.PAUSED);
      } else if (game.state === GAME_STATES.PAUSED) {
        SoundEngine.buttonClick();
        setState(GAME_STATES.PLAYING);
      }
    } else if (e.code === 'Escape') {
      if (game.state === GAME_STATES.PLAYING) {
        SoundEngine.buttonClick();
        setState(GAME_STATES.PAUSED);
      } else if (game.state === GAME_STATES.PAUSED) {
        SoundEngine.buttonClick();
        setState(GAME_STATES.PLAYING);
      } else if (
        game.state === GAME_STATES.LEVEL_SELECT ||
        game.state === GAME_STATES.HOW_TO_PLAY ||
        game.state === GAME_STATES.SETTINGS
      ) {
        SoundEngine.buttonClick();
        setState(GAME_STATES.MAIN_MENU);
      }
    } else if (e.code === 'KeyR') {
      if (game.state === GAME_STATES.PLAYING || game.state === GAME_STATES.PAUSED || game.state === GAME_STATES.GAME_OVER) {
        restartLevel();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') game.input.left = false;
    if (e.code === 'ArrowRight') game.input.right = false;
  });

  // Holdable Mouse / Pointer Rotation Buttons
  const bindHoldButton = (btn, prop) => {
    const down = (e) => {
      e.preventDefault();
      SoundEngine.init();
      game.input[prop] = true;
    };
    const up = () => {
      game.input[prop] = false;
    };
    btn.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  };

  bindHoldButton(dom['btn-rotate-left'], 'mouseLeft');
  bindHoldButton(dom['btn-rotate-right'], 'mouseRight');

  dom['btn-frost-valve'].addEventListener('click', () => activateFrostValve());
  dom['btn-pause'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    if (game.state === GAME_STATES.PLAYING) setState(GAME_STATES.PAUSED);
  });
  dom['btn-restart'].addEventListener('click', restartLevel);

  // Main Menu buttons
  dom['menu-btn-play'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    const idx = Math.max(0, Math.min(LEVELS.length - 1, game.progress.highestUnlockedLevel - 1));
    loadLevel(idx);
  });
  dom['menu-btn-levels'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.LEVEL_SELECT);
  });
  dom['menu-btn-howto'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.HOW_TO_PLAY);
  });
  dom['menu-btn-settings'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.SETTINGS);
  });
  dom['menu-btn-exit'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.EXIT);
  });

  // Back buttons
  dom['levels-btn-back'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });
  dom['howto-btn-back'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });
  dom['settings-btn-back'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });

  // Settings controls
  dom['setting-sfx'].addEventListener('change', (e) => {
    game.progress.settings.sfx = e.target.checked;
    applySettingsToEngine();
    saveProgress();
    SoundEngine.buttonClick();
  });
  dom['setting-volume'].addEventListener('input', (e) => {
    game.progress.settings.volume = Number(e.target.value);
    applySettingsToEngine();
    saveProgress();
  });
  dom['setting-shake'].addEventListener('change', (e) => {
    game.progress.settings.shake = e.target.checked;
    saveProgress();
    SoundEngine.buttonClick();
  });
  dom['setting-particles'].addEventListener('change', (e) => {
    game.progress.settings.particles = e.target.checked;
    saveProgress();
    SoundEngine.buttonClick();
  });
  dom['setting-btn-reset'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    game.progress = JSON.parse(JSON.stringify(DEFAULT_PROGRESS));
    saveProgress();
    applySettingsToEngine();
    refreshMainMenuUI();
    dom['setting-btn-reset'].textContent = 'DATA CLEARED ✓';
    setTimeout(() => {
      dom['setting-btn-reset'].textContent = 'RESET DATA';
    }, 1400);
  });

  // Pause modal
  dom['pause-btn-resume'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.PLAYING);
  });
  dom['pause-btn-restart'].addEventListener('click', restartLevel);
  dom['pause-btn-menu'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });

  // Level Complete modal
  dom['complete-btn-next'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    loadLevel(game.currentLevelIndex + 1);
  });
  dom['complete-btn-replay'].addEventListener('click', restartLevel);
  dom['complete-btn-menu'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });

  // Game Over modal
  dom['gameover-btn-retry'].addEventListener('click', restartLevel);
  dom['gameover-btn-menu'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });

  // Final Victory modal
  dom['victory-btn-again'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    loadLevel(0);
  });
  dom['victory-btn-menu'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });

  // Exit Standby modal
  dom['exit-btn-reenter'].addEventListener('click', () => {
    SoundEngine.buttonClick();
    setState(GAME_STATES.MAIN_MENU);
  });
}

// =========================================================================
// 13. GAME INITIALIZATION & REQUESTANIMATIONFRAME LOOP
// =========================================================================

function initAmbientIce() {
  game.ambientIce = [];
  for (let i = 0; i < 48; i++) {
    game.ambientIce.push({
      x: (Math.random() - 0.5) * 1300,
      y: (Math.random() - 0.5) * 900,
      vx: (Math.random() - 0.5) * 14,
      vy: 8 + Math.random() * 18,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 1.1,
      size: 2 + Math.random() * 4,
      alpha: 0.14 + Math.random() * 0.35,
      color: i % 3 === 0 ? '#c084fc' : '#67e8f9'
    });
  }
}

function gameLoop(timestamp) {
  if (!game.lastTimestamp) game.lastTimestamp = timestamp;
  const rawDt = (timestamp - game.lastTimestamp) / 1000;
  game.lastTimestamp = timestamp;

  // Clamp dt to protect physics against tab-switch spikes
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  updateGame(dt);
  renderGame();

  requestAnimationFrame(gameLoop);
}

function initGame() {
  cacheDOM();
  game.canvas = dom['game-canvas'];
  game.ctx = game.canvas.getContext('2d');

  loadProgress();
  initAmbientIce();
  resizeCanvas();
  bindEvents();
  setState(GAME_STATES.MAIN_MENU);

  requestAnimationFrame(gameLoop);
}

window.addEventListener('DOMContentLoaded', initGame);
