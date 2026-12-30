// Turns the normal build into a Chrome extension folder: dist-extension/
// Load it in chrome://extensions with "Load unpacked", or zip it for the Chrome Web Store.
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const out = 'dist-extension';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const manifest = JSON.parse(readFileSync('extension/manifest.json', 'utf8'));
manifest.version = pkg.version;
writeFileSync(`${out}/manifest.json`, JSON.stringify(manifest, null, 2));
copyFileSync('extension/extension-worker.js', `${out}/extension-worker.js`);
// The website's offline worker is not needed (or allowed) inside an extension.
rmSync(`${out}/sw.js`, { force: true });
console.log(`Chrome extension ready in ${out}/ (version ${manifest.version})`);
