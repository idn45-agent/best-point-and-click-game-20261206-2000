// scenes.js - one job: paint the five scenes with canvas shapes.
// First light after the storm: a teal-to-orange dawn sky with the rising
// sun as the single focal point, its orange path on the water, textured
// dock planks with labelled crates, a tide chart board, signal flags, a
// ferry with warm windows, a shuttered store lit by the keeper's lantern,
// a lamp room with checklist and logbook, a ferry deck winch that lifts
// the crank, and the breakwater where Mira keeps the dawn signal flag.

import { GAME_WIDTH, SCENE_HEIGHT } from "./state.js";
import { drawCaptainBrine, drawMiraFerrygirl } from "./player.js";

// The rising sun sits low at the centre of every outdoor scene, so the
// dawn reads as one composition: sun, beam and characters in front of it.
export const DAWN_SUN_X = 560;

function paintDawnSky(ctx, time, horizonY, sunX = DAWN_SUN_X, sunDy = -14) {
  // teal high sky melting through orange into pale first light
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, "#0f4a5e");
  sky.addColorStop(0.38, "#1b7a86");
  sky.addColorStop(0.68, "#e8813a");
  sky.addColorStop(0.88, "#f7b95e");
  sky.addColorStop(1, "#f9dc9a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, horizonY);

  // the rising sun: one low disc with a wide warm halo, the focal point
  const sunY = horizonY + sunDy;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 240);
  halo.addColorStop(0, "rgba(255,214,110,0.85)");
  halo.addColorStop(0.4, "rgba(255,170,80,0.4)");
  halo.addColorStop(1, "rgba(255,170,80,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 47, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff6d8";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // dawn cloud bands: teal-grey high, warm apricot low, lit from beneath
  ctx.fillStyle = "rgba(20,80,96,0.5)";
  ctx.beginPath();
  ctx.ellipse(180, 56, 150, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(880, 40, 170, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,190,120,0.55)";
  ctx.beginPath();
  ctx.ellipse(320, horizonY - 86, 170, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(800, horizonY - 64, 150, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(sunX, horizonY - 118, 210, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,150,90,0.4)";
  ctx.beginPath();
  ctx.ellipse(140, horizonY - 44, 120, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(990, horizonY - 38, 130, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // gulls silhouetted against the first light
  ctx.strokeStyle = "rgba(18,52,66,0.85)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  [[240, 120, 0], [420, 86, 2.1], [660, 140, 4.2]].forEach(([gx, gy, phase]) => {
    const flap = Math.sin(time * 6 + phase) * 6;
    const drift = Math.sin(time * 0.4 + phase) * 14;
    ctx.beginPath();
    ctx.moveTo(gx + drift - 16, gy + flap);
    ctx.quadraticCurveTo(gx + drift - 6, gy - 6, gx + drift, gy);
    ctx.quadraticCurveTo(gx + drift + 6, gy - 6, gx + drift + 16, gy + flap);
    ctx.stroke();
  });

  // distant headland with a tiny far lighthouse blink
  ctx.fillStyle = "#14424f";
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.quadraticCurveTo(240, horizonY - 66, 520, horizonY - 22);
  ctx.quadraticCurveTo(820, horizonY - 58, GAME_WIDTH, horizonY - 10);
  ctx.lineTo(GAME_WIDTH, horizonY);
  ctx.closePath();
  ctx.fill();
  if (Math.sin(time * 1.2) > 0.55) {
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath();
    ctx.arc(468, horizonY - 34, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSea(ctx, time, topY, bottomY, sunX = DAWN_SUN_X) {
  const sea = ctx.createLinearGradient(0, topY, 0, bottomY);
  sea.addColorStop(0, "#2e8b96");
  sea.addColorStop(1, "#14586b");
  ctx.fillStyle = sea;
  ctx.fillRect(0, topY, GAME_WIDTH, bottomY - topY);

  // the sun's orange path shimmering on the water under the rising sun
  for (let i = 0; i < 10; i++) {
    const y = topY + 8 + i * 11;
    const w = 40 + i * 12 + Math.sin(time * 3 + i * 2.2) * 10;
    ctx.fillStyle = i % 2 ? "rgba(255,170,80,0.55)" : "rgba(255,220,140,0.6)";
    ctx.fillRect(sunX - w / 2, y, w, 4);
  }

  ctx.strokeStyle = "rgba(210,240,255,0.5)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const y = topY + 16 + row * 22;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 173 + row * 61 + time * 24) % (GAME_WIDTH + 90)) - 45;
      ctx.beginPath();
      ctx.arc(x, y, 22, Math.PI * 1.08, Math.PI * 1.72);
      ctx.stroke();
    }
  }
  // foam flecks
  ctx.fillStyle = "rgba(230,246,255,0.5)";
  for (let i = 0; i < 14; i++) {
    const x = (i * 137 + time * 30) % GAME_WIDTH;
    const y = topY + 8 + ((i * 29) % Math.max(10, bottomY - topY - 16));
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDawnMist(ctx, time, horizonY) {
  // the storm is gone: thin dawn mist drifts over the water instead of rain
  ctx.fillStyle = "rgba(255,240,210,0.16)";
  for (let i = 0; i < 4; i++) {
    const x = ((i * 320 + time * 14) % (GAME_WIDTH + 260)) - 130;
    const y = horizonY + 16 + i * 22;
    ctx.beginPath();
    ctx.ellipse(x, y, 170, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A string of harbour signal flags between two points.
function paintSignalFlags(ctx, x1, y1, x2, y2, time) {
  ctx.strokeStyle = "rgba(30,20,10,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2);
  ctx.stroke();
  const colors = ["#c93b2e", "#f4c542", "#2e7d32", "#3a6ea5", "#f7e8c3", "#c93b2e"];
  colors.forEach((color, i) => {
    const t = (i + 0.5) / colors.length;
    const x = x1 + (x2 - x1) * t;
    const sag = Math.sin(t * Math.PI) * 22;
    const y = y1 + (y2 - y1) * t + sag;
    const wave = Math.sin(time * 5 + i * 1.3) * 3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x, y + 16 + wave);
    ctx.closePath();
    ctx.fill();
  });
}

function paintWoodenDock(ctx, topY) {
  const wood = ctx.createLinearGradient(0, topY, 0, SCENE_HEIGHT);
  wood.addColorStop(0, "#7a5230");
  wood.addColorStop(1, "#5a3a20");
  ctx.fillStyle = wood;
  ctx.fillRect(0, topY, GAME_WIDTH, SCENE_HEIGHT - topY);
  // plank seams with a slight perspective slant
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - 18, SCENE_HEIGHT);
    ctx.stroke();
  }
  // wood grain and knots
  ctx.strokeStyle = "rgba(60,38,16,0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = (i * 173) % GAME_WIDTH;
    const y = topY + 14 + ((i * 37) % 70);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 30, y + 3, x + 62, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(60,38,16,0.55)";
  [[150, 448], [430, 470], [700, 442], [980, 466], [300, 486], [860, 488]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // last night's puddles catching the sunrise
  [[250, 478, 54], [620, 486, 70], [1010, 480, 48]].forEach(([x, y, w]) => {
    ctx.fillStyle = "rgba(255,180,100,0.3)";
    ctx.beginPath();
    ctx.ellipse(x, y, w, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,240,200,0.45)";
    ctx.beginPath();
    ctx.ellipse(x - 10, y - 1, w * 0.4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,214,150,0.18)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, topY + 6);
  ctx.lineTo(GAME_WIDTH, topY + 6);
  ctx.stroke();
  // dock posts down into the water line, rope draped between two of them
  ctx.fillStyle = "#3c2712";
  [70, 420, 770, 1090].forEach((x) => ctx.fillRect(x, topY - 8, 20, 70));
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, topY - 2);
  ctx.quadraticCurveTo(250, topY + 26, 430, topY - 2);
  ctx.stroke();
}

function paintLighthouseTower(ctx, lampLit, time) {
  // tower body with red and white bands: the dock scene focal point
  const x = 84;
  const w = 128;
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.moveTo(x + 10, 430);
  ctx.lineTo(x + 22, 150);
  ctx.lineTo(x + w - 22, 150);
  ctx.lineTo(x + w - 10, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c93b2e";
  ctx.fillRect(x + 18, 205, w - 36, 52);
  ctx.fillRect(x + 14, 315, w - 28, 52);
  ctx.strokeStyle = "#7d2118";
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 18, 205, w - 36, 52);
  ctx.strokeRect(x + 14, 315, w - 28, 52);
  // a small lit window halfway up, warm against the storm
  ctx.fillStyle = "#ffd76e";
  ctx.fillRect(x + 54, 272, 20, 26);
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 54, 272, 20, 26);
  ctx.beginPath();
  ctx.moveTo(x + 64, 272);
  ctx.lineTo(x + 64, 298);
  ctx.stroke();

  // lamp room on top
  ctx.fillStyle = "#22314d";
  ctx.fillRect(x + 16, 96, w - 32, 56);
  if (lampLit) {
    const flicker = 0.9 + Math.sin(time * 9) * 0.08;
    const glow = ctx.createRadialGradient(x + w / 2, 124, 6, x + w / 2, 124, 120 * flicker);
    glow.addColorStop(0, "rgba(255,230,140,0.95)");
    glow.addColorStop(1, "rgba(255,230,140,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + w / 2, 124, 120 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe98a";
    ctx.fillRect(x + 34, 104, w - 68, 40);
    // sweeping beam out to sea
    const sweep = Math.sin(time * 0.7) * 0.16;
    ctx.save();
    ctx.translate(x + w / 2, 124);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, "rgba(255,238,160,0.4)");
    beam.addColorStop(1, "rgba(255,238,160,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(920, -86);
    ctx.lineTo(920, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = "#31435f";
    ctx.fillRect(x + 34, 104, w - 68, 40);
    ctx.strokeStyle = "#8fa6c4";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 34, 104, w - 68, 40);
  }
  ctx.fillStyle = "#16233a";
  ctx.beginPath();
  ctx.moveTo(x + 4, 98);
  ctx.lineTo(x + w / 2, 58);
  ctx.lineTo(x + w - 4, 98);
  ctx.closePath();
  ctx.fill();

  // tower door with a big brass handle
  ctx.fillStyle = "#5a3a20";
  ctx.fillRect(112, 332, 72, 98);
  ctx.strokeStyle = "#2e1c0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(112, 332, 72, 98);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(168, 382, 8, 0, Math.PI * 2);
  ctx.fill();
}

function paintStoreShed(ctx, unlocked) {
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(452, 252, 210, 196);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 5;
  ctx.strokeRect(452, 252, 210, 196);
  ctx.strokeStyle = "rgba(60,38,16,0.5)";
  ctx.lineWidth = 3;
  for (let x = 478; x < 650; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x, 444);
    ctx.stroke();
  }
  // roof and sign
  ctx.fillStyle = "#4c3018";
  ctx.beginPath();
  ctx.moveTo(436, 254);
  ctx.lineTo(557, 202);
  ctx.lineTo(678, 254);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7e8c3";
  ctx.fillRect(492, 262, 130, 34);
  ctx.strokeStyle = "#4c3018";
  ctx.strokeRect(492, 262, 130, 34);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("STORE", 557, 280);

  // big door with a brass padlock until unlocked
  ctx.fillStyle = "#5a3a20";
  ctx.fillRect(506, 306, 102, 142);
  ctx.strokeStyle = "#2e1c0c";
  ctx.lineWidth = 5;
  ctx.strokeRect(506, 306, 102, 142);
  ctx.beginPath();
  ctx.moveTo(506, 306);
  ctx.lineTo(608, 448);
  ctx.moveTo(608, 306);
  ctx.lineTo(506, 448);
  ctx.stroke();
  if (!unlocked) {
    ctx.fillStyle = "#f4c542";
    ctx.fillRect(540, 366, 34, 30);
    ctx.strokeStyle = "#8a6a00";
    ctx.lineWidth = 4;
    ctx.strokeRect(540, 366, 34, 30);
    ctx.beginPath();
    ctx.arc(557, 366, 11, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(592, 380, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The tide chart board: harbour knowledge nailed to two posts, with a tide
// gauge ruled down its side. Reading it teaches the winch rig and the soak.
function paintTideChartBoard(ctx, chartRead, time) {
  // posts
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(248, 300, 12, 148);
  ctx.fillRect(316, 300, 12, 148);
  // parchment board
  ctx.fillStyle = "#f2e3ba";
  ctx.fillRect(236, 300, 104, 122);
  ctx.strokeStyle = "#6d4a2f";
  ctx.lineWidth = 5;
  ctx.strokeRect(236, 300, 104, 122);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TIDE", 288, 318);
  ctx.fillText("CHART", 288, 338);
  // the tide curve, drawn like a harbourmaster's ink line
  ctx.strokeStyle = "#2a6480";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(246, 372);
  ctx.quadraticCurveTo(266, 352, 286, 368);
  ctx.quadraticCurveTo(306, 384, 330, 360);
  ctx.stroke();
  ctx.fillStyle = "#c93b2e";
  ctx.beginPath();
  ctx.arc(286, 368, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText("LOW 9:40", 288, 388);
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText("WINCH+ROPE", 288, 402);
  ctx.fillStyle = "#c2531a";
  ctx.fillText("FLAG: MIRA", 288, 415);
  // tide gauge ruled on the left post
  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(232, 368, 14, 64);
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 2;
  ctx.strokeRect(232, 368, 14, 64);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    ctx.moveTo(232, 378 + i * 12);
    ctx.lineTo(240, 378 + i * 12);
  }
  ctx.stroke();
  ctx.fillStyle = "#2a6480";
  ctx.fillRect(232, 406, 14, 26);
  if (chartRead) {
    // a keeper's tick once the chart has been read
    ctx.strokeStyle = "#2e7d32";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(322, 306);
    ctx.lineTo(328, 314);
    ctx.lineTo(338, 300);
    ctx.stroke();
  }
}

function paintCratesAndCompass(ctx, compassTaken, time) {
  // labelled harbour crates: oil, wicks, and the Gulldock stamp
  const crate = (x, y, w, h, label) => {
    ctx.fillStyle = "#8a5f36";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#4c3018";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2);
  };
  crate(688, 372, 96, 76, "OIL");
  crate(712, 312, 78, 62, "WICKS");
  // a barrel beside the crates
  ctx.fillStyle = "#6d4a2f";
  ctx.beginPath();
  ctx.ellipse(676, 424, 20, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3c2712";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(657, 412);
  ctx.lineTo(695, 412);
  ctx.moveTo(657, 436);
  ctx.lineTo(695, 436);
  ctx.stroke();

  if (!compassTaken) {
    const sparkle = 0.7 + Math.sin(time * 5) * 0.3;
    const glow = ctx.createRadialGradient(751, 340, 4, 751, 340, 54);
    glow.addColorStop(0, "rgba(255,220,120," + (0.55 * sparkle).toFixed(3) + ")");
    glow.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(751, 340, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9a521";
    ctx.beginPath();
    ctx.arc(751, 342, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5a00";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath();
    ctx.arc(751, 342, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c93b2e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(751, 342);
    ctx.lineTo(761, 330);
    ctx.stroke();
  }
}

function paintLanternPost(ctx, lanternTaken, time) {
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(332, 238, 14, 210);
  ctx.fillRect(332, 238, 58, 10);
  if (!lanternTaken) {
    const flicker = 0.92 + Math.sin(time * 7) * 0.08;
    const glow = ctx.createRadialGradient(382, 282, 6, 382, 282, 92 * flicker);
    glow.addColorStop(0, "rgba(255,214,110,0.65)");
    glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(382, 282, 92 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(382, 248);
    ctx.lineTo(382, 260);
    ctx.stroke();
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(366, 260, 32, 42);
    ctx.fillStyle = "#ffd76e";
    ctx.fillRect(372, 268, 20, 26);
  }
}

function paintFerryAtDock(ctx, time, lampLit) {
  // hull and cabin on the right edge, gangplank down to the dock
  ctx.fillStyle = "#7a3b2e";
  ctx.beginPath();
  ctx.moveTo(884, 352);
  ctx.lineTo(1152, 352);
  ctx.lineTo(1152, 432);
  ctx.quadraticCurveTo(1010, 458, 900, 418);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.fillRect(884, 352, 268, 12);
  // the ferry's name painted on her hull
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GULLDOCK FERRY", 1052, 400);
  ctx.fillStyle = "#f2ead8";
  ctx.fillRect(952, 268, 170, 86);
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 4;
  ctx.strokeRect(952, 268, 170, 86);
  ctx.fillStyle = "#22314d";
  ctx.fillRect(944, 256, 186, 14);
  // lit cabin windows, one with a passenger's silhouette
  ctx.fillStyle = "#ffd76e";
  [968, 1006, 1044].forEach((x) => ctx.fillRect(x, 288, 26, 26));
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 3;
  [968, 1006, 1044].forEach((x) => ctx.strokeRect(x, 288, 26, 26));
  ctx.fillStyle = "#7a5a2a";
  ctx.beginPath();
  ctx.arc(1019, 300, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1012, 304, 14, 10);
  ctx.fillStyle = "#22314d";
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("FERRY", 1037, 340);
  // funnel with drifting smoke
  ctx.fillStyle = "#16233a";
  ctx.fillRect(1024, 196, 12, 80);
  ctx.fillStyle = "#c93b2e";
  ctx.fillRect(1022, 196, 16, 10);
  ctx.fillStyle = "rgba(200,210,225,0.35)";
  for (let i = 0; i < 3; i++) {
    const drift = Math.sin(time * 0.9 + i * 2) * 8;
    ctx.beginPath();
    ctx.ellipse(1036 + drift + i * 10, 182 - i * 14, 10 + i * 4, 6 + i * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(1030, 188, 10, 0, Math.PI * 2);
  ctx.fill();
  // window light reflected in the harbour water
  ctx.fillStyle = "rgba(255,215,110,0.3)";
  [975, 1013, 1051].forEach((x, i) => {
    ctx.fillRect(x, 440 + (i % 2) * 6, 18, 3);
  });
  // gangplank
  ctx.fillStyle = "#8a5f36";
  ctx.save();
  ctx.translate(952, 392);
  ctx.rotate(0.32);
  ctx.fillRect(-96, -8, 110, 16);
  ctx.restore();
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(866, 372);
  ctx.lineTo(956, 402);
  ctx.stroke();
  // rope coil and bell post by the gangplank
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(918, 440, 18, 0, Math.PI * 2);
  ctx.stroke();
}

// Stone steps at the dock's left edge lead out to the breakwater, where
// Mira keeps the dawn signal flag. The painted sign names the way even
// before the hotspot pill is hovered.
function paintBreakwaterSteps(ctx) {
  ctx.fillStyle = "#5d6a72";
  ctx.fillRect(0, 404, 104, 96);
  ctx.strokeStyle = "#39434a";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 404, 104, 96);
  ctx.fillStyle = "#78858d";
  [0, 1, 2].forEach((i) => ctx.fillRect(6 + i * 8, 416 + i * 24, 92 - i * 14, 12));
  ctx.strokeStyle = "#39434a";
  ctx.lineWidth = 3;
  [0, 1, 2].forEach((i) => ctx.strokeRect(6 + i * 8, 416 + i * 24, 92 - i * 14, 12));
  // signpost at the top of the steps
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(44, 330, 10, 78);
  ctx.fillStyle = "#f2e3ba";
  ctx.fillRect(4, 330, 90, 30);
  ctx.strokeStyle = "#6d4a2f";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 330, 90, 30);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BREAKWATER", 49, 346);
  ctx.beginPath();
  ctx.moveTo(20, 368);
  ctx.lineTo(20, 384);
  ctx.moveTo(12, 378);
  ctx.lineTo(20, 386);
  ctx.lineTo(28, 378);
  ctx.stroke();
}

export function drawDockScene(ctx, state, time) {
  // the dock sun rises in the open water between the tide chart and the
  // store, so its disc and orange path stay visible as the focal point
  paintDawnSky(ctx, time, 300, 385, -32);
  paintSea(ctx, time, 300, 410, 385);
  paintFerryAtDock(ctx, time, state.flags.lampLit);
  paintWoodenDock(ctx, 404);
  paintBreakwaterSteps(ctx);
  paintLighthouseTower(ctx, state.flags.lampLit, time);
  paintStoreShed(ctx, state.flags.storeUnlocked);
  paintTideChartBoard(ctx, state.flags.readTideChart, time);
  paintCratesAndCompass(ctx, state.flags.returnedCompass || state.inventory.includes("brassCompass"), time);
  paintLanternPost(ctx, state.inventory.includes("stormLantern"), time);
  paintSignalFlags(ctx, 346, 244, 557, 212, time);
  // the Captain stands on the dock only until his compass earns his trust
  if (!state.flags.returnedCompass) drawCaptainBrine(ctx, 832, 468, time, state.flags);
  paintDawnMist(ctx, time, 300);
}

export function drawStoreRoomScene(ctx, state, time) {
  // warm timber interior; dark and hard to search without the lantern
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, "#43301e");
  wall.addColorStop(1, "#5f4026");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, GAME_WIDTH, SCENE_HEIGHT);
  ctx.strokeStyle = "rgba(30,18,8,0.55)";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 400);
    ctx.stroke();
  }
  ctx.fillStyle = "#4c341c";
  ctx.fillRect(0, 400, GAME_WIDTH, 100);
  ctx.strokeStyle = "#33200e";
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x - 14, SCENE_HEIGHT);
    ctx.stroke();
  }

  // a small shuttered window: dawn light leaks in, but the store stays
  // dark enough that the shelves still need the keeper's lantern
  const dawnWindow = ctx.createLinearGradient(0, 90, 0, 200);
  dawnWindow.addColorStop(0, "#1b7a86");
  dawnWindow.addColorStop(0.6, "#e8813a");
  dawnWindow.addColorStop(1, "#f9dc9a");
  ctx.fillStyle = dawnWindow;
  ctx.fillRect(950, 90, 120, 110);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(1010, 186, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2e2114";
  ctx.lineWidth = 6;
  ctx.strokeRect(950, 90, 120, 110);
  ctx.beginPath();
  ctx.moveTo(1010, 90);
  ctx.lineTo(1010, 200);
  ctx.moveTo(950, 145);
  ctx.lineTo(1070, 145);
  ctx.stroke();

  // door back to the dock
  ctx.fillStyle = "#5a3a20";
  ctx.fillRect(96, 262, 104, 186);
  ctx.strokeStyle = "#2e1c0c";
  ctx.lineWidth = 5;
  ctx.strokeRect(96, 262, 104, 186);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(182, 360, 8, 0, Math.PI * 2);
  ctx.fill();
  // (the hotspot label names this door; no painted sign needed here)

  // shelves with labelled jars and the cotton wick box
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(280, 330, 230, 14);
  ctx.fillRect(280, 230, 230, 14);
  const jarColors = ["#7fb069", "#e0a458", "#7fb3d5", "#c97b84"];
  const jarLabels = ["TEA", "SALT", "TAR", "JAM"];
  jarColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(300 + i * 52, 282, 34, 48);
    ctx.fillRect(306 + i * 52, 272, 22, 10);
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillText(jarLabels[i], 317 + i * 52, 308);
  });
  // a spare rope coil and a lantern hook hanging on the wall
  ctx.strokeStyle = "#8fa6c4";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(540, 110);
  ctx.lineTo(540, 138);
  ctx.arc(540, 146, 8, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(600, 140, 16, 0, Math.PI * 2);
  ctx.arc(600, 140, 9, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.inventory.includes("cottonWick") && !state.inventory.includes("soakedWick") && !state.flags.lampFittedWithWick) {
    ctx.fillStyle = "#e8e2d4";
    ctx.fillRect(316, 168, 120, 62);
    ctx.strokeStyle = "#8a7a5a";
    ctx.lineWidth = 4;
    ctx.strokeRect(316, 168, 120, 62);
    ctx.fillStyle = "#5a4a2a";
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillText("WICKS", 376, 192);
    ctx.strokeStyle = "#b09a6a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(376, 216, 12, 0, Math.PI * 2);
    ctx.stroke();
  }

  // the rope coil on the floor: flavour in v1, a puzzle piece in v2
  if (!state.inventory.includes("ropeCoil") && !state.flags.ropeTiedToWinch) {
    ctx.strokeStyle = "#d9c08a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(600, 420, 30, 0, Math.PI * 2);
    ctx.arc(600, 420, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText("ROPE", 600, 466);
  }

  // sacks and a barrel of harbour stores
  ctx.fillStyle = "#a68a5e";
  ctx.beginPath();
  ctx.ellipse(1010, 420, 42, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6d5636";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(985, 400);
  ctx.lineTo(1035, 400);
  ctx.stroke();
  ctx.fillStyle = "#5a4a2a";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("FLOUR", 1010, 424);

  // the big oil can on its stand
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(740, 360, 190, 16);
  ctx.fillRect(758, 376, 14, 60);
  ctx.fillRect(898, 376, 14, 60);
  if (!state.inventory.includes("oilCan") && !state.flags.lampFilledWithOil) {
    ctx.fillStyle = "#b03a2e";
    ctx.fillRect(778, 258, 104, 102);
    ctx.strokeStyle = "#5e1a12";
    ctx.lineWidth = 5;
    ctx.strokeRect(778, 258, 104, 102);
    ctx.beginPath();
    ctx.moveTo(800, 258);
    ctx.lineTo(828, 224);
    ctx.lineTo(846, 224);
    ctx.lineTo(856, 258);
    ctx.stroke();
    ctx.fillStyle = "#f7e8c3";
    ctx.fillRect(792, 292, 76, 40);
    ctx.fillStyle = "#5e1a12";
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillText("OIL", 830, 318);
  }

  // hanging lamp, lit only when the keeper carries her lantern in
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(576, 0);
  ctx.lineTo(576, 66);
  ctx.stroke();
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(552, 66, 48, 58);
  if (state.inventory.includes("stormLantern")) {
    ctx.fillStyle = "#ffd76e";
    ctx.fillRect(562, 78, 28, 36);
  }

  // v2 darkness: the store stays moody even with the lantern, lit by a warm
  // pool of light around the keeper so the search itself is visible.
  if (state.inventory.includes("stormLantern")) {
    const p = state.player;
    const lx = p.x + 30 * p.facing;
    const ly = p.y - 66;
    const shade = ctx.createRadialGradient(lx, ly, 40, lx, ly, 520);
    shade.addColorStop(0, "rgba(6,10,24,0.04)");
    shade.addColorStop(0.45, "rgba(6,10,24,0.28)");
    shade.addColorStop(1, "rgba(6,10,24,0.66)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, GAME_WIDTH, SCENE_HEIGHT);
    const warm = ctx.createRadialGradient(lx, ly, 6, lx, ly, 190);
    warm.addColorStop(0, "rgba(255,214,110,0.30)");
    warm.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(lx, ly, 190, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(8,14,30,0.62)";
    ctx.fillRect(0, 0, GAME_WIDTH, SCENE_HEIGHT);
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Too dark to search. I need a light.", GAME_WIDTH / 2, 120);
  }
}

function paintChecklistBoard(ctx, state) {
  ctx.fillStyle = "#f7e8c3";
  ctx.fillRect(160, 128, 280, 212);
  ctx.strokeStyle = "#8a6a3a";
  ctx.lineWidth = 6;
  ctx.strokeRect(160, 128, 280, 212);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LIGHT THE LAMP", 300, 162);
  const steps = [
    { label: "1. Fill with oil", done: state.flags.lampFilledWithOil },
    { label: "2. Fit a soaked wick", done: state.flags.lampFittedWithWick },
    { label: "3. Wind the mirror", done: state.flags.mirrorWoundWithCrank },
  ];
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "left";
  steps.forEach((step, i) => {
    const y = 202 + i * 40;
    ctx.strokeStyle = "#4c3018";
    ctx.lineWidth = 3;
    ctx.strokeRect(180, y - 17, 22, 22);
    if (step.done) {
      ctx.strokeStyle = "#2e7d32";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(182, y - 6);
      ctx.lineTo(190, y + 2);
      ctx.lineTo(202, y - 15);
      ctx.stroke();
    }
    ctx.fillStyle = step.done ? "#2e7d32" : "#4c3018";
    ctx.fillText(step.label, 212, y);
  });
  ctx.fillStyle = "#7a5a2a";
  ctx.font = "italic bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("soak the wick in oil first", 300, 312);
  ctx.fillStyle = state.flags.signalFlagRaised ? "#2e7d32" : "#c2531a";
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillText(state.flags.signalFlagRaised ? "dawn flag: flying" : "then: dawn flag on the breakwater", 300, 330);
}

export function drawLampRoomScene(ctx, state, time) {
  // stone lamp room with a great arched window onto the dawn sea
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, "#4a5a72");
  wall.addColorStop(1, "#7a7d8f");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, GAME_WIDTH, SCENE_HEIGHT);
  ctx.strokeStyle = "rgba(20,26,44,0.5)";
  ctx.lineWidth = 3;
  for (let y = 60; y < 400; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
  // stone joints, staggered
  ctx.strokeStyle = "rgba(20,26,44,0.3)";
  for (let row = 0; row < 6; row++) {
    const y = 60 + row * 56;
    for (let x = (row % 2) * 60; x < GAME_WIDTH; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }

  // arched window, right side
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(880, 330);
  ctx.lineTo(880, 150);
  ctx.quadraticCurveTo(990, 60, 1100, 150);
  ctx.lineTo(1100, 330);
  ctx.closePath();
  ctx.clip();
  paintDawnSky(ctx, time, 240, 990);
  paintSea(ctx, time, 240, 340, 990);
  if (state.flags.lampLit) {
    const sweep = Math.sin(time * 0.7) * 0.16;
    ctx.save();
    ctx.translate(600, 210);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, "rgba(255,238,160,0.5)");
    beam.addColorStop(1, "rgba(255,238,160,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(560, -60);
    ctx.lineTo(560, 50);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(880, 330);
  ctx.lineTo(880, 150);
  ctx.quadraticCurveTo(990, 60, 1100, 150);
  ctx.lineTo(1100, 330);
  ctx.stroke();

  // floor
  ctx.fillStyle = "#4a3a28";
  ctx.fillRect(0, 404, GAME_WIDTH, 96);
  ctx.strokeStyle = "#2e2114";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 404);
    ctx.lineTo(x - 14, SCENE_HEIGHT);
    ctx.stroke();
  }

  // stairs down, left
  ctx.fillStyle = "#2e2114";
  ctx.fillRect(52, 300, 110, 150);
  ctx.fillStyle = "#6d4a2f";
  for (let i = 0; i < 4; i++) ctx.fillRect(62 + i * 6, 330 + i * 28, 92 - i * 10, 12);
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("STAIRS", 107, 320);

  paintChecklistBoard(ctx, state);

  // the great lamp: glass dome, flame, mirror panels
  const lampX = 600;
  const lampY = 216;
  if (state.flags.lampLit) {
    const flicker = 0.92 + Math.sin(time * 9) * 0.08;
    const glow = ctx.createRadialGradient(lampX, lampY, 10, lampX, lampY, 260 * flicker);
    glow.addColorStop(0, "rgba(255,232,150,0.75)");
    glow.addColorStop(1, "rgba(255,232,150,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 260 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  // mirror panels behind the lamp, bright once wound
  [-1, 0, 1].forEach((side) => {
    ctx.save();
    ctx.translate(lampX + side * 92, lampY);
    ctx.rotate(side * 0.35);
    ctx.fillStyle = state.flags.mirrorWoundWithCrank ? "#cfe6ff" : "#7d8aa5";
    ctx.fillRect(-26, -86, 52, 172);
    if (state.flags.mirrorWoundWithCrank) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(-18, -70, 10, 120);
    }
    ctx.restore();
  });
  // brass base and oil tank with a gauge that fills
  ctx.fillStyle = "#8a6a1f";
  ctx.fillRect(lampX - 70, lampY + 84, 140, 60);
  ctx.fillStyle = state.flags.lampFilledWithOil ? "#f4c542" : "#4a3a10";
  ctx.fillRect(lampX - 58, lampY + 96, 116, 16);
  ctx.strokeStyle = "#5e4a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(lampX - 70, lampY + 84, 140, 60);
  ctx.fillStyle = "#2e2114";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(state.flags.lampFilledWithOil ? "OIL FULL" : "OIL EMPTY", lampX, lampY + 132);
  ctx.fillRect(lampX - 16, lampY + 144, 32, 90);
  // glass dome
  ctx.fillStyle = state.flags.lampLit ? "rgba(255,240,170,0.85)" : "rgba(190,214,240,0.35)";
  ctx.beginPath();
  ctx.arc(lampX, lampY + 84, 78, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 5;
  ctx.stroke();
  // wick and flame: a fitted soaked wick stands taller and amber
  ctx.strokeStyle = state.flags.lampFittedWithWick ? "#7a5a10" : "#2b2b2b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY + 84);
  ctx.lineTo(lampX, lampY + (state.flags.lampFittedWithWick ? 52 : 70));
  ctx.stroke();
  if (state.flags.lampLit) {
    const flick = Math.sin(time * 11) * 4;
    ctx.fillStyle = "#ff9f2e";
    ctx.beginPath();
    ctx.moveTo(lampX - 16, lampY + 52);
    ctx.quadraticCurveTo(lampX + flick, lampY - 18, lampX + 16, lampY + 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath();
    ctx.moveTo(lampX - 8, lampY + 52);
    ctx.quadraticCurveTo(lampX + flick, lampY + 8, lampX + 8, lampY + 52);
    ctx.closePath();
    ctx.fill();
  }

  // mirror crank socket on its pedestal
  ctx.fillStyle = "#2e2114";
  ctx.fillRect(776, 330, 70, 110);
  ctx.fillStyle = "#22314d";
  ctx.beginPath();
  ctx.arc(811, 318, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8fa6c4";
  ctx.lineWidth = 5;
  ctx.stroke();
  if (state.flags.mirrorWoundWithCrank) {
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(811, 318);
    ctx.lineTo(845, 292);
    ctx.stroke();
    ctx.fillStyle = "#b03a2e";
    ctx.beginPath();
    ctx.arc(849, 290, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("CRANK?", 811, 392);
  }

  // the keeper's logbook desk under the window
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(886, 392, 134, 12);
  ctx.fillRect(894, 404, 12, 44);
  ctx.fillRect(1000, 404, 12, 44);
  ctx.fillStyle = "#f7e8c3";
  ctx.beginPath();
  ctx.moveTo(910, 392);
  ctx.quadraticCurveTo(953, 380, 996, 392);
  ctx.lineTo(996, 368);
  ctx.quadraticCurveTo(953, 358, 910, 368);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a6a3a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(953, 362);
  ctx.lineTo(953, 386);
  ctx.stroke();
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 2;
  [370, 377, 384].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(920, y);
    ctx.lineTo(944, y - 2);
    ctx.moveTo(962, y - 2);
    ctx.lineTo(986, y);
    ctx.stroke();
  });
  // (the hotspot pill names the logbook; no painted caption needed here)
}

// The ferry winch and its crank crate: bare drum, rope tied, crate lifted.
function paintWinchAndCrate(ctx, state, time) {
  const f = state.flags;
  const crateLifted = f.crankCrateLifted;
  const crateY = crateLifted ? 322 : 362;

  // crate carrying the mirror crank (rises once the winch turns)
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(690, crateY, 124, 74);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  ctx.strokeRect(690, crateY, 124, 74);
  ctx.beginPath();
  ctx.moveTo(690, crateY);
  ctx.lineTo(814, crateY + 74);
  ctx.moveTo(814, crateY);
  ctx.lineTo(690, crateY + 74);
  ctx.stroke();
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("CRANK", 752, crateY + 40);

  if (!state.inventory.includes("mirrorCrank") && !f.mirrorWoundWithCrank) {
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(720, crateY + 4);
    ctx.lineTo(754, crateY - 28);
    ctx.lineTo(786, crateY - 20);
    ctx.stroke();
    ctx.fillStyle = "#b03a2e";
    ctx.beginPath();
    ctx.arc(790, crateY - 19, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // winch frame and drum beside the mast
  ctx.fillStyle = "#2e2114";
  ctx.fillRect(606, 356, 14, 52);
  ctx.fillRect(668, 356, 14, 52);
  ctx.fillRect(600, 402, 88, 10);
  ctx.fillStyle = "#22314d";
  ctx.beginPath();
  ctx.arc(644, 338, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8fa6c4";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(644, 338, 9, 0, Math.PI * 2);
  ctx.fill();
  // drum spokes
  ctx.strokeStyle = "#54698c";
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(644 + Math.cos(a) * 10, 338 + Math.sin(a) * 10);
    ctx.lineTo(644 + Math.cos(a) * 30, 338 + Math.sin(a) * 30);
    ctx.stroke();
  }

  if (f.ropeTiedToWinch) {
    // rope wound on the drum, running to the crate hook
    ctx.strokeStyle = "#d9c08a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(644, 338, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(644, 338, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(666, 322);
    ctx.quadraticCurveTo(710, 300, 748, crateY - 6);
    ctx.stroke();
    ctx.strokeStyle = "#8fa6c4";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(748, crateY - 6);
    ctx.lineTo(748, crateY + 8);
    ctx.stroke();
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText(crateLifted ? "LIFTED" : "ROPE ON", 644, 428);
  } else {
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText("NO ROPE", 644, 428);
  }
}

export function drawFerryDeckScene(ctx, state, time) {
  paintDawnSky(ctx, time, 260);
  paintSea(ctx, time, 260, 400);

  // the lighthouse seen from the ferry, beam sweeping once lit
  ctx.save();
  ctx.translate(1010, 120);
  ctx.scale(0.55, 0.55);
  ctx.translate(-148, -250);
  paintLighthouseTower(ctx, state.flags.lampLit, time);
  ctx.restore();

  // deck
  ctx.fillStyle = "#6d4a2f";
  ctx.fillRect(0, 392, GAME_WIDTH, 108);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.lineTo(x - 14, SCENE_HEIGHT);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(60,38,16,0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = (i * 211) % GAME_WIDTH;
    const y = 404 + ((i * 31) % 80);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y + 3, x + 54, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#274b73";
  ctx.fillRect(0, 372, GAME_WIDTH, 22);
  // rail posts and a coiled spare rope on deck
  ctx.fillStyle = "#3c2712";
  [60, 240, 860, 1080].forEach((x) => ctx.fillRect(x, 340, 10, 36));
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(150, 448, 20, 0, Math.PI * 2);
  ctx.arc(150, 448, 11, 0, Math.PI * 2);
  ctx.stroke();

  // mast, furled sail and rigging
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(560, 60, 16, 320);
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.moveTo(576, 84);
  ctx.quadraticCurveTo(700, 150, 576, 236);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(30,20,10,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(568, 66);
  ctx.lineTo(180, 372);
  ctx.moveTo(568, 66);
  ctx.lineTo(940, 372);
  ctx.stroke();
  paintSignalFlags(ctx, 568, 70, 940, 200, time);

  // the great ship wheel
  ctx.strokeStyle = "#5a3a20";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(372, 290, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 8;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (state.flags.lampLit ? Math.sin(time * 0.8) * 0.06 : 0);
    ctx.beginPath();
    ctx.moveTo(372 + Math.cos(a) * 30, 290 + Math.sin(a) * 30);
    ctx.lineTo(372 + Math.cos(a) * 84, 290 + Math.sin(a) * 84);
    ctx.stroke();
  }
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(372, 290, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e2114";
  ctx.fillRect(356, 348, 32, 52);

  // Captain Brine aboard his own deck, once his compass is home
  if (state.flags.returnedCompass) drawCaptainBrine(ctx, 518, 468, time, state.flags);

  paintWinchAndCrate(ctx, state, time);

  // gangplank back to the dock, right edge
  ctx.fillStyle = "#8a5f36";
  ctx.save();
  ctx.translate(1030, 404);
  ctx.rotate(-0.3);
  ctx.fillRect(-10, -9, 130, 18);
  ctx.restore();
  // (the hotspot label names the gangplank; no painted sign needed here)

  // deck lanterns
  [180, 940].forEach((x) => {
    const flicker = 0.92 + Math.sin(time * 6 + x) * 0.08;
    const glow = ctx.createRadialGradient(x, 250, 5, x, 250, 80 * flicker);
    glow.addColorStop(0, "rgba(255,214,110,0.55)");
    glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 250, 80 * flicker, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(x - 13, 232, 26, 34);
    ctx.fillStyle = "#ffd76e";
    ctx.fillRect(x - 8, 240, 16, 19);
  });

  paintDawnMist(ctx, time, 260);
}

// The breakwater: a stone pier into the dawn channel. Mira tends the
// signal mast here; the old current chart teaches the dawn sailing rule,
// and the raised flag is what lets the ferry leave the harbour.
function paintCurrentChartBoard(ctx, chartRead) {
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(262, 300, 12, 148);
  ctx.fillRect(330, 300, 12, 148);
  ctx.fillStyle = "#f2e3ba";
  ctx.fillRect(250, 292, 104, 128);
  ctx.strokeStyle = "#6d4a2f";
  ctx.lineWidth = 5;
  ctx.strokeRect(250, 292, 104, 128);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CURRENTS", 302, 312);
  // the dawn channel drawn as a curve between two buoy dots
  ctx.strokeStyle = "#14707e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(262, 392);
  ctx.quadraticCurveTo(290, 340, 302, 368);
  ctx.quadraticCurveTo(314, 396, 342, 344);
  ctx.stroke();
  ctx.fillStyle = "#c93b2e";
  ctx.beginPath();
  ctx.arc(272, 376, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e7d32";
  ctx.beginPath();
  ctx.arc(332, 358, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText("BEAM LEFT", 302, 404);
  ctx.fillStyle = "#c2531a";
  ctx.fillText("FLAG HIGH", 302, 417);
  if (chartRead) {
    ctx.strokeStyle = "#2e7d32";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(336, 298);
    ctx.lineTo(342, 306);
    ctx.lineTo(352, 292);
    ctx.stroke();
  }
}

function paintSignalMast(ctx, state, time) {
  const f = state.flags;
  const mastX = 922;
  // stone base and the tall harbour mast
  ctx.fillStyle = "#5d6a72";
  ctx.fillRect(mastX - 34, 392, 68, 56);
  ctx.strokeStyle = "#39434a";
  ctx.lineWidth = 4;
  ctx.strokeRect(mastX - 34, 392, 68, 56);
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(mastX - 7, 118, 14, 282);
  ctx.fillRect(mastX - 44, 150, 88, 10);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(mastX, 112, 8, 0, Math.PI * 2);
  ctx.fill();
  // halyard rope and cleat
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mastX + 10, 128);
  ctx.lineTo(mastX + 10, 372);
  ctx.stroke();
  ctx.fillStyle = "#22314d";
  ctx.fillRect(mastX + 4, 366, 14, 10);
  // harbour sign on the base
  ctx.fillStyle = "#f2e3ba";
  ctx.fillRect(mastX - 52, 448, 104, 26);
  ctx.strokeStyle = "#6d4a2f";
  ctx.lineWidth = 3;
  ctx.strokeRect(mastX - 52, 448, 104, 26);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DAWN FLAG", mastX, 462);

  if (f.signalFlagRaised) {
    // the orange signal flag flying in the dawn breeze
    const wave = Math.sin(time * 5.5) * 6;
    const wave2 = Math.sin(time * 5.5 + 1.4) * 8;
    ctx.fillStyle = "#e8641e";
    ctx.beginPath();
    ctx.moveTo(mastX + 7, 122);
    ctx.quadraticCurveTo(mastX + 52, 116 + wave, mastX + 96, 124 + wave2);
    ctx.lineTo(mastX + 92, 162 + wave2);
    ctx.quadraticCurveTo(mastX + 50, 152 + wave, mastX + 7, 158);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a83e0e";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.arc(mastX + 42, 140 + wave * 0.6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("FLYING", mastX, 428);
    if (f.miraPromisedStay) {
      // the keeper's ribbon tied below the flag: the harbour book promise
      ctx.fillStyle = "#c93b2e";
      ctx.beginPath();
      ctx.moveTo(mastX + 7, 196);
      ctx.lineTo(mastX - 14, 186);
      ctx.lineTo(mastX - 11, 204);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(mastX + 7, 196);
      ctx.lineTo(mastX + 28, 186);
      ctx.lineTo(mastX + 25, 204);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mastX + 7, 196, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("NO FLAG", mastX, 428);
  }
}

export function drawBreakwaterScene(ctx, state, time) {
  paintDawnSky(ctx, time, 282);
  paintSea(ctx, time, 282, 412);

  // channel buoys bobbing in the dawn water, red and green
  [[210, 330, "#c93b2e"], [470, 356, "#2e7d32"], [760, 338, "#c93b2e"]].forEach(([bx, by, color], i) => {
    const bob = Math.sin(time * 2 + i * 2.1) * 4;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + bob);
    ctx.lineTo(bx + 13, by + bob);
    ctx.lineTo(bx, by - 22 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7e8c3";
    ctx.fillRect(bx - 13, by - 4 + bob, 26, 5);
    ctx.fillStyle = "rgba(255,220,150,0.5)";
    ctx.beginPath();
    ctx.ellipse(bx, by + 8 + bob, 20, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // harbour rocks at the channel mouth
  ctx.fillStyle = "#3d4a52";
  ctx.beginPath();
  ctx.ellipse(120, 398, 64, 18, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(1040, 402, 80, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // the stone pier: big dawn-lit blocks underfoot
  const pier = ctx.createLinearGradient(0, 404, 0, SCENE_HEIGHT);
  pier.addColorStop(0, "#8b979e");
  pier.addColorStop(1, "#5d6a72");
  ctx.fillStyle = pier;
  ctx.fillRect(0, 404, GAME_WIDTH, SCENE_HEIGHT - 404);
  ctx.strokeStyle = "#39434a";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 404);
    ctx.lineTo(x - 16, SCENE_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.lineTo(GAME_WIDTH, 452);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,190,120,0.35)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 408);
  ctx.lineTo(GAME_WIDTH, 408);
  ctx.stroke();
  // iron mooring rings set into the stone
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 4;
  [180, 540, 820].forEach((x) => {
    ctx.beginPath();
    ctx.arc(x, 474, 11, 0, Math.PI * 2);
    ctx.stroke();
  });

  // the lighthouse seen back across the harbour, beam sweeping once lit
  ctx.save();
  ctx.translate(120, 128);
  ctx.scale(0.5, 0.5);
  ctx.translate(-148, -250);
  paintLighthouseTower(ctx, state.flags.lampLit, time);
  ctx.restore();

  paintCurrentChartBoard(ctx, state.flags.readCurrentChart);
  paintSignalMast(ctx, state, time);

  // Mira tends the mast and the harbour book from the middle of the pier;
  // she holds the signal flag herself until the keeper carries it off
  const miraHoldsFlag = !state.flags.signalFlagRaised && !state.inventory.includes("signalFlag");
  drawMiraFerrygirl(ctx, 636, 468, time, state.flags, miraHoldsFlag);

  // path sign back to the dock
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(52, 344, 10, 64);
  ctx.fillStyle = "#f2e3ba";
  ctx.fillRect(12, 344, 92, 30);
  ctx.strokeStyle = "#6d4a2f";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 344, 92, 30);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DOCK", 58, 360);

  paintDawnMist(ctx, time, 282);
}

export function drawSceneById(ctx, state, time) {
  if (state.sceneId === "dock") drawDockScene(ctx, state, time);
  else if (state.sceneId === "store") drawStoreRoomScene(ctx, state, time);
  else if (state.sceneId === "lamp") drawLampRoomScene(ctx, state, time);
  else if (state.sceneId === "ferry") drawFerryDeckScene(ctx, state, time);
  else if (state.sceneId === "breakwater") drawBreakwaterScene(ctx, state, time);
}
