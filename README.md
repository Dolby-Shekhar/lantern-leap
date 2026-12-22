# 🏮 Lantern Leap

A free **50-level night-time platformer** that runs in any browser — desktop, tablet or phone.
One HTML file, no dependencies, no build step, no tracking. Just open it and play.

**▶ [Play it now](https://dolbyshekhar.github.io/lantern-leap/)** _(or host it yourself — see [Deploy](#-deploy))_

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
- Auto-pauses when the tab loses focus
- Works offline as an **installable PWA**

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
├─ index.html            # the entire game: markup, CSS and JS in one file
├─ sw.js                 # service worker — offline cache (network-first)
├─ manifest.webmanifest  # PWA manifest (installable, landscape, fullscreen)
├─ icon.svg              # vector icon (favicon)
├─ icon-180.png          # Apple touch icon
├─ icon-192.png          # Android icon
├─ icon-512.png          # Android/PWA icon (any + maskable)
├─ .github/workflows/pages.yml  # deploys to GitHub Pages on every push to main
└─ .codegpt-game.json    # optional: game-dev skill launch manifest
```

No build step, no dependencies, no external assets — every graphic is drawn with canvas, every sound is synthesized with Web Audio.

### How the code is organized (`index.html`)

| Section                | Contents                                                                     |
| ---------------------- | ---------------------------------------------------------------------------- |
| Setup                  | Canvas, resize/DPR handling, sprite cache, focus/blur pause                  |
| Level data             | 6 hand-made levels + the seeded generator for 7–50, boss assignment          |
| State & persistence    | Score, lives, stars, diamonds, settings (all in `localStorage`)              |
| World themes           | Per-world sky/ground/grass colors                                            |
| Menu & settings wiring | Level grid, progress summary, settings inputs                                |
| Level loading          | Builds the tile map, sparks, movers, crumble tiles, foes, spawn point        |
| Audio                  | Oscillator beeps for jump, collect, stomp, death + world-flavored music loop |
| Game step              | Physics, collisions, combos, checkpoint, enemies, boss, level end            |
| Drawing                | Parallax sky, aurora, tiles, entities, particles, HUD, overlays              |
| Input & loop           | Keyboard, touch pointers, gamepad polling, fixed-timestep loop               |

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
