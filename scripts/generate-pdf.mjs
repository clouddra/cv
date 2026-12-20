import { createServer } from 'node:http';
import { mkdir, readdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
const DIST_DIR = join(ROOT, 'dist');
const OUT_PDF = join(DIST_DIR, 'cv.pdf');
const ARTIFACTS_DIR = join(ROOT, '.playwright-artifacts');
const TAKE_SCREENSHOTS = process.argv.includes('--screenshots');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
};

function startStaticServer(dir) {
  return new Promise((resolveServer, rejectServer) => {
    const server = createServer(async (req, res) => {
      try {
        const urlPath = (req.url || '/').split('?')[0];
        const safePath = urlPath === '/' ? '/index.html' : urlPath;
        const filePath = join(dir, safePath);
        const info = await stat(filePath);
        if (!info.isFile()) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const body = await readFile(filePath);
        const mime = MIME_TYPES[extname(filePath)] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });

    server.on('error', rejectServer);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolveServer({ server, url: `http://127.0.0.1:${address.port}` });
    });
  });
}

function countPdfPages(pdfBuffer) {
  const text = pdfBuffer.toString('latin1');
  const matches = text.match(/\/Type\s*\/Page\b(?!s)/g);
  return matches ? matches.length : 0;
}

async function clearOldScreenshots(dir) {
  try {
    const entries = await readdir(dir);
    await Promise.all(
      entries
        .filter((name) => /^page-\d+\.png$/.test(name))
        .map((name) => unlink(join(dir, name))),
    );
  } catch {
    // Directory may not exist yet
  }
}

async function main() {
  const { server, url } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch();

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    const page = await context.newPage();

    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-paginated="true"]', { timeout: 10000 });
    await page.evaluate(() => document.fonts.ready);

    if (errors.length > 0) {
      throw new Error(`Console/page errors detected:\n${errors.join('\n')}`);
    }

    const metrics = await page.evaluate(() => {
      const sheets = Array.from(document.querySelectorAll('[data-page]'));
      const fullText = sheets.map((s) => s.innerText).join('\n');
      const pages = sheets.map((sheet, index) => {
        const content = sheet.querySelector('[data-page-content]');
        const footer = sheet.querySelector('[data-page-footer]');
        const style = getComputedStyle(sheet);
        const padTop = Number.parseFloat(style.paddingTop) || 0;
        const padBottom = Number.parseFloat(style.paddingBottom) || 0;
        const footerH = footer ? footer.getBoundingClientRect().height : 0;
        const availableH = sheet.clientHeight - padTop - padBottom - footerH;
        const usedH = content ? content.getBoundingClientRect().height : 0;
        return {
          page: index + 1,
          scrollHeight: sheet.scrollHeight,
          clientHeight: sheet.clientHeight,
          overflow: sheet.scrollHeight - sheet.clientHeight,
          fillRatio: availableH > 0 ? usedH / availableH : 0,
        };
      });
      return { pages, fullText };
    });

    if (metrics.pages.length === 0) {
      throw new Error('No [data-page] elements found.');
    }

    for (const p of metrics.pages) {
      const pct = Math.round(p.fillRatio * 100);
      console.log(`Page ${p.page}: fill=${pct}% (scroll=${p.scrollHeight}px, client=${p.clientHeight}px)`);
      if (p.overflow > 1) {
        throw new Error(`Page ${p.page} overflows by ${p.overflow}px`);
      }
    }

    const lastPage = metrics.pages[metrics.pages.length - 1];
    if (metrics.pages.length > 1 && lastPage.fillRatio < 0.25) {
      console.warn(`Warning: Page ${lastPage.page} is lightly filled (${Math.round(lastPage.fillRatio * 100)}%).`);
    }

    // Verify generic ATS section reading order (decoupled from specific company names)
    const expectedOrder = ['Technical Skills', 'Experience', 'Education'];
    let cursor = -1;
    for (const heading of expectedOrder) {
      const pos = metrics.fullText.indexOf(heading, cursor + 1);
      if (pos === -1) {
        throw new Error(`ATS order check failed: "${heading}" not found after index ${cursor}`);
      }
      cursor = pos;
    }

    if (TAKE_SCREENSHOTS) {
      await mkdir(ARTIFACTS_DIR, { recursive: true });
      await clearOldScreenshots(ARTIFACTS_DIR);
      const locators = page.locator('[data-page]');
      const count = await locators.count();
      for (let i = 0; i < count; i++) {
        const shotPath = join(ARTIFACTS_DIR, `page-${i + 1}.png`);
        await locators.nth(i).screenshot({ path: shotPath });
        console.log(`Saved screenshot: ${shotPath}`);
      }
    }

    // Verify print media does not collapse pagination (guards ResizeObserver on hidden stage)
    await page.emulateMedia({ media: 'print' });
    const printPageCount = await page.locator('[data-page]').count();
    if (printPageCount !== metrics.pages.length) {
      throw new Error(`Print media collapsed pages (${printPageCount}) !== screen pages (${metrics.pages.length})`);
    }

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });

    const pdfPageCount = countPdfPages(pdfBuffer);
    if (pdfPageCount !== metrics.pages.length) {
      throw new Error(`PDF page count (${pdfPageCount}) !== DOM page count (${metrics.pages.length})`);
    }

    await writeFile(OUT_PDF, pdfBuffer);
    console.log(`Generated ${OUT_PDF} (${pdfPageCount} pages, ${(pdfBuffer.length / 1024).toFixed(1)} KB) — ATS reading order OK.`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
