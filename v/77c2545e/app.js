import { $, $$, make, esc, prose, EASE, FILM, calm, wide, S, BY, load, reload, dayName, count, img, settle, ready, known, mem, save, place, going, kept, keep, fresh, ico, flip, letters, cover, rows, tiles, cells, say, share } from './core.js';
import { seal } from './cipher.js';
import { player } from './player.js';
import { spot, fill as doors, arrive, resume, shut, solo } from './door.js';
const root = document.body, pages = new Map(); let cur = null, seq = history.state?.k || 0;
const vars = s => `--h:${s.hue};--up:${s.up || 0};--f:${s.y ?? .3};--w:${s.w || 56};--m:${s.m || 50};--e:${s.e || 1};--k:${s.pale ? .96 : .5};--shade:${s.pale ? `.38 .05 ${s.hue}` : '0 0 0'};--dim:${s.pale ? .42 : .1}`;
const shot = (s, side, big = true) => { const pic = (u, c = 'base') => `<img class="${c}" src="${u}" alt=""${big ? '' : ' loading="lazy"'}>`, blur = pic(img.blur(s));
return `<div class="shot ${side ? 'side' : 'tall'}${s.pale ? ' pale' : ''}" style="${vars(s)}">${side ? `<div class="bg"><span>${blur}</span>${blur}</div>` : ''}<div class="pic">${s.mist && !known(img.hero(s, big)) ? `<i class="mist" style="background-image:url(${s.mist})"></i>` : ''}${pic(img.soft(s))}${pic(img.hero(s, big), 'sharp')}${side ? '' : pic(img.soft(s), 'soft') + pic(img.blur(s), 'blur')}</div></div>`; };
const name = (s, h = '') => `<div class="name"${h}>${letters(s)}</div>`;
document.addEventListener('load', e => { const i = e.target; if (i.matches?.('.sharp')) setTimeout(() => i.parentNode?.querySelector('.mist')?.remove(), 700); }, true);
const warm = new Set(), bring = u => { if (u && !warm.has(u)) { warm.add(u); ready(u); } }, heat = (s, hard) => [img.soft(s), img.blur(s), img.title(s), hard && img.hero(s, 1)].forEach(bring), soon = s => bring(img.first(s, place(s).n));
const near = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); heat(BY[e.target.dataset.id]); } }), { rootMargin: '0px 0px 120px' }), stir = el => { settle(el); doors(el); seal(el); $$('[data-id]', el).forEach(x => near.observe(x)); };
for (const k of ['pointerdown', 'pointerover']) root.addEventListener(k, e => { const a = e.target.closest?.('[data-id]'), w = e.target.closest?.('a[href^="/w/"]'); if (a) heat(BY[a.dataset.id], true); if (w) { const [, , id, n] = w.pathname.split('/'); bring(img.first(BY[id], n)); } });
const card = (s, n = 1, big) => `<a class="p${n > 1 ? ' w' : ''}" data-id="${s.id}" href="/s/${s.id}"${n > 1 ? ` style="--n:${n}"` : ''}>${n > 1 ? `${shot(s, 1, false)}<div class="in">${name(s)}</div>` : cover(s, big)}${fresh(s) ? '<span class="tag glass">Новая<i> серия</i></span>' : ''}</a>`;
const spans = (n, c, lead) => { const out = Array(n - n % c).fill(1), r = n % c; if (r) { const last = Array(r).fill(1); if (lead && r > 2) last[0] += c - r; else for (let i = 0; i < c - r; i++) last[i % r]++; out.push(...last); } return out; };
const grid = (list, c, form = '') => { const by = form === 'big' || form === 'gib' ? list.map(() => 1) : form === 'band' ? spans(list.length, c, 1) : spans(list.length, c); return `<div class="wall"><div class="grid ${form}" style="--c:${c}">${list.map((s, i) => card(s, by[i], wide() || c < 3 || (form && !i))).join('')}</div></div>`; };
const goOn = (s, n) => { const p = place(s), v = Math.round((p.k || 0) * 100); return `<a class="p w" data-id="${s.id}" style="--n:${n}" href="/w/${s.id}/${p.n}">${shot(s, 1, false)}<div class="in">${name(s)}<p>Серия ${p.n} из ${s.eps.length}</p>${v ? `<div class="left"><span class="bar" style="--v:${v}%"></span>${v}%</div>` : ''}</div></a>`; };
const onGrid = list => { const c = wide() ? 6 : 3, by = wide() ? list.length === 1 ? [6] : spans(Math.min(list.length, 3), 6) : list.map(() => 3); return `<div class="wall"><div class="grid" style="--c:${c}">${list.slice(0, wide() ? 3 : 4).map((s, i) => goOn(s, by[i])).join('')}</div></div>`; };
const keepBtn = s => `<button class="round glass" data-keep="${s.id}" aria-pressed="${kept(s)}" aria-label="Сохранить в «Моё»">${flip('plus', 'check', kept(s))}</button>`;
const go4 = s => { const p = place(s); return `<a class="cta" href="/w/${s.id}/${p.n}">${ico('play', 19)}${p.on ? `Продолжить серию ${p.n}` : 'Смотреть'}</a>`; };
const words = s => `${name(s, ' role="heading" aria-level="1"')}<p class="meta">${esc(s.genre)}, ${count(s)}</p><p class="log">${prose(s.log)}</p>`;
const few = () => S.length < 7;
const logo = { toString: () => `<a class="logo" href="/" aria-label="ep1.mov, на главную"><img class="set on" src="/logo.svg" width="113" height="22" alt=""><span>${few() ? 'Короткие сериалы для телефона' : 'Короткие сериалы. Новые каждый день'}</span></a>` };
const foot = `<footer class="foot"><p>Всё тайное становится сериалом</p><nav><a href="https://www.instagram.com/ep1.mov/" target="_blank" rel="noopener">Instagram</a><a href="https://www.tiktok.com/@ep1.mov" target="_blank" rel="noopener">TikTok</a><a href="https://www.youtube.com/@ep1mov" target="_blank" rel="noopener">YouTube</a><a href="/ii-serialy/">Об ИИ-сериалах</a><a href="/data">О данных</a></nav></footer>`;
const ruler = make('<div style="position:fixed;top:0;height:100svh;visibility:hidden;pointer-events:none"></div>'); root.append(ruler);
const fit = r => { const vh = ruler.offsetHeight; $$('.hero .name', r).forEach(n => { const b = $('b', n); n.style.width = ''; if (b) b.style.fontSize = ''; const max = wide() ? Math.min(vh * (n.closest('.show') ? .16 : .21), 220) : Math.min(116, vh * .135), h = n.offsetHeight, top = n.closest('.card').offsetTop, k = Math.max(44, Math.min(max, wide() ? h - Math.max(0, 104 - top) : max));
if (b) for (let z = parseFloat(getComputedStyle(b).fontSize); n.offsetHeight > k && z > 24;) b.style.fontSize = (z *= .94) + 'px'; else if (h > k) n.style.width = n.offsetWidth * k / h + 'px'; }); if (!wide()) $$('.hero .shot', r).forEach(x => x.style.setProperty('--cut', x.closest('.hero').querySelector('.card').offsetTop + 'px')); };
const cutFor = (v, s) => { const c = $('.card', v.el), w = $('.words', c), t = make(`<div class="words" style="position:absolute;visibility:hidden;left:24px;right:24px;width:auto">${words(s)}</div>`); c.append(t); fit(v.el); const h = t.offsetHeight; t.remove(); return c.offsetTop + w.offsetHeight - h; };
const page = (cls, s, inside) => make(`<div class="page ${cls}"><div class="base"></div><main>${inside}</main></div>`);
function home() {
const now = S.filter(s => s.day === S[0].day), top = (now.length > 2 ? now : S).slice(0, Math.max(3, Math.min(now.length, wide() ? 5 : 3))), days = new Map();
S.filter(s => !top.includes(s)).forEach(s => days.set(s.day, [...days.get(s.day) || [], s]));
const FORM = ['', 'big', 'band', '', 'gib', 'band', ''], list = [...days].slice(0, 12), sec = ([d, l], c, f) => `<section class="sec"><h2>${d !== top[0].day ? dayName(d) : dayName(d) === 'Сегодня' ? 'Ещё сегодня' : 'Ещё новое'}</h2>${grid(l, c, f)}</section>`, high = i => Math.ceil(list[i][1].length / 3); let body = '';
if (wide()) for (let i = 0; i < list.length;) { const one = i % 3 === 2 || i === list.length - 1 || high(i) !== high(i + 1); body += one ? sec(list[i], 6, 'band') : `<div class="pair">${sec(list[i], 3)}${sec(list[i + 1], 3)}</div>`; i += one ? 1 : 2; }
else body = list.map(([d, l], i) => sec([d, l], l.length === 3 && FORM[i % 7] === 'band' ? 2 : 3, l.length === 3 ? FORM[i % 7] : '')).join('');
const s = top[0], el = page('home', s, `<section class="hero"><div class="shots">${shot(s, wide())}</div>${logo}<div class="card"><div class="words">${words(s)}</div><div class="act">${go4(s)}${keepBtn(s)}</div>
${top.length > 1 ? `<div class="now"><h2>${top.every(x => dayName(x.day) === 'Сегодня') ? 'Сегодня' : 'Новое'}</h2><div class="trio" style="--n:${top.length}">${top.map(x => `<a href="/s/${x.id}" data-pick="${x.id}" data-id="${x.id}"${x === s ? ' class="on"' : ''}>${cover(x, wide())}</a>`).join('')}</div></div>` : ''}</div></section><div data-on></div>${body}${foot}`);
const v = { el, on: s, title: 'ep1.mov: короткие сериалы для телефона', renew() { const g = going(); $('[data-on]', el).innerHTML = g.length ? `<section class="sec"><h2>Продолжить</h2>${onGrid(g)}</section>` : ''; $('.act', el).innerHTML = go4(v.on) + keepBtn(v.on); stir(el); soon(v.on); } };
setTimeout(() => top.forEach(x => { heat(x, true); soon(x); }), 900); return v;
}
function show(s) {
const some = wide() && cells(s) > 6, eps = () => { const n = cells(s), k = Math.ceil(n / 8); return tiles(s, !wide() ? rows(n) : some ? Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k)) : [n]); };
const like = [...S.filter(x => x !== s && x.genre === s.genre), ...S.filter(x => x.genre !== s.genre)].slice(0, 6);
const el = page('show', s, `<section class="hero"><div class="shots">${shot(s, wide())}</div>${wide() ? logo : ''}<div class="top"><button class="round glass" data-back aria-label="Назад">${ico('back')}</button><button class="round glass" data-share="${s.id}" aria-label="Поделиться">${ico('share', 23)}</button></div>
<div class="card"><div class="words">${words(s)}</div><div class="act"></div>${some ? '' : '<div data-eps></div>'}</div></section>${some ? '<section class="sec"><h2>Серии</h2><div data-eps></div></section>' : ''}${like.length ? `<section class="sec"><h2>${like.some(x => x.genre === s.genre) ? 'Похожие' : 'Ещё'}</h2>${grid(like, wide() ? 6 : 3)}</section>` : ''}${foot}`);
$('.meta', el).textContent += `, ${s.age}`;
return { el, on: s, title: `${s.title}, смотреть на ep1.mov`, renew() { $('.act', el).innerHTML = go4(s) + keepBtn(s); $('[data-eps]', el).innerHTML = eps(); stir(el); soon(s); } };
}
const plain = t => t.toLowerCase().replaceAll('ё', 'е');
function all() {
let g = '', q = ''; const by = {}; S.forEach(s => by[s.genre] = (by[s.genre] || 0) + 1); const top = Object.keys(by).sort((a, b) => by[b] - by[a]).slice(0, 6);
const el = page('all', S[0], `${wide() ? logo : ''}<header class="head"><h1 tabindex="-1">Каталог</h1><label class="seek-box glass"><button class="round" data-find aria-label="Найти">${ico('find', 22)}</button><input type="search" placeholder="Название или жанр" aria-label="Поиск" tabindex="-1" autocomplete="off" enterkeyhint="search"><button class="round" data-unfind aria-label="Закрыть поиск" tabindex="-1">${ico('close', 20)}</button></label></header>
${top.length > 2 && S.length > 8 ? `<div class="gen" role="group" aria-label="Жанры">${top.slice(0, top.length < 6 ? 3 : 6).map(x => `<button data-g="${x}" aria-pressed="false">${x}</button>`).join('')}</div>` : '<div style="height:16px"></div>'}<section class="sec" style="margin-top:0" data-wall></section>${foot}`), wall = $('[data-wall]', el), box = $('input', el), head = $('.head', el);
const draw = () => { const w = plain(q).split(/\s+/).filter(Boolean), l = S.filter(s => (!g || s.genre === g) && w.every(x => plain(`${s.title} ${s.genre} ${s.log}`).includes(x))); wall.innerHTML = l.length ? grid(l, wide() ? 6 : 3) : `<div class="none"><h2>Ничего не нашлось</h2><p>Попробуйте другое слово или жанр</p></div>`; stir(wall); };
const swap = () => { const a = wall.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }); a.onfinish = () => { draw(); a.cancel(); wall.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE }); }; };
const find = on => { head.classList.toggle('finding', on); box.tabIndex = on ? 0 : -1; $('[data-unfind]', el).tabIndex = on ? 0 : -1; if (on) box.focus(); else { box.blur(); box.value = ''; if (q) { q = ''; swap(); } } };
el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { g = g === b.dataset.g ? '' : b.dataset.g; $$('[data-g]', el).forEach(x => x.setAttribute('aria-pressed', x.dataset.g === g)); swap(); } else if (e.target.closest('[data-unfind]')) { e.preventDefault(); find(false); } else if (e.target.closest('[data-find]')) { e.preventDefault(); find(true); } });
box.oninput = () => { q = box.value; draw(); }; box.onkeydown = e => { if (e.key === 'Escape') find(false); if (e.key === 'Enter') box.blur(); }; draw();
return { el, on: S[0], title: 'Каталог, ep1.mov' };
}
function my() {
const s0 = going()[0] || BY[mem.list[0]] || S[0], el = page('my', s0, `${wide() ? logo : ''}<header class="head"><h1 tabindex="-1">Моё</h1></header><section class="sec" style="margin-top:18px">${spot(null, 'me')}</section><div data-my></div>${foot}`);
return { el, on: s0, title: 'Моё, ep1.mov', renew() { const g = going(), l = mem.list.map(id => BY[id]).filter(Boolean), c = wide() ? 6 : 3;
$('[data-my]', el).innerHTML = `${g.length ? `<section class="sec"><h2>Продолжить</h2>${onGrid(g)}</section>` : ''}${l.length ? `<section class="sec"><h2>Сохранённые</h2>${grid(l, c)}</section>` : ''}${g.length || l.length ? '' : `<div class="none"><h2>Здесь пока пусто</h2><p>Тут появится то, что вы начали смотреть или сохранили плюсом</p><a class="cta" href="/">Выбрать сериал</a></div>`}`; stir(el); } };
}
const data = () => ({ on: S[0], title: 'О данных, ep1.mov', el: page('data', S[0], `${wide() ? logo : ''}<header class="head"><h1 tabindex="-1">О данных</h1></header><section class="sec text" style="margin-top:18px">
<h2>Без входа</h2><p>Мы ничего о вас не собираем. Где вы остановились и что сохранили, помнит только ваш телефон или компьютер.</p>
<h2>Если вы встали в список</h2><p>Из Telegram мы получаем имя, ник и номер аккаунта, из Google имя, почту и картинку. Ещё записываем, какого сериала вы ждёте, когда встали в список и с какого сайта пришли.</p>
<h2>Зачем</h2><p>Чтобы написать вам, когда выйдет новая серия. Больше ни для чего. Никому не передаём и не продаём.</p>
<h2>Как удалить</h2><p>${solo ? '' : 'Вошли на сайте, нажмите кнопку ниже. '}Встали в список через Telegram, отправьте нашему <a href="https://t.me/ep1mov_Bot" target="_blank" rel="noopener">боту</a> команду /stop. Удалим сразу, из резервных копий запись исчезнет за неделю.</p>${solo ? '' : '<button class="cta dark" data-forget>Удалить мои данные</button>'}
<h2>Кто мы</h2><p>Сайт и бота ведёт команда ep1.mov. Написать нам можно в <a href="https://www.instagram.com/ep1.mov/" target="_blank" rel="noopener">Instagram</a>.</p>${foot}</section>`) });
const clip = (box, s) => { const v = make(`<video muted loop playsinline preload="auto" src="${img.preview(s)}"></video>`); v.muted = true; v.onplaying = () => v.classList.add('on'); box.append(v); v.play().catch(() => v.remove()); return v; };
root.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || calm.matches) return; const p = e.target.closest('.grid .p:not(.w)'), s = p && BY[p.dataset.id]; if (!s || !img.preview(s) || p.busy) return; const box = $('.pst', p); let v; p.busy = setTimeout(() => { v = clip(box, s); }, 260);
p.addEventListener('pointerleave', () => { clearTimeout(p.busy); p.busy = 0; if (v) { v.classList.remove('on'); const old = v; setTimeout(() => old.remove(), 320); } }, { once: true }); });
async function pick(v, s, a) {
const job = v.job = {}; v.on = s; $$('.trio a', v.el).forEach(x => x.classList.toggle('on', x === a)); soon(s);
const w = $('.words', v.el), act = $('.act', v.el), from = getComputedStyle(w).opacity; v.out?.cancel(); const out = v.out = w.animate([{ opacity: from }, { opacity: 0 }], { duration: 90, fill: 'forwards' });
const side = wide(), box = $('.shots', v.el), fresh = make(shot(s, side)); await Promise.race([Promise.all([img.soft(s), img.blur(s), img.title(s), img.hero(s, 1)].map(ready)), new Promise(r => setTimeout(r, 160))]); if (v.job !== job) return;
const olds = [...box.children]; if (!side) fresh.style.setProperty('--cut', cutFor(v, s) + 'px'); box.append(settle(fresh)); const o = { duration: 440, easing: FILM, fill: 'both' }, soft = calm.matches;
if (side || soft) fresh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
else { const pic = $('.pic', fresh), c = $('.pst', a), f = pic.getBoundingClientRect(), r = c.getBoundingClientRect(), b = box.getBoundingClientRect(), k = r.width / f.width, g = copy(c); g.style.cssText += `;position:absolute;left:${r.left - b.left}px;top:${r.top - b.top}px;width:${r.width}px;height:${r.height}px`; fresh.append(g);
pic.animate([{ transform: `translate(${r.left - f.left}px,${r.top - f.top}px) scale(${k})`, borderRadius: `${9 / k}px` }, { transform: 'none', borderRadius: '0px' }], o); pic.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: 40, fill: 'both' });
g.animate([{ transform: 'none' }, { transform: `translate(${f.left - r.left}px,${f.top - r.top}px) scale(${1 / k})` }], o); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, delay: 70, fill: 'both' }).onfinish = () => g.remove(); fresh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::after' }); }
olds.forEach(x => { x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 200, fill: 'both' }).onfinish = () => x.remove(); });
await out.finished.catch(() => {}); if (v.job !== job) return; w.innerHTML = words(s); fit(v.el); settle(w); out.cancel(); w.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 60, fill: 'backwards', easing: EASE }); act.innerHTML = go4(s) + keepBtn(s);
}
let anims = [], after = null, stale = false; const run = (el, frames, o) => { if (el) anims.push(el.animate(frames, { fill: 'both', easing: EASE, ...o })); }, finish = () => { const f = after; after = null; anims.forEach(a => a.cancel()); anims = []; f?.(); };
const seen = r => r.width && r.bottom > 40 && r.top < innerHeight - 40;
function turn(r, how = {}) {
finish(); const old = cur; if (stale) { stale = false; pages.forEach((v, k) => { if (v === old) v.late = true; else { v.el.remove(); pages.delete(k); } }); } let v = pages.get(r.key); if (!v) { v = r.make(); v.key = r.key; v.tab = r.tab; pages.set(r.key, v); v.el.hidden = true; root.prepend(v.el); } if (old === v) return v.renew?.();
cur = v; if (old) { old.y = scrollY; old.el.classList.add('old'); old.el.style.top = -old.y + 'px'; $$('video', old.el).forEach(x => x.pause()); }
v.el.hidden = false; const on = $('[data-on]', v.el), h = on?.offsetHeight; v.renew?.(); fit(v.el); settle(v.el); if (on && v.y > on.offsetTop) v.y += on.offsetHeight - h;
$$('.tag', v.el).forEach(t => fresh(BY[t.closest('[data-id]').dataset.id]) || t.remove()); scrollTo(0, how.back || (v.tab && old?.tab) ? v.y || 0 : 0); mark();
if (!old) return; const hide = () => { old.el.hidden = true; old.el.classList.remove('old'); old.el.style.top = old.el.style.zIndex = v.el.style.zIndex = ''; if (old.late || old.key.startsWith('/s/') && how.back) { pages.delete(old.key); old.el.remove(); } };
if (calm.matches || how.still) return hide();
const up = how.back ? old : v, T = $('.base', up.el), P = $('.shot.tall .pic', up.el), rest = [...$('main', up.el).children].flatMap(x => x.classList.contains('hero') ? [...x.children].filter(y => !y.classList.contains('shots')) : [x]); up.el.style.zIndex = 2; let fly, spot;
if (how.back && !old.key.startsWith('/s/') || !how.back && v.tab) { run(up.el, how.back ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); }
else if (!how.back) {
const c = P && how.from && $('.pst', how.from); v.origin = how.from; run(T, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); rest.forEach(x => run(x, [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 340, delay: c ? 160 : 90 }));
if (c) { const a = c.getBoundingClientRect(), f = P.getBoundingClientRect(), k = a.width / f.width, o = { duration: 440, easing: FILM }; fly = ghost(c, a); run(P, [{ transform: `translate(${a.left - f.left}px,${a.top - f.top}px) scale(${k})` }, { transform: 'none' }], o); run(P, [{ opacity: 0 }, { opacity: 1 }], { duration: 90 }); run(fly, [{ transform: 'none' }, { transform: `translate(${f.left - a.left}px,${f.top - a.top}px) scale(${1 / k})` }], o); run(fly, [{ opacity: 1 }, { opacity: 0 }], { duration: 190, delay: 30, easing: 'linear' }); }
else run($('.shots', up.el), [{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 380 });
} else {
const el = old.origin?.isConnected ? old.origin : $(`[data-id="${old.on.id}"]`, v.el), c = el && $('.pst', el), a = c?.getBoundingClientRect(), f = P?.getBoundingClientRect(); run(T, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out' }); rest.forEach(x => run(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-out' }));
if (P && a && seen(a) && f.bottom > innerHeight * .3) { const k = a.width / f.width, o = { duration: 360, easing: FILM }; fly = ghost(c, a); spot = c; c.style.visibility = 'hidden'; run(P, [{ transform: 'none' }, { transform: `translate(${a.left - f.left}px,${a.top - f.top}px) scale(${k})` }], o); run(P, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, delay: 230 }); run(fly, [{ transform: `translate(${f.left - a.left}px,${f.top - a.top}px) scale(${1 / k})` }, { transform: 'none' }], o); run(fly, [{ opacity: 0 }, { opacity: 1 }], { duration: 170, delay: 120 }); }
else run($('.shots', up.el), [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' });
}
const mine = after = () => { hide(); fly?.remove(); if (spot) spot.style.visibility = ''; }; Promise.all(anims.map(a => a.finished)).then(() => after === mine && finish(), () => {});
}
const copy = c => { const g = c.cloneNode(true); $$('img', c).forEach((x, i) => { if (!x.naturalWidth) return; const v = document.createElement('canvas'); v.width = x.naturalWidth; v.height = x.naturalHeight; v.getContext('2d').drawImage(x, 0, 0); $$('img', g)[0].replaceWith(v); }); $$('video', g).forEach(x => x.remove()); g.classList.add('fly'); return g; };
const ghost = (c, a) => { const g = copy(c); g.style.cssText += `;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;visibility:visible`; root.append(g); return g; };
const TABS = { '/': home, '/all': all, '/my': my, '/data': data };
function parse(path) { try { path = decodeURIComponent(path); } catch { path = '/'; } const [a, b, c] = path.split('/').filter(Boolean), s = BY[b]; if (s && a === 's') return { key: `/s/${b}`, make: () => show(s) }; if (s && a === 'w') return { play: s, n: Math.min(Math.max(+c || 1, 1), s.eps.length), key: `/s/${b}`, make: () => show(s) }; const k = TABS['/' + (a || '')] && !(a === 'all' && few()) ? '/' + (a || '') : '/'; return { key: k, tab: true, make: TABS[k] }; }
function route(how = {}) {
shut(); const r = parse(location.pathname);
if (r.play) { if (!cur) turn(r, { still: true }); if (!player.on) player.open(r.play, r.n, { end: how.end, from: how.from, tap: !!how.from || player.used, move: (s, n) => { try { history.replaceState(history.state, '', `/w/${s.id}/${n}`); } catch {} document.title = `${s.title}, серия ${n}`; }, leave: () => seq ? history.back() : (history.replaceState({ k: 0 }, '', `/s/${player.on.id}`), route({ back: true })) }); return; }
if (player.on) { const gone = player.on; player.keep(); if (cur?.key !== r.key) turn(r, { still: true }); else cur.renew?.(); player.close({ still: how.still, to: $$(`[data-id="${gone.id}"] .pst`, cur.el).find(x => seen(x.getBoundingClientRect())) }); mark(); } else turn(r, how);
document.title = cur.title;
}
const goTo = (url, how) => { history.replaceState({ k: seq }, ''); history.pushState({ k: ++seq }, '', url); route(how); };
addEventListener('popstate', e => { const k = e.state?.k || 0, back = k <= seq; seq = k; route({ back, still: e.hasUAVisualTransition }); });
document.addEventListener('click', e => {
const t = e.target, k = t.closest('[data-keep]'), sh = t.closest('[data-share]'), a = t.closest('a');
if (k) { const on = keep(BY[k.dataset.keep]); $$(`[data-keep="${k.dataset.keep}"]`).forEach(b => { b.setAttribute('aria-pressed', on); $('.flip', b).classList.toggle('on', on); }); return; }
if (sh) return share(BY[sh.dataset.share]); if (t.closest('[data-back]')) return seq ? history.back() : goTo('/', { back: true });
if (!a || a.origin !== location.origin || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/^\/($|(all|my|data|s|w)(\/|$))/.test(a.pathname)) return; e.preventDefault();
if (a.dataset.pick && cur.on !== BY[a.dataset.pick]) return pick(cur, BY[a.dataset.pick], a);
if (a.pathname === location.pathname.replace(/(.)\/$/, '$1')) return scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); goTo(a.pathname, { from: a });
});
let ICON = [['/', 'home', 'Главная'], ['/all', 'grid', 'Каталог'], ['/my', 'mine', 'Моё']], menu; const setMenu = () => { if (few()) ICON.splice(1, 1); menu = make(`<nav class="menu glass" style="--m:${ICON.length}" aria-label="Разделы"><i></i>${ICON.map(([h, i, t]) => `<a href="${h}">${ico(i, 23)}${t}</a>`).join('')}</nav>`); menu.classList.add('still'); root.append(menu); };
function mark() { const i = ICON.findIndex(x => x[0] === cur.key); root.classList.toggle('deep', i < 0); if (i >= 0) menu.style.setProperty('--i', i); $$('a', menu).forEach((a, j) => j === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); menu.lastElementChild.classList.toggle('dot', S.some(fresh)); }
{ const c = document.createElement('canvas'), x = c.getContext('2d'), d = x.createImageData(c.width = c.height = 128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data.set([v, v, v, Math.random() * 13], i); } x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`); }
addEventListener('scroll', () => root.classList.toggle('moved', scrollY > 60), { passive: true });
addEventListener('keydown', e => e.key === 'Tab' && root.classList.add('keys'), true); addEventListener('pointerdown', () => root.classList.remove('keys'), true);
const shape = () => { root.classList.toggle('wide', wide()); root.classList.toggle('phone', !wide()); };
matchMedia('(min-width:700px)').addEventListener('change', () => { finish(); shape(); const y = scrollY; pages.forEach(v => v.el.remove()); pages.clear(); cur = null; turn(parse(location.pathname), { still: true }); if (player.on) { cur.el.inert = true; player.refit(); } else scrollTo(0, y); });
let late, W = innerWidth; addEventListener('resize', () => { if (!wide() && innerWidth === W) return; W = innerWidth; clearTimeout(late); late = setTimeout(() => cur && fit(cur.el), 120); });
document.addEventListener('visibilitychange', async () => { if (!document.hidden && !player.on && await reload()) stale = true; });
(async () => {
history.scrollRestoration = 'manual'; shape(); let veil, l, born = 0; const open = async () => { if (veil) return; veil = make('<div style="position:fixed;inset:0;z-index:99;background:#030304"></div>'); root.append(veil); await import('./loader.js'); if (!veil.isConnected) return; veil.style.background = 'none'; l = window.ep1Loader(veil); born = performance.now(); l.set(.25); };
const hello = !mem.hello && location.pathname === '/' || location.search.includes('hello'), slow = setTimeout(open, 340); if (hello) { open(); mem.hello = 1; save(); }
try { await load(); } catch { clearTimeout(slow); veil?.remove(); root.append(make(`<div class="none"><h2>Нет связи</h2><p>Проверьте интернет и попробуйте ещё раз</p><button class="cta" onclick="location.reload()">Обновить</button></div>`)); return; }
clearTimeout(slow); l?.set(.6); setMenu(); root.append(make('<div class="haze"></div>')); const news = /^\/enter\/?$/.test(location.pathname) && arrive(); try { route({ end: resume() }); } catch (e) { console.error(e); history.replaceState(null, '', '/'); route(); } $('#static')?.remove(); menu.offsetWidth; menu.classList.remove('still'); if (news) news.then(t => t && setTimeout(say, 500, t)); if (!veil) return fit(cur.el); await Promise.race([Promise.all((player.on ? $$('#play .clip:not([inert]) .still') : $$('.hero .pic img', cur.el)).map(i => ready(i.src))), new Promise(r => setTimeout(r, 6000))]);
if (hello && !l) await new Promise(r => { const t = setInterval(() => (l || !veil?.isConnected) && (clearInterval(t), r()), 30); setTimeout(r, 1500); }); if (hello && l) await new Promise(r => setTimeout(r, Math.max(0, 330 - performance.now() + born))); if (l) await l.done(); veil.remove(); player.rewind(); fit(cur.el);
})();
