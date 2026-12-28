// Роза из дыма: маленькая живая симуляция. Вихри медленно разносят дым, а форма розы его всё время подпитывает,
// поэтому жёстких линий нет: видны клубы, которые вместе складываются в цветок
window.Smoke = function (c, img) {
  const g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  const N = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s,d;uniform float t,g,dt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 T(vec2 p){return texture(s,vec2(p.x,1.-p.y)).rgb*step(0.,p.x)*step(p.x,1.)*step(p.y,1.);}
`, STEP = N + `
// вихри трёх размеров, каждый ползёт в свою сторону
float psi(vec2 p){return n(p*3.1+vec2(t*.10,-t*.13))*.034+n(p*6.7+vec2(-t*.17,-t*.21)+9.)*.017+n(p*14.+vec2(t*.23,-t*.40)+31.)*.0062;}
void main(){
  vec2 C=vec2(.40,.67);
  float e=.004,a=psi(v),hh=smoothstep(.0,.35,v.y),young=1.-smoothstep(5.5,9.5,g);
  float hd=T(v).b,core=smoothstep(.55,1.,hd),near=core*(1.-young);
  vec2 cu=vec2(psi(v+vec2(0.,e))-a,a-psi(v+vec2(e,0.)))/e;
  // пока цветка нет, дым живее: быстрее идёт вверх, сильнее вьётся и расходится на высоте бутона; внутри готовой головки он спокойнее
  vec2 u=cu*(.30+.70*hh)*FLOW*(1.45-.65*near)*(1.+1.2*young)+young*.05*vec2(sin(v.y*11.-t*1.3)+.6*sin(v.y*23.-t*2.1+1.),0.)*smoothstep(.04,.3,v.y)+vec2(.004,mix(.050-.018*hh,.012,near));
  u+=young*vec2((v.x-C.x)*.22*smoothstep(.36,.62,v.y)-.022*smoothstep(.12,.5,v.y),.15*(1.-.85*smoothstep(.5,.86,v.y)));
  vec2 w=v-u*dt,l=vec2(.0035,0.);float D=texture(d,w).r;
  D=mix(D,(texture(d,w+l).r+texture(d,w-l).r+texture(d,w+l.yx).r+texture(d,w-l.yx).r)*.25,young*.16+.03*(1.-core));
  vec3 m=T(v+cu*FLOW*WARP*mix(1.6,1.05,core));
  // подпитка не ровная, а клубами: комки возникают в разных местах и гаснут
  float k=n(v*7.+vec2(t*.09,-t*.34))*.6+n(v*15.+vec2(-t*.13,-t*.62)+5.)*.4,puff=smoothstep(.24,.74,k);
  float src=pow(m.r,1.2)*(.42+1.0*puff)+core*.07*puff+m.g*(.22+.85*puff);
  // рождение: у каждого места своё время, головка сгущается от середины пятнами, стебель собирается из уже поднявшейся струи
  float z=n(v*5.+3.7)*.65+n(v*11.+17.)*.35,r=length((v-C)*vec2(1.,1.06))/.29;
  float at=mix(2.2+v.y*4.+(z-.5)*4.,4.3+r*2.3+(z-.5)*4.5,smoothstep(.36,.46,v.y)),on=smoothstep(at,at+2.6,g);
  // струйка из трубы и рыхлое облако, из которого проступит цветок
  float jet=exp(-pow((v.x-.472-.010*sin(t*1.7))/(.009+.007*smoothstep(0.,3.,g)),2.))*smoothstep(.09,.03,v.y)*smoothstep(0.,2.2,g)*(1.-smoothstep(5.,7.5,g))*(.6+.6*n(vec2(t*1.6,3.)));
  float cl=smoothstep(.42,.75,n(v*6.+vec2(-t*.08,-t*.22)+40.))*hd*.42*smoothstep(2.6+r*1.2,5.2+r*1.2,g)*(1.-on);
  float dst=mix(max(cl,D*.75),src,on),rate=mix(.32,RATE*mix(.6,1.,core),on);
  D+=(dst-D)*(1.-exp(-dt*rate));D=max(D,jet*young*1.1);
  o=vec4(D,0.,0.,1.);}`, SHOW = N + `
float S(vec2 p){return texture(d,p).r;}
void main(){
  float q=.0035,a=S(v)*.4+(S(v+vec2(q,0.))+S(v-vec2(q,0.))+S(v+vec2(0.,q))+S(v-vec2(0.,q)))*.15;
  float e=S(v+vec2(-.022,.026))*.6+S(v+vec2(-.045,.05))*.4;
  // местный контраст: складки между лепестками темнее, края светлее
  float w=.03,b=(S(v+vec2(w,w))+S(v+vec2(-w,w))+S(v+vec2(w,-w))+S(v-vec2(w,w)))*.25;a=max(0.,a+(a-b)*.25*T(v).b);
  a*=smoothstep(0.,.085,v.y)*smoothstep(0.,.09,v.x)*smoothstep(1.,.91,v.x)*smoothstep(1.,.91,v.y);
  float al=1.-exp(-max(0.,a-.03)*3.1),li=clamp(.80+(a-e)*.7,0.,1.);
  vec3 col=mix(vec3(.55,.45,.48),vec3(1.,.975,.95),li);
  o=vec4(col*al,al)*.96;}`;
  const ok = g && (g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
  if (!ok) { // очень старый телефон: неподвижный мягкий дым
    const x = g ? null : c.getContext('2d'); return (w, h) => { if (!x || c.done) return; c.done = 1; const W = c.width = img.naturalWidth, H = c.height = img.naturalHeight; x.drawImage(img, 0, 0); const D = x.getImageData(0, 0, W, H), a = D.data; for (let i = 0; i < a.length; i += 4) { a[i + 3] = Math.max(a[i], a[i + 1]) * .9 * Math.min(1, (H - (i / 4 / W | 0)) / 50); a[i] = 250; a[i + 1] = 243; a[i + 2] = 238; } x.putImageData(D, 0, 0); };
  }
  const Q = new URLSearchParams(window.SMOKE || ''), sh = (k, x) => { const o = g.createShader(k); g.shaderSource(o, x); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
  const prog = f => { const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}')); g.attachShader(P, sh(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); const u = {}; for (const n of ['s', 'd', 't', 'g', 'dt']) u[n] = g.getUniformLocation(P, n); g.useProgram(P); g.uniform1i(u.s, 0); g.uniform1i(u.d, 1); return { P, u }; };
  const A = prog(STEP.replace(/FLOW/g, Q.get('f') || '.24').replace('WARP', Q.get('w') || '.16').replace('RATE', Q.get('r') || '1.25')), B = prog(SHOW), GW = 288, GH = 304;
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const tex = () => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return x; };
  g.activeTexture(g.TEXTURE1); const F = [0, 1].map(() => { const x = tex(), f = g.createFramebuffer(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, GW, GH, 0, g.RGBA, g.HALF_FLOAT, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, x, 0); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return { x, f }; });
  g.activeTexture(g.TEXTURE0); tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); g.activeTexture(g.TEXTURE1);
  let last = null, i = 0, age = 0; // age: свои часы рождения, секунд с первого дымка; 99 = роза готова
  const step = (t, grow, dt) => { g.useProgram(A.P); g.viewport(0, 0, GW, GH); g.uniform1f(A.u.t, t); g.uniform1f(A.u.g, grow); g.uniform1f(A.u.dt, dt); g.bindTexture(g.TEXTURE_2D, F[i].x); i ^= 1; g.bindFramebuffer(g.FRAMEBUFFER, F[i].f); g.drawArrays(g.TRIANGLES, 0, 3); };
  return (w, h, t, grow) => {
    // если время прыгнуло (открыли сразу с готовым снегом), спокойно досчитываем последние секунды
    const jump = last === null ? grow >= 1 : t - last > .5, dt = last === null ? 0 : Math.min(.05, Math.max(0, t - last));
    if (jump) { age = 99; for (let q = 150; q--;) step(t - q / 30, age, 1 / 30); } else { if (grow > 0) age += dt; step(t, age, dt); } last = t;
    const k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k); if (c.width != W || c.height != H) { c.width = W; c.height = H; }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.useProgram(B.P); g.bindTexture(g.TEXTURE_2D, F[i].x); g.drawArrays(g.TRIANGLES, 0, 3);
  };
};
