// main.js — boot: one canvas, one state, one loop. The game runs entirely
// from its own files, offline, with keyboard and mouse.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGameState } from './state.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';
import { applyShotPreset, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = createGameState();
attachInput(canvas, state);

// Screenshot presets (?shot=start|lit|dawn) stage a real playable state.
const shot = shotFromUrl();
const appliedShot = shot ? applyShotPreset(state, shot) : null;
if (appliedShot) document.title = `Lantern Keeper — ${appliedShot}`;

function frame(timeMs) {
  renderGame(ctx, state, timeMs);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
