// player.js - one job: move and draw the keeper Luma, and draw Captain Brine.

const WALK_SPEED = 340;

export const SCENE_FLOORS = {
  dock: { top: 398, bottom: 492, left: 40, right: 1112 },
  store: { top: 382, bottom: 492, left: 40, right: 1112 },
  lamp: { top: 398, bottom: 492, left: 40, right: 1112 },
  ferry: { top: 388, bottom: 492, left: 40, right: 1112 },
};

export function clampPlayerToFloor(state) {
  const floor = SCENE_FLOORS[state.sceneId];
  const p = state.player;
  p.x = Math.max(floor.left, Math.min(floor.right, p.x));
  p.y = Math.max(floor.top, Math.min(floor.bottom, p.y));
}

export function orderPlayerToWalkTo(state, x, y) {
  const floor = SCENE_FLOORS[state.sceneId];
  state.player.targetX = Math.max(floor.left, Math.min(floor.right, x));
  state.player.targetY = Math.max(floor.top, Math.min(floor.bottom, y));
}

export function updatePlayerMovement(state, dt, keysDown, onArrive, onStep) {
  const p = state.player;
  let moveX = 0;
  let moveY = 0;
  if (keysDown.left) moveX -= 1;
  if (keysDown.right) moveX += 1;
  if (keysDown.up) moveY -= 1;
  if (keysDown.down) moveY += 1;

  if (moveX !== 0 || moveY !== 0) {
    state.pendingHotspotId = null;
    const len = Math.hypot(moveX, moveY) || 1;
    p.x += (moveX / len) * WALK_SPEED * dt;
    p.y += (moveY / len) * WALK_SPEED * 0.62 * dt;
    p.targetX = p.x;
    p.targetY = p.y;
    if (moveX !== 0) p.facing = moveX > 0 ? 1 : -1;
    p.walking = true;
  } else {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const step = Math.min(dist, WALK_SPEED * dt);
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      if (Math.abs(dx) > 2) p.facing = dx > 0 ? 1 : -1;
      p.walking = true;
    } else {
      p.x = p.targetX;
      p.y = p.targetY;
      const wasWalking = p.walking;
      p.walking = false;
      if (wasWalking && onArrive) onArrive();
    }
  }

  if (p.walking) {
    const before = Math.floor(p.walkPhase / Math.PI);
    p.walkPhase += dt * 11;
    const after = Math.floor(p.walkPhase / Math.PI);
    if (after !== before && onStep) onStep();
  }
  clampPlayerToFloor(state);
}

export function playerScaleForDepth(y) {
  return 0.82 + ((y - 380) / 120) * 0.28;
}

export function drawKeeperLuma(ctx, state, time) {
  const p = state.player;
  const scale = playerScaleForDepth(p.y);
  const bob = p.walking ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(time * 2) * 1.2;
  const legSwing = p.walking ? Math.sin(p.walkPhase) * 13 : 0;

  ctx.save();
  ctx.translate(p.x, p.y - bob);
  ctx.scale(scale * p.facing, scale);

  // soft shadow
  ctx.fillStyle = "rgba(6,12,24,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs and boots
  ctx.strokeStyle = "#26324a";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + legSwing, -4);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - legSwing, -4);
  ctx.stroke();
  ctx.fillStyle = "#17202f";
  ctx.fillRect(-14 + legSwing, -8, 17, 7);
  ctx.fillRect(2 - legSwing, -8, 17, 7);

  // yellow raincoat: the big readable silhouette
  const coat = ctx.createLinearGradient(0, -104, 0, -28);
  coat.addColorStop(0, "#ffd23e");
  coat.addColorStop(1, "#f39c12");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.quadraticCurveTo(-27, -82, -13, -100);
  ctx.lineTo(15, -100);
  ctx.quadraticCurveTo(27, -80, 24, -30);
  ctx.quadraticCurveTo(0, -22, -24, -30);
  ctx.fill();
  ctx.strokeStyle = "#b96f00";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1, -98);
  ctx.lineTo(1, -30);
  ctx.stroke();

  // arm reaching forward
  ctx.strokeStyle = "#f39c12";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(28, -62 + (p.walking ? Math.sin(p.walkPhase) * 4 : 0));
  ctx.stroke();

  // head, hair, hood rim
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath();
  ctx.arc(2, -112, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5b3a29";
  ctx.beginPath();
  ctx.arc(-2, -119, 15, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fill();
  ctx.strokeStyle = "#ffd23e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(2, -112, 18, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = "#26324a";
  ctx.beginPath();
  ctx.arc(9, -112, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // lantern glow in her hand once she carries the storm lantern
  if (state.inventory.includes("stormLantern")) {
    const handX = p.x + 30 * scale * p.facing;
    const handY = p.y - 62 * scale - bob;
    const glow = ctx.createRadialGradient(handX, handY, 4, handX, handY, 95);
    glow.addColorStop(0, "rgba(255,214,110,0.5)");
    glow.addColorStop(1, "rgba(255,214,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(handX, handY, 95, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b2b2b";
    ctx.fillRect(handX - 7, handY - 10, 14, 18);
    ctx.fillStyle = "#ffd76e";
    ctx.fillRect(handX - 4, handY - 6, 8, 11);
  }
}

export function drawCaptainBrine(ctx, x, y, time, flags) {
  const sway = Math.sin(time * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y + sway * 0.3);

  ctx.fillStyle = "rgba(6,12,24,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // boots and trousers
  ctx.strokeStyle = "#1d2738";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-9, -40);
  ctx.lineTo(-10, -5);
  ctx.moveTo(10, -40);
  ctx.lineTo(11, -5);
  ctx.stroke();
  ctx.fillStyle = "#101827";
  ctx.fillRect(-19, -9, 18, 8);
  ctx.fillRect(3, -9, 18, 8);

  // long navy captain coat
  const coat = ctx.createLinearGradient(0, -118, 0, -32);
  coat.addColorStop(0, "#2e4a7a");
  coat.addColorStop(1, "#1b2c4a");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-29, -32);
  ctx.quadraticCurveTo(-32, -92, -16, -112);
  ctx.lineTo(17, -112);
  ctx.quadraticCurveTo(32, -90, 29, -32);
  ctx.quadraticCurveTo(0, -24, -29, -32);
  ctx.fill();
  ctx.fillStyle = "#f4c542";
  [-96, -78, -60].forEach((yy) => {
    ctx.beginPath();
    ctx.arc(0, yy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // arm: pointing at the dark lighthouse while worried, open when grateful
  ctx.strokeStyle = "#2e4a7a";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-18, -100);
  if (flags.lampLit) ctx.lineTo(-38, -78);
  else ctx.lineTo(-40, -104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -100);
  ctx.lineTo(32, -70);
  ctx.stroke();

  // head, white beard, captain hat
  ctx.fillStyle = "#eec39a";
  ctx.beginPath();
  ctx.arc(0, -126, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.moveTo(-13, -118);
  ctx.quadraticCurveTo(0, -92, 13, -118);
  ctx.quadraticCurveTo(0, -108, -13, -118);
  ctx.fill();
  ctx.fillStyle = "#16233a";
  ctx.fillRect(-20, -146, 40, 12);
  ctx.beginPath();
  ctx.ellipse(0, -134, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4c542";
  ctx.beginPath();
  ctx.arc(0, -140, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26324a";
  ctx.beginPath();
  ctx.arc(-6, -126, 2.2, 0, Math.PI * 2);
  ctx.arc(7, -126, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // a small "!" bubble while he still needs something from the keeper
  const needsKeeper = !flags.returnedCompass || (flags.lampLit && !flags.captainThankedKeeper);
  if (needsKeeper) {
    ctx.save();
    ctx.translate(x + 34, y - 158 + Math.sin(time * 3) * 3);
    ctx.fillStyle = "#fff7d6";
    ctx.strokeStyle = "#b96f00";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#b96f00";
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 1);
    ctx.restore();
  }
}
