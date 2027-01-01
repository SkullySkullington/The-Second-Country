# Current Gameplay & Story Audit

**Purpose:** a play-by-play inventory of what Google AI Studio generated and what currently exists in the repository. This is a revision reference, not a statement of user-approved canon.

## Status labels

- **Implemented:** code, save data, UI, or gameplay logic exists in the repository.
- **AI Studio draft — unapproved:** a generated name, plot beat, character, region, dialogue, or world-building detail the user has not adopted.
- **Borrowed universe reference:** a location, character, term, or premise from the Ni no Kuni franchise. Its appearance here does not make this game's adaptation or story placement canon.
- **Open decision:** a design question to settle before the material is expanded or treated as the game's story.

The user has not approved the current character names, original story, or invented locations. Linden, Bramble, Pebblefin, Galewisp, Pip, Elder Mara, Vesper, Oakhaven, Whispering Meadow, Cerulean Crossing, and Cedar Crown Ridge are all AI Studio draft labels. They may be renamed or removed. Only established Ni no Kuni universe places are canon to that source universe; whether this project visits them, and what happens there, is still undecided.

---

## 1. Current player journey, from boot to campaign

### 1) Boot and title screen
**Implemented:** the app starts at a boot screen and then a title screen. It checks for an existing browser save and offers new game/continue behavior. The save stores progression, party, currency, unlocked features, and story flags.

**Open decision:** final title-screen art, title/subtitle treatment, and whether cloud/account saves are ever needed.

### 2) Generated prologue — nine storyboard beats
**AI Studio draft — unapproved:** the current prologue tells this sequence:

1. **“Two Worlds Beneath One Sky”** — a narrator describes a mirrored magical world where towns and people have counterparts.
2. **“What It Means to Be Brokenhearted”** — a figure called Vesper says a Great Bell has been silenced and people lose virtues such as Courage, Kindness, and Belief.
3. **“Pip & the Heart Locket”** — Pip explains a locket and the Take Heart / Give Heart abilities.
4. **“Linden’s Promise”** — the protagonist says the generated village has stopped singing and bridge lanterns are dark; restoring eight virtues is presented as the goal.
5. **“Your Book, Wand & Astral Signs”** — a generated elder explains a Wizard’s Companion book, rune spells, and a Sun/Moon/Star elemental triangle.
6. **“A Town & Walking House That Grow With You”** — the prologue introduces a future rebuilt settlement, craft jobs, and a walking house named Hearthstrider.
7. **“Three Loyal Familiars Step Forward”** — three generated companions are introduced as Sun, Moon, and Star familiars.
8. **“Trouble in Whispering Meadow”** — a Mossboar is said to have lost Courage; the player is taught to guard, earn “Nice” feedback, and collect Glims.
9. **“First Step in Oakhaven Valley”** — the player is asked to restore Courage, with the generated town and walking house teased as later rewards.

**Open decisions:** whether there are two worlds; what the central conflict is; whether a locket/book/bell exists; whether “Brokenhearted” is the right concept; who the protagonist and companions are; and whether the opening should be cinematic, playable, or both.

### 3) World-map hub
**Implemented:** the map is the main hub. It opens chapter battles and a set of optional systems. The app tracks which chapters and activities are unlocked.

Current hub destinations:
- Wizard/companion book and virtue pages.
- Wish shrine / recruitable ally roster.
- Exploration and rune-casting.
- The current 3D meadow slice.
- Town/shop hub.
- Kingdom management.
- Walking-house sanctuary.
- Tutorials and support screens.

**AI Studio draft — unapproved:** Oakhaven and its generated regional layout are currently presented as the starting point. These are data/assets that can be changed, not approved world canon.

### 4) Separate 3D meadow test slice
**Implemented:** a Three.js third-person area with skinned GLB character models, collision, an orbit/zoom camera, click-to-move, WASD/arrows, running, keyboard/touch interactions, and a small persistent objective.

**AI Studio draft — unapproved:** the scene is labelled “Oakhaven Meadow”; its NPC is called Elder Mara; its objective is “Find Elder Mara” and then “Ring the old bell”. The dialogue about a sleeping bell and restoring the valley's morning is generated draft copy. This is a movement/world prototype, not the same event as Chapter 1's Mossboar battle.

### 5) Chapter intro
**Implemented:** selecting a chapter opens a dialogue/cinematic overlay with a title card and speaker-by-speaker lines before battle.

### 6) Real-time battle
**Implemented:** combat is a separate real-time arena. Current code includes:
- Direct basic attacks, targeting, enemy steering/behavior, attack cooldowns, and heavy attacks.
- Skills and spell casting, MP costs, cooldowns, area attacks, healing, and defensive buffs.
- Timed guarding; good timing produces “Nice!” feedback and reduces incoming damage.
- Combo count and damage multiplier.
- Glims / special drops, including a Golden Glim that enables a familiar Miracle.
- Familiar switching, Serenade to recruit an eligible weakened enemy, and special ally/familiar actions.
- Multi-wave Solosseum trials.
- Victory/defeat results, XP, currency, loot, chapter clears, and unlock milestones.

**AI Studio draft — unapproved:** terms such as “Nice!”, Glims, Serenade, Miracle, and the sign triangle are part of the generated design. They are implemented mechanics, but the names and lore are not user-approved.

### 7) Victory story and progression
**Implemented:** after a first clear, the game shows victory dialogue, awards XP/currency/items, records the clear, and unlocks later content by chapter milestones. Chapter 3 currently triggers a finale screen. The map then becomes available again.

---

## 2. The generated chapter sequence currently encoded

This is what the data says today, not a chosen or approved plot.

| Chapter | Draft title / area | Draft story beat | Battle content |
|---|---|---|---|
| 1 | **Whispering Meadow** / “Oakhaven Outskirts” | Restore **Courage**. Dialogue says a Mossboar has become grumpy after losing Courage; victory is said to unlock village systems. | Mossboar and Bramble Imp. |
| 2 | **Lantern Bridge** / “Cerulean Crossing” | Restore **Kindness**. Bridge lanterns are going out; a river crossing and mirrored-world concern are mentioned. | Cinder Toad and Mist Moth. |
| 3 | **Hollow Bell Shrine** / “Cedar Crown Ridge” | Restore **Belief**. Generated boss Sir Vesper is a Brokenhearted bellkeeper who believes people have forgotten the bell. Clearing this chapter opens the wider atlas in the current draft. | Sir Vesper boss. |
| 4 | **Sunlit Oasis Terrace** / “Al Mamoon Sands” | Restore **Enthusiasm** in a generated oasis/market story. | Saffron Toad and Sandhorn Boar. |
| 5 | **Coral Pier Lagoon** / Castaway Cove | Restore **Restraint** in a generated harbor/lagoon story. | Tidepool Moth and Kelp Trickster. |
| 6 | **Clockwork Sky Terrace** / “Hamelin Highlands” | Restore **Ambition**. A clockwork sentinel guards an airship/sky gate; the draft teases Yule and the Ivory Tower. | Aurelius Vesper boss. |
| 7 | **Ding Dong Dell Courtyard** / “Revenant Kingdom · Evermore” | Restore **Confidence**. Dialogue directly brings King Evan, Evermore, Ding Dong Dell, and Lofty into the draft. | Royal Tusker and Bell-Tower Imp. |
| 8 | **Evermore Mirror Gate** / “2019 Movie · Twin Worlds” | Restore **Love**. Dialogue directly uses Yu, Haru, Kotona, Princess Astrid, and the film's two-world premise. | Mirror-Lake Moth and Twilight Hopper. |
| 9 | **Estabania Heartlands** / “Cross Worlds · Soul Divers” | Restore **Restraint** again. Dialogue mentions Cluu, Queen Rania, Soul Divers, Motorville, and Estabania. | Estabania Vanguard boss. |

### Current sequence issues to review
- Chapter 5 already uses Restraint; Chapter 9 uses Restraint again. The eight-virtue structure therefore repeats one virtue.
- Chapters 7–9 have map region IDs that do not match their story text: Chapter 7 is assigned to Oakhaven, Chapter 8 to Hamelin, and Chapter 9 to Castaway Cove. This is an implementation inconsistency, not a story decision.
- Chapters 1–3 are the initial chapter list; Chapters 4–9 are appended from a separate expansion list. Chapter numbering and unlock behavior should be checked as the campaign is redesigned.
- Chapter 3's finale is hard-wired in the app after that win, even though the data also contains Chapters 4–9.
- The small 3D “ring the bell” objective is separate from the Chapter 1 Mossboar battle. The two currently share bell/virtue vocabulary but are not one coherent quest chain.

---

## 3. Current character and party inventory

Every name and personality below is an AI Studio draft until the user adopts it.

| Current label | Role in code | Current implementation |
|---|---|---|
| **Linden** | Player-controlled wizard | Party entry; also the model label for a skinned CC0 adventurer GLB with Idle, Walk, Run, Jump, Attack, Hit, and Death clips. |
| **Bramble** | Sun familiar | Party member, attacks/skills, bond and treat progression, metamorphosis, and current 3D companion model label. |
| **Pebblefin** | Moon familiar | Party member with Moon-sign skills and a generated evolved form. |
| **Galewisp** | Star familiar | Party member with Star-sign skills and a generated evolved form. |
| **Pip** | Guide / generated narrator-companion | Appears through prologue, chapter dialogue, and tutorial references. |
| **Elder Mara** | Generated NPC in the 3D slice | Procedural 3D character with dialogue and the first-world objective. |
| **Vesper / Sir Vesper / Aurelius Vesper** | Generated antagonist / boss / echoes | Appears in the prologue, Chapter 3, and Chapter 6/9-related content in varying roles. |

**Open decisions:** number of party members; protagonist identity and point of view; whether companions are creatures, people, or spirits; which characters are protagonists, guides, antagonists, or one-off NPCs; naming, appearance, backstory, voice, relationships, and development arcs.

---

## 4. Current virtue, magic, and lore systems

### Eight virtues
**Implemented:** the data defines eight emotional virtues and opposites: Courage/Cowardice, Kindness/Cruelty, Belief/Doubt, Enthusiasm/Apathy, Restraint/Recklessness, Confidence/Insecurity, Love/Coldness, and Ambition/Resignation.

**AI Studio draft — unapproved:** the generated Heart Locket takes surplus virtue from one person and returns it to heal someone called Brokenhearted. Chapter bosses and NPCs are tied to these virtues.

### Spells and runes
**Implemented:** the spellbook has rune paths for Gateway, Take Heart, Give Heart, Fireball, Frost Shard, Healing Tear, Astra, and Mornstar. Entries are tagged everyday, combat, or legendary; Astra and Mornstar are tied to riddles.

### Tales and riddles
**AI Studio draft — unapproved:** the book contains four generated tales:
- The Lost Star of Nazcaä.
- The Wand of Morning Light.
- Soulmates Across Evermore.
- The Baker’s Fourteen Genera.

A generated riddle character named Horace is attached to three riddles that unlock Astra, Mornstar, or a bundle of items.

### Signs
**Implemented:** combat data uses Sun, Moon, and Star signs with a triangle of advantages; some enemies/familiars have double-sign states. Planet is a neutral/everyday sign in the rune data.

---

## 5. Other systems currently in the game

| System | What the code currently does | Status |
|---|---|---|
| Familiar growth | Feed treats, track fullness/bond/boosts, increase stats, use evolution drops to metamorphose party members. | Implemented mechanics; generated species/names/evolution names are unapproved. |
| Alchemy | Recipe definitions combine ingredients into healing items, treats, and evolution drops. | Implemented recipe data/UI; item names and themes are draft. |
| Exploration | Separate illustrated walkable scenes with click-to-move/WASD and hotspots for foraging or rune casting. | Implemented secondary feature; zone names/art/locations are draft. |
| Town & shops | Shop listings, provisions, gear, inn/rest interactions, town NPC greetings, and trial entry. | Implemented hub feature; town identity/layout are not finalized. |
| Wish shrine | Ticket-based ally recruitment with pity/duplicate awakening logic. | Implemented gacha-style system; whether this belongs in the intended game is open. |
| Errand board | Six generated errands reward Merit Stamps; stamp milestones grant gameplay perks. | Implemented system; Swift Solutions is a borrowed franchise label. |
| Kingdom builder | Tracks kingdom materials, plots, upgrades, assigned residents, jobs/actions, harvests, and decrees. | Implemented systems/persistence; kingdom purpose, name, residents, and economy are draft. |
| Walking-house sanctuary | Separate modal for the Bloomwalker/Hearthstrider concept: house walking, blight patches, garden actions, meal simmering, cloth weaving. | Implemented feature set; names, creature/home concept, and lore are unapproved. |
| Tutorials | Contextual/auto-open guides whose seen state is saved. | Implemented support feature; tutorial speaker/copy are draft. |
| Save/progression | Browser save state includes chapter clears, party, items, currency, unlocks, kingdom, exploration, virtues, tutorials, and 3D quest flags. | Implemented; preserve/migrate saves when redesigning data. |

---

## 6. Location inventory: source-universe places vs. AI Studio inventions

### Established Ni no Kuni source-universe place names appearing in the repo
The current codex/chapter data directly reference:
- **Ding Dong Dell**
- **Al Mamoon**
- **Castaway Cove**
- **Hamelin**
- **Yule**
- **Perdida**
- **Evermore**
- **The Ivory Tower**
- **Estabania**

These are references to existing Ni no Kuni settings, not places invented by this project. Their appearance in this repository is a generated crossover/porting choice; the user's preferred usage, era, continuity, and story placement remain undecided. The 2019 film thread also mentions Tokyo and Motorville and uses the film's characters.

### AI Studio-generated names / place concepts that are not user-approved
- Oakhaven / Oakhaven Valley / Oakhaven Square / New Oakhaven.
- Oakhaven Outskirts.
- Whispering Meadow.
- Cerulean Crossing / Cerulean Pier.
- Lantern Bridge.
- Hollow Bell Shrine.
- Cedar Crown Ridge.
- North Hill.
- Hearth Cottage.
- Clocktower Steps.
- Sunlit Oasis Terrace.
- Coral Pier Lagoon.
- Hamelin Sky Terrace / Hamelin Highlands (the base place name Hamelin is from the franchise; these specific additions are generated).
- Yule Fjord (Yule is a source-universe location; “Fjord” and its placement are generated).
- Perdida Ridge (Perdida is a source-universe location; “Ridge” and its placement are generated).
- The generated “Mirror Gate”, “Great Atlas”, “Hearthstrider”, “Bloomwalker”, and the Great Bell arrangement.

**Open decision:** whether the game has one original home region, uses an existing Ni no Kuni setting, is an explicit fan project, or uses source locations only as inspirations while replacing their names, characters, lore, and maps with original creations.

---

## 7. Asset and world status

**Implemented now:**
- Third-person 3D scene using Three.js.
- Real rigged player and companion GLBs, downloaded and SHA-verified.
- Camera follow, orbit, zoom, reset controls; desktop mouse and touch gestures.
- Keyboard movement, click/tap-to-move, run, collision, interaction prompts, save-backed objective.
- First authored environment GLBs: Red-Roof Cottage, Restored Orchard Tree, Detailed Tall Pine Tree, instanced Wildflower, and four modular CC0 castle-tower pieces. Their source/license/hash details are in assets/WORLD_ASSETS.md.

**Still prototype / needs replacing or expansion:**
- The bell tower is now assembled from four matching CC0 castle GLBs; its small interactive bell/clapper and the lantern props remain primitive gameplay geometry.
- Elder Mara is still a procedural model.
- Terrain, grass, flowers, clouds, and distant hills are mostly procedural.
- The current 3D area is one small meadow test scene, not yet a fully explorable world with connected districts, interiors, towns, routes, and seamless quests.
- 2D battle enemies and many character portraits/cutouts are existing project artwork/data, not yet unified with the 3D character models.

All new downloaded models must remain free and license-verified. No paid plans, credits, or subscriptions are part of the asset pipeline.

---

## 8. High-impact decisions for the next story/design pass

Intentionally left blank for the user:
1. What is the game's core premise in one sentence?
2. Who is the player character, and what do they want?
3. What makes this world distinct from Ni no Kuni beyond visual inspiration?
4. Is the parallel/twin-world idea part of the intended story?
5. What is the central conflict or antagonist?
6. What are the party members' identities, relationships, and motivations?
7. Which canon places, if any, are actually used? Which continuity/era?
8. What is the real starting location and first playable objective?
9. Are the eight virtues and heart-restoration system worth keeping, or should they be redesigned?
10. Which systems are core, and which are optional (especially the wish/gacha shrine, kingdom builder, and walking-house loop)?

**Recommended approach:** do not rewrite the existing systems or save schema solely because the lore is provisional. First decide which mechanics are worth preserving. Then create an original story/world bible, replace draft names and dialogue through data-driven content, and keep working systems where they fit. This preserves playable progress without locking the user into Google AI Studio's generated story.
