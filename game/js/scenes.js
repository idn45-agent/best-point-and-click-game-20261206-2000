// scenes.js - one job: paint the four scenes with canvas shapes.
// Big warm shapes on a storm-blue night, so every scene reads at a glance.

import { GAME_WIDTH, SCENE_HEIGHT } from "./state.js";
import { drawCaptainBrine } from "./player.js";

function paintStormSky(ctx, time, horizonY) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, "#10233f");
  sky.addColorStop(0.55, "#1d3f63");
  sky.addColorStop(1, "#2e6b7a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, horizonY);

  // moon behind storm clouds
  ctx.fillStyle = "#f7ecc8";
  ctx.beginPath();
  ctx.arc(1010, 72, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(16,35,63,0.55)";
  ctx.beginPath();
  ctx.ellipse(990, 84, 70, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(180, 60, 130, 30, 0, 0, Math.PI * 2);
  ctx.ellipse(560, 44, 160, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // distant headland
  ctx.fillStyle = "#17324d";
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.quadraticCurveTo(240, horizonY - 66, 520, horizonY - 22);
  ctx.quadraticCurveTo(820, horizonY - 58, GAME_WIDTH, horizonY - 10);
  ctx.lineTo(GAME_WIDTH, horizonY);
  ctx.closePath();
  ctx.fill();
}

function paintSea(ctx, time, topY, bottomY) {
  const sea = ctx.createLinearGradient(0, topY, 0, bottomY);
  sea.addColorStop(0, "#256b7d");
  sea.addColorStop(1, "#123a52");
  ctx.fillStyle = sea;
  ctx.fillRect(0, topY, GAME_WIDTH, bottomY - topY);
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
}

function paintRain(ctx, time) {
  ctx.strokeStyle = "rgba(190,220,255,0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const x = (i * 97 + time * 260) % (GAME_WIDTH + 60) - 30;
    const y = (i * 53 + time * 420) % SCENE_HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

function paintWoodenDock(ctx, topY) {
  ctx.fillStyle = "#6d4a2f";
  ctx.fillRect(0, topY, GAME_WIDTH, SCENE_HEIGHT - topY);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - 18, SCENE_HEIGHT);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,214,150,0.18)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, topY + 6);
  ctx.lineTo(GAME_WIDTH, topY + 6);
  ctx.stroke();
  // dock posts down into the water line
  ctx.fillStyle = "#3c2712";
  [70, 420, 770, 1090].forEach((x) => ctx.fillRect(x, topY - 8, 20, 70));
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

function paintCratesAndCompass(ctx, compassTaken, time) {
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(688, 372, 96, 76);
  ctx.fillRect(712, 312, 78, 62);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  ctx.strokeRect(688, 372, 96, 76);
  ctx.strokeRect(712, 312, 78, 62);
  ctx.beginPath();
  ctx.moveTo(688, 372);
  ctx.lineTo(784, 448);
  ctx.moveTo(712, 312);
  ctx.lineTo(790, 374);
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
  ctx.fillStyle = "#f2ead8";
  ctx.fillRect(952, 268, 170, 86);
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 4;
  ctx.strokeRect(952, 268, 170, 86);
  ctx.fillStyle = "#22314d";
  ctx.fillRect(944, 256, 186, 14);
  ctx.fillStyle = "#ffd76e";
  [968, 1006, 1044].forEach((x) => ctx.fillRect(x, 288, 26, 26));
  ctx.strokeStyle = "#22314d";
  ctx.lineWidth = 3;
  [968, 1006, 1044].forEach((x) => ctx.strokeRect(x, 288, 26, 26));
  ctx.fillStyle = "#22314d";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FERRY", 1037, 340);
  ctx.fillStyle = "#16233a";
  ctx.fillRect(1024, 196, 12, 80);
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(1030, 188, 10, 0, Math.PI * 2);
  ctx.fill();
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

export function drawDockScene(ctx, state, time) {
  paintStormSky(ctx, time, 300);
  paintSea(ctx, time, 300, 410);
  paintFerryAtDock(ctx, time, state.flags.lampLit);
  paintWoodenDock(ctx, 404);
  paintLighthouseTower(ctx, state.flags.lampLit, time);
  paintStoreShed(ctx, state.flags.storeUnlocked);
  paintCratesAndCompass(ctx, state.flags.returnedCompass || state.inventory.includes("brassCompass"), time);
  paintLanternPost(ctx, state.inventory.includes("stormLantern"), time);
  drawCaptainBrine(ctx, 845, 468, time, state.flags);
  paintRain(ctx, time);
}

export function drawStoreRoomScene(ctx, state, time) {
  // warm timber interior; dark and hard to search without the lantern
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, "#4a3421");
  wall.addColorStop(1, "#6d4a2f");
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
  ctx.fillStyle = "#54381e";
  ctx.fillRect(0, 400, GAME_WIDTH, 100);
  ctx.strokeStyle = "#33200e";
  for (let x = 0; x <= GAME_WIDTH; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x - 14, SCENE_HEIGHT);
    ctx.stroke();
  }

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
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TO DOCK", 148, 240);

  // shelf with the cotton wick box
  ctx.fillStyle = "#3c2712";
  ctx.fillRect(280, 330, 230, 14);
  ctx.fillRect(280, 230, 230, 14);
  const jarColors = ["#7fb069", "#e0a458", "#7fb3d5", "#c97b84"];
  jarColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(300 + i * 52, 282, 34, 48);
    ctx.fillRect(306 + i * 52, 272, 22, 10);
  });
  if (!state.inventory.includes("cottonWick") && !state.flags.lampFittedWithWick) {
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

  // rope coil flavour
  ctx.strokeStyle = "#d9c08a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(600, 420, 30, 0, Math.PI * 2);
  ctx.arc(600, 420, 18, 0, Math.PI * 2);
  ctx.stroke();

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

  if (!state.inventory.includes("stormLantern")) {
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
  ctx.fillRect(160, 128, 280, 196);
  ctx.strokeStyle = "#8a6a3a";
  ctx.lineWidth = 6;
  ctx.strokeRect(160, 128, 280, 196);
  ctx.fillStyle = "#4c3018";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LIGHT THE LAMP", 300, 162);
  const steps = [
    { label: "1. Fill with oil", done: state.flags.lampFilledWithOil },
    { label: "2. Fit a wick", done: state.flags.lampFittedWithWick },
    { label: "3. Wind the mirror", done: state.flags.mirrorWoundWithCrank },
  ];
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "left";
  steps.forEach((step, i) => {
    const y = 206 + i * 42;
    ctx.strokeStyle = "#4c3018";
    ctx.lineWidth = 3;
    ctx.strokeRect(182, y - 17, 22, 22);
    if (step.done) {
      ctx.strokeStyle = "#2e7d32";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(184, y - 6);
      ctx.lineTo(192, y + 2);
      ctx.lineTo(204, y - 15);
      ctx.stroke();
    }
    ctx.fillStyle = step.done ? "#2e7d32" : "#4c3018";
    ctx.fillText(step.label, 216, y);
  });
}

export function drawLampRoomScene(ctx, state, time) {
  // stone lamp room with a great arched window onto the storm sea
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, "#3a4666");
  wall.addColorStop(1, "#5a5f7a");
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

  // arched window, right side
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(880, 330);
  ctx.lineTo(880, 150);
  ctx.quadraticCurveTo(990, 60, 1100, 150);
  ctx.lineTo(1100, 330);
  ctx.closePath();
  ctx.clip();
  paintStormSky(ctx, time, 240);
  paintSea(ctx, time, 240, 340);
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
  // mirror panels behind the lamp
  ctx.fillStyle = state.flags.mirrorWoundWithCrank ? "#cfe6ff" : "#7d8aa5";
  [-1, 0, 1].forEach((side) => {
    ctx.save();
    ctx.translate(lampX + side * 92, lampY);
    ctx.rotate(side * 0.35);
    ctx.fillRect(-26, -86, 52, 172);
    ctx.restore();
  });
  // brass base and oil tank
  ctx.fillStyle = "#8a6a1f";
  ctx.fillRect(lampX - 70, lampY + 84, 140, 60);
  ctx.fillStyle = state.flags.lampFilledWithOil ? "#f4c542" : "#4a3a10";
  ctx.fillRect(lampX - 58, lampY + 96, 116, 16);
  ctx.strokeStyle = "#5e4a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(lampX - 70, lampY + 84, 140, 60);
  ctx.fillStyle = "#2e2114";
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
  // wick and flame
  ctx.strokeStyle = "#2b2b2b";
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
}

export function drawFerryDeckScene(ctx, state, time) {
  paintStormSky(ctx, time, 260);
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
  ctx.fillStyle = "#274b73";
  ctx.fillRect(0, 372, GAME_WIDTH, 22);

  // mast and furled sail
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

  // crate holding the mirror crank handle
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(684, 356, 130, 84);
  ctx.strokeStyle = "#4c3018";
  ctx.lineWidth = 4;
  ctx.strokeRect(684, 356, 130, 84);
  if (!state.inventory.includes("mirrorCrank") && !state.flags.mirrorWoundWithCrank) {
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(716, 356);
    ctx.lineTo(752, 322);
    ctx.lineTo(784, 330);
    ctx.stroke();
    ctx.fillStyle = "#b03a2e";
    ctx.beginPath();
    ctx.arc(788, 331, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // gangplank back to the dock, right edge
  ctx.fillStyle = "#8a5f36";
  ctx.save();
  ctx.translate(1030, 404);
  ctx.rotate(-0.3);
  ctx.fillRect(-10, -9, 130, 18);
  ctx.restore();
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TO DOCK", 1040, 340);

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

  paintRain(ctx, time);
}

export function drawSceneById(ctx, state, time) {
  if (state.sceneId === "dock") drawDockScene(ctx, state, time);
  else if (state.sceneId === "store") drawStoreRoomScene(ctx, state, time);
  else if (state.sceneId === "lamp") drawLampRoomScene(ctx, state, time);
  else if (state.sceneId === "ferry") drawFerryDeckScene(ctx, state, time);
}
