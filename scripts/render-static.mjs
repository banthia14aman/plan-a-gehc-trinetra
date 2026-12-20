// node scripts/render-static.mjs → dist-static/dashboard.html (static markup + CSS) for print/screenshot
import { build } from 'vite';
import fs from 'node:fs';
await build({ logLevel: 'error', build: { ssr: 'scripts/ssr-entry.tsx', outDir: 'dist-ssr', emptyOutDir: true } });
const { render } = await import('../dist-ssr/ssr-entry.js');
let html = await render();
const cssVars = Object.fromEntries([...fs.readFileSync('src/styles.css', 'utf8').matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]+)/g)].map((m) => [m[1], m[2]]));
html = html.replace(/(fill|stroke)="var\(--([\w-]+)\)"/g, (_, a, v) => `${a}="${cssVars[v] ?? '#888'}"`);
const css = fs.readFileSync('src/styles.css', 'utf8');
const print = `.flow{display:flex} .step{flex:1;margin-right:8px} .timeline{display:block} .tl-ctl{display:flex;margin-bottom:6px} .tl-track{display:flex} .tick{flex:1;margin-right:4px} .tl-now{display:block;margin-top:6px} .row2{display:flex} .row2>.card{flex:1;margin-right:8px} .grid{display:flex} .grid>.col:nth-child(1){width:350px;flex:none;margin-right:8px} .grid>.col:nth-child(2){flex:1;margin-right:8px} .grid>.col:nth-child(3){width:420px;flex:none} .kpis{display:flex} .kpi{margin-left:10px} @page{size:1600px 1130px;margin:0} body{width:1600px} .app{height:auto} .tl-ctl button,.seg button{flex:none;width:auto;display:inline-block} .tl-ctl{width:420px} .tick{display:block;text-align:center} .tick span,.tick small{display:block} .tl-now{margin-top:10px} .cov-num{margin-bottom:14px} .bars{margin-top:18px} .intake table{table-layout:fixed} .auditbar{display:flex} .chain{display:block} .blk{display:inline-block;margin:2px} .grid{grid-template-columns:350px 790px 420px} .mapcard{height:470px;min-height:0} .map-wrap{height:430px;flex:none} .feed{max-height:300px;overflow:hidden} .options .opt{margin-bottom:5px}`;
fs.mkdirSync('dist-static', { recursive: true });
fs.writeFileSync('dist-static/dashboard.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}\n${print}</style></head><body><div id="root">${html}</div></body></html>`);
console.log('ok', html.length);
