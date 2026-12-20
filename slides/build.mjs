// node slides/build.mjs → slides/out/slides.html (+ PDF via WeasyPrint)
import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
await build({ logLevel: 'error', root: here, build: { ssr: path.join(here, 'ssr.tsx'), outDir: path.join(here, 'out/ssr'), emptyOutDir: true } });
const { render } = await import(path.join(here, 'out/ssr/ssr.js'));
const live = '/mnt/project-files/ge-healthcare-case/dashboard_live.png';
let shot = null;
if (fs.existsSync(live)) { fs.copyFileSync(live, path.join(here, 'out/dashboard.png')); shot = 'dashboard.png'; }
const css = fs.readFileSync(path.join(here, 'slides.css'), 'utf8');
// Optional client logo: drop the official file from the competition kit at this path to show it.
const logo = '/mnt/project-files/ge-healthcare-case/gehc_logo_chip.png';
let logoTag = '<span class="forge">Prepared for GE HealthCare</span>';
if (fs.existsSync(logo)) { fs.copyFileSync(logo, path.join(here, 'out/gehc_logo.png')); logoTag = '<img class="clientlogo" src="gehc_logo.png" alt="GE HealthCare"/>'; }
let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Team Plan A · GE HealthCare case · TRINETRA·MED</title><style>${css}</style></head><body>${render(shot)}</body></html>`;
html = html.replace(/<div class="team">/g, `<div class="team">${logoTag}<span class="sep">|</span>`);
fs.writeFileSync(path.join(here, 'out/slides.html'), html);
console.log('html ok, shot:', !!shot);
