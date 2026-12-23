/* Янтарный глаз, дверь с окошком и свет в глубине. Всё рисует видеокарта, без фотографий и нейросетей. */
(() => {
const FRAG = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, L, B, M; uniform vec2 G; uniform vec3 E;
out vec4 O;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+17.3));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const mat2 W=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=W*p*2.03+7.1;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n2(p);p=W*p*2.03+7.1;a*=.5;}return s;}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)*.85-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
float lobe(float x,float f){x*=f;float i=floor(x),u=fract(x)*2.-1.;return pow(max(0.,1.-abs(u*u*u)),.8)*(.35+.65*h1(vec2(i,f)));}
float lidTop(float x){return .60*pow(max(0.,1.-pow(abs(x-.05)/1.36,2.1)),.62)-.02;}
float lidLow(float x){return -.52*pow(max(0.,1.-pow(abs(x+.04)/1.36,2.3)),.72)-.02;}
// рельеф кожи: крупные складки идут вдоль века, поверх них мелкая чешуя
float skin(vec2 p){
  float xc=clamp(p.x,-1.33,1.36);float d=length(vec2(p.x-xc,max(0.,max(p.y-lidTop(xc),lidLow(xc)-p.y))));
  float w=fbm(p*1.7+3.)*.9;
  float fold=sin((d*15.-pow(max(d,0.),.6)*7.)+w*7.)*.5+.5;
  float s=fold*exp(-max(d,0.)*1.7)*.62;
  s+=smoothstep(.0,.34,cell(p*vec2(6.,9.)+fbm(p*2.2)*2.8))*.26*(.45+fbm(p*1.3+5.));
  s+=smoothstep(.0,.4,cell(p*vec2(19.,25.)+w*4.))*.045;
  s+=fbm(p*5.+w)*.62+n2(p*38.)*.035;
  return s;
}
vec3 iris(vec2 q,float dil,out float pup){
  float r=length(q),a=atan(q.y,q.x);
  vec2 s=q/vec2(.082+.115*dil,.50+.05*dil);
  float e=pow(abs(s.x),1.32)+pow(abs(s.y),1.9);
  float edge=e+(fb3(vec2(a*9.,r*5.))-.5)*.16;
  pup=1.-smoothstep(.84,1.06,edge);
  float t=clamp((sqrt(e)-1.)*.36,0.,1.);
  vec2 c=vec2(cos(a),sin(a));
  float warp=fb3(c*2.6+r*2.2)*1.3;
  float f1=fbm(vec2(a*15.+warp*2.6,r*2.6+warp));
  float f2=fbm(vec2(a*46.+warp*4.,r*3.4));
  float f3=n2(vec2(a*120.+warp*5.,r*7.));
  float fib=f1*.55+f2*.42+f3*.16;
  float crypt=smoothstep(.36,.62,fbm(c*3.4+q*4.6+9.));
  float net=smoothstep(.02,.20,cell(q*vec2(9.,9.)+vec2(warp*1.6,f1*1.4)));
  vec3 deep=vec3(.115,.022,.002),amb=vec3(.86,.30,.018),gold=vec3(1.45,.80,.13),pale=vec3(1.7,1.22,.46);
  float k=clamp(fib*1.75-.38,0.,1.6);
  vec3 col=mix(deep,amb,smoothstep(.10,.72,k));
  col=mix(col,gold,smoothstep(.52,1.12,k)*(.92-t*.5));
  col=mix(col,pale,smoothstep(.92,1.4,k)*.55);
  col*=mix(.46,1.12,crypt)*mix(.90,1.03,net);
  float ring=smoothstep(.0,.06,t)*(1.-smoothstep(.09,.24,t+(f1-.5)*.12));
  col+=gold*ring*.50*(.35+k);
  col*=mix(.30,1.,smoothstep(.0,.055,t));
  float rim=smoothstep(.60,.93,r+(fib-.5)*.09);
  col*=mix(1.,.045,rim);
  return col;
}
vec3 eye(vec2 p,vec2 gaze,float dil,float open,float lod){
  vec3 key=normalize(vec3(-.55,.72,.62));
  float top=mix(-.02+lidLow(p.x)*.35,lidTop(p.x),open),low=mix(-.02+lidLow(p.x)*.35,lidLow(p.x),open);
  float wob=(fb3(p*4.)-.5)*.03;
  // верхнее веко: тяжёлые складки свисают неровно, по краю идут чешуйки
  float lx=p.x+(fb3(vec2(p.x*2.1,4.))-.5)*.22;
  float sag=(fb3(vec2(p.x*2.3+2.,.3))-.47)*.17+(lobe(lx,6.2)-.45)*.062+(lobe(lx+.37,14.5)-.45)*.020;
  float up=p.y-top+wob+(sag+.020)*open,dn=low-p.y-wob*.6,d=max(up,dn);
  float xo=max(0.,abs(p.x-.015)-1.345);if(xo>0.)d=max(d,xo*.8);
  vec3 col=vec3(0);
  float in_=1.-smoothstep(-.012,.006,d);
  if(in_>0.){
    vec2 b=p-vec2(.02,.03);float rr=dot(b,b)/2.15;vec3 n=normalize(vec3(b*.82,sqrt(max(.02,1.-rr))));
    vec2 q=(p-gaze)*(1.+.10*dot(p-gaze,p-gaze));
    float pup;vec3 ir=iris(q/.80,dil,pup);
    // свет проходит сквозь роговицу и собирается на дальней от источника стороне
    vec2 dir=normalize(q+1e-4);float far=smoothstep(-.85,1.,dot(dir,normalize(vec2(.55,-.75))));
    float body=.34+1.35*far*smoothstep(.12,.66,length(q));
    body*=.55+.6*max(0.,dot(n,key));
    vec3 e=ir*body;
    e=mix(e,vec3(.0035,.004,.005),pup);
    float r=length(q);
    float vein=smoothstep(.10,.0,cell(p*vec2(5.,9.)+fbm(p*6.)*2.6));vec3 scl=mix(vec3(.017,.0085,.0055),vec3(.040,.007,.003),vein*.7)*(.5+fbm(p*9.))*(.25+.8*max(0.,dot(n,key)));scl*=1.-.75*smoothstep(.95,1.4,abs(p.x));
    e=mix(e,scl,smoothstep(.765,.835,r+(fb3(p*14.)-.5)*.03));
    // тень от века и влажная линия под ним
    e*=mix(.05,1.,smoothstep(.0,.31,-up))*mix(.45,1.,smoothstep(.0,.075,-up))*mix(.34,1.,smoothstep(.0,.13,-dn));
    // отражение иллюминатора, внутри силуэт женщины
    vec2 hp=(p-vec2(-.262,.196)-gaze*.35);hp=vec2(hp.x*1.10+hp.y*.16,hp.y*1.02-hp.x*hp.x*1.1)/.118;
    float hr=length(hp)+(n2(p*26.)-.5)*.05,win=1.-smoothstep(.82,1.06,hr);
    vec2 w=hp-vec2(.08,-.06);
    float hw=w.y>.16?.215*sqrt(max(0.,1.-pow((w.y-.16)/.30,2.))):.215+.035*smoothstep(.16,-.10,w.y)+.40*smoothstep(-.16,-.50,w.y);
    float man=1.-smoothstep(-.075,.075,abs(w.x+.03*sin(w.y*5.))-hw);man*=1.-smoothstep(.42,.50,w.y);
    vec3 wl=mix(vec3(.10,.17,.20),vec3(.44,.60,.66),smoothstep(-1.,1.1,hp.y-hp.x*.45))*(.55+.75*fb3(hp*1.4+4.));
    wl+=vec3(.75,.88,.9)*exp(-dot(hp-vec2(-.42,.52),hp-vec2(-.42,.52))*7.)*.75;
    wl=mix(wl,vec3(.010,.013,.015),man*.94);
    e=mix(e,wl,win*.80*open);
    e+=vec3(.42,.62,.70)*exp(-pow((hr-.98)*8.,2.))*(.35+.65*smoothstep(-.6,.9,hp.y))*.30*open;
    e+=vec3(.55,.8,.9)*exp(-hr*hr*.42)*.050;
    // вторые мягкие блики на влажной поверхности
    vec3 hv=normalize(key+vec3(0,0,1));float sp=pow(max(0.,dot(normalize(n+vec3((fb3(p*6.+T*.03)-.5)*.10)),hv)),70.);
    e+=vec3(.6,.82,.9)*sp*.10;
    float cres=exp(-pow((length(b-vec2(.03,.04))-.93)*9.,2.))*smoothstep(-.1,1.,dot(normalize(b),normalize(vec2(.5,-.8))));
    e+=vec3(.30,.55,.62)*cres*.10;
    float men=exp(-pow((dn+.028)*62.,2.))*(.35+.65*fb3(vec2(p.x*13.,2.)));
    e+=vec3(.62,.80,.84)*men*.42*smoothstep(1.2,.2,abs(p.x));
    col=e*in_;
  }
  if(in_<1.){
    float ep=(.0045+.016*smoothstep(.25,1.35,d))*lod;float s0=skin(p),sx=skin(p+vec2(ep,0)),sy=skin(p+vec2(0,ep));
    vec3 n=normalize(vec3((s0-sx)/ep*.085,(s0-sy)/ep*.085,1.));
    float lip=exp(-pow(max(d,0.)*13.,2.));
    n=normalize(n+vec3(0,clamp((up-dn)*5.,-1.,1.),0)*lip*.9);
    float df=max(0.,dot(n,key));
    vec3 base=mix(vec3(.020,.028,.032),vec3(.055,.064,.064),s0);
    base=mix(base,vec3(.030,.016,.013),lip*.7);
    vec3 k=base*(.10+1.75*df*df);
    float gl=pow(max(0.,dot(n,normalize(key+vec3(0,0,1)))),34.);
    k+=vec3(.42,.62,.70)*gl*(.15+.60*lip)*(.25+fbm(p*8.));
    k+=vec3(.75,.27,.03)*exp(-max(d,0.)*6.5)*max(0.,dot(n,normalize(vec3(-p*1.,.5))))*.085*open;
    k*=mix(1.,.30,exp(-abs(d)*22.)*.7);
    k*=.10+.95*pow(smoothstep(1.75,.30,length((p-vec2(-.28,.40))*vec2(.92,1.05))),1.35);
    col+=k*(1.-in_);
  }
  return col;
}
float dust(vec2 p,float s,float t,float soft){vec2 g=p*s+vec2(t*.05,t*.11);vec2 i=floor(g),f=fract(g)-.5;vec2 o=(h2(i)-.5)*.72;float z=h1(i+3.3);float r=mix(.012,.055,z*z)*soft;float d=length(f-o);return (1.-smoothstep(r*.35,r,d))*step(.66,h1(i+9.1))*(.35+.65*z);}
vec3 motes(vec2 p,vec3 c){return c*(dust(p,3.2,T,2.6)*.10+dust(p+4.,6.5,T*1.4,1.3)*.30+dust(p+9.,12.,T*1.9,1.)*.42);}
vec3 door(vec2 p){
  vec3 key=normalize(vec3(-.5,.75,.5));
  vec2 c=vec2(0,.06);float r=length(p-c);
  float gr=fbm(p*vec2(3.,2.2))*.5+n2(p*vec2(70.,5.))*.13+fbm(p*17.)*.24;
  float rust=smoothstep(.44,.86,fbm(p*vec2(3.6,2.1)+20.)+.16*smoothstep(.9,.4,r));
  vec3 met=mix(vec3(.030,.042,.046),vec3(.036,.022,.015),rust*.85)*(.45+gr*1.3);
  float seam=smoothstep(.012,.0,abs(abs(p.x)-.86))+smoothstep(.010,.0,abs(p.y+1.02));
  met*=1.-.8*min(1.,seam);
  met*=.10+.62*smoothstep(1.9,.1,length(p-vec2(-.7,1.25)));
  float fl=smoothstep(.72,.70,r);float a=atan(p.y-c.y,p.x-c.x);
  vec2 nd=normalize(p-c);float bev=smoothstep(.70,.66,r)-smoothstep(.50,.455,r);
  float edge=exp(-pow((r-.695)*70.,2.))*dot(nd,key.xy)+exp(-pow((r-.475)*60.,2.))*dot(-nd,key.xy);
  vec3 ringc=mix(vec3(.050,.062,.066),vec3(.046,.026,.017),rust*.8)*(.34+gr*.9)*(.5+.9*max(0.,dot(nd,key.xy)*.5+.5));
  met=mix(met,ringc,fl);met+=vec3(.55,.72,.78)*max(0.,edge)*.085;met*=1.-.55*exp(-pow((r-.725)*32.,2.));
  float k=6.28318/12.;float aa=mod(a+k*.5,k)-k*.5;vec2 bp=vec2(cos(aa),sin(aa))*r-vec2(.585,0.);float bd=length(bp);
  vec2 bl=mat2(cos(a-aa),sin(a-aa),-sin(a-aa),cos(a-aa))*bp;
  float bolt=1.-smoothstep(.040,.045,bd);
  met=mix(met,vec3(.040,.047,.049)*(.35+gr)*(1.+1.6*dot(bl/.045,key.xy)),bolt);met*=1.-.5*exp(-pow((bd-.052)*90.,2.));
  float gl=1.-smoothstep(.455,.470,r);
  vec2 q=(p-c)*(1.+.30*r*r);
  vec2 ec=q-vec2(.03,-.03)-G*.4;
  vec3 e=eye(ec/.335,G*.35,.45,B,3.);
  float fog=smoothstep(1.,.12,length(ec/vec2(.47,.33)));
  vec3 wat=vec3(.004,.011,.013)+vec3(.35,.13,.012)*exp(-dot(ec,ec)*13.)*.35;
  vec3 g=mix(wat,e*.95,smoothstep(.10,.80,fog));
  g+=motes(q*1.3,vec3(.65,.5,.3))*.5;
  g+=vec3(.42,.6,.66)*exp(-pow((length(p-c-vec2(.05,-.06))-.40)*26.,2.))*max(0.,dot(nd,normalize(vec2(-.6,.8))))*.12;
  float wet=smoothstep(.55,.75,fbm(p*vec2(9.,5.)+30.))*smoothstep(.20,.46,r);g=mix(g,vec3(.035,.045,.046),wet*.35);
  g*=1.-.75*smoothstep(.36,.47,r);
  vec3 col=mix(met,g,gl);
  col+=vec3(.95,.36,.04)*exp(-pow((r-.455)*24.,2.))*.060*B+vec3(.8,.3,.03)*exp(-r*r*2.6)*(.012+.05*gr*max(0.,1.-r))*(1.-gl)*B;
  return col;
}
vec3 deep(vec2 p){
  vec2 s=vec2(.04,-.86+.03*sin(T*.25));vec2 d=p-s;float r=length(d);
  float a=atan(d.x,d.y);
  float ray=0.;ray+=fb3(vec2(a*7.+T*.035,T*.05));ray+=.6*fb3(vec2(a*19.-T*.04,3.));ray=smoothstep(.42,1.15,ray);
  float cone=exp(-pow(a/.62,2.));
  float fall=1./(1.+r*r*5.2);
  float mist=fbm(p*1.6+vec2(0,-T*.045)+fbm(p*2.3+T*.02));
  vec3 col=vec3(.002,.007,.010)+vec3(.010,.030,.036)*mist*(.5+.5*smoothstep(1.6,-1.,p.y));
  col+=vec3(.42,.72,.80)*cone*(.28+1.05*ray)*fall*(.35+.95*mist)*.72;
  col+=vec3(.85,1.,1.)*(exp(-r*r*150.)*2.6+exp(-r*r*26.)*.55+exp(-r*r*6.)*.13);
  // край шахты сверху и рябь на воде
  float e=length((p-vec2(0,.02))*vec2(1.,.80));float shaft=smoothstep(.98,1.16,e+(fbm(p*3.)-.5)*.16);
  vec3 wall=vec3(.0035,.006,.007)*(.4+fbm(p*vec2(6.,9.))*1.3);wall+=vec3(.22,.36,.40)*exp(-pow((e-1.03)*13.,2.))*smoothstep(.7,-1.2,p.y)*(.1+fbm(p*8.))*.22;
  col=mix(col,wall,shaft);
  col+=motes(p,vec3(.7,.95,1.))*(.10+2.2*fall*cone)*(1.-shaft);
  return col;
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  vec2 f=gl_FragCoord.xy;vec2 p=(f-R*.5)/min(R.x,R.y)*2.;
  vec3 c;
  if(M<.5){
    vec2 q=(p-E.xy)/E.z;
    c=eye(q,G,.30+.10*sin(T*.45)+.05*sin(T*1.3),B,1.);
    float haze=fbm(p*1.1+vec2(T*.02,-T*.015));
    c=mix(c,vec3(.006,.022,.027),.10+.34*haze*smoothstep(.55,1.9,length(q)));
    c+=vec3(.05,.13,.15)*pow(max(0.,1.-length(p-vec2(-1.2,1.5))/2.6),2.)*.30;
    c+=motes(p,vec3(.72,.86,.86))*.42;
  }else if(M<1.5)c=door(p*.98);
  else c=deep(p);
  c*=L;
  vec2 u=f/R-.5;c*=1.-dot(u,u)*.62;
  c=aces(c*1.32);c=pow(c,vec3(1./2.2));
  c+=(h1(f+fract(T*7.)*91.)-.5)*.030;
  O=vec4(c,1);
}`;
function start(cv, o = {}) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: !!o.still });
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; };
  const pr = gl.createProgram();
  try {
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr);
  } catch (e) { console.warn(e); return null; }
  gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const u = n => gl.getUniformLocation(pr, n), U = { R: u('R'), T: u('T'), L: u('L'), B: u('B'), M: u('M'), G: u('G'), E: u('E') };
  const place = () => cv.width > cv.height ? [Math.min(1.05, cv.width / cv.height * .40), .06, 1.12] : [0, cv.height / cv.width * .30, 1.02];
  const draw = (t, gaze, open, light = 1) => {
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.L, light);
    gl.uniform1f(U.B, open); gl.uniform1f(U.M, o.mode || 0); gl.uniform2f(U.G, gaze[0], gaze[1]); gl.uniform3f(U.E, ...(o.place || place()));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { draw, gl };
}
window.ep1eye = start;

const cv = document.querySelector('canvas[data-eye]');
if (!cv) return;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, save = navigator.connection && navigator.connection.saveData;
if (calm || save) return;
// телефон не считает глаз сам, а играет готовую петлю: 60 кадров в секунду и почти без расхода батареи
if (matchMedia('(pointer: coarse)').matches || matchMedia('(max-aspect-ratio: 1/1)').matches) {
  const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: '/v/eye-loop.mp4' });
  v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => v.classList.add('on'), { once: true }); cv.replaceWith(v); v.play().catch(() => {}); return;
}
let q = 1, eng = null, seen = true, raf = 0, last = 0, slow = 0, t0 = performance.now();
const size = () => { const r = cv.getBoundingClientRect(), most = Math.sqrt(1.15e6 / (r.width * r.height)), k = Math.min(devicePixelRatio || 1, most) * q; cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k)); };
const want = [0, 0], now = [0, 0]; let free = 0;
addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); want[0] = ((e.clientX - r.left) / r.width - .5) * .30; want[1] = -((e.clientY - r.top) / r.height - .42) * .22; free = performance.now() + 2600; }, { passive: true });
let blinkAt = 3600, blinkT = -1;
function frame(ms) {
  raf = requestAnimationFrame(frame);
  if (!seen || document.hidden || ms - last < 13) return;
  const dt = Math.min(80, ms - last); last = ms; const t = (ms - t0) / 1000;
  if (ms > free) { want[0] = Math.sin(t * .31) * .05 + Math.sin(t * .83) * .02; want[1] = Math.sin(t * .23 + 1) * .035; }
  now[0] += (want[0] - now[0]) * Math.min(1, dt * .0042); now[1] += (want[1] - now[1]) * Math.min(1, dt * .0042);
  if (blinkT < 0 && t * 1000 > blinkAt) blinkT = 0;
  let open = 1; if (blinkT >= 0) { blinkT += dt / 620; const x = Math.min(1, blinkT); open = 1 - Math.pow(Math.sin(Math.PI * x), 1.6) * .985; if (blinkT >= 1) { blinkT = -1; blinkAt = t * 1000 + 6000 + Math.random() * 6000; } }
  eng.draw(t + 4, now, open);
  slow = Math.max(0, slow + (dt > 21 ? 1 : -.5)); if (t > 1 && slow > 14 && q > .5) { q *= .82; slow = 0; size(); }
  cv.classList.add('on');
}
const go = () => { size(); eng = start(cv); if (!eng) return; new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(cv); addEventListener('resize', size); raf = requestAnimationFrame(frame); };
cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.classList.remove('on'); });
'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 300);
})();
