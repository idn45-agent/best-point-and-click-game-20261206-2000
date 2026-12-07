// state.js - one job: hold the whole game state and the item catalogue.
// Every other module reads or changes this state; nothing here draws.
//
// v3 story chain (each step earns the next; last night's storm is gone and
// the ferry sails at first light):
//   read the tide chart -> find the compass -> Captain's trust ->
//   store key + ferry pass -> oil, wick and rope from the store ->
//   soak the wick in oil -> tie the rope to the ferry winch ->
//   turn the winch to lift the crank crate -> take the mirror crank ->
//   read Mira's current chart on the breakwater -> Mira trusts the keeper
//   who read the charts and worked the winch, and hands over the signal
//   flag -> raise the dawn flag on the signal mast (Mira stamps the
//   sailing chit) -> fill, fit and wind the great lamp -> light it ->
//   Captain Brine offers the choice: board the ferry at first light, or
//   stay as keeper of the dawn (staying needs Mira's ribbon promise).

export const GAME_WIDTH = 1152;
export const GAME_HEIGHT = 720;
export const SCENE_HEIGHT = 500;
export const DIALOG_TOP = 500;
export const INVENTORY_TOP = 622;

export const ITEM_CATALOGUE = {
  stormLantern: { id: "stormLantern", name: "Storm Lantern", shortName: "Lantern" },
  brassCompass: { id: "brassCompass", name: "Brass Compass", shortName: "Compass" },
  storeKey: { id: "storeKey", name: "Store Key", shortName: "Key" },
  oilCan: { id: "oilCan", name: "Oil Can", shortName: "Oil Can" },
  cottonWick: { id: "cottonWick", name: "Cotton Wick", shortName: "Wick" },
  soakedWick: { id: "soakedWick", name: "Oil-Soaked Wick", shortName: "Soaked" },
  ropeCoil: { id: "ropeCoil", name: "Rope Coil", shortName: "Rope" },
  mirrorCrank: { id: "mirrorCrank", name: "Mirror Crank", shortName: "Crank" },
  signalFlag: { id: "signalFlag", name: "Signal Flag", shortName: "Flag" },
  keeperRibbon: { id: "keeperRibbon", name: "Keeper's Ribbon", shortName: "Ribbon" },
  sailingChit: { id: "sailingChit", name: "Sailing Chit", shortName: "Chit" },
};

export function createFreshGameState() {
  return {
    started: false,
    won: false,
    endingId: null,
    sceneId: "dock",
    player: { x: 300, y: 468, targetX: 300, targetY: 468, facing: 1, walking: false, walkPhase: 0 },
    pendingHotspotId: null,
    inventory: [],
    selectedItemId: null,
    dialog: null,
    narration: "The storm passed in the night and first light is coming. The dawn ferry cannot sail until the great lamp burns and the signal flag flies. I have work to do.",
    hoverHotspotId: null,
    mouse: { x: 576, y: 300, inside: false },
    muted: false,
    flags: {
      // Captain Brine's memory: he names these deeds back to the keeper.
      metCaptain: false,
      heardCompassStory: false,
      promisedCompass: false,
      readTideChart: false,
      returnedCompass: false,
      captainGaveKey: false,
      captainGaveFerryPass: false,
      storeSearched: false,
      ferryDeckVisited: false,
      lampLit: false,
      captainThankedKeeper: false,
      signalFlagRaised: false,
      // Mira the Ferrygirl's memory: she names these deeds back too.
      metMira: false,
      readCurrentChart: false,
      miraPromisedStay: false,
      miraGaveFlag: false,
      // Puzzle progress flags.
      storeUnlocked: false,
      wickSoaked: false,
      ropeTiedToWinch: false,
      crankCrateLifted: false,
      lampFilledWithOil: false,
      lampFittedWithWick: false,
      mirrorWoundWithCrank: false,
      triedGangplankEarly: false,
      readChecklist: false,
      readLogbook: false,
    },
  };
}

export function playerHasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItemToPlayer(state, itemId) {
  if (!playerHasItem(state, itemId)) state.inventory.push(itemId);
}

export function takeItemFromPlayer(state, itemId) {
  state.inventory = state.inventory.filter((held) => held !== itemId);
  if (state.selectedItemId === itemId) state.selectedItemId = null;
}

// Swap one held item for another in place (dry wick -> oil-soaked wick),
// keeping the inventory order stable so the strip never jumps around.
export function replaceItemForPlayer(state, oldItemId, newItemId) {
  const index = state.inventory.indexOf(oldItemId);
  if (index >= 0) state.inventory[index] = newItemId;
  else giveItemToPlayer(state, newItemId);
  if (state.selectedItemId === oldItemId) state.selectedItemId = null;
}
