[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/adeqaila/8-sleeper-cars-hana/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/adeqaila/8-sleeper-cars-hana/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# 8 SLEEPER CARS — Find 7 Changes Before the Last Station

A spot-the-difference hunt aboard a night train. Eight sleeper cars
(Departure Dusk, Pine Forest, River Crossing, Snowfield, Desert Moon,
Coastal Line, Mountain Pass, Last Station), seven changes hidden in
each berth — 56 in all, drawn from fourteen kinds of change: a
suitcase turned red, a bowler hat gone from the rack, a crescent moon
swollen full and amber, a signal flipped from green to red, a curtain
drawn, a cat awake instead of asleep, slippers down to one.

A find lights a reading lamp in the header and adds **4 seconds**.
A miss draws the conductor's two-tone whistle, lets the tunnel gloom
close in, and costs **6 seconds**. A hint rings one hidden change in
both berths for **8 seconds**. Streaks raise the score; each car
gives less time than the last as the last station approaches.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts        # http://localhost:8080
```

Click a change in either berth. Keyboard: arrow keys move the ring,
Enter guesses, `H` hint, `R` restart, `Space` pause, `1`–`8` jump
to a car. Fully offline, no assets, no network: every berth, blanket
and whistle is drawn and sounded by the code.

## Layout

- `game/src/scenes.js` — the eight cars and the difference anchors
- `game/src/paint.js` — paints one berth panel, twin or mutated
- `game/src/game.js` — state, input, HUD, markers, effects
- `game/src/audio.js` — WebAudio lamp chimes and whistle
- `main.ts` — hand-in: copies `game/` + `screenshots/`, writes the dossier
- `vendor/makefun-game.ts` — kit library, unchanged
