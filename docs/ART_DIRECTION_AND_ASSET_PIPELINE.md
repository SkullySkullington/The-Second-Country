# Art Direction & Free Asset Pipeline

**Status:** active visual-direction pivot, 1 January 2027. This document records a production direction, not final story or character canon.

## Decision

Move the exploration presentation away from low-poly / primitive-geometry 3D and toward an **original hand-painted 2.5D fantasy RPG**. Keep the game playable and preserve the movement, collision, interaction, combat, progression and save systems while replacing the art/rendering layer in controlled stages.

The artistic target is defined by broad qualities visible in the Ni no Kuni games: luminous painted landscapes, expressive illustrated characters, organic fantasy architecture, lush natural color, atmospheric depth and a warm storybook mood. We are creating original art, not reproducing Ni no Kuni characters, logos, UI, or exact compositions. Official visual references: [Bandai Namco – Ni no Kuni: Wrath of the White Witch](https://en.bandainamcoent.eu/ni-no-kuni/ni-no-kuni-wrath-of-the-white-witch) and [PlayStation – Ni no Kuni Remastered](https://store.playstation.com/en-us/product/UP0700-CUSA14156_00-NINOKUNIWOTWW000).

## What changes

- **Title screen:** one coherent painted landscape, the game title, a restrained menu and a small audio control. No floating decorative SVG clouds, fake skyships, random birds, particle confetti, giant unrelated crest or heavy brass UI frame.
- **Boot sequence:** one short original game ident that fades into the title screen. Remove the invented Level-4, Kandi Camco and Studio Bellflower credit cards; they are not real project credits.
- **Exploration:** target a 2.5D composition with painted environment layers, 2D characters/creatures and controlled depth sorting. Use real illustrations rather than primitive meshes for scenery and actors. Do not expand the current low-poly environment asset set.
- **Battles and menus:** preserve existing game logic and responsive layouts while gradually harmonizing the visual assets and UI. Avoid a full gameplay rewrite just to change presentation.

The current third-person world remains a playable movement prototype and regression reference while its renderer is replaced. Its movement and interaction behavior should not be thrown away before the illustrated replacement passes hands-on tests.

## Art-direction lock

Use this shared description as the starting point for project prompts:

> Original hand-painted fantasy animation game art; watercolor and gouache background painting; soft, expressive cel-animation shading; fine, confident ink contours on foreground subjects; lush organic vegetation; whimsical but believable architecture; luminous natural daylight; atmospheric perspective; rich, balanced greens, sky blues and warm earth colors; expressive readable silhouettes; cinematic composition; carefully controlled detail.

**Avoid:** low-poly, primitive geometry, faceted mesh appearance, generic mobile-game 3D, plastic/PBR materials, photorealism, unrelated stock assets, random visual styles, fake text, watermarks, franchise logos or recognizable copyrighted characters.

## Reliable asset workflow

Text prompts alone do not guarantee consistent characters. Each major character or creature needs a visual anchor before production:

1. Make one clean design sheet with front, side, back and three-quarter views, plus a small expression set. Use that sheet as the reference for later generations; do not redesign the character independently for every pose.
2. Lock proportions, silhouette, color palette, costume pieces and face details in a short character specification. Keep unapproved AI Studio names and lore out of asset filenames and prompts.
3. For animation, prefer one approved layered/cutout character rig with a small reusable set of poses over dozens of independently generated frames. Generated sprite sheets must be checked for cell alignment, anatomy, outfit consistency and transparent edges before use.
4. Make one environment pilot before producing a batch: a walkable clearing, one house, one tree, one NPC and one creature, all in the same palette and brushwork. Review them together at actual game scale.
5. Store every accepted asset in the repository with dimensions, generation model/tool, prompt, reference version, source/rights notes and SHA-256. Never hotlink production assets from a generator.
6. Keep a rejected/experimental folder outside the shipped asset path. A model output is not accepted just because it looks attractive in isolation.

### Prompt templates

**Character design sheet**

> One original fantasy RPG character, full body, front / side / back / three-quarter views, same exact face, hair, outfit, accessories and proportions in every view, clear readable silhouette, neutral warm off-white background, hand-painted 2D animation concept art, fine ink contours, watercolor/gouache color, no text, no labels, no extra characters.

**Environment painting**

> Wide 16:9 hand-painted fantasy game environment, no characters and no UI, clear foreground / middle-ground / distant-background separation, a broad readable ground plane suitable for a walkable game scene, layered natural depth, original whimsical architecture, fine painterly detail, luminous sky, watercolor/gouache surfaces, no text or watermark.

**Sprite / pose reference**

> The exact approved character from the supplied reference, same proportions, face, costume, palette and accessories, full body, clean silhouette, neutral lighting, one requested pose only, no camera change, no redesign, no additional props, transparent background where supported.

## Free generation options

- **ChatGPT image generation:** useful for small numbers of high-value concept images and visual iteration. Free access is limited, so it is not a dependable bulk-production quota. The first title-art direction study was generated in this conversation.
- **Local ComfyUI with open-weight models:** the sustainable no-subscription route if the available computer has suitable GPU memory. Black Forest Labs lists [FLUX.1 schnell](https://huggingface.co/black-forest-labs/FLUX.1-schnell) under Apache 2.0 and describes a 12B-parameter model designed for 1–4 inference steps. The official [FLUX repository](https://github.com/black-forest-labs/flux) documents local ComfyUI and Diffusers use. It is a large model; hardware must be checked before choosing it as the default.
- **Hosted free image sites / public demo spaces:** useful for experiments, but their free compute, quotas, access and usage terms can change. Do not make the game asset pipeline depend on an unverified daily-credit allowance.
- **Paid APIs and credit-based generation:** excluded from this project direction. Do not spend OpenArt credits or add a paid image API to the build.

No generator should be integrated into the live game at runtime. Generate art offline, inspect it, pin the accepted files in the repository and ship local assets.

## Migration order

1. Replace the title/boot presentation and approve the shared art direction.
2. Build one illustrated 2.5D exploration test scene while retaining the existing movement behavior.
3. Replace the player and companion visuals with consistent 2D character assets and simple reusable animation rigs.
4. Replace the NPC, environment pieces, battle backdrops and UI art in cohesive groups.
5. Compare performance and playability on desktop and touch screens before removing the 3D test renderer.

**Acceptance rule:** no new environment or character asset is accepted if it reintroduces the low-poly look or clashes with the approved art sheet.
