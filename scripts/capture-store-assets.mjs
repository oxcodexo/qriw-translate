import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const EXTENSION = join(ROOT, '.output', 'chrome-mv3');
const OUT = join(ROOT, 'store', 'assets');
const TMP = mkdtempSync(join(tmpdir(), 'qriw-store-assets-'));
const PROFILE = join(TMP, 'profile');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LIGHT_ARTICLE = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Les matins lents de Lyon — Le Carnet</title>
<style>
  * { box-sizing: border-box; }
  html { color-scheme: light; }
  body {
    margin: 0;
    background: #fbf7f0;
    color: #2c2620;
    font-family: "Noto Serif", Georgia, serif;
    -webkit-font-smoothing: antialiased;
  }
  .site-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    max-width: 1080px;
    margin: 0 auto;
    padding: 22px 40px 18px;
    border-bottom: 1px solid #e7dccb;
  }
  .brand { font-size: 27px; font-weight: 700; letter-spacing: -0.02em; }
  .brand .dot { color: #b4552d; }
  .nav {
    display: flex;
    gap: 26px;
    color: #7d6d5a;
    font-family: "Noto Sans", sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.09em;
    text-transform: uppercase;
  }
  .nav .active { color: #2c2620; }
  main { max-width: 980px; margin: 0 auto; padding: 34px 40px 80px; }
  .kicker {
    margin: 0 0 12px;
    color: #b4552d;
    font-family: "Noto Sans", sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  h1 {
    max-width: 720px;
    margin: 0 0 12px;
    font-size: 52px;
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.05;
  }
  .dek {
    max-width: 620px;
    margin: 0 0 16px;
    color: #6b5b4b;
    font-size: 18px;
    line-height: 1.5;
  }
  .byline {
    margin: 0 0 28px;
    color: #8b7b69;
    font-family: "Noto Sans", sans-serif;
    font-size: 12px;
  }
  .byline span { margin: 0 8px; color: #c4b5a4; }
  .body-text {
    max-width: 680px;
    margin: 0 0 18px;
    font-size: 18px;
    line-height: 1.75;
  }
  #selected { color: #211c17; }
  .pullquote {
    max-width: 680px;
    margin: 34px 0;
    padding: 20px 0 20px 24px;
    border-left: 3px solid #b4552d;
    color: #3a3128;
    font-size: 28px;
    font-style: italic;
    line-height: 1.35;
  }
  .footnote {
    max-width: 680px;
    margin-top: 40px;
    padding-top: 18px;
    border-top: 1px solid #e7dccb;
    color: #8b7b69;
    font-family: "Noto Sans", sans-serif;
    font-size: 12px;
  }
</style>
</head>
<body>
<header class="site-header">
  <div class="brand">Le Carnet<span class="dot">.</span></div>
  <nav class="nav">
    <span class="active">Chroniques</span>
    <span>Cuisine</span>
    <span>Voyage</span>
    <span>À propos</span>
  </nav>
</header>
<main>
  <p class="kicker">Chronique du matin</p>
  <h1>Les matins lents de Lyon</h1>
  <p class="dek">Et si le meilleur moment de la journée était celui où rien ne presse ?</p>
  <p class="byline">Par Camille Bernard <span>·</span> 6 min de lecture</p>

  <p id="selected" class="body-text">Un bon café, un livre ouvert et une fenêtre au soleil : il n'en faut pas plus pour commencer la journée.</p>

  <p class="body-text">Sur les quais, les premiers tramways passent encore à moitié vides. Les boulangeries ouvrent leurs portes, et l'odeur du pain chaud se mêle à celle de la pluie sur les pavés.</p>

  <p class="body-text">La ville ne s'arrête pas, elle ralentit. C'est peut-être cela, un matin réussi : assez de lumière pour lire, assez de silence pour penser.</p>

  <blockquote id="picker-selection" class="pullquote">Prendre le temps, c'est déjà voyager.</blockquote>

  <p class="body-text">On ferme le livre, on regarde par la fenêtre, et l'on comprend que la journée ne demande qu'à être vécue lentement.</p>

  <p class="footnote">Photographie et texte : Le Carnet · Chronique du 12 novembre</p>
</main>
</body>
</html>`;

const DARK_ARTICLE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>ضوء الصباح على النافذة — دفتر المساء</title>
<style>
  * { box-sizing: border-box; }
  html { color-scheme: dark; }
  body {
    margin: 0;
    background:
      radial-gradient(900px 520px at 12% -10%, rgba(45, 212, 191, 0.13), transparent 70%),
      #0b1120;
    color: #dbe4ee;
    font-family: "Noto Naskh Arabic", "Noto Sans Arabic", serif;
    -webkit-font-smoothing: antialiased;
  }
  .site-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    max-width: 1080px;
    margin: 0 auto;
    padding: 22px 40px 18px;
    border-bottom: 1px solid #273244;
  }
  .brand { color: #f8fafc; font-size: 26px; font-weight: 600; }
  .brand .dot { color: #5eead4; }
  .nav {
    display: flex;
    gap: 26px;
    color: #8fa0b5;
    font-family: "Noto Sans Arabic", sans-serif;
    font-size: 12px;
    font-weight: 500;
  }
  .nav .active { color: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 34px 40px 80px; }
  .kicker {
    margin: 0 0 12px;
    color: #5eead4;
    font-family: "Noto Sans Arabic", sans-serif;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }
  h1 {
    max-width: 720px;
    margin: 0 0 12px;
    color: #f8fafc;
    font-size: 49px;
    font-weight: 600;
    line-height: 1.25;
  }
  .dek {
    max-width: 620px;
    margin: 0 0 16px;
    color: #a9b8c9;
    font-size: 19px;
    line-height: 1.7;
  }
  .byline {
    margin: 0 0 28px;
    color: #7e8fa4;
    font-family: "Noto Sans Arabic", sans-serif;
    font-size: 12px;
  }
  .byline span { margin: 0 8px; color: #4d5e73; }
  .body-text {
    max-width: 680px;
    margin: 0 0 18px;
    font-size: 19px;
    line-height: 1.9;
  }
  #selected { color: #eef4fa; }
  .pullquote {
    max-width: 680px;
    margin: 34px 0;
    padding: 20px 24px 20px 0;
    border-right: 3px solid #2dd4bf;
    color: #c9d6e4;
    font-size: 27px;
    line-height: 1.6;
  }
  .footnote {
    max-width: 680px;
    margin-top: 40px;
    padding-top: 18px;
    border-top: 1px solid #273244;
    color: #7e8fa4;
    font-family: "Noto Sans Arabic", sans-serif;
    font-size: 12px;
  }
</style>
</head>
<body>
<header class="site-header">
  <div class="brand">دفتر المساء<span class="dot">.</span></div>
  <nav class="nav">
    <span class="active">قراءات</span>
    <span>مدن</span>
    <span>ثقافة</span>
    <span>عن الدفتر</span>
  </nav>
</header>
<main>
  <p class="kicker">قراءة الصباح</p>
  <h1>ضوء الصباح على النافذة</h1>
  <p class="dek">عن القراءة البطيئة، وفنجان قهوة، ووقتٍ يبدو أوسع في أول النهار.</p>
  <p class="byline">بقلم ليلى منصور <span>·</span> ٥ دقائق للقراءة</p>

  <p id="selected" class="body-text">القراءة في الصباح تمنح اليوم إيقاعًا هادئًا؛ فالعقل أصفى، والوقت يبدو أوسع.</p>

  <p class="body-text">تنسحب الظلال إلى زوايا الغرف، ويبدأ الضوء رحلته البطيئة على النافذة. لا شيء يستعجلنا بعد.</p>

  <blockquote class="pullquote">في الصباح، تصبح الأشياء الصغيرة كافية.</blockquote>

  <p class="body-text">نفتح كتابًا قديمًا، ونترك فنجان القهوة يبرد قليلًا، ونقرأ السطر نفسه مرتين.</p>

  <p class="footnote">نص وتصوير: دفتر المساء · عدد نوفمبر</p>
</main>
</body>
</html>`;

const POPUP_BACKGROUND = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { width: 1280px; height: 800px; margin: 0; overflow: hidden; }
  body {
    position: relative;
    background: linear-gradient(135deg, #f0fdfa 0%, #ecfdf5 42%, #f8fafc 100%);
    font-family: "Noto Sans", system-ui, sans-serif;
  }
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(1px);
  }
  .orb-a {
    top: -300px;
    right: -180px;
    width: 780px;
    height: 780px;
    background: radial-gradient(circle, rgba(15, 118, 110, 0.20) 0%, rgba(15, 118, 110, 0.06) 46%, rgba(15, 118, 110, 0) 72%);
  }
  .orb-b {
    bottom: -360px;
    left: -180px;
    width: 700px;
    height: 700px;
    background: radial-gradient(circle, rgba(45, 212, 191, 0.16) 0%, rgba(45, 212, 191, 0) 70%);
  }
  .ring {
    position: absolute;
    border: 1px solid rgba(15, 118, 110, 0.12);
    border-radius: 50%;
  }
  .ring-a { top: 92px; right: 74px; width: 420px; height: 420px; }
  .ring-b { top: 154px; right: 136px; width: 296px; height: 296px; }
  .mark {
    position: absolute;
    right: 118px;
    bottom: 86px;
    width: 250px;
    height: 250px;
    opacity: 0.055;
  }
</style>
</head>
<body>
  <div class="orb orb-a"></div>
  <div class="orb orb-b"></div>
  <div class="ring ring-a"></div>
  <div class="ring ring-b"></div>
  <svg class="mark" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="29" cy="29" r="14" fill="none" stroke="#0f766e" stroke-width="7" />
    <path d="M39.5 39.5 51 51 M44 51h7v-7" fill="none" stroke="#0f766e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</body>
</html>`;

const PROMO_TILE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { width: 440px; height: 280px; margin: 0; overflow: hidden; }
  body {
    font-family: "Noto Sans", system-ui, sans-serif;
    color: #ffffff;
  }
  .tile {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background:
      radial-gradient(110% 150% at 100% 0%, rgba(45, 212, 191, 0.55) 0%, rgba(45, 212, 191, 0) 48%),
      linear-gradient(135deg, #0b3b36 0%, #0f766e 58%, #115e59 100%);
  }
  .ring {
    position: absolute;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 50%;
  }
  .ring-a { top: -86px; right: -64px; width: 300px; height: 300px; }
  .ring-b { top: -34px; right: -12px; width: 196px; height: 196px; }
  .ring-c { bottom: -152px; left: -92px; width: 300px; height: 300px; }
  .mark {
    position: absolute;
    left: 32px;
    top: 30px;
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 16px;
    background: rgba(4, 47, 46, 0.42);
    box-shadow: 0 8px 24px rgba(4, 47, 46, 0.28);
  }
  .mark svg { display: block; width: 42px; height: 42px; }
  .copy {
    position: absolute;
    left: 32px;
    right: 28px;
    top: 119px;
  }
  .name {
    margin: 0;
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1;
  }
  .tagline {
    max-width: 350px;
    margin: 10px 0 0;
    color: rgba(255, 255, 255, 0.8);
    font-size: 15.5px;
    font-weight: 400;
    line-height: 1.4;
  }
  .accent {
    position: absolute;
    left: 32px;
    bottom: 27px;
    width: 44px;
    height: 3px;
    border-radius: 2px;
    background: #5eead4;
  }
  .watermark {
    position: absolute;
    right: 10px;
    bottom: -34px;
    width: 178px;
    height: 178px;
    opacity: 0.09;
  }
</style>
</head>
<body>
  <div class="tile">
    <div class="ring ring-a"></div>
    <div class="ring ring-b"></div>
    <div class="ring ring-c"></div>
    <div class="mark">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="29" cy="29" r="14" fill="none" stroke="#ffffff" stroke-width="7" />
        <path d="M39.5 39.5 51 51 M44 51h7v-7" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
    <div class="copy">
      <p class="name">Qriw Translate</p>
      <p class="tagline">Translate selected text<br>without leaving the page.</p>
    </div>
    <div class="accent"></div>
    <svg class="watermark" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="29" cy="29" r="14" fill="none" stroke="#ffffff" stroke-width="7" />
      <path d="M39.5 39.5 51 51 M44 51h7v-7" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </div>
</body>
</html>`;

const pages = new Map([
  ['/', LIGHT_ARTICLE],
  ['/rtl', DARK_ARTICLE],
  ['/popup-background', POPUP_BACKGROUND],
  ['/promo', PROMO_TILE],
]);

const translations = new Map();

function normalizeText(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function addTranslation(source, translation, detectedSource) {
  translations.set(normalizeText(source), { translation, detectedSource });
}

addTranslation(
  "Un bon café, un livre ouvert et une fenêtre au soleil : il n'en faut pas plus pour commencer la journée.",
  "A good coffee, an open book, and a sunny window: that's all it takes to start the day.",
  'fr',
);
addTranslation(
  "Prendre le temps, c'est déjà voyager.",
  'Taking your time is already a journey.',
  'fr',
);
addTranslation(
  'القراءة في الصباح تمنح اليوم إيقاعًا هادئًا؛ فالعقل أصفى، والوقت يبدو أوسع.',
  'Reading in the morning gives the day a calm rhythm; the mind is clearer, and time feels wider.',
  'ar',
);
addTranslation('The first train leaves at seven.', 'Le premier train part à sept heures.', 'en');

function extensionIdForPath(path) {
  const hash = createHash('sha256').update(path).digest();
  let id = '';
  for (let index = 0; index < 16; index += 1) {
    id += String.fromCharCode(97 + (hash[index] >> 4), 97 + (hash[index] & 15));
  }
  return id;
}

function startPageServer() {
  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    if (path === '/favicon.ico') {
      response.writeHead(204);
      response.end();
      return;
    }
    const body = pages.get(path);
    if (!body) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(body);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) {
        const handler = this.handlers.get(message.method);
        if (handler) handler(message.params);
        return;
      }
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
      else pending.resolve(message.result);
    });
  }

  async ready() {
    if (this.ws.readyState === WebSocket.OPEN) return;
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, handler) {
    this.handlers.set(method, handler);
  }
}

async function fetchJson(url, options) {
  let lastError;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response.json();
      lastError = new Error(`${url} -> ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw lastError ?? new Error(`Could not fetch ${url}`);
}

async function evaluate(cdp, expression, userGesture = true) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Evaluation failed');
  }
  return result.result.value;
}

async function waitFor(fn, label, timeout = 12000) {
  let last;
  for (let elapsed = 0; elapsed < timeout; elapsed += 100) {
    try {
      last = await fn();
      if (last) return last;
    } catch (error) {
      last = error.message;
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${label}. Last value: ${JSON.stringify(last)}`);
}

async function chromePort() {
  return waitFor(() => {
    const text = readFileSync(join(PROFILE, 'DevToolsActivePort'), 'utf8');
    const port = Number(text.split('\n')[0]);
    return port || null;
  }, 'DevToolsActivePort');
}

async function findTargets(port) {
  return fetchJson(`http://127.0.0.1:${port}/json/list`);
}

async function findExtensionWorker(port, extensionId) {
  return waitFor(async () => {
    const targets = await findTargets(port);
    return (
      targets.find(
        (target) =>
          target.type === 'service_worker' &&
          target.url.startsWith(`chrome-extension://${extensionId}/`),
      ) ?? null
    );
  }, 'extension service worker');
}

function googlePayload({ translation, detectedSource }, sourceText) {
  return [
    [[translation, sourceText, null, null, 10]],
    null,
    detectedSource,
    null,
    null,
    null,
    1,
    [],
    [[detectedSource], null, [1], ['en']],
  ];
}

async function enableTranslationMock(worker) {
  await worker.send('Runtime.enable');
  await worker.send('Fetch.enable', {
    patterns: [{ urlPattern: 'https://translate.googleapis.com/*', requestStage: 'Request' }],
  });
  worker.on('Fetch.requestPaused', (params) => {
    const run = async () => {
      const request = params.request;
      const body = new URLSearchParams(request.postData ?? '');
      const sourceText = body.get('q') ?? '';
      const normalized = normalizeText(sourceText);
      const match = translations.get(normalized);
      const fixture = match ?? {
        translation: `[mock] ${normalized}`,
        detectedSource: body.get('sl') === 'auto' ? 'en' : (body.get('sl') ?? 'en'),
      };
      const responseBody = JSON.stringify(googlePayload(fixture, sourceText));
      await worker.send('Fetch.fulfillRequest', {
        requestId: params.requestId,
        responseCode: 200,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json; charset=utf-8' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Cache-Control', value: 'no-store' },
        ],
        body: Buffer.from(responseBody).toString('base64'),
      });
    };
    void run().catch((error) => {
      process.stderr.write(`Translation mock failed: ${String(error)}\n`);
      void worker
        .send('Fetch.continueRequest', { requestId: params.requestId })
        .catch(() => undefined);
    });
  });
}

async function openPage(port, url, { width, height, deviceScaleFactor = 2, dark = false }) {
  const target = await fetchJson(
    `http://127.0.0.1:${port}/json/new?${encodeURIComponent('about:blank')}`,
    { method: 'PUT' },
  );
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.ready();
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    screenWidth: width,
    screenHeight: height,
    deviceScaleFactor,
    mobile: false,
  });
  await cdp.send('Emulation.setEmulatedMedia', {
    media: 'screen',
    features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }],
  });
  await cdp.send('Page.bringToFront');
  await cdp.send('Page.navigate', { url });
  await waitFor(
    () => evaluate(cdp, 'document.readyState === "complete"', false),
    `page load ${url}`,
  );
  return { cdp, target };
}

async function positionSelection(cdp, id, top) {
  const position = await evaluate(
    cdp,
    `(() => {
      const element = document.getElementById(${JSON.stringify(id)});
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      window.scrollBy(0, rect.top - ${top});
      return {
        before: rect.top,
        after: element.getBoundingClientRect().top,
        scrollY: window.scrollY,
      };
    })()`,
    false,
  );
  await sleep(200);
  return position;
}

async function selectElement(cdp, id) {
  const result = await evaluate(
    cdp,
    `(() => {
      const element = document.getElementById(${JSON.stringify(id)});
      if (!element) return null;
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      const rect = range.getBoundingClientRect();
      const x = rect.left + Math.min(rect.width, 4);
      const y = rect.bottom - 2;
      element.dispatchEvent(new MouseEvent('mousedown', {
        bubbles: true,
        composed: true,
        button: 0,
        clientX: x,
        clientY: y,
      }));
      element.dispatchEvent(new MouseEvent('mouseup', {
        bubbles: true,
        composed: true,
        button: 0,
        detail: 2,
        clientX: x,
        clientY: y,
      }));
      return {
        text: selection.toString(),
        rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
      };
    })()`,
    true,
  );
  await waitFor(
    () =>
      evaluate(
        cdp,
        `Boolean(document.querySelector('qriw-translate-ui')?.shadowRoot?.querySelector('.qriw-icon'))`,
        false,
      ),
    'selection icon',
  );
  return result;
}

async function clickIconAndWait(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const icon = document.querySelector('qriw-translate-ui')?.shadowRoot?.querySelector('.qriw-icon');
      if (!icon) return false;
      icon.click();
      return true;
    })()`,
    true,
  );
  const state = await waitFor(async () => {
    const current = await evaluate(
      cdp,
      `(() => {
          const shadow = document.querySelector('qriw-translate-ui')?.shadowRoot;
          return {
            translation: shadow?.querySelector('.qriw-translation')?.textContent ?? '',
            error: shadow?.querySelector('.qriw-error')?.textContent ?? '',
            loading: shadow?.querySelector('.qriw-status')?.textContent ?? '',
          };
        })()`,
      false,
    );
    return current.translation || current.error ? current : null;
  }, 'translation result');
  if (state.error) throw new Error(`Qriw showed an error: ${state.error}`);
  return state;
}

async function openTargetPicker(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const shadow = document.querySelector('qriw-translate-ui')?.shadowRoot;
      const buttons = shadow?.querySelectorAll('.qriw-language-button');
      if (!buttons || buttons.length < 2) return false;
      buttons[1].click();
      return true;
    })()`,
    true,
  );
  await waitFor(
    () =>
      evaluate(
        cdp,
        `Boolean(document.querySelector('qriw-translate-ui')?.shadowRoot?.querySelector('.qriw-picker-list'))`,
        false,
      ),
    'language picker',
  );
  await evaluate(
    cdp,
    `(() => {
      const shadow = document.querySelector('qriw-translate-ui')?.shadowRoot;
      const list = shadow?.querySelector('.qriw-picker-list');
      const selected = list?.querySelector('[aria-selected="true"]');
      if (!list || !selected) return false;
      const listRect = list.getBoundingClientRect();
      const selectedRect = selected.getBoundingClientRect();
      list.scrollTop += selectedRect.top - listRect.top - 2;
      return true;
    })()`,
    false,
  );
  await sleep(250);
}

async function capturePng(cdp, destination, width, height) {
  const screenshot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  });
  const rawPath = join(TMP, `raw-${Date.now()}-${Math.random().toString(16).slice(2)}.png`);
  writeFileSync(rawPath, Buffer.from(screenshot.data, 'base64'));
  const result = spawnSync(
    'magick',
    [rawPath, '-filter', 'Lanczos', '-resize', `${width}x${height}!`, '-strip', destination],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    throw new Error(`ImageMagick failed: ${result.stderr || result.stdout}`);
  }
  return destination;
}

async function addShadow(imagePath, shadowPath) {
  const result = spawnSync(
    'magick',
    [
      imagePath,
      '(',
      '+clone',
      '-background',
      '#0f172a',
      '-shadow',
      '54x18+0+20',
      ')',
      '+swap',
      '-background',
      'none',
      '-layers',
      'merge',
      '+repage',
      shadowPath,
    ],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    throw new Error(`ImageMagick shadow failed: ${result.stderr || result.stdout}`);
  }
  return shadowPath;
}

async function compositePopup(backgroundPath, popupPath, destination) {
  const shadowedPopup = join(TMP, 'popup-shadowed.png');
  await addShadow(popupPath, shadowedPopup);
  const result = spawnSync(
    'magick',
    [
      backgroundPath,
      shadowedPopup,
      '-gravity',
      'center',
      '-composite',
      '-filter',
      'Lanczos',
      '-resize',
      '1280x800!',
      '-strip',
      destination,
    ],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    throw new Error(`ImageMagick composite failed: ${result.stderr || result.stdout}`);
  }
  return destination;
}

async function captureBubble(port) {
  const { cdp } = await openPage(port, `http://127.0.0.1:${pagePort}/`, {
    width: 1280,
    height: 800,
    dark: false,
  });
  await sleep(1200);
  await positionSelection(cdp, 'selected', 330);
  const selection = await selectElement(cdp, 'selected');
  await sleep(300);
  await clickIconAndWait(cdp);
  await sleep(400);
  const out = await capturePng(cdp, join(OUT, 'screenshot-01-translation-bubble.png'), 1280, 800);
  console.log('captured', out, JSON.stringify(selection));
}

async function capturePicker(port) {
  const { cdp } = await openPage(port, `http://127.0.0.1:${pagePort}/`, {
    width: 1280,
    height: 800,
    dark: false,
  });
  await sleep(1200);
  await positionSelection(cdp, 'picker-selection', 600);
  const selection = await selectElement(cdp, 'picker-selection');
  await sleep(300);
  await clickIconAndWait(cdp);
  await sleep(250);
  await openTargetPicker(cdp);
  const out = await capturePng(cdp, join(OUT, 'screenshot-02-language-picker.png'), 1280, 800);
  console.log('captured', out, JSON.stringify(selection));
}

async function captureDarkRtl(port) {
  const { cdp } = await openPage(port, `http://127.0.0.1:${pagePort}/rtl`, {
    width: 1280,
    height: 800,
    dark: true,
  });
  await sleep(1200);
  await positionSelection(cdp, 'selected', 330);
  const selection = await selectElement(cdp, 'selected');
  await sleep(300);
  await clickIconAndWait(cdp);
  await sleep(400);
  const out = await capturePng(cdp, join(OUT, 'screenshot-05-rtl-dark-mode.png'), 1280, 800);
  console.log('captured', out, JSON.stringify(selection));
}

async function capturePopup(port, extensionId) {
  const { cdp } = await openPage(port, `chrome-extension://${extensionId}/popup.html`, {
    width: 380,
    height: 500,
    dark: false,
  });
  await waitFor(
    () =>
      evaluate(
        cdp,
        `Boolean(document.querySelector('#source-text') && !document.querySelector('#source-text').disabled)`,
        false,
      ),
    'popup init',
  );
  await evaluate(
    cdp,
    `(() => {
      const source = document.querySelector('#source-language');
      const target = document.querySelector('#target-language');
      source.value = 'en';
      source.dispatchEvent(new Event('change', { bubbles: true }));
      target.value = 'fr';
      target.dispatchEvent(new Event('change', { bubbles: true }));
      const text = document.querySelector('#source-text');
      text.value = 'The first train leaves at seven.';
      text.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`,
    true,
  );
  await waitFor(
    () => evaluate(cdp, `Boolean(document.querySelector('#result .translation-text'))`, false),
    'popup translation',
  );
  await sleep(350);
  await evaluate(cdp, `document.activeElement?.blur?.(); true`, false);
  const popupPath = await capturePng(cdp, join(TMP, 'popup-natural.png'), 380, 500);

  const backgroundPage = await openPage(port, `http://127.0.0.1:${pagePort}/popup-background`, {
    width: 1280,
    height: 800,
    dark: false,
  });
  await sleep(200);
  const backgroundPath = await capturePng(
    backgroundPage.cdp,
    join(TMP, 'popup-background.png'),
    1280,
    800,
  );
  const out = await compositePopup(
    backgroundPath,
    popupPath,
    join(OUT, 'screenshot-03-toolbar-popup.png'),
  );
  console.log('captured', out);
}

async function captureOptions(port, extensionId) {
  const { cdp } = await openPage(port, `chrome-extension://${extensionId}/options.html`, {
    width: 1152,
    height: 720,
    deviceScaleFactor: 1.1111111111111112,
    dark: false,
  });
  await waitFor(
    () =>
      evaluate(cdp, `Boolean(document.querySelector('#language-list .language-option'))`, false),
    'options language list',
  );
  await evaluate(
    cdp,
    `(() => {
      const dismiss = document.querySelector('#welcome-dismiss');
      if (dismiss && !document.querySelector('#welcome-banner').hidden) dismiss.click();
      return true;
    })()`,
    true,
  );
  await sleep(1800);
  await evaluate(
    cdp,
    `(() => {
      const list = document.querySelector('#language-list');
      const selected = list?.querySelector('input[name="primary-language"]:checked');
      const label = selected?.closest('.language-option');
      if (!list || !label) return false;
      const listRect = list.getBoundingClientRect();
      const labelRect = label.getBoundingClientRect();
      list.scrollTop += labelRect.top - listRect.top - 6;
      window.scrollTo(0, 0);
      return true;
    })()`,
    false,
  );
  await sleep(300);
  await evaluate(cdp, `document.activeElement?.blur?.(); true`, false);
  const out = await capturePng(cdp, join(OUT, 'screenshot-04-options.png'), 1280, 800);
  console.log('captured', out);
}

async function capturePromoTile(port) {
  const { cdp } = await openPage(port, `http://127.0.0.1:${pagePort}/promo`, {
    width: 440,
    height: 280,
    dark: false,
  });
  await sleep(250);
  const out = await capturePng(cdp, join(OUT, 'chrome-promo-tile-440x280.png'), 440, 280);
  console.log('captured', out);
}

let pagePort = 0;
let server;
let chrome;
let worker;

try {
  if (!existsSync(join(EXTENSION, 'manifest.json'))) {
    throw new Error(`Missing Chrome build at ${EXTENSION}. Run: pnpm build:chrome`);
  }
  mkdirSync(OUT, { recursive: true });
  mkdirSync(PROFILE, { recursive: true });

  server = await startPageServer();
  pagePort = server.address().port;
  console.log('page server', `http://127.0.0.1:${pagePort}`);

  chrome = spawn(
    'chromium',
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-search-engine-choice-screen',
      '--disable-features=DisableLoadExtensionCommandLineSwitch',
      '--force-color-profile=srgb',
      '--hide-scrollbars',
      '--lang=en-US',
      '--accept-lang=en-US',
      '--remote-debugging-port=0',
      `--user-data-dir=${PROFILE}`,
      `--disable-extensions-except=${EXTENSION}`,
      `--load-extension=${EXTENSION}`,
      '--window-size=1280,800',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  chrome.stderr.on('data', () => undefined);

  const port = await chromePort();
  const extensionId = extensionIdForPath(EXTENSION);
  const workerTarget = await findExtensionWorker(port, extensionId);
  worker = new Cdp(workerTarget.webSocketDebuggerUrl);
  await worker.ready();
  await enableTranslationMock(worker);
  console.log('extension', extensionId);

  await captureBubble(port);
  await capturePicker(port);
  await capturePopup(port, extensionId);
  await captureOptions(port, extensionId);
  await captureDarkRtl(port);
  await capturePromoTile(port);
} finally {
  chrome?.kill('SIGTERM');
  server?.close();
  await sleep(300);
  rmSync(TMP, { recursive: true, force: true });
}
