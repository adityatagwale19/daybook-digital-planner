// Puts the website and the planner together for GitHub Pages: dist-pages/
//   /      the website (site/), with icons filled in and its script bundled
//   /app/  the planner (dist/, from `npm run build`)
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as Icons from 'lucide-react';
import { build } from 'vite';

const out = 'dist-pages';
if (!existsSync('dist/index.html')) {
  console.error('Build the app first: npm run build');
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
cpSync('site', out, { recursive: true, filter: (src) => !src.includes(`site${'/'}src`) });
cpSync('dist', `${out}/app`, { recursive: true });

// Same fonts as the app, served from this site (no outside font host).
const fonts = {
  'fraunces.woff2': '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2',
  'instrument-sans.woff2':
    '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
  'caveat.woff2': '@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2',
};
mkdirSync(`${out}/fonts`, { recursive: true });
for (const [name, from] of Object.entries(fonts))
  cpSync(`node_modules/${from}`, `${out}/fonts/${name}`);

// <i data-icon="calendar-days"></i> becomes the Lucide icon's SVG, as in the app.
const pascal = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const html = readFileSync('site/index.html', 'utf8').replace(
  /<i data-icon="([a-z0-9-]+)"(?: class="([^"]*)")?\s*>\s*<\/i\s*>/g,
  (_, name, extra = '') => {
    const Icon = Icons[pascal(name)];
    if (!Icon) throw new Error(`Unknown icon: ${name}`);
    return renderToStaticMarkup(
      createElement(Icon, { className: `ic ${extra}`.trim(), 'aria-hidden': true, size: 24 }),
    );
  },
);
if (html.includes('data-icon')) throw new Error('An icon placeholder was left in site/index.html');
writeFileSync(`${out}/index.html`, html);

// The site's script, bundled with the app code it reuses (the quick-add parser).
await build({
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  resolve: { alias: { '@': resolve('src') } },
  build: {
    outDir: out,
    emptyOutDir: false,
    minify: true,
    lib: { entry: 'site/src/main.ts', formats: ['es'], fileName: () => 'main.js' },
  },
});

console.log(`Website and app ready in ${out}/ (app at /app/)`);
