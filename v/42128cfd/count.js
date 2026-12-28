import { mem, save } from './core.js';
const spotted = document.querySelector('meta[name=api]')?.content; export const API = spotted === undefined ? '' : spotted || null;
const q = new URLSearchParams(location.search), UA = navigator.userAgent, far = document.referrer && new URL(document.referrer).host;
if (!mem.src && !/^\/enter/.test(location.pathname)) { const f = q.get('from') || (far && far !== location.host ? far.replace(/^(www|l|m)\./, '') : /Instagram/.test(UA) ? 'instagram' : /TikTok|musical_ly|BytedanceWebview/i.test(UA) ? 'tiktok' : ''); if (f) { mem.src = f.slice(0, 60); save(); } }
if (q.has('own')) { if (q.get('own') === '0') delete mem.own; else mem.own = 1; save(); }
const on = () => !mem.own && API !== null && (!API || location.origin === 'https://ep1.mov') && !/bot|crawl|spider|preview|lighthouse|headless/i.test(UA);
const day = () => new Date(Date.now() + 252e5).toISOString().slice(0, 10), busy = new Set();
export function mark(what, s, n) {
if (!on()) return; const d = day(), did = mem.did ||= {}, keys = [what, s && [what, s, n].filter(Boolean).join(':')].filter(k => k && did[k] !== d && !busy.has(k)); if (!keys.length) return; keys.forEach(k => busy.add(k));
fetch(`${API}/api/mark`, { method: 'POST', keepalive: true, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ src: mem.src, keys: keys.map(k => [k, did[k] ? 0 : 1]) }) }).then(r => { if (!r.ok) throw 0; const m = mem.did ||= {}; keys.forEach(k => { m[k] = d; busy.delete(k); }); save(); }).catch(() => setTimeout(() => keys.forEach(k => busy.delete(k)), 6e4));
}
if (!/^\/enter/.test(location.pathname)) { if (document.prerendering) document.addEventListener('prerenderingchange', () => mark('visit'), { once: true }); else mark('visit'); }
