import { portrait } from "./portrait.js";
const q = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s),
  clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => x * x * (3 - 2 * x);
const canvas = q("#scene"),
  intro = q(".intro"),
  skills = q(".skills"),
  mobile = matchMedia("(max-width:799px) and (min-height:551px)"),
  rm = matchMedia("(prefers-reduced-motion:reduce)");
for (const [x, y, w] of [
  [7, 23, 15],
  [45, 18, 10],
  [55, 41, 24],
  [89, 22, 35],
  [92, 68, 13],
  [48, 76, 34],
  [67, 85, 13],
  [15, 85, 10],
  [80, 12, 11],
]) {
  q(".stars").insertAdjacentHTML(
    "beforeend",
    `<svg style="left:${x}%;top:${y}%;--sz:${w}px;animation-delay:-${x / 40}s"><use href="#spark"/></svg>`,
  );
}
q(".orbit-print").innerHTML = "<i></i>".repeat(26);
all(".orbit-print i").forEach((el, i) => el.style.setProperty("--n", i));
const tunnel = q(".tunnel"),
  portal = q(".portal"),
  title = q(".title");
const streaks = Array.from({ length: 265 }, (_, i) => {
  const angle = Math.random() * 360,
    radius = 14 + Math.random() * 49,
    w = 1 + Math.random() ** 3 * 15;
  return (
    '<i style="--rotation:' +
    angle +
    "deg;--r:" +
    radius +
    "vmax;--width:" +
    w +
    "vmax;--c:" +
    ["#47eeff", "#ff62f2", "#fff", "#8684ff", "#6030ff"][i % 5] +
    ";opacity:" +
    (Math.random() * 0.72 + 0.19) +
    '"></i>'
  );
});
tunnel.innerHTML = streaks.join("");
const face = portrait(q(".stage"));
let model;
let fallback = false;
let ctx,
  volume,
  enabled = false;
q(".sound").onclick = async () => {
  if (!ctx) {
    ctx = new AudioContext();
    volume = ctx.createGain();
    volume.gain.value = 0;
    volume.connect(ctx.destination);
    for (const [i, hz] of [
      110, 164.81, 220.4, 277.18, 329.63, 415.3,
    ].entries()) {
      const o = ctx.createOscillator(),
        gain = ctx.createGain(),
        lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      o.frequency.value = hz;
      lfo.frequency.value = 0.06 + i * 0.012;
      depth.gain.value = 0.075;
      gain.gain.value = 0.1;
      lfo.connect(depth).connect(gain.gain);
      o.connect(gain).connect(volume);
      o.start();
      lfo.start();
    }
  }
  await ctx.resume();
  enabled = !enabled;
  volume.gain.setTargetAtTime(enabled ? 0.22 : 0, ctx.currentTime, 0.25);
  q(".sound").setAttribute("aria-pressed", enabled);
};
const bottom = q(".bottom"),
  scene = q(".stage"),
  nebula = q(".nebula"),
  star = q(".stars"),
  flash = q(".flash"),
  progress = q(".chapters span"),
  index = q(".chapters b");
let shift = 0,
  zoom = 0,
  mx = 0,
  my = 0,
  px = 0,
  py = 0,
  frame = 0,
  dirty = true,
  active = true,
  heroHeight = 0;
const visuals = [...all(".visual")],
  print = q(".orbit-print");
function layout() {
  const y = scrollY,
    p = clamp(y / heroHeight / 2) * 2,
    still = rm.matches;
  active = y <= 2.08 * heroHeight;
  const info = visuals.map((el) => el.getBoundingClientRect().top);
  const aboutY = print.getBoundingClientRect().top;
  if (active || title.style.opacity !== "1") {
    shift = still ? Number(p > 0.54) : ease(clamp((p - 0.07) / 0.8));
    zoom = still ? 0 : ease(clamp((p - 1.14) / 0.83));
    const a = still ? 1 - shift : 1 - ease(clamp((p - 0.03) / 0.37)),
      b = still
        ? shift
        : ease(clamp((p - 0.53) / 0.42)) * (1 - ease(clamp((p - 1.12) / 0.35)));
    face.dissolve(still ? shift : clamp((p - 0.04) / 0.49));
    intro.style.opacity = a;
    intro.style.visibility = a ? "visible" : "hidden";
    skills.style.opacity = b;
    skills.style.visibility = b ? "visible" : "hidden";
    if (!still) {
      intro.style.transform =
        "translate3d(" + -75 * (1 - a) + "px," + -34 * (1 - a) + "px,0)";
      skills.style.transform = "translateX(" + 48 * (1 - b) + "px)";
      flash.style.opacity =
        0.82 *
        ease(clamp((zoom - 0.5) / 0.27)) *
        (1 - ease(clamp((zoom - 0.76) / 0.14)));
      star.style.transform = "scale(" + (1 + 0.4 * shift + zoom) + ")";
      nebula.style.setProperty(
        "--hot",
        mobile.matches ? 71 - shift * 39 + "%" : 72 - 45 * shift + "%",
      );
    } else {
      intro.style.transform =
        skills.style.transform =
        star.style.transform =
          "none";
      flash.style.opacity = 0;
    }
    if (fallback) {
      const phone = mobile.matches;
      const { x, y, width, height, size } = face.anchor;
      canvas.style.left =
        width / 2 + x * (1 - shift) - (phone ? 0 : width * 0.25 * shift) + "px";
      canvas.style.top =
        height / 2 -
        y * (1 - shift) -
        (phone ? height * 0.18 * shift : 0) +
        "px";
      const start =
        (size * 0.47) /
        (phone
          ? Math.min(width * 0.99, height * 0.54)
          : Math.min(width * 0.56, height * 0.94));
      canvas.style.transform =
        "scale(" + (start + (1 - start) * shift + zoom * 2) + ")";
    }
    const open = still ? Number(p > 1.72) : ease(clamp((zoom - 0.66) / 0.21));
    const display = still ? open : ease(clamp((p - 1.7) / 0.27));
    portal.style.opacity = open;
    title.style.opacity = display;
    title.style.visibility = display ? "visible" : "hidden";
    title.style.transform =
      "scale(" + (still ? 1 : 0.58 + display * 0.42) + ")";
    tunnel.style.transform =
      "rotate(" +
      (still ? 0 : zoom * 52 - 52) +
      "deg) scale(" +
      (still ? 1 : 0.25 + 0.75 * zoom) +
      ")";
    bottom.style.opacity = 1 - zoom;
    bottom.style.visibility = zoom > 0.95 ? "hidden" : "visible";
    progress.style.transform = "scaleX(" + (0.15 + p * 0.425) + ")";
    index.textContent = p < 0.58 ? "01" : p < 1.49 ? "02" : "03";
    q(".scroll").href = p < 0.58 ? "#expertise" : "#work";
  }
  visuals.forEach((el, i) => {
    const travel = clamp(1 - info[i] / innerHeight);
    el.style.transform = still
      ? "none"
      : "translateY(" +
        (1 - travel) * 17 +
        "px) rotate(" +
        (1 - travel) * (i === 1 ? -9 : 9) +
        "deg)";
  });
  print.style.transform = still ? "none" : "rotate(" + aboutY * 0.09 + "deg)";
}
function tick(t) {
  frame = 0;
  if (dirty) {
    dirty = false;
    layout();
  }
  if (!active || document.hidden || zoom > 0.95) return;
  px += (mx - px) * 0.06;
  py += (my - py) * 0.06;
  face.move(rm.matches ? 0 : px, rm.matches ? 0 : py);
  if (model)
    model.draw(
      rm.matches ? 0 : t / 1000,
      shift,
      zoom,
      rm.matches ? 0 : px,
      rm.matches ? 0 : py,
      rm.matches,
    );
  if (!rm.matches && model && zoom < 0.999) frame = requestAnimationFrame(tick);
}
function update() {
  dirty = true;
  if (!frame) frame = requestAnimationFrame(tick);
}
function resize() {
  heroHeight = scene.offsetHeight;
  face.resize();
  model?.resize();
  update();
}
addEventListener("scroll", update, { passive: true });
addEventListener(
  "pointermove",
  (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  },
  { passive: true },
);
addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => {
  update();
  if (ctx && enabled)
    volume.gain.setTargetAtTime(
      document.hidden ? 0 : 0.22,
      ctx.currentTime,
      0.2,
    );
});
document.fonts.ready.then(resize);
rm.addEventListener("change", resize);
resize();

// Keep the portfolio usable while the optional WebGL bundle loads.
async function startScene() {
  try {
    const { init } = await import("./robot.js");
    model = init(canvas, face.anchor);
  } catch {
    fallback = true;
    document.body.classList.add("fallback");
  }
  resize();
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      startScene();
    }
  });
  observer.observe(scene);
} else {
  startScene();
}
