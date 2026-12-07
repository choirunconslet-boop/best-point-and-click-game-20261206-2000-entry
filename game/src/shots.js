// shots.js — screenshot presets: `?shot=start`, `?shot=lit` or `?shot=dawn`
// put the game into a real, playable state for a screenshot, using only the
// game's own rules and dialogue. One clear job: staging shots, no new art.
import { HINTS, PIP_LINES, ENDING_LINE } from './config.js';

function grant(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function applyShotPreset(state, shot) {
  if (shot === 'start') {
    // The cover: Mira has just picked up the oil and the matches, the lamp is
    // still dark, and the inventory strip already holds two objects.
    state.oilTaken = true;
    state.matchesTaken = true;
    grant(state, 'oilCan');
    grant(state, 'matches');
    state.selected = 'oilCan';
    state.stage = 2;
    state.dialogue =
      'Mira: "Oil and matches. Now — fill the lamp, strike a light, and the ships come home."';
    return 'start';
  }
  if (shot === 'lit') {
    // Mid-game: the lamp burns, the rug glints, Pip has something to say.
    state.oilTaken = true;
    state.matchesTaken = true;
    state.lampFilled = true;
    state.lampLit = true;
    state.keyRevealed = true;
    grant(state, 'matches');
    grant(state, 'brassKey');
    state.selected = 'brassKey';
    state.stage = 5;
    state.dialogue = PIP_LINES[5];
    return 'lit';
  }
  if (shot === 'dawn') {
    // The ending: chest open, logbook found, dawn breaking through the window.
    state.oilTaken = true;
    state.matchesTaken = true;
    state.lampFilled = true;
    state.lampLit = true;
    state.keyRevealed = true;
    state.chestOpen = true;
    state.ended = true;
    grant(state, 'logbook');
    grant(state, 'brassKey');
    state.selected = null;
    state.stage = 6;
    state.dialogue = ENDING_LINE;
    return 'dawn';
  }
  return null;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export { HINTS };
