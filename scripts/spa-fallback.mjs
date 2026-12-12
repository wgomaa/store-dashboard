// The dashboard is a single page, but the same fallback keeps deep links working
// if routes are added later. GitHub Pages serves 404.html for unknown paths.
import { copyFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await copyFile(new URL('index.html', dist), new URL('404.html', dist));
console.log('spa fallback written: dist/404.html');
