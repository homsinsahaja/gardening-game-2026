// Every pixel of Sunpetal Acres, drawn on one canvas with plain 2D shapes:
// the beds, the crops at each growth stage, the gardener with her watering
// can, the season calendar, the seed and harvest inventory and the toolbelt.
import {
  VIEW, COLS, ROWS, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y,
  GARDEN_X, GARDEN_Y, PANEL_X, PANEL_W, CROPS, SEASONS, FESTIVAL_GOAL,
  cropById, seasonById,
} from './config.js';
import { TOOL_PLANT, TOOL_CAN, TOOL_HAND, TOOL_HOE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_FESTIVAL = 'festival';

function plotRect(col, row) {
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const r = plotRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return row * COLS + col;
    }
  }
  return -1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = VIEW.width;
  const H = VIEW.height;

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'left', weight = '600') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function leaf(x, y, size, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrop(plot, cx, baseY, crop) {
    const stage = plot.stage;
    const mature = crop.stagesToMature;
    const stem = crop.stem;
    if (plot.wilted) {
      ctx.strokeStyle = '#8a6d3b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 12, baseY);
      ctx.quadraticCurveTo(cx - 4, baseY - 14, cx - 10, baseY - 26);
      ctx.moveTo(cx + 10, baseY);
      ctx.quadraticCurveTo(cx + 4, baseY - 10, cx + 12, baseY - 20);
      ctx.stroke();
      text('🥀', cx, baseY - 30, 20, '#8a6d3b', 'center');
      return;
    }
    if (stage === 0) {
      ctx.fillStyle = '#5b3a1e';
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.arc(cx + dx, baseY - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    const height = stage === 1 ? 18 : stage === 2 ? 34 : 46;
    ctx.strokeStyle = stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 4, baseY - height / 2, cx, baseY - height);
    ctx.stroke();
    if (stage === 1) {
      leaf(cx - 8, baseY - 12, 9, -0.6, stem);
      leaf(cx + 8, baseY - 12, 9, 0.6, stem);
      return;
    }
    leaf(cx - 12, baseY - 18, 13, -0.7, stem);
    leaf(cx + 12, baseY - 18, 13, 0.7, stem);
    leaf(cx - 8, baseY - height + 4, 11, -0.5, stem);
    leaf(cx + 8, baseY - height + 4, 11, 0.5, stem);
    if (stage === 2) {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(cx, baseY - height - 2, 4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    // Mature: the crop's own fruit or flower, big and unmistakable.
    const top = baseY - height - 4;
    if (crop.id === 'sunpetal') {
      ctx.fillStyle = crop.petal;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 10, top + Math.sin(a) * 10, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#b56a00';
      ctx.beginPath();
      ctx.arc(cx, top, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'moonberry') {
      ctx.fillStyle = crop.petal;
      for (const [dx, dy] of [[-10, -4], [8, -8], [0, 4], [-2, -14]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, top + dy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 11, top - 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'embertomato') {
      ctx.fillStyle = crop.petal;
      for (const [dx, dy] of [[-11, -2], [10, -6], [0, 6]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, top + dy, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7ee787';
      ctx.beginPath();
      ctx.arc(cx, top - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Golden pumpkin: a fat ribbed gourd on the soil.
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 12, 22, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97e06';
      ctx.lineWidth = 2;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx * 0.4, baseY - 12, 7, 14, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
      ctx.strokeStyle = stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 26);
      ctx.quadraticCurveTo(cx + 4, baseY - 32, cx + 8, baseY - 30);
      ctx.stroke();
    }
    // A soft glow marks a ripe, harvestable crop.
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(Date.now() / 300);
    ctx.strokeStyle = '#fff7ae';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, top, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawWeed(cx, baseY) {
    ctx.strokeStyle = '#4c7a3f';
    ctx.lineWidth = 3;
    for (const dx of [-14, -4, 6, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY);
      ctx.quadraticCurveTo(cx + dx + 3, baseY - 14, cx + dx + (dx % 2 === 0 ? 8 : -6), baseY - 26);
      ctx.stroke();
    }
    text('weed!', cx, baseY - 34, 11, '#3d6b32', 'center', '700');
  }

  /** The gardener, standing at the hovered bed with her watering can in hand. */
  function drawGardener(state, hoverPlot, pointer, watering) {
    let x;
    let y;
    if (hoverPlot >= 0) {
      const r = plotRect(hoverPlot % COLS, Math.floor(hoverPlot / COLS));
      x = r.x + r.w - 26;
      y = r.y + r.h - 6;
    } else {
      x = 848;
      y = 556;
    }
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y + 34, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body: apron dress.
    ctx.fillStyle = '#5b8def';
    ctx.beginPath();
    ctx.moveTo(x - 13, y + 32);
    ctx.quadraticCurveTo(x - 16, y + 2, x, y - 2);
    ctx.quadraticCurveTo(x + 16, y + 2, x + 13, y + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    roundRect(x - 13, y + 4, 26, 24, 5);
    ctx.fill();
    // Head + straw hat.
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath();
    ctx.arc(x, y - 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 19, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 10, y - 21, 20, 3);
    // Arm + watering can, tilted while watering.
    const tilt = watering ? -0.7 : -0.15;
    ctx.save();
    ctx.translate(x + 12, y + 6);
    ctx.rotate(tilt);
    ctx.fillStyle = '#3f9e4d';
    roundRect(-2, -8, 22, 16, 5);
    ctx.fill();
    ctx.fillStyle = '#2f7d3c';
    ctx.fillRect(16, -4, 14, 4);
    ctx.fillRect(16, -4, 4, 10);
    ctx.beginPath();
    ctx.arc(31, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f7d3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, 0, 7, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
    if (watering) {
      ctx.fillStyle = '#7ec8f7';
      for (let i = 0; i < 7; i += 1) {
        const t = (Date.now() / 240 + i * 0.13) % 1;
        ctx.beginPath();
        ctx.arc(x + 30 - t * 22, y + 8 + t * 30, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (state.tool === TOOL_HAND) text('✋', x + 34, y + 16, 18, '#333', 'center');
    if (state.tool === TOOL_HOE) text('⛏', x + 34, y + 16, 18, '#333', 'center');
  }

  function drawTopBar(state, seasonDef) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(16, 12, W - 32, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#2e7d32';
    text('🌻 Sunpetal Acres', 30, 48, 26, '#2e7d32', 'left', '800');
    text(`🪙 ${state.coins} coins`, 330, 48, 20, '#7a5b00');
    const goal = Math.min(state.earned, FESTIVAL_GOAL);
    text(`Festival goal ${goal}/${FESTIVAL_GOAL}`, 500, 48, 16, '#8a5a00');
    ctx.fillStyle = '#e8dcc0';
    roundRect(500, 54, 190, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#ffb300';
    roundRect(500, 54, 190 * (goal / FESTIVAL_GOAL), 7, 3);
    ctx.fill();
    const weather = state.weather ?? { name: 'Sunny', icon: '☀' };
    text(`${weather.icon} ${weather.name}`, 730, 48, 20, '#3a5a7a');
    text(`Day ${state.day} · ${seasonDef.name}`, 880, 48, 20, '#2e7d32', 'left', '700');
    if (state.festivalWon) text(`🏆 Festival won Day ${state.festivalDay}!`, 1060, 48, 16, '#b8860b', 'left', '700');
  }

  function drawGarden(state, hoverPlot) {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const index = row * COLS + col;
        const plot = state.plots[index];
        const r = plotRect(col, row);
        // Bed frame.
        ctx.fillStyle = '#a4713a';
        roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
        ctx.fill();
        ctx.fillStyle = plot.watered ? '#5d3f22' : '#7a5230';
        roundRect(r.x, r.y, r.w, r.h, 8);
        ctx.fill();
        // Soil furrows.
        ctx.strokeStyle = 'rgba(0,0,0,0.14)';
        ctx.lineWidth = 2;
        for (let fy = 1; fy <= 3; fy += 1) {
          ctx.beginPath();
          ctx.moveTo(r.x + 10, r.y + (r.h / 4) * fy);
          ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * fy);
          ctx.stroke();
        }
        if (plot.watered) {
          ctx.fillStyle = 'rgba(126,200,247,0.35)';
          roundRect(r.x + 6, r.y + 6, r.w - 12, 12, 6);
          ctx.fill();
          text('💧', r.x + r.w - 20, r.y + 20, 14, '#7ec8f7', 'center');
        }
        const cx = r.x + r.w / 2;
        const baseY = r.y + r.h - 16;
        if (plot.weed) drawWeed(cx, baseY);
        if (plot.crop) {
          const crop = cropById(plot.crop);
          drawCrop(plot, cx, baseY, crop);
          text(`${crop.name} ${plot.stage + 1}/${crop.stagesToMature + 1}`, cx, r.y + 16, 11, '#fff', 'center', '700');
          if (plot.stage >= crop.stagesToMature && !plot.wilted) {
            text('READY!', cx, r.y + 30, 11, '#fff7ae', 'center', '800');
          }
        } else if (!plot.weed) {
          text('empty bed', cx, r.y + r.h / 2, 12, 'rgba(255,255,255,0.45)', 'center');
        }
        if (plot.wilted) text('wilted — hoe it!', cx, r.y + 30, 11, '#ffd2a8', 'center', '700');
        // Water droplets while watering.
        if (plot.waterFx > 0) {
          ctx.fillStyle = '#7ec8f7';
          for (let i = 0; i < 8; i += 1) {
            const t = ((0.8 - plot.waterFx) * 2 + i * 0.13) % 1;
            ctx.beginPath();
            ctx.arc(r.x + 20 + i * 16, r.y + 10 + t * (r.h - 20), 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (plot.sproutFx > 0) {
          ctx.save();
          ctx.globalAlpha = plot.sproutFx;
          text('✦', cx - 18, r.y + 26, 16, '#fff7ae', 'center');
          text('✦', cx + 18, r.y + 20, 12, '#fff7ae', 'center');
          ctx.restore();
        }
        if (index === hoverPlot) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
          ctx.stroke();
        }
      }
    }
  }

  function drawCalendar(state) {
    const x = PANEL_X;
    const y = 84;
    const w = PANEL_W;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    roundRect(x, y, w, 150, 12);
    ctx.fill();
    text('📅 Season Calendar', x + 14, y + 24, 16, '#2e7d32', 'left', '800');
    const cellW = 42;
    const cellH = 24;
    SEASONS.forEach((seasonDef, si) => {
      const rowY = y + 34 + si * 28;
      text(seasonDef.name, x + 14, rowY + 17, 12, si === state.seasonIndex ? '#2e7d32' : '#777', 'left', '700');
      for (let d = 1; d <= seasonDef.days; d += 1) {
        const cx = x + 80 + (d - 1) * (cellW + 4);
        const isToday = si === state.seasonIndex && d === state.dayInSeason;
        const isPast = si < state.seasonIndex || (si === state.seasonIndex && d < state.dayInSeason);
        ctx.fillStyle = isToday ? '#ffb300' : isPast ? '#cfe8c9' : '#eef3ea';
        roundRect(cx, rowY, cellW, cellH, 6);
        ctx.fill();
        if (isToday) {
          ctx.strokeStyle = '#b8860b';
          ctx.lineWidth = 2;
          roundRect(cx, rowY, cellW, cellH, 6);
          ctx.stroke();
        }
        text(String(d), cx + cellW / 2, rowY + 17, 12, isToday ? '#fff' : '#444', 'center', '700');
      }
    });
  }

  function drawInventory(state) {
    const x = PANEL_X;
    const y = 246;
    const w = PANEL_W;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    roundRect(x, y, w, 240, 12);
    ctx.fill();
    text('🎒 Seed Inventory', x + 14, y + 24, 16, '#2e7d32', 'left', '800');
    CROPS.forEach((crop, i) => {
      const rowY = y + 34 + i * 30;
      const selected = state.tool === TOOL_PLANT && state.seed === crop.id;
      if (selected) {
        ctx.fillStyle = '#fff3c4';
        roundRect(x + 8, rowY - 2, w - 16, 26, 7);
        ctx.fill();
      }
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(x + 26, rowY + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      text(`${crop.key} · ${crop.name}`, x + 40, rowY + 15, 13, '#333');
      text(`${state.seeds[crop.id] ?? 0} seeds`, x + 170, rowY + 15, 13, '#555');
      text(`${crop.seedCost}c · sells ${crop.sellPrice}c`, x + w - 14, rowY + 15, 12, '#7a5b00', 'right');
    });
    text('🧺 Harvest Basket', x + 14, y + 164, 16, '#2e7d32', 'left', '800');
    const parts = CROPS.filter((c) => (state.basket[c.id] ?? 0) > 0)
      .map((c) => `${state.basket[c.id]}× ${c.name}`);
    if (parts.length === 0) {
      text('empty — harvest ripe crops!', x + 14, y + 188, 13, '#444');
    } else {
      // Wrap the basket list so long hauls never run past the panel's edge.
      const lines = [];
      let line = '';
      for (const part of parts) {
        const next = line === '' ? part : `${line}  ·  ${part}`;
        if (ctx.measureText(next).width > w - 28 && line !== '') {
          lines.push(line);
          line = part;
        } else {
          line = next;
        }
      }
      if (line !== '') lines.push(line);
      lines.slice(0, 2).forEach((basketLine, i) => text(basketLine, x + 14, y + 188 + i * 18, 13, '#444'));
    }
    text(`Basket value ${CROPS.reduce((s, c) => s + (state.basket[c.id] ?? 0) * c.sellPrice, 0)}c — press S to sell`, x + 14, y + 230, 12, '#7a5b00');
  }

  function drawToolbelt(state, pointer) {
    const y = 576;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(16, y, 880, 128, 12);
    ctx.fill();
    const tools = [
      { id: TOOL_PLANT, label: '🌱 Plant', keys: '1–4 seeds', hint: 'Click a bed to plant the selected seed' },
      { id: TOOL_CAN, label: '💧 Watering Can', keys: 'W', hint: 'Click a crop to water it — crops only grow when watered' },
      { id: TOOL_HAND, label: '✋ Harvest', keys: 'E', hint: 'Click a ripe crop to pick it into your basket' },
      { id: TOOL_HOE, label: '⛏ Hoe', keys: 'H', hint: 'Click a weed or a wilted crop to clear the bed' },
    ];
    tools.forEach((tool, i) => {
      const bx = 30 + i * 214;
      const selected = state.tool === tool.id;
      ctx.fillStyle = selected ? '#c8e6c9' : '#f0ede4';
      roundRect(bx, y + 12, 200, 52, 10);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#2e7d32';
        ctx.lineWidth = 2.5;
        roundRect(bx, y + 12, 200, 52, 10);
        ctx.stroke();
      }
      text(tool.label, bx + 12, y + 32, 15, '#222', 'left', '700');
      text(tool.keys, bx + 12, y + 52, 12, '#666');
    });
    text('N — End day   ·   B — Seed shop   ·   S — Sell basket   ·   P — Pause   ·   M — Sound', 30, y + 92, 13, '#555');
    const active = tools.find((t) => t.id === state.tool);
    text(active ? active.hint : '', 30, y + 114, 13, '#2e7d32', 'left', '700');
    // End day + shop buttons.
    ctx.fillStyle = '#2e7d32';
    roundRect(916, y + 12, 150, 52, 10);
    ctx.fill();
    text('🌙 End Day (N)', 991, y + 44, 15, '#fff', 'center', '700');
    ctx.fillStyle = '#8d6e63';
    roundRect(916, y + 72, 150, 44, 10);
    ctx.fill();
    text('🛒 Shop (B)', 991, y + 100, 15, '#fff', 'center', '700');
  }

  function drawShop(state) {
    ctx.fillStyle = 'rgba(20,30,20,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fffdf4';
    roundRect(340, 150, 600, 400, 16);
    ctx.fill();
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    roundRect(340, 150, 600, 400, 16);
    ctx.stroke();
    text('🛒 Seed Shop', 640, 196, 26, '#2e7d32', 'center', '800');
    text(`You have ${state.coins} coins — click a row to buy one seed (B or Esc to close)`, 640, 224, 14, '#666', 'center');
    CROPS.forEach((crop, i) => {
      const rowY = 250 + i * 68;
      const canAfford = state.coins >= crop.seedCost;
      ctx.fillStyle = canAfford ? '#f4f9ec' : '#f3ecec';
      roundRect(370, rowY, 540, 56, 10);
      ctx.fill();
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(400, rowY + 28, 12, 0, Math.PI * 2);
      ctx.fill();
      text(crop.name, 424, rowY + 24, 17, '#222', 'left', '700');
      text(`${crop.blurb}  ·  grows in ${crop.seasons.map((s) => seasonById(s).name).join(' / ')}`, 424, rowY + 44, 12, '#666');
      text(`${crop.seedCost} coins`, 880, rowY + 34, 16, canAfford ? '#7a5b00' : '#b00', 'right', '700');
      text(`own ${state.seeds[crop.id] ?? 0}`, 800, rowY + 34, 12, '#777', 'right');
    });
  }

  function drawMessage(state) {
    if (!state.message || state.messageTimer <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.messageTimer);
    const w = ctx.measureText(state.message).width + 40;
    ctx.fillStyle = 'rgba(30,50,30,0.88)';
    roundRect(W / 2 - 320, 560, 640, 34, 17);
    ctx.fill();
    text(state.message, W / 2, 583, 15, '#fff', 'center', '600');
    ctx.restore();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(20,40,20,0.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fffdf4';
    roundRect(240, 110, 800, 500, 20);
    ctx.fill();
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    roundRect(240, 110, 800, 500, 20);
    ctx.stroke();
    text('🌻', 640, 200, 64, '#000', 'center');
    text('Sunpetal Acres', 640, 250, 44, '#2e7d32', 'center', '800');
    text('A little garden, four seasons, one harvest festival.', 640, 284, 17, '#555', 'center');
    const lines = [
      '🌱  Plant seeds in the beds (keys 1–4 pick the seed).',
      '💧  Water every crop, every day — dry crops stop growing,',
      '     and two dry days wilt them. Rain waters for free!',
      '✋  Harvest ripe crops into your basket, sell with S.',
      '📅  Crops grow fastest in their own season. Pumpkins love autumn.',
      '🏆  Earn 250 coins before summer ends to win the Harvest Festival!',
      '🌙  Press N to end the day. Watch out for overnight weeds!',
    ];
    lines.forEach((line, i) => text(line, 640, 330 + i * 26, 15, '#333', 'center'));
    text('Press Enter or click to start', 640, 548, 18, '#2e7d32', 'center', '700');
    if (best > 0) text(`Best harvest festival: ${best} coins earned`, 640, 578, 14, '#7a5b00', 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,40,20,0.55)';
    ctx.fillRect(0, 0, W, H);
    text('Paused', 640, 340, 44, '#fff', 'center', '800');
    text('Press P or Esc to keep gardening', 640, 384, 17, '#fff', 'center');
  }

  function drawFestival(state) {
    ctx.fillStyle = 'rgba(20,40,20,0.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8dc';
    roundRect(340, 200, 600, 300, 20);
    ctx.fill();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 3;
    roundRect(340, 200, 600, 300, 20);
    ctx.stroke();
    text('🏆', 640, 290, 56, '#000', 'center');
    text('Harvest Festival!', 640, 340, 36, '#b8860b', 'center', '800');
    text(`You earned 250 coins by Day ${state.festivalDay} —`, 640, 384, 16, '#444', 'center');
    text('the village is feasting on your garden tonight.', 640, 408, 16, '#444', 'center');
    text(`Coins: ${state.coins}   ·   Earned: ${state.earned}`, 640, 448, 15, '#7a5b00', 'center', '700');
    text('Press Enter to keep growing', 640, 482, 15, '#2e7d32', 'center', '700');
  }

  function draw(state, view) {
    const seasonDef = SEASONS[state.seasonIndex];
    // Sky and grass, tinted by the season.
    ctx.fillStyle = seasonDef.sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = seasonDef.grass;
    ctx.fillRect(0, 76, W, H - 76);
    // A few drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const cloudX = (Date.now() / 60) % (W + 300) - 150;
    for (const [cx, cy, cw] of [[cloudX, 30, 90], [cloudX + 420, 44, 70], [cloudX + 800, 24, 110]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawTopBar(state, seasonDef);
    drawGarden(state, view.hoverPlot);
    drawCalendar(state);
    drawInventory(state);
    drawToolbelt(state, view.pointer);
    drawGardener(state, view.hoverPlot, view.pointer, view.watering);
    drawMessage(state);
    if (state.shopOpen) drawShop(state);
    if (view.screen === SCREEN_TITLE) drawTitle(state, view.best);
    else if (view.screen === SCREEN_PAUSED) drawPaused();
    else if (view.screen === SCREEN_FESTIVAL) drawFestival(state);
  }

  return { draw, plotAtPoint };
}
