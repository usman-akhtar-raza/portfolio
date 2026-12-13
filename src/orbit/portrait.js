// Keep the portrait and its companion in the same coordinates at every aspect ratio.
export function portrait(stage) {
  const box = stage.querySelector(".cameo"),
    sheet = box.querySelector(".portrait-motion");
  const dust = box.querySelector(".particles"),
    pen = dust.getContext("2d");
  const colors = ["#68fbff", "#ffffff", "#e0a5ff", "#feff77"];
  const particles = Array.from({ length: 1800 }, () => {
    const y = Math.random(),
      half = y < 0.42 ? 0.138 : Math.sqrt(Math.max(0, 0.18 - (y - 0.57) ** 2));
    return {
      x: (Math.random() * 2 - 1) * half,
      y,
      drift: Math.random() - 0.5,
      r: Math.random() * 4 + 1.4,
      tint: colors[Math.floor(Math.random() * colors.length)],
    };
  });
  const anchor = {};
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const phone = w < 800 && h > 550;
    if (phone) {
      const intro = stage.querySelector(".intro");
      const start = intro.offsetTop + intro.offsetHeight;
      const end = stage.querySelector(".bottom").offsetTop;
      const gap = end - start;
      box.style.width = Math.min(0.83 * w, 0.445 * h, gap - 29) + "px";
      box.style.top = start + gap * 0.49 + "px";
    } else {
      box.style.width = box.style.top = "";
    }
    const size = box.offsetWidth;
    anchor.size = size;
    anchor.cx = box.offsetLeft - w / 2;
    anchor.cy = h / 2 - box.offsetTop;
    anchor.x = Math.min(w * 0.5 - size * 0.165, anchor.cx + size * 0.41);
    anchor.y = anchor.cy - size * 0.18;
    anchor.width = w;
    anchor.height = h;
  }
  // Move a band of light from the shoulders up, then let the pixels drift free.
  let prev = -1;
  function dissolve(p) {
    if (p === prev) return;
    prev = p;
    box.style.visibility = p === 1 ? "hidden" : "visible";
    if (p === 1) return;
    dust.hidden = !p;
    const edge = 1.16 - p * 1.58;
    sheet.style.maskImage = p
      ? "linear-gradient(black " +
        (edge - 0.12) * 100 +
        "%,transparent " +
        (edge + 0.12) * 100 +
        "%)"
      : "none";
    if (!p) return;
    pen.clearRect(0, 0, 1000, 1000);
    for (const { x, y, r, drift, tint } of particles) {
      const age = (y - edge + 0.12) / 0.54;
      if (age < 0 || age > 1) continue;
      pen.globalAlpha = Math.sin(age * Math.PI) ** 0.55;
      pen.fillStyle = tint;
      const dx = x + drift * age * 0.56 - age ** 2 * 0.22;
      pen.fillRect(
        500 + dx * 610,
        500 + (y - 0.5 - age * age * 0.23) * 610,
        r,
        r,
      );
    }
  }
  function move(px, py) {
    if (prev !== 1)
      sheet.style.transform =
        "translate3d(" + px * 2.6 + "%," + py * 2 + "%,0)";
  }
  return { resize, anchor, dissolve, move };
}
