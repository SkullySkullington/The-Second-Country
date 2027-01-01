import { useEffect, useState } from 'react';
import { ASSETS, CHAPTERS, getItemById, getXpToNextLevel, PARTY_MEMBERS } from './game/data';
import {
  applyCraftRecipe,
  canPurchaseShopItem,
  computeTreatGain,
  computeXpGain,
} from './game/combatLogic';
import { ALCHEMY_RECIPES, HORACE_RIDDLES, SWIFT_SOLUTIONS_ERRANDS } from './game/lore';
import { SHOP_LISTINGS, trialToChapter } from './game/regions';
import { ExploreHotspot } from './game/exploration';
import { UNIVERSE_CHARACTERS } from './game/universe';
import {
  performWishPull,
  TICKET_SINGLE_PRICE,
  TICKET_TEN_PRICE,
  WishBannerId,
  WishBatchResult,
} from './game/gacha';
import { clearSave, createDefaultSave, loadSave, persistSave } from './game/persistence';
import { CHAPTER_UNLOCK_MILESTONES, ChapterUnlockMilestone } from './game/progression';
import {
  BLIGHT_PATCHES,
  GARDEN_CROPS,
  KINGDOM_DECREES,
  LIFE_JOBS,
  canPurifyPatch,
  canUpgradePlot,
  computePendingHarvest,
} from './game/kingdom';
import { WISH_HEROES } from './game/gacha';
import { sound } from './game/audio';
import {
  BattleResult,
  ChapterDef,
  EquipSlot,
  ForageSpotDef,
  HeartVirtueId,
  KingdomPlotId,
  LifeJobId,
  OakhavenProgress,
  PartyMemberDef,
  SaveData,
  ScreenMode,
  SolosseumTrialDef,
} from './game/types';
import { TitleScreen } from './components/TitleScreen';
import { BootSplash } from './components/BootSplash';
import { PrologueCutscene } from './components/PrologueCutscene';
import { WorldMapView } from './components/WorldMapView';
import { StoryOverlay } from './components/StoryOverlay';
import { BattleArena, BattleResultModal } from './components/BattleArena';
import { CornerFiligree, LocketIcon } from './components/Icons';
import { PipGuideOverlay } from './components/PipGuideOverlay';
import { hasSeenTutorial, markTutorialSeen, TutorialId } from './game/tutorials';

function getInitialScreen(): ScreenMode {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'BATTLE';
  }
  return 'BOOT';
}

export default function App() {
  const [hasExistingSave, setHasExistingSave] = useState<boolean>(() => Boolean(loadSave()));
  const [save, setSave] = useState<SaveData>(() => loadSave() ?? createDefaultSave());
  const [screen, setScreen] = useState<ScreenMode>(getInitialScreen);
  const [activeChapter, setActiveChapter] = useState<ChapterDef>(CHAPTERS[0]);
  const [activeTrial, setActiveTrial] = useState<SolosseumTrialDef | null>(null);
  const [lastResult, setLastResult] = useState<BattleResult | null>(null);
  const [pendingUnlock, setPendingUnlock] = useState<ChapterUnlockMilestone | null>(null);
  const [battleSeed, setBattleSeed] = useState(0);
  const [activeTutorial, setActiveTutorial] = useState<TutorialId | null>(null);

  const handleOpenTutorial = (id: TutorialId) => {
    setActiveTutorial(id);
  };

  const handleMaybeAutoTutorial = (id: TutorialId) => {
    if (!hasSeenTutorial(save.seenTutorials, id)) {
      setActiveTutorial(id);
    }
  };

  const handleCloseTutorial = () => {
    if (activeTutorial) {
      const id = activeTutorial;
      updateSave((prev) => ({
        ...prev,
        seenTutorials: markTutorialSeen(prev.seenTutorials, id),
      }));
    }
    setActiveTutorial(null);
  };

  useEffect(() => {
    if (screen === 'MAP' && !hasSeenTutorial(save.seenTutorials, 'map') && !activeTutorial) {
      const t = window.setTimeout(() => setActiveTutorial('map'), 320);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [screen, save.seenTutorials, activeTutorial]);

  useEffect(() => {
    sound.setMuted(save.muted);
  }, [save.muted]);

  // Mirror state machine to document.body.dataset.state for accessibility & testing
  useEffect(() => {
    const mapped =
      screen === 'BOOT' || screen === 'TITLE'
        ? 'title'
        : screen === 'BATTLE'
        ? 'playing'
        : screen === 'RESULT' || screen === 'FINALE' || screen === 'GAME_OVER'
        ? 'gameover'
        : screen === 'MAP'
        ? 'map'
        : 'story';
    document.body.dataset.state = mapped;
  }, [screen]);

  const updateSave = (updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSave(next);
      setHasExistingSave(true);
      return next;
    });
  };

  const handleToggleMute = () => {
    sound.unlock();
    updateSave((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleStartNew = () => {
    sound.unlock();
    sound.playClick();
    clearSave();
    const fresh = { ...createDefaultSave(), muted: save.muted };
    setSave(fresh);
    persistSave(fresh);
    setHasExistingSave(true);
    sound.startMusicLoop('calm');
    setScreen('PROLOGUE');
  };

  const handleWatchPrologue = () => {
    sound.unlock();
    sound.playClick();
    sound.startMusicLoop('calm');
    setScreen('PROLOGUE');
  };

  const handleBootComplete = () => {
    sound.unlock();
    sound.startMusicLoop('title');
    if (sound.isRunning()) {
      sound.playTitleFanfare();
    }
    setScreen('TITLE');
  };

  const handleContinue = () => {
    sound.unlock();
    sound.playClick();
    sound.startMusicLoop('map');
    setScreen('MAP');
  };

  const handleSelectChapter = (chapter: ChapterDef) => {
    sound.unlock();
    sound.playClick();
    setActiveTrial(null);
    setActiveChapter(chapter);
    setScreen('INTRO_STORY');
  };

  const handleStartTrial = (trial: SolosseumTrialDef) => {
    sound.unlock();
    sound.playClick();
    const synthChapter = trialToChapter(trial);
    setActiveTrial(trial);
    setActiveChapter(synthChapter);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setBattleSeed((s) => s + 1);
    sound.startMusicLoop(synthChapter.musicMood ?? 'battle');
    setScreen('BATTLE');
  };

  const handleBeginBattle = () => {
    sound.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setBattleSeed((s) => s + 1);
    sound.startMusicLoop(activeChapter.musicMood ?? (activeChapter.id === 3 ? 'boss' : 'battle'));
    setScreen('BATTLE');
  };

  const handleConsumeItem = (itemId: string) => {
    updateSave((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [itemId]: Math.max(0, (prev.inventory[itemId] ?? 0) - 1),
      },
    }));
  };

  const handleFeedTreat = (memberId: PartyMemberDef['id'], itemId: string) => {
    const item = getItemById(itemId);
    const member = PARTY_MEMBERS.find((m) => m.id === memberId);
    if (!item || !member || !item.treatStat) return;

    const { statGain, bondGain } = computeTreatGain(
      item.treatCategory,
      member.favoriteTreatCategory,
      item.value
    );
    sound.playHeal();
    updateSave((prev) => {
      const qty = prev.inventory[itemId] ?? 0;
      if (qty <= 0) return prev;
      const current = prev.boosts[memberId];
      const nextFullness = Math.min(10, (prev.fullness[memberId] ?? 0) + 2);
      return {
        ...prev,
        inventory: { ...prev.inventory, [itemId]: qty - 1 },
        fullness: { ...prev.fullness, [memberId]: nextFullness },
        boosts: {
          ...prev.boosts,
          [memberId]: {
            ...current,
            [item.treatStat!]: current[item.treatStat!] + statGain,
            bond: current.bond + bondGain,
          },
        },
      };
    });
  };

  const handleTakeHeart = (virtueId: HeartVirtueId) => {
    sound.unlock();
    sound.playGlorm(true);
    updateSave((prev) => ({
      ...prev,
      takenVirtues: Array.from(new Set([...prev.takenVirtues, virtueId])),
    }));
  };

  const handleGiveHeart = (virtueId: HeartVirtueId) => {
    sound.unlock();
    sound.playVictory();
    updateSave((prev) => ({
      ...prev,
      takenVirtues: prev.takenVirtues.filter((v) => v !== virtueId),
      heartVirtues: Array.from(new Set([...prev.heartVirtues, virtueId])),
    }));
  };

  const handleCraft = (recipeId: string) => {
    const recipe = ALCHEMY_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    sound.unlock();
    sound.playNiceBlock();
    updateSave((prev) => {
      const nextInv = applyCraftRecipe(recipe, prev.inventory);
      if (!nextInv) return prev;
      return { ...prev, inventory: nextInv };
    });
  };

  const handleMetamorphose = (memberId: PartyMemberDef['id']) => {
    const member = PARTY_MEMBERS.find((m) => m.id === memberId);
    if (!member || !member.evolutionDropId) return;
    sound.unlock();
    sound.playMiracle();
    updateSave((prev) => {
      if (prev.evolvedMembers.includes(memberId)) return prev;
      if ((prev.inventory[member.evolutionDropId!] ?? 0) <= 0) return prev;
      const cur = prev.boosts[memberId];
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          [member.evolutionDropId!]: Math.max(0, (prev.inventory[member.evolutionDropId!] ?? 0) - 1),
        },
        evolvedMembers: [...prev.evolvedMembers, memberId],
        boosts: {
          ...prev.boosts,
          [memberId]: {
            atk: cur.atk + 5,
            def: cur.def + 4,
            mag: cur.mag + 5,
            bond: cur.bond + 2,
          },
        },
      };
    });
  };

  const handleSolveRiddle = (riddleId: string) => {
    const riddle = HORACE_RIDDLES.find((r) => r.id === riddleId);
    if (!riddle) return;
    sound.unlock();
    sound.playVictory();
    updateSave((prev) => {
      if (prev.solvedRiddles.includes(riddleId)) return prev;
      const nextInv = { ...prev.inventory };
      if (riddle.rewardItems) {
        for (const r of riddle.rewardItems) {
          nextInv[r.id] = (nextInv[r.id] ?? 0) + r.qty;
        }
      }
      return {
        ...prev,
        solvedRiddles: [...prev.solvedRiddles, riddleId],
        unlockedSpells: riddle.unlockSpellId
          ? Array.from(new Set([...prev.unlockedSpells, riddle.unlockSpellId]))
          : prev.unlockedSpells,
        starlightTickets: prev.starlightTickets + 2,
        inventory: nextInv,
      };
    });
  };

  const handleClaimErrand = (errandId: string) => {
    const errand = SWIFT_SOLUTIONS_ERRANDS.find((e) => e.id === errandId);
    if (!errand) return;
    sound.unlock();
    sound.playGlorm(true);
    updateSave((prev) => {
      if (prev.meritStampsClaimed.includes(errandId)) return prev;
      return {
        ...prev,
        meritStampsClaimed: [...prev.meritStampsClaimed, errandId],
      };
    });
  };

  const handleTameMonster = (speciesName: string) => {
    updateSave((prev) => ({
      ...prev,
      tamedSpecies: Array.from(new Set([...prev.tamedSpecies, speciesName])),
    }));
  };

  const handleBuyListing = (listingId: string) => {
    const listing = SHOP_LISTINGS.find((l) => l.id === listingId);
    if (!listing) return;
    sound.unlock();
    updateSave((prev) => {
      if (!canPurchaseShopItem(prev.guilders, listing.price)) return prev;
      if (listing.kind === 'equipment') {
        if (prev.ownedEquipment.includes(listing.targetId)) return prev;
        return {
          ...prev,
          guilders: prev.guilders - listing.price,
          ownedEquipment: [...prev.ownedEquipment, listing.targetId],
        };
      }
      return {
        ...prev,
        guilders: prev.guilders - listing.price,
        inventory: {
          ...prev.inventory,
          [listing.targetId]: (prev.inventory[listing.targetId] ?? 0) + 1,
        },
      };
    });
  };

  const handleEquipItem = (slot: EquipSlot, equipId: string) => {
    sound.unlock();
    updateSave((prev) => {
      if (!prev.ownedEquipment.includes(equipId)) return prev;
      return {
        ...prev,
        equipped: {
          ...prev.equipped,
          [slot]: equipId,
        },
      };
    });
  };

  const handleCollectForage = (spot: ForageSpotDef) => {
    sound.unlock();
    updateSave((prev) => {
      if (prev.forageClaimed.includes(spot.id)) return prev;
      const nextInv = { ...prev.inventory };
      spot.rewards.forEach((r) => {
        nextInv[r.id] = (nextInv[r.id] ?? 0) + r.qty;
      });
      return {
        ...prev,
        guilders: prev.guilders + spot.guilders,
        inventory: nextInv,
        forageClaimed: [...prev.forageClaimed, spot.id],
      };
    });
  };

  const handleRestAtInn = () => {
    sound.unlock();
    updateSave((prev) => ({
      ...prev,
      fullness: {
        linden: 0,
        bramble: Math.min(10, Math.max(0, prev.fullness.bramble - 2)),
        pebblefin: Math.min(10, Math.max(0, prev.fullness.pebblefin - 2)),
        galewisp: Math.min(10, Math.max(0, prev.fullness.galewisp - 2)),
      },
    }));
  };

  const handleGreetGuest = (charId: string) => {
    const guest = UNIVERSE_CHARACTERS.find((c) => c.id === charId);
    if (!guest?.guestGift) return;
    sound.unlock();
    updateSave((prev) => {
      if (prev.visitedGuests.includes(charId)) return prev;
      const gift = guest.guestGift!;
      return {
        ...prev,
        guilders: prev.guilders + gift.guilders,
        inventory: {
          ...prev.inventory,
          [gift.itemId]: (prev.inventory[gift.itemId] ?? 0) + gift.qty,
        },
        visitedGuests: [...prev.visitedGuests, charId],
      };
    });
  };

  const handleClaimExploreSpot = (spot: ExploreHotspot, brilliantBonus: boolean) => {
    sound.unlock();
    updateSave((prev) => {
      if (prev.exploredSpots.includes(spot.id)) return prev;
      const nextInv = { ...prev.inventory };
      spot.rewards.forEach((r) => {
        nextInv[r.id] = (nextInv[r.id] ?? 0) + r.qty;
      });
      return {
        ...prev,
        guilders: prev.guilders + spot.guilders + (brilliantBonus ? 25 : 0),
        starlightTickets: prev.starlightTickets + 1,
        inventory: nextInv,
        exploredSpots: [...prev.exploredSpots, spot.id],
      };
    });
  };

  const handleUpdateOakhavenProgress = (patch: Partial<OakhavenProgress>) => {
    updateSave((prev) => ({
      ...prev,
      oakhavenProgress: {
        ...prev.oakhavenProgress,
        ...patch,
      },
    }));
  };

  const handlePerformWish = (count: 1 | 10, bannerId: WishBannerId): WishBatchResult | null => {
    if (save.starlightTickets < count) return null;
    const res = performWishPull({
      count,
      bannerId,
      currentPity: save.wishPityCount,
      currentRoster: save.wishRoster,
    });
    const bestNew =
      [...res.items]
        .sort((a, b) => b.hero.rarity - a.hero.rarity)[0]?.hero.id ?? null;
    updateSave((prev) => ({
      ...prev,
      starlightTickets: Math.max(0, prev.starlightTickets - count),
      wishPityCount: res.nextPityCount,
      totalWishes: prev.totalWishes + count,
      wishRoster: res.nextRoster,
      guilders: prev.guilders + res.bonusGuilders,
      equippedAllyId: prev.equippedAllyId ?? bestNew,
    }));
    return res;
  };

  const handleBuyTickets = (qty: 1 | 10) => {
    const cost = qty === 10 ? TICKET_TEN_PRICE : TICKET_SINGLE_PRICE;
    updateSave((prev) => {
      if (prev.guilders < cost) return prev;
      return {
        ...prev,
        guilders: prev.guilders - cost,
        starlightTickets: prev.starlightTickets + qty,
      };
    });
  };

  const handleEquipAlly = (heroId: string | null) => {
    updateSave((prev) => ({
      ...prev,
      equippedAllyId: heroId,
    }));
  };

  const handleUpgradePlot = (plotId: KingdomPlotId) => {
    sound.unlock();
    sound.playLevelUp();
    updateSave((prev) => {
      const info = canUpgradePlot(plotId, prev.kingdom);
      if (!info.canUpgrade || !info.cost) return prev;
      const m = prev.kingdom.materials;
      return {
        ...prev,
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders - info.cost.kg,
          happiness: Math.min(100, prev.kingdom.happiness + 4),
          materials: {
            ...m,
            timber: m.timber - info.cost.timber,
            stone: m.stone - info.cost.stone,
            herb: m.herb - (info.cost.herb ?? 0),
            cloth: m.cloth - (info.cost.cloth ?? 0),
          },
          plots: {
            ...prev.kingdom.plots,
            [plotId]: {
              ...prev.kingdom.plots[plotId],
              level: info.nextLevel,
            },
          },
        },
      };
    });
  };

  const handleAssignResident = (plotId: KingdomPlotId, residentId: string | null) => {
    sound.unlock();
    sound.playClick();
    updateSave((prev) => {
      const nextPlots = { ...prev.kingdom.plots };
      // Ensure a resident only manages one building at a time
      if (residentId) {
        (Object.keys(nextPlots) as KingdomPlotId[]).forEach((pid) => {
          if (nextPlots[pid].assignedId === residentId) {
            nextPlots[pid] = { ...nextPlots[pid], assignedId: null };
          }
        });
      }
      nextPlots[plotId] = { ...nextPlots[plotId], assignedId: residentId };
      return {
        ...prev,
        kingdom: { ...prev.kingdom, plots: nextPlots },
      };
    });
  };

  const handlePerformLifeAction = (jobId: LifeJobId) => {
    sound.unlock();
    sound.playGlorm(jobId === 'alchemist' || jobId === 'florist');
    const job = LIFE_JOBS.find((j) => j.id === jobId);
    if (!job) return;
    updateSave((prev) => {
      const m = prev.kingdom.materials;
      return {
        ...prev,
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders + job.kgGain,
          happiness: Math.min(100, prev.kingdom.happiness + (jobId === 'florist' ? 2 : 0)),
          materials: {
            timber: m.timber + (job.materialGain.timber ?? 0),
            stone: m.stone + (job.materialGain.stone ?? 0),
            herb: m.herb + (job.materialGain.herb ?? 0),
            bloomDew: m.bloomDew + (job.materialGain.bloomDew ?? 0),
            cloth: m.cloth + (job.materialGain.cloth ?? 0),
          },
          lifeXp: {
            ...prev.kingdom.lifeXp,
            [jobId]: (prev.kingdom.lifeXp[jobId] ?? 0) + job.xpGain,
          },
        },
      };
    });
  };

  const handleCollectHarvest = () => {
    sound.unlock();
    sound.playVictory();
    updateSave((prev) => {
      const extraCitizens = WISH_HEROES.filter((a) => (prev.wishRoster[a.id] ?? 0) > 0).length;
      const pending = computePendingHarvest(
        prev.kingdom,
        Date.now(),
        prev.bloomwalker.purifiedPatches.length,
        extraCitizens
      );
      const m = prev.kingdom.materials;
      return {
        ...prev,
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders + pending.kg,
          lastHarvestMs: Date.now(),
          materials: {
            timber: m.timber + pending.materials.timber,
            stone: m.stone + pending.materials.stone,
            herb: m.herb + pending.materials.herb,
            bloomDew: m.bloomDew + pending.materials.bloomDew,
            cloth: m.cloth + pending.materials.cloth,
          },
        },
      };
    });
  };

  const handleEnactDecree = (decreeId: string) => {
    sound.unlock();
    sound.playMiracle();
    const def = KINGDOM_DECREES.find((d) => d.id === decreeId);
    if (!def) return;
    updateSave((prev) => {
      if (prev.kingdom.decrees.includes(decreeId)) return prev;
      const m = prev.kingdom.materials;
      if (
        prev.kingdom.kingsguilders < def.costKg ||
        m.timber < def.costTimber ||
        m.stone < def.costStone ||
        m.bloomDew < def.costDew
      ) {
        return prev;
      }
      return {
        ...prev,
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders - def.costKg,
          happiness: Math.min(100, prev.kingdom.happiness + def.happinessBonus),
          decrees: [...prev.kingdom.decrees, decreeId],
          materials: {
            ...m,
            timber: m.timber - def.costTimber,
            stone: m.stone - def.costStone,
            bloomDew: m.bloomDew - def.costDew,
          },
        },
      };
    });
  };

  const handleWalkHouse = () => {
    sound.unlock();
    sound.playDash();
    updateSave((prev) => ({
      ...prev,
      bloomwalker: {
        ...prev.bloomwalker,
        stepsTaken: prev.bloomwalker.stepsTaken + 1,
      },
      kingdom: {
        ...prev.kingdom,
        materials: {
          ...prev.kingdom.materials,
          bloomDew: prev.kingdom.materials.bloomDew + 1,
          herb: prev.kingdom.materials.herb + (prev.bloomwalker.stepsTaken % 2 === 0 ? 1 : 0),
        },
      },
    }));
  };

  const handlePurifyPatch = (patchId: string) => {
    sound.unlock();
    sound.playTame();
    const def = BLIGHT_PATCHES.find((p) => p.id === patchId);
    if (!def) return;
    updateSave((prev) => {
      if (!canPurifyPatch(patchId, prev.bloomwalker, prev.kingdom)) return prev;
      const m = prev.kingdom.materials;
      return {
        ...prev,
        bloomwalker: {
          ...prev.bloomwalker,
          purifiedPatches: [...prev.bloomwalker.purifiedPatches, patchId],
        },
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders + def.rewardKg,
          happiness: Math.min(100, prev.kingdom.happiness + def.happinessBonus),
          materials: {
            ...m,
            bloomDew: m.bloomDew - def.dewCost,
            herb: m.herb + def.rewardHerb,
          },
        },
      };
    });
  };

  const handleGardenAction = () => {
    sound.unlock();
    sound.playHeal();
    updateSave((prev) => {
      const stage = prev.bloomwalker.gardenStage;
      if (stage >= 3) {
        const nextCrop =
          GARDEN_CROPS[(GARDEN_CROPS.indexOf((prev.bloomwalker.gardenCrop ?? GARDEN_CROPS[0]) as (typeof GARDEN_CROPS)[number]) + 1) % GARDEN_CROPS.length];
        return {
          ...prev,
          bloomwalker: {
            ...prev.bloomwalker,
            gardenStage: 0,
            gardenCrop: nextCrop,
          },
          kingdom: {
            ...prev.kingdom,
            materials: {
              ...prev.kingdom.materials,
              herb: prev.kingdom.materials.herb + 3,
              bloomDew: prev.kingdom.materials.bloomDew + 2,
            },
            lifeXp: {
              ...prev.kingdom.lifeXp,
              farmer: (prev.kingdom.lifeXp.farmer ?? 0) + 18,
            },
          },
        };
      }
      return {
        ...prev,
        bloomwalker: {
          ...prev.bloomwalker,
          gardenStage: stage + 1,
        },
      };
    });
  };

  const handleSimmerMeal = () => {
    sound.unlock();
    sound.playNiceBlock();
    updateSave((prev) => {
      if (prev.kingdom.materials.herb < 1) return prev;
      return {
        ...prev,
        bloomwalker: {
          ...prev.bloomwalker,
          mealsSimmered: prev.bloomwalker.mealsSimmered + 1,
        },
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders + 25,
          happiness: Math.min(100, prev.kingdom.happiness + 4),
          materials: {
            ...prev.kingdom.materials,
            herb: prev.kingdom.materials.herb - 1,
          },
          lifeXp: {
            ...prev.kingdom.lifeXp,
            chef: (prev.kingdom.lifeXp.chef ?? 0) + 20,
          },
        },
      };
    });
  };

  const handleWeaveCloth = () => {
    sound.unlock();
    sound.playPageTurn();
    updateSave((prev) => {
      if (prev.kingdom.materials.herb < 2) return prev;
      return {
        ...prev,
        bloomwalker: {
          ...prev.bloomwalker,
          clothWoven: prev.bloomwalker.clothWoven + 1,
        },
        kingdom: {
          ...prev.kingdom,
          kingsguilders: prev.kingdom.kingsguilders + 30,
          materials: {
            ...prev.kingdom.materials,
            herb: prev.kingdom.materials.herb - 2,
            cloth: prev.kingdom.materials.cloth + 1,
          },
          lifeXp: {
            ...prev.kingdom.lifeXp,
            florist: (prev.kingdom.lifeXp.florist ?? 0) + 22,
          },
        },
      };
    });
  };

  const handleBattleFinish = (result: BattleResult) => {
    setLastResult(result);
    sound.startMusicLoop('map');
    if (result.leveledUp) {
      sound.playLevelUp();
    }

    const wasAlreadyCleared = save.clearedChapters.includes(result.chapterId);
    const milestone =
      result.won && !activeTrial && !wasAlreadyCleared
        ? CHAPTER_UNLOCK_MILESTONES[result.chapterId] ?? null
        : null;
    if (milestone) {
      setPendingUnlock(milestone);
    }

    updateSave((prev) => {
      const { nextLevel, nextXp } = computeXpGain(
        result.xpEarned,
        prev.level,
        prev.xp,
        getXpToNextLevel
      );

      const nextInventory = { ...prev.inventory };
      if (result.won) {
        result.rewards.forEach((r) => {
          nextInventory[r.id] = (nextInventory[r.id] ?? 0) + r.qty;
        });
      }

      const clearedChapters =
        result.won && !activeTrial
          ? Array.from(new Set([...prev.clearedChapters, result.chapterId]))
          : prev.clearedChapters;

      const trialsCleared =
        result.won && activeTrial
          ? Array.from(new Set([...prev.trialsCleared, activeTrial.id]))
          : prev.trialsCleared;

      const heartPieces =
        result.won && !activeTrial && result.heartPieceAwarded
          ? Array.from(new Set([...prev.heartPieces, result.heartPieceAwarded]))
          : prev.heartPieces;

      const heartVirtues =
        result.won && !activeTrial && result.heartVirtueAwarded
          ? Array.from(new Set([...prev.heartVirtues, result.heartVirtueAwarded]))
          : prev.heartVirtues;

      // Fullness drops slightly after each battle like Wrath of the White Witch
      const nextFullness = { ...prev.fullness };
      (['bramble', 'pebblefin', 'galewisp'] as const).forEach((id) => {
        nextFullness[id] = Math.max(0, (nextFullness[id] ?? 0) - 1);
      });

      const prevBest = prev.bestTimeByChapter[result.chapterId];
      const bestTimeByChapter = {
        ...prev.bestTimeByChapter,
        ...(result.won && (!prevBest || result.durationSec < prevBest)
          ? { [result.chapterId]: result.durationSec }
          : {}),
      };

      const firstClearHere =
        result.won && !activeTrial && !prev.clearedChapters.includes(result.chapterId);
      const bonusTickets = firstClearHere
        ? CHAPTER_UNLOCK_MILESTONES[result.chapterId]?.bonusTickets ?? 0
        : 0;

      return {
        ...prev,
        level: nextLevel,
        xp: nextXp,
        guilders: prev.guilders + (result.won ? activeChapter.guildReward : 0),
        starlightTickets:
          prev.starlightTickets +
          (result.won ? (activeTrial ? 3 : 5) : 0) +
          bonusTickets,
        clearedChapters,
        trialsCleared,
        heartPieces,
        heartVirtues,
        fullness: nextFullness,
        inventory: nextInventory,
        bestTimeByChapter,
        totalNiceBlocks: prev.totalNiceBlocks + result.niceBlocks,
        totalGlorms: prev.totalGlorms + result.glormsCollected,
        forageClaimed: result.won ? [] : prev.forageClaimed,
        battlesWon: prev.battlesWon + (result.won ? 1 : 0),
        kingdom: result.won
          ? {
              ...prev.kingdom,
              kingsguilders: prev.kingdom.kingsguilders + (firstClearHere ? 120 : 40),
              materials: {
                timber: prev.kingdom.materials.timber + (firstClearHere ? 8 : 3),
                stone: prev.kingdom.materials.stone + (firstClearHere ? 6 : 2),
                herb: prev.kingdom.materials.herb + (firstClearHere ? 4 : 2),
                bloomDew: prev.kingdom.materials.bloomDew + (firstClearHere ? 4 : 2),
                cloth: prev.kingdom.materials.cloth + (firstClearHere && result.chapterId === 1 ? 1 : 0),
              },
            }
          : prev.kingdom,
      };
    });

    if (result.won && !activeTrial) {
      setScreen('VICTORY_STORY');
    } else {
      setScreen('RESULT');
    }
  };

  const handleResultContinue = () => {
    sound.playClick();
    if (lastResult?.won && !activeTrial && activeChapter.id === 3) {
      setScreen('FINALE');
    } else {
      setActiveTrial(null);
      setScreen('MAP');
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1e1812]">
      {screen === 'BOOT' && <BootSplash onComplete={handleBootComplete} />}

      {screen === 'TITLE' && (
        <TitleScreen
          hasSave={hasExistingSave}
          muted={save.muted}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onWatchPrologue={handleWatchPrologue}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'PROLOGUE' && (
        <PrologueCutscene
          onDone={() => {
            sound.startMusicLoop('map');
            setScreen('MAP');
          }}
          onEnterChapter1={() => {
            setActiveTrial(null);
            setActiveChapter(CHAPTERS[0]);
            sound.startMusicLoop('calm');
            setScreen('INTRO_STORY');
          }}
        />
      )}

      {screen === 'MAP' && (
        <WorldMapView
          save={save}
          muted={save.muted}
          onToggleMute={handleToggleMute}
          onSelectChapter={handleSelectChapter}
          onStartTrial={handleStartTrial}
          onFeedTreat={handleFeedTreat}
          onTakeHeart={handleTakeHeart}
          onGiveHeart={handleGiveHeart}
          onCraft={handleCraft}
          onMetamorphose={handleMetamorphose}
          onSolveRiddle={handleSolveRiddle}
          onClaimErrand={handleClaimErrand}
          onBuyListing={handleBuyListing}
          onEquipItem={handleEquipItem}
          onCollectForage={handleCollectForage}
          onRestAtInn={handleRestAtInn}
          onGreetGuest={handleGreetGuest}
          onClaimExploreSpot={handleClaimExploreSpot}
          onUpdateOakhavenProgress={handleUpdateOakhavenProgress}
          onPerformWish={handlePerformWish}
          onBuyTickets={handleBuyTickets}
          onEquipAlly={handleEquipAlly}
          onUpgradePlot={handleUpgradePlot}
          onAssignResident={handleAssignResident}
          onPerformLifeAction={handlePerformLifeAction}
          onCollectHarvest={handleCollectHarvest}
          onEnactDecree={handleEnactDecree}
          onWalkHouse={handleWalkHouse}
          onPurifyPatch={handlePurifyPatch}
          onGardenAction={handleGardenAction}
          onSimmerMeal={handleSimmerMeal}
          onWeaveCloth={handleWeaveCloth}
          unlockBanner={pendingUnlock}
          onDismissUnlockBanner={() => setPendingUnlock(null)}
          onOpenTutorial={handleOpenTutorial}
          onMaybeAutoTutorial={handleMaybeAutoTutorial}
          onBackToTitle={() => {
            sound.playClick();
            sound.startMusicLoop('title');
            setScreen('TITLE');
          }}
        />
      )}

      {screen === 'INTRO_STORY' && (
        <StoryOverlay
          chapter={activeChapter}
          lines={activeChapter.introLines}
          mode="intro"
          onDone={handleBeginBattle}
        />
      )}

      {(screen === 'BATTLE' || (screen === 'RESULT' && lastResult && !lastResult.won)) && (
        <BattleArena
          key={`${activeChapter.id}_${battleSeed}`}
          chapter={activeChapter}
          trial={activeTrial}
          save={save}
          muted={save.muted}
          onToggleMute={handleToggleMute}
          onConsumeItem={handleConsumeItem}
          onTameMonster={handleTameMonster}
          onFinish={handleBattleFinish}
          onOpenTutorial={() => handleOpenTutorial('battle')}
          onRetreat={() => {
            setActiveTrial(null);
            sound.startMusicLoop('map');
            setScreen('MAP');
          }}
        />
      )}

      {screen === 'VICTORY_STORY' && (
        <StoryOverlay
          chapter={activeChapter}
          lines={activeChapter.victoryLines}
          mode="victory"
          onDone={() => setScreen('RESULT')}
        />
      )}

      {screen === 'RESULT' && lastResult && (
        <>
          {lastResult.won && (
            <img
              src={activeChapter.arenaImage}
              alt={activeChapter.title}
              referrerPolicy="no-referrer"
              className="fixed inset-0 w-full h-full object-cover"
            />
          )}
          <BattleResultModal
            result={lastResult}
            chapter={activeChapter}
            onContinue={handleResultContinue}
            onRetry={handleBeginBattle}
          />
        </>
      )}

      {screen === 'FINALE' && (
        <div className="relative w-full h-full overflow-hidden bg-[#16141a] flex items-center justify-center p-6">
          <img
            src={ASSETS.finaleKeyArt}
            alt="Oakhaven glowing under evening lanterns as the hilltop bell rings again"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12101a]/75 via-[#12101a]/25 to-[#12101a]/30 pointer-events-none" />
          <div className="relative z-10 storybook-panel rounded-2xl p-8 max-w-lg w-full text-center">
            <CornerFiligree className="absolute top-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipX className="absolute top-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipY className="absolute bottom-2.5 left-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <CornerFiligree flipX flipY className="absolute bottom-2.5 right-2.5 w-5 h-5 text-[#a97828]/80 pointer-events-none" />
            <div className="flex justify-center mb-3">
              <LocketIcon filledCount={3} className="w-14 h-14 animate-float-soft" />
            </div>
            <div className="text-xs font-medium text-[#7b6343]">
              Chronicle Complete · Two Worlds Restored
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-[#2b221a] mt-1">
              The Evening Bell Rings Again
            </h1>
            <p className="text-sm text-[#564838] mt-3 leading-relaxed">
              Courage, Kindness, and Belief shine warmly inside Linden&apos;s Heart Locket. Across
              Oakhaven and the mirror sky of Evermore, every lantern answers the bell.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 py-4 border-y border-[#7a5f3b]/20 tabular-nums">
              <div>
                <div className="text-xl font-display font-bold text-[#2b221a]">
                  {save.heartVirtues.length}/8
                </div>
                <div className="text-[11px] text-[#665848]">Virtues</div>
              </div>
              <div>
                <div className="text-xl font-display font-bold text-[#2e5538]">
                  {save.totalNiceBlocks}
                </div>
                <div className="text-[11px] text-[#665848]">Nice Guards</div>
              </div>
              <div>
                <div className="text-xl font-display font-bold text-[#b8842e]">
                  {save.totalGlorms}
                </div>
                <div className="text-[11px] text-[#665848]">Glims</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setScreen('MAP')}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#faf6ec] text-sm font-semibold transition-colors"
              >
                Open Map &amp; Tome
              </button>
              <button
                onClick={handleStartNew}
                className="flex-1 py-2.5 px-4 rounded-lg border border-[#7a5f3b]/35 bg-[#fffbf2] hover:bg-[#efe4ca] text-[#2b221a] text-sm font-semibold transition-colors"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTutorial && (
        <PipGuideOverlay tutorialId={activeTutorial} onClose={handleCloseTutorial} />
      )}
    </div>
  );
}
