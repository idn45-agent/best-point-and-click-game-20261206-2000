// dialogue.js - one job: the spoken words of Gulldock.
// Captain Brine remembers five things the keeper does, and names them back:
// the tide chart read, the compass returned, the store searched by lantern
// light, the ferry deck visited, and the great lamp lit. The tide chart and
// the keeper's logbook speak too: both teach the puzzle chain in story words.

import { playerHasItem, giveItemToPlayer, takeItemFromPlayer } from "./state.js";
import { playPickupSound, playFerryHornSound, playWinJingle } from "./audio.js";

export function openDialogue(state, speaker, text, choices) {
  state.dialog = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialog = null;
}

// The deeds Captain Brine can name, in the order a keeper earns them.
// Each entry is a short phrase he can drop into a sentence about her.
export function captainRememberedDeeds(state) {
  const f = state.flags;
  const deeds = [];
  if (f.readTideChart) deeds.push("read the tide chart");
  if (f.returnedCompass) deeds.push("brought my compass back");
  if (f.storeSearched) deeds.push("searched the store by lantern light");
  if (f.ferryDeckVisited) deeds.push("came aboard my deck");
  if (f.lampLit) deeds.push("lit the great lamp");
  return deeds;
}

function joinDeeds(deeds) {
  if (deeds.length <= 1) return deeds.join("");
  return deeds.slice(0, -1).join(", ") + " and " + deeds[deeds.length - 1];
}

// What the Captain tells the keeper to do next, from live puzzle progress.
function captainNextHint(state) {
  const f = state.flags;
  const has = (id) => playerHasItem(state, id);
  if (f.lampLit) return "Just come aboard, keeper. The ferry is home.";
  if (!f.returnedCompass) return "Find my brass compass by the crates, and the store key and my deck are yours.";
  if (!has("oilCan") && !f.lampFilledWithOil) return "The oil can stands in the store. Take your lantern in; it is pitch dark without it.";
  if (!has("cottonWick") && !has("soakedWick") && !f.lampFittedWithWick) return "The wick box sits on the store shelf. Mind you soak that wick in oil before it goes near the lamp.";
  if (!has("ropeCoil") && !f.ropeTiedToWinch) return "Take the rope coil from the store floor. My deck winch needs a rope tied on before it can lift anything.";
  if (has("cottonWick") && has("oilCan") && !f.wickSoaked) return "Soak that dry wick: select the oil can, then click the wick. A dry wick only smokes and gutters.";
  if (!f.ropeTiedToWinch) return "Tie your rope to the winch here on deck, then turn the winch. The crank crate is lashed down under it.";
  if (!f.crankCrateLifted) return "The rope is on. Turn the winch and the crate will rise with the mirror crank on it.";
  if (!has("mirrorCrank") && !f.mirrorWoundWithCrank) return "There is the mirror crank, on the lifted crate. Take it up to the lamp room.";
  if (!f.lampFilledWithOil) return "Pour the oil into the great lamp first. The checklist on the lamp room wall keeps the order.";
  if (!f.lampFittedWithWick) return "Fit the oil-soaked wick into the lamp. It should slide in clean and ready.";
  if (!f.mirrorWoundWithCrank) return "Wind the mirror with its crank, keeper. Then the lamp is ready to light.";
  return "Oil, soaked wick and wound mirror: light the great lamp, Luma.";
}

function captainThanksKeeperForCompass(state) {
  openDialogue(
    state,
    "Captain Brine",
    "My compass! You found it, Luma. I owe you one, keeper. Here: the store key. Search the store, and my ferry deck is open to you. Read the tide chart if you have not: it tells where the mirror crank lies.",
    [
      {
        text: "Thank you, Captain.",
        run: (s) => {
          s.narration = "Captain Brine trusts me now. The store key is mine, and he will wait on his ferry deck. The tide chart, the store and the deck winch are my road to the lamp.";
          closeDialogue(s);
        },
      },
    ]
  );
}

function captainAsksAboutTheLight(state) {
  openDialogue(
    state,
    "Captain Brine",
    "The ferry comes in tonight, storm or no storm. Without your light we will never find the dock. Can you relight the great lamp, Luma?",
    [
      {
        text: "I will light it. What does it need?",
        run: (s) => {
          s.flags.heardCompassStory = true;
          openDialogue(
            s,
            "Captain Brine",
            "Oil, a wick soaked in that oil, and the mirror wound tight. The checklist in the lamp room says it all, and the tide chart on this dock tells the rest. My trouble: I lost my brass compass here, and I cannot hand you the store key until I know where I stand.",
            [
              {
                text: "I will look for your compass.",
                run: (s2) => {
                  s2.flags.promisedCompass = true;
                  s2.narration = "Captain Brine lost his brass compass somewhere on the dock. Find it, and he will trust me with the store key. The tide chart by the lantern post may help too.";
                  closeDialogue(s2);
                },
              },
              { text: "Leave", run: (s2) => closeDialogue(s2) },
            ]
          );
        },
      },
      { text: "Leave", run: (s) => closeDialogue(s) },
    ]
  );
}

function captainWinDialogue(state) {
  const f = state.flags;
  if (!f.captainThankedKeeper) {
    f.captainThankedKeeper = true;
    playFerryHornSound();
    openDialogue(
      state,
      "Captain Brine",
      "That beam! You lit it, Luma. You " +
        joinDeeds(captainRememberedDeeds(state)) +
        ", and now you have brought my ferry home. Come aboard, keeper. The storm can keep the sea tonight.",
      [
        {
          text: "Board the ferry",
          run: (s) => {
            closeDialogue(s);
            s.won = true;
            playWinJingle();
          },
        },
        {
          text: "One moment, Captain.",
          run: (s) => {
            s.narration = "The lamp is lit and Captain Brine is waiting on his deck. Talk to him again when I am ready to board.";
            closeDialogue(s);
          },
        },
      ]
    );
    return;
  }
  openDialogue(
    state,
    "Captain Brine",
    "The light still turns, keeper, just as you left it. Ready to come aboard?",
    [
      {
        text: "Board the ferry",
        run: (s) => {
          closeDialogue(s);
          s.won = true;
          playWinJingle();
        },
      },
      { text: "Not yet", run: (s) => closeDialogue(s) },
    ]
  );
}

// Captain Brine on his ferry deck, once the compass has earned his trust.
// His first line names what the keeper has already done, so the memory is
// visible in the scene, not hidden in a menu.
function startFerryCaptainDialogue(state) {
  const f = state.flags;
  if (f.lampLit) {
    captainWinDialogue(state);
    return;
  }
  const deeds = captainRememberedDeeds(state);
  const memoryLine =
    deeds.length >= 2
      ? "You " + joinDeeds(deeds) + " — careful work, keeper."
      : "You brought my compass back, keeper. My deck is yours to search.";
  openDialogue(state, "Captain Brine", memoryLine + " " + captainNextHint(state), [
    {
      text: "What should I do next?",
      run: (s) => {
        openDialogue(s, "Captain Brine", captainNextHint(s), [
          { text: "Thank you, Captain.", run: (s2) => closeDialogue(s2) },
        ]);
      },
    },
    {
      text: "How is the winch rigged?",
      run: (s) => {
        openDialogue(
          s,
          "Captain Brine",
          "The mirror crank crate is lashed under the winch drum. Tie a rope to the drum, turn the winch, and the crate rises. The tide chart on the dock draws the whole rig.",
          [{ text: "I see. Thank you.", run: (s2) => closeDialogue(s2) }]
        );
      },
    },
    { text: "Leave", run: (s) => closeDialogue(s) },
  ]);
}

export function startCaptainDialogue(state) {
  const flags = state.flags;

  // Once trusted, the Captain waits on his ferry deck, not the dock.
  if (state.sceneId === "ferry" || flags.returnedCompass) {
    startFerryCaptainDialogue(state);
    return;
  }

  if (playerHasItem(state, "brassCompass")) {
    openDialogue(
      state,
      "Captain Brine",
      flags.readTideChart
        ? "Saw you reading the tide chart, Luma. Careful keeper. Any sign of my compass? The ferry will not wait for the storm to pass."
        : flags.promisedCompass
          ? "Any sign of my compass, Luma? The ferry will not wait for the storm to pass."
          : "Keeper! The lamp is dark and the ferry is coming. And I have lost my brass compass somewhere on this dock.",
      [
        {
          text: "Give Captain his brass compass",
          run: (s) => {
            takeItemFromPlayer(s, "brassCompass");
            s.flags.returnedCompass = true;
            s.flags.captainGaveKey = true;
            s.flags.captainGaveFerryPass = true;
            giveItemToPlayer(s, "storeKey");
            playPickupSound();
            captainThanksKeeperForCompass(s);
          },
        },
        {
          text: "What happened to the light?",
          run: (s) => captainAsksAboutTheLight(s),
        },
        { text: "Leave", run: (s) => closeDialogue(s) },
      ]
    );
    return;
  }

  if (flags.metCaptain && flags.promisedCompass) {
    openDialogue(
      state,
      "Captain Brine",
      flags.readTideChart
        ? "You read the tide chart and still came back to look. Good. My compass slipped from my coat by the crates, I think. Find it, and the store key is yours."
        : "You said you would look for my compass, Luma. It slipped from my coat by the crates, I think. Find it, and the store key is yours.",
      [
        { text: "I am looking, Captain.", run: (s) => closeDialogue(s) },
        { text: "Leave", run: (s) => closeDialogue(s) },
      ]
    );
    return;
  }

  flags.metCaptain = true;
  openDialogue(
    state,
    "Captain Brine",
    flags.readTideChart
      ? "Keeper! Saw you at the tide chart. Thank the tide you are here: the great lamp went dark an hour ago, and my ferry is coming in through this storm tonight."
      : "Keeper! Thank the tide you are here. The great lamp went dark an hour ago, and my ferry is coming in through this storm tonight.",
    [
      {
        text: "What happened to the light?",
        run: (s) => captainAsksAboutTheLight(s),
      },
      {
        text: "I will look around the dock.",
        run: (s) => {
          s.narration = "Captain Brine needs the lamp lit, and he has lost his brass compass on the dock. The crates and the tide chart look like good places to start.";
          closeDialogue(s);
        },
      },
    ]
  );
}

// The tide chart board on the dock: the harbour's written memory. It teaches
// where the crank lies, why the winch needs a rope, and why the wick is soaked.
export function startTideChartDialogue(state) {
  const firstRead = !state.flags.readTideChart;
  state.flags.readTideChart = true;
  openDialogue(
    state,
    "Tide Chart",
    "Low tide 9:40. Spare mirror crank: lashed in the crate under the ferry winch. Winch drum takes a rope first, then turn to lift. Lamp note: soak the wick in oil before fitting, or it smokes. Store: oil, wicks and rope, dark without a lantern.",
    [
      {
        text: firstRead ? "So the crank hides under the winch." : "Close the chart",
        run: (s) => {
          s.narration = "The tide chart tells the whole rig: rope on the winch, turn to lift the crank crate, and soak the wick in oil before the lamp will take it.";
          closeDialogue(s);
        },
      },
    ]
  );
}

// The keeper's logbook in the lamp room: the last keeper's hand, still helping.
export function startLogbookDialogue(state) {
  state.flags.readLogbook = true;
  openDialogue(
    state,
    "Keeper's Logbook",
    "Storm night, last entry: 'Lamp out again. Oil in the store, wicks beside it, rope on the floor. Soak the wick or watch it gutter. Brine keeps the spare crank under his winch; tie rope, turn, lift. Then fill, fit, wind, light. Bring them home. — M.'",
    [{ text: "Close the logbook", run: (s) => closeDialogue(s) }]
  );
}

export function startChecklistDialogue(state) {
  state.flags.readChecklist = true;
  const f = state.flags;
  const line = (done, label) => (done ? "[done] " : "[    ] ") + label;
  openDialogue(
    state,
    "Keeper's Checklist",
    "To light the great lamp: " +
      line(f.lampFilledWithOil, "fill the tank with oil") +
      "; " +
      line(f.lampFittedWithWick, "fit an oil-soaked wick (soak it first)") +
      "; " +
      line(f.mirrorWoundWithCrank, "wind the mirror with its crank") +
      ". Then light it.",
    [{ text: "Close the checklist", run: (s) => closeDialogue(s) }]
  );
}

export function startWheelDialogue(state) {
  openDialogue(
    state,
    "Ship's Wheel",
    state.flags.lampLit
      ? "The wheel turns easy now. Out past the bow, the lighthouse beam sweeps the storm, just as Luma left it."
      : "The wheel is chained fast. Captain Brine will not sail until the lighthouse burns again. The winch beside the mast holds the crank crate: rope first, then turn.",
    [{ text: "Step back", run: (s) => closeDialogue(s) }]
  );
}
