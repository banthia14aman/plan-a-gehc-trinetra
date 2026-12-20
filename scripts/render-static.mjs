// node scripts/render-static.mjs → dist-static/dashboard.html (static markup + CSS) for print/screenshot
import { build } from 'vite';
import fs from 'node:fs';
await build({ logLevel: 'error', build: { ssr: 'scripts/ssr-entry.tsx', outDir: 'dist-ssr', emptyOutDir: true } });
const { render } = await import('../dist-ssr/ssr-entry.js');
const html = await render();
const css = fs.readFileSync('src/styles.css', 'utf8');
const print = `@page{size:1600px 1010px;margin:0} body{width:1600px} .app{height:1010px} .grid{grid-template-columns:350px 790px 420px} .mapcard{height:470px;min-height:0} .map-wrap{height:430px;flex:none} .feed{max-height:300px;overflow:hidden} .options .opt{margin-bottom:5px}`;
fs.mkdirSync('dist-static', { recursive: true });
fs.writeFileSync('dist-static/dashboard.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}\n${print}</style></head><body><div id="root">${html}</div></body></html>`);
console.log('ok', html.length);
