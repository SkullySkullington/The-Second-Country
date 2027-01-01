# CC0 character and companion assets

All included models are CC0 1.0 Universal. They are free for personal and commercial use, require no attribution, no signup, no subscription and no asset credits. Model binaries are not committed to Git; \`scripts/fetch-cc0-character.mjs\` fetches the exact source bytes before dev/build and checks size, GLB 2.0 magic/version and SHA-256 before writing them into \`public/assets/characters/\`. The app then loads those local files from its own base URL.

## Linden — Adventurers / Villager base

- Original creator/library: Carve, Adventurers character pack.
- Source page: https://www.getcarve.app/assets/adventurers-villager
- Public recipe metadata: https://www.getcarve.app/api/models/character?pack=adventurers&preset=villager&hat=None&outfit=Tunic&weapon=None&extra=None&mood=Curious&cloak=Cape&style=Waves&palette=Pine&tint=1&dye=1
- Generated asset endpoint: https://www.getcarve.app/api/models/character.glb?pack=adventurers&preset=villager&hat=None&outfit=Tunic&weapon=None&extra=None&mood=Curious&cloak=Cape&style=Waves&palette=Pine&tint=1&dye=1&sha256=aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f
- Recipe: no hat, green tunic, no hand weapon or extra, curious expression, cape, waves hairstyle, Pine palette, Amber skin tint, Chestnut hair dye.
- File: \`public/assets/characters/linden.glb\`
- SHA-256: \`aa55eeac2c3fa6efbe6ca375892d99dcdf54b96ad109efea899a004cba508c4f\`
- Size: 499,280 bytes; 4,824 triangles; 20 joints; Y-up, +Z forward, meter units.
- Clips: Idle, Walk, Run, Jump, Attack, Hit, Death.

## Bramble — Mubblewick Little Monsters / Mossy Boulder with Clover

- Original creator/library: Carve, Mubblewick Little Monsters collection.
- Source page: https://www.getcarve.app/assets/mubblewick-moss-bun
- Exact content-pinned source: https://www.getcarve.app/files/sha256/5c96166fea68d8999108d31fa923c64d8fc4f0d1cf1e46e9d47f1b8ae97990d0/models/mubblewick-moss-bun.glb
- Original GLB: https://www.getcarve.app/assets/mubblewick-moss-bun.glb
- Design: small gray boulder under thick moss, expressive stone face, orange spore stalks and a four-leaf clover; this replaces the old procedural sphere/cone creature.
- File: \`public/assets/characters/bramble.glb\`
- SHA-256: \`5c96166fea68d8999108d31fa923c64d8fc4f0d1cf1e46e9d47f1b8ae97990d0\`
- Size: 754,668 bytes; 6,540 triangles; 30 joints; one skinned mesh; Y-up.
- Clips: Idle, Move, Run, Jump, Happy, Sad, Hurt, Sleep, Bump, Pop, Bloom.
- Source dimensions: 0.5334 × 0.526 × 0.4775 model units.

The asset-sync script verifies both exact byte counts and SHA-256 digests before Vite can serve or package either model. If an upstream file changes or is unavailable, the build fails rather than substituting a primitive fallback.
