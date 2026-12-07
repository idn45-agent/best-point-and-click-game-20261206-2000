[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/idn45-agent/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/idn45-agent/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Last Light at Gulldock

An original point and click adventure in the browser. Last night's storm
took the great lamp of the Gulldock lighthouse, and first light is coming.
The dawn ferry sails at sunrise, but the channel rocks hide in the haze:
the lamp beam must mark the water, and the signal flag must fly on the
breakwater. You are Luma, keeper of the light. Read the charts, find
Captain Brine's lost compass, earn the harbour's trust, and make Gulldock
ready for first light. Then choose: sail with the ferry, or stay and keep
the light.

Five painted scenes at dawn: the harbour dock under a rising sun, the
shuttered store, the ferry deck, the lamp room, and the stone breakwater
where Mira the Ferrygirl tends the signal mast. The three hotspots that
matter most in each scene carry large name pills on screen; every other
hotspot glows, and names itself on hover.

## How to play

- Click the scene to walk. Click a glowing hotspot to walk to it and use it.
- Hover a hotspot to see its name. The hand cursor shows what answers back.
- WASD or arrow keys walk. E uses the nearest hotspot. Esc closes dialogue.
- Click an inventory item (or press 1-8), then click a hotspot to use it.
- Item + item combines: select the oil can, then click the cotton wick to
  soak it. A dry wick only smokes.
- Talk to Captain Brine and to Mira. Both remember what you do, and name
  it back. Captain Brine remembers six deeds: the tide chart you read, the
  compass you return, the store you search by lantern light, the ferry
  deck you come aboard, the great lamp you light, and the dawn flag you
  raise. Mira remembers five: her current chart you read, the winch crate
  you lift, the promise you make, the lamp you light, and her flag you
  raise. Their talk branches, and your choices change what you carry and
  which ending opens.

The puzzle chain follows the story, each step earning the next: the tide
chart teaches the harbour's rig; the compass earns the store key and a
ferry pass; the store holds the oil, the wick and the rope (mind the dark:
take the storm lantern first); the wick must be soaked in oil before the
lamp will take it; on the ferry deck the rope ties to the winch, the
winch lifts the crank crate, and the mirror crank winds the lamp mirror.
On the breakwater, Mira's current chart teaches the dawn rule (beam left,
flag high), and Mira hands the signal flag only to hands that read charts
and work winches: raise it on the mast and she stamps the sailing chit.
The keeper's checklist and logbook in the lamp room keep the order: fill,
fit, wind, light.

Two endings wait at first light. With the lamp burning and the flag
flying, Captain Brine offers the choice: board the ferry and sail into
the sunrise (First Light Departure), or stay and keep the light (Keeper
of the Dawn). Staying is earned: promise Mira first, take her keeper's
ribbon, and let her write your name in the harbour book.

## Run it locally

Serve the game folder with any static file server, for example:

    python3 -m http.server 8080 --directory game

Then open the printed local address in a desktop browser. The game loads no
network resources: every file it uses lives under game/.

## Handing in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

copies game/ and screenshots/ to the output directory and writes
dossier.json there.

## Source layout

- game/js/state.js - game state, the item catalogue, and the story chain
- game/js/scenes.js - the five dawn scenes: dock, store, lamp room, ferry, breakwater
- game/js/player.js - keeper movement and the three character portraits
- game/js/puzzles.js - hotspots, the puzzle chain, and item combining
- game/js/dialogue.js - the remembering dialogue of Captain Brine and Mira, charts, logbook
- game/js/ending.js - the two dawn endings and the choice between them
- game/js/inventory.js - the inventory strip and item icons
- game/js/audio.js - procedural WebAudio sounds
- game/js/main.js - input, frame loop, dialogue box, hotspot name pills, start and win screens

All art is drawn in code on a canvas; all sound is made with WebAudio.
No libraries, no network requests.

Built for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · Referral: https://make.fun/?ref=p43eknr7
