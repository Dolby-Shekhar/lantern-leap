# Lantern Leap

A free 50-level night-time platformer that runs in any browser, on desktop or phone.
One HTML file, no dependencies, no build step.

## Features
- 50 levels in 5 themed worlds, with a miniboss every 5 levels and a boss every 10
- Stars (finish, collect 70% of sparks, no deaths) and hidden diamonds per level
- Double jump unlocked after the first boss; moving and crumbling platforms; hopping beetles and moths
- 2.5D depth, lighting and animated menu; music and sound effects (Web Audio)
- Settings: volume, reduced motion, easy mode, low-detail graphics, colorblind hazards, touch button size
- Keyboard, touch and gamepad support; installable and playable offline (PWA)

## Phones
Play is full screen in landscape with the controls on top of the game. On iPhone, use Share > Add to Home Screen to hide the Safari bars.

On desktop, starting a level goes full screen; press F to toggle it.

## Controls
| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Move | Arrows / A D | On-screen buttons | D-pad / left stick |
| Jump | Space / Up / W | Jump button | A or B |
| Pause / Retry / Mute | P or Esc / R / M | Pause, Retry, Sound, Levels icons | |

## Run locally
Open `index.html` in a browser. For the offline/PWA features, serve it over HTTP:
`python3 -m http.server` and visit http://localhost:8000.

## Deploy to GitHub Pages
1. Create a repository and push these files to the `main` branch.
2. In the repository go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The included workflow publishes the site on every push. Your game will be at
   `https://<your-username>.github.io/<repo-name>/`.

Progress and settings are saved in the player's browser (localStorage).

## License
MIT. Edit `LICENSE` and put your name in it.
