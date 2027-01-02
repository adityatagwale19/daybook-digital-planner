// Checks the website in site/: every local image and link points at a real file,
// and the planner link goes to app/.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('site/index.html', 'utf8');
const css = readFileSync('site/styles.css', 'utf8');
const local = (url: string) => !/^(https?:|mailto:|#|app\/|\.\/?$|data:)/.test(url);
const files = (re: RegExp, text: string) => [...text.matchAll(re)].map((m) => m[1]).filter(local);

describe('website', () => {
  it('has every image, icon and local file it points at', () => {
    const refs = files(/(?:src|href)="([^"]+)"/g, html);
    expect(refs.length).toBeGreaterThan(10);
    for (const ref of refs.map((r) => r.split('?')[0])) {
      // Fonts are copied in and main.js is bundled by scripts/build-pages.mjs.
      if (ref.startsWith('fonts/') || ref === 'main.js') continue;
      expect(existsSync(`site/${ref}`), ref).toBe(true);
    }
  });

  it('links to the planner in app/ and forwards old app links there', () => {
    expect(html).toContain('href="app/"');
    expect(html).toContain("location.replace('app/'");
  });

  it('bundles a script that exists', () => {
    expect(existsSync('site/src/main.ts')).toBe(true);
  });

  it('gives every image a text alternative', () => {
    for (const tag of html.match(/<img\b[^>]*>/g) ?? []) expect(tag).toMatch(/\balt="/);
  });

  it('loads only fonts that the build copies in', () => {
    const fonts = files(/url\('([^']+\.woff2)'\)/g, css);
    const build = readFileSync('scripts/build-pages.mjs', 'utf8');
    for (const f of fonts) expect(build).toContain(`'${f.replace('fonts/', '')}'`);
  });
});
