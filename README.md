# The Second Country

**The Second Country** is a work-in-progress browser RPG set in the storybook valley of Oakhaven. The project combines narrative adventure, real-time action combat, familiar companions, rune magic, exploration, and kingdom restoration.

The guiding goal is to make the world feel like a place to inhabit: readable movement, expressive characters, memorable locations, and complete gameplay loops before adding more disconnected systems.

## Current playable systems

- Story and prologue flow, chapter progression, and a world-map hub.
- Canvas-based real-time combat with enemy behaviors, skills, defensive timing, rewards, and familiar interactions.
- Familiar feeding, stat growth, metamorphosis, and party progression.
- Spellbook, rune tracing, alchemy, errands, and exploration rewards.
- Oakhaven town, kingdom building, life jobs, and the Hearthstrider walking-house sanctuary.
- First 3D world slice: Oakhaven Meadow, with Linden movement, Bramble following, Elder Mara, and the persistent **Ring the Old Bell** first-journey objective.

## Run locally

Requires Node.js 22 or newer.

~~~bash
npm install
npm run dev
~~~

Vite serves the app at http://localhost:3000.

## Play online with GitHub Pages

The intended game URL is:

**https://skullyskullington.github.io/The-Second-Country/**

One repository setting is required before the first publish:

1. Open [Repository Settings → Pages](https://github.com/SkullySkullington/The-Second-Country/settings/pages).
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. The **Deploy GitHub Pages** workflow publishes the current preview branch and will also publish main after changes are merged there.

The workflow runs the tests and TypeScript check, builds with the repository subpath configured, and deploys the dist artifact. Until the Pages source is enabled, the build succeeds but GitHub rejects the publish step because the Pages site does not exist yet.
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
npm test        # Game logic and world movement/quest tests
npm run lint    # TypeScript type-check
npm run build   # Production build
npm run preview # Preview the production build
~~~

GitHub Actions runs tests, type-checking, and the production build on pushes and pull requests.

## Code map

- src/App.tsx — application screen flow, save state, and gameplay actions.
- src/components/WorldMapView.tsx — world-map hub and entry points to the game systems.
- src/components/OakhavenWorld.tsx — the first Three.js Oakhaven scene and its UI.
- src/components/BattleArena.tsx — combat simulation, rendering, and combat HUD.
- src/game/ — combat rules, progression, story data, persistence, regions, familiars, kingdom systems, and tests.
- src/game/world/ — isolated world movement and quest rules with unit tests.

## Development direction

Build one cohesive, testable gameplay loop at a time. A new location should have purposeful navigation, collision, meaningful interactions, feedback, and a clear objective. A new system should connect to progression and persistence rather than exist as a standalone menu. Existing saves must remain readable as the save model evolves.

The current 3D scene is a foundation built from procedural Three.js geometry and simple character rigs. It is **not yet final character art, a finished open world, or a browser-playtested release**. The next quality gates are browser playtesting on desktop and touch devices, stronger authored 3D assets and animation, richer NPC/quest behavior, and performance checks on lower-powered hardware.
