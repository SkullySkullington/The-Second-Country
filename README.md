# The Second Country

**The Second Country** is a work-in-progress browser RPG set in the storybook valley of Oakhaven. The project combines narrative adventure, real-time action combat, familiar companions, rune magic, exploration, and kingdom restoration.

The guiding goal is to make the world feel like a place to inhabit: readable movement, expressive characters, memorable locations, and complete gameplay loops before adding more disconnected systems.

## Current playable systems

- Story and prologue flow, chapter progression, and a world-map hub.
- Canvas-based real-time combat with enemy behaviors, skills, defensive timing, rewards, and familiar interactions.
- Familiar feeding, stat growth, metamorphosis, and party progression.
- Spellbook, rune tracing, alchemy, errands, and exploration rewards.
- Oakhaven town, kingdom building, life jobs, and the Hearthstrider walking-house sanctuary.
- Hand-painted 2.5D valley exploration with illustrated player/familiar sprites, keyboard and click-to-move controls, mobile D-pad, NPC interaction and a bell objective.

## Run locally

Requires Node.js 22 or newer.

~~~bash
npm install
npm run dev
~~~

Vite serves the app at http://localhost:3000. Before dev/build, a script fetches the free CC0 Linden and Bramble GLBs and verifies both pinned SHA-256 digests. No accounts, paid APIs, or asset credits are required. Run `npm run assets:fetch` to refresh/check the character file explicitly.

## Play online with GitHub Pages

The live preview is:

**https://skullyskullington.github.io/The-Second-Country/**

GitHub Pages is enabled with **GitHub Actions** as the publishing source. The `Deploy GitHub Pages` workflow builds and publishes the current preview branch (`feat/oakhaven-3d-world-foundation`) and is configured to publish `main` after changes are merged there.

The workflow runs game logic tests, TypeScript checking, and a repository-path production build before uploading and deploying the site artifact. The preview branch is intentionally kept separate from `main` while the world is being revised and playtested.

## Controls in the Oakhaven 3D World

| Input | Action |
| --- | --- |
| W / A / S / D or arrow keys | Walk |
| Shift | Run |
| Click or tap the ground | Walk to the selected point |
| E | Speak to Elder Mara or ring the old bell when prompted |
| Escape | Close dialogue, or return to the map |
| On-screen directional pad | Touch movement on narrow/mobile screens |
| Hold to Run | Touch sprint |

The first journey advances from meeting Elder Mara to ringing the hilltop bell. Those two story flags are stored in the existing save, and older saves receive safe defaults when loaded.

## Useful commands

~~~bash
npm test        # Game logic and world movement/quest/camera tests
npm run lint    # TypeScript type-check
npm run build   # Production build
npm run preview # Preview the production build
~~~

GitHub Actions runs tests, type-checking, and the production build on pushes and pull requests. The Pages workflow also deploys the preview branch so changes can be playtested without merging them into `main`.

## Code map

- `src/App.tsx` — application screen flow, save state, and gameplay actions.
- `src/components/WorldMapView.tsx` — world-map hub and entry points to the game systems.
- `src/components/OakhavenWorld.tsx` — the first Three.js Oakhaven scene, its world UI, imported animated Linden and Bramble GLBs, the NPC actor, and camera integration.
- `scripts/fetch-cc0-character.mjs` — fetches and SHA-256 verifies Linden's and Bramble's CC0 GLB assets before dev/build.
- `src/components/BattleArena.tsx` — combat simulation, rendering, and combat HUD.
- `src/game/` — combat rules, progression, story data, persistence, regions, familiars, kingdom systems, and tests.
- `src/game/world/` — isolated world movement, quest rules, camera-follow math, and unit tests.

## Development direction

Build one cohesive, testable gameplay loop at a time. A new location should have purposeful navigation, collision, meaningful interactions, feedback, and a clear objective. A new system should connect to progression and persistence rather than exist as a standalone menu. Existing saves must remain readable as the save model evolves.

The Oakhaven player and Bramble companion now use real skinned CC0 models with seven and eleven animation clips respectively; both are fetched by a SHA-pinned script and included in production builds. Bramble now uses an animated moss-and-clover creature model; Elder Mara remains procedural and is the next model-replacement target. The environment also still needs authored models and stronger hand-painted textures. The next quality gates are hands-on desktop and touch playtesting, replacing the remaining procedural actors, refining animation blending, and measuring performance on lower-powered devices.


## Project design reference

The current Google AI Studio-generated story and world are not treated as approved canon. See [Current Gameplay & Story Audit](docs/CURRENT_GAMEPLAY_AND_STORY_AUDIT.md) for a play-by-play inventory that distinguishes implemented systems, borrowed Ni no Kuni references, and undecided/generated content.


## Visual direction

The art direction is being revised away from low-poly / primitive-geometry 3D toward an original hand-painted 2.5D fantasy RPG. The title/boot presentation is being simplified, and exploration will move toward painted environment layers and expressive 2D characters while preserving working movement and gameplay systems. See [Art Direction & Free Asset Pipeline](docs/ART_DIRECTION_AND_ASSET_PIPELINE.md) for the style lock, prompt templates, free-generation constraints and migration gates.


## Painted world controls

The **Painted World** preview is a 2.5D exploration scene. Use WASD or the arrow keys to move, click/tap the ground to walk to a point, and press E to interact with the valley keeper or the old bell. The on-screen directional pad supports touch devices. The scene reuses the game's current saved first-journey progress.
