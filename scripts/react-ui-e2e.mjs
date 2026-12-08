// Browser check of the React UI collection: every entry's primary
// interaction, overlays across a theme switch, touch at phone width, lazy
// loading, and the copied code type-checked and run outside this project.
//
//   npm run build
//   npm run verify:react-ui            (serves ./out itself)
//   npm run verify:react-ui -- http://localhost:3000
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { build } from 'esbuild';
import { loadPlaywright, root, serveOut } from './layerwake-browser.mjs';
import {
  uiBatchFour,
  uiBatchOne,
  uiBatchThree,
  uiBatchTwo,
} from './react-ui-behaviors.mjs';

const { chromium } = loadPlaywright();
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(
    `${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`
  );
};

const sourceDir = path.join(root, 'components/motion/sources');
const sources = {};
for (const file of await readdir(sourceDir))
  sources[file.replace(/\.json$/, '')] = JSON.parse(
    await readFile(path.join(sourceDir, file), 'utf8')
  );
const uiCatalog = await readFile(
  path.join(root, 'components/motion/catalog-react-ui.ts'),
  'utf8'
);
const uiSlugs = [...uiCatalog.matchAll(/^\s+slug: '([^']+)'/gm)].map(
  (m) => m[1]
);

const served = process.argv[2] ? null : await serveOut();
const base = process.argv[2] ?? served.base;
const tmp = await mkdtemp(path.join(os.tmpdir(), 'layerwake-react-ui-'));
const browser = await chromium.launch();
const errors = [];
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
};

try {
  /* ------------------------------------------------ lazy loading */
  {
    const context = await browser.newContext({
      viewport: { width: 1360, height: 900 },
    });
    const page = await context.newPage();
    const scripts = [];
    page.on('response', async (r) => {
      if (r.url().endsWith('.js')) scripts.push(await r.text().catch(() => ''));
    });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    const home = scripts.filter((s) =>
      /MuiButtonBase|MuiDataGrid/.test(s)
    ).length;
    scripts.length = 0;
    await page.goto(`${base}/motion`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const gallery = scripts.filter((s) =>
      /MuiButtonBase|MuiDataGrid/.test(s)
    ).length;
    check(
      'home and the top of the gallery load no MUI code',
      home === 0 && gallery === 0,
      `home=${home} gallery=${gallery}`
    );
    await context.close();
  }

  /* --------------------------------------- every entry's interaction */
  const context = await browser.newContext({
    viewport: { width: 1360, height: 900 },
  });
  const page = await context.newPage();
  watch(page);
  await page.goto(`${base}/motion?collection=react-ui`, {
    waitUntil: 'networkidle',
  });
  check(
    'the React UI collection URL filters to that collection',
    (await page.locator('.mgx-entry').count()) === uiSlugs.length &&
      (await page
        .getByRole('button', { name: /^React UI/ })
        .getAttribute('aria-pressed')) === 'true',
    `${await page.locator('.mgx-entry').count()} of ${uiSlugs.length}`
  );
  await page.getByLabel('Source', { exact: true }).selectOption('mui');
  check(
    'the source filter narrows to Built with MUI and keeps it in the URL',
    (await page.locator('.mgx-entry').count()) ===
      uiSlugs.filter((s) =>
        /source: 'mui'/.test(
          uiCatalog.split(`slug: '${s}'`)[1].split('slug:')[0]
        )
      ).length && new URL(page.url()).searchParams.get('source') === 'mui'
  );
  await page.getByLabel('Source', { exact: true }).selectOption('all');

  await uiBatchOne(page, check);
  await uiBatchTwo(page, check);
  await uiBatchThree(page, check);
  await uiBatchFour(page, check);

  /* --------------------------- overlays, portals and a theme switch */
  {
    const entry = page.locator('#saved-search-presets');
    await entry
      .getByRole('button', { name: 'Reset Saved Search Presets' })
      .click();
    await entry.locator('.lw-mui').waitFor();
    await entry.getByRole('button', { name: 'Saved searches' }).click();
    const menu = page.getByRole('menu');
    await menu.waitFor();
    const paper = () =>
      menu.evaluate(
        (m) => getComputedStyle(m.closest('.MuiPaper-root')).backgroundColor
      );
    const before = await paper();
    const inBody = await menu.evaluate((m) => !m.closest('.lw-app'));
    await page.evaluate(() =>
      document.querySelector('.lw-theme-toggle').click()
    );
    await page.waitForFunction(
      () => document.documentElement.dataset.theme === 'light'
    );
    await page.waitForTimeout(700);
    const after = await paper();
    check(
      'a portal menu stays open and takes the new theme',
      inBody &&
        (await menu.isVisible()) &&
        before === 'rgb(18, 18, 18)' &&
        after === 'rgb(255, 255, 255)',
      `${before} → ${after}`
    );
    await page.keyboard.press('Escape');

    const field = page.locator('#create-or-select-field').getByRole('combobox');
    await page
      .locator('#create-or-select-field')
      .getByRole('button', { name: /^Reset/ })
      .click();
    await field.waitFor();
    await field.fill('Bosun');
    await page.getByRole('option', { name: /Create “Bosun”/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Create a new label' });
    await dialog.waitFor();
    const contained = await dialog.evaluate((d) => {
      const root = d.closest('.MuiModal-root');
      return {
        inStage: !!root.closest('#create-or-select-field .lw-mui-stage'),
        position: getComputedStyle(root).position,
        bg: getComputedStyle(d).backgroundColor,
        pageHidden: document
          .querySelector('.lw-home__nav')
          .getAttribute('aria-hidden'),
      };
    });
    await page.evaluate(() =>
      document.querySelector('.lw-theme-toggle').click()
    );
    await page.waitForFunction(
      () => document.documentElement.dataset.theme === 'dark'
    );
    await page.waitForTimeout(700);
    const darkBg = await dialog.evaluate(
      (d) => getComputedStyle(d).backgroundColor
    );
    check(
      'a dialog opens inside its stage, leaves the page usable, and follows the theme while open',
      contained.inStage &&
        contained.position === 'absolute' &&
        contained.pageHidden !== 'true' &&
        contained.bg === 'rgb(255, 255, 255)' &&
        darkBg === 'rgb(18, 18, 18)',
      JSON.stringify({ ...contained, darkBg })
    );
    await dialog.getByLabel('Label name').press('Escape');
    await dialog.waitFor({ state: 'detached' });
    check(
      'closing the dialog returns focus to the field that opened it',
      await page.evaluate(
        () => !!document.activeElement?.closest('#create-or-select-field')
      )
    );
  }
  await context.close();

  /* ----------------------------- nothing clipped by its preview stage */
  for (const viewport of [
    { width: 1360, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const ctx = await browser.newContext({ viewport });
    const p = await ctx.newPage();
    watch(p);
    await p.goto(`${base}/motion?collection=react-ui`, {
      waitUntil: 'networkidle',
    });
    const clipped = [];
    for (const slug of uiSlugs) {
      await p.locator(`#${slug}`).scrollIntoViewIfNeeded();
      await p.locator(`#${slug} .lw-mui`).first().waitFor({ timeout: 10000 });
      await p.waitForTimeout(120);
      const [sh, ch, sw, cw] = await p
        .locator(`#${slug} .mgx-stage`)
        .evaluate((s) => [
          s.scrollHeight,
          s.clientHeight,
          s.scrollWidth,
          s.clientWidth,
        ]);
      if (sh > ch + 1 || sw > cw + 1)
        clipped.push(`${slug} ${sw}×${sh} in ${cw}×${ch}`);
    }
    check(
      `at ${viewport.width}px no preview is clipped by its stage`,
      clipped.length === 0,
      clipped.join(' | ')
    );
    await ctx.close();
  }

  /* ------------------------------------------------ phone and touch */
  {
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const p = await phone.newPage();
    watch(p);
    await p.goto(`${base}/motion?collection=react-ui#card-choice-group`, {
      waitUntil: 'networkidle',
    });
    const c = p.locator('#card-choice-group');
    await c.locator('.lw-mui').waitFor();
    await c
      .getByText('High resolution with crop marks.', { exact: true })
      .tap();
    await c
      .getByText('Fast preview at screen resolution.', { exact: true })
      .tap();
    const chose = /Export with Draft/.test(
      await c.getByRole('status').innerText()
    );
    const q = p.locator('#quantity-stock-stepper');
    await q.scrollIntoViewIfNeeded();
    await q.locator('.lw-mui').waitFor();
    await q.getByRole('button', { name: 'Increase quantity' }).tap();
    const tapped = /\$103\.50/.test(await q.getByRole('status').innerText());
    const fits = await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    );
    check(
      'phone: taps select cards and step quantities, with no page overflow',
      chose && tapped && fits,
      `${chose} ${tapped} ${fits}`
    );
    await phone.close();
  }

  /* ------------------------- copied code, type-checked outside the repo */
  {
    const dir = path.join(tmp, 'copied');
    for (const slug of Object.keys(sources)) {
      const d = path.join(dir, slug);
      await mkdir(d, { recursive: true });
      for (const f of sources[slug].files)
        await writeFile(path.join(d, f.name), f.code);
      await writeFile(path.join(d, 'usage.tsx'), sources[slug].usage);
    }
    await writeFile(
      path.join(dir, 'globals.d.ts'),
      "declare module '*.css';\n"
    );
    const nm = path.join(root, 'node_modules');
    await writeFile(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2020',
          lib: ['dom', 'dom.iterable', 'es2022'],
          jsx: 'react-jsx',
          module: 'esnext',
          moduleResolution: 'bundler',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          isolatedModules: true,
          baseUrl: '.',
          // Resolve packages from this project's install, as an outside
          // project with the documented dependencies would.
          paths: { '*': [`${nm}/@types/*`, `${nm}/*`] },
          typeRoots: [`${nm}/@types`],
          types: ['react', 'react-dom'],
        },
        include: ['**/*.ts', '**/*.tsx'],
      })
    );
    let output = '';
    try {
      await promisify(execFile)(path.join(nm, '.bin/tsc'), ['-p', dir], {
        maxBuffer: 1 << 24,
      });
    } catch (error) {
      output = String(error.stdout || error.message);
    }
    const failing = [
      ...new Set([...output.matchAll(/^([\w-]+)\//gm)].map((m) => m[1])),
    ];
    check(
      `all ${Object.keys(sources).length} copied examples type-check in an isolated project`,
      output === '',
      failing.length
        ? `${failing.join(', ')}: ${output.split('\n')[0]}`
        : output.slice(0, 200)
    );

    // Run one copied example per dependency family, in both themes.
    const families = new Map();
    for (const slug of uiSlugs) {
      const key =
        Object.keys(sources[slug].packages)
          .filter((p) => p.startsWith('@mui/x-'))
          .join('+') || '@mui/material';
      if (!families.has(key)) families.set(key, slug);
    }
    const ctx = await browser.newContext({
      viewport: { width: 900, height: 700 },
    });
    for (const [family, slug] of families) {
      const d = path.join(dir, slug);
      await writeFile(
        path.join(d, 'main.tsx'),
        "import { createRoot } from 'react-dom/client';\nimport Demo from './usage';\ncreateRoot(document.getElementById('root')!).render(<Demo />);\n"
      );
      await build({
        entryPoints: [path.join(d, 'main.tsx')],
        outfile: path.join(d, 'bundle.js'),
        bundle: true,
        jsx: 'automatic',
        nodePaths: [nm],
        define: { 'process.env.NODE_ENV': '"production"' },
        logLevel: 'silent',
      });
      for (const theme of ['dark', 'light']) {
        await writeFile(
          path.join(d, `${theme}.html`),
          `<!doctype html><html data-theme="${theme}"><meta charset="utf-8"><body style="margin:0;padding:32px;font-family:system-ui;background:${theme === 'dark' ? '#080808' : '#f5f5f5'}"><div id="root"></div><script src="bundle.js"></script>`
        );
        const tab = await ctx.newPage();
        const tabErrors = [];
        tab.on('pageerror', (e) => tabErrors.push(e.message));
        tab.on(
          'console',
          (m) => m.type() === 'error' && tabErrors.push(m.text())
        );
        await tab.goto(pathToFileURL(path.join(d, `${theme}.html`)).href);
        await tab
          .locator('.lw-mui')
          .waitFor({ timeout: 5000 })
          .catch(() => {});
        const color = await tab.evaluate(() => {
          const el = document.querySelector('.lw-mui');
          return el ? getComputedStyle(el).color : null;
        });
        const want =
          theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(10, 10, 10)';
        check(
          `copied ${slug} (${family}) runs standalone in ${theme}`,
          color === want && tabErrors.length === 0,
          `${color} ${tabErrors[0] ?? ''}`
        );
        await tab.close();
      }
    }
    await ctx.close();
  }

  check(
    'no console or page errors',
    errors.length === 0,
    errors.slice(0, 3).join(' | ')
  );
} finally {
  await browser.close();
  served?.close();
}

const failed = results.filter((r) => !r.ok);
console.log(
  `\n${results.length - failed.length}/${results.length} checks passed. Artifacts: ${tmp}`
);
process.exit(failed.length ? 1 : 0);
