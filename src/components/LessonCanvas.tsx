import { useEffect, useRef } from 'react';
import { Language, LessonChapter } from '../i18n/translations';

interface LessonCanvasProps {
  scene: LessonChapter['scene'];
  progress: number; // 0 to 1
  isPlaying: boolean;
  language: Language;
}

export function LessonCanvas({ scene, progress, isPlaying, language }: LessonCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId = 0;
    let tick = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (isPlaying) {
        tick += 0.04;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background dark industrial grid
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (scene === 'intro') {
        drawIntroScene(ctx, w, h, progress, tick, language);
      } else if (scene === 'prep') {
        drawPrepScene(ctx, w, h, progress, tick, language);
      } else if (scene === 'temp') {
        drawTempScene(ctx, w, h, progress, tick, language);
      } else if (scene === 'pouring') {
        drawPouringScene(ctx, w, h, progress, tick, language);
      } else if (scene === 'defects') {
        drawDefectsScene(ctx, w, h, progress, tick, language);
      }

      if (isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [scene, progress, isPlaying, language]);

  return (
    <canvas
      ref={canvasRef}
      width={960}
      height={500}
      className="h-full w-full rounded-xl object-contain"
    />
  );
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = '#f8fafc',
  size = 16,
  align: CanvasTextAlign = 'center'
) {
  ctx.save();
  ctx.font = `600 ${size}px "Noto Sans Thai", "Noto Sans JP", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawIntroScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  tick: number,
  lang: Language
) {
  // Draw glowing CAC406 Valve Body cutaway
  const cx = w * 0.5;
  const cy = h * 0.5;

  const glow = 0.6 + 0.4 * Math.sin(tick * 2);
  ctx.save();
  ctx.shadowColor = `rgba(245, 158, 11, ${glow * 0.5})`;
  ctx.shadowBlur = 30;

  // Valve outer bronze body
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;

  // Main horizontal pipe + flanges
  ctx.beginPath();
  ctx.roundRect(cx - 170, cy - 45, 340, 90, 12);
  ctx.fill();
  ctx.stroke();

  // Left & Right flanges
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(cx - 190, cy - 85, 28, 170, 6);
  ctx.roundRect(cx + 162, cy - 85, 28, 170, 6);
  ctx.fill();
  ctx.stroke();

  // Top bonnet neck
  ctx.beginPath();
  ctx.roundRect(cx - 60, cy - 120, 120, 80, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Internal pressure flow arrows
  const flowOffset = (tick * 45) % 80;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    const ax = cx - 120 + ((i * 90 + flowOffset + 240) % 240);
    ctx.beginPath();
    ctx.moveTo(ax, cy);
    ctx.lineTo(ax + 30, cy);
    ctx.lineTo(ax + 22, cy - 7);
    ctx.moveTo(ax + 30, cy);
    ctx.lineTo(ax + 22, cy + 7);
    ctx.stroke();
  }

  // Badge
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 210, 36, 420, 56, 12);
  ctx.fill();
  ctx.stroke();

  drawLabel(
    ctx,
    lang === 'th'
      ? 'CAC406 (BC6) — งานวาล์วและข้อต่อทนแรงดันสูง'
      : 'CAC406 (BC6) — 耐圧バルブ・継手鋳物',
    cx,
    70,
    '#fde68a',
    20
  );

  // Bottom callout
  const alpha = Math.min(1, progress * 2.5);
  ctx.globalAlpha = alpha;
  drawLabel(
    ctx,
    lang === 'th'
      ? 'ต้องไร้รูพรุน • ไร้ตะกรันฝังใน • ผ่านการทดสอบแรงดัน 100%'
      : '鋳巣ゼロ・ノロ噛みゼロ・耐圧リーク検査100%合格が必須',
    cx,
    h - 45,
    '#7dd3fc',
    18
  );
  ctx.globalAlpha = 1;
}

function drawPrepScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  tick: number,
  lang: Language
) {
  // Left side: Preheat Ladle (Moisture removal)
  const lx = w * 0.27;
  const ly = h * 0.58;

  // Flame under ladle
  const flameH = 26 + Math.sin(tick * 5) * 6;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(lx - 35, ly + 85);
  ctx.quadraticCurveTo(lx, ly + 85 - flameH * 1.6, lx + 35, ly + 85);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly + 85);
  ctx.quadraticCurveTo(lx, ly + 85 - flameH, lx + 18, ly + 85);
  ctx.fill();

  // Ladle body
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(lx - 65, ly - 55, 130, 115, [4, 4, 24, 24]);
  ctx.fill();
  ctx.stroke();

  // Heat waves rising
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.7)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    const waveY = ly - 75 - ((tick * 25 + i * 15) % 40);
    ctx.beginPath();
    ctx.arc(lx + i * 25, waveY, 6, 0, Math.PI);
    ctx.stroke();
  }

  drawLabel(
    ctx,
    lang === 'th' ? '1. อุ่นทัพพีให้แห้งสนิท' : '1. 取鍋の予熱・乾燥',
    lx,
    90,
    '#fdba74',
    20
  );
  drawLabel(
    ctx,
    lang === 'th' ? 'ไล่ความชื้น ป้องกันแก๊สระเบิด' : '水分を除去しガス欠陥を防止',
    lx,
    h - 45,
    '#cbd5e1',
    15
  );

  // Right side: Slag Skimming
  const rx = w * 0.72;
  const ry = h * 0.58;

  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rx - 80, ry - 55, 160, 115, [4, 4, 24, 24]);
  ctx.fill();
  ctx.stroke();

  // Molten metal inside
  const metalGrad = ctx.createLinearGradient(0, ry - 30, 0, ry + 50);
  metalGrad.addColorStop(0, '#fbbf24');
  metalGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = metalGrad;
  ctx.fillRect(rx - 72, ry - 30, 144, 78);

  // Animated slag chunks being pushed right
  const skimShift = Math.min(1, (progress * 1.4) % 1);
  const paddleX = rx - 60 + skimShift * 120;

  // Remaining slag on surface
  ctx.fillStyle = '#334155';
  for (let i = 0; i < 6; i++) {
    const sx = rx - 55 + i * 22;
    if (sx > paddleX) {
      ctx.beginPath();
      ctx.ellipse(sx, ry - 30, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Skimmer rod
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(paddleX, ry - 35);
  ctx.lineTo(paddleX + 55, ry - 95);
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(paddleX - 8, ry - 40, 16, 16);

  drawLabel(
    ctx,
    lang === 'th' ? '2. กวาดขี้ตะกรัน (Slag)' : '2. 除滓作業（スラグ除去）',
    rx,
    90,
    '#fde047',
    20
  );
  drawLabel(
    ctx,
    lang === 'th' ? 'กวาดผิวน้ำโลหะให้สะอาดก่อนเท' : '溶湯表面のノロを完全に除去',
    rx,
    h - 45,
    '#cbd5e1',
    15
  );
}

function drawTempScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  _h: number,
  _progress: number,
  tick: number,
  lang: Language
) {
  const cols = [
    {
      x: w * 0.2,
      temp: '> 1,220 °C',
      color: '#ef4444',
      label: lang === 'th' ? 'ร้อนเกินไป' : '高温過多',
      desc: lang === 'th' ? 'ควันสังกะสี + รูพรุนแก๊ส' : '亜鉛揮発・ガス吸収',
      status: 'bad',
    },
    {
      x: w * 0.5,
      temp: '1,120 – 1,200 °C',
      color: '#22c55e',
      label: lang === 'th' ? 'ช่วงมาตรฐาน CAC406' : '適正注湯温度',
      desc: lang === 'th' ? 'ไหลตัวดี เนื้อโลหะแน่น' : '流動性良好・緻密組織',
      status: 'good',
    },
    {
      x: w * 0.8,
      temp: '< 1,100 °C',
      color: '#3b82f6',
      label: lang === 'th' ? 'เย็นเกินไป' : '低温すぎ',
      desc: lang === 'th' ? 'หนืด แข็งตัวไว หล่อไม่เต็ม' : '湯回り不良・湯境発生',
      status: 'cold',
    },
  ];

  cols.forEach((c) => {
    // Card
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = c.status === 'good' ? 4 : 2;
    ctx.beginPath();
    ctx.roundRect(c.x - 125, 65, 250, 355, 16);
    ctx.fill();
    ctx.stroke();

    drawLabel(ctx, c.label, c.x, 105, c.color, 19);
    drawLabel(ctx, c.temp, c.x, 140, '#f8fafc', 22);

    // Molten pool circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, 255, 65, 0, Math.PI * 2);
    ctx.fillStyle = c.status === 'bad' ? '#fb923c' : c.status === 'good' ? '#f59e0b' : '#b45309';
    ctx.fill();
    ctx.clip();

    if (c.status === 'bad') {
      // Gas bubbles rising
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 8; i++) {
        const bx = c.x - 40 + ((i * 23) % 80);
        const by = 310 - ((tick * 40 + i * 18) % 110);
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (c.status === 'cold') {
      // Solidifying crust
      ctx.fillStyle = '#475569';
      ctx.fillRect(c.x - 65, 190, 130, 35);
      ctx.fillRect(c.x - 65, 290, 130, 35);
    } else {
      // Smooth shimmer
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x, 255, 42 + Math.sin(tick * 2) * 4, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    drawLabel(ctx, c.desc, c.x, 380, '#e2e8f0', 15);
  });
}

function drawPouringScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  _h: number,
  _progress: number,
  tick: number,
  lang: Language
) {
  // Left: BAD (High drop, splashing, air) | Right: GOOD (Low drop, full basin, laminar)
  const panels = [
    {
      x: w * 0.26,
      good: false,
      title: lang === 'th' ? '✗ ผิดวิธี: ยกสูง / อ่างเทพร่อง' : '✗ NG: 高い位置・湯口切れ',
      color: '#ef4444',
    },
    {
      x: w * 0.74,
      good: true,
      title: lang === 'th' ? '✓ ถูกวิธี: ชิดรูเท / เต็มอ่างเท' : '✓ OK: 低位置・湯口満杯',
      color: '#22c55e',
    },
  ];

  panels.forEach((p) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(p.x - 195, 40, 390, 420, 14);
    ctx.fill();
    ctx.stroke();

    drawLabel(ctx, p.title, p.x, 78, p.color, 18);

    // Sand mold block
    ctx.fillStyle = '#78350f';
    ctx.fillRect(p.x - 130, 265, 260, 165);

    // Sprue + Runner + Cavity cutout
    ctx.fillStyle = '#0f172a';
    // Basin
    ctx.fillRect(p.x - 75, 265, 50, 26);
    // Sprue
    ctx.fillRect(p.x - 58, 291, 18, 95);
    // Runner & Cavity
    ctx.fillRect(p.x - 58, 370, 145, 20);
    ctx.fillRect(p.x + 30, 325, 70, 75);

    // Ladle position
    const ladleY = p.good ? 210 : 125;
    const ladleX = p.x - 95;
    ctx.save();
    ctx.translate(ladleX, ladleY);
    ctx.rotate(0.45);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-35, -30, 60, 50);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-28, -22, 48, 36);
    ctx.restore();

    // Stream
    const spoutX = ladleX + 35;
    const spoutY = ladleY + 8;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = p.good ? 9 : 6;
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    if (p.good) {
      ctx.lineTo(p.x - 49, 275);
    } else {
      const wobble = Math.sin(tick * 12) * 5;
      ctx.lineTo(p.x - 49 + wobble, 285);
    }
    ctx.stroke();

    // Basin & Cavity fill
    ctx.fillStyle = '#f59e0b';
    if (p.good) {
      ctx.fillRect(p.x - 74, 270, 48, 21); // Full basin
      ctx.fillRect(p.x - 58, 291, 18, 95);
      ctx.fillRect(p.x - 58, 370, 145, 20);
      ctx.fillRect(p.x + 30, 340, 70, 60);
    } else {
      ctx.fillRect(p.x - 70, 283, 40, 8); // Low basin
      ctx.fillRect(p.x - 56, 291, 14, 95);
      ctx.fillRect(p.x - 56, 370, 140, 20);
      ctx.fillRect(p.x + 30, 355, 70, 45);
      // Air bubbles & splash
      ctx.fillStyle = '#38bdf8';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(p.x + 40 + i * 14, 375 + Math.sin(tick * 6 + i) * 8, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function drawDefectsScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  _progress: number,
  tick: number,
  lang: Language
) {
  const items = [
    {
      x: w * 0.14,
      title: lang === 'th' ? 'ตะกรันฝังใน' : 'ノロ噛み',
      sub: 'Dross',
      color: '#a855f7',
      draw: (cx: number, cy: number) => {
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 8, 9, 0, Math.PI * 2);
        ctx.arc(cx + 15, cy + 10, 7, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    {
      x: w * 0.38,
      title: lang === 'th' ? 'รูพรุนแก๊ส' : 'ガス欠陥',
      sub: 'Gas Porosity',
      color: '#38bdf8',
      draw: (cx: number, cy: number) => {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(cx - 22 + i * 11, cy + ((i % 2) * 16 - 8), 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      },
    },
    {
      x: w * 0.62,
      title: lang === 'th' ? 'รอยต่อเย็น' : '湯境',
      sub: 'Cold Shut',
      color: '#60a5fa',
      draw: (cx: number, cy: number) => {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy - 18);
        ctx.quadraticCurveTo(cx, cy + 5, cx + 32, cy - 8);
        ctx.stroke();
      },
    },
    {
      x: w * 0.86,
      title: lang === 'th' ? 'ทรายแบบพัง' : '砂噛み',
      sub: 'Sand Erosion',
      color: '#f97316',
      draw: (cx: number, cy: number) => {
        ctx.fillStyle = '#92400e';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(cx - 25 + i * 9, cy + (i % 3) * 8 - 10, 6, 6);
        }
      },
    },
  ];

  drawLabel(
    ctx,
    lang === 'th' ? '4 จุดบกพร่องหลักจากการเทไม่ถูกวิธี' : '誤った注湯による4大鋳造欠陥',
    w * 0.5,
    60,
    '#fde68a',
    22
  );

  items.forEach((it) => {
    const cy = h * 0.52;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(it.x - 95, 105, 190, 290, 14);
    ctx.fill();
    ctx.stroke();

    // Metal sample block
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(it.x - 50, cy - 45, 100, 90, 10);
    ctx.fill();

    it.draw(it.x, cy);

    // Pulse highlight
    ctx.strokeStyle = it.color;
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(tick * 3);
    ctx.lineWidth = 2;
    ctx.strokeRect(it.x - 54, cy - 49, 108, 98);
    ctx.globalAlpha = 1;

    drawLabel(ctx, it.title, it.x, 150, it.color, 18);
    drawLabel(ctx, it.sub, it.x, 360, '#94a3b8', 14);
  });
}
