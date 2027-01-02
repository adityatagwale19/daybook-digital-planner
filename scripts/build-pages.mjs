// Puts the website and the planner together for GitHub Pages: dist-pages/
//   /      the website (site/)
//   /app/  the planner (dist/, from `npm run build`)
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const out = 'dist-pages';
if (!existsSync('dist/index.html')) {
  console.error('Build the app first: npm run build');
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
cpSync('site', out, { recursive: true });
cpSync('dist', `${out}/app`, { recursive: true });

// The website uses the same fonts as the app, served from this site (no outside font host).
const fonts = {
  'fraunces.woff2': '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2',
  'instrument-sans.woff2':
    '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
  'caveat.woff2': '@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2',
};
mkdirSync(`${out}/fonts`, { recursive: true });
for (const [name, from] of Object.entries(fonts))
  cpSync(`node_modules/${from}`, `${out}/fonts/${name}`);

console.log(`Website and app ready in ${out}/ (app at /app/)`);
