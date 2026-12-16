// Car catalogue for 8 Sleeper Cars: eight night-train berths on one
// run to the last station, each hiding seven planted differences drawn
// from a shared pool of fourteen mutation kinds. Coordinates are
// panel-normalised (0..1) and every anchor is a big, readable object:
// a suitcase, a hat, the moon, a cat, a blanket, a pair of slippers.

export const DIFF_SPOTS = {
  suitcase: { x: 0.235, y: 0.135, r: 0.090 },
  hat:      { x: 0.475, y: 0.135, r: 0.072 },
  clock:    { x: 0.665, y: 0.145, r: 0.068 },
  moon:     { x: 0.435, y: 0.335, r: 0.072 },
  signal:   { x: 0.155, y: 0.495, r: 0.068 },
  curtain:  { x: 0.525, y: 0.410, r: 0.078 },
  poster:   { x: 0.810, y: 0.350, r: 0.092 },
  lamp:     { x: 0.575, y: 0.630, r: 0.068 },
  cat:      { x: 0.845, y: 0.555, r: 0.082 },
  teacup:   { x: 0.175, y: 0.735, r: 0.068 },
  book:     { x: 0.355, y: 0.745, r: 0.072 },
  blanket:  { x: 0.815, y: 0.845, r: 0.088 },
  slippers: { x: 0.235, y: 0.925, r: 0.072 },
  bell:     { x: 0.870, y: 0.130, r: 0.065 },
};

// Seven per car, rotated so no two cars hide the same seven and every
// kind appears in exactly four cars across the run.
export const SCENES = [
  {
    id: 'dusk', name: 'Car 1 · Departure Dusk', short: 'Dusk', seconds: 95,
    land: 'hills', sky: ['#2b2a5e', '#6b4a7a', '#c96f4a'],
    wall: ['#5e2f3c', '#47222e'], trim: '#8a5a3b', blanket: '#2a9d8f',
    accent: '#ffc857', curtain: '#8e3b4f',
    diffs: ['suitcase', 'moon', 'curtain', 'poster', 'cat', 'teacup', 'slippers'],
  },
  {
    id: 'pines', name: 'Car 2 · Pine Forest', short: 'Pines', seconds: 90,
    land: 'pines', sky: ['#12263a', '#1d4258', '#2e6b6b'],
    wall: ['#274b57', '#1b3540'], trim: '#7a5a3e', blanket: '#e07a5f',
    accent: '#ffd97a', curtain: '#2e6b6b',
    diffs: ['hat', 'clock', 'signal', 'lamp', 'book', 'blanket', 'bell'],
  },
  {
    id: 'river', name: 'Car 3 · River Crossing', short: 'River', seconds: 88,
    land: 'river', sky: ['#1b2a52', '#2c4a7c', '#5a7fa8'],
    wall: ['#33566e', '#26414f'], trim: '#8a6a4a', blanket: '#c94f6d',
    accent: '#ffe9a8', curtain: '#3d5a80',
    diffs: ['suitcase', 'signal', 'poster', 'lamp', 'cat', 'book', 'slippers'],
  },
  {
    id: 'snow', name: 'Car 4 · Snowfield', short: 'Snow', seconds: 85,
    land: 'snow', sky: ['#24304f', '#42557a', '#93a8c4'],
    wall: ['#4a3358', '#372544'], trim: '#96754e', blanket: '#3aa655',
    accent: '#fff3c4', curtain: '#6b4a7a',
    diffs: ['hat', 'moon', 'curtain', 'clock', 'teacup', 'blanket', 'bell'],
  },
  {
    id: 'dunes', name: 'Car 5 · Desert Moon', short: 'Dunes', seconds: 82,
    land: 'dunes', sky: ['#2e2447', '#5c3a5e', '#b5654a'],
    wall: ['#6b3a2e', '#4f2a20'], trim: '#a87948', blanket: '#2c7a8c',
    accent: '#ffd166', curtain: '#9c4a2f',
    diffs: ['suitcase', 'clock', 'curtain', 'cat', 'teacup', 'book', 'bell'],
  },
  {
    id: 'coast', name: 'Car 6 · Coastal Line', short: 'Coast', seconds: 80,
    land: 'sea', sky: ['#16283f', '#27506e', '#4a7a94'],
    wall: ['#1f4a4a', '#163636'], trim: '#8a6a4a', blanket: '#d98e4a',
    accent: '#ffe9a8', curtain: '#2a6b6b',
    diffs: ['hat', 'signal', 'moon', 'poster', 'lamp', 'blanket', 'slippers'],
  },
  {
    id: 'pass', name: 'Car 7 · Mountain Pass', short: 'Pass', seconds: 78,
    land: 'peaks', sky: ['#1d2440', '#37456e', '#6b7fa8'],
    wall: ['#3c2f4f', '#2b2138'], trim: '#7a5a3e', blanket: '#b5533c',
    accent: '#ffd97a', curtain: '#54386e',
    diffs: ['suitcase', 'hat', 'poster', 'lamp', 'cat', 'blanket', 'slippers'],
  },
  {
    id: 'dawn', name: 'Car 8 · Last Station', short: 'Dawn', seconds: 75,
    land: 'town', sky: ['#3a3a6e', '#8a5a7a', '#e8a06b'],
    wall: ['#5e3a2e', '#452a20'], trim: '#96754e', blanket: '#4a7a9c',
    accent: '#ffe9a8', curtain: '#8e4a3b',
    diffs: ['clock', 'moon', 'signal', 'curtain', 'teacup', 'book', 'bell'],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
