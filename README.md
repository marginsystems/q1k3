# Q1K3 — Arcade Edition (Open Web Arcade Restoration)

A polished fork of Dominic Szablewski's legendary 2021 [js13kGames](https://js13kgames.com/) Quake tribute ([phoboslab/q1k3](https://github.com/phoboslab/q1k3)), restored for [Open Web Arcade](https://openwebarcade.com/games/q1k3) in December 2026 by **Marat Arguinbaev (`marginsystems`)** and **Google Gemini 4 Neon**.

### What's New in the Arcade Edition
- **True Full-Viewport WebGL:** Dynamic aspect-ratio projection (`c.width / c.height`) fills any screen edge-to-edge with zero black bars or below-canvas HTML clutter, plus switchable **Retro (180p)**, **Classic (270p)**, and **Sharp (450p)** rendering tiers.
- **Native 1996 Quake UI & Carved Bronze HUD:** Borderless title and pause/options overlays over the live WebGL viewport, self-hosted OFL `Cinzel` and `JetBrains Mono` typography, unmistakably labeled **HEALTH** and **AMMO** counters, weapon slots (`1·SG`, `2·NG`, `3·GL` with direct `1`–`3` hotkeys), gold key badge, damage/pickup screen vignettes, and a 4-pip crosshair with crimson hitmarker.
- **Auto-Pause & Settings Persistence:** Automatically freezes simulation on `Esc` / Pointer Lock exit so enemies never ambush you while paused, with persisted Mouse Speed, Invert Y, Resolution, Crosshair, Music, Sound FX, and Fullscreen controls.
- **Full Web Audio Sound Pass:** Boosts Andy Lösch's industrial soundtrack and Dominic's positional Sonant-X SFX through dedicated Music/SFX/Master buses with pause ducking and `M` mute, layered with subtle dungeon ambience and procedural footsteps, jump/landing thuds, weapon-switch clicks, door slide/locked audio, and hit-confirm ticks.
- **First-Minute Leaderboard Scoring:** Live arcade scoring for enemy kills, barrel blasts, pickups, and level speed/health bonuses integrated directly with `window.OWA.score()`.

---

## Original README — Q1K3 - A JS13k GAME

My entry for the 2021 [js13k](https://js13kgames.com/) competition.

Play here: https://phoboslab.org/q1k3/

Making Of: https://phoboslab.org/log/2021/09/q1k3-making-of

### Controls
- Movement: WASD or Arrow Keys
- Attack: Left Mouse Button
- Jump: Space or Right Mouse Button
- Switch Weapon: Q/E or Mousewheel

### Features
- 2 Levels
- 5 Types of enemies
- 3 Weapons
- 30 different textures
- Music from Andy Lösch: [no-fate](http://no-fate.net/)
- Dynamic lighting
- Doors(!)
- Somewhat robust collision detection, even for fast moving objects
- Enemy AI with line of sight checks. No pathfinding, but still does a reasonable job following the player
- "Spacial" Audio (Stero separation and falloff by distance)
- Maps build with [TrenchBroom](https://trenchbroom.github.io/)
- A map compiler written in C (used during build)

### Libs used
- [Tiny Texture Tumbler](https://github.com/phoboslab/ttt) for texture generation
- A minified fork of [Sonant-X](https://github.com/nicolas-van/sonant-x) for sounds and music
- [UglifyJS3](https://www.npmjs.com/package/uglify-js) to minify the source
- [Roadroller](https://github.com/lifthrasiir/roadroller/) for further source compression


### License
MIT Licensed

Please be aware that this projects makes use of Sonant-X (albeit heavily modified) 
which is published under the zlib license.
