// dialogue.js - one job: the spoken words of Gulldock at first light.
// Two harbour people remember what the keeper does, and name it back:
// Captain Brine remembers the tide chart, his compass, the store, his
// deck, the lit lamp and the raised flag; Mira the Ferrygirl remembers
// the current chart, the lifted winch crate, the lit lamp, her raised
// flag and the keeper's promise. The charts, checklist and logbook speak
// too: every written voice teaches the same dawn puzzle chain.

import { playerHasItem, giveItemToPlayer, takeItemFromPlayer } from "./state.js";
import { playPickupSound, playFerryHornSound } from "./audio.js";
import { chooseEnding, keeperEndingUnlocked, ENDING_DEPARTURE, ENDING_KEEPER } from "./ending.js";

export function openDialogue(state, speaker, text, choices) {
  state.dialog = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialog = null;
}

// The deeds Captain Brine can name, in the order a keeper earns them.
export function captainRememberedDeeds(state) {
  const f = state.flags;
  const deeds = [];
  if (f.readTideChart) deeds.push("read the tide chart");
  if (f.returnedCompass) deeds.push("brought my compass back");
  if (f.storeSearched) deeds.push("searched the store by lantern light");
  if (f.ferryDeckVisited) deeds.push("came aboard my deck");
  if (f.lampLit) deeds.push("lit the great lamp");
  if (f.signalFlagRaised) deeds.push("raised the dawn signal flag");
  return deeds;
}

// The deeds Mira can name from her breakwater: charts read, work done,
// promises kept. She trusts hands she has watched work.
export function miraRememberedDeeds(state) {
  const f = state.flags;
  const deeds = [];
  if (f.readCurrentChart) deeds.push("read the current chart");
  if (f.crankCrateLifted) deeds.push("lifted the winch crate");
  if (f.miraPromisedStay) deeds.push("promised to keep this light");
  if (f.lampLit) deeds.push("lit the great lamp");
  if (f.signalFlagRaised) deeds.push("raised my signal flag");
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
  if (f.lampLit && f.signalFlagRaised) return "The harbour is ready, keeper. Sail with me, or stay and keep this light. The choice is yours.";
  if (f.lampLit) return "The lamp burns, but harbour law is harbour law: no dawn sailing without the signal flag flying on the breakwater. Mira keeps the flag. Tell her the lamp is lit.";
  if (!f.returnedCompass) return "Find my brass compass by the crates, and the store key and my deck are yours.";
  if (!has("oilCan") && !f.lampFilledWithOil) return "The oil can stands in the store. Take your lantern in; the shutters keep it dark without one.";
  if (!has("cottonWick") && !has("soakedWick") && !f.lampFittedWithWick) return "The wick box sits on the store shelf. Mind you soak that wick in oil before it goes near the lamp.";
  if (!has("ropeCoil") && !f.ropeTiedToWinch) return "Take the rope coil from the store floor. My deck winch needs a rope tied on before it can lift anything.";
  if (has("cottonWick") && has("oilCan") && !f.wickSoaked) return "Soak that dry wick: select the oil can, then click the wick. A dry wick only smokes and gutters.";
  if (!f.ropeTiedToWinch) return "Tie your rope to the winch here on deck, then turn the winch. The crank crate is lashed down under it.";
  if (!f.crankCrateLifted) return "The rope is on. Turn the winch and the crate will rise with the mirror crank on it.";
  if (!has("mirrorCrank") && !f.mirrorWoundWithCrank) return "There is the mirror crank, on the lifted crate. Take it up to the lamp room.";
  if (!f.lampFilledWithOil) return "Pour the oil into the great lamp first. The checklist on the lamp room wall keeps the order.";
  if (!f.lampFittedWithWick) return "Fit the oil-soaked wick into the lamp. It should slide in clean and ready.";
  if (!f.mirrorWoundWithCrank) return "Wind the mirror with its crank, keeper. Then the lamp is ready to light.";
  if (!f.signalFlagRaised) return "Light the lamp, then see Mira on the breakwater about the dawn flag. She trusts hands that read charts and work winches.";
  return "Oil, soaked wick and wound mirror: light the great lamp, Luma.";
}

function captainThanksKeeperForCompass(state) {
  openDialogue(
    state,
    "Captain Brine",
    "My compass! You found it, Luma. I owe you one, keeper. Here: the store key. Search the store, and my ferry deck is open to you. The tide chart tells where the mirror crank lies, and Mira on the breakwater keeps the dawn flag.",
    [
      {
        text: "Thank you, Captain.",
        run: (s) => {
          s.narration = "Captain Brine trusts me now. The store key is mine, and he will wait on his ferry deck. The store, the winch and Mira's dawn flag are my road to first light.";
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
    "The storm is gone, keeper, and first light is coming. My ferry sails at dawn, but the channel rocks hide in the haze. Without your beam and Mira's flag, we stay tied up. Can you bring the harbour ready, Luma?",
    [
      {
        text: "I will. What does it need?",
        run: (s) => {
          s.flags.heardCompassStory = true;
          openDialogue(
            s,
            "Captain Brine",
            "The great lamp lit: oil, a wick soaked in that oil, and the mirror wound tight. And the dawn signal flag flying on the breakwater, so every boat knows the channel is open. My trouble: I lost my brass compass here, and I cannot hand you the store key until I know where I stand.",
            [
              {
                text: "I will look for your compass.",
                run: (s2) => {
                  s2.flags.promisedCompass = true;
                  s2.narration = "Captain Brine lost his brass compass somewhere on the dock. Find it, and he will trust me with the store key. The tide chart by the lantern post and Mira's current chart on the breakwater may help too.";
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

// The dawn choice. The lamp and the flag make the harbour ready; the
// keeper then sails with the ferry or stays to keep the light. Staying
// needs Mira's promise first, so the choice is never an empty button.
function captainDawnChoiceDialogue(state) {
  const f = state.flags;
  if (!f.signalFlagRaised) {
    openDialogue(
      state,
      "Captain Brine",
      "That beam! You lit it, Luma. You " +
        joinDeeds(captainRememberedDeeds(state)) +
        ". But look to the breakwater: the signal mast stands bare. Harbour law, keeper: no dawn sailing without the flag flying. Mira keeps the flag, and she trusts hands that read charts and work winches.",
      [
        {
          text: "I will raise the flag.",
          run: (s) => {
            s.narration = "The lamp burns, but the ferry needs the dawn flag too. Mira on the breakwater keeps it: read her current chart, lift the winch crate, and she will trust me with the flag.";
            closeDialogue(s);
          },
        },
        { text: "One moment, Captain.", run: (s) => closeDialogue(s) },
      ]
    );
    return;
  }
  if (!f.captainThankedKeeper) {
    f.captainThankedKeeper = true;
    playFerryHornSound();
  }
  openDialogue(
    state,
    "Captain Brine",
    "Beam turning, flag flying, chit stamped. You " +
      joinDeeds(captainRememberedDeeds(state)) +
      ", and now the harbour is ready for first light. Sail with me, keeper, and see the sunrise from the water? Or stay, and keep this light for every dawn after?",
    [
      {
        text: "Board the ferry at first light",
        run: (s) => {
          closeDialogue(s);
          chooseEnding(s, ENDING_DEPARTURE);
        },
      },
      {
        text: "Stay and keep the light",
        run: (s) => {
          if (keeperEndingUnlocked(s)) {
            closeDialogue(s);
            chooseEnding(s, ENDING_KEEPER);
            return;
          }
          openDialogue(
            s,
            "Captain Brine",
            "Stay? A keeper who means to stay tells Mira first. She ties the ribbon, writes the name in the harbour book, and then the light has a keeper proper. Go tell her on the breakwater, then come back to me.",
            [
              {
                text: "I will tell Mira.",
                run: (s2) => {
                  s2.narration = "To stay as keeper, I must promise Mira on the breakwater first. She holds the ribbon and the harbour book.";
                  closeDialogue(s2);
                },
              },
              { text: "Board the ferry instead", run: (s2) => { closeDialogue(s2); chooseEnding(s2, ENDING_DEPARTURE); } },
            ]
          );
        },
      },
      { text: "Not yet, Captain.", run: (s) => closeDialogue(s) },
    ]
  );
}

// Captain Brine on his ferry deck, once the compass has earned his trust.
// His first line names what the keeper has already done, so the memory is
// visible in the scene, not hidden in a menu.
function startFerryCaptainDialogue(state) {
  const f = state.flags;
  if (f.lampLit) {
    captainDawnChoiceDialogue(state);
    return;
  }
  const deeds = captainRememberedDeeds(state);
  const memoryLine =
    deeds.length >= 2
      ? "You " + joinDeeds(deeds) + " — careful work, keeper. I remember every bit of it."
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
          "The mirror crank crate is lashed under the winch drum. Tie a rope to the drum, turn the winch, and the crate rises. The tide chart on the dock draws the whole rig. Mira watches that winch too: work it, and she will trust you with her flag.",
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
    const chartLine =
      flags.readTideChart && flags.readCurrentChart
        ? "You read the tide chart and Mira's current chart before you touched a thing — I remember a careful keeper when I see one. Any sign of my compass?"
        : flags.readTideChart
          ? "Saw you reading the tide chart, Luma. Careful keeper. I remember hands that read before they work. Any sign of my compass?"
          : flags.promisedCompass
            ? "Any sign of my compass, Luma? First light will not wait."
            : "Keeper! The lamp is dark, first light is coming, and I have lost my brass compass somewhere on this dock.";
    openDialogue(state, "Captain Brine", chartLine, [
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
    ]);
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
      ? "Keeper! Saw you at the tide chart. Thank the tide you are here: the storm took the great lamp in the night, and my ferry must sail at first light."
      : "Keeper! Thank the tide you are here. The storm took the great lamp in the night, and my ferry must sail at first light.",
    [
      {
        text: "What happened to the light?",
        run: (s) => captainAsksAboutTheLight(s),
      },
      {
        text: "I will look around the dock.",
        run: (s) => {
          s.narration = "Captain Brine needs the lamp lit and the dawn flag flying, and he has lost his brass compass on the dock. The crates, the tide chart and the breakwater path look like good places to start.";
          closeDialogue(s);
        },
      },
    ]
  );
}

// Mira the Ferrygirl, keeper of the signal flag and the harbour book.
// She hands the flag only to hands she has watched work: the current
// chart read, and the ferry winch crate lifted. Her branching talk
// changes what the keeper carries and which ending opens.
function miraFlagAnswer(state) {
  const f = state.flags;
  if (f.signalFlagRaised) {
    openDialogue(
      state,
      "Mira the Ferrygirl",
      "The flag flies, keeper, and the chit is stamped. Captain Brine can take his ferry out whenever you give him the word. Sail, or stay: the harbour is ready either way.",
      [{ text: "Thank you, Mira.", run: (s) => closeDialogue(s) }]
    );
    return;
  }
  if (playerHasItem(state, "signalFlag")) {
    openDialogue(
      state,
      "Mira the Ferrygirl",
      "You carry the flag already, keeper. Clip it to the halyard on the mast beside us, haul it high, and I will stamp the sailing chit myself.",
      [{ text: "To the mast, then.", run: (s) => closeDialogue(s) }]
    );
    return;
  }
  if (!f.readCurrentChart) {
    openDialogue(
      state,
      "Mira the Ferrygirl",
      "The flag? Not yet, keeper. Read the old current chart beside me first. It tells why the flag flies and which water the beam must guard. I trust hands that read before they haul.",
      [{ text: "I will read the chart.", run: (s) => closeDialogue(s) }]
    );
    return;
  }
  if (!f.crankCrateLifted) {
    openDialogue(
      state,
      "Mira the Ferrygirl",
      "You read the current chart, and I remember that. But the flag is harbour trust, keeper. Work Captain Brine's ferry winch first: rope on the drum, turn, lift the crank crate. Show me winch hands, and the flag is yours.",
      [{ text: "To the winch, then.", run: (s) => closeDialogue(s) }]
    );
    return;
  }
  f.miraGaveFlag = true;
  giveItemToPlayer(state, "signalFlag");
  playPickupSound();
  openDialogue(
    state,
    "Mira the Ferrygirl",
    "Chart read, winch worked. I remember careful hands when I see them, keeper. Here: the dawn signal flag. Clip it to the mast halyard and haul it high. I will watch, and stamp the sailing chit when it flies.",
    [
      {
        text: "I will raise it now.",
        run: (s) => {
          s.narration = "Mira trusted me with the dawn signal flag. The signal mast stands right here on the breakwater: use the flag on the mast to haul it high.";
          closeDialogue(s);
        },
      },
    ]
  );
}

function miraPromiseAnswer(state) {
  const f = state.flags;
  const firstPromise = !f.miraPromisedStay;
  f.miraPromisedStay = true;
  if (firstPromise) {
    giveItemToPlayer(state, "keeperRibbon");
    playPickupSound();
  }
  openDialogue(
    state,
    "Mira the Ferrygirl",
    firstPromise
      ? "Then take my ribbon, keeper, and I will write your name in the harbour book. When the flag flies I tie the ribbon under it, so every boat knows this light has a keeper. Captain Brine will honour it: tell him you stay, and you stay."
      : "I remember, keeper. Your name is in the harbour book and the ribbon is yours. When the harbour is ready, tell Captain Brine you stay, and the light is yours to keep.",
    [
      {
        text: "Ask for the signal flag",
        run: (s) => miraFlagAnswer(s),
      },
      { text: "Thank you, Mira.", run: (s) => closeDialogue(s) },
    ]
  );
}

function miraSailingAnswer(state) {
  openDialogue(
    state,
    "Mira the Ferrygirl",
    "The dawn sailing needs two things: the great lamp burning, so the beam marks the channel, and my signal flag flying on this mast, so every boat knows the channel is open. When the flag flies I stamp the sailing chit. Then Captain Brine asks the keeper: sail at first light, or stay and keep the light. Staying needs a promise to me first.",
    [{ text: "I understand, Mira.", run: (s) => closeDialogue(s) }]
  );
}

export function startMiraDialogue(state) {
  const f = state.flags;
  f.metMira = true;
  const deeds = miraRememberedDeeds(state);
  const memoryLine =
    deeds.length >= 2
      ? "Keeper. You " + joinDeeds(deeds) + " — I remember careful hands when I see them."
      : deeds.length === 1
        ? "Keeper. You " + deeds[0] + " — I remember that."
        : "Morning, keeper. First light is coming, and my mast stands bare. The ferry sails at dawn, if the harbour is made ready.";
  const dawnLine = f.lampLit
    ? " That beam over the channel: you lit it. The harbour is nearly ready."
    : " The lamp must burn and the flag must fly before Captain Brine can sail.";
  openDialogue(state, "Mira the Ferrygirl", memoryLine + dawnLine, [
    {
      text: "Ask for the signal flag",
      run: (s) => miraFlagAnswer(s),
    },
    {
      text: "I will keep this light",
      run: (s) => miraPromiseAnswer(s),
    },
    {
      text: "How does dawn sailing work?",
      run: (s) => miraSailingAnswer(s),
    },
    { text: "Leave", run: (s) => closeDialogue(s) },
  ]);
}

// The tide chart board on the dock: the harbour's written memory. It
// teaches where the crank lies, why the winch needs a rope, why the wick
// is soaked, and that Mira keeps the dawn flag.
export function startTideChartDialogue(state) {
  const firstRead = !state.flags.readTideChart;
  state.flags.readTideChart = true;
  openDialogue(
    state,
    "Tide Chart",
    "First light sailing. Low tide 9:40. Spare mirror crank: lashed in the crate under the ferry winch. Winch drum takes a rope first, then turn to lift. Lamp note: soak the wick in oil before fitting, or it smokes. Dawn flag: Mira, breakwater. Store: oil, wicks and rope, dark without a lantern.",
    [
      {
        text: firstRead ? "So the crank hides under the winch." : "Close the chart",
        run: (s) => {
          s.narration = "The tide chart tells the whole rig: rope on the winch, turn to lift the crank crate, soak the wick in oil, and see Mira on the breakwater about the dawn flag.";
          closeDialogue(s);
        },
      },
    ]
  );
}

// The old current chart on the breakwater: Mira's written rule for the
// dawn channel. Reading it earns her trust and teaches the flag's place.
export function startCurrentChartDialogue(state) {
  const firstRead = !state.flags.readCurrentChart;
  state.flags.readCurrentChart = true;
  openDialogue(
    state,
    "Old Current Chart",
    "Dawn channel, in the harbourmaster's hand: keep the lamp beam on your left and the signal flag high on the breakwater, or the ferry stays tied. Flag keeper: Mira. She trusts hands that read charts and work winches. A keeper who means to stay tells Mira, and takes the ribbon.",
    [
      {
        text: firstRead ? "Beam left, flag high. I understand." : "Close the chart",
        run: (s) => {
          s.narration = "The current chart says the dawn sailing needs the beam and the flag together. Mira trusts hands that read charts and work winches: the winch crate on the ferry deck is my proof.";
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
    "Storm night, last entry: 'Lamp out again. Oil in the store, wicks beside it, rope on the floor. Soak the wick or watch it gutter. Brine keeps the spare crank under his winch; tie rope, turn, lift. Mira keeps the dawn flag; read her chart, work the winch, raise it high. Then fill, fit, wind, light. Bring them home. — M.'",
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
      ". Then light it. And for the dawn sailing: " +
      line(f.signalFlagRaised, "raise Mira's signal flag on the breakwater") +
      ".",
    [{ text: "Close the checklist", run: (s) => closeDialogue(s) }]
  );
}

export function startWheelDialogue(state) {
  openDialogue(
    state,
    "Ship's Wheel",
    state.flags.lampLit && state.flags.signalFlagRaised
      ? "The wheel turns easy now. Out past the bow, the beam sweeps the dawn channel and Mira's flag flies on the breakwater. The harbour is ready."
      : state.flags.lampLit
        ? "The wheel is chained fast still. The beam burns, but Captain Brine will not sail until Mira's signal flag flies on the breakwater."
        : "The wheel is chained fast. Captain Brine will not sail until the lighthouse burns and the dawn flag flies. The winch beside the mast holds the crank crate: rope first, then turn.",
    [{ text: "Step back", run: (s) => closeDialogue(s) }]
  );
}
