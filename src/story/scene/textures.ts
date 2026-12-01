import * as THREE from 'three';

/**
 * 🖨️ التصميمات اللي "بتتطبع" على المطبوعات في الـ 3D.
 * كل تصميم مرسوم بـ Canvas عادي — عدّل الكلام والألوان من هنا.
 */

const PINK = '#E2268F';
const PINK_DEEP = '#8E1A5A';
const TEAL = '#22B5AF';
const INK = '#16161A';
const PAPER = '#F4F2F3';
const FONT = 'Alexandria, "Readex Pro", system-ui, sans-serif';

/** شكل الـ M زي اللوجو بالظبط (على مربع 100×100) */
const M_PATH = 'M30 70 V44 Q30 32 41 32 Q47 32 50 39 Q53 32 59 32 Q70 32 70 44 V70';

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function makeTexture(width: number, height: number, draw: Draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const paint = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.direction = 'rtl';
    draw(ctx, width, height);
    texture.needsUpdate = true;
  };
  paint();
  // الخط العربي ممكن يتأخر في التحميل → نرسم تاني أول ما يجهز
  document.fonts?.ready.then(paint);
  return texture;
}

/** اللوجو: دايرة + M + نقطة */
function drawMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, circle = PINK, ink = '#fff') {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 100, size / 100);
  if (circle) {
    ctx.fillStyle = circle;
    ctx.beginPath();
    ctx.arc(50, 50, 50, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(M_PATH));
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(50, 61, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function latin(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, weight = 600, spacing = 0.25) {
  ctx.save();
  ctx.direction = 'ltr';
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // letterSpacing مش مدعوم في كل المتصفحات → نرسم حرف حرف
  const chars = text.split('');
  const widths = chars.map((char) => ctx.measureText(char).width + size * spacing);
  const total = widths.reduce((sum, value) => sum + value, 0) - size * spacing;
  let cursor = x - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[index];
  });
  ctx.restore();
}

function halftone(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, gap = 18) {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = gap / 2; y < h; y += gap) {
    for (let x = gap / 2; x < w; x += gap) {
      const r = 1.6 * (1 - y / h) + 0.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function createKitTextures() {
  return {
    /** وش العلبة */
    boxFront: makeTexture(640, 480, (ctx, w, h) => {
      ctx.fillStyle = PINK;
      ctx.fillRect(0, 0, w, h);
      halftone(ctx, w, h, 'rgba(255,255,255,0.12)');
      drawMark(ctx, w / 2, h * 0.42, 150, '#fff', PINK);
      latin(ctx, 'MERCADO', w / 2, h * 0.76, 40, '#fff');
    }),
    /** جناب العلبة */
    boxSide: makeTexture(480, 480, (ctx, w, h) => {
      ctx.fillStyle = PINK;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(0, h * 0.78, w, 10);
      ctx.save();
      ctx.translate(w / 2, h * 0.45);
      ctx.rotate(-Math.PI / 2);
      latin(ctx, 'ADVERTISING · PRINT', 0, 0, 22, 'rgba(255,255,255,0.85)', 500, 0.3);
      ctx.restore();
    }),
    /** غطا العلبة */
    boxLid: makeTexture(640, 480, (ctx, w, h) => {
      ctx.fillStyle = PINK_DEEP;
      ctx.fillRect(0, 0, w, h);
      halftone(ctx, w, h, 'rgba(255,255,255,0.08)');
      drawMark(ctx, w / 2, h / 2, 210);
    }),
    boxInside: makeTexture(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#EFE6EB';
      ctx.fillRect(0, 0, w, h);
    }),

    /** الكارت الشخصي */
    cardFront: makeTexture(700, 400, (ctx, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      drawMark(ctx, 120, 120, 120);
      latin(ctx, 'MERCADO', 330, 112, 42, INK);
      latin(ctx, 'FOR ADVERTISING & MARKETING', 330, 160, 15, '#8B8E98', 500, 0.2);
      ctx.fillStyle = PINK;
      ctx.fillRect(60, h - 120, 60, 6);
      latin(ctx, '0100 151 8887', 200, h - 70, 26, INK, 500, 0.08);
      latin(ctx, 'mercadoegypt.net', w - 170, h - 70, 24, '#8B8E98', 400, 0.04);
    }),
    cardBack: makeTexture(700, 400, (ctx, w, h) => {
      ctx.fillStyle = PINK;
      ctx.fillRect(0, 0, w, h);
      drawMark(ctx, w / 2, h / 2, 170, '#fff', PINK);
    }),
    cardEdge: makeTexture(16, 16, (ctx, w, h) => {
      ctx.fillStyle = '#ECE8EA';
      ctx.fillRect(0, 0, w, h);
    }),

    /** الرول أب */
    rollup: makeTexture(600, 1200, (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, '#1E1E24');
      gradient.addColorStop(1, '#101013');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      // دايرة بينك كبيرة طالعة من فوق
      ctx.fillStyle = PINK;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.2, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = TEAL;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(w * 0.2, h * 0.36, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawMark(ctx, w * 0.72, h * 0.2, 260);

      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.font = `600 118px ${FONT}`;
      ctx.fillText('براندك', w - 60, h * 0.6);
      ctx.fillStyle = PINK;
      ctx.fillText('يتشاف.', w - 60, h * 0.6 + 135);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `400 34px ${FONT}`;
      ctx.fillText('دعاية · تسويق · طباعة', w - 60, h * 0.6 + 220);

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(60, h - 150, w - 120, 2);
      latin(ctx, 'MERCADO', w / 2, h - 95, 34, '#fff');
    }),

    /** الشنطة */
    bag: makeTexture(560, 680, (ctx, w, h) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      drawMark(ctx, w / 2, h * 0.44, 230);
      latin(ctx, 'MERCADO', w / 2, h * 0.75, 40, INK);
      ctx.fillStyle = PINK;
      ctx.fillRect(0, h - 26, w, 26);
    }),
    bagSide: makeTexture(32, 32, (ctx, w, h) => {
      ctx.fillStyle = '#E6E1E4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PINK;
      ctx.fillRect(0, h - 2, w, 2);
    }),
  };
}

export type KitTextures = ReturnType<typeof createKitTextures>;
