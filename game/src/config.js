// config.js — the world of "The Lantern Keeper's Last Night": hotspot layout,
// items, and every line of dialogue. One clear job: data, no logic.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const SCENE_BOTTOM = 556;
export const DIALOGUE_TOP = 560;
export const DIALOGUE_BOTTOM = 636;
export const INVENTORY_TOP = 640;

// Items the player can carry. Each has an id, a name, a short verb line, and
// the colour its little painted icon is drawn in.
export const ITEMS = {
  oilCan: {
    id: 'oilCan',
    name: 'Oil Can',
    verb: 'Pour the lamp oil',
    color: '#c98a2e',
    blurb: 'A dented brass oil can, still half full.',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    verb: 'Strike a match',
    color: '#d84a35',
    blurb: 'A box of long matches, dry as bone.',
  },
  brassKey: {
    id: 'brassKey',
    name: 'Brass Key',
    verb: 'Unlock something',
    color: '#e8c15a',
    blurb: 'A small brass key, warm from the lamplight.',
  },
  logbook: {
    id: 'logbook',
    name: 'Logbook',
    verb: 'Read the logbook',
    color: '#7a5c3e',
    blurb: 'Forty years of storms, in one careful hand.',
  },
};

// Hotspots: painted places in the cottage the player can click. x/y/w/h are in
// canvas pixels; label is painted next to the hotspot; hint is the cursor line.
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Brass Lantern',
    hint: 'The great lamp — dark, and dry',
    x: 470, y: 150, w: 150, h: 210,
    marker: { x: 545, y: 255 },
  },
  {
    id: 'shelf',
    label: 'Oil Can',
    hint: 'Something glints on the shelf',
    x: 120, y: 170, w: 150, h: 120,
    marker: { x: 195, y: 225 },
  },
  {
    id: 'mantel',
    label: 'Matchbox',
    hint: 'Matches on the mantelpiece',
    x: 860, y: 190, w: 130, h: 90,
    marker: { x: 925, y: 235 },
  },
  {
    id: 'chest',
    label: 'Locked Chest',
    hint: 'An old sea chest, locked tight',
    x: 1010, y: 380, w: 190, h: 150,
    marker: { x: 1105, y: 450 },
  },
  {
    id: 'rug',
    label: 'Worn Rug',
    hint: 'A rug, frayed at the edges',
    x: 520, y: 470, w: 240, h: 70,
    marker: { x: 560, y: 510 },
  },
  {
    id: 'pip',
    label: 'Pip the Cat',
    hint: 'Talk to Pip',
    x: 300, y: 420, w: 110, h: 110,
    marker: { x: 415, y: 495 },
  },
  {
    id: 'window',
    label: 'Window',
    hint: 'Look out at the sea',
    x: 700, y: 90, w: 150, h: 190,
    marker: { x: 775, y: 180 },
  },
  {
    id: 'door',
    label: 'Door',
    hint: 'The door to the lamp room',
    x: 60, y: 300, w: 110, h: 240,
    marker: { x: 115, y: 415 },
  },
];

// Pip the cat remembers what the player has done. One line per stage of the
// story, so talking to him twice is never the same twice.
export const PIP_LINES = [
  'Pip blinks slowly. "Mrrp." (Translation: the lamp is dark, Mira.)',
  'Pip sniffs the oil can and sneezes. "Mrrp!" (Translation: hurry up.)',
  'Pip bats at the matchbox. "Mrrp." (Translation: fire. Now. Please.)',
  'Pip watches the lamp fill. "Mrrp..." (Translation: almost there.)',
  'Pip stares at the lamplight, pupils wide. "Mrrp!" (Translation: light!)',
  'Pip paws at the rug, where something glints. "Mrrp! Mrrp!"',
  'Pip curls up by the open chest, purring. "Mrrp." (Translation: we did it.)',
];

export const INTRO_LINE =
  'Mira: "One last night, Pip. Fill the lamp, light it, and the ships come home."';

export const ENDING_LINE =
  'Mira: "There she burns. Forty years, Pip — and the light still finds the sea."';

export const HINTS = {
  lanternDry: 'Mira: "The lamp is dry as a bone. It needs oil before any flame."',
  lanternFilled: 'Mira: "Full of oil now. One struck match and she will burn."',
  lanternLit: 'Mira: "Look at her burn! The whole room wakes up."',
  chestLocked: 'Mira: "Locked. Father kept the key somewhere in this room..."',
  chestOpen: 'Mira: "The logbook. Forty years of storms, in his handwriting."',
  windowDark: 'Mira: "Black sea, black sky. No ship can find us while the lamp is dark."',
  windowLit: 'Mira: "The beam is out there now, turning. They will see it."',
  doorShut: 'Mira: "The lamp room stairs. Not until the lamp burns — I will not climb in the dark."',
  rugDark: 'Mira: "Just an old rug. Nothing under it but dust... probably."',
  rugGlint: 'Mira: "Wait — something glints under the rug, in the lamplight!"',
  oilTaken: 'Mira: "Oil can, check. Heavy. Good — the lamp drinks a lot."',
  matchesTaken: 'Mira: "Matches, check. Dry ones. The damp ones are no use to anyone."',
  keyTaken: 'Mira: "The brass key! It was under the rug all along. Clever, Father."',
  wrongItem: 'Mira: "That will not help here. Think, Mira — what does this need?"',
  alreadyHave: 'Mira: "Already in my pocket."',
};
