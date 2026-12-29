# Fuzzlings
A passthrough game for Quest 3. Furry aliens break through your real walls and you catch them. At a random moment mid-round a ghost lunges at the player from straight ahead, then the round carries on.

**Play:** plug in the Quest, run `./start-quest.ps1`, open http://localhost:8090 in the Quest browser, press the big button, shoot the egg. It resets itself after each round.
**On a computer:** `npm start`, then http://localhost:8090. Mouse to look, click to shoot.

- Round length and mode are on the menu. Surprise: one jumpscare at a random moment. Slow: a build-up and jumpscare at the end. Gentle: none.
- It uses the walls from the headset's room scan. Without a scan it puts four invisible walls 2.3 m around the player.
- `public/game.js` rules and world, `public/ghost.js` the ghost, `public/audio.js` all sound and music, `tools/bake-ghost.mjs` sculpts the ghost into `ghost.bin`.
- `/?fakexr` runs it with a simulated headset.
