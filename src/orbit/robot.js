import * as T from "three";

// Curved surfaces with continuous normals, including the flattened edges of the visor.
function rounded(x, y, z, exponent = 0.74) {
  const pts = [],
    normals = [],
    ids = [],
    rows = 44,
    cols = 72;
  const pow = (x, n) => Math.sign(x) * Math.pow(Math.abs(x), n);
  for (let i = 0; i <= rows; i++) {
    const a = Math.PI * (i / rows - 0.5);
    for (let j = 0; j <= cols; j++) {
      const b = (2 * Math.PI * j) / cols,
        u = Math.cos(a) * Math.sin(b),
        v = Math.sin(a),
        w = Math.cos(a) * Math.cos(b);
      pts.push(
        x * pow(u, exponent),
        y * pow(v, exponent),
        z * pow(w, exponent),
      );
      const e = 2 - exponent;
      normals.push(pow(u, e) / x, pow(v, e) / y, pow(w, e) / z);
      const n = i * (cols + 1) + j;
      if (i < rows && j < cols)
        ids.push(n, n + 1, n + cols + 1, n + cols + 1, n + 1, n + cols + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  g.setIndex(ids);
  return g;
}
const vertex = `
varying vec3 N; varying vec3 P;
void main(){
  P=position;N=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const frag = `
varying vec3 N; varying vec3 P;
uniform vec3 base;uniform float shine,shade,blink,kind,clock,ignite;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float lobe(vec3 n, vec3 light, float power){return pow(max(0.,dot(n,normalize(light))),power);}
void main(){
 vec3 n=normalize(N);
 vec3 R=reflect(vec3(0.,0.,-1.),n);
 float rim=pow(1.-max(0.,n.z),2.);
 float key=dot(n,normalize(vec3(-.45,.78,.55)));
 float side=dot(n,normalize(vec3(1.,.25,.35)));
 vec3 env=mix(vec3(.17,.18,.57),vec3(.78,.795,.92),smoothstep(-.7,.7,key));
 env+=vec3(.145,.156,.165)*max(0.,key);
 env+=vec3(.53,.12,.48)*pow(max(0.,side),3.);
 env+=vec3(.02,.36,.66)*max(0.,-n.x)*.7;
 vec3 c=base*env;
 c*=mix(1.,.44+.56*smoothstep(-.4,.22,-P.y),shade);
 if(kind==1.){
   c=vec3(.025,.024,.10)+vec3(.05,.039,.155)*pow(1.-n.z,1.2);
   c+=vec3(.08,.14,.3)*smoothstep(.14,1.,n.y);
   c+=vec3(.27,.05,.41)*smoothstep(.2,.93,n.x);
   c+=vec3(.02,.45,.67)*lobe(n,vec3(-1.,.15,.35),12.);
   float stripe=abs(R.y+.25*R.x-.7);
   c+=vec3(.075,.14,.23)*(1.-smoothstep(.07,.11,stripe))*smoothstep(.05,.7,n.y);
   c+=vec3(.15,.18,.27)*smoothstep(.45,.85,n.y);
   vec2 p=P.xy;
   float eye=box(vec2(abs(p.x)-.49,p.y-.075),vec2(.125,.25*blink+.02),min(.124,.25*blink+.02));
   float smile=max(abs(length(p-vec2(0.,-.11))-.20)-.032,p.y+.209);
   smile=min(smile,length(vec2(abs(p.x)-.173,p.y+.21))-.03);
   float d=min(eye,smile);
   c+=vec3(.00,.53,1.)*.70*exp(-max(d,0.)*10.);
   c=mix(c,vec3(.39,1.,1.),1.-smoothstep(-.008,.008,d));
   c+=vec3(.5,.97,1.)*.52*(1.-smoothstep(-.092,-.018,d));
   float cheek=length((vec2(abs(p.x)-.82,p.y+.185))*vec2(1.,2.4));
   c+=vec3(1.,.07,.36)*.82*(1.-smoothstep(.064,.104,cheek));
   c=mix(c,vec3(.09,.8,1.),ignite);
 }
 // studio softboxes and colored edge lights
 float top=lobe(n,vec3(-.48,.63,.68),29.);
 float strip=(1.-smoothstep(.015,.09,abs(R.x+.28*R.y+.88)))*smoothstep(.04,.65,n.y);
 c+=shine*(vec3(1.,.97,1.)*(.48*top+.44*strip)+vec3(.9,.64,1.)*lobe(n,vec3(.82,.6,.32),47.));
 c+=vec3(.48,.86,1.)*rim*(.3+.75*shine);
 c+=vec3(.16,.42,1.)*lobe(n,vec3(-.65,-.67,.24),9.)*.6;
 c+=vec3(1.,.12,.49)*lobe(n,vec3(.94,-.12,.22),12.)*.48;
 if(kind==2.) c=base+vec3(.7)*pow(n.z,3.);
 if(kind==3.){
    float u=P.y+.055*sin(P.x*6.+clock*.15)+.03*sin(P.z*15.);
    float band=sin(u*25.)*.42+.24*sin(u*51.)+.17*sin(u*71.);
    c=mix(vec3(.99,.17,.33),vec3(1.,.85,.19),smoothstep(-.52,.54,band+u))*(.7+.4*key)+vec3(.27,.08,.6)*rim;
 }
 if(kind==4.) {
   vec2 uv=P.xy;float logo=abs(abs(uv.x+uv.y*.36)-.085);
   c=mix(c,vec3(.28,.19,1.),(1.-smoothstep(.042,.054,logo))*(1.-smoothstep(.12,.13,abs(uv.y+.15))));
 }
 if(kind<.5||kind==4.){vec3 plus=max(c-.81,0.);c=min(c,vec3(.81))+.19*(1.-exp(-plus*4.8));}
 gl_FragColor=vec4(c,1.);
}`;
export function init(canvas, anchor) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!gl) throw Error("webgl2");
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  cam.position.z = 55;
  const v = (x) => new T.Vector3(...x);
  const time = { value: 0 },
    blink = { value: 1 },
    ignite = { value: 0 };
  const mat = (rgb, shine = 0.7, shade = 0, kind = 0) =>
    new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: frag,
      uniforms: {
        base: { value: v(rgb) },
        shine: { value: shine },
        kind: { value: kind },
        shade: { value: shade },
        clock: time,
        blink,
        ignite,
      },
    });
  const white = mat([0.98, 0.98, 1], 0.85),
    ink = mat([0.054, 0.05, 0.15], 0.35),
    steel = mat([0.22, 0.22, 0.37], 1.25),
    chrome = mat([0.56, 0.55, 0.84], 1.42);
  const visor = mat([0, 0, 0], 0.32, 0, 1),
    pink = mat([1.25, 0.065, 0.52]),
    violet = mat([0.38, 0.18, 1.12], 0.8),
    yellow = mat([1.4, 1.1, 0.065], 0.5);
  const cyan = mat([0.05, 0.93, 1], 0.35, 0, 2);
  function add(p, obj, x, y, z) {
    p.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const group = (p, x = 0, y = 0, z = 0) => add(p, new T.Group(), x, y, z);
  const mesh = (p, g, m, x, y, z) => add(p, new T.Mesh(g, m), x, y, z);
  const shell = (p, m, x, y, z, w, h, d, e) =>
    mesh(p, rounded(w, h, d, e), m, x, y, z);
  const unit = new T.SphereGeometry(1, 40, 24);
  function ball(p, m, x, y, z, r) {
    const b = mesh(p, unit, m, x, y, z);
    b.scale.setScalar(r);
    return b;
  }
  function tube(p, m, a, b, r, s = r) {
    const dir = v(b).sub(v(a)),
      mid = v(a).addScaledVector(dir, 0.5);
    const part = mesh(
      p,
      new T.CylinderGeometry(s, r, dir.length(), 32),
      m,
      ...mid.toArray(),
    );
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    return part;
  }
  function torus(p, m, x, y, z, r, t, axis = "z") {
    const ring = mesh(p, new T.TorusGeometry(r, t, 12, 72), m, x, y, z);
    if (axis === "x") ring.rotation.y = Math.PI / 2;
    if (axis === "y") ring.rotation.x = Math.PI / 2;
    return ring;
  }
  function glow(p, color, x, y, z, size, opacity = 0.6) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "white");
    g.addColorStop(0.22, "rgba(255,255,255,.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    const sp = add(
      p,
      new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(c),
          color,
          opacity,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
      x,
      y,
      z,
    );
    sp.scale.setScalar(size);
    return sp;
  }
  const robot = group(scene),
    head = group(robot, 0, 0.64, 0),
    torso = group(robot, 0, -1, 0);
  shell(head, white, 0, 0, 0, 1.52, 1.14, 1.11, 0.78);
  shell(head, steel, 0, -0.038, 0.29, 1.428, 1.0, 1.005, 0.78);
  shell(head, chrome, 0, -0.043, 0.34, 1.397, 0.967, 1.006, 0.78);
  shell(head, ink, 0, -0.052, 0.4, 1.369, 0.944, 1.002, 0.78);
  shell(head, visor, 0, -0.049, 0.482, 1.333, 0.911, 0.993, 0.78);
  for (const s of [-1, 1]) {
    const ear = group(head, s * 1.433, -0.015, -0.03);
    tube(ear, ink, [0, 0, 0], [s * 0.13, 0, 0], 0.6);
    torus(ear, chrome, s * 0.11, 0, 0, 0.533, 0.057, "x");
    tube(ear, violet, [s * 0.13, 0, 0], [s * 0.24, 0, 0], 0.55, 0.51);
    torus(ear, cyan, s * 0.24, 0, 0, 0.46, 0.035, "x");
    tube(ear, white, [s * 0.24, 0, 0], [s * 0.35, 0, 0], 0.434, 0.39);
    tube(ear, ink, [s * 0.351, 0, 0], [s * 0.37, 0, 0], 0.255);
    tube(ear, yellow, [s * 0.37, 0, 0], [s * 0.39, 0, 0], 0.177);
    torus(ear, chrome, s * 0.39, 0, 0, 0.19, 0.02, "x");
    for (let i = -1; i < 2; i++)
      ball(ear, ink, s * 0.36, i * 0.085, 0.318, 0.024);
  }
  const ant = group(head, -0.69, 0.92, -0.04);
  ant.rotation.z = 0.39;
  tube(ant, steel, [0, 0, 0], [0, 0.68, 0], 0.058, 0.037);
  shell(ant, violet, 0, 0.09, 0, 0.14, 0.18, 0.14);
  ball(ant, yellow, 0, 0.73, 0, 0.167);
  glow(ant, 0xffcd3e, 0, 0.73, 0.18, 0.8, 0.32);
  shell(torso, ink, 0, 0.56, 0, 0.55, 0.33, 0.48);
  shell(
    torso,
    mat([0.98, 0.98, 1], 0.83, 0.9, 4),
    0,
    0,
    0,
    0.91,
    0.81,
    0.69,
    0.82,
  );
  shell(torso, ink, 0, -0.64, 0, 0.62, 0.22, 0.55);
  torus(torso, violet, 0, -0.72, 0, 0.5, 0.08, "y");
  torus(torso, cyan, 0, -0.795, 0, 0.45, 0.046, "y");
  const jet = group(torso, 0, -0.815, 0);
  for (let i = -1; i < 2; i++) {
    const x = i * 0.23;
    const plume = glow(jet, 0x24eaff, x, -0.24, 0, 0.52, 0.93);
    plume.scale.y = i ? 1.35 : 2;
    const core = glow(jet, 0xdcffff, x, -0.055, 0.06, 0.31, 1);
    core.scale.y = 0.76;
  }
  for (const s of [-1, 1]) {
    const shoulder = group(torso, s * 0.85, 0.06, 0);
    ball(shoulder, ink, 0, 0, 0, 0.29);
    torus(shoulder, chrome, 0, 0, 0, 0.239, 0.05, "x");
  }
  function link(parent, from, to) {
    const mid = v(to).lerp(v(from), 0.5);
    const delta = v(to).sub(v(from));
    const link = group(parent, ...mid.toArray());
    link.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      delta.normalize(),
    );
    const len = delta.length();
    tube(link, ink, [0, -len * 0.5, 0], [0, len * 0.5, 0], 0.175);
    shell(link, white, 0, 0, 0, 0.247, len * 0.415, 0.247, 0.86);
    torus(link, violet, 0, len * 0.23, 0, 0.208, 0.037, "y");
    torus(link, steel, 0, len * 0.36, 0, 0.166, 0.036, "y");
  }
  const arm = group(torso, 0.86, 0.09, 0);
  link(arm, [0, 0, 0], [0.82, -0.32, 0.23]);
  ball(arm, steel, 0.82, -0.32, 0.23, 0.23);
  link(arm, [0.82, -0.32, 0.23], [1.34, 0.39, 0.47]);
  const wave = group(arm, 1.34, 0.39, 0.47);
  ball(wave, ink, 0, 0, 0, 0.205);
  torus(wave, cyan, 0, 0.02, 0, 0.2, 0.024, "y");
  shell(wave, white, 0, 0.3, 0.03, 0.355, 0.337, 0.2, 0.8);
  for (const s of [-1, 1]) {
    const finger = group(wave, s * 0.125, 0.5, 0);
    finger.rotation.z = -s * 0.32;
    const len = s === 1 ? 0.47 : 0.57;
    shell(finger, ink, 0, 0.068, 0, 0.105, 0.15, 0.102);
    shell(
      finger,
      white,
      0,
      len * 0.55 + 0.06,
      0,
      0.128,
      len * 0.55,
      0.135,
      0.72,
    );
    torus(finger, chrome, 0, 0.26, 0, 0.125, 0.015, "y");
  }
  shell(wave, white, 0.259, 0.38, 0.17, 0.129, 0.211, 0.14).rotation.z = 0.3;
  shell(wave, white, 0.076, 0.333, 0.22, 0.13, 0.172, 0.127).rotation.z = 0.25;
  shell(wave, white, -0.208, 0.25, 0.22, 0.237, 0.14, 0.132).rotation.z = -0.63;
  const low = group(torso, -0.86, 0.04, 0);
  link(low, [0, 0, 0], [-0.63, -0.29, 0.04]);
  ball(low, steel, -0.63, -0.29, 0.04, 0.222);
  link(low, [-0.63, -0.29, 0.04], [-0.89, -0.93, 0.32]);
  const fist = group(low, -0.89, -0.93, 0.32);
  shell(fist, ink, 0, 0, 0, 0.22, 0.25, 0.22);
  shell(fist, white, 0, -0.22, 0, 0.33, 0.32, 0.255);
  for (let j = -1; j <= 1; j++)
    shell(fist, white, j * 0.18, -0.39, 0.12, 0.113, 0.17, 0.143);
  shell(fist, white, 0.24, -0.21, 0.18, 0.138, 0.2, 0.149).rotation.z = -0.49;
  // A banded planet, two crossing orbital paths and a small satellite.
  const world = group(scene),
    planet = group(world, -2.85, 1.88, -3);
  ball(planet, mat([1, 1, 1], 0, 0, 3), 0, 0, 0, 0.38);
  const rings = group(planet);
  rings.rotation.x = 1.27;
  torus(rings, mat([1.2, 0.85, 0.46]), 0, 0, 0, 0.58, 0.038);
  torus(rings, mat([1.3, 0.56, 0.88]), 0, 0, 0, 0.674, 0.012);
  const moon = ball(world, pink, 2.15, -2.3, -2, 0.265);
  const satellite = ball(world, chrome, 2.5, 2.02, -3, 0.141);
  const arc = group(world, 0, 0, -6);
  for (let i = 0; i < 2; i++) {
    const curve = new T.EllipseCurve(
      0,
      0,
      3.59 + i * 0.29,
      1.26 + i * 0.1,
      0,
      2 * Math.PI,
      false,
      0.47,
    );
    const path = new T.BufferGeometry().setFromPoints(curve.getPoints(180));
    const line = new T.Line(
      path,
      new T.LineBasicMaterial({
        color: 0xc4dcff,
        transparent: true,
        opacity: i ? 0.21 : 0.5,
      }),
    );
    arc.add(line);
  }
  const orbitLight = ball(arc, cyan, 0, 0, 0, 0.049);
  glow(orbitLight, 0x7dffff, 0, 0, 0.015, 8);
  const stars = new Float32Array(530 * 3);
  for (let i = 0; i < stars.length; i += 3) {
    stars[i] = (Math.random() - 0.5) * 46;
    stars[i + 1] = (Math.random() - 0.5) * 28;
    stars[i + 2] = -10;
  }
  const dust = new T.BufferGeometry();
  dust.setAttribute("position", new T.BufferAttribute(stars, 3));
  const field = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffffff,
      size: 1.4,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.6,
    }),
  );
  scene.add(field);
  let wide, height, unitSize;
  const resize = () => {
    wide = canvas.clientWidth;
    height = canvas.clientHeight;
    const mobile = wide < 800 && height > 550;
    unitSize = mobile
      ? Math.min(wide * 0.155, height * 0.079)
      : Math.min(wide * 0.083, height * 0.135);
    const w = wide / unitSize,
      h = height / unitSize;
    Object.assign(cam, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    cam.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(wide, height, false);
  };
  resize();
  return {
    resize,
    draw(t, shift, zoom, px, py, still) {
      const m = wide < 800 && height > 550,
        f = wide / unitSize,
        h = height / unitSize;
      const mix = (a, b) => a + (b - a) * shift;
      const x = mix(anchor.x / unitSize, (m ? -0.038 : -0.234) * f);
      const y = mix(anchor.y / unitSize, m ? 0.169 * h : 0.1);
      const size = mix((anchor.size * 0.061) / unitSize, 1);
      time.value = t;
      blink.value = still
        ? 1
        : 1 - 0.96 * Math.pow(Math.max(0, Math.cos(t * 1.3 + 2)), 280);
      ignite.value = zoom ** 5;
      const bounce = still ? 0 : Math.sin(t * 1.88) * 0.088;
      robot.position.set(
        x * (1 - zoom),
        y * (1 - zoom) + bounce - 0.65 * zoom * (1 + zoom ** 2 * 5),
        0,
      );
      robot.rotation.z =
        0.103 - 0.19 * shift + (still ? 0 : 0.035 * Math.cos(t * 1.1));
      robot.rotation.y = -0.22 + 0.44 * shift + Math.PI * 2 * shift;
      robot.scale.setScalar(size + zoom ** 2 * 5);
      head.rotation.set(
        -0.04 + py * 0.13 + 0.05 * Math.cos(t * 1.3),
        px * 0.25 - 0.16 + 0.25 * shift,
        0.035 + px * 0.06,
      );
      arm.rotation.z = 0.05 + 0.067 * Math.sin(t * 2.1) - shift * 0.38;
      wave.rotation.z = -0.28 + 0.12 * Math.sin(t * 3);
      low.rotation.z = 0.12 * Math.cos(t * 1.85) + shift * 0.55;
      ant.rotation.z = 0.39 + 0.06 * Math.sin(t * 2.3);
      jet.scale.y = 1 + 0.1 * Math.sin(t * 17);
      world.position.set(
        mix(anchor.cx / unitSize, x) * (1 - zoom),
        mix(anchor.cy / unitSize, y) * (1 - zoom),
        0,
      );
      arc.visible = shift > 0.38;
      arc.scale.setScalar(Math.min(1, Math.max(0, (shift - 0.38) / 0.38)));
      field.material.opacity = 0.6 * shift;
      world.scale.setScalar(
        mix((anchor.size * 0.176) / unitSize, m ? 0.8 : 1) *
          (1 + zoom * 3) *
          (1 - 0.13 * shift),
      );
      world.rotation.z = shift * 0.55 + zoom * 0.8;
      planet.rotation.z = 0.46 + 0.29 * Math.sin(t * 0.39) + shift * 1.1;
      planet.position.y =
        2.09 + 0.105 * Math.cos(t * 0.8) - (m ? 0.22 : 0) * (1 - shift);
      planet.position.x = m ? mix(-2.44, -2.47) : mix(-2.85, -2);
      satellite.position.y = 2.01 - 0.16 * Math.sin(t * 0.7);
      moon.position.x = mix(-2.16, 1.71) + 0.13 * Math.sin(t * 1.2);
      const a = t * 0.38;
      orbitLight.position.set(
        3.59 * Math.cos(a) * 0.892 - 1.26 * Math.sin(a) * 0.453,
        3.59 * Math.cos(a) * 0.453 + 1.26 * Math.sin(a) * 0.892,
        0,
      );
      field.rotation.z = t * 0.006 + shift * 0.14;
      field.scale.setScalar((1 + zoom * 1.8) * Math.max(1, h / 23));
      renderer.render(scene, cam);
    },
  };
}
