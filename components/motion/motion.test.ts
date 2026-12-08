import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { collectSources } from '../../scripts/build-motion-sources.mjs';
import {
  CATALOG,
  CATEGORIES,
  COLLECTIONS,
  EXPECTED_TOTAL,
  MOTION_TOTAL,
  collectionOf,
} from './catalog';
import rootPackage from '../../package.json';
import type { MotionSource } from './types';

const items = path.join(__dirname, 'items');
const slugs = readdirSync(items).sort();
const listing = (slug: string): MotionSource =>
  JSON.parse(
    readFileSync(path.join(__dirname, 'sources', `${slug}.json`), 'utf8')
  );
const loaders = readFileSync(
  path.join(__dirname, 'loaders.generated.ts'),
  'utf8'
);

describe('motion gallery registry', () => {
  it(`ships exactly ${EXPECTED_TOTAL} components`, () => {
    expect(CATALOG).toHaveLength(EXPECTED_TOTAL);
    expect(slugs).toHaveLength(EXPECTED_TOTAL);
  });

  it('keeps both collections at 100 and puts every category in a collection', () => {
    expect(CATALOG.filter((e) => collectionOf(e) === 'motion')).toHaveLength(
      MOTION_TOTAL
    );
    // The React UI expansion is complete at 100 (78 MUI, 22 originals).
    const ui = CATALOG.filter((e) => collectionOf(e) === 'react-ui');
    expect(ui).toHaveLength(100);
    expect(ui.filter((e) => e.source === 'mui')).toHaveLength(78);
    const ids = COLLECTIONS.map((c) => c.id);
    for (const c of CATEGORIES) expect(ids, c.id).toContain(c.collection);
  });

  it('labels where every React UI entry comes from, and links MUI docs', () => {
    for (const entry of CATALOG.filter((e) => collectionOf(e) === 'react-ui')) {
      expect(['mui', 'original'], entry.slug).toContain(entry.source);
      if (entry.source === 'mui') {
        expect(entry.docs?.length, entry.slug).toBeGreaterThan(0);
        for (const doc of entry.docs!)
          expect(doc.href, entry.slug).toMatch(/^https:\/\/mui\.com\//);
      }
    }
  });

  it('has unique slugs and names', () => {
    expect(new Set(CATALOG.map((e) => e.slug)).size).toBe(CATALOG.length);
    expect(new Set(CATALOG.map((e) => e.name)).size).toBe(CATALOG.length);
  });

  it('pairs every catalog entry with a demo, a component and a source listing', () => {
    expect(CATALOG.map((e) => e.slug).sort()).toEqual(slugs);
    for (const { slug } of CATALOG) {
      const files = readdirSync(path.join(items, slug));
      expect(files, slug).toEqual(
        expect.arrayContaining(['demo.tsx', `${slug}.tsx`])
      );
      // Motion components carry their own CSS; MUI ones style through the theme.
      if (collectionOf(CATALOG.find((e) => e.slug === slug)!) === 'motion')
        expect(files, slug).toContain(`${slug}.css`);
      expect(loaders, slug).toContain(
        `'${slug}': lazy(() => import('./items/${slug}/demo'))`
      );
      expect(loaders, slug).toContain(`import('./sources/${slug}.json')`);
    }
  });

  it('gives every entry a known category and the text the card needs', () => {
    const ids = CATEGORIES.map((c) => c.id);
    for (const entry of CATALOG) {
      expect(ids, entry.slug).toContain(entry.category);
      expect(entry.slug, entry.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(entry.purpose.length, entry.slug).toBeGreaterThan(15);
      expect(entry.cue.length, entry.slug).toBeGreaterThan(8);
      expect(entry.keywords.length, entry.slug).toBeGreaterThan(0);
    }
  });
});

describe('motion gallery sources', () => {
  it('shows exactly the files the previews run', async () => {
    const fresh = await collectSources();
    expect(Object.keys(fresh).sort()).toEqual(slugs);
    for (const slug of slugs) expect(listing(slug), slug).toEqual(fresh[slug]);
  });

  it('keeps copied code to its own files, React and the packages it declares', () => {
    const deps = rootPackage.dependencies as Record<string, string>;
    for (const slug of slugs) {
      const { usage, files, packages } = listing(slug);
      const names = files.map((f) => f.name.replace(/\.(tsx?|css)$/, ''));
      for (const [name, range] of Object.entries(packages))
        expect(deps[name], `${slug}: ${name}`).toBe(range);
      if (collectionOf(CATALOG.find((e) => e.slug === slug)!) === 'motion')
        expect(packages, slug).toEqual({});
      for (const code of [usage, ...files.map((f) => f.code)]) {
        const imports = [
          ...code.matchAll(/from '([^']+)'|import '([^']+)'/g),
        ].map((m) => m[1] ?? m[2]);
        for (const source of imports) {
          if (source === 'react' || source === 'react-dom') continue;
          if (!source.startsWith('.')) {
            const pkg = source.match(/^(@[^/]+\/)?[^/]+/)![0];
            expect(Object.keys(packages), `${slug}: ${source}`).toContain(pkg);
            continue;
          }
          expect(source, `${slug}: ${source}`).toMatch(/^\.\//);
          const local = source.slice(2).replace(/\.css$/, '');
          expect(names, `${slug}: ${source}`).toContain(local);
        }
      }
      const component = files.find((f) => f.kind === 'component')!;
      if (files.some((f) => f.kind === 'css'))
        expect(component.code, slug).toContain(`import './${slug}.css'`);
      for (const file of files)
        expect(file.code, slug).not.toMatch(/--lw-|url\(|@import|shared\//);
    }
  });

  it('gives every animated component a reduced-motion path', () => {
    for (const slug of slugs) {
      const all = listing(slug)
        .files.map((f) => f.code)
        .join('\n');
      const animated =
        /animation|transition|\.animate\(|requestAnimationFrame|setInterval|setTimeout/.test(
          all
        );
      if (animated)
        expect(all, slug).toMatch(/prefers-reduced-motion|useReducedMotion/);
    }
  });
});
