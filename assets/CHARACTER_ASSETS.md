# CC0 character asset source

## Linden — Adventurers / Villager base

- Original creator/library: Carve, Adventurers character pack.
- License: CC0 1.0 Universal (public domain dedication).
- No account, credit, subscription, or paid generation is used.
- Source page: https://www.getcarve.app/assets/adventurers-villager
- Public recipe metadata: https://www.getcarve.app/api/models/character?pack=adventurers&preset=villager&hat=None&outfit=Tunic&weapon=None&extra=None&mood=Curious&cloak=Cape&style=Waves&palette=Pine&tint=1&dye=1
- Generated asset endpoint: https://www.getcarve.app/api/models/character.glb?pack=adventurers&preset=villager&hat=None&outfit=Tunic&weapon=None&extra=None&mood=Curious&cloak=Cape&style=Waves&palette=Pine&tint=1&dye=1&sha256=aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f
- Recipe: no hat, green tunic, no hand weapon or extra, curious expression, cape, waves hairstyle, Pine palette, Amber skin tint, Chestnut hair dye.
- File: `public/assets/characters/linden.glb` (fetched by `scripts/fetch-cc0-character.mjs` before local development and production builds; generated binary is intentionally not stored in Git).
- SHA-256: `aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f`
- Expected size: 499,280 bytes.
- Geometry: one skinned mesh, 4,824 triangles, 20 joints, Y-up, +Z forward, meter units.
- Clips: Idle, Walk, Run, Jump, Attack, Hit, Death. Idle/Walk/Run loop; the remaining clips are one-shot actions.

The asset-sync script verifies both the exact byte count and SHA-256 before Vite can serve or package the model. If the upstream file changes or becomes unavailable, the build fails instead of substituting a placeholder.
