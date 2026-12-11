import { Language } from '../i18n/translations';
import { PartId } from './parts';
import { SimState } from './physics';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawWorkshopCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sim: SimState,
  lang: Language
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, w, h);

  // Subtle background grid
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.2)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Sand Mold Block
  const moldX = 275;
  const moldY = 195;
  const moldW = 550;
  const moldH = 260;

  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(moldX, moldY, moldW, moldH, 12);
  ctx.fill();
  ctx.stroke();

  // Sand speckles
  ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
  for (let i = 0; i < 70; i++) {
    ctx.fillRect(moldX + ((i * 73) % (moldW - 12)), moldY + ((i * 41) % (moldH - 12)), 3, 3);
  }

  // Gating System (Basin, Sprue, Filter Print, Sprue Well/Sump, Angled Runner, Riser)
  const basin: Box = { x: moldX + 36, y: moldY, w: 80, h: 32 };
  const sprue: Box = { x: moldX + 64, y: moldY + 32, w: 24, h: 120 };
  const filterBox: Box = { x: moldX + 46, y: moldY + 150, w: 60, h: 18 };
  const wellBox: Box = { x: moldX + 48, y: moldY + 168, w: 56, h: 66 };
  const cavityBox: Box = { x: moldX + 212, y: moldY + 46, w: 248, h: 174 };
  const riser: Box = { x: moldX + 474, y: moldY, w: 24, h: 110 };
  const riserConnector: Box = { x: moldX + 450, y: moldY + 90, w: 48, h: 20 };

  // Empty dark X-ray gating channels
  ctx.fillStyle = '#0f172a';
  [basin, sprue, filterBox, wellBox, riser, riserConnector].forEach((r) => {
    ctx.fillRect(r.x, r.y, r.w, r.h);
  });

  // Angled Runner (not 90 degrees! Wells up from Sprue Well to Valve Gate)
  ctx.beginPath();
  ctx.moveTo(wellBox.x + wellBox.w - 4, wellBox.y + 22);
  ctx.lineTo(cavityBox.x + 12, moldY + 162);
  ctx.lineTo(cavityBox.x + 12, moldY + 186);
  ctx.lineTo(wellBox.x + wellBox.w - 4, wellBox.y + 48);
  ctx.closePath();
  ctx.fill();

  // Draw the selected Yoshitake valve cavity (outer silhouette) as empty dark X-ray
  ctx.save();
  buildPartOuterPath(ctx, sim.partId, cavityBox);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Fill gating channels with molten metal
  const metalColor = sim.phase === 'inspection' ? '#d97706' : '#f59e0b';
  ctx.fillStyle = metalColor;

  const bFillH = Math.min(basin.h, (sim.basinLevel / 100) * basin.h);
  if (bFillH > 0) {
    ctx.fillRect(basin.x, basin.y + basin.h - bFillH, basin.w, bFillH);
  }

  if (sim.basinLevel > 5 || sim.wellLevel > 0 || sim.cavityFill > 0) {
    ctx.fillRect(sprue.x, sprue.y, sprue.w, sprue.h);
  }

  // Fill Sprue Well (แอ่งพักน้ำโลหะด้านล่าง) from bottom up
  if (sim.wellLevel > 0) {
    const wFillH = (sim.wellLevel / 100) * wellBox.h;
    ctx.fillStyle = metalColor;
    ctx.fillRect(wellBox.x, wellBox.y + wellBox.h - wFillH, wellBox.w, wFillH);
  }

  // Once wellLevel >= 40%, molten metal wells upward into the angled runner!
  if (sim.wellLevel >= 40 || sim.cavityFill > 0) {
    ctx.fillStyle = metalColor;
    ctx.beginPath();
    ctx.moveTo(wellBox.x + wellBox.w - 4, wellBox.y + 22);
    ctx.lineTo(cavityBox.x + 12, moldY + 162);
    ctx.lineTo(cavityBox.x + 12, moldY + 186);
    ctx.lineTo(wellBox.x + wellBox.w - 4, wellBox.y + 48);
    ctx.closePath();
    ctx.fill();
  }

  // Draw Ceramic Foam Filter disc (porous grey SiC foam) at sprue base
  drawCeramicFilter(ctx, filterBox, sim.filterSlagTrapped, lang);

  // Fill the selected Yoshitake part cavity clipped to its real blueprint silhouette
  if (sim.cavityFill > 0) {
    ctx.save();
    buildPartOuterPath(ctx, sim.partId, cavityBox);
    ctx.clip();
    const fillH = (sim.cavityFill / 100) * cavityBox.h;
    ctx.fillStyle = metalColor;
    ctx.fillRect(cavityBox.x, cavityBox.y + cavityBox.h - fillH, cavityBox.w, fillH);
    ctx.restore();
  }

  // Riser fill when > 85%
  if (sim.cavityFill > 85) {
    ctx.fillStyle = metalColor;
    ctx.fillRect(riserConnector.x, riserConnector.y, riserConnector.w, riserConnector.h);
    const rPct = (sim.cavityFill - 85) / 15;
    const rH = rPct * riser.h;
    ctx.fillRect(riser.x, riser.y + riser.h - rH, riser.w, rH);
  }

  // Overflow splash if basin > 102%
  if (sim.basinLevel > 102 && sim.phase === 'workshop') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(basin.x - 16, basin.y - 4, 18, 12);
    ctx.fillRect(basin.x + basin.w - 2, basin.y - 4, 18, 12);
  }

  // Draw Resin Sand Core (ไส้แบบเรซิ่นผสม) ON TOP of the metal cavity so hollow core is clearly visible!
  drawResinCore(ctx, sim.partId, cavityBox);

  // X-Ray Defect Markers inside Cavity
  sim.defects.forEach((d) => {
    const dx = cavityBox.x + d.nx * cavityBox.w;
    const dy = cavityBox.y + d.ny * cavityBox.h;
    if (d.type === 'gas') {
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'dross') {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'coldShut') {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dx - 14, dy);
      ctx.lineTo(dx + 14, dy + 6);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(dx - 5, dy - 5, 10, 10);
    }
  });

  // Draw Ladle (Left side) — always visible in workshop so user can preheat, skim, and tilt continuously
  if (sim.phase === 'workshop') {
    drawLadleAndStream(ctx, sim, basin, bFillH);
  }

  // Blueprint & Part Labels
  ctx.font = '600 13px "Noto Sans Thai", "Noto Sans JP", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.fillText(
    lang === 'th' ? 'อ่างเท (Basin)' : '湯口 (Basin)',
    basin.x + basin.w / 2,
    moldY - 10
  );
  ctx.fillText(
    lang === 'th' ? 'ช่องระบาย (Riser)' : '押湯 (Riser)',
    riser.x + riser.w / 2,
    moldY - 10
  );

  const partTitles: Record<PartId, string> = {
    gd30: 'GD-30 (25A) — 95 × 80.5 mm',
    al150: 'AL-150 (20A) — H 87.5 × Ø45 mm (Wall 2.5–3 mm)',
    af5b1: 'AF-5B-1 (40A) — H 69 × Ø72 mm (Bore Ø27→Ø37)',
  };
  ctx.fillStyle = '#fde68a';
  ctx.fillText(partTitles[sim.partId], cavityBox.x + cavityBox.w / 2, moldY + moldH - 12);

  // Dimension callout on top-right
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText(`CAC406 : ${Math.round(sim.temperature)} °C`, w - 20, 28);
}

function drawCeramicFilter(
  ctx: CanvasRenderingContext2D,
  box: Box,
  slagTrapped: number,
  lang: Language
) {
  ctx.save();
  // Grey ceramic foam body
  ctx.fillStyle = '#64748b';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 3);
  ctx.fill();
  ctx.stroke();

  // Porous honeycomb dots matching the real ceramic foam filter photo
  ctx.fillStyle = '#1e293b';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      const px = box.x + 6 + col * 6 + (row % 2) * 2.5;
      const py = box.y + 4 + row * 5;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Trapped slag particles resting on top of the filter
  if (slagTrapped > 2) {
    const count = Math.min(8, Math.ceil((slagTrapped / 100) * 8));
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(box.x + 8 + i * 6.5, box.y - 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Label pointing to filter
  ctx.font = '600 11px "Noto Sans Thai", "Noto Sans JP", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'left';
  ctx.fillText(
    lang === 'th' ? 'ฟิลเตอร์' : 'フィルター',
    box.x + box.w + 6,
    box.y + 13
  );
  ctx.restore();
}

function drawLadleAndStream(
  ctx: CanvasRenderingContext2D,
  sim: SimState,
  basin: Box,
  bFillH: number
) {
  const ladleX = 165;
  const ladleY = 165 - (sim.ladleHeight / 100) * 105;
  const rad = (sim.tiltAngle * Math.PI) / 180;

  // Preheat glow behind ladle
  if (sim.preheated) {
    ctx.save();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
    ctx.beginPath();
    ctx.arc(ladleX, ladleY, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(ladleX, ladleY);
  ctx.rotate(rad);

  // Ladle shell
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = sim.preheated ? '#fb923c' : '#94a3b8';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-62, -48, 112, 92, [4, 4, 22, 22]);
  ctx.fill();
  ctx.stroke();

  // Molten metal inside ladle
  const mH = (sim.ladleMetal / 100) * 70;
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-55, 36 - mH, 98, mH);

  // Floating slag chunks proportional to slagRemaining
  if (sim.slagRemaining > 0 && sim.ladleMetal > 5) {
    const chunks = Math.ceil((sim.slagRemaining / 100) * 6);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    for (let i = 0; i < chunks; i++) {
      const sx = -42 + i * 16;
      const sy = 36 - mH;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Pouring stream
  if (sim.tiltAngle >= 12 && sim.ladleMetal > 0) {
    const spoutX = ladleX + Math.cos(rad) * 50 + Math.sin(rad) * 34;
    const spoutY = ladleY + Math.sin(rad) * 50 - Math.cos(rad) * 34;
    const targetX = basin.x + basin.w * 0.5;
    const targetY = basin.y + basin.h - bFillH;

    const streamWidth = Math.max(4, ((sim.tiltAngle - 12) / 63) * 14);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = streamWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(spoutX + 45, spoutY + 12, targetX, targetY);
    ctx.stroke();
  }
}

/**
 * Outer casting silhouettes based on the 3 uploaded Yoshitake blueprints
 */
function buildPartOuterPath(ctx: CanvasRenderingContext2D, partId: PartId, box: Box) {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  ctx.beginPath();

  if (partId === 'gd30') {
    // GD-30 (25A Body): 95mm wide x 80.5mm tall with left/right Rc1 ports, top bonnet, bottom Ø56 boss
    const w = 220;
    const h = 162;
    const x0 = cx - w / 2;
    const y0 = cy - h / 2;
    // Start top-left of bonnet neck
    ctx.moveTo(cx - 56, y0);
    ctx.lineTo(cx + 56, y0);
    ctx.lineTo(cx + 56, y0 + 26);
    ctx.lineTo(cx + 68, y0 + 38);
    // Right Rc1 port
    ctx.lineTo(x0 + w, y0 + 38);
    ctx.lineTo(x0 + w, y0 + 118);
    ctx.lineTo(cx + 68, y0 + 118);
    // Bottom Ø56 boss
    ctx.lineTo(cx + 68, y0 + h);
    ctx.lineTo(cx - 68, y0 + h);
    ctx.lineTo(cx - 68, y0 + 118);
    // Left Rc1 port
    ctx.lineTo(x0, y0 + 118);
    ctx.lineTo(x0, y0 + 38);
    ctx.lineTo(cx - 68, y0 + 38);
    ctx.lineTo(cx - 56, y0 + 26);
    ctx.closePath();
  } else if (partId === 'al150') {
    // AL-150 (20A Spring Case): 87.5mm tall, Ø24 top neck, Ø45 lower body, Ø35 right port
    const yTop = box.y + 6;
    const yBot = box.y + box.h - 6;
    ctx.moveTo(cx - 30, yTop);
    ctx.lineTo(cx + 22, yTop);
    ctx.lineTo(cx + 22, yTop + 42);
    ctx.lineTo(cx + 38, yTop + 58);
    // Side port Ø35
    ctx.lineTo(cx + 95, yTop + 62);
    ctx.lineTo(cx + 95, yTop + 132);
    ctx.lineTo(cx + 56, yTop + 132);
    ctx.lineTo(cx + 56, yBot);
    // Bottom Ø45 base
    ctx.lineTo(cx - 58, yBot);
    ctx.lineTo(cx - 58, yTop + 82);
    ctx.lineTo(cx - 38, yTop + 56);
    ctx.lineTo(cx - 30, yTop + 42);
    ctx.closePath();
  } else {
    // AF-5B-1 (40A Valve Seat): 69mm tall, stepped Ø27/47/52/66/72/62.5
    const yTop = box.y + 10;
    const yBot = box.y + box.h - 10;
    ctx.moveTo(cx - 46, yTop);
    ctx.lineTo(cx + 46, yTop);
    ctx.lineTo(cx + 46, yTop + 16);
    ctx.lineTo(cx + 60, yTop + 16);
    ctx.lineTo(cx + 60, yTop + 42);
    ctx.lineTo(cx + 84, yTop + 42);
    ctx.lineTo(cx + 84, yTop + 88);
    ctx.lineTo(cx + 72, yTop + 88);
    ctx.lineTo(cx + 72, yBot);
    ctx.lineTo(cx - 72, yBot);
    ctx.lineTo(cx - 72, yTop + 88);
    ctx.lineTo(cx - 84, yTop + 88);
    ctx.lineTo(cx - 84, yTop + 42);
    ctx.lineTo(cx - 60, yTop + 42);
    ctx.lineTo(cx - 60, yTop + 16);
    ctx.lineTo(cx - 46, yTop + 16);
    ctx.closePath();
  }
}

/**
 * Draws the hollow Resin-Bonded Sand Core (ไส้แบบเรซิ่นผสม) inside each valve casting
 */
function drawResinCore(ctx: CanvasRenderingContext2D, partId: PartId, box: Box) {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;

  ctx.save();
  ctx.beginPath();

  if (partId === 'gd30') {
    // S-shaped internal core connecting left port -> Ø22.5 valve seat -> right port + top bonnet bore
    const y0 = cy - 81;
    // Left port core + upper chamber
    ctx.moveTo(cx - 114, y0 + 50);
    ctx.lineTo(cx - 32, y0 + 50);
    ctx.lineTo(cx - 32, y0 - 4);
    ctx.lineTo(cx + 32, y0 - 4);
    ctx.lineTo(cx + 32, y0 + 58);
    ctx.lineTo(cx + 114, y0 + 58);
    ctx.lineTo(cx + 114, y0 + 106);
    ctx.lineTo(cx + 22, y0 + 106);
    // S-curve dip through Ø22.5 center seat
    ctx.lineTo(cx + 22, y0 + 132);
    ctx.lineTo(cx - 28, y0 + 132);
    ctx.lineTo(cx - 28, y0 + 96);
    ctx.lineTo(cx - 114, y0 + 96);
    ctx.closePath();
  } else if (partId === 'al150') {
    // L/T-shaped internal core leaving thin 2.5–3mm walls around Ø26/Ø32.5/Ø21
    const yTop = box.y + 6;
    const yBot = box.y + box.h - 6;
    ctx.moveTo(cx - 14, yTop - 4);
    ctx.lineTo(cx + 8, yTop - 4);
    ctx.lineTo(cx + 8, yTop + 56);
    ctx.lineTo(cx + 26, yTop + 72);
    ctx.lineTo(cx + 100, yTop + 76);
    ctx.lineTo(cx + 100, yTop + 118);
    ctx.lineTo(cx + 40, yTop + 118);
    ctx.lineTo(cx + 40, yBot - 12);
    ctx.lineTo(cx - 42, yBot - 12);
    ctx.lineTo(cx - 42, yTop + 82);
    ctx.lineTo(cx - 22, yTop + 60);
    ctx.lineTo(cx - 14, yTop + 42);
    ctx.closePath();
  } else {
    // AF-5B-1: Central tapered cylindrical resin core (Ø27 top -> Ø37 bottom)
    const yTop = box.y + 10;
    const yBot = box.y + box.h - 10;
    ctx.moveTo(cx - 24, yTop - 4);
    ctx.lineTo(cx + 24, yTop - 4);
    ctx.lineTo(cx + 24, yTop + 26);
    ctx.lineTo(cx + 36, yBot - 18);
    ctx.lineTo(cx + 36, yBot + 4);
    ctx.lineTo(cx - 36, yBot + 4);
    ctx.lineTo(cx - 36, yBot - 18);
    ctx.lineTo(cx - 24, yTop + 26);
    ctx.closePath();
  }

  // Distinct Resin-bonded Sand Core color & hatch
  ctx.fillStyle = '#d6b48a';
  ctx.fill();
  ctx.clip();

  ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
  ctx.lineWidth = 2;
  for (let i = -box.h; i < box.w + box.h; i += 10) {
    ctx.beginPath();
    ctx.moveTo(box.x + i, box.y);
    ctx.lineTo(box.x + i - box.h, box.y + box.h);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outline around resin core
  ctx.save();
  ctx.beginPath();
  if (partId === 'gd30') {
    const y0 = cy - 81;
    ctx.moveTo(cx - 114, y0 + 50);
    ctx.lineTo(cx - 32, y0 + 50);
    ctx.lineTo(cx - 32, y0 - 4);
    ctx.lineTo(cx + 32, y0 - 4);
    ctx.lineTo(cx + 32, y0 + 58);
    ctx.lineTo(cx + 114, y0 + 58);
    ctx.lineTo(cx + 114, y0 + 106);
    ctx.lineTo(cx + 22, y0 + 106);
    ctx.lineTo(cx + 22, y0 + 132);
    ctx.lineTo(cx - 28, y0 + 132);
    ctx.lineTo(cx - 28, y0 + 96);
    ctx.lineTo(cx - 114, y0 + 96);
    ctx.closePath();
  } else if (partId === 'al150') {
    const yTop = box.y + 6;
    const yBot = box.y + box.h - 6;
    ctx.moveTo(cx - 14, yTop - 4);
    ctx.lineTo(cx + 8, yTop - 4);
    ctx.lineTo(cx + 8, yTop + 56);
    ctx.lineTo(cx + 26, yTop + 72);
    ctx.lineTo(cx + 100, yTop + 76);
    ctx.lineTo(cx + 100, yTop + 118);
    ctx.lineTo(cx + 40, yTop + 118);
    ctx.lineTo(cx + 40, yBot - 12);
    ctx.lineTo(cx - 42, yBot - 12);
    ctx.lineTo(cx - 42, yTop + 82);
    ctx.lineTo(cx - 22, yTop + 60);
    ctx.lineTo(cx - 14, yTop + 42);
    ctx.closePath();
  } else {
    const yTop = box.y + 10;
    const yBot = box.y + box.h - 10;
    ctx.moveTo(cx - 24, yTop - 4);
    ctx.lineTo(cx + 24, yTop - 4);
    ctx.lineTo(cx + 24, yTop + 26);
    ctx.lineTo(cx + 36, yBot - 18);
    ctx.lineTo(cx + 36, yBot + 4);
    ctx.lineTo(cx - 36, yBot + 4);
    ctx.lineTo(cx - 36, yBot - 18);
    ctx.lineTo(cx - 24, yTop + 26);
    ctx.closePath();
  }
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
