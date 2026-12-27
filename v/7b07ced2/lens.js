import { calm } from './core.js';
const VS = `#version 300 es
in vec2 q; out vec2 v; void main() { v = vec2(q.x * .5 + .5, .5 - q.y * .5); gl_Position = vec4(q, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp int;
in vec2 v; out vec4 o;
uniform sampler2D A, B, sa, sb, fa, fb;
uniform vec4 ra, rb;
uniform vec3 ka, kb;
uniform vec2 ya, yb;
uniform vec4 la, lb;
uniform vec3 eye;
uniform vec2 size; uniform float off, R, m, dots, screen;
vec3 srgb(vec3 c) { c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 look(sampler2D t, vec4 r, vec2 p, float R) {
vec2 k = 1. / r.zw, u = (p - r.xy) * k, d = vec2(1., 0.); float each = float(textureSize(t, 0).x) / abs(r.z), lod = max(0., max(log2(each / dots), log2(max(R * each * .3726, .001)))), w = 0.; vec3 c = vec3(0.);
if (R * dots < .6) { vec4 s = textureLod(t, u, lod); return s.rgb / max(s.a, .004); }
for (int i = 0; i < 26; i++) {
d = mat2(-.7373688, .6754903, -.6754903, -.7373688) * d; vec4 s = textureLod(t, u + d * sqrt((float(i) + .5) / 26.) * R * k, lod);
vec3 e = s.rgb / max(s.a, .004); float l = dot(e, vec3(.2126, .7152, .0722)), g = s.a * (1. + 2.4 * l * l); c += e * g; w += g;
}
return c / max(w, .0001);
}
vec3 over(vec3 a, vec3 b, float k) { a = mix(sqrt(a), sqrt(b), k); return a * a; }
vec3 view(sampler2D t, sampler2D s, sampler2D f, vec4 r, vec2 p, float F, vec4 b) {
if (p.y < b.x) return look(t, r, p, F);
vec2 u = (p - r.xy) / r.zw; float k = min((p.y - b.x) / (b.y - b.x), 1.), d = clamp((p.y - b.z) / (b.w - b.z), 0., 1.), g = smoothstep(4., 16., F); vec3 c = vec3(0.);
if (g < 1.) { if (k < 1.) c = look(t, r, p, F); c = over(over(c, textureLod(s, u, 0.).rgb, k), textureLod(f, u, 0.).rgb, d); }
return g > 0. ? over(c, look(t, r, p, max(F, k < 1. ? 11. * k : mix(11., 42., clamp((p.y - b.y) / (b.w - b.y), 0., 1.)))), g) : c;
}
float edge(sampler2D t, vec4 r, vec2 p, vec3 k, vec2 y) { return p.y < y.x || p.y > y.y ? 0. : clamp(dot(vec3(p, 1.), k), 0., 1.) * textureLod(t, (p - r.xy) / r.zw, 0.).a; }
void main() {
vec2 p = v * size; float e = mix(edge(A, ra, p, ka, ya), edge(B, rb, p, kb, yb), m); if (e <= .001) { o = vec4(0.); return; }
float far = min(length((p - eye.xy) / size.y) * 1.5, 1.), y = 1. - clamp(eye.z * 1.4 - .4 * far, 0., 1.); vec3 c = vec3(0.);
if (m < 1.) c += (1. - m) * view(A, sa, fa, ra, p, R * off, la);
if (m > 0.) c += m * view(B, sb, fb, rb, p, R * y * y * y, lb);
o = vec4((screen > .5 ? srgb(c) : c) * e, e);
}`;
const MS = 800, TAIL = .17, KEEP = 5, tex = new Map(); let P, gl = null, cv, U, now = null, snap, frame, thin = false;
const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
const soften = () => { gl.generateMipmap(gl.TEXTURE_2D); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); };
const grab = (W, H, draw) => { snap ||= gl.createTexture(); frame ||= gl.createFramebuffer(); bind(2, snap); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, snap, 0); gl.viewport(0, 0, W, H); gl.uniform1f(U.screen, 0); draw(); gl.uniform1f(U.screen, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bind(2, snap); soften(); };
const boot = () => P ||= new Promise(done => {
if (calm.matches) return done(false); cv = document.createElement('canvas'); cv.className = 'lens'; cv.setAttribute('aria-hidden', 'true'); const g = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) return done(false);
const p = g.createProgram(), aside = g.getExtension('KHR_parallel_shader_compile'); for (const [k, t] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const s = g.createShader(k); g.shaderSource(s, t); g.compileShader(s); g.attachShader(p, s); } g.bindAttribLocation(p, 0, 'q'); g.linkProgram(p);
cv.addEventListener('webglcontextlost', () => { gl = null; now?.end(); });
const look = () => {
if (aside && !g.isContextLost() && !g.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) return setTimeout(look, 50); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('объектив не собрался', g.getProgramInfoLog(p)); return done(false); }
g.useProgram(p); U = {}; for (const n of ['A', 'B', 'sa', 'sb', 'fa', 'fb', 'ra', 'rb', 'ka', 'kb', 'ya', 'yb', 'la', 'lb', 'eye', 'size', 'off', 'R', 'm', 'dots', 'screen']) U[n] = g.getUniformLocation(p, n); ['A', 'B', '', 'sa', 'sb', 'fa', 'fb'].forEach((n, i) => n && g.uniform1i(U[n], i)); g.uniform1f(U.screen, 1);
g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.disable(g.BLEND);
gl = g; const once = () => gl.drawArrays(gl.TRIANGLES, 0, 3); cv.width = cv.height = 4; once(); grab(4, 4, once); done(true);
}; look();
});
export const lens = {
warm(url, ...low) {
let x = tex.get(url); if (x && x.n >= low.length) { tex.delete(url); tex.set(url, x); return x.come; } const past = x; x = { n: low.length }; tex.set(url, x);
x.come = boot().then(ok => ok && Promise.all([url, ...low].map(u => fetch(u).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })))).then(all => {
if (!gl) return false; x.w = all[0].width; x.h = all[0].height; x.t = all.map(i => { const t = gl.createTexture(); bind(2, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, i); soften(); i.close?.(); return t; });
const drop = o => { if (!o?.t || o === now?.a || o === now?.b) return false; o.t.forEach(t => gl.deleteTexture(t)); return true; };
drop(past); for (const [k, o] of tex) { if (tex.size <= KEEP) break; if (o !== x && drop(o)) tex.delete(k); } return true;
})).catch(() => { tex.delete(url); return false; }); return x.come;
},
has(url, ...low) { const x = tex.get(url); return !!(gl && x?.t?.length > low.length); },
stop: () => now?.end(),
run({ host, a, b, dir = 1, show, end }) {
const A = tex.get(a.url), B = tex.get(b.url), pic = host.querySelector('.pic'); let raw = false, nested = false; if (now) { raw = now.shot(); now.end(true); }
let H = host.getBoundingClientRect(), t0 = 0, raf = 0, last = 0, shown = 0, n = 0; const dots = Math.min(devicePixelRatio || 1, thin ? 1 : 1.5), W = Math.round(H.width * dots), T = Math.round(H.height * dots); if (cv.width !== W || cv.height !== T) { cv.width = W; cv.height = T; }
const clip = x => Math.min(1, Math.max(0, x)), wave = x => { x = clip(x); return x * x * (3 - 2 * x); }, out = x => 1 - (1 - clip(x)) ** 4, R = Math.min(H.height * .052, 46);
const lay = (x, i, zoom, dx) => { const r = i.box, k = Math.max(r.width / x.w, r.height / x.h), w = x.w * k, h = x.h * k, cx = r.left - H.left + r.width / 2, cy = r.top - H.top + r.height / 2, X = r.left - H.left + (r.width - w) / 2, Y = r.top - H.top + (r.height - h) * i.f; return [cx + (X - cx) * zoom + dx * r.width, cy + (Y - cy) * zoom, w * zoom, h * zoom]; };
const set = (s, i, r) => { gl.uniform4fv(U['r' + s], r); gl.uniform3fv(U['k' + s], i.k); gl.uniform4fv(U['l' + s], i.low); gl.uniform2f(U['y' + s], i.box.top - H.top, i.box.bottom - H.top); }, far = [1e6, 1e6 + 1, 1e6, 1e6 + 1];
const draw = x => {
last = x; H = host.getBoundingClientRect(); const q = b.at(H), p = raw ? { box: H, k: [0, 0, 1], low: far } : a.at(H); if (nested) q.k = [0, 0, 1]; const go = wave(x / .5), come = out((x - .1) / .9); bind(0, raw ? snap : A.t[0]); bind(1, B.t[0]); bind(3, A?.t?.[1] || null); bind(4, B.t[1] || null); bind(5, A?.t?.[2] || null); bind(6, B.t[2] || null);
set('a', p, raw ? [0, H.height, H.width, -H.height] : lay(A, p, p.zoom * (1 + .045 * go), -dir * .012 * go)); set('b', q, lay(B, q, q.zoom * (1 + .075 * (1 - come)), dir * .022 * (1 - come)));
gl.uniform3f(U.eye, q.box.left - H.left + q.box.width * .5, q.box.top - H.top + q.box.height * .36, clip((x - .26) / .74)); gl.uniform1f(U.off, wave(x / .38)); gl.uniform1f(U.m, wave((x - .16) / .31));
gl.uniform2f(U.size, H.width, H.height); gl.uniform1f(U.R, R); gl.uniform1f(U.dots, dots); gl.drawArrays(gl.TRIANGLES, 0, 3);
};
const me = now = { a: A, b: B, end(cut) { if (now !== me) return; now = null; cancelAnimationFrame(raf); clearTimeout(late); cv.remove(); end?.(!!cut); },
shot() { if (!gl) return false; nested = false; grab(W, T, () => draw(last)); return true; } };
const nest = () => { const i = b.at(H).box; nested = true; pic.append(cv); cv.style.cssText = `left:${H.left - i.left}px;top:${H.top - i.top}px;width:${H.width}px;height:${H.height}px`; };
const late = setTimeout(() => me.end(), MS + 900);
const step = t => { if (!gl) return; t0 ||= t; n++; const x = (t - t0) / MS; if (x >= 1 && shown < 2) { show?.(shown = 2); nest(); } else if (x >= .5 && !shown) show?.(shown = 1); if (x >= 1 + TAIL) { thin ||= n < 28; return me.end(); } gl.viewport(0, 0, W, T); draw(Math.min(x, 1)); cv.style.opacity = x > 1 ? 1 - (x - 1) / TAIL : 1; raf = requestAnimationFrame(step); };
cv.style.cssText = ''; gl.viewport(0, 0, W, T); draw(0); pic.after(cv); raf = requestAnimationFrame(step); return me;
},
};
