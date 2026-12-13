export function artwork(i, color) {
  const rect = (x, y, w, h, c, r = 10) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>';
  const text = (x, y, str, size = 18, fill = "white", weight = 600) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-family="Jakarta,sans-serif" font-weight="' +
    weight +
    '" font-size="' +
    size +
    '" fill="' +
    fill +
    '">' +
    str +
    "</text>";
  const line = (x, y, w, c = "#343355") => rect(x, y, w, 8, c, 4);
  let s =
    rect(0, 0, 720, 510, "#11112c", 24) + rect(23, 23, 674, 60, "#201e44", 14);
  s +=
    text(
      46,
      61,
      ["rulrr / ads", "rulrr / studio", "lawvera"][i],
      24,
      color,
      800,
    ) +
    text(518, 59, ["Overview", "New brief", "My library"][i], 15) +
    rect(636, 36, 34, 34, color, 17);
  if (i === 0) {
    s +=
      text(32, 134, "Campaign overview", 26) +
      text(564, 131, "Last 30 days", 16, "#aeaec9");
    for (let j = 0; j < 3; j++) {
      const x = 26 + j * 226;
      s +=
        rect(x, 160, 212, 104, j ? "#25234a" : color, 16) +
        text(
          x + 20,
          195,
          ["Impressions", "Clicks", "Engagement"][j],
          16,
          j ? "#afaecd" : "#191938",
        ) +
        text(
          x + 20,
          236,
          ["132,560", "8,420", "6.35%"][j],
          32,
          j ? "white" : "#121228",
          800,
        );
    }
    s += rect(26, 286, 664, 197, "#1f1e42", 18) + text(46, 326, "Reach", 21);
    for (let j = 0; j < 23; j++) {
      const h =
        25 + Math.floor(j * 2.5 + Math.sin(j * 1.17) * 23) + (j % 4) * 9;
      s += rect(
        48 + 27 * j,
        457 - h,
        18,
        h,
        j % 5 === 1 ? "#906aff" : color,
        5,
      );
    }
  } else if (i === 1) {
    s +=
      rect(24, 104, 286, 381, "#222143", 16) +
      text(44, 149, "Campaign brief", 23);
    for (let j = 0; j < 3; j++)
      s +=
        text(44, 191 + 72 * j, ["Topic", "Tone", "Channel"][j], 14, "#bebada") +
        rect(44, 202 + 72 * j, 244, 37, "#35305d") +
        text(
          56,
          226 + 72 * j,
          ["New collection", "Playful", "Instagram"][j],
          15,
        );
    s +=
      rect(44, 415, 244, 48, color) +
      text(102, 446, "Generate  ✦", 19, "#17152d", 800);
    s +=
      rect(330, 104, 365, 381, "#fcf1fe", 16) +
      rect(352, 126, 321, 221, "#8243fc", 12);
    for (let j = 0; j < 13; j++)
      s +=
        '<ellipse cx="511" cy="236" rx="123" ry="48" transform="rotate(' +
        j * 13.8 +
        ' 511 236)" stroke="' +
        color +
        '" stroke-width="3" fill="none"/>';
    s +=
      text(353, 392, "Find your orbit.", 25, "#17152d", 800) +
      line(354, 416, 259, "#c8bada") +
      line(354, 436, 200, "#c8bada");
  } else {
    s +=
      rect(26, 104, 220, 380, "#211f41", 14) + text(46, 149, "Documents", 20);
    for (let j = 0; j < 5; j++)
      s +=
        rect(46, 180 + 60 * j, 27, 34, j === 0 ? color : "#58567b", 4) +
        line(85, 184 + 60 * j, 110, "#aeabcc") +
        line(85, 201 + 60 * j, 72, "#58567b");
    s +=
      rect(270, 104, 425, 380, "#f5f5ff", 14) +
      text(295, 151, "Ask your library", 26, "#13112e", 800) +
      rect(293, 183, 376, 56, "#e1e0f4") +
      text(313, 217, "What is the renewal period?", 19, "#2a264e");
    s += text(294, 281, "Response", 18, "#231f47", 800);
    for (let j = 0; j < 4; j++)
      s += line(295, 307 + j * 20, j === 3 ? 207 : 325 - j * 6, "#b4b2d3");
    s +=
      rect(294, 401, 173, 44, "#222143") +
      text(314, 429, "View source  ↗", 17, color);
  }
  return '<svg viewBox="0 0 720 510" aria-hidden="true">' + s + "</svg>";
}
