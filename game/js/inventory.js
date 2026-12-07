// inventory.js - one job: draw the inventory strip and each item's icon.

import { GAME_WIDTH, GAME_HEIGHT, INVENTORY_TOP, ITEM_CATALOGUE } from "./state.js";

export const INVENTORY_SLOT_SIZE = 80;
export const INVENTORY_SLOT_GAP = 14;

export function inventorySlotRect(index) {
  const startX = 176;
  return {
    x: startX + index * (INVENTORY_SLOT_SIZE + INVENTORY_SLOT_GAP),
    y: INVENTORY_TOP + 8,
    w: INVENTORY_SLOT_SIZE,
    h: INVENTORY_SLOT_SIZE,
  };
}

export function drawItemIcon(ctx, itemId, cx, cy, size) {
  const s = size / 60;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (itemId === "stormLantern") {
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(-13, -22, 26, 40);
    ctx.fillStyle = "#ffd76e";
    ctx.fillRect(-8, -14, 16, 25);
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -24, 9, Math.PI, 0);
    ctx.stroke();
  } else if (itemId === "brassCompass") {
    ctx.fillStyle = "#d9a521";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a5a00";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c93b2e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, -12);
    ctx.stroke();
    ctx.strokeStyle = "#26324a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-8, 10);
    ctx.stroke();
  } else if (itemId === "storeKey") {
    ctx.strokeStyle = "#d9a521";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-12, -8, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.lineTo(20, 22);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(14, 16);
    ctx.lineTo(22, 8);
    ctx.moveTo(20, 22);
    ctx.lineTo(28, 14);
    ctx.stroke();
  } else if (itemId === "oilCan") {
    ctx.fillStyle = "#b03a2e";
    ctx.fillRect(-20, -8, 40, 34);
    ctx.strokeStyle = "#5e1a12";
    ctx.lineWidth = 4;
    ctx.strokeRect(-20, -8, 40, 34);
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(-2, -24);
    ctx.lineTo(8, -24);
    ctx.lineTo(14, -8);
    ctx.stroke();
    ctx.fillStyle = "#f7e8c3";
    ctx.fillRect(-14, 2, 28, 15);
    ctx.fillStyle = "#5e1a12";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("OIL", 0, 14);
  } else if (itemId === "cottonWick") {
    ctx.fillStyle = "#e8e2d4";
    ctx.fillRect(-20, -20, 40, 40);
    ctx.strokeStyle = "#8a7a5a";
    ctx.lineWidth = 4;
    ctx.strokeRect(-20, -20, 40, 40);
    ctx.strokeStyle = "#b09a6a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.quadraticCurveTo(18, -16, 14, -24);
    ctx.stroke();
  } else if (itemId === "soakedWick") {
    // the same wick box, now amber with oil and a wet sheen
    ctx.fillStyle = "#e8d9b0";
    ctx.fillRect(-20, -20, 40, 40);
    ctx.strokeStyle = "#8a6a2a";
    ctx.lineWidth = 4;
    ctx.strokeRect(-20, -20, 40, 40);
    ctx.fillStyle = "rgba(217,165,33,0.45)";
    ctx.fillRect(-20, 4, 40, 16);
    ctx.strokeStyle = "#7a5a10";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.quadraticCurveTo(18, -16, 14, -24);
    ctx.stroke();
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(-10, -12, 3, 0, Math.PI * 2);
    ctx.arc(12, 12, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === "ropeCoil") {
    ctx.strokeStyle = "#d9c08a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 2, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#b09a5e";
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#d9c08a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.quadraticCurveTo(24, -18, 20, -26);
    ctx.stroke();
  } else if (itemId === "signalFlag") {
    // the dawn signal flag: orange cloth on a short harbour pole
    ctx.strokeStyle = "#5a3a20";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14, 24);
    ctx.lineTo(-14, -24);
    ctx.stroke();
    ctx.fillStyle = "#e8641e";
    ctx.beginPath();
    ctx.moveTo(-14, -24);
    ctx.quadraticCurveTo(2, -19, 20, -22);
    ctx.lineTo(16, -6);
    ctx.quadraticCurveTo(0, -10, -14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    ctx.arc(2, -15, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === "keeperRibbon") {
    // Mira's keeper ribbon: a red bow, the harbour book promise
    ctx.fillStyle = "#c93b2e";
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-20, -14);
    ctx.lineTo(-17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(20, -14);
    ctx.lineTo(17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-10, 20);
    ctx.lineTo(-2, 16);
    ctx.lineTo(2, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a1f16";
    ctx.beginPath();
    ctx.arc(0, -3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.arc(0, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === "sailingChit") {
    // the stamped sailing chit: harbour paper with Mira's seal
    ctx.fillStyle = "#f7e8c3";
    ctx.fillRect(-18, -22, 36, 44);
    ctx.strokeStyle = "#8a6a3a";
    ctx.lineWidth = 3;
    ctx.strokeRect(-18, -22, 36, 44);
    ctx.strokeStyle = "#b09a6a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.lineTo(11, -12);
    ctx.moveTo(-11, -4);
    ctx.lineTo(11, -4);
    ctx.moveTo(-11, 4);
    ctx.lineTo(5, 4);
    ctx.stroke();
    ctx.fillStyle = "#14707e";
    ctx.beginPath();
    ctx.arc(7, 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7e8c3";
    ctx.font = "bold 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("GO", 7, 17);
  } else if (itemId === "mirrorCrank") {
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, 16);
    ctx.lineTo(2, -8);
    ctx.lineTo(18, -4);
    ctx.stroke();
    ctx.fillStyle = "#b03a2e";
    ctx.beginPath();
    ctx.arc(21, -3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22314d";
    ctx.beginPath();
    ctx.arc(-20, 16, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  const strip = ctx.createLinearGradient(0, INVENTORY_TOP, 0, GAME_HEIGHT);
  strip.addColorStop(0, "#22314d");
  strip.addColorStop(1, "#141f33");
  ctx.fillStyle = strip;
  ctx.fillRect(0, INVENTORY_TOP, GAME_WIDTH, GAME_HEIGHT - INVENTORY_TOP);
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_TOP);
  ctx.lineTo(GAME_WIDTH, INVENTORY_TOP);
  ctx.stroke();

  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("INVENTORY", 22, INVENTORY_TOP + 30);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#b9c7de";
  ctx.fillText("click an item,", 22, INVENTORY_TOP + 56);
  ctx.fillText("then a hotspot", 22, INVENTORY_TOP + 76);
  ctx.font = "14px Georgia, serif";
  ctx.fillStyle = "#8fa6c4";
  ctx.fillText("item + item combines", 22, INVENTORY_TOP + 93);

  for (let i = 0; i < 8; i++) {
    const rect = inventorySlotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItemId === itemId;
    ctx.fillStyle = selected ? "#4a3a10" : "#1b2c4a";
    ctx.strokeStyle = selected ? "#ffd23e" : "#54698c";
    ctx.lineWidth = selected ? 5 : 3;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, rect.x + rect.w / 2, rect.y + 30, 52);
      ctx.fillStyle = "#f7e8c3";
      ctx.font = "bold 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(ITEM_CATALOGUE[itemId].shortName, rect.x + rect.w / 2, rect.y + 66);
      ctx.fillStyle = "#8fa6c4";
      ctx.font = "13px Georgia, serif";
      ctx.fillText(String(i + 1), rect.x + 12, rect.y + 14);
    }
  }
}

export function inventoryItemAtPoint(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const rect = inventorySlotRect(i);
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return state.inventory[i];
    }
  }
  return null;
}
