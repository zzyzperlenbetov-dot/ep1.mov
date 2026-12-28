export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const prose = t => esc(t).replace(/[\p{L}\d]+(?:-[\p{L}\d]+)+/gu, '<span style="white-space:nowrap">$&</span>');
export const EASE = 'cubic-bezier(.22,1,.36,1)', FILM = 'cubic-bezier(.32,.72,0,1)', calm = matchMedia('(prefers-reduced-motion:reduce)'), finger = matchMedia('(pointer:coarse)');
export const wide = () => innerWidth >= 700;
const DAY = 864e5; let today = new Date().setHours(0, 0, 0, 0);
export let S = [], BY = {};
export async function load() {
const t = await (await fetch('/catalog.json')).text(), l = JSON.parse(t); if (!l.length) throw new Error('каталог пуст'); text = t; S = l.map(s => ({ ...s, day: new Date(s.date + 'T00:00').getTime() })).sort((a, b) => b.day - a.day);
BY = Object.assign(Object.create(null), Object.fromEntries(S.map(s => [s.id, s])));
}
let text = '', at = Date.now(); export async function reload() { if (Date.now() - at < 18e5 && new Date().setHours(0, 0, 0, 0) === today) return false; at = Date.now(); const day = today; today = new Date().setHours(0, 0, 0, 0); try { const t = await (await fetch('/catalog.json')).text(); if (t === text && day === today) return false; await load(); return true; } catch { return false; } }
export const dayName = d => { const n = Math.round((today - d) / DAY); return n < 1 ? 'Сегодня' : n < 2 ? 'Вчера' : new Date(d).toLocaleDateString('ru', { day: 'numeric', month: 'long' }); };
const word = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'серия' : a > 1 && a < 5 && (b < 10 || b > 20) ? 'серии' : 'серий'; };
export const total = s => Math.max(s.season || 0, s.eps.length), count = s => `${total(s)} ${word(total(s))}`;
export const more = s => Math.max(0, (s.season || 0) - s.eps.length), cells = s => s.eps.length + (more(s) ? 1 : 0);
const m = (s, f) => `/m/${s.id}/${f}${s.v ? '?' + s.v : ''}`;
export const img = {
cover: (s, big) => m(s, big ? 'cover.webp' : 'cover-s.webp'), hero: (s, big) => m(s, big ? 'hero.webp' : 'hero-s.webp'), soft: s => m(s, 'soft.webp'), blur: s => m(s, 'blur.webp'), title: s => s.title_size && m(s, 'title.webp'), glyphs: s => s.glyphs && m(s, 'letters.webp'),
first: (s, n) => m(s, `${n}.webp`), still: (s, n) => m(s, `${n}-s.webp`), video: (s, n) => m(s, img.light ? `${n}-h.mp4` : `${n}.mp4`), preview: s => s.preview && m(s, 'preview.mp4'),
};
{ const c = navigator.connection; img.light = !document.createElement('video').canPlayType('video/mp4; codecs="hvc1.2.4.L120.B0"') || !!c?.saveData || /2g|3g/.test(c?.effectiveType || ''); }
const done = new Set(); export const known = src => done.has(src);
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') { done.add(e.target.getAttribute('src')); e.target.classList.add('on'); } }, true);
document.addEventListener('error', e => { const t = e.target; if (t.tagName === 'IMG' && t.parentNode?.matches('.name')) t.replaceWith(make(spell(t.alt))); }, true);
export const settle = root => { $$('img', root).forEach(i => { if (done.has(i.getAttribute('src'))) { i.loading = 'eager'; i.decoding = 'sync'; i.classList.add('on', 'set'); } }); return root; };
export const ready = src => { if (!src || done.has(src)) return Promise.resolve(); const i = new Image(); i.src = src; return i.decode().then(() => done.add(src), () => {}); };
const KEY = 'ep1.mov', obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, read = () => { try { return obj(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; } };
const tidy = m => { m.seen = obj(m.seen); m.all = obj(m.all); if (!Array.isArray(m.list)) m.list = []; if (!Array.isArray(m.want)) delete m.want; if (!m.me?.key) delete m.me; if (!m.wait?.code) delete m.wait; for (const k in m.seen) if (!(m.seen[k]?.n > 0 && m.seen[k].p)) delete m.seen[k]; return m; };
export const mem = tidy(read());
const pull = () => { const n = read(); if (!Object.keys(n).length) return; Object.keys(mem).forEach(k => delete mem[k]); Object.assign(mem, tidy(n)); };
addEventListener('storage', e => e.key === KEY && pull()); addEventListener('pageshow', e => e.persisted && pull()); document.addEventListener('visibilitychange', () => document.hidden || pull());
export const save = () => { const put = () => localStorage.setItem(KEY, JSON.stringify(mem)), old = Object.values(mem.seen).filter(x => x.f).sort((a, b) => b.at - a.at); old.slice(20).forEach(x => delete x.f); try { put(); } catch { old.forEach(x => delete x.f); try { put(); } catch {} } };
export const part = (s, n) => mem.seen[s.id]?.p[n] || 0, DONE = .96;
export const place = s => { const x = mem.seen[s.id]; if (!x) return { n: 1, t: 0 }; const d = s.eps[x.n - 1]?.dur || 60, over = x.t ? x.t / d > DONE : part(s, x.n) > DONE, n = over ? x.n + 1 : x.n; return n > s.eps.length ? { n: 1, t: 0, done: true } : { n, t: over ? 0 : x.t, k: over ? 0 : x.t / d, on: true }; };
export const going = () => S.filter(s => place(s).on).sort((a, b) => mem.seen[b.id].at - mem.seen[a.id].at);
export const kept = s => mem.list.includes(s.id);
export const keep = s => { mem.list = kept(s) ? mem.list.filter(x => x !== s.id) : [s.id, ...mem.list]; mem.all[s.id] = s.eps.length; save(); return kept(s); };
export const fresh = s => mem.all[s.id] && s.eps.length > mem.all[s.id];
const P = {
home: '<path class="f" d="M2.600 10.200a1.600 1.600 0 0 1 .6-1.100l7.800-6.200a1.600 1.600 0 0 1 2 0l7.800 6.200c.4.3.6.7.6 1.200v8.900a2.300 2.300 0 0 1-2.300 2.300h-4.200v-6.100H9.100v6.100H4.900a2.300 2.300 0 0 1-2.300-2.300z"/>',
grid: '<rect x="4" y="4" width="6.600" height="6.600" rx="1.600"/><rect x="13.400" y="4" width="6.600" height="6.600" rx="1.600"/><rect x="4" y="13.400" width="6.600" height="6.600" rx="1.600"/><rect x="13.400" y="13.400" width="6.600" height="6.600" rx="1.600"/>',
mine: '<path d="M6.500 4.200h11a1 1 0 0 1 1 1V20l-6.500-4.600L5.500 20V5.200a1 1 0 0 1 1-1z"/>', play: '<path class="f" d="M5.800 4.800c0-1 1-1.600 1.900-1.100l12 7.200a1.300 1.300 0 0 1 0 2.200l-12 7.200c-.9.5-1.900-.1-1.900-1.100z"/>',
pause: '<rect class="f" x="5.600" y="4" width="4.600" height="16" rx="1.400"/><rect class="f" x="13.800" y="4" width="4.600" height="16" rx="1.400"/>', plus: '<path d="M12 4.500v15M4.500 12h15"/>', check: '<path d="m4.800 12.600 4.800 4.800L19.400 7"/>',
back: '<path d="M15 4.500 7.500 12l7.500 7.500"/>', next: '<path d="m9 4.500 7.500 7.500L9 19.500"/>', up: '<path d="m4.500 15 7.500-7.500 7.500 7.500"/>', down: '<path d="m4.500 9 7.500 7.500L19.500 9"/>', close: '<path d="m5.500 5.500 13 13m0-13-13 13"/>',
share: '<path d="M12 15V3.800M7.600 7.800 12 3.400l4.400 4.400M7 11H5.600A1.600 1.600 0 0 0 4 12.600v6.300a1.600 1.600 0 0 0 1.600 1.600h12.800a1.600 1.600 0 0 0 1.600-1.600v-6.300a1.600 1.600 0 0 0-1.600-1.600H17"/>', list: '<path d="M8.500 6h12M8.500 12h12M8.500 18h12M4 6h.01M4 12h.01M4 18h.01"/>', find: '<circle cx="10.800" cy="10.800" r="6.300"/><path d="m15.500 15.500 5 5"/>',
sound: '<path d="M4 9.500v5h3.400l4.600 4v-13l-4.600 4zM15.600 9a4.200 4.200 0 0 1 0 6M18.300 6.400a8 8 0 0 1 0 11.200"/>', mute: '<path d="M4 9.500v5h3.400l4.600 4v-13l-4.600 4zM16 9.500l5 5m0-5-5 5"/>',
};
export const ico = (n, z = 24, w = 1.8) => `<svg class="ico" viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n].replaceAll('class="f"', 'fill="currentColor" stroke="none"')}</svg>`;
export const flip = (a, b, on, z = 24) => `<span class="flip${on ? ' on' : ''}">${ico(a, z)}${ico(b, z)}</span>`;
const spell = t => `<b style="--len:${Math.max(...t.split(/\s+/).map(w => w.length))}">${esc(t)}</b>`;
export const letters = s => s.title_size ? `<img src="${img.title(s)}" width="${s.title_size[0]}" height="${s.title_size[1]}" alt="${esc(s.title)}">` : spell(s.title);
const pct = (a, b) => +(a / b * 100).toFixed(3) + '%';
export const title = s => { if (!s.glyphs) return s.title_size ? letters(s) : `<b style="--len:${Math.max(...s.title.split(/\s+/).map(w => w.length))}" aria-label="${esc(s.title)}">${s.title.split(/\s+/).map(w => `<span aria-hidden="true">${[...w].map(c => `<i>${esc(c)}</i>`).join('')}</span>`).join(' ')}</b>`; const [W, H] = s.title_size, [A, B, l] = s.glyphs;
return `<div class="glyphs" role="img" aria-label="${esc(s.title)}" style="aspect-ratio:${W}/${H};--sheet:url(${img.glyphs(s)})">${l.map(([x, y, w, h, a, b]) => `<i style="left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)};background-size:${pct(A, w)} ${pct(B, h)};background-position:${pct(a, A - w || 1)} ${pct(b, B - h || 1)}"></i>`).join('')}</div>`; };
export const cover = (s, big) => `<span class="pst" style="background-color:oklch(.27 .04 ${s.hue})${s.tiny ? `;background-image:url(${s.tiny})` : ''}"><img src="${img.cover(s, big)}" alt="${esc(s.title)}" decoding="async" loading="lazy"></span>`;
export const tile = (s, n, now) => { const k = part(s, n), v = k > DONE ? 100 : k < .04 ? 0 : Math.round(k * 100); return `<a class="ep" href="/w/${s.id}/${n}" aria-label="Серия ${n}${s.eps[n - 1].name ? ', ' + esc(s.eps[n - 1].name) : ''}"${now ? ' aria-current="true"' : ''}><img src="${img.still(s, n)}" alt="" decoding="async"><span><b>${n}</b>${v ? `<em>${v}%</em>` : ''}</span>${v ? `<u style="--v:${v}%"></u>` : ''}</a>`; };
export const rows = n => n < 3 ? [n] : n === 5 ? [2, 3] : [...Array((n - n % 3 * 4) / 3).fill(3), ...Array(n % 3).fill(4)];
const sealed = s => `<button class="ep seal" data-open="${s.id}" aria-label="Ещё ${more(s)} ${word(more(s))}. Позвать, когда выйдут"><canvas data-cipher="${s.id}"></canvas><span><i>Ещё</i><b>${more(s)}</b><em>${word(more(s))}</em></span><small>${ico('check', 13, 3.4)}</small></button>`;
export const tiles = (s, by, now) => { let k = 0; return `<div class="eps">${by.map(n => `<div class="row" style="--n:${n}">${Array.from({ length: n }, () => ++k > s.eps.length ? sealed(s) : tile(s, k, k === now)).join('')}</div>`).join('')}</div>`; };
export const grip = p => { const f = () => { p.style.touchAction = p.scrollHeight > p.clientHeight + 1 ? 'pan-y' : 'none'; }; f(); if (!p.eye) (p.eye = new ResizeObserver(f)).observe(p); };
export function slide(p, close) { let d = null; const up = e => { if (d?.id !== e.pointerId) return; const { on, y, v } = d; d = null; if (!on) return; p.style.transition = ''; p.style.transform = ''; if (e.type === 'pointerup' && (e.clientY - y > 90 || v > .5)) close(); };
p.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && e.isPrimary && p.scrollTop <= 0 && !document.body.matches('.wide')) d = { id: e.pointerId, y: e.clientY, last: e.clientY, t: e.timeStamp, v: 0 }; });
p.addEventListener('pointermove', e => { if (d?.id !== e.pointerId) return; const dy = e.clientY - d.y; if (!d.on) { if (Math.abs(dy) < 8) return; if (dy < 0) { d = null; return; } d.on = true; d.y = d.last = e.clientY; d.t = e.timeStamp; try { p.setPointerCapture(e.pointerId); } catch {} return; }
d.v = .6 * d.v + .4 * (e.clientY - d.last) / Math.max(1, e.timeStamp - d.t); d.last = e.clientY; d.t = e.timeStamp; p.style.transition = 'none'; p.style.transform = `translateY(${Math.max(0, dy)}px)`; });
p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); }
let bye; export const say = text => { $('.say')?.remove(); clearTimeout(bye); const e = make(`<div class="say glass" role="status">${esc(text)}</div>`); document.body.append(e); bye = setTimeout(() => e.remove(), 2400); };
const copy = async t => { if (navigator.clipboard) return navigator.clipboard.writeText(t); const i = make('<textarea readonly style="position:fixed;top:0;opacity:0;font-size:16px"></textarea>'); i.value = t; document.body.append(i); i.select(); i.setSelectionRange(0, t.length); const ok = document.execCommand('copy'); i.remove(); if (!ok) throw new Error('не скопировалось'); };
export async function share(s, n) { const url = `${location.origin}${n ? `/w/${s.id}/${n}` : `/s/${s.id}`}/`; try { if (finger.matches && navigator.share) return await navigator.share({ title: s.title, url }); await copy(url); say('Ссылка скопирована'); } catch (e) { if (e.name !== 'AbortError') say('Не получилось скопировать'); } }
