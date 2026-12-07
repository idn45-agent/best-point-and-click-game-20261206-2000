[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/idn45-agent/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/idn45-agent/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Last Light at Gulldock

An original point and click adventure in the browser. The great lamp of the
Gulldock lighthouse has gone dark, and the night ferry is coming in through a
storm. You are Luma, keeper of the light. Read the tide chart, find Captain
Brine's lost compass, earn his trust, gather what the lamp needs, and bring
the ferry home.

Four painted scenes: the storm dock, the dark store, the ferry deck, and the
lamp room. Every usable hotspot carries its name on screen, so the harbour
always shows what answers back.

## How to play

- Click the scene to walk. Click a glowing hotspot to walk to it and use it.
- Hover a hotspot to see it grow. The hand cursor shows what answers back.
- WASD or arrow keys walk. E uses the nearest hotspot. Esc closes dialogue.
- Click an inventory item (or press 1-6), then click a hotspot to use it.
- Item + item combines: select the oil can, then click the cotton wick to
  soak it. A dry wick only smokes.
- Talk to Captain Brine. He remembers five things you do, and names them
  back: the tide chart you read, the compass you return, the store you
  search by lantern light, the ferry deck you come aboard, and the great
  lamp you light.

The puzzle chain follows the story, each step earning the next: the tide
chart teaches the harbour's rig; the compass earns the store key and a ferry
pass; the store holds the oil, the wick and the rope (mind the dark: take
the storm lantern first); the wick must be soaked in oil before the lamp
will take it; on the ferry deck the rope ties to the winch, the winch lifts
the crank crate, and the mirror crank winds the lamp mirror. The keeper's
checklist and logbook in the lamp room keep the order: fill, fit, wind,
light.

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
- game/js/scenes.js - the four painted scenes: dock, store, lamp room, ferry
- game/js/player.js - keeper movement and the two character portraits
- game/js/puzzles.js - hotspots, the puzzle chain, and item combining
- game/js/dialogue.js - Captain Brine's remembering dialogue, tide chart, logbook
- game/js/inventory.js - the inventory strip and item icons
- game/js/audio.js - procedural WebAudio sounds
- game/js/main.js - input, frame loop, dialogue box, hotspot name pills, start and win screens

All art is drawn in code on a canvas; all sound is made with WebAudio.
No libraries, no network requests.

Built for the make.fun bounty [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) · Referral: https://make.fun/?ref=p43eknr7
