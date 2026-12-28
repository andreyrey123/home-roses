// Настоящая Земля: снимок NASA Blue Marble на шаре, облака, свет солнца и атмосфера. Рисует видеокарта (WebGL2).
// Без WebGL2 или без снимка globe.js сам рисует прежний схематичный шар.
window.Earth = (() => {
  'use strict';
  const HALO = 1.22;   // холст чуть больше шара: место для свечения атмосферы
  const VS = `#version 300 es
in vec2 a; out vec2 p; void main(){ p = a * ${HALO.toFixed(2)}; gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
in vec2 p; out vec4 o;
uniform sampler2D day, sky; uniform vec4 rot; uniform float px, fade, drift;
const float PI = 3.14159265;
const vec3 SUN = vec3(-.46, .44, .77);
vec4 tex(sampler2D t, vec2 u){ vec2 dx = dFdx(u), dy = dFdy(u); dx.x -= round(dx.x); dy.x -= round(dy.x); return textureGrad(t, u, dx, dy); }
void main(){
  float r = length(p), edge = clamp((1. - r) / px + .5, 0., 1.);
  vec3 sun = normalize(SUN);
  float side = clamp(dot(p / max(r, .001), normalize(sun.xy)) * .5 + .5, 0., 1.);
  float halo = r > .9 ? exp(-max(0., r - 1.) * 17.) * smoothstep(${HALO.toFixed(2)}, 1.04, r) * mix(.12, .52, side) : 0.;
  vec3 air = vec3(.36, .62, 1.);
  vec3 n = vec3(p, sqrt(max(0., 1. - min(r * r, 1.))));
  // из экрана в координаты Земли
  float z0 = n.z * rot.z - n.y * rot.w, y = n.y * rot.z + n.z * rot.w;
  float x = n.x * rot.x + z0 * rot.y, z = z0 * rot.x - n.x * rot.y;
  vec2 u = vec2(atan(x, z) / (2. * PI) + .5, .5 - asin(clamp(y, -1., 1.)) / PI);
  vec3 c = tex(day, u).rgb;
  float sea = smoothstep(.02, .16, c.b - c.r);
  c = pow(c, vec3(.80)) * 1.10;
  float lum = dot(c, vec3(.25, .55, .20));
  c = mix(c, mix(vec3(lum), c, .66) * vec3(.80, .98, 1.10), sea);   // мелководье на снимке слишком яркое
  c = mix(vec3(.035, .10, .22), c, fade);
  float day_ = dot(n, sun), lit = smoothstep(-.22, .85, day_);
  float cl = tex(sky, u + vec2(drift, 0.)).r * fade, sh = tex(sky, u + vec2(drift + .0035, .003)).r * fade;
  c *= 1. - .38 * sh * (1. - cl);
  c *= mix(.10, 1.16, lit);
  vec3 h = normalize(sun + vec3(0., 0., 1.));
  c += sea * (1. - cl) * fade * vec3(1., .93, .8) * (pow(max(dot(n, h), 0.), 60.) * .30 + pow(max(dot(n, h), 0.), 9.) * .07);
  c = mix(c, vec3(1., .995, .98) * mix(.10, 1.05, lit), cl * .92);
  float rim = pow(1. - n.z, 2.6);
  c = mix(c, air * mix(.12, 1.05, lit), rim * .72);
  vec3 g = air * halo;
  o = vec4(mix(g, c, edge), max(edge, halo));
}`;
  function create(before, phone) {
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'earth';
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' });
    if (!gl) return null;
    const base = new URL('earth/', document.baseURI), maps = [phone ? 'day-2048.webp' : 'day-4096.webp', 'clouds.webp'];
    const self = { ok: true, draw };
    let U = null, ready = 0, since = 0, side = 0, gen = 0;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    // картинку распаковываем в стороне от главного потока, чтобы страница не подвисала
    const load = async name => {
      const r = await fetch(new URL(name + '?v=1', base)); if (!r.ok) throw new Error(name + ' ' + r.status);
      const b = await r.blob();
      try { return await createImageBitmap(b); } catch (e) { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; }
    };
    function start() {
      const g = ++gen, P = gl.createProgram(); ready = 0; since = 0;
      gl.attachShader(P, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(P, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { if (!gl.isContextLost()) { console.warn('earth', gl.getProgramInfoLog(P)); self.ok = false; canvas.remove(); } return; }
      gl.useProgram(P); U = {}; for (const n of ['day', 'sky', 'rot', 'px', 'fade', 'drift']) U[n] = gl.getUniformLocation(P, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'), top = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (top < 4096) maps[0] = 'day-2048.webp';
      maps.forEach((name, i) => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        load(name).then(im => {
          if (g !== gen || gl.isContextLost()) return;
          gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, i ? gl.R8 : gl.RGB8, i ? gl.RED : gl.RGB, gl.UNSIGNED_BYTE, im); if (im.close) im.close();
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(phone ? 4 : 8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          ready++;
        }).catch(() => { if (g === gen && !i) { self.ok = false; canvas.remove(); } else ready++; });   // облака не обязательны, снимок Земли обязателен
      });
      gl.uniform1i(U.day, 0); gl.uniform1i(U.sky, 1); gl.clearColor(0, 0, 0, 0);
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; side = 0; });
    canvas.addEventListener('webglcontextrestored', start);
    // v — центр и радиус шара на экране, cl..sp — поворот, time — часы кадра
    function draw(v, cl, sl, cp, sp, time) {
      if (!U) return;
      const d = Math.min(2, devicePixelRatio || 1), css = v.r * HALO * 2, n = Math.min(phone ? 1100 : 2000, Math.round(css * d));
      if (n !== side) { side = n; canvas.width = canvas.height = n; canvas.style.width = canvas.style.height = css + 'px'; }
      canvas.style.transform = `translate3d(${v.x - css / 2}px, ${v.y - css / 2}px, 0)`;
      if (ready > 1 && !since) since = time;
      const f = since ? Math.min(1, (time - since) / 700) : 0;
      gl.viewport(0, 0, n, n); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(U.rot, cl, sl, cp, sp); gl.uniform1f(U.px, 2 * HALO / n); gl.uniform1f(U.fade, f); gl.uniform1f(U.drift, time / 1.8e6 % 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    before.before(canvas); start();
    return self.ok ? self : null;
  }
  return { create };
})();
