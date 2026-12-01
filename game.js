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

