// state.js - one job: hold the whole game state and the item catalogue.
// Every other module reads or changes this state; nothing here draws.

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
  mirrorCrank: { id: "mirrorCrank", name: "Mirror Crank", shortName: "Crank" },
};

export function createFreshGameState() {
  return {
    started: false,
    won: false,
    sceneId: "dock",
    player: { x: 300, y: 468, targetX: 300, targetY: 468, facing: 1, walking: false, walkPhase: 0 },
    pendingHotspotId: null,
    inventory: [],
    selectedItemId: null,
    dialog: null,
    narration: "The great lamp is dark and the night ferry is coming through the storm. I have to light it again.",
    hoverHotspotId: null,
    mouse: { x: 576, y: 300, inside: false },
    muted: false,
    flags: {
      metCaptain: false,
      heardCompassStory: false,
      promisedCompass: false,
      returnedCompass: false,
      captainGaveKey: false,
      captainGaveFerryPass: false,
      storeUnlocked: false,
      lampFilledWithOil: false,
      lampFittedWithWick: false,
      mirrorWoundWithCrank: false,
      lampLit: false,
      captainThankedKeeper: false,
      triedGangplankEarly: false,
      readChecklist: false,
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
