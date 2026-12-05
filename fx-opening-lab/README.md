# Neo Pixel Assault — independent VFX / opening lab

Open index.html via GitHub Pages or a static HTTP server. Original game files are unchanged.

## PixelFX
Source: https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826 (v0.3.1, MIT). Selected core/effect modules (helper import paths adapted for GitHub Pages) and upstream LICENSE/NOTICE are vendored. No external installer or publish command was executed. The original NOISE beam uses pixelfx's painter and phased timing. Other effects are recolored/seeded stock effects. Meteor and EMP are ground-based originals and should be adapted for a scrolling space stage. PNG export uses 24fps, eight columns maximum, transparent RGBA, and displays frame count/columns/pivot. Not yet wired into combat.

## Opening
Source skills: https://github.com/majidmanzarpour/threejs-game-skills (director, graphics, VFX and QA SKILL.md). Existing FALCON geometry from game opening.js at a17efe31379bc6ed66e8afe91ce958b79ea63f67; new planet, debris, hazard cage, lance, title and timeline. Uses same Three.js version as game (0.160.0 via jsDelivr). No audio in first pass. Reduced-motion control, seek/skip. Desktop selective bloom on capable GPUs; mobile/direct rendering fallback. No depth-texture prepass or optical post in this prototype.
Timeline: 0–1.05 silence, 1.05–2.55 accelerate, 2.55–4.65 contact/telegraph, 4.65–4.78 hold, 4.78–5.45 impact/cooling, 5.45–7 title.

## QA
Check desktop and phone browser: load, every effect, palette switch, export PNG, reduced-motion, opening timeline at 0/1.8/3.5/4.8/6.5, replay, skip, CDN failure. JS syntax checked; no completed browser or visual inspection. Do not replace game opening until separately approved.

## GitHub Pages compatibility
Jekyll excludes files beginning with an underscore. Added `fx-lib.js` aliases for each selected `_lib.js` and switched seven effects to the public-safe path. The dynamic import reports the actual loading error. Original upstream helper source is retained.
