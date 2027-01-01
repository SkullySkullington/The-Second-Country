import { useState } from 'react';
import {
  X,
  ShoppingBag,
  Sparkles,
  Award,
  Heart,
  Shield,
  Swords,
  Check,
  Coins,
  Coffee,
  Trophy,
  Users,
  Lock,
  HelpCircle,
} from 'lucide-react';
import { ASSETS, getItemById } from '../game/data';
import {
  EQUIPMENT_ITEMS,
  getEquipmentById,
  SHOP_LISTINGS,
  SOLOSSEUM_TRIALS,
} from '../game/regions';
import { UNIVERSE_CHARACTERS, UNIVERSE_ERA_MAP } from '../game/universe';
import { canPurchaseShopItem, computeEquipmentBonus } from '../game/combatLogic';
import { getUnlockedFeatures } from '../game/progression';
import { sound } from '../game/audio';
import { EquipSlot, SaveData, SolosseumTrialDef } from '../game/types';
import { CompanionTab } from './WizardsCompanion';

type HubPanel = 'none' | 'shop' | 'equip' | 'trials' | 'inn' | 'guests';

interface TownHubModalProps {
  save: SaveData;
  onClose: () => void;
  onOpenTutorial?: () => void;
  onOpenCompanion: (tab: CompanionTab) => void;
  onBuyListing: (listingId: string) => void;
  onEquipItem: (slot: EquipSlot, equipId: string) => void;
  onRestAtInn: () => void;
  onGreetGuest: (charId: string) => void;
  onStartTrial: (trial: SolosseumTrialDef) => void;
}

const SHOP_CATEGORIES = ['All', 'Provisions', 'Treats', 'Alchemy', 'Relics'] as const;

export function TownHubModal({
  save,
  onClose,
  onOpenTutorial,
  onOpenCompanion,
  onBuyListing,
  onEquipItem,
  onRestAtInn,
  onGreetGuest,
  onStartTrial,
}: TownHubModalProps) {
  const [panel, setPanel] = useState<HubPanel>('none');
  const [shopCat, setShopCat] = useState<(typeof SHOP_CATEGORIES)[number]>('All');
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const unlocked = getUnlockedFeatures(save);
  const equipBonus = computeEquipmentBonus(save.equipped, EQUIPMENT_ITEMS);
  const filteredShop =
    shopCat === 'All' ? SHOP_LISTINGS : SHOP_LISTINGS.filter((s) => s.category === shopCat);

  const hotspots: {
    id: string;
    label: string;
    sub: string;
    x: number;
    y: number;
    icon: typeof ShoppingBag;
    color: string;
    action: () => void;
  }[] = [
    {
      id: 'spot_errands',
      label: 'Swift Solutions',
      sub: 'Errand Board & Stamps',
      x: 11,
      y: 66,
      icon: Award,
      color: '#d49a2a',
      action: () => {
        sound.playPageTurn();
        onOpenCompanion('swift');
      },
    },
    {
      id: 'spot_shop',
      label: 'Bakery & Hootique',
      sub: 'Shop & Rare Relics',
      x: 24,
      y: 50,
      icon: ShoppingBag,
      color: '#cf5a32',
      action: () => {
        sound.playClick();
        setPanel('shop');
      },
    },
    {
      id: 'spot_inn',
      label: 'The Green Dragon',
      sub: 'Rest & Party Banter',
      x: 41,
      y: 47,
      icon: Coffee,
      color: '#3c8552',
      action: () => {
        sound.playHeal();
        onRestAtInn();
        setPanel('inn');
      },
    },
    {
      id: 'spot_fountain',
      label: 'Heart Fountain',
      sub: 'Eight Virtues Locket',
      x: 56,
      y: 64,
      icon: Heart,
      color: '#c94f70',
      action: () => {
        sound.playPageTurn();
        onOpenCompanion('heart');
      },
    },
    {
      id: 'spot_trials',
      label: 'Solosseum Gate',
      sub: unlocked.trials ? 'Wave Trials & Gear' : 'Unlocks after Ch. 2',
      x: 74,
      y: 49,
      icon: unlocked.trials ? Trophy : Lock,
      color: unlocked.trials ? '#7c55bd' : '#5e5347',
      action: () => {
        sound.playClick();
        if (!unlocked.trials) {
          flash('Ring the bridge lanterns in Ch. 2 to open the Solosseum.');
          return;
        }
        setPanel('trials');
      },
    },
    {
      id: 'spot_equip',
      label: 'Lantern Armory',
      sub: 'Relics & Loadout',
      x: 86,
      y: 61,
      icon: Shield,
      color: '#357ea3',
      action: () => {
        sound.playClick();
        setPanel('equip');
      },
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#120d08] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Oakhaven Square Town Hub"
    >
      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-3 bg-[#241a12] border-b border-[#c8963e]/55 text-[#f7e7c1] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Sparkles className="w-5 h-5 text-[#f3ca6b] shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-lg font-bold leading-none truncate">
              Oakhaven Square
            </div>
            <div className="text-[11px] text-[#d6ba86] mt-0.5 truncate">
              Click any lantern-lit building to shop, equip relics, rest, or enter the Solosseum
            </div>
          </div>
        </div>

        {toast && (
          <div className="hidden md:block px-3.5 py-1.5 rounded-lg bg-[#23472d] border border-[#8ed49d]/60 text-xs font-semibold text-[#e6ffea] animate-page-in">
            {toast}
          </div>
        )}

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#382716] border border-[#c8963e]/50 text-xs font-bold text-[#ffdf85] tabular-nums">
            <Coins className="w-3.5 h-3.5" />
            <span>{save.guilders} G</span>
          </div>
          {onOpenTutorial && (
            <button
              onClick={() => {
                sound.playClick();
                onOpenTutorial();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#382716] hover:bg-[#4e3620] border border-[#c8963e]/50 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#f0c76e]" />
              <span>Guide</span>
            </button>
          )}
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#3e2b18] hover:bg-[#573c22] border border-[#c8963e]/60 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Back to Atlas</span>
          </button>
        </div>
      </header>

      {/* Painted Twilight Town Square with Glowing Hotspots */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#1a130c]">
        <img
          src={ASSETS.oakhavenTownHub}
          alt="Oakhaven Square at twilight with bakery, quest board, fountain, and inn"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120c07]/60 via-transparent to-[#120c07]/25 pointer-events-none" />

        {/* Subtle glowing firefly motes across the twilight plaza */}
        {[
          { left: '18%', top: '28%', delay: '0s' },
          { left: '46%', top: '22%', delay: '1.3s' },
          { left: '68%', top: '34%', delay: '0.7s' },
          { left: '80%', top: '26%', delay: '2.1s' },
          { left: '34%', top: '62%', delay: '1.8s' },
        ].map((m, idx) => (
          <span
            key={idx}
            className="absolute w-2 h-2 rounded-full bg-[#ffe88c] pointer-events-none animate-water-sparkle"
            style={{
              left: m.left,
              top: m.top,
              animationDelay: m.delay,
              boxShadow: '0 0 12px rgba(255,228,120,0.9)',
            }}
          />
        ))}

        {/* Interactive Hotspot Pins over Painted Town Buildings */}
        {hotspots.map((spot) => {
          const Icon = spot.icon;
          return (
            <button
              key={spot.id}
              onClick={spot.action}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none z-10"
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center border-2 border-[#fff3cb] shadow-[0_8px_20px_rgba(0,0,0,0.55)] animate-lantern-glow transition-transform group-hover:scale-115"
                style={{ backgroundColor: spot.color }}
              >
                <Icon className="w-5 h-5 text-[#fffdf5]" />
              </div>
              <div className="mt-1.5 px-2.5 py-1 rounded-lg bg-[#22170e]/94 border border-[#e0ae52]/75 text-center whitespace-nowrap shadow-lg">
                <div className="text-xs font-display font-bold text-[#ffefd0] leading-none">
                  {spot.label}
                </div>
                <div className="text-[10px] text-[#d6ba86] mt-0.5 leading-none">{spot.sub}</div>
              </div>
            </button>
          );
        })}

        {/* Quick bottom bar when no panel is open */}
        {panel === 'none' && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-xl storybook-dark-panel">
            <button
              onClick={() => setPanel('shop')}
              className="px-3.5 py-1.5 rounded-lg bg-[#b54531] hover:bg-[#cc543d] text-[#fff6ea] text-xs font-semibold flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Hootique Shop</span>
            </button>
            <button
              onClick={() => setPanel('equip')}
              className="px-3.5 py-1.5 rounded-lg bg-[#357ea3] hover:bg-[#4192bd] text-[#eef9ff] text-xs font-semibold flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Gear &amp; Relics</span>
            </button>
            <button
              onClick={() => {
                if (!unlocked.trials) {
                  sound.playClick();
                  flash('Ring the bridge lanterns in Ch. 2 to open the Solosseum.');
                  return;
                }
                setPanel('trials');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                unlocked.trials
                  ? 'bg-[#6e4e96] hover:bg-[#825fb0] text-[#faf4ff]'
                  : 'bg-[#4f463c] text-[#cbbda4]'
              }`}
            >
              {unlocked.trials ? <Trophy className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{unlocked.trials ? 'Solosseum Trials' : 'Solosseum · Ch. 2'}</span>
            </button>
            <button
              onClick={() => setPanel('guests')}
              className="px-3.5 py-1.5 rounded-lg bg-[#b8842e] hover:bg-[#cf9638] text-[#fffdf5] text-xs font-semibold flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Visiting Heroes</span>
            </button>
            <button
              onClick={() => onOpenCompanion('alchemy')}
              className="px-3.5 py-1.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#effaf2] text-xs font-semibold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Alchemy Pot</span>
            </button>
          </div>
        )}

        {/* Drawer Panel Overlay (solid parchment, zero backdrop-blur) */}
        {panel !== 'none' && (
          <div className="fixed inset-0 z-30 bg-[#120c07]/72 flex items-center justify-center p-4">
            <div className="relative w-full max-w-3xl max-h-[82vh] rounded-2xl bg-[#f7efd9] border-2 border-[#c8963e]/80 shadow-2xl flex flex-col overflow-hidden animate-page-in text-[#2b221a]">
              <div className="flex items-center justify-between gap-3 px-6 py-4 bg-[#efe1c2] border-b border-[#8a6a3b]/30 shrink-0">
                <div>
                  <h2 className="font-display text-2xl font-bold leading-none">
                    {panel === 'shop'
                      ? 'Bakery & Hootique Shop'
                      : panel === 'equip'
                      ? 'Lantern Armory · Gear & Relics'
                      : panel === 'trials'
                      ? 'Solosseum Wave Trials'
                      : panel === 'guests'
                      ? 'Visiting Heroes from Every Realm'
                      : 'The Green Dragon Inn'}
                  </h2>
                  <p className="text-xs text-[#61503b] mt-1">
                    {panel === 'shop'
                      ? `Purse: ${save.guilders} Guilders · Stock up on treats, drops, and legendary relics`
                      : panel === 'equip'
                      ? `Active Gear Bonus: +${equipBonus.atk} ATK · +${equipBonus.def} DEF · +${equipBonus.mag} MAG · +${equipBonus.maxHp} HP · +${equipBonus.maxMp} MP`
                      : panel === 'trials'
                      ? 'Test your party against multi-wave gauntlets for huge Guilder & Drop rewards'
                      : panel === 'guests'
                      ? 'Greet iconic travelers from White Witch, Revenant Kingdom, the 2019 Movie, and Cross Worlds'
                      : 'Warm hearthlight restores your spirits and deepens familiar bonds.'}
                  </p>
                </div>
                <button
                  onClick={() => setPanel('none')}
                  aria-label="Close panel"
                  className="w-9 h-9 rounded-lg bg-[#fffbf0] hover:bg-[#e5d4ae] border border-[#8a6a3b]/35 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {/* SHOP */}
                {panel === 'shop' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {SHOP_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setShopCat(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            shopCat === cat
                              ? 'bg-[#2b2117] text-[#ffefc9] border-[#c8963e]'
                              : 'bg-[#fffaf0] text-[#524331] border-[#8a6a3b]/30 hover:bg-[#efe3c6]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredShop.map((listing) => {
                        const isEquip = listing.kind === 'equipment';
                        const item = !isEquip ? getItemById(listing.targetId) : undefined;
                        const equip = isEquip ? getEquipmentById(listing.targetId) : undefined;
                        const owned = isEquip && save.ownedEquipment.includes(listing.targetId);
                        const qty = !isEquip ? save.inventory[listing.targetId] ?? 0 : 0;
                        const canBuy = !owned && canPurchaseShopItem(save.guilders, listing.price);

                        return (
                          <div
                            key={listing.id}
                            className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                              owned
                                ? 'bg-[#eef6ee] border-[#3d784d]/50'
                                : 'bg-[#fffaf0] border-[#8a6a3b]/30'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: item?.color ?? equip?.color ?? '#c8963e' }}
                                />
                                <span className="font-display font-bold text-sm truncate">
                                  {item?.name ?? equip?.name}
                                </span>
                                {!isEquip && qty > 0 && (
                                  <span className="text-[11px] text-[#7a6342] tabular-nums">
                                    (own {qty})
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#574938] mt-1 leading-snug">
                                {item?.shortDesc ?? equip?.description}
                              </p>
                              {equip && (
                                <div className="text-[10px] font-semibold text-[#2e5538] mt-1">
                                  {equip.atk > 0 ? `+${equip.atk} ATK ` : ''}
                                  {equip.def > 0 ? `+${equip.def} DEF ` : ''}
                                  {equip.mag > 0 ? `+${equip.mag} MAG ` : ''}
                                  {equip.maxHp > 0 ? `+${equip.maxHp} HP ` : ''}
                                  {equip.maxMp > 0 ? `+${equip.maxMp} MP` : ''}
                                </div>
                              )}
                            </div>

                            {owned ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2e5538] shrink-0">
                                <Check className="w-3.5 h-3.5" />
                                Owned
                              </span>
                            ) : (
                              <button
                                disabled={!canBuy}
                                onClick={() => {
                                  sound.playCoin();
                                  onBuyListing(listing.id);
                                  flash(`Bought ${item?.name ?? equip?.name}!`);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#b8842e] hover:bg-[#cf9638] disabled:opacity-40 disabled:cursor-not-allowed text-[#fffdf5] text-xs font-bold whitespace-nowrap shrink-0 tabular-nums"
                              >
                                {listing.price} G
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* EQUIPMENT */}
                {panel === 'equip' && (
                  <div className="space-y-4">
                    {(['weapon', 'armor', 'charm'] as EquipSlot[]).map((slot) => {
                      const options = EQUIPMENT_ITEMS.filter(
                        (e) => e.slot === slot && save.ownedEquipment.includes(e.id)
                      );
                      const activeId = save.equipped[slot];
                      return (
                        <div key={slot} className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#785e38]">
                            {slot === 'weapon' ? 'Wand / Blade' : slot === 'armor' ? 'Shield / Mantle' : 'Heart Charm'}
                          </div>
                          {options.length === 0 ? (
                            <div className="p-3 rounded-xl bg-[#f1e5ca] border border-[#8a6a3b]/25 text-xs text-[#6e5b42]">
                              No {slot} owned yet — visit the <strong>Bakery &amp; Hootique</strong> shop to acquire one!
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {options.map((eq) => {
                                const equipped = activeId === eq.id;
                                return (
                                  <button
                                    key={eq.id}
                                    onClick={() => {
                                      sound.playEquip();
                                      onEquipItem(slot, eq.id);
                                      flash(`Equipped ${eq.name}!`);
                                    }}
                                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                                      equipped
                                        ? 'bg-[#eef6ee] border-[#3d784d]'
                                        : 'bg-[#fffaf0] border-[#8a6a3b]/30 hover:bg-[#fff0cc]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-display font-bold text-sm">{eq.name}</span>
                                      {equipped && (
                                        <span className="text-[11px] font-semibold text-[#2e5538] inline-flex items-center gap-1">
                                          <Check className="w-3.5 h-3.5" />
                                          Equipped
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-[#574938] mt-1">{eq.description}</p>
                                    <div className="text-[11px] font-semibold text-[#8c6421] mt-1.5">
                                      {eq.atk > 0 ? `+${eq.atk} ATK  ` : ''}
                                      {eq.def > 0 ? `+${eq.def} DEF  ` : ''}
                                      {eq.mag > 0 ? `+${eq.mag} MAG  ` : ''}
                                      {eq.maxHp > 0 ? `+${eq.maxHp} HP  ` : ''}
                                      {eq.maxMp > 0 ? `+${eq.maxMp} MP` : ''}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* SOLOSSEUM TRIALS */}
                {panel === 'trials' && (
                  <div className="grid gap-3.5">
                    {SOLOSSEUM_TRIALS.map((trial) => {
                      const cleared = save.trialsCleared.includes(trial.id);
                      const rankBg =
                        trial.rank === 'Gold'
                          ? 'bg-[#d9a232] text-[#281b05]'
                          : trial.rank === 'Silver'
                          ? 'bg-[#7d8d9e] text-[#f5f9fc]'
                          : 'bg-[#a6673a] text-[#fff6ee]';
                      return (
                        <div
                          key={trial.id}
                          className="rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${rankBg}`}>
                                {trial.rank}
                              </span>
                              <span className="font-display text-lg font-bold">{trial.title}</span>
                              {cleared && (
                                <span className="text-[11px] font-semibold text-[#2e5538] inline-flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" />
                                  Won
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#544636] mt-1">{trial.description}</p>
                            <div className="text-[11px] text-[#7a6342] mt-1.5 tabular-nums">
                              {trial.waves.length} Waves · Rec. Lv. {trial.recommendedLv} · Reward:{' '}
                              <strong>{trial.guildReward} G</strong> &amp; {trial.xpReward} XP
                            </div>
                          </div>
                          <button
                            onClick={() => onStartTrial(trial)}
                            className="px-4 py-2.5 rounded-lg bg-[#6e4e96] hover:bg-[#825fb0] text-[#fffaff] text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>Enter Arena</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* INN */}
                {panel === 'inn' && (
                  <div className="text-center py-4 space-y-4">
                    <div className="flex justify-center gap-3">
                      <img
                        src={ASSETS.portraitLinden}
                        alt="Linden"
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover border-2 border-[#c8963e]"
                      />
                      <img
                        src={ASSETS.portraitPip}
                        alt="Pip"
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover border-2 border-[#c8963e]"
                      />
                    </div>
                    <h3 className="font-display text-2xl font-bold">
                      &ldquo;Proper cozy by the hearth, mun!&rdquo;
                    </h3>
                    <p className="text-sm text-[#544636] max-w-md mx-auto leading-relaxed">
                      Linden and the familiars shared warm babana tarts and laughter beside The Green
                      Dragon&apos;s fireplace. Their spirits feel refreshed and ready for the road
                      ahead!
                    </p>
                    <button
                      onClick={() => setPanel('guests')}
                      className="mr-2 px-5 py-2.5 rounded-lg bg-[#b8842e] hover:bg-[#cf9638] text-[#fffdf5] text-xs font-bold"
                    >
                      Meet Visiting Heroes
                    </button>
                    <button
                      onClick={() => setPanel('none')}
                      className="px-5 py-2.5 rounded-lg bg-[#2e5538] hover:bg-[#3a6b47] text-[#fffdf5] text-xs font-bold"
                    >
                      Back to Oakhaven Square
                    </button>
                  </div>
                )}

                {/* VISITING HEROES (FULL IP CROSSOVER SALON) */}
                {panel === 'guests' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {UNIVERSE_CHARACTERS.filter((c) => c.guestGift).map((guest) => {
                      const era = UNIVERSE_ERA_MAP[guest.era];
                      const greeted = save.visitedGuests.includes(guest.id);
                      const gift = guest.guestGift!;
                      const giftItem = getItemById(gift.itemId);
                      return (
                        <div
                          key={guest.id}
                          className="rounded-xl bg-[#fffaf0] border border-[#8a6a3b]/35 p-4 flex flex-col gap-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-base text-[#fffdf5] shrink-0 border-2 border-[#fff3cb] shadow-sm"
                                style={{ backgroundColor: guest.color }}
                              >
                                {guest.name.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-display text-base font-bold leading-tight truncate">
                                  {guest.name}
                                </div>
                                <div
                                  className="text-[10px] font-semibold mt-0.5"
                                  style={{ color: era.color }}
                                >
                                  {era.shortLabel} · {guest.origin}
                                </div>
                              </div>
                            </div>
                            {greeted && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2e5538] shrink-0">
                                <Check className="w-3 h-3" />
                                Met
                              </span>
                            )}
                          </div>
                          <p className="text-xs italic text-[#4c3e2f] leading-snug bg-[#f3e7cb]/70 rounded-lg px-3 py-2 border border-[#8a6a3b]/15">
                            &ldquo;{gift.greeting}&rdquo;
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] text-[#6d5940]">
                              Gift: +{gift.guilders} G &amp; {gift.qty}× {giftItem?.name ?? gift.itemId}
                            </span>
                            <button
                              disabled={greeted}
                              onClick={() => {
                                onGreetGuest(guest.id);
                                sound.playCoin();
                                flash(
                                  `${guest.name} gifted +${gift.guilders} G & ${gift.qty}× ${giftItem?.name ?? gift.itemId}!`
                                );
                              }}
                              className="px-3 py-1.5 rounded-md bg-[#b8842e] hover:bg-[#cf9638] disabled:opacity-45 disabled:cursor-not-allowed text-[#fffdf5] text-[11px] font-semibold whitespace-nowrap shrink-0"
                            >
                              {greeted ? 'Received' : 'Greet & Claim'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
