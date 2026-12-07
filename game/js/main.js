// main.js - one job: run the game. Input, the frame loop, and the HUD:
// dialogue box, objective line, hotspot labels, cursor, start and win screens.

import { GAME_WIDTH, GAME_HEIGHT, SCENE_HEIGHT, DIALOG_TOP, INVENTORY_TOP, createFreshGameState, ITEM_CATALOGUE } from "./state.js";
import { drawSceneById } from "./scenes.js";
import { drawKeeperLuma, updatePlayerMovement, orderPlayerToWalkTo } from "./player.js";
import { drawInventoryStrip, inventoryItemAtPoint, inventorySlotRect } from "./inventory.js";
import { visibleHotspots, hotspotAtPoint, nearestHotspotToPlayer, objectiveText, tryCombineItems } from "./puzzles.js";
import { closeDialogue } from "./dialogue.js";
import { endingTitleFor, endingStoryLines, endingDeedSummary } from "./ending.js";
import { ensureAudioStarted, setMuted, playClickSound, playFootstepSound } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let state = createFreshGameState();
const keysDown = { left: false, right: false, up: false, down: false };
let lastTimestamp = 0;
let elapsedTime = 0;

const START_BUTTON = { x: GAME_WIDTH / 2 - 150, y: 470, w: 300, h: 68 };
const AGAIN_BUTTON = { x: GAME_WIDTH / 2 - 150, y: 520, w: 300, h: 68 };
const MUTE_BUTTON = { x: GAME_WIDTH - 84, y: 14, w: 70, h: 44 };

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function dialogChoiceRects() {
  if (!state.dialog) return [];
  const rects = [];
  let x = 28;
  state.dialog.choices.forEach((choice, index) => {
    ctx.font = "bold 20px Georgia, serif";
    const w = Math.min(540, ctx.measureText(choice.text).width + 40);
    rects.push({ x, y: DIALOG_TOP + 82, w, h: 34, index });
    x += w + 14;
  });
  return rects;
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Wrap dialogue text where the first line shares its row with the speaker name.
function wrapDialogueText(text, firstLineWidth, restLineWidth, font) {
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  let maxWidth = firstLineWidth;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      maxWidth = restLineWidth;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogueBox() {
  const box = ctx.createLinearGradient(0, DIALOG_TOP, 0, DIALOG_TOP + 122);
  box.addColorStop(0, "#2a3d63");
  box.addColorStop(1, "#1b2c4a");
  ctx.fillStyle = box;
  ctx.fillRect(0, DIALOG_TOP, GAME_WIDTH, 122);
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, DIALOG_TOP);
  ctx.lineTo(GAME_WIDTH, DIALOG_TOP);
  ctx.stroke();

  ctx.textBaseline = "top";
  if (state.dialog) {
    ctx.fillStyle = "#ffd23e";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(state.dialog.speaker + ":", 28, DIALOG_TOP + 8);
    const speakerWidth = ctx.measureText(state.dialog.speaker + ": ").width;
    ctx.fillStyle = "#ffffff";
    // Long remembering speeches shrink a touch so no words are ever cut off.
    let dialogFont = "21px Georgia, serif";
    let lines = wrapDialogueText(
      state.dialog.text,
      GAME_WIDTH - 56 - speakerWidth,
      GAME_WIDTH - 56,
      dialogFont
    );
    if (lines.length > 3) {
      dialogFont = "19px Georgia, serif";
      lines = wrapDialogueText(
        state.dialog.text,
        GAME_WIDTH - 56 - speakerWidth,
        GAME_WIDTH - 56,
        dialogFont
      );
    }
    ctx.font = dialogFont;
    lines.slice(0, 3).forEach((line, i) => {
      const x = i === 0 ? 28 + speakerWidth : 28;
      ctx.fillText(line, x, DIALOG_TOP + 8 + i * 24);
    });
    for (const rect of dialogChoiceRects()) {
      const choice = state.dialog.choices[rect.index];
      const hovered = pointInRect(state.mouse.x, state.mouse.y, rect);
      ctx.fillStyle = hovered ? "#ffd23e" : "#f7e8c3";
      ctx.strokeStyle = "#8a6a00";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2e2114";
      ctx.font = "bold 19px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(choice.text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
      ctx.textBaseline = "top";
    }
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.font = "21px Georgia, serif";
    ctx.textAlign = "left";
    const lines = wrapText(state.narration, GAME_WIDTH - 56, "21px Georgia, serif").slice(0, 3);
    lines.forEach((line, i) => ctx.fillText(line, 28, DIALOG_TOP + 8 + i * 24));
    ctx.fillStyle = "#ffd23e";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(objectiveText(state), 28, DIALOG_TOP + 88);
  }
}

function drawControlsHint() {
  ctx.fillStyle = "rgba(10,18,34,0.72)";
  ctx.beginPath();
  ctx.roundRect(14, 12, 672, 34, 9);
  ctx.fill();
  ctx.fillStyle = "#dbe7fa";
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Click: walk / use   WASD: walk   E: use nearest   1-8: item (item+item combines)   Esc: close", 26, 30);
}

function drawMuteButton() {
  ctx.fillStyle = "rgba(10,18,34,0.78)";
  ctx.strokeStyle = "#f4c542";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f7e8c3";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.muted ? "MUTE" : "SOUND", MUTE_BUTTON.x + MUTE_BUTTON.w / 2, MUTE_BUTTON.y + MUTE_BUTTON.h / 2);
}

function drawHotspotHighlightsAndLabel() {
  const pulse = 0.55 + Math.sin(elapsedTime * 3) * 0.2;
  for (const h of visibleHotspots(state)) {
    const hovered = state.hoverHotspotId === h.id;
    ctx.save();
    ctx.strokeStyle = hovered ? "rgba(255,210,62,0.95)" : "rgba(255,214,110," + pulse.toFixed(3) + ")";
    ctx.lineWidth = hovered ? 5 : 3;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.roundRect(h.x, h.y, h.w, h.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    // sparkle so the hotspot reads as usable even in a still screenshot
    ctx.fillStyle = "rgba(255,230,150,0.95)";
    const sx = h.x + h.w - 8;
    const sy = h.y + 8;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 8);
    ctx.lineTo(sx + 3, sy - 3);
    ctx.lineTo(sx + 8, sy);
    ctx.lineTo(sx + 3, sy + 3);
    ctx.lineTo(sx, sy + 8);
    ctx.lineTo(sx - 3, sy + 3);
    ctx.lineTo(sx - 8, sy);
    ctx.lineTo(sx - 3, sy - 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // v3: exactly three large name pills per scene (the coverLabel
  // hotspots) are always on screen, big enough to read in a shrunk
  // contact sheet. Every other hotspot keeps its dashed outline and
  // sparkle, and shows a smaller pill on hover, so scenes stay calm
  // instead of crowded. The hovered pill grows and names the selected
  // item when one is held.
  for (const h of visibleHotspots(state)) {
    const hovered = state.hoverHotspotId === h.id;
    const isCoverLabel = h.coverLabel === true;
    if (!isCoverLabel && !hovered) continue;
    const label =
      hovered && state.selectedItemId
        ? "Use " + ITEM_CATALOGUE[state.selectedItemId].name + " on " + h.label
        : h.label;
    ctx.font = isCoverLabel ? "bold 22px Georgia, serif" : "bold 18px Georgia, serif";
    const pillH = isCoverLabel ? 40 : 32;
    const w = ctx.measureText(label).width + 32;
    const lx = Math.max(8, Math.min(GAME_WIDTH - w - 8, h.x + h.w / 2 - w / 2));
    // Most pills float above their hotspot. A few sit inside the hotspot's
    // top edge (store door, gangplank, stairs) so painted signs and faces
    // stay clear, and the winch pill rides higher to miss its neighbours.
    let ly = h.y - pillH - 8 + (h.labelDy || 0);
    if (h.labelInside) ly = h.y + 8 + (h.labelDy || 0);
    ly = Math.max(54, Math.min(SCENE_HEIGHT - pillH - 6, ly));
    // a short stem ties a floating pill to its hotspot when they part ways
    if (!h.labelInside && ly + pillH < h.y - 6) {
      ctx.strokeStyle = "#b96f00";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx + w / 2, ly + pillH);
      ctx.lineTo(h.x + h.w / 2, h.y - 2);
      ctx.stroke();
      ctx.fillStyle = "#b96f00";
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y - 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hovered ? "#ffd23e" : "#fff7d6";
    ctx.strokeStyle = "#b96f00";
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, pillH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2e2114";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, lx + w / 2, ly + pillH / 2 + 1);
  }
}

function drawHandCursor() {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  const overHotspot = !!state.hoverHotspotId;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = overHotspot ? "#ffd23e" : "#ffffff";
  ctx.strokeStyle = "#26324a";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (overHotspot) {
    // pointing hand over a hotspot
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(6, 20);
    ctx.lineTo(10, 30);
    ctx.lineTo(15, 27);
    ctx.lineTo(12, 18);
    ctx.lineTo(20, 18);
    ctx.lineTo(10, 6);
    ctx.lineTo(8, 0);
    ctx.closePath();
  } else {
    // plain arrow cursor elsewhere
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 24);
    ctx.lineTo(7, 18);
    ctx.lineTo(11, 27);
    ctx.lineTo(16, 24);
    ctx.lineTo(12, 15);
    ctx.lineTo(20, 15);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawStartScreen() {
  drawSceneById(ctx, state, elapsedTime);
  ctx.fillStyle = "rgba(10,26,40,0.5)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd23e";
  ctx.font = "bold 64px Georgia, serif";
  ctx.textBaseline = "middle";
  ctx.fillText("LAST LIGHT AT GULLDOCK", GAME_WIDTH / 2, 170);
  ctx.fillStyle = "#ffffff";
  ctx.font = "26px Georgia, serif";
  ctx.fillText("Last night's storm is gone. First light is coming over Gulldock.", GAME_WIDTH / 2, 238);
  ctx.fillText("You are Luma, keeper of the light. The ferry sails at dawn.", GAME_WIDTH / 2, 276);
  ctx.font = "22px Georgia, serif";
  ctx.fillStyle = "#ffe9c9";
  ctx.fillText("Light the great lamp and raise the dawn flag, then choose: sail, or stay.", GAME_WIDTH / 2, 318);
  ctx.fillStyle = "#dbe7fa";
  ctx.fillText("Click to walk and use. WASD or arrow keys walk too. E uses the nearest hotspot.", GAME_WIDTH / 2, 356);
  ctx.fillText("Click an item, then a hotspot. Item + item combines. Esc closes dialogue.", GAME_WIDTH / 2, 390);
  ctx.fillText("Read the charts. Talk to Captain Brine and Mira. They remember what you do.", GAME_WIDTH / 2, 424);

  const hovered = pointInRect(state.mouse.x, state.mouse.y, START_BUTTON);
  ctx.fillStyle = hovered ? "#ffd23e" : "#f7e8c3";
  ctx.strokeStyle = "#8a6a00";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2e2114";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("START", GAME_WIDTH / 2, START_BUTTON.y + 36);
}

function drawWinScreen() {
  const winState = { ...state, sceneId: "dock" };
  drawSceneById(ctx, winState, elapsedTime);
  drawKeeperLuma(ctx, winState, elapsedTime);
  ctx.fillStyle = "rgba(10,26,40,0.48)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  // a calm panel behind the words, so the ending reads at any size
  ctx.fillStyle = "rgba(10,26,40,0.62)";
  ctx.beginPath();
  ctx.roundRect(96, 104, GAME_WIDTH - 192, 404, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(244,197,66,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffd23e";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText(endingTitleFor(state.endingId), GAME_WIDTH / 2, 150);
  ctx.fillStyle = "#ffffff";
  ctx.font = "25px Georgia, serif";
  const storyLines = endingStoryLines(state);
  ctx.fillText(storyLines[0], GAME_WIDTH / 2, 208);
  ctx.fillText(storyLines[1], GAME_WIDTH / 2, 242);
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillStyle = "#ffe98a";
  ctx.fillText("YOU WIN", GAME_WIDTH / 2, 300);
  // the harbour names the keeper's deeds back, in both voices
  ctx.font = "20px Georgia, serif";
  ctx.fillStyle = "#ffe9c9";
  endingDeedSummary(state).forEach((line, i) => {
    const wrapped = wrapText(line, GAME_WIDTH - 180, "20px Georgia, serif");
    wrapped.forEach((part, j) => ctx.fillText(part, GAME_WIDTH / 2, 348 + i * 52 + j * 24));
  });
  ctx.font = "21px Georgia, serif";
  ctx.fillStyle = "#dbe7fa";
  ctx.fillText("Thank you for playing Last Light at Gulldock.", GAME_WIDTH / 2, 486);
  // the keeper's full hands stay visible under the ending
  drawInventoryStrip(ctx, state);

  const hovered = pointInRect(state.mouse.x, state.mouse.y, AGAIN_BUTTON);
  ctx.fillStyle = hovered ? "#ffd23e" : "#f7e8c3";
  ctx.strokeStyle = "#8a6a00";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(AGAIN_BUTTON.x, AGAIN_BUTTON.y, AGAIN_BUTTON.w, AGAIN_BUTTON.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2e2114";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText("PLAY AGAIN", GAME_WIDTH / 2, AGAIN_BUTTON.y + 36);
}

function renderGame() {
  if (!state.started) {
    drawStartScreen();
    drawHandCursor();
    return;
  }
  if (state.won) {
    drawWinScreen();
    drawHandCursor();
    return;
  }
  drawSceneById(ctx, state, elapsedTime);
  drawKeeperLuma(ctx, state, elapsedTime);
  // Labels draw after the keeper so a name pill is never hidden behind
  // her hat in a still screenshot.
  drawHotspotHighlightsAndLabel();
  drawControlsHint();
  drawMuteButton();
  drawDialogueBox();
  drawInventoryStrip(ctx, state);
  drawHandCursor();
}

function triggerHotspot(hotspot) {
  // The selected item stays selected while the hotspot answers, so using
  // the dry wick on the lamp can be refused until it is soaked. The
  // selection survives a refusal (the keeper still holds the item ready);
  // it clears when the item is consumed, combined, or clicked again.
  hotspot.use(state);
}

function onPlayerArrived() {
  if (!state.pendingHotspotId) return;
  const hotspot = visibleHotspots(state).find((h) => h.id === state.pendingHotspotId);
  state.pendingHotspotId = null;
  if (hotspot) triggerHotspot(hotspot);
}

function handleSceneClick(x, y) {
  const hotspot = hotspotAtPoint(state, x, y);
  if (hotspot) {
    const dist = Math.hypot(hotspot.standX - state.player.x, hotspot.standY - state.player.y);
    if (dist < 26) {
      triggerHotspot(hotspot);
    } else {
      state.pendingHotspotId = hotspot.id;
      orderPlayerToWalkTo(state, hotspot.standX, hotspot.standY);
    }
    return;
  }
  state.pendingHotspotId = null;
  orderPlayerToWalkTo(state, x, Math.max(y, 398));
}

function canvasPointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * GAME_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * GAME_HEIGHT,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPointFromEvent(event);
  state.mouse.x = point.x;
  state.mouse.y = point.y;
  state.mouse.inside = true;
  if (state.started && !state.won && point.y < SCENE_HEIGHT) {
    const hotspot = hotspotAtPoint(state, point.x, point.y);
    state.hoverHotspotId = hotspot ? hotspot.id : null;
  } else {
    state.hoverHotspotId = null;
  }
});

canvas.addEventListener("pointerleave", () => {
  state.mouse.inside = false;
  state.hoverHotspotId = null;
});

canvas.addEventListener("pointerdown", (event) => {
  ensureAudioStarted();
  const point = canvasPointFromEvent(event);
  playClickSound();

  if (!state.started) {
    if (pointInRect(point.x, point.y, START_BUTTON)) state.started = true;
    return;
  }
  if (state.won) {
    if (pointInRect(point.x, point.y, AGAIN_BUTTON)) {
      state = createFreshGameState();
      state.started = true;
    }
    return;
  }
  if (pointInRect(point.x, point.y, MUTE_BUTTON)) {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.dialog) {
    for (const rect of dialogChoiceRects()) {
      if (pointInRect(point.x, point.y, rect)) {
        state.dialog.choices[rect.index].run(state);
        return;
      }
    }
    return;
  }
  if (point.y >= INVENTORY_TOP) {
    const itemId = inventoryItemAtPoint(state, point.x, point.y);
    if (itemId) {
      // Item on item combines: oil on the dry wick makes the soaked wick.
      if (state.selectedItemId && state.selectedItemId !== itemId) {
        if (tryCombineItems(state, state.selectedItemId, itemId)) return;
        state.narration =
          ITEM_CATALOGUE[state.selectedItemId].name + " and " + ITEM_CATALOGUE[itemId].name + " do not combine. The tide chart knows the one true mixture.";
      }
      state.selectedItemId = state.selectedItemId === itemId ? null : itemId;
      if (state.selectedItemId) state.narration = ITEM_CATALOGUE[itemId].name + " selected. Now click a hotspot to use it, or another item to combine.";
    }
    return;
  }
  if (point.y < SCENE_HEIGHT) handleSceneClick(point.x, point.y);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") keysDown.left = true;
  if (key === "arrowright" || key === "d") keysDown.right = true;
  if (key === "arrowup" || key === "w") keysDown.up = true;
  if (key === "arrowdown" || key === "s") keysDown.down = true;
  if (!state.started || state.won) return;
  ensureAudioStarted();

  if (key === "escape") {
    if (state.dialog) closeDialogue(state);
    state.selectedItemId = null;
    return;
  }
  if (key === "m") {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.dialog) {
    const index = Number(key) - 1;
    if (index >= 0 && index < state.dialog.choices.length) state.dialog.choices[index].run(state);
    return;
  }
  if (key === "e") {
    const hotspot = nearestHotspotToPlayer(state, 190);
    if (hotspot) {
      const dist = Math.hypot(hotspot.standX - state.player.x, hotspot.standY - state.player.y);
      if (dist < 26) triggerHotspot(hotspot);
      else {
        state.pendingHotspotId = hotspot.id;
        orderPlayerToWalkTo(state, hotspot.standX, hotspot.standY);
      }
    }
    return;
  }
  const itemIndex = Number(key) - 1;
  if (itemIndex >= 0 && itemIndex < state.inventory.length) {
    const itemId = state.inventory[itemIndex];
    if (state.selectedItemId && state.selectedItemId !== itemId && tryCombineItems(state, state.selectedItemId, itemId)) return;
    state.selectedItemId = state.selectedItemId === itemId ? null : itemId;
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") keysDown.left = false;
  if (key === "arrowright" || key === "d") keysDown.right = false;
  if (key === "arrowup" || key === "w") keysDown.up = false;
  if (key === "arrowdown" || key === "s") keysDown.down = false;
});

function gameLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0);
  lastTimestamp = timestamp;
  elapsedTime += dt;
  if (state.started && !state.won && !state.dialog) {
    updatePlayerMovement(state, dt, keysDown, onPlayerArrived, playFootstepSound);
  } else {
    state.player.walking = false;
  }
  renderGame();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// Small read-only handle so automated play-tests can see the live state
// while still driving the game with real mouse and keyboard input.
window.__game = {
  get state() {
    return state;
  },
  hotspotCenters() {
    return visibleHotspots(state).map((h) => ({
      id: h.id,
      label: h.label,
      cx: h.x + h.w / 2,
      cy: h.y + h.h / 2,
    }));
  },
  dialogChoices() {
    return dialogChoiceRects().map((rect) => ({
      text: state.dialog ? state.dialog.choices[rect.index].text : "",
      cx: rect.x + rect.w / 2,
      cy: rect.y + rect.h / 2,
    }));
  },
  startButtonCenter() {
    return { cx: START_BUTTON.x + START_BUTTON.w / 2, cy: START_BUTTON.y + START_BUTTON.h / 2 };
  },
  inventorySlotCenter(index) {
    const rect = inventorySlotRect(index);
    return { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2 };
  },
};
