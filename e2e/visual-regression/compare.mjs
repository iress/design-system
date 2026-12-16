// Compares screenshots of every story in two Storybook builds: a base (eg. the
// pull request's merge base) and a head (the pull request). It is a backup for
// Chromatic, so it honours the same `chromatic.disableSnapshot` and
// `chromatic.delay` story parameters.
//
// Usage:
//   node compare.mjs --base <storybook-static> --head <storybook-static> \
//     [--out report] [--workers 4] [--only <story id part>] [--fail-on-change]
//
// Writes <out>/index.html (base, head and diff images for each changed story),
// <out>/results.json and <out>/summary.md, and exits with 1 when
// --fail-on-change is set and a story changed or failed to render.
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';

const args = parseArgs(process.argv.slice(2));
const OUT = resolve(args.out ?? 'report');
const WORKERS = Number(args.workers ?? 4);
const VIEWPORT = { width: 1280, height: 800 };
/** How long the story must keep its size and position to count as settled. */
const SETTLE_MS = 300;
/** A pixel counts as changed when a colour channel differs by more than this. */
const CHANNEL_THRESHOLD = 24;

/** Extra wait after the layout settles, for paints that don't move the layout (eg. images). */
const PAINT_MS = 400;

const FREEZE_CSS = `*, *::before, *::after {
  animation: none !important; transition: none !important; caret-color: transparent !important;
}`;

const MIME = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '');
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) out[key] = true;
    else {
      out[key] = next;
      i++;
    }
  }
  return out;
}

/** Serves a Storybook build on a free port. No dependencies, like ../cross-browser/serve.mjs. */
function serve(dir) {
  const root = resolve(dir);
  if (!existsSync(join(root, 'index.json')))
    throw new Error(`No Storybook build in ${root}`);
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const filePath = normalize(
      join(root, pathname === '/' ? 'index.html' : pathname),
    );
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream',
    });
    createReadStream(filePath).pipe(res);
  });
  return new Promise((ok) =>
    server.listen(0, '127.0.0.1', () =>
      ok({ server, url: `http://127.0.0.1:${server.address().port}`, root }),
    ),
  );
}

const storyIds = (root) =>
  Object.values(
    JSON.parse(readFileSync(join(root, 'index.json'), 'utf8')).entries,
  )
    .filter((e) => e.type === 'story')
    .map((e) => e.id);

/** Opens a story, waits until it has rendered and its layout has settled, and returns its Chromatic parameters. */
async function openStory(page, baseUrl, id) {
  await page.goto(
    `${baseUrl}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`,
    { waitUntil: 'load', timeout: 60000 },
  );
  // `attached`, not visible: a fullscreen story with only fixed-position content leaves the body 0px high.
  await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay', {
    state: 'attached',
    timeout: 30000,
  });
  await page.addStyleTag({ content: FREEZE_CSS });
  return page.evaluate(
    async ({ storyId, settleMs }) => {
      const failed = document.body.classList.contains('sb-show-errordisplay');
      let chromatic = {};
      try {
        const story =
          await window.__STORYBOOK_PREVIEW__.storyStoreValue.loadStory({
            storyId,
          });
        chromatic = story.parameters?.chromatic ?? {};
      } catch {
        // Older or newer Storybook versions may not expose the store; snapshot every story then.
      }
      await document.fonts.ready;
      const root = document.getElementById('storybook-root');
      if (root) {
        await new Promise((done) => {
          let last = '';
          let since = performance.now();
          const check = () => {
            const { top, left, width, height } = root.getBoundingClientRect();
            const current = `${top},${left},${width},${height}`;
            if (current !== last) {
              last = current;
              since = performance.now();
            }
            if (performance.now() - since >= settleMs) done();
            else requestAnimationFrame(check);
          };
          requestAnimationFrame(check);
        });
      }
      return { failed, chromatic };
    },
    { storyId: id, settleMs: SETTLE_MS },
  );
}

async function shoot(page, baseUrl, id) {
  const info = await openStory(page, baseUrl, id);
  if (info.chromatic.disableSnapshot) return { ...info, skipped: true };
  await page.waitForTimeout(PAINT_MS + Number(info.chromatic.delay ?? 0));
  const png = await page.screenshot({
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
  });
  return { ...info, png };
}

/** Retakes the screenshot until two in a row match, like Playwright's toHaveScreenshot. Returns null when it never settles. */
async function shootStable(page, diffPage, baseUrl, id, attempts = 5) {
  let previous = await shoot(page, baseUrl, id);
  if (previous.skipped || previous.failed) return previous;
  for (let i = 0; i < attempts; i++) {
    await page.waitForTimeout(250);
    const current = {
      ...previous,
      png: await page.screenshot({
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
      }),
    };
    if (!(await compare(diffPage, previous.png, current.png)).changed)
      return current;
    previous = current;
  }
  return null;
}

/** Compares two PNGs in the browser, so no image library is needed. Returns the changed pixel count and a diff image. */
async function compare(page, a, b) {
  return page.evaluate(
    async ([a64, b64, threshold]) => {
      const load = (src) =>
        new Promise((ok, fail) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = fail;
          i.src = `data:image/png;base64,${src}`;
        });
      const [ia, ib] = await Promise.all([load(a64), load(b64)]);
      const w = Math.max(ia.width, ib.width);
      const h = Math.max(ia.height, ib.height);
      const pixels = (img) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const x = c.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, w, h);
        x.drawImage(img, 0, 0);
        return x.getImageData(0, 0, w, h).data;
      };
      const pa = pixels(ia);
      const pb = pixels(ib);
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ox = out.getContext('2d');
      const diff = ox.createImageData(w, h);
      let changed = 0;
      for (let i = 0; i < pa.length; i += 4) {
        const d = Math.max(
          Math.abs(pa[i] - pb[i]),
          Math.abs(pa[i + 1] - pb[i + 1]),
          Math.abs(pa[i + 2] - pb[i + 2]),
        );
        if (d > threshold) {
          changed++;
          diff.data.set([255, 0, 64, 255], i);
        } else {
          const grey = 215 + (pa[i] + pa[i + 1] + pa[i + 2]) / 19;
          diff.data.set([grey, grey, grey, 255], i);
        }
      }
      if (!changed) return { changed, total: w * h };
      ox.putImageData(diff, 0, 0);
      return {
        changed,
        total: w * h,
        sizes: [
          [ia.width, ia.height],
          [ib.width, ib.height],
        ],
        diff: out.toDataURL('image/png').split(',')[1],
      };
    },
    [a.toString('base64'), b.toString('base64'), CHANNEL_THRESHOLD],
  );
}

const fileName = (id, kind) =>
  `images/${id.replace(/[^a-z0-9-]/gi, '_')}--${kind}.png`;

async function checkStory(page, diffPage, base, head, id, inBase, inHead) {
  if (!inBase) {
    const h = await shoot(page, head.url, id);
    if (h.skipped) return { id, status: 'skipped' };
    if (h.failed)
      return { id, status: 'error', message: 'The story failed to render.' };
    writeFileSync(join(OUT, fileName(id, 'head')), h.png);
    return { id, status: 'new' };
  }
  if (!inHead) return { id, status: 'removed' };

  const h = await shoot(page, head.url, id);
  if (h.skipped) return { id, status: 'skipped' };
  if (h.failed)
    return { id, status: 'error', message: 'The story failed to render.' };
  const b = await shoot(page, base.url, id);
  if (b.skipped || b.failed) return { id, status: 'new' };

  let r = await compare(diffPage, b.png, h.png);
  if (!r.changed) return { id, status: 'unchanged' };

  // Take both again, waiting until each screenshot stops changing. A story that
  // never settles, or that then matches, is unstable rather than changed.
  const b2 = await shootStable(page, diffPage, base.url, id);
  const h2 = b2 && (await shootStable(page, diffPage, head.url, id));
  if (!b2 || !h2) return { id, status: 'unstable' };
  r = await compare(diffPage, b2.png, h2.png);
  if (!r.changed) return { id, status: 'unchanged' };

  writeFileSync(join(OUT, fileName(id, 'base')), b2.png);
  writeFileSync(join(OUT, fileName(id, 'head')), h2.png);
  writeFileSync(join(OUT, fileName(id, 'diff')), Buffer.from(r.diff, 'base64'));
  return {
    id,
    status: 'changed',
    changedPixels: r.changed,
    ratio: r.changed / r.total,
    sizes: r.sizes,
  };
}

function writeReport(results, startedAt) {
  const by = (s) => results.filter((r) => r.status === s);
  const changed = by('changed').sort((a, b) => b.ratio - a.ratio);
  const counts = [
    'changed',
    'new',
    'removed',
    'error',
    'unstable',
    'skipped',
    'unchanged',
  ].map((s) => [s, by(s).length]);
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const img = (id, kind) =>
    `<figure><figcaption>${kind}</figcaption><a href="${fileName(id, kind)}"><img loading="lazy" src="${fileName(id, kind)}" alt="${kind} screenshot of ${esc(id)}"></a></figure>`;
  const list = (title, items, render) =>
    items.length
      ? `<h2>${title} (${items.length})</h2>${items.map(render).join('')}`
      : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Visual regression report</title><style>
body{font:14px/1.5 system-ui,sans-serif;margin:24px;color:#1b1f24;background:#fff}h1{font-size:20px}h2{font-size:16px;margin-top:32px}
.story{border-top:1px solid #d0d7de;padding:16px 0}.row{display:flex;gap:12px;flex-wrap:wrap}figure{margin:0;flex:1 1 300px}
figcaption{font-weight:600;margin-bottom:4px}img{max-width:100%;border:1px solid #d0d7de}code{background:#f6f8fa;padding:1px 4px}
</style></head><body><h1>Visual regression report</h1>
<p>${counts.map(([s, n]) => `${s}: <strong>${n}</strong>`).join(' · ')}. Generated ${esc(new Date(startedAt).toISOString())}.</p>
${list('Changed', changed, (r) => `<div class="story"><code>${esc(r.id)}</code> — ${(r.ratio * 100).toFixed(3)}% of pixels (${r.changedPixels})<div class="row">${img(r.id, 'base')}${img(r.id, 'head')}${img(r.id, 'diff')}</div></div>`)}
${list('New', by('new'), (r) => `<div class="story"><code>${esc(r.id)}</code><div class="row">${img(r.id, 'head')}</div></div>`)}
${list('Failed to render', by('error'), (r) => `<div class="story"><code>${esc(r.id)}</code> ${esc(r.message ?? '')}</div>`)}
${list('Removed', by('removed'), (r) => `<div class="story"><code>${esc(r.id)}</code></div>`)}
${list('Unstable (the base differs from itself, so these are not compared)', by('unstable'), (r) => `<div class="story"><code>${esc(r.id)}</code></div>`)}
</body></html>`;
  writeFileSync(join(OUT, 'index.html'), html);

  const md = [
    '## Visual regression',
    '',
    `| ${counts.map(([s]) => s).join(' | ')} |`,
    `| ${counts.map(() => '---').join(' | ')} |`,
    `| ${counts.map(([, n]) => n).join(' | ')} |`,
    '',
    ...(changed.length
      ? [
          '**Changed stories**',
          '',
          ...changed
            .slice(0, 50)
            .map(
              (r) => `- \`${r.id}\`: ${(r.ratio * 100).toFixed(3)}% of pixels`,
            ),
          changed.length > 50 ? `- …and ${changed.length - 50} more` : '',
          '',
        ]
      : []),
    ...(by('error').length
      ? [
          '**Failed to render**',
          '',
          ...by('error').map((r) => `- \`${r.id}\``),
          '',
        ]
      : []),
    ...(by('unstable').length
      ? [
          `Unstable, so not compared: ${by('unstable')
            .map((r) => `\`${r.id}\``)
            .join(
              ', ',
            )}. Set \`chromatic: { disableSnapshot: true }\` on a story to skip it.`,
          '',
        ]
      : []),
    'Download the **visual-regression-report** artifact and open `index.html` for the base, head and diff images.',
  ].filter((l) => l !== undefined);
  writeFileSync(join(OUT, 'summary.md'), `${md.join('\n')}\n`);
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  return Object.fromEntries(counts);
}

async function main() {
  if (!args.base || !args.head)
    throw new Error(
      'Usage: node compare.mjs --base <dir> --head <dir> [--out report]',
    );
  mkdirSync(join(OUT, 'images'), { recursive: true });
  const startedAt = Date.now();
  const [base, head] = await Promise.all([serve(args.base), serve(args.head)]);
  const baseIds = new Set(storyIds(base.root));
  const headIds = new Set(storyIds(head.root));
  const ids = [...new Set([...headIds, ...baseIds])]
    .filter((id) => !args.only || id.includes(args.only))
    .sort();

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const page = await context.newPage();
      const diffPage = await context.newPage();
      while (next < ids.length) {
        const id = ids[next++];
        try {
          results.push(
            await checkStory(
              page,
              diffPage,
              base,
              head,
              id,
              baseIds.has(id),
              headIds.has(id),
            ),
          );
        } catch (error) {
          results.push({
            id,
            status: 'error',
            message: String(error?.message ?? error).split('\n')[0],
          });
        }
        if (results.length % 50 === 0)
          console.log(`${results.length}/${ids.length} stories`);
      }
    }),
  );
  await browser.close();
  base.server.close();
  head.server.close();

  const counts = writeReport(
    results.sort((a, b) => a.id.localeCompare(b.id)),
    startedAt,
  );
  console.log(
    Object.entries(counts)
      .map(([s, n]) => `${s}: ${n}`)
      .join(', '),
  );
  console.log(`Report: ${join(OUT, 'index.html')}`);
  if (args['fail-on-change'] && (counts.changed || counts.error))
    process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
