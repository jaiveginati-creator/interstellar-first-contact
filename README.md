# INTERSTELLAR: FIRST CONTACT

A browser-based, single-player sci-fi space shooter set in 2247. This repository is the clean home for the first game.

## Run locally
Open `index.html` in a modern browser. No build step or package installation is required.

## Flight test controls
- **WASD / Arrow keys** — move the R-27 Wraith
- **Space** — fire twin cannons
- **Shift** — dash
- **P / Escape** — pause

## Current build
The current playable slice contains:
- Cinematic title screen and UGC mission briefing
- Custom R-27 Wraith display artwork
- Canvas starfield and combat scene
- Three hostile craft archetypes with distinct movement and attack patterns
- Twin-shot weapons, shield/hull damage, dash, pickups, particles and score
- Mission completion/failure, pause, retry and title return

This is an early flight-test foundation, not the complete 30-mission campaign. The canonical story, six-chapter outline, arcade interruptions, named boss roster, corruption arc, and production roadmap are being developed in the game design master document.

## GitHub Pages
For a root-level Pages deployment, open **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.

## Project direction
- Browser-first HTML5 Canvas / JavaScript
- Offline-capable; no runtime framework dependency
- Modular gameplay systems as the campaign grows
- High-contrast cinematic pixel-art presentation with readable combat effects
