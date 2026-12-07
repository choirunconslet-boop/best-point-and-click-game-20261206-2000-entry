// state.js — the puzzle itself: what the player carries, what stage the
// story is in, and what every click does. One clear job: rules, no drawing.
import { HINTS, INTRO_LINE, PIP_LINES, ENDING_LINE } from './config.js';
import {
  playClick,
  playPickup,
  playPour,
  playStrike,
  playIgnite,
  playUnlock,
  playSuccess,
  playMeow,
} from './audio.js';

// Story stages: 0 dark and dry, 1 oil carried, 2 matches carried, 3 lamp
// filled, 4 lamp lit, 5 key found, 6 chest open (ending).
export function createGameState() {
  return {
    stage: 0,
    inventory: [],
    selected: null,
    dialogue: INTRO_LINE,
    speaker: 'Mira',
    lampFilled: false,
    lampLit: false,
    chestOpen: false,
    keyRevealed: false,
    oilTaken: false,
    matchesTaken: false,
    ended: false,
    pipChats: 0,
    hovered: null,
    focusedHotspot: 0,
    moves: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function setDialogue(state, text) {
  state.dialogue = text;
}

function advanceStage(state, stage) {
  if (stage > state.stage) state.stage = stage;
}

function useOilOnLamp(state) {
  if (state.lampFilled) {
    setDialogue(state, HINTS.lanternFilled);
    return;
  }
  state.lampFilled = true;
  state.selected = null;
  advanceStage(state, 3);
  playPour();
  setDialogue(state, 'Mira: "There — oil in the lamp. Now a flame, before the dark settles."');
}

function useMatchesOnLamp(state) {
  if (!state.lampFilled) {
    setDialogue(state, 'Mira: "A match in a dry lamp is just a burnt finger. Oil first."');
    return;
  }
  if (state.lampLit) {
    setDialogue(state, HINTS.lanternLit);
    return;
  }
  state.lampLit = true;
  state.keyRevealed = true;
  state.selected = null;
  advanceStage(state, 4);
  playStrike();
  playIgnite();
  setDialogue(state, 'Mira: "She burns! Oh — look, Pip, the light catches something under the rug!"');
}

function takeOilCan(state) {
  if (state.oilTaken) {
    setDialogue(state, HINTS.alreadyHave);
    return;
  }
  state.oilTaken = true;
  addItem(state, 'oilCan');
  advanceStage(state, 1);
  playPickup();
  setDialogue(state, HINTS.oilTaken);
}

function takeMatches(state) {
  if (state.matchesTaken) {
    setDialogue(state, HINTS.alreadyHave);
    return;
  }
  state.matchesTaken = true;
  addItem(state, 'matches');
  advanceStage(state, Math.max(state.stage, 2));
  playPickup();
  setDialogue(state, HINTS.matchesTaken);
}

function openChest(state) {
  if (state.chestOpen) {
    setDialogue(state, HINTS.chestOpen);
    return;
  }
  if (state.selected === 'brassKey') {
    state.chestOpen = true;
    state.selected = null;
    addItem(state, 'logbook');
    advanceStage(state, 6);
    state.ended = true;
    playUnlock();
    playSuccess();
    setDialogue(state, ENDING_LINE);
    return;
  }
  playClick();
  setDialogue(state, HINTS.chestLocked);
}

function checkRug(state) {
  if (state.keyRevealed && !hasItem(state, 'brassKey')) {
    addItem(state, 'brassKey');
    advanceStage(state, 5);
    playPickup();
    setDialogue(state, HINTS.keyTaken);
    return;
  }
  if (hasItem(state, 'brassKey')) {
    setDialogue(state, 'Mira: "The key is safe in my pocket now."');
    return;
  }
  setDialogue(state, state.lampLit ? HINTS.rugGlint : HINTS.rugDark);
}

function talkToPip(state) {
  state.pipChats += 1;
  playMeow();
  const line = PIP_LINES[Math.min(state.stage, PIP_LINES.length - 1)];
  setDialogue(state, line);
}

function lookAtWindow(state) {
  setDialogue(state, state.lampLit || state.ended ? HINTS.windowLit : HINTS.windowDark);
}

function lookAtDoor(state) {
  setDialogue(state, HINTS.doorShut);
}

function lookAtLantern(state) {
  if (state.lampLit) setDialogue(state, HINTS.lanternLit);
  else if (state.lampFilled) setDialogue(state, HINTS.lanternFilled);
  else setDialogue(state, HINTS.lanternDry);
}

// The one entry point for a click on a hotspot. `selected` is the id of the
// inventory item the player is holding, or null for a plain look.
export function activateHotspot(state, hotspotId) {
  state.moves += 1;
  const selected = state.selected;
  if (selected) {
    if (hotspotId === 'lantern' && selected === 'oilCan') return useOilOnLamp(state);
    if (hotspotId === 'lantern' && selected === 'matches') return useMatchesOnLamp(state);
    if (hotspotId === 'chest' && selected === 'brassKey') return openChest(state);
    if (hotspotId === 'chest') return openChest(state);
    playClick();
    setDialogue(state, HINTS.wrongItem);
    return;
  }
  switch (hotspotId) {
    case 'shelf': return takeOilCan(state);
    case 'mantel': return takeMatches(state);
    case 'lantern': return lookAtLantern(state);
    case 'chest': return openChest(state);
    case 'rug': return checkRug(state);
    case 'pip': return talkToPip(state);
    case 'window': return lookAtWindow(state);
    case 'door': return lookAtDoor(state);
    default: return undefined;
  }
}

export function selectInventorySlot(state, index) {
  const id = state.inventory[index];
  if (!id) return;
  state.selected = state.selected === id ? null : id;
  playClick();
}

export function clearSelection(state) {
  state.selected = null;
}

export function restartGame(state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  setDialogue(state, INTRO_LINE);
}
