// puzzles.js - one job: the hotspot list and the story puzzle chain.
// Chain: compass -> Captain's trust -> store key + ferry pass ->
// oil and wick from the store, crank from the ferry -> light the lamp.

import { playerHasItem, giveItemToPlayer, takeItemFromPlayer } from "./state.js";
import { startCaptainDialogue, startChecklistDialogue, startWheelDialogue } from "./dialogue.js";
import { playPickupSound, playUnlockSound, playIgniteSound, playFerryHornSound } from "./audio.js";

export function objectiveText(state) {
  const f = state.flags;
  if (state.won) return "The ferry is home safe.";
  if (f.lampLit) return "Objective: Tell Captain Brine the light is lit.";
  if (f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank)
    return "Objective: Light the great lamp in the lamp room.";
  if (f.returnedCompass) {
    const missing = [];
    if (!f.lampFilledWithOil && !playerHasItem(state, "oilCan")) missing.push("oil from the store");
    if (!f.lampFittedWithWick && !playerHasItem(state, "cottonWick")) missing.push("a wick from the store");
    if (!f.mirrorWoundWithCrank && !playerHasItem(state, "mirrorCrank")) missing.push("the mirror crank from the ferry deck");
    if (missing.length) return "Objective: Find " + missing.join(", ") + ", then use them on the lamp.";
    return "Objective: Take what you found to the great lamp in the lighthouse.";
  }
  if (playerHasItem(state, "brassCompass")) return "Objective: Give the brass compass to Captain Brine.";
  if (f.promisedCompass) return "Objective: Find Captain Brine's brass compass on the dock.";
  return "Objective: Talk to Captain Brine and find a way to relight the great lamp.";
}

function goToScene(state, sceneId, x, y, narration) {
  state.sceneId = sceneId;
  state.player.x = x;
  state.player.y = y;
  state.player.targetX = x;
  state.player.targetY = y;
  state.player.walking = false;
  state.pendingHotspotId = null;
  if (narration) state.narration = narration;
}

function useLamp(state) {
  const f = state.flags;
  const selected = state.selectedItemId;

  if (f.lampLit) {
    state.narration = "The great lamp burns steady and bright. The beam sweeps the storm, guiding the ferry home.";
    return;
  }
  if (!f.lampFilledWithOil && playerHasItem(state, "oilCan") && (selected === "oilCan" || !selected)) {
    takeItemFromPlayer(state, "oilCan");
    f.lampFilledWithOil = true;
    playPickupSound();
    state.narration = "I pour the oil in slow and steady. The tank gauge climbs to full. Now the lamp needs a fresh wick.";
    return;
  }
  if (!f.lampFittedWithWick && playerHasItem(state, "cottonWick") && (selected === "cottonWick" || !selected)) {
    takeItemFromPlayer(state, "cottonWick");
    f.lampFittedWithWick = true;
    playPickupSound();
    state.narration = "The new cotton wick slides in clean. The lamp still needs its mirror wound with the crank.";
    return;
  }
  if (f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank) {
    f.lampLit = true;
    playIgniteSound();
    setTimeout(() => playFerryHornSound(), 700);
    state.narration = "The wick catches. The mirror turns. The great lamp roars to life and the beam cuts the storm. Out at sea, the ferry answers with its horn.";
    return;
  }
  const missing = [];
  if (!f.lampFilledWithOil) missing.push(playerHasItem(state, "oilCan") ? "pour in the oil" : "oil for the tank");
  if (!f.lampFittedWithWick) missing.push(playerHasItem(state, "cottonWick") ? "fit the wick" : "a fresh wick");
  if (!f.mirrorWoundWithCrank) missing.push(playerHasItem(state, "mirrorCrank") ? "wind the mirror crank" : "the mirror crank");
  state.narration = "The great lamp is cold. It still needs: " + missing.join(", ") + ".";
}

function useCrankSocket(state) {
  const f = state.flags;
  if (f.mirrorWoundWithCrank) {
    state.narration = "The mirror is wound tight and turning true. It will throw the light far out to sea.";
    return;
  }
  if (playerHasItem(state, "mirrorCrank")) {
    takeItemFromPlayer(state, "mirrorCrank");
    f.mirrorWoundWithCrank = true;
    playUnlockSound();
    state.narration = "The crank bites, the gears groan, and the mirror panels swing into place. Now the lamp can be lit.";
    return;
  }
  state.narration = "An empty crank socket. The mirror crank handle is missing. Captain Brine keeps spares on his ferry deck.";
}

function useStoreDoor(state) {
  const f = state.flags;
  if (f.storeUnlocked) {
    goToScene(state, "store", 180, 470, "The store smells of oil, rope, and dry cotton.");
    return;
  }
  if (playerHasItem(state, "storeKey")) {
    f.storeUnlocked = true;
    playUnlockSound();
    goToScene(state, "store", 180, 470, "The store key turns with a heavy clunk. Inside: oil, rope, and dry cotton.");
    return;
  }
  state.narration = "Locked tight with a brass padlock. Captain Brine holds the store key, and he will not part with it until his compass is found.";
}

function useFerryGangplank(state) {
  const f = state.flags;
  if (f.captainGaveFerryPass) {
    goToScene(state, "ferry", 1020, 468, "The ferry deck rolls under my boots. The mirror crank should be on the crate by the mast.");
    return;
  }
  f.triedGangplankEarly = true;
  state.narration = "Captain Brine shakes his head. \"Crew only, keeper. Help me find my compass and the deck is yours.\"";
}

export function getSceneHotspots(state) {
  const f = state.flags;
  const has = (id) => playerHasItem(state, id);

  if (state.sceneId === "dock") {
    return [
      { id: "lighthouseDoor", label: "Lighthouse Door", x: 104, y: 326, w: 88, h: 122, standX: 150, standY: 472,
        use: (s) => goToScene(s, "lamp", 160, 470, "The lamp room. The great lamp stands cold above the storm.") },
      { id: "stormLantern", label: "Storm Lantern", x: 356, y: 250, w: 58, h: 62, standX: 352, standY: 462,
        visible: !has("stormLantern"),
        use: (s) => { giveItemToPlayer(s, "stormLantern"); playPickupSound(); s.narration = "My storm lantern. Now I can search dark places, like the store."; } },
      { id: "storeDoor", label: "Store Door", x: 498, y: 298, w: 118, h: 158, standX: 556, standY: 474,
        use: useStoreDoor },
      { id: "brassCompass", label: "Brass Compass", x: 716, y: 306, w: 76, h: 72, standX: 720, standY: 468,
        visible: !has("brassCompass") && !f.returnedCompass,
        use: (s) => { giveItemToPlayer(s, "brassCompass"); playPickupSound(); s.narration = "A brass compass, still warm from the lantern light. Captain Brine will want this back."; } },
      { id: "captainBrine", label: "Captain Brine", x: 802, y: 302, w: 92, h: 166, standX: 766, standY: 470,
        use: (s) => startCaptainDialogue(s) },
      { id: "ferryGangplank", label: "Ferry Gangplank", x: 862, y: 348, w: 120, h: 96, standX: 930, standY: 474,
        use: useFerryGangplank },
    ];
  }

  if (state.sceneId === "store") {
    const dark = !has("stormLantern");
    return [
      { id: "storeExit", label: "Door to the Dock", x: 90, y: 256, w: 116, h: 196, standX: 150, standY: 472,
        use: (s) => goToScene(s, "dock", 556, 474, "Back on the dock. The storm has not let up.") },
      { id: "cottonWick", label: "Cotton Wick", x: 310, y: 162, w: 132, h: 74, standX: 376, standY: 462,
        visible: !has("cottonWick") && !f.lampFittedWithWick,
        use: (s) => {
          if (dark) { s.narration = "Too dark to search the shelves. I need a light first."; return; }
          giveItemToPlayer(s, "cottonWick"); playPickupSound(); s.narration = "A fresh cotton wick, dry and clean. The great lamp will burn bright with this.";
        } },
      { id: "ropeCoil", label: "Rope Coil", x: 562, y: 384, w: 80, h: 70, standX: 600, standY: 470,
        use: (s) => { s.narration = "Good rope, tarred and strong. Nothing here the lamp needs, but the store is well kept."; } },
      { id: "oilCan", label: "Oil Can", x: 770, y: 216, w: 120, h: 150, standX: 828, standY: 466,
        visible: !has("oilCan") && !f.lampFilledWithOil,
        use: (s) => {
          if (dark) { s.narration = "Something heavy sits on the stand, but it is too dark to lift safely. I need a light."; return; }
          giveItemToPlayer(s, "oilCan"); playPickupSound(); s.narration = "A full can of lamp oil. Heavy, but the great lamp is thirsty.";
        } },
    ];
  }

  if (state.sceneId === "lamp") {
    const readyToLight = f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank && !f.lampLit;
    return [
      { id: "stairsDown", label: "Stairs to the Dock", x: 46, y: 272, w: 122, h: 182, standX: 140, standY: 474,
        use: (s) => goToScene(s, "dock", 150, 472, "Down the tower stairs and back into the storm.") },
      { id: "keepersChecklist", label: "Keeper's Checklist", x: 154, y: 122, w: 292, h: 208, standX: 300, standY: 466,
        use: (s) => startChecklistDialogue(s) },
      { id: "greatLamp", label: readyToLight ? "Light the Lamp" : "The Great Lamp", x: 508, y: 124, w: 186, h: 240, standX: 590, standY: 472,
        use: useLamp },
      { id: "crankSocket", label: "Mirror Crank Socket", x: 768, y: 280, w: 88, h: 84, standX: 806, standY: 468,
        use: useCrankSocket },
    ];
  }

  // ferry deck
  return [
    { id: "shipWheel", label: "Ship's Wheel", x: 284, y: 200, w: 176, h: 176, standX: 372, standY: 466,
      use: (s) => startWheelDialogue(s) },
    { id: "mirrorCrank", label: "Mirror Crank", x: 700, y: 312, w: 110, h: 62, standX: 750, standY: 466,
      visible: !has("mirrorCrank") && !f.mirrorWoundWithCrank,
      use: (s) => { giveItemToPlayer(s, "mirrorCrank"); playPickupSound(); s.narration = "The mirror crank handle, brass and heavy. This winds the lamp mirror into place."; } },
    { id: "gangplankBack", label: "Gangplank to the Dock", x: 960, y: 356, w: 160, h: 96, standX: 1010, standY: 472,
      use: (s) => goToScene(s, "dock", 930, 474, "Back on the dock. The lighthouse waits above the storm.") },
  ];
}

export function visibleHotspots(state) {
  return getSceneHotspots(state).filter((h) => h.visible !== false);
}

export function hotspotAtPoint(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function nearestHotspotToPlayer(state, maxDistance) {
  const p = state.player;
  let best = null;
  let bestDist = maxDistance;
  for (const h of visibleHotspots(state)) {
    const cx = h.x + h.w / 2;
    const cy = Math.min(h.y + h.h, 470);
    const dist = Math.hypot(cx - p.x, cy - p.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = h;
    }
  }
  return best;
}
