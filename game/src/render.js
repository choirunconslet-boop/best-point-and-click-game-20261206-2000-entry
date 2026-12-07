// render.js — the painted cottage: every wall, window, character and glow is
// drawn in code on one canvas, so the screenshots are renders of this file.
// One clear job: drawing, no game rules.
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SCENE_BOTTOM,
  DIALOGUE_TOP,
  DIALOGUE_BOTTOM,
  INVENTORY_TOP,
  HOTSPOTS,
  ITEMS,
} from './config.js';
import { splitSpeaker, wrapDialogue, inventoryHint } from './dialogue.js';

// Fixed grain, so every render of the same state paints the same picture.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const grainRand = mulberry32(7);
const GRAIN = Array.from({ length: 420 }, () => ({
  x: grainRand() * CANVAS_WIDTH,
  y: grainRand() * SCENE_BOTTOM,
  r: 0.6 + grainRand() * 1.8,
  a: 0.03 + grainRand() * 0.05,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallAndFloor(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#3a2f4d');
  wall.addColorStop(0.55, '#5c4636');
  wall.addColorStop(1, '#4a3527');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_BOTTOM);
  // Wainscot.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(0, 470, CANVAS_WIDTH, 86);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(0, 466, CANVAS_WIDTH, 6);
  // Wooden floor.
  const floor = ctx.createLinearGradient(0, 470, 0, SCENE_BOTTOM);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#4a2f1c');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, CANVAS_WIDTH, SCENE_BOTTOM - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 478 + i * 12;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // Warm lamplight wash once the lamp burns; dawn wash at the ending.
  if (state.lampLit || state.ended) {
    const glow = ctx.createRadialGradient(545, 260, 40, 545, 260, 560);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.34)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_BOTTOM);
  }
  if (state.ended) {
    const dawn = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
    dawn.addColorStop(0, 'rgba(255, 214, 130, 0.28)');
    dawn.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_BOTTOM);
  }
}

function drawWindow(ctx, state) {
  const x = 700;
  const y = 90;
  const w = 150;
  const h = 190;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  if (state.ended) {
    sky.addColorStop(0, '#ffd98a');
    sky.addColorStop(0.6, '#ff9d5c');
    sky.addColorStop(1, '#e86a4a');
  } else if (state.lampLit) {
    sky.addColorStop(0, '#2c2350');
    sky.addColorStop(0.6, '#b45a4a');
    sky.addColorStop(1, '#e08a4a');
  } else {
    sky.addColorStop(0, '#171233');
    sky.addColorStop(0.6, '#3a2350');
    sky.addColorStop(1, '#6a3a52');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars before dawn.
  if (!state.ended) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    [[720, 110], [760, 130], [800, 105], [735, 160], [820, 150], [780, 95]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(725, 125, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#171233';
    ctx.beginPath();
    ctx.arc(732, 121, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(775, 235, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea.
  ctx.fillStyle = state.ended ? '#c96a4a' : '#1d2a4a';
  ctx.fillRect(x, y + h - 42, w, 42);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 28);
  ctx.lineTo(x + 60, y + h - 28);
  ctx.moveTo(x + 80, y + h - 16);
  ctx.lineTo(x + 140, y + h - 16);
  ctx.stroke();
  // Beam of the great lamp, once lit, sweeping the sea.
  if (state.lampLit || state.ended) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + h - 40);
    ctx.lineTo(x + w - 20, y + h - 40);
    ctx.lineTo(x + w + 30, y + h + 4);
    ctx.lineTo(x - 30, y + h + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Frame.
  ctx.strokeStyle = '#2c1d12';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 8, y + h, w + 16, 10);
}

function drawDoor(ctx) {
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(60, 300, 110, 240);
  ctx.strokeStyle = '#2c1d12';
  ctx.lineWidth = 6;
  ctx.strokeRect(60, 300, 110, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(74, 316, 82, 90);
  ctx.strokeRect(74, 420, 82, 90);
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(152, 420, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9c9a8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', 115, 530);
}

function drawShelf(ctx, state) {
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(110, 285, 170, 12);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(110, 297, 8, 10);
  ctx.fillRect(272, 297, 8, 10);
  // Jars and a book.
  ctx.fillStyle = '#7a6a9a';
  ctx.fillRect(130, 245, 26, 40);
  ctx.fillStyle = '#9a7a5a';
  ctx.fillRect(165, 255, 22, 30);
  ctx.fillStyle = '#5c6a4a';
  ctx.fillRect(235, 250, 24, 35);
  if (!state.oilTaken) drawOilCanIcon(ctx, 198, 252, 1);
}

function drawOilCanIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.moveTo(4, 26);
  ctx.lineTo(4, 12);
  ctx.lineTo(12, 4);
  ctx.lineTo(26, 4);
  ctx.lineTo(30, 12);
  ctx.lineTo(30, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5514';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 10);
  ctx.lineTo(40, 2);
  ctx.lineTo(42, 8);
  ctx.lineTo(32, 16);
  ctx.closePath();
  ctx.fillStyle = '#c98a2e';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a5514';
  ctx.fillRect(14, 0, 8, 6);
  ctx.restore();
}

function drawFireplace(ctx, state) {
  // Stone fireplace on the right, mantel above it.
  ctx.fillStyle = '#6a6a72';
  ctx.fillRect(850, 280, 150, 190);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(850, 320 + i * 40);
    ctx.lineTo(1000, 320 + i * 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(880, 380, 90, 90);
  // Fire glow in the hearth.
  const fire = ctx.createRadialGradient(925, 440, 8, 925, 440, 70);
  fire.addColorStop(0, 'rgba(255, 170, 60, 0.85)');
  fire.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = fire;
  ctx.fillRect(860, 370, 130, 100);
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.moveTo(905, 465);
  ctx.quadraticCurveTo(915, 420, 925, 440);
  ctx.quadraticCurveTo(935, 420, 945, 465);
  ctx.closePath();
  ctx.fill();
  // Mantel shelf with the matchbox.
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(845, 270, 160, 12);
  ctx.fillStyle = '#4a3527';
  ctx.fillRect(855, 250, 12, 20);
  ctx.fillStyle = '#7a5c3e';
  ctx.fillRect(960, 246, 26, 24);
  if (!state.matchesTaken) {
    ctx.fillStyle = '#d84a35';
    ctx.fillRect(895, 248, 34, 22);
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(899, 252, 26, 14);
    ctx.fillStyle = '#d84a35';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 912, 262);
  }
}

function drawLantern(ctx, state) {
  // Chain from the ceiling.
  ctx.strokeStyle = '#2c1d12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(545, 0);
  ctx.lineTo(545, 150);
  ctx.stroke();
  // Glow halo when lit.
  if (state.lampLit) {
    const halo = ctx.createRadialGradient(545, 255, 20, 545, 255, 190);
    halo.addColorStop(0, 'rgba(255, 205, 100, 0.9)');
    halo.addColorStop(0.5, 'rgba(255, 180, 80, 0.35)');
    halo.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(545, 255, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass body.
  ctx.fillStyle = '#8a6a1e';
  ctx.beginPath();
  ctx.moveTo(520, 150);
  ctx.lineTo(570, 150);
  ctx.lineTo(578, 168);
  ctx.lineTo(512, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#3a3a44';
  ctx.fillRect(518, 168, 54, 120);
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 5;
  ctx.strokeRect(518, 168, 54, 120);
  ctx.beginPath();
  ctx.moveTo(518, 168);
  ctx.lineTo(545, 210);
  ctx.lineTo(572, 168);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(518, 288);
  ctx.lineTo(545, 246);
  ctx.lineTo(572, 288);
  ctx.stroke();
  ctx.fillStyle = '#8a6a1e';
  ctx.fillRect(512, 288, 66, 14);
  ctx.fillRect(532, 302, 26, 12);
  // Flame.
  if (state.lampLit) {
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.moveTo(545, 200);
    ctx.quadraticCurveTo(560, 235, 545, 275);
    ctx.quadraticCurveTo(530, 235, 545, 200);
    ctx.fill();
    ctx.fillStyle = '#ff8a2e';
    ctx.beginPath();
    ctx.moveTo(545, 225);
    ctx.quadraticCurveTo(555, 250, 545, 272);
    ctx.quadraticCurveTo(535, 250, 545, 225);
    ctx.fill();
  }
  // Oil level line when filled but unlit.
  if (state.lampFilled && !state.lampLit) {
    ctx.fillStyle = 'rgba(201, 138, 46, 0.8)';
    ctx.fillRect(520, 262, 50, 24);
  }
}

function drawChest(ctx, state) {
  const x = 1010;
  const y = 380;
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, x, y, 190, 150, 10);
  ctx.fill();
  ctx.strokeStyle = '#3a2818';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#2c2c30';
  ctx.fillRect(x + 30, y, 12, 150);
  ctx.fillRect(x + 148, y, 12, 150);
  ctx.fillRect(x, y + 18, 190, 10);
  if (state.chestOpen) {
    // Open lid, leaning back over the chest, logbook glowing inside.
    ctx.fillStyle = '#7a4e28';
    ctx.save();
    ctx.translate(x + 95, y + 6);
    ctx.rotate(-0.35);
    ctx.fillRect(-95, -64, 190, 60);
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x + 40, y + 60, 110, 60);
    ctx.fillStyle = '#7a5c3e';
    ctx.fillRect(x + 62, y + 72, 66, 36);
    ctx.strokeStyle = '#f4ead0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 70, y + 82);
    ctx.lineTo(x + 120, y + 82);
    ctx.moveTo(x + 70, y + 92);
    ctx.lineTo(x + 120, y + 92);
    ctx.moveTo(x + 70, y + 102);
    ctx.lineTo(x + 108, y + 102);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(x + 95, y + 30, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2818';
    ctx.beginPath();
    ctx.arc(x + 95, y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRug(ctx, state) {
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 505, 125, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 505, 105, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 505, 70, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The glint of the hidden key, once the lamplight finds it.
  if (state.keyRevealed && !state.inventory.includes('brassKey')) {
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 240);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(590, 488);
    ctx.lineTo(596, 500);
    ctx.lineTo(608, 500);
    ctx.lineTo(599, 507);
    ctx.lineTo(602, 519);
    ctx.lineTo(590, 512);
    ctx.lineTo(578, 519);
    ctx.lineTo(581, 507);
    ctx.lineTo(572, 500);
    ctx.lineTo(584, 500);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawPip(ctx, state) {
  const x = 300;
  const y = 420;
  // Body: a grey tabby loaf.
  ctx.fillStyle = '#8a8a92';
  ctx.beginPath();
  ctx.ellipse(x + 55, y + 75, 52, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 30 + i * 22, y + 48);
    ctx.lineTo(x + 30 + i * 22, y + 100);
    ctx.stroke();
  }
  // Head with ears.
  ctx.fillStyle = '#8a8a92';
  ctx.beginPath();
  ctx.arc(x + 55, y + 38, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 22);
  ctx.lineTo(x + 38, y - 2);
  ctx.lineTo(x + 50, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 60, y + 16);
  ctx.lineTo(x + 72, y - 2);
  ctx.lineTo(x + 78, y + 22);
  ctx.closePath();
  ctx.fill();
  // Face.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + 45, y + 34, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 65, y + 34, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d84a6a';
  ctx.beginPath();
  ctx.moveTo(x + 51, y + 46);
  ctx.lineTo(x + 59, y + 46);
  ctx.lineTo(x + 55, y + 51);
  ctx.closePath();
  ctx.fill();
  // Tail, curled, tip flicking when talked to recently.
  const wag = state.pipChats > 0 ? Math.sin(Date.now() / 160) * 8 : 0;
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 105, y + 85);
  ctx.quadraticCurveTo(x + 130, y + 70 + wag, x + 122, y + 45 + wag);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawMira(ctx, state) {
  // Mira, the keeper: long coat, red scarf, hair in a bun. She reads by
  // silhouette — dark coat against the warm wall, one bright scarf.
  const x = 655;
  const y = 300;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 30, y + 218, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#2e3a4a';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 70);
  ctx.lineTo(x + 52, y + 70);
  ctx.lineTo(x + 62, y + 205);
  ctx.lineTo(x - 2, y + 205);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2634';
  ctx.fillRect(x + 26, y + 70, 8, 135);
  // Arms: one resting, one toward the lamp when it is dark.
  ctx.strokeStyle = '#2e3a4a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 85);
  ctx.lineTo(x - 6, y + 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 85);
  ctx.lineTo(state.lampLit ? x + 44 : x + 30, state.lampLit ? y + 150 : y + 130);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Head and bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 30, y + 42, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(x + 30, y + 34, 23, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 30, y + 12, 10, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf — the one bright note.
  ctx.fillStyle = '#c23a2e';
  ctx.fillRect(x + 8, y + 62, 44, 12);
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 70);
  ctx.lineTo(x + 58, y + 105);
  ctx.lineTo(x + 48, y + 108);
  ctx.lineTo(x + 40, y + 74);
  ctx.closePath();
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(x + 6, y + 205, 18, 14);
  ctx.fillRect(x + 36, y + 205, 18, 14);
  // Name tag.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x - 4, y + 232, 68, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MIRA', x + 30, y + 247);
}

function drawItemIcon(ctx, id, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'oilCan') {
    drawOilCanIcon(ctx, 0, 0, 1);
  } else if (id === 'matches') {
    ctx.fillStyle = '#d84a35';
    ctx.fillRect(2, 6, 34, 24);
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(6, 10, 26, 16);
    ctx.fillStyle = '#d84a35';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 19, 21);
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#e8c15a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(12, 16, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, 16);
    ctx.lineTo(38, 16);
    ctx.moveTo(32, 16);
    ctx.lineTo(32, 24);
    ctx.moveTo(38, 16);
    ctx.lineTo(38, 24);
    ctx.stroke();
  } else if (id === 'logbook') {
    ctx.fillStyle = '#7a5c3e';
    ctx.fillRect(4, 2, 30, 34);
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(8, 6, 22, 26);
    ctx.strokeStyle = '#7a5c3e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.lineTo(26, 12);
    ctx.moveTo(12, 18);
    ctx.lineTo(26, 18);
    ctx.moveTo(12, 24);
    ctx.lineTo(22, 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDialogueBox(ctx, state) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_WIDTH, DIALOGUE_BOTTOM - DIALOGUE_TOP);
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_WIDTH, 2);
  const { speaker, text } = splitSpeaker(state.dialogue);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8c15a';
  if (speaker) ctx.fillText(`${speaker}:`, 28, DIALOGUE_TOP + 28);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f4ead0';
  const startX = speaker ? 110 : 28;
  const lines = wrapDialogue(ctx, text, CANVAS_WIDTH - startX - 28);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, startX, DIALOGUE_TOP + 28 + i * 22);
  });
  // Hover hint, right side.
  if (state.hovered) {
    const hot = HOTSPOTS.find((h) => h.id === state.hovered);
    if (hot) {
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#c9b48a';
      ctx.fillText(hot.hint, CANVAS_WIDTH - 28, DIALOGUE_TOP + 28);
      ctx.textAlign = 'left';
    }
  }
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_TOP);
  ctx.fillStyle = '#e8c15a';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_WIDTH, 2);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 28, INVENTORY_TOP + 28);
  const slotSize = 52;
  const gap = 10;
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * (slotSize + gap);
    const y = INVENTORY_TOP + 14;
    ctx.fillStyle = state.selected === state.inventory[i] ? '#4a3410' : '#2c2016';
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === state.inventory[i] ? '#e8c15a' : '#5a4028';
    ctx.lineWidth = state.selected === state.inventory[i] ? 3 : 2;
    ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(ctx, id, x + 6, y + 8, 1);
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#f4ead0';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + slotSize / 2, y + slotSize - 6);
      ctx.textAlign = 'left';
    } else {
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#5a4a38';
      ctx.textAlign = 'center';
      ctx.fillText(`${i + 1}`, x + slotSize / 2, y + slotSize / 2 + 4);
      ctx.textAlign = 'left';
    }
  }
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  const selectedName = state.selected ? ITEMS[state.selected].name : null;
  ctx.fillText(inventoryHint(selectedName), 560, INVENTORY_TOP + 28);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7a62';
  ctx.fillText('Mouse: click  •  Keys: Tab cycle, Enter use, 1–6 hold item, R restart', 560, INVENTORY_TOP + 52);
}

function drawHotspotMarkers(ctx, state, timeMs) {
  const pulse = 0.7 + 0.3 * Math.sin(timeMs / 350);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  for (const hot of HOTSPOTS) {
    const isHot = state.hovered === hot.id || HOTSPOTS[state.focusedHotspot].id === hot.id;
    const label = hot.id === 'chest' && state.chestOpen ? 'Open Chest' : hot.label;
    const alpha = isHot ? 1 : Math.max(pulse, 0.85);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(hot.marker.x, hot.marker.y, isHot ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(hot.marker.x, hot.marker.y, 3, 0, Math.PI * 2);
    ctx.fill();
    // Label pill — hidden once the game is over, so it never collides with
    // the ending banner; the dots stay, marking the hotspots.
    if (!state.ended) {
      const labelWidth = ctx.measureText(label).width + 18;
      const lx = Math.max(4, Math.min(CANVAS_WIDTH - labelWidth - 4, hot.marker.x - labelWidth / 2));
      const ly = hot.marker.y - 30;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
      roundRect(ctx, lx, ly, labelWidth, 22, 9);
      ctx.fill();
      ctx.strokeStyle = isHot ? '#e8c15a' : 'rgba(232, 193, 90, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#f4ead0';
      ctx.fillText(label, lx + labelWidth / 2, ly + 15);
    }
    ctx.restore();
  }
  ctx.textAlign = 'left';
}

function drawEndingBanner(ctx, state) {
  if (!state.ended) return;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(0, 120, CANVAS_WIDTH, 130);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', CANVAS_WIDTH / 2, 168);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#f4ead0';
  ctx.fillText('Mira reads the logbook as dawn breaks over the Grey Gull.', CANVAS_WIDTH / 2, 203);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  ctx.fillText('Press R to play again', CANVAS_WIDTH / 2, 232);
  ctx.textAlign = 'left';
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.75)';
  roundRect(ctx, 380, 8, 520, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LANTERN KEEPER’S LAST NIGHT', 640, 37);
  ctx.textAlign = 'left';
}

// The one frame function: paints the whole game for this state and time.
export function renderGame(ctx, state, timeMs) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawWallAndFloor(ctx, state);
  drawWindow(ctx, state);
  drawDoor(ctx);
  drawShelf(ctx, state);
  drawFireplace(ctx, state);
  drawRug(ctx, state);
  drawPip(ctx, state);
  drawLantern(ctx, state);
  drawChest(ctx, state);
  drawMira(ctx, state);
  drawTitle(ctx);
  // Painted grain over the scene.
  ctx.fillStyle = '#000';
  for (const dot of GRAIN) {
    ctx.globalAlpha = dot.a;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHotspotMarkers(ctx, state, timeMs);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawEndingBanner(ctx, state);
}
