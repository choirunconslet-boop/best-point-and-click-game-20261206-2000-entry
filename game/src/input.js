// input.js — mouse and keyboard: hovering a hotspot, clicking it, holding an
// inventory item, Tab-cycling. One clear job: turning events into game calls.
import { HOTSPOTS } from './config.js';
import { activateHotspot, selectInventorySlot, clearSelection, restartGame } from './state.js';
import { ensureAudio, playClick } from './audio.js';

const INVENTORY_SLOTS = { x: 150, y: 654, size: 52, gap: 10 };

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function hotspotAt(point) {
  for (const hot of HOTSPOTS) {
    if (
      point.x >= hot.x && point.x <= hot.x + hot.w &&
      point.y >= hot.y && point.y <= hot.y + hot.h
    ) {
      return hot;
    }
  }
  return null;
}

function inventorySlotAt(point) {
  if (point.y < INVENTORY_SLOTS.y || point.y > INVENTORY_SLOTS.y + INVENTORY_SLOTS.size) return -1;
  const rel = point.x - INVENTORY_SLOTS.x;
  if (rel < 0) return -1;
  const slot = Math.floor(rel / (INVENTORY_SLOTS.size + INVENTORY_SLOTS.gap));
  if (slot > 5) return -1;
  if (rel % (INVENTORY_SLOTS.size + INVENTORY_SLOTS.gap) > INVENTORY_SLOTS.size) return -1;
  return slot;
}

export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const hot = hotspotAt(point);
    state.hovered = hot ? hot.id : null;
    canvas.style.cursor = hot || inventorySlotAt(point) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.hovered = null;
  });

  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const point = canvasPoint(canvas, event);
    const slot = inventorySlotAt(point);
    if (slot >= 0) {
      selectInventorySlot(state, slot);
      return;
    }
    const hot = hotspotAt(point);
    if (hot) {
      state.focusedHotspot = HOTSPOTS.findIndex((h) => h.id === hot.id);
      activateHotspot(state, hot.id);
      return;
    }
    clearSelection(state);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      ensureAudio();
      playClick();
      state.focusedHotspot = (state.focusedHotspot + 1) % HOTSPOTS.length;
      state.hovered = HOTSPOTS[state.focusedHotspot].id;
      return;
    }
    if (event.key === 'Enter') {
      ensureAudio();
      activateHotspot(state, HOTSPOTS[state.focusedHotspot].id);
      return;
    }
    if (event.key === 'Escape') {
      clearSelection(state);
      state.hovered = null;
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.ended) restartGame(state);
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= 6) {
      ensureAudio();
      selectInventorySlot(state, digit - 1);
    }
  });
}
