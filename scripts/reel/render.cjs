/**
 * بيحوّل reel.html (نفس المشهد الـ 3D بتاع الموقع) لفيديو MP4 فريم فريم + صورة غلاف.
 *
 * المتطلبات: Playwright (npx playwright install chromium) و ffmpeg.
 * التشغيل من فولدر المشروع:
 *   node scripts/reel/render.cjs
 * (بيشغّل Vite لوحده — الصفحة فيها React و TypeScript)
 * الناتج:
 *   public/video/mercado-reel.mp4
 *   public/video/mercado-reel-poster.jpg
 */
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const FPS = 30;
const PORT = 5321;
// كذا متصفح في نفس الوقت = أسرع (كل واحد بيصوّر جزء من الفيديو)
const WORKERS = Number(process.env.WORKERS || Math.max(1, os.cpus().length - 1));
const root = path.join(__dirname, '..', '..');
const outDir = path.join(root, 'public', 'video');
const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mercado-reel-'));
const frameFile = (i) => path.join(framesDir, `f${String(i).padStart(4, '0')}.jpg`);

async function openPage() {
  // swiftshader = رسم 3D من غير كارت شاشة (بيشتغل على أي سيرفر)
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // التصميم 1280×720 بس بنصوّره ×1.5 = فيديو 1920×1080
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await page.goto(`http://localhost:${PORT}/scripts/reel/reel.html`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.storyReady === true, null, { timeout: 120000 });
  await page.evaluate(async () => {
    await document.fonts.load('300 100px Alexandria');
    await document.fonts.ready;
  });
  return { browser, page };
}

async function renderFrames(frames, onFrame) {
  const { browser, page } = await openPage();
  for (const i of frames) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    // نستنى المتصفح يرسم الفريم (مهم مع الـ 3D)
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
    await page.screenshot({ path: frameFile(i), type: 'jpeg', quality: 92 });
    onFrame();
  }
  await browser.close();
}

(async () => {
  const { createServer } = await import('vite');
  const server = await createServer({ root, server: { port: PORT, strictPort: true, hmr: false }, logLevel: 'error' });
  await server.listen();

  const probe = await openPage();
  const duration = await probe.page.evaluate(() => window.reelDuration);
  await probe.browser.close();

  const total = Math.round(duration * FPS);
  console.log(`Rendering ${total} frames (${duration}s) with ${WORKERS} workers…`);
  let done = 0;
  const tick = () => {
    done += 1;
    if (done % 60 === 0) console.log(`  ${done}/${total}`);
  };
  // كل متصفح بياخد فريم ورا التاني بالتبادل (0، 3، 6… / 1، 4، 7…)
  const jobs = Array.from({ length: WORKERS }, (_, w) => {
    const frames = [];
    for (let i = w; i < total; i += WORKERS) frames.push(i);
    return renderFrames(frames, tick);
  });
  await Promise.all(jobs);
  await server.close();

  fs.mkdirSync(outDir, { recursive: true });
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-framerate', String(FPS),
    '-i', path.join(framesDir, 'f%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    path.join(outDir, 'mercado-reel.mp4'),
  ]);
  // الغلاف = المطبوعات بعد ما اتطبعت (الثانية 16.8)
  fs.copyFileSync(frameFile(Math.round(16.8 * FPS)), path.join(outDir, 'mercado-reel-poster.jpg'));
  fs.rmSync(framesDir, { recursive: true, force: true });
  console.log('Done → public/video/mercado-reel.mp4');
})();
