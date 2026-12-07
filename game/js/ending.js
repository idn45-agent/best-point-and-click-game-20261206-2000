// ending.js - one job: the two dawn endings and the choice between them.
// Once the great lamp burns and the signal flag flies, Captain Brine lets
// Luma choose: board the ferry at first light, or stay and keep the light.
// Staying is earned, not free: Mira must hold the keeper's promise (and
// her ribbon) first, so the harbour book has a keeper's name to write.

import { captainRememberedDeeds, miraRememberedDeeds } from "./dialogue.js";
import { playWinJingle, playFerryHornSound, playHarbourBellSound } from "./audio.js";

export const ENDING_DEPARTURE = "departure";
export const ENDING_KEEPER = "keeper";

export function endingTitleFor(endingId) {
  return endingId === ENDING_KEEPER ? "KEEPER OF THE DAWN" : "FIRST LIGHT DEPARTURE";
}

// The keeper may always sail once the harbour is ready. Staying needs
// Mira's promise: she writes the keeper's name in the harbour book and
// ties the ribbon to the mast, so a keeper who means to stay tells her.
export function keeperEndingUnlocked(state) {
  return state.flags.miraPromisedStay;
}

export function chooseEnding(state, endingId) {
  state.endingId = endingId;
  state.won = true;
  playFerryHornSound();
  setTimeout(() => playHarbourBellSound(), 500);
  setTimeout(() => playWinJingle(), 900);
}

// The deed summary the win screen names back: what the Captain and Mira
// each remember, in their own harbour words.
export function endingDeedSummary(state) {
  const captain = captainRememberedDeeds(state);
  const mira = miraRememberedDeeds(state);
  const lines = [];
  if (captain.length > 0) lines.push("Captain Brine remembers: you " + joinPhrases(captain) + ".");
  if (mira.length > 0) lines.push("Mira remembers: you " + joinPhrases(mira) + ".");
  return lines;
}

function joinPhrases(phrases) {
  if (phrases.length <= 1) return phrases.join("");
  return phrases.slice(0, -1).join(", ") + " and " + phrases[phrases.length - 1];
}

export function endingStoryLines(state) {
  if (state.endingId === ENDING_KEEPER) {
    return [
      "The ferry sails into the sunrise, and Luma stays to keep the light.",
      "Mira ties the keeper's ribbon to the mast. The harbour book has a new name.",
    ];
  }
  return [
    "The beam turns over the channel and the dawn flag flies high.",
    "Captain Brine takes the ferry out into the sunrise, compass home, chit stamped.",
  ];
}
