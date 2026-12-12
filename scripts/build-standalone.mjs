import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
let html = readFileSync(path.join(dist, 'index.html'), 'utf8');
const script = html.match(/<script\s+type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/);
const stylesheet = html.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/);
if (!script || !stylesheet) throw new Error('Production HTML is missing its JavaScript or stylesheet bundle.');

const js = readFileSync(path.resolve(dist, script[1].replace(/^\//, '')), 'utf8').replace(/<\/script/gi, '<\\/script');
const css = readFileSync(path.resolve(dist, stylesheet[1].replace(/^\//, '')), 'utf8');
const worker = readFileSync(path.join(root, 'public', 'worker.js'), 'utf8');
const stockfishImage = readFileSync(path.join(root, 'public', 'stockfish-icon.png')).toString('base64');
const attribution = readFileSync(path.join(root, 'public', 'stockfish-icon.ATTRIBUTION.txt'), 'utf8');
const imageLicense = readFileSync(path.join(root, 'public', 'stockfish-icon.GPL-3.0.txt'), 'utf8');
const workerLiteral = JSON.stringify(worker).replace(/</g, '\\u003c');
const stockfishImageLiteral = JSON.stringify(`data:image/png;base64,${stockfishImage}`);
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const legalPanel = `<details class="asset-license"><summary>Stockfish image attribution and license</summary><pre>${escapeHtml(`${attribution}\n\n${imageLicense}`)}</pre></details>`;

html = html.replace(script[0], () => `<script>window.__WORKER_SRC__=${workerLiteral};window.__STOCKFISH_IMAGE__=${stockfishImageLiteral};</script>\n<script type="module">${js}</script>`);
html = html.replace(stylesheet[0], () => `<style>${css}</style>`);
html = html.replace('</body>', () => `${legalPanel}\n</body>`);
html = html.replace('</head>', '<style>.asset-license{max-width:900px;margin:12px auto;padding:10px}.asset-license pre{max-height:300px;overflow:auto;white-space:pre-wrap;font:12px/1.5 monospace}</style></head>');

const output = process.argv[2] ? path.resolve(process.argv[2]) : path.join(dist, 'Chess-Plus-download.html');
writeFileSync(output, html, 'utf8');
console.log(`Created ${output}`);
