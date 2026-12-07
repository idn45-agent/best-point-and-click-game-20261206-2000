// puzzles.js - one job: the hotspot list and the story puzzle chain.
// Chain: tide chart -> compass -> Captain's trust -> store key + ferry
// pass -> oil, wick and rope from the store -> soak the wick in oil ->
// tie the rope to the ferry winch -> turn the winch to lift the crank
// crate -> take the mirror crank -> read Mira's current chart -> Mira
// trusts the keeper and hands over the signal flag -> raise the dawn
// flag on the breakwater mast -> fill, fit and wind the lamp -> light
// it -> Captain Brine offers the dawn choice: sail, or stay as keeper.
//
// Hotspots marked coverLabel carry the three large name pills a still
// screenshot must show; every other pill appears on hover, so scenes
// stay readable instead of crowded.

import { playerHasItem, giveItemToPlayer, takeItemFromPlayer, replaceItemForPlayer } from "./state.js";
import {
  startCaptainDialogue,
  startMiraDialogue,
  startChecklistDialogue,
  startWheelDialogue,
  startTideChartDialogue,
  startCurrentChartDialogue,
  startLogbookDialogue,
} from "./dialogue.js";
import {
  playPickupSound,
  playUnlockSound,
  playIgniteSound,
  playFerryHornSound,
  playSoakSound,
  playWinchSound,
  playFlagSound,
  playHarbourBellSound,
} from "./audio.js";

export function objectiveText(state) {
  const f = state.flags;
  const has = (id) => playerHasItem(state, id);
  if (state.won) return "First light over Gulldock.";
  if (f.lampLit && f.signalFlagRaised) return "Objective: Tell Captain Brine on his ferry deck: sail at first light, or stay as keeper.";
  if (f.lampLit) return "Objective: Raise Mira's signal flag on the breakwater mast.";
  if (f.signalFlagRaised && f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank)
    return "Objective: Light the great lamp in the lamp room.";
  if (f.returnedCompass) {
    if (!has("stormLantern")) return "Objective: Take the storm lantern, then search the store.";
    if (!f.lampFilledWithOil && !has("oilCan")) return "Objective: Find the oil can in the store.";
    if (!f.lampFittedWithWick && !has("cottonWick") && !has("soakedWick"))
      return "Objective: Find a cotton wick in the store.";
    if (has("cottonWick") && has("oilCan") && !f.wickSoaked)
      return "Objective: Soak the wick: select the Oil Can, then click the Wick.";
    if (!f.ropeTiedToWinch && !has("ropeCoil") && !f.mirrorWoundWithCrank && !has("mirrorCrank"))
      return "Objective: Take the rope coil from the store for the ferry winch.";
    if (!f.ropeTiedToWinch && !f.mirrorWoundWithCrank && !has("mirrorCrank"))
      return "Objective: On the ferry deck, tie the rope to the winch.";
    if (!f.crankCrateLifted && !f.mirrorWoundWithCrank && !has("mirrorCrank"))
      return "Objective: Turn the winch to lift the crank crate.";
    if (!f.mirrorWoundWithCrank && !has("mirrorCrank"))
      return "Objective: Take the mirror crank from the lifted crate.";
    if (!f.signalFlagRaised)
      return "Objective: Light the lamp, then raise Mira's dawn flag on the breakwater.";
    return "Objective: In the lamp room: pour the oil, fit the soaked wick, wind the mirror.";
  }
  if (has("brassCompass")) return "Objective: Give the brass compass to Captain Brine.";
  if (f.promisedCompass) return "Objective: Find Captain Brine's brass compass on the dock.";
  if (f.readTideChart) return "Objective: Talk to Captain Brine. The tide chart says his compass earns the store key.";
  return "Objective: Talk to Captain Brine, and read the tide chart on the dock.";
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
  // Stepping aboard counts: the Captain remembers the visit.
  if (sceneId === "ferry") state.flags.ferryDeckVisited = true;
  // Searching the store counts once she can actually see inside it.
  if (sceneId === "store" && playerHasItem(state, "stormLantern")) state.flags.storeSearched = true;
}

// Combine two inventory items. The one true combination in Gulldock:
// oil + dry cotton wick -> oil-soaked wick (the can keeps enough for the tank).
export function tryCombineItems(state, firstId, secondId) {
  const pair = [firstId, secondId].sort().join("+");
  if (pair === "cottonWick+oilCan" && !state.flags.wickSoaked) {
    replaceItemForPlayer(state, "cottonWick", "soakedWick");
    state.flags.wickSoaked = true;
    state.selectedItemId = null;
    playSoakSound();
    state.narration = "I dip the wick and let the oil climb the cotton. A soaked wick, ready to burn steady. The can still holds plenty for the tank.";
    return true;
  }
  if (pair === "cottonWick+oilCan" && state.flags.wickSoaked) {
    state.narration = "The wick is already soaked through. It is ready for the lamp.";
    return true;
  }
  return false;
}

function useLamp(state) {
  const f = state.flags;
  const selected = state.selectedItemId;
  const has = (id) => playerHasItem(state, id);

  if (f.lampLit) {
    state.narration = f.signalFlagRaised
      ? "The great lamp burns steady and bright. The beam sweeps the dawn channel, and Mira's flag flies on the breakwater. Captain Brine waits for my choice."
      : "The great lamp burns steady and bright. The beam sweeps the dawn channel. Now the signal flag must fly on the breakwater before the ferry can sail.";
    return;
  }
  if (!f.lampFilledWithOil && has("oilCan") && (selected === "oilCan" || !selected)) {
    // The can stays in hand, empty now: harbour keepers return their cans.
    f.lampFilledWithOil = true;
    playPickupSound();
    state.narration = "I pour the oil in slow and steady. The tank gauge climbs to full. The can is empty now; I will keep it for the store shelf. Now the lamp needs its oil-soaked wick.";
    return;
  }
  if (!f.lampFittedWithWick && has("soakedWick") && (selected === "soakedWick" || !selected)) {
    takeItemFromPlayer(state, "soakedWick");
    f.lampFittedWithWick = true;
    playPickupSound();
    state.narration = "The oil-soaked wick slides in clean and ready. The lamp still needs its mirror wound with the crank.";
    return;
  }
  if (!f.lampFittedWithWick && has("cottonWick")) {
    state.narration = "A dry wick would smoke and gutter out. Soak it first: select the Oil Can, then click the Wick. The tide chart and the logbook both say so.";
    return;
  }
  if (f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank) {
    f.lampLit = true;
    playIgniteSound();
    setTimeout(() => playFerryHornSound(), 700);
    state.narration = f.signalFlagRaised
      ? "The soaked wick catches. The mirror turns. The great lamp roars to life and the beam cuts the dawn haze. Out on the breakwater, Mira's flag snaps in the breeze. The harbour is ready."
      : "The soaked wick catches. The mirror turns. The great lamp roars to life and the beam cuts the dawn haze. Out at sea, the ferry answers with its horn. Now the signal flag must fly.";
    return;
  }
  const missing = [];
  if (!f.lampFilledWithOil) missing.push(has("oilCan") ? "pour in the oil" : "oil for the tank");
  if (!f.lampFittedWithWick)
    missing.push(has("soakedWick") ? "fit the soaked wick" : has("cottonWick") ? "soak the wick in oil" : "a fresh wick");
  if (!f.mirrorWoundWithCrank) missing.push(has("mirrorCrank") ? "wind the mirror crank" : "the mirror crank");
  state.narration = "The great lamp is cold. It still needs: " + missing.join(", ") + ".";
}

function useCrankSocket(state) {
  const f = state.flags;
  if (f.mirrorWoundWithCrank) {
    state.narration = "The mirror is wound tight and turning true. It will throw the light far out to sea.";
    return;
  }
  if (playerHasItem(state, "mirrorCrank")) {
    // The crank comes back out into her hand once the mirror is wound.
    f.mirrorWoundWithCrank = true;
    playUnlockSound();
    state.narration = "The crank bites, the gears groan, and the mirror panels swing into place. The crank comes back into my hand. Now the lamp can be lit.";
    return;
  }
  state.narration = "An empty crank socket. The mirror crank handle is missing. The tide chart says it lies in the crate under Captain Brine's ferry winch.";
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
    goToScene(state, "store", 180, 470, "The store key turns with a heavy clunk. Inside: oil, wicks, and rope.");
    return;
  }
  state.narration = "Locked tight with a brass padlock. Captain Brine holds the store key, and he will not part with it until his compass is found.";
}

function useFerryGangplank(state) {
  const f = state.flags;
  if (f.captainGaveFerryPass) {
    goToScene(state, "ferry", 1020, 468, "The ferry deck rolls under my boots. Captain Brine waits by the wheel, and the winch holds the crank crate.");
    return;
  }
  f.triedGangplankEarly = true;
  state.narration = "Captain Brine shakes his head. \"Crew only, keeper. Help me find my compass and the deck is yours.\"";
}

// The ferry winch: a two-step rig. Tie the rope to the drum, then turn the
// winch to lift the crate that carries the mirror crank. Mira watches
// this rig from the breakwater: working it earns her trust, and her flag.
function useWinch(state) {
  const f = state.flags;
  const selected = state.selectedItemId;
  if (f.crankCrateLifted) {
    state.narration = "The winch holds the crate high and steady. The mirror crank rides on top, ready to take. Mira will have seen this rig work from her breakwater.";
    return;
  }
  if (!f.ropeTiedToWinch) {
    if (playerHasItem(state, "ropeCoil") && (selected === "ropeCoil" || !selected)) {
      takeItemFromPlayer(state, "ropeCoil");
      f.ropeTiedToWinch = true;
      playWinchSound();
      state.narration = "I tie the rope to the winch drum, knot over knot, the way the tide chart draws it. Now turn the winch to lift the crate.";
      return;
    }
    state.narration = f.readTideChart
      ? "The winch drum is bare. The tide chart draws it plain: a rope tied on first, then turn to lift the crank crate. The store floor holds a rope coil."
      : "The winch drum is bare, and the crank crate is lashed beneath it. Something is missing. The tide chart on the dock might explain this rig.";
    return;
  }
  f.crankCrateLifted = true;
  playWinchSound();
  state.narration = "The winch creaks, the rope sings taut, and the crate rises with the mirror crank on top. There it is. Across the water, Mira's mast still stands bare.";
}

function useMirrorCrankOnDeck(state) {
  const f = state.flags;
  if (!f.crankCrateLifted) {
    state.narration = f.ropeTiedToWinch
      ? "The crank crate still hangs low under the winch. Turn the winch and it will rise within reach."
      : "The mirror crank sits in a crate lashed under the winch, just out of reach. The winch needs a rope tied on before it can lift.";
    return;
  }
  giveItemToPlayer(state, "mirrorCrank");
  playPickupSound();
  state.narration = "The mirror crank handle, brass and heavy. This winds the lamp mirror into place.";
}

// The signal mast on the breakwater. Mira's flag flies here, and only
// here: clip the flag to the halyard, haul it high, and Mira stamps the
// sailing chit that lets Captain Brine sail at first light.
function useSignalMast(state) {
  const f = state.flags;
  const selected = state.selectedItemId;
  if (f.signalFlagRaised) {
    state.narration = f.miraPromisedStay
      ? "The dawn flag flies high, and the keeper's ribbon is tied beneath it. The channel is open, and the harbour book holds my name."
      : "The dawn flag flies high over the channel. Mira stamped the sailing chit herself. Captain Brine can sail whenever I give the word.";
    return;
  }
  if (playerHasItem(state, "signalFlag") && (selected === "signalFlag" || !selected)) {
    takeItemFromPlayer(state, "signalFlag");
    f.signalFlagRaised = true;
    giveItemToPlayer(state, "sailingChit");
    playFlagSound();
    setTimeout(() => playHarbourBellSound(), 450);
    state.narration = "I clip the flag to the halyard and haul. The orange cloth climbs, catches the dawn breeze, and snaps high over the channel. Mira rings the harbour bell and stamps my sailing chit: the channel is open.";
    return;
  }
  if (playerHasItem(state, "signalFlag")) {
    state.narration = "The mast halyard waits, bare and ready. Select the Signal Flag, then use the mast to haul it high.";
    return;
  }
  if (!f.readCurrentChart) {
    state.narration = "The signal mast stands bare. Mira keeps the dawn flag, and her old current chart beside her tells the rule: read first, then haul.";
    return;
  }
  if (!f.crankCrateLifted) {
    state.narration = "The signal mast stands bare. Mira keeps the dawn flag for hands that work winches: lift the crank crate on Captain Brine's ferry deck, and she will trust me with it.";
    return;
  }
  state.narration = "The signal mast stands bare, its halyard ready. Mira has seen the chart read and the winch worked: ask her for the dawn signal flag.";
}

export function getSceneHotspots(state) {
  const f = state.flags;
  const has = (id) => playerHasItem(state, id);

  if (state.sceneId === "dock") {
    const hotspots = [
      { id: "breakwaterPath", label: "Breakwater Path", x: 6, y: 372, w: 96, h: 100, standX: 70, standY: 474,
        use: (s) => goToScene(s, "breakwater", 150, 472, "The breakwater. Dawn water on both sides, Mira by her signal mast, and the channel buoys bobbing red and green.") },
      { id: "lighthouseDoor", label: "Lighthouse Door", x: 104, y: 326, w: 88, h: 122, standX: 150, standY: 472,
        use: (s) => goToScene(s, "lamp", 160, 470, "The lamp room. The great lamp stands cold in the dawn light.") },
      { id: "tideChart", label: "Tide Chart", x: 232, y: 296, w: 112, h: 128, standX: 288, standY: 466, coverLabel: true,
        use: (s) => startTideChartDialogue(s) },
      { id: "stormLantern", label: "Storm Lantern", x: 356, y: 250, w: 58, h: 62, standX: 352, standY: 462,
        visible: !has("stormLantern"),
        use: (s) => { giveItemToPlayer(s, "stormLantern"); playPickupSound(); s.narration = "My storm lantern. Now I can search dark places, like the shuttered store."; } },
      { id: "storeDoor", label: "Store Door", x: 498, y: 298, w: 118, h: 158, standX: 556, standY: 474, labelInside: true, coverLabel: true,
        use: useStoreDoor },
      { id: "brassCompass", label: "Brass Compass", x: 716, y: 306, w: 76, h: 72, standX: 720, standY: 468,
        visible: !has("brassCompass") && !f.returnedCompass,
        use: (s) => { giveItemToPlayer(s, "brassCompass"); playPickupSound(); s.narration = "A brass compass, glinting in the first light. Captain Brine will want this back."; } },
    ];
    // The Captain stands on the dock until his compass earns his trust;
    // after that he waits aboard his ferry, where the keeper reports to him.
    if (!f.returnedCompass) {
      hotspots.push(
        { id: "captainBrine", label: "Captain Brine", x: 780, y: 238, w: 104, h: 230, standX: 716, standY: 470, coverLabel: true, labelDy: -34,
          use: (s) => startCaptainDialogue(s) }
      );
    }
    hotspots.push(
      { id: "ferryGangplank", label: "Ferry Gangplank", x: 862, y: 348, w: 120, h: 96, standX: 930, standY: 474, labelInside: true,
        use: useFerryGangplank }
    );
    return hotspots;
  }

  if (state.sceneId === "store") {
    const dark = !has("stormLantern");
    return [
      { id: "storeExit", label: "Door to the Dock", x: 90, y: 256, w: 116, h: 196, standX: 150, standY: 472,
        use: (s) => goToScene(s, "dock", 556, 474, "Back on the dock. First light is spreading over the harbour.") },
      { id: "cottonWick", label: "Cotton Wick", x: 310, y: 162, w: 132, h: 74, standX: 376, standY: 462, coverLabel: true,
        visible: !has("cottonWick") && !has("soakedWick") && !f.lampFittedWithWick,
        use: (s) => {
          if (dark) { s.narration = "Too dark to search the shelves. I need a light first."; return; }
          s.flags.storeSearched = true;
          giveItemToPlayer(s, "cottonWick"); playPickupSound(); s.narration = "A fresh cotton wick, dry and clean. The lamp will want it soaked in oil first.";
        } },
      { id: "ropeCoil", label: "Rope Coil", x: 562, y: 384, w: 80, h: 70, standX: 600, standY: 470, coverLabel: true,
        visible: !has("ropeCoil") && !f.ropeTiedToWinch,
        use: (s) => {
          if (dark) { s.narration = "Something coiled on the floor, but too dark to handle safely. I need a light."; return; }
          s.flags.storeSearched = true;
          giveItemToPlayer(s, "ropeCoil"); playPickupSound(); s.narration = "A tarred rope coil, strong and ready. The ferry winch drum needs exactly this.";
        } },
      { id: "oilCan", label: "Oil Can", x: 770, y: 216, w: 120, h: 150, standX: 828, standY: 466, coverLabel: true,
        visible: !has("oilCan") && !f.lampFilledWithOil,
        use: (s) => {
          if (dark) { s.narration = "Something heavy sits on the stand, but it is too dark to lift safely. I need a light."; return; }
          s.flags.storeSearched = true;
          giveItemToPlayer(s, "oilCan"); playPickupSound(); s.narration = "A full can of lamp oil. Heavy, but the great lamp is thirsty, and the wick needs a soak.";
        } },
    ];
  }

  if (state.sceneId === "lamp") {
    const readyToLight = f.lampFilledWithOil && f.lampFittedWithWick && f.mirrorWoundWithCrank && !f.lampLit;
    return [
      { id: "stairsDown", label: "Stairs to the Dock", x: 46, y: 272, w: 122, h: 182, standX: 140, standY: 474, labelInside: true, labelDy: 24,
        use: (s) => goToScene(s, "dock", 150, 472, "Down the tower stairs and back into the dawn.") },
      { id: "keepersChecklist", label: "Keeper's Checklist", x: 154, y: 122, w: 292, h: 222, standX: 300, standY: 466, coverLabel: true,
        use: (s) => startChecklistDialogue(s) },
      { id: "greatLamp", label: readyToLight ? "Light the Lamp" : "The Great Lamp", x: 508, y: 124, w: 186, h: 240, standX: 590, standY: 472, coverLabel: true,
        use: useLamp },
      { id: "crankSocket", label: "Mirror Crank Socket", x: 768, y: 280, w: 88, h: 84, standX: 806, standY: 468, coverLabel: true,
        use: useCrankSocket },
      { id: "keepersLogbook", label: "Keeper's Logbook", x: 878, y: 356, w: 150, h: 66, standX: 950, standY: 468,
        use: (s) => startLogbookDialogue(s) },
    ];
  }

  if (state.sceneId === "breakwater") {
    return [
      { id: "pathToDock", label: "Path to the Dock", x: 8, y: 340, w: 100, h: 110, standX: 90, standY: 474, labelInside: true, labelDy: 40,
        use: (s) => goToScene(s, "dock", 150, 474, "Back on the dock. The lighthouse waits above the harbour.") },
      { id: "currentChart", label: "Old Current Chart", x: 244, y: 288, w: 116, h: 136, standX: 302, standY: 468, coverLabel: true,
        use: (s) => startCurrentChartDialogue(s) },
      { id: "miraFerrygirl", label: "Mira the Ferrygirl", x: 584, y: 238, w: 104, h: 230, standX: 540, standY: 470, coverLabel: true, labelDy: -30,
        use: (s) => startMiraDialogue(s) },
      { id: "signalMast", label: f.signalFlagRaised ? "Signal Mast (flag flying)" : "Signal Mast", x: 868, y: 108, w: 120, h: 340, standX: 880, standY: 472, coverLabel: true,
        use: useSignalMast },
    ];
  }

  // ferry deck
  return [
    { id: "shipWheel", label: "Ship's Wheel", x: 284, y: 200, w: 176, h: 176, standX: 372, standY: 466,
      use: (s) => startWheelDialogue(s) },
    { id: "captainBrine", label: "Captain Brine", x: 466, y: 242, w: 104, h: 226, standX: 440, standY: 470, coverLabel: true,
      use: (s) => startCaptainDialogue(s) },
    { id: "ferryWinch", label: f.crankCrateLifted ? "Winch (lifted)" : f.ropeTiedToWinch ? "Turn the Winch" : "Ferry Winch", x: 596, y: 300, w: 96, h: 110, standX: 640, standY: 468, coverLabel: true, labelDy: -102,
      use: useWinch },
    { id: "mirrorCrank", label: "Mirror Crank", x: 700, y: 300, w: 110, h: 70, standX: 752, standY: 466, coverLabel: true,
      visible: !has("mirrorCrank") && !f.mirrorWoundWithCrank,
      use: useMirrorCrankOnDeck },
    { id: "gangplankBack", label: "Gangplank to the Dock", x: 960, y: 356, w: 160, h: 96, standX: 1010, standY: 472,
      use: (s) => goToScene(s, "dock", 930, 474, "Back on the dock. The lighthouse waits above the harbour.") },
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
