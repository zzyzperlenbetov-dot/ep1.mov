import { $, $$, BY, calm, img, more } from './core.js';
const ABC = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЫЭЮЯ0123456789', any = () => ABC[Math.random() * ABC.length | 0], PW = 54, PH = 96;
const pics = new Map(), live = new Set(); let raf = 0, last = 0;
const look = s => { if (!pics.has(s.id)) { const p = { d: null }, i = new Image(); pics.set(s.id, p); i.onload = () => { const c = p.c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = PW; c.height = PH; x.drawImage(i, 0, 0, PW, PH); p.d = x.getImageData(0, 0, PW, PH).data; }; i.src = img.soft(s); } return pics.get(s.id); };
function size(k) { const { cv } = k, w = cv.clientWidth, h = cv.clientHeight, z = Math.min(devicePixelRatio || 1, 2.5); if (!w) return false; if (k.w === w && k.h === h) return true;
k.w = w; k.h = h; cv.width = Math.round(w * z); cv.height = Math.round(h * z); k.x = cv.getContext('2d'); k.x.scale(z, z); k.cw = w / Math.round(w / Math.min(12, Math.max(9.2, w / 12.5))); k.ch = k.cw * 1.5; k.cols = Math.round(w / k.cw) + 1; k.rows = Math.ceil(h / k.ch) + 1; k.low = h - Math.max(58, Math.min(70, h * .26)); k.cells = Array.from({ length: k.cols * k.rows }, () => ({ g: any(), at: Math.random() * 2600 }));
const n = more(k.s), room = Math.max(1, Math.floor((k.low - k.ch * .1) / k.ch) - 1), len = Math.min(n, room), step = Math.max(1, Math.floor(room / len)); k.lines = Array.from({ length: len }, (_, i) => ({ row: 1 + i * step, text: name(k, i), on: -1e9, off: -1e9 })); return true; }
const name = (k, i) => `СЕРИЯ ${k.s.eps.length + 1 + i % more(k.s)}`;
const shown = (l, j, t) => t > l.on + j * 55 && t < l.off + j * 38;
function draw(k, t) {
if (!size(k)) return; const { x, w, h, cols, rows, cw, ch, cells, lines, pic } = k, zoom = .86 + .05 * Math.sin(t / 3900), dx = .06 * Math.sin(t / 2300), dy = .04 * Math.cos(t / 3100), wave = (t / 2600) % 2.4 - .3;
if (!calm.matches && t > k.turn && !k.open) { const l = lines[k.i * 2 % lines.length]; l.text = name(k, k.i++); l.on = t; l.off = t + l.text.length * 55 + 1000; k.turn = l.off + 700; }
x.clearRect(0, 0, w, h); if (pic.c) { x.globalAlpha = .42; x.drawImage(pic.c, (.5 - zoom / 2 + dx) * PW, (.5 - zoom / 2 + dy) * PH, zoom * PW, zoom * PH, 0, 0, w, h); x.globalAlpha = 1; } x.textAlign = 'center'; x.textBaseline = 'middle'; const thin = `600 ${ch * .86}px ui-monospace,"SF Mono",SFMono-Regular,Menlo,"Roboto Mono",monospace`; x.font = thin;
for (let r = 0; r < rows; r++) { const y = (r + .2) * ch, fade = Math.min(1, Math.max(0, (k.low - y) / 26)); if (!fade) break; const l = lines.find(l => l.row === r), from = l ? Math.floor((cols - l.text.length) / 2) : 0, busy = l && t > l.on && t < l.off + 420;
for (let c = 0; c < cols; c++) { const q = cells[r * cols + c], j = c - from, mine = busy && j >= 0 && j < l.text.length, near = Math.abs(wave - (c / cols * .7 + r / rows)); if (mine && shown(l, j, t)) { x.fillStyle = '#fff'; x.fillText(l.text[j], c * cw, y); continue; }
if (t > q.at || mine || near < .05) { q.g = any(); q.at = t + 260 + Math.random() * 2400; }
let R = 200, G = 170, B = 130, L = .35; if (pic.d) { const u = Math.min(.999, Math.max(0, (c * cw / w - .5) * zoom + .5 + dx)), v = Math.min(.999, Math.max(0, (y / h - .5) * zoom + .5 + dy)), i = ((v * PH | 0) * PW + (u * PW | 0)) * 4; R = pic.d[i]; G = pic.d[i + 1]; B = pic.d[i + 2]; L = (.3 * R + .59 * G + .11 * B) / 255; const m = 235 / Math.max(46, R, G, B); R = R * m * .8 + 51; G = G * m * .8 + 51; B = B * m * .8 + 51; }
x.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${(Math.min(1, .2 + 1.05 * L + (near < .12 ? .35 * (1 - near / .12) : 0)) * fade * (busy ? .4 : 1)).toFixed(3)})`; x.fillText(q.g, c * cw, y); } }
}
const hidden = cv => document.hidden || $('#play') && !cv.closest('#play');
function tick(t) { raf = live.size ? requestAnimationFrame(tick) : 0; if (t - last < 60) return; last = t; live.forEach(k => { if (!k.cv.isConnected) live.delete(k); else if (!hidden(k.cv)) draw(k, t); }); }
const eye = new IntersectionObserver(l => l.forEach(e => { const k = e.target.cipher; if (!k) return; if (e.isIntersecting && !calm.matches) { live.add(k); if (!raf) raf = requestAnimationFrame(tick); } else live.delete(k); }));
export function seal(root) { $$('canvas[data-cipher]', root).forEach(cv => { if (cv.cipher) return; const s = BY[cv.dataset.cipher], k = cv.cipher = { cv, s, pic: look(s), i: 0, turn: performance.now() + 700 }; draw(k, performance.now()); eye.observe(cv);
if (calm.matches && !k.pic.d) setTimeout(() => draw(k, performance.now()), 500);
const b = cv.parentNode, all = on => () => { if (calm.matches || k.open === on || !k.lines) return; k.open = on; const t = performance.now(); k.lines.forEach((l, i) => on ? (l.on = t + i * 45, l.off = 1e15) : (l.off = Math.min(l.off, t + i * 30))); k.turn = t + 1600; }; b.addEventListener('pointerenter', all(true)); b.addEventListener('pointerleave', all(false)); b.addEventListener('pointercancel', all(false)); }); }
