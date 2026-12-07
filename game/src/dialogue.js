// dialogue.js — the dialogue box: who is speaking, and wrapping their line
// so it always fits the painted box. One clear job: text, no game rules.
export function splitSpeaker(line) {
  const colon = line.indexOf(':');
  if (colon > 0 && colon < 24) {
    return { speaker: line.slice(0, colon), text: line.slice(colon + 1).trim() };
  }
  return { speaker: '', text: line };
}

// Wrap `text` into lines that fit `maxWidth` in the given canvas context.
export function wrapDialogue(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// The inventory hint line: what the selected item is for, or a gentle nudge.
export function inventoryHint(selectedItemName) {
  if (selectedItemName) return `Holding: ${selectedItemName} — click a hotspot to use it.`;
  return 'Click an item to hold it, then click where it belongs. Tab cycles hotspots.';
}
