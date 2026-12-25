# 🏮 Lantern Leap

A free **50-level night-time platformer** that runs in any browser — desktop, tablet or phone.
Plain HTML, CSS and JavaScript, no build step, no tracking. Just open it and play.

**▶ [Play it now](https://dolby-shekhar.github.io/lantern-leap/)** _(or host it yourself — see [Deploy](#-deploy))_

---

## ✨ Features

### Gameplay

- **50 levels across 5 themed worlds** — Moonlit Meadow, Crystal Caves, Ember Ridge, Frost Peaks and Void Garden, each with its own palette, sky and hazards
- **Procedural level design** — the first 6 levels are hand-crafted; levels 7–50 are built from **9 section types** (pit runs, beetle parades, hopper fields, crumbling bridges, spike gauntlets, firefly crossings, moving-platform rides, staircase climbs, hop walls) with a no-repeat rule so no two sections ever sit back to back
- **Guaranteed-fair generation** — a normalization pass caps every gap at 4 tiles (the widest single jump) and verifies checkpoints land on solid ground; every level is provably clearable
- **Smooth difficulty curve** — hazards unlock world by world (crumble bridges in world 2, spikes and fireflies in world 3, moving platforms in world 4+), sections pack tighter as you progress, and enemies speed up gradually
- **Bosses** — a miniboss every 5 levels, a bigger multi-hit boss every 10; beat the boss to light the lantern and finish
- **Double jump** — unlocked after the level-10 boss, and enemies move 25% faster from then on to match your new skill

### Game feel

- **Hit-stop** on stomps and deaths, screen shake, squash & stretch, coyote time, jump buffering
- **Combo system** — chain sparks without touching down for bonus points and an on-screen COMBO counter
- **Speed trails** — a colored glow trails your character at full speed, tinted per world
- **Living skybox** — twinkling stars, drifting aurora bands, occasional comets, parallax mountains and hills

### Progression & UX

- **3 stars per level** — one for finishing, one for collecting 70% of sparks, one for finishing without dying
- **Hidden diamond** in every level
- **Bounce springs** from level 11 and **charging beetles** from level 21
- **Boss attacks**: charge, ground slam with shockwaves and rock volleys, with an enraged phase and health bar
- **Level-complete screen** with your time, best time, Next, Replay and Menu
- **Protected leaderboard names**, tied to a random ID saved in your browser
- **Progress summary** on the level grid: total stars, levels completed, percent complete
- **Speedrun timer** in the HUD, reset per attempt
- **Checkpoint** at the halfway lantern of every level
- **Score + persistent best score**

### Accessibility & settings

| Setting                     | What it does                                                             |
| --------------------------- | ------------------------------------------------------------------------ |
| Music / Effects volume      | Independent sliders (procedural chiptune via Web Audio — no audio files) |
| Reduced motion              | Disables screen shake and all menu/game animation                        |
| Easy mode                   | 6 lives instead of 3                                                     |
| Low-detail graphics         | Disables aurora, trails and 3D layer effects — much faster on old phones |
| Colorblind-friendly hazards | Replaces red/green enemy and spike coloring with blue/orange             |
| Touch button size           | Scales the on-screen controls                                            |

- Full keyboard, **touch** and **gamepad** support
- **Lantern flash:** 12 sparks fill the meter; flash (E or ✺) lights the dark and stuns nearby enemies
- **Stomp chains**, **wall slide and jump** from level 21 and **air dash** (Shift, K or ») from level 31
- A boss taken to half health stays there on retry, and game over can continue from the checkpoint
- Times set with Touch assist or Easy mode are marked on the leaderboard
- On touch screens the left half of the screen moves and the right half jumps
- **Touch assist** (on by default on phones): slower enemies and bosses, 5 lives and more forgiving timing
- Auto-pauses when the tab loses focus
- Works offline as an **installable PWA**

---

## 🆕 Challenges and leaderboard

![Gameplay](docs/gameplay.gif)

![Menu](docs/menu.png)

- World mechanics: darkness (Crystal Caves), wind (Ember Ridge), ice (Frost Peaks), low gravity (Void Garden)
- Daily challenge (new at 00:00 UTC) with a finish screen showing your time, rank and top 5
- Ghost replay of your best run, and scarf colors unlocked by stars
- Online leaderboard for each level and the daily

---

## 🎮 Controls

| Action      | Keyboard      | Touch                         | Gamepad            |
| ----------- | ------------- | ----------------------------- | ------------------ |
| Move        | ← → or A / D  | On-screen ◀ ▶ buttons         | D-pad / left stick |
| Jump        | Space, ↑ or W | Jump button (hold for higher) | A or B             |
| Pause       | P or Esc      | ⏸ button                      | Start              |
| Retry level | R             | ↻ button                      | —                  |
| Mute        | M             | 🔊 button                     | —                  |
| Full screen | F             | ⛶ button                      | —                  |

Tips: stomping beetles from above is safe (and scores points); touching them sideways costs a life. Hold Jump to jump higher. Crumble tiles break shortly after you step on them and return 3 seconds later.

---

## 🕹 How to play locally

Just open `index.html` in a browser — everything works from the file system.

For the full PWA experience (installable, offline), serve it over HTTP:

```bash
# any static server works; for example:
python3 -m http.server 8000
# then visit http://localhost:8000
```

Optional: there's a `.codegpt-game.json` manifest for the [game-development skill](https://github.com/) (`node <skill>/game.mjs run`) that serves the game on port 8123 automatically.

---

## 📦 Project structure

```
lantern-leap/
├─ index.html            # markup; loads the styles and scripts
├─ css/style.css         # all styles
├─ js/setup.js           # canvas, resize, focus handling
├─ js/levels.js          # hand-made levels, generator, difficulty, bosses
├─ js/menu.js            # saved data, settings, level grid
├─ js/leaderboard.js     # ghost replay, leaderboard, daily finish screen
├─ js/game.js            # level loading, audio, physics
├─ js/draw.js            # rendering
├─ js/main.js            # input, main loop, startup
├─ sw.js                 # offline cache (network-first)
├─ server/               # leaderboard API
└─ manifest.webmanifest, icons, docs/
```

No build step. The scripts are plain (not modules) and share variables, so keep their order in `index.html`. Add any new file to the list in `sw.js`.

### Level data format

Each level is one object; columns are 32 px tiles:

```js
{
  w: 60,              // width in tiles
  g: [[16,2], ...],   // pits: [start column, width] — the ground has holes here
  b: [[9,6,4], ...],  // floating blocks: [start column, row, length]
  e: [13, 25, ...],   // ground beetles at columns
  s: [27, 47, ...],   // spikes at columns
  m: [[51,4], ...],   // moving platforms: [start column, range]
  k: [[44,4], ...],   // crumble bridges: [start column, length]
  f: [31, 40, ...]    // fireflies (flying foes) at columns
}
```

Levels 7–50 come from a seeded generator (`seed = level * 7919 + 13`), so the level set is **deterministic** — every player gets the same 50 levels, and reloading never re-rolls them.

---

## 🚀 Deploy

### GitHub Pages (recommended — already wired up)

1. Create a repository and push these files to `main`.
2. In the repo: **Settings → Pages → Source: GitHub Actions** (only needed the first time).
3. The included workflow deploys on every push. Your game goes live at
   `https://<your-username>.github.io/<repo-name>/` about a minute later.

Updating is just:

```bash
git add -A
git commit -m "Update game"
git push
```

Returning players get updates automatically: the service worker fetches network-first and its cache version (`lantern-v7` in `sw.js`) is bumped whenever the game changes — **bump this version string on every release**. Player progress lives in `localStorage` and survives updates.

### Anywhere else

The folder is a plain static site — Netlify (drag and drop), Vercel, Cloudflare Pages or itch.io (zip it as an HTML5 upload) all work with zero configuration.

---

## 🏆 Leaderboard server

```bash
cd server
npm install
MONGODB_URI="your connection string" ORIGIN="http://localhost:8000" npm start
```

It listens on port 3000 (or `PORT`). `ORIGIN` is the site allowed to call it. Set `API` in `index.html` to the server URL. Submissions are limited to 10 per minute per IP. Times come from the browser, so they can be faked.

---

## 💾 Saved data

All progress is stored locally in the browser via `localStorage` — nothing leaves the device:

| Key            | Contents                                            |
| -------------- | --------------------------------------------------- |
| `lanternStars` | Stars earned per level (array of 0–3)               |
| `lanternGems`  | Which hidden diamonds have been found               |
| `lanternBest`  | Best score                                          |
| `lanternCfg`   | Settings (volumes, easy mode, reduced motion, etc.) |
| `lanternMute`  | Mute flag                                           |

**Settings → Reset progress** clears all of the above (double-tap to confirm).

---

## 🛠 Tech notes

- Pure HTML5 Canvas + Web Audio + vanilla JS — **no libraries, no build, no network calls**
- Fixed-timestep physics (60 Hz) with render interpolation for smooth motion on any refresh rate
- Canvas resolution scales to devicePixelRatio (capped for performance), with a low-detail mode for weak devices
- Deterministic seeded RNG for levels — no two players see different layouts
- Rounds gracefully degrade: reduced-motion, colorblind, touch-size and offline settings all honored
- All rights reserved — see `LICENSE`

## 📄 License

Copyright © 2026 Dolby Shekhar. **All rights reserved.** You may play and share the unmodified game for free, but copying, modifying, redistributing or commercial use requires the owner's written permission — see [LICENSE](LICENSE).
