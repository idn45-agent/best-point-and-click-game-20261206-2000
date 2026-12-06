// dialogue.js - one job: Captain Brine's branching dialogue.
// He remembers what the keeper did: the compass, the key, the lit lamp.

import { playerHasItem, giveItemToPlayer, takeItemFromPlayer } from "./state.js";
import { playPickupSound, playFerryHornSound, playWinJingle } from "./audio.js";

export function openDialogue(state, speaker, text, choices) {
  state.dialog = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialog = null;
}

function captainThanksKeeperForCompass(state) {
  openDialogue(
    state,
    "Captain Brine",
    "My compass! You found it, Luma. I owe you one, keeper. Here: the store key. Search the store, and my ferry deck is open to you. The mirror crank is out there.",
    [
      {
        text: "Thank you, Captain.",
        run: (s) => {
          s.narration = "Captain Brine trusts me now. The store key is mine, and the ferry deck is open.";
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
            "Oil, a fresh wick, and the mirror wound tight. The checklist in the lamp room says it all. My trouble: I lost my brass compass on this dock, and I cannot hand you the store key until I know where I stand.",
            [
              {
                text: "I will look for your compass.",
                run: (s2) => {
                  s2.flags.promisedCompass = true;
                  s2.narration = "Captain Brine lost his brass compass somewhere on the dock. Find it, and he will trust me with the store key.";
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

export function startCaptainDialogue(state) {
  const flags = state.flags;

  if (flags.lampLit && !flags.captainThankedKeeper) {
    flags.captainThankedKeeper = true;
    playFerryHornSound();
    openDialogue(
      state,
      "Captain Brine",
      "That beam! You lit it, Luma. You found my compass when I needed it most, and now you have brought my ferry home. Come aboard, keeper. The storm can keep the sea tonight.",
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
            s.narration = "The lamp is lit and Captain Brine is waiting. Talk to him again when I am ready to board.";
            closeDialogue(s);
          },
        },
      ]
    );
    return;
  }

  if (flags.lampLit && flags.captainThankedKeeper) {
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
    return;
  }

  if (playerHasItem(state, "brassCompass")) {
    openDialogue(
      state,
      "Captain Brine",
      flags.promisedCompass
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

  if (flags.returnedCompass && !flags.lampLit) {
    const missing = [];
    if (!flags.lampFilledWithOil) missing.push("oil for the lamp");
    if (!flags.lampFittedWithWick) missing.push("a fresh wick");
    if (!flags.mirrorWoundWithCrank) missing.push("the mirror wound with its crank");
    openDialogue(
      state,
      "Captain Brine",
      "You brought my compass back, so the store and my deck are yours to search. Still to do, keeper: " +
        (missing.length ? missing.join(", ") + "." : "just light the lamp."),
      [
        {
          text: "Where is the mirror crank?",
          run: (s) => {
            openDialogue(
              s,
              "Captain Brine",
              "On my ferry deck, on the big crate by the mast. I told the crew you may come aboard. The oil and wicks are in the store, but mind: it is pitch dark in there without a lantern.",
              [{ text: "Thank you, Captain.", run: (s2) => closeDialogue(s2) }]
            );
          },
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
      "You said you would look for my compass, Luma. It slipped from my coat by the crates, I think. Find it, and the store key is yours.",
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
    "Keeper! Thank the tide you are here. The great lamp went dark an hour ago, and my ferry is coming in through this storm tonight.",
    [
      {
        text: "What happened to the light?",
        run: (s) => captainAsksAboutTheLight(s),
      },
      {
        text: "I will look around the dock.",
        run: (s) => {
          s.narration = "Captain Brine needs the lamp lit, and he has lost his brass compass on the dock. The crates look like a good place to search.";
          closeDialogue(s);
        },
      },
    ]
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
      line(f.lampFittedWithWick, "fit a fresh cotton wick") +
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
      : "The wheel is chained fast. Captain Brine will not sail until the lighthouse burns again. The mirror crank sits on the crate by the mast.",
    [{ text: "Step back", run: (s) => closeDialogue(s) }]
  );
}
