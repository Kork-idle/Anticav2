import React, { useMemo, useState } from 'react';
import { DragScrollBox } from './DragScrollBox';
import {
  ADDON_DEFS,
  CONFIG,
  Direction,
  EquipSlot,
  MOUNTS,
  OUTFITS,
  OutfitColors,
  RiskMode,
  TargetPriority,
  TIBIA_COLOR_SWATCHES,
  ZoneId,
} from '../game/config';
import { GameEngine, HUDSnapshot } from '../game/engine';
import { SpriteEngine } from '../game/sprites';

export type ActiveModalType =
  | 'none'
  | 'hunts'
  | 'autohunt'
  | 'market'
  | 'npc'
  | 'forge'
  | 'tasks'
  | 'bestiary'
  | 'outfit'
  | 'ios';

interface ModalsProps {
  activeModal: ActiveModalType;
  tasksInitialTab?: 'tasks' | 'ranking';
  outfitInitialTab?: 'outfit' | 'mount' | 'tokens';
  onClose: () => void;
  onOpenTokensShop?: () => void;
  hud: HUDSnapshot;
  engine: GameEngine | null;
}

const RANKING_PEERS = [
  { name: 'Lendaa', vocation: 'Knight', level: 42, xpHour: 18400 },
  { name: 'RaphaelPala', vocation: 'Paladin', level: 31, xpHour: 13200 },
  { name: 'Cannidira', vocation: 'Sorcerer', level: 28, xpHour: 11900 },
  { name: 'Druidinha', vocation: 'Druid', level: 24, xpHour: 9400 },
  { name: 'SuiSeil', vocation: 'Knight', level: 19, xpHour: 6800 },
];

const MARKET_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All Categories' },
  { id: 'armor', label: 'Armors' },
  { id: 'boots', label: 'Boots' },
  { id: 'helmet', label: 'Helmets' },
  { id: 'legs', label: 'Legs' },
  { id: 'accessory', label: 'Rings & Amulets' },
  { id: 'shield', label: 'Shields' },
  { id: 'sword', label: 'Swords' },
  { id: 'axe', label: 'Axes' },
  { id: 'club', label: 'Clubs' },
  { id: 'bow', label: 'Bows & Crossbows' },
  { id: 'wand', label: 'Wands' },
  { id: 'rod', label: 'Rods' },
  { id: 'spellbook', label: 'Spellbooks' },
  { id: 'backpack', label: 'Backpacks' },
  { id: 'ammo', label: 'Ammunition' },
  { id: 'potion', label: 'Potions' },
  { id: 'rune', label: 'Runes' },
  { id: 'material', label: 'Materials & Imbuements' },
  { id: 'loot', label: 'Loot & Valuables' },
  { id: 'currency', label: 'Antica Coins' },
];

const PREVIEW_DIRS: Direction[] = ['down', 'right', 'up', 'left'];

export const Modals: React.FC<ModalsProps> = ({
  activeModal,
  tasksInitialTab = 'tasks',
  outfitInitialTab = 'outfit',
  onClose,
  onOpenTokensShop,
  hud,
  engine,
}) => {
  // Caçadas state
  const [huntTab, setHuntTab] = useState<'hunts' | 'bosses' | 'trainers'>('hunts');
  const [huntSearch, setHuntSearch] = useState('');
  const [dropsZone, setDropsZone] = useState<ZoneId | null>(null);

  // Market Online state (Tibia Market 1:1)
  const [marketView, setMarketView] = useState<'offers' | 'details' | 'my_offers' | 'history'>('offers');
  const [marketCat, setMarketCat] = useState<string>('all');
  const [marketSearch, setMarketSearch] = useState('');
  const [filterLevel, setFilterLevel] = useState(false);
  const [filterVoc, setFilterVoc] = useState(false);
  const [filter1H, setFilter1H] = useState(false);
  const [filter2H, setFilter2H] = useState(false);
  const [filterOwnedOnly, setFilterOwnedOnly] = useState(false);
  const [selectedMarketItemId, setSelectedMarketItemId] = useState<string>('antica_coin');
  const [selectedSellOfferId, setSelectedSellOfferId] = useState<string | null>(null);
  const [selectedBuyOfferId, setSelectedBuyOfferId] = useState<string | null>(null);
  const [selectedMyOfferId, setSelectedMyOfferId] = useState<string | null>(null);
  const [buyAmount, setBuyAmount] = useState<number>(1);
  const [fulfillAmount, setFulfillAmount] = useState<number>(1);
  const [offerKind, setOfferKind] = useState<'sell' | 'buy'>('sell');
  const [offerQty, setOfferQty] = useState<number>(1);
  const [offerUnitPrice, setOfferUnitPrice] = useState<number>(2500);
  const [offerAnonymous, setOfferAnonymous] = useState<boolean>(false);

  // Tasks/Ranking state
  const [taskTab, setTaskTab] = useState<'tasks' | 'ranking'>(tasksInitialTab);

  // Bestiary/Achievements tab state
  const [bestiaryTab, setBestiaryTab] = useState<'bestiary' | 'achievements'>('bestiary');

  // Outfit / Mount / Colors / Antica Coins state
  const [outfitTab, setOutfitTab] = useState<'outfit' | 'mount' | 'tokens'>(outfitInitialTab);
  const [colorPart, setColorPart] = useState<keyof OutfitColors>('body');
  const [previewDir, setPreviewDir] = useState<Direction>('down');
  const [previewShowMount, setPreviewShowMount] = useState<boolean>(false);
  const [outfitSearch, setOutfitSearch] = useState<string>('');
  const [onlyMineOutfits, setOnlyMineOutfits] = useState<boolean>(false);

  // Sync initial tabs when modal opens
  React.useEffect(() => {
    if (activeModal === 'market') {
      setMarketView('offers');
    } else if (activeModal === 'tasks') {
      setTaskTab(tasksInitialTab);
    } else if (activeModal === 'outfit') {
      setOutfitTab(outfitInitialTab);
      setPreviewShowMount(false);
    }
  }, [activeModal, tasksInitialTab, outfitInitialTab]);

  const huntZones = useMemo(() => {
    const list = Object.values(CONFIG.zones).filter((z) => z.id !== 'town');
    if (!huntSearch.trim()) return list;
    const q = huntSearch.toLowerCase();
    return list.filter(
      (z) =>
        z.name.toLowerCase().includes(q) ||
        z.region.toLowerCase().includes(q) ||
        CONFIG.monsters[z.primaryMonster].name.toLowerCase().includes(q),
    );
  }, [huntSearch]);

  const getOwnedCount = (itemId: string): number => {
    if (itemId === 'antica_coin') return hud.tokens;
    return hud.backpack.reduce((acc, s) => (s && s.itemId === itemId ? acc + s.qty : acc), 0);
  };

  const marketCatalogItems = useMemo(() => {
    const q = marketSearch.trim().toLowerCase();
    return Object.values(CONFIG.items)
      .filter((def) => {
        if (def.id === 'gold_coin') return false;
        if (marketCat !== 'all' && def.category !== marketCat) return false;
        if (filterLevel && def.reqLevel && def.reqLevel > hud.level) return false;
        if (filterVoc && def.vocations !== undefined && !def.vocations.includes(hud.vocation)) return false;
        if (
          filter1H &&
          !(def.hands === 1 || (!def.hands && ['sword', 'axe', 'club', 'wand', 'rod', 'shield', 'spellbook'].includes(def.category)))
        ) {
          return false;
        }
        if (filter2H && !(def.hands === 2 || (!def.hands && def.category === 'bow'))) return false;
        if (filterOwnedOnly && getOwnedCount(def.id) <= 0) return false;
        if (q && !def.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [
    marketCat,
    marketSearch,
    filterLevel,
    filterVoc,
    filter1H,
    filter2H,
    filterOwnedOnly,
    hud.level,
    hud.vocation,
    hud.backpack,
    hud.tokens,
  ]);

  const activeMarketItem = useMemo(() => {
    return CONFIG.items[selectedMarketItemId] || marketCatalogItems[0] || CONFIG.items.antica_coin;
  }, [selectedMarketItemId, marketCatalogItems]);

  const itemSellOffers = useMemo(() => {
    return hud.marketOffers
      .filter((o) => (o.kind ?? 'sell') === 'sell' && o.itemId === activeMarketItem.id)
      .sort((a, b) => a.unitPrice - b.unitPrice);
  }, [hud.marketOffers, activeMarketItem.id]);

  const itemBuyOffers = useMemo(() => {
    return hud.marketOffers
      .filter((o) => o.kind === 'buy' && o.itemId === activeMarketItem.id)
      .sort((a, b) => b.unitPrice - a.unitPrice);
  }, [hud.marketOffers, activeMarketItem.id]);

  const activeSellOffer = useMemo(() => {
    return itemSellOffers.find((o) => o.id === selectedSellOfferId) || itemSellOffers[0] || null;
  }, [itemSellOffers, selectedSellOfferId]);

  const activeBuyOffer = useMemo(() => {
    return itemBuyOffers.find((o) => o.id === selectedBuyOfferId) || itemBuyOffers[0] || null;
  }, [itemBuyOffers, selectedBuyOfferId]);

  const mySellOffers = useMemo(
    () => hud.marketOffers.filter((o) => o.isOwn && (o.kind ?? 'sell') === 'sell'),
    [hud.marketOffers],
  );

  const myBuyOffers = useMemo(
    () => hud.marketOffers.filter((o) => o.isOwn && o.kind === 'buy'),
    [hud.marketOffers],
  );

  const sellableBackpack = useMemo(() => {
    return hud.backpack
      .map((slot, idx) => ({ slot, idx, def: slot ? CONFIG.items[slot.itemId] : null }))
      .filter((x) => x.slot && x.def && x.def.id !== 'gold_coin' && (x.def.sellPrice ?? 0) > 0);
  }, [hud.backpack]);

  const rankingRows = useMemo(() => {
    const me = {
      name: hud.playerName,
      vocation: hud.vocationName,
      level: hud.level,
      xpHour: hud.analyzer.xpHour,
      isMe: true,
    };
    return [...RANKING_PEERS.map((r) => ({ ...r, isMe: false })), me].sort(
      (a, b) => b.level - a.level || b.xpHour - a.xpHour,
    );
  }, [hud.playerName, hud.vocationName, hud.level, hud.analyzer.xpHour]);

  const bestiaryCompletedCount = useMemo(() => {
    return CONFIG.bestiary.filter((b) => (hud.bestiaryKills[b.monsterType] || 0) >= b.goal).length;
  }, [hud.bestiaryKills]);

  const maxForgeTier = useMemo(() => {
    return Math.max(0, ...Object.values(hud.equipUpgrades));
  }, [hud.equipUpgrades]);

  return (
    <>
      {/* 1. MODAL CAÇADAS (INSTÂNCIAS / CHEFES / TREINERS) */}
      {activeModal === 'hunts' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[820px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <span className="font-display text-[#fbbf24] text-[12px] sm:text-[13px] truncate">
                Caçadas &amp; Teleporte de Instâncias
              </span>
              <button className="q-btn btn-crimson py-0.5 px-2.5" onClick={onClose}>
                Fechar
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-2 sm:p-2.5 pb-6 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  <button
                    className={`q-btn ${huntTab === 'hunts' ? 'btn-gold' : ''}`}
                    onClick={() => setHuntTab('hunts')}
                  >
                    Caçadas ({huntZones.length})
                  </button>
                  <button
                    className={`q-btn ${huntTab === 'bosses' ? 'btn-gold' : ''}`}
                    onClick={() => setHuntTab('bosses')}
                  >
                    Chefes de Zona
                  </button>
                  <button
                    className={`q-btn ${huntTab === 'trainers' ? 'btn-gold' : ''}`}
                    onClick={() => setHuntTab('trainers')}
                  >
                    Treiners AFK
                  </button>
                </div>

                {huntTab === 'hunts' && (
                  <input
                    type="text"
                    value={huntSearch}
                    onChange={(e) => setHuntSearch(e.target.value)}
                    placeholder="Buscar caçada ou criatura..."
                    className="obsidian-inset px-2.5 py-1 text-[11px] text-[#f5efe6] rounded w-full sm:w-[210px] outline-none focus:border-[#fbbf24]"
                  />
                )}
              </div>

              {huntTab === 'hunts' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {huntZones.map((z) => {
                    const mon = CONFIG.monsters[z.primaryMonster];
                    const isHere = hud.currentZone === z.id;
                    const diffLabel =
                      hud.level >= z.maxLevel + 3
                        ? { text: 'FÁCIL', cls: 'text-[#6ee7b7] border-[#34d399]/40 bg-[#064e3b]/40' }
                        : hud.level + 2 >= z.minLevel
                          ? { text: 'IDEAL', cls: 'text-[#fbbf24] border-[#fbbf24]/50 bg-[#78350f]/40' }
                          : { text: 'PERIGO', cls: 'text-[#fca5a5] border-[#ef4444]/50 bg-[#7f1d1d]/40' };

                    return (
                      <div
                        key={z.id}
                        className={`p-2.5 rounded obsidian-inset flex flex-col gap-2 ${
                          isHere ? 'border-[#fbbf24]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-num text-[#7dd3fc] font-bold">
                            Nível {z.minLevel}–{z.maxLevel}
                          </span>
                          <span className={`px-1.5 py-0.5 border rounded text-[9px] font-bold ${diffLabel.cls}`}>
                            {diffLabel.text}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="w-12 h-12 rounded bg-[#262626] border border-[#121212] flex items-center justify-center shrink-0">
                            <img
                              src={SpriteEngine.getUrl(`${mon.sprite}_down_0`)}
                              alt={mon.name}
                              className="w-10 h-10 object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[12px] text-[#eae6df] truncate">{z.name}</div>
                            <div className="text-[10px] text-[#b8b5ac] truncate">{z.region}</div>
                            <div className="text-[10px] text-[#d6d2c8] mt-0.5">
                              {mon.name} · <span className="text-[#34d399] font-num">{mon.xp} XP</span>
                            </div>
                          </div>
                        </div>

                        {dropsZone === z.id && (
                          <div className="bg-[#262626] border border-[#121212] rounded p-1.5 text-[10px] text-[#d6d2c8]">
                            <div className="text-[#f2da91] font-semibold mb-1">Principais Drops:</div>
                            <div className="flex flex-wrap gap-1">
                              {mon.lootTable.map((lt) => {
                                const it = CONFIG.items[lt.itemId];
                                if (!it) return null;
                                return (
                                  <span key={lt.itemId} className="inline-flex items-center gap-1 bg-[#343434] px-1.5 py-0.5 border border-[#121212]">
                                    <img src={SpriteEngine.getUrl(it.icon)} alt={it.name} className="w-3.5 h-3.5 object-contain" />
                                    <span>{it.name}</span>
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 mt-auto">
                          {isHere ? (
                            <span className="q-btn flex-1 border-[#fbbf24]/50 text-[#fbbf24] justify-center opacity-80 cursor-default">
                              Você está aqui
                            </span>
                          ) : (
                            <button
                              className="q-btn btn-emerald flex-1"
                              onClick={() => {
                                engine?.goToZone(z.id, 0);
                                onClose();
                              }}
                            >
                              Ir
                            </button>
                          )}
                          <button
                            className="q-btn"
                            onClick={() => setDropsZone(dropsZone === z.id ? null : z.id)}
                          >
                            Drops
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {huntTab === 'bosses' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.values(CONFIG.zones)
                    .filter((z) => z.id !== 'town')
                    .map((z) => {
                      const mon = CONFIG.monsters[z.primaryMonster];
                      return (
                        <div key={z.id} className="p-2.5 obsidian-inset flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <img src={SpriteEngine.getUrl(`${mon.sprite}_down_0`)} alt={z.bossName} className="w-10 h-10 object-contain" />
                            <div>
                              <div className="font-bold text-[#fbbf24] text-[12px]">{z.bossName}</div>
                              <div className="text-[10px] text-[#b4a088]">
                                Surge a cada {CONFIG.waves.killsPerWave} abates ou no Subsolo de {z.name} (dropa Baú Dourado)
                              </div>
                            </div>
                          </div>
                          <button
                            className="q-btn btn-gold"
                            onClick={() => {
                              engine?.goToZone(z.id, 0);
                              onClose();
                            }}
                          >
                            Ir à Cave
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}

              {huntTab === 'trainers' && (
                <div className="p-3 obsidian-inset flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={SpriteEngine.getUrl('dummy_down_0')} alt="Boneco de Treino" className="w-12 h-12 object-contain" />
                    <div>
                      <div className="font-bold text-[#fdf6e9] text-[13px]">Arena de Treino AFK — Santuário de Aethel</div>
                      <div className="text-[11px] text-[#cbb89d]">
                        Treine sua habilidade de Combate, Magia e Defesa com segurança 100% sem gastar poções. Ao fechar o jogo, seu herói continua treinando aqui!
                      </div>
                    </div>
                  </div>
                  <button
                    className="q-btn btn-emerald shrink-0"
                    onClick={() => {
                      engine?.returnToTown();
                      onClose();
                    }}
                  >
                    Ir para Cidade Inicial
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-[#1a1c20] text-[11px] text-[#b8b5ac]">
                <span>Clique em &quot;Ir&quot; para teleportar diretamente para a instância selecionada.</span>
                <button
                  className="q-btn"
                  onClick={() => {
                    engine?.returnToTown();
                    onClose();
                  }}
                >
                  Voltar para Cidade Inicial
                </button>
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 2. MODAL CAÇA AUTOMÁTICA (TÁTICAS, RISCO & CURA) */}
      {activeModal === 'autohunt' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[680px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <span className="font-display text-[#f2da91] text-[13px]">Configurações da Caça Automática</span>
              <button className="q-btn btn-crimson py-0.5 px-2" onClick={onClose}>
                Fechar
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-3 pb-6 flex flex-col gap-3 text-[11px]">
              <div className="flex items-center justify-between bg-[#2b2b2b] border border-[#121212] px-3 py-2">
                <div>
                  <span className="text-[#b8b5ac]">Caçada atual: </span>
                  <strong className="text-[#eae6df]">{hud.zoneLabel}</strong>
                </div>
                <button
                  className={`q-btn ${hud.autoHunt ? 'btn-emerald' : 'btn-crimson'}`}
                  onClick={() => engine?.setAutoHunt(!hud.autoHunt)}
                >
                  {hud.autoHunt ? 'Auto-Hunt Ligado' : 'Auto-Hunt Desligado'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Alvos e coleta */}
                <div className="p-2.5 obsidian-inset flex flex-col gap-2">
                  <div className="font-bold text-[#f2da91] text-[11px] uppercase tracking-wider">Alvos e Coleta</div>
                  <label className="flex items-center justify-between gap-2">
                    <span className="text-[#d6d2c8]">Prioridade do alvo</span>
                    <select
                      className="tibia-input px-2 py-1 text-[#eae6df]"
                      value={hud.targetPriority}
                      onChange={(e) =>
                        engine?.updateAutoHuntConfig({ targetPriority: e.target.value as TargetPriority })
                      }
                    >
                      <option value="nearest">Mais perto</option>
                      <option value="lowest_hp">Menor HP</option>
                      <option value="highest_xp">Maior XP</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#d6d2c8]">
                    <input
                      type="checkbox"
                      checked={hud.retaliate}
                      onChange={(e) => engine?.updateAutoHuntConfig({ retaliate: e.target.checked })}
                      className="accent-[#f2da91]"
                    />
                    <span>Revidar quem me atacar</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#d6d2c8]">
                    <input
                      type="checkbox"
                      checked={hud.autoLoot}
                      onChange={(e) => engine?.updateAutoHuntConfig({ autoLoot: e.target.checked })}
                      className="accent-[#f2da91]"
                    />
                    <span>Coletar loot, ouro e baús automaticamente</span>
                  </label>
                </div>

                {/* Movimentação e distância */}
                <div className="p-2.5 obsidian-inset flex flex-col gap-2">
                  <div className="font-bold text-[#38bdf8] text-[11px] uppercase tracking-wider">Movimentação &amp; Cura</div>
                  <label className="flex items-center gap-2 cursor-pointer text-[#d6d2c8]">
                    <input
                      type="checkbox"
                      checked={hud.keepDistance}
                      onChange={(e) => engine?.updateAutoHuntConfig({ keepDistance: e.target.checked })}
                      className="accent-[#38bdf8]"
                    />
                    <span>Manter distância (arqueiro/mago)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#d6d2c8]">
                    <input
                      type="checkbox"
                      checked={hud.autoRotate}
                      onChange={(e) => engine?.updateAutoHuntConfig({ autoRotate: e.target.checked })}
                      className="accent-[#34d399]"
                    />
                    <span>Rotação automática de magias F1–F12</span>
                  </label>
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="flex justify-between text-[#b8b5ac]">
                      <span>Usar cura abaixo de</span>
                      <strong className="font-num text-[#6ee7b7]">{hud.healHpPct}% HP</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={90}
                      value={hud.healHpPct}
                      onChange={(e) => engine?.updateAutoHuntConfig({ healHpPct: Number(e.target.value) })}
                      className="accent-[#34d399]"
                    />
                    <div className="flex justify-between text-[#b8b5ac]">
                      <span>Usar poção de mana abaixo de</span>
                      <strong className="font-num text-[#7dd3fc]">{hud.healMpPct}% MP</strong>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={85}
                      value={hud.healMpPct}
                      onChange={(e) => engine?.updateAutoHuntConfig({ healMpPct: Number(e.target.value) })}
                      className="accent-[#38bdf8]"
                    />
                  </div>
                </div>
              </div>

              {/* Risco e ataques */}
              <div className="p-2.5 obsidian-inset flex flex-col gap-2">
                <div className="font-bold text-[#f2da91] text-[11px] uppercase tracking-wider">Perfil de Risco &amp; Lure</div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'conservative', label: 'Conservador (+12% cura)' },
                      { id: 'balanced', label: 'Equilibrado (Padrão)' },
                      { id: 'aggressive', label: 'Agressivo (+Área / -12% cura)' },
                    ] as Array<{ id: RiskMode; label: string }>
                  ).map((rm) => (
                    <button
                      key={rm.id}
                      className={`q-btn ${hud.riskMode === rm.id ? 'btn-gold' : ''}`}
                      onClick={() => engine?.updateAutoHuntConfig({ riskMode: rm.id })}
                    >
                      {rm.label}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-[#b8b5ac]">
                  Com a aba minimizada ou em segundo plano, sua caça continua simulando poções, XP, ouro e bestiário em tempo real.
                </p>
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 3. MODAL MARKET ONLINE CLÁSSICO (1:1 TIBIA MARKET) */}
      {activeModal === 'market' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-1 sm:p-2 px-safe">
          <div className="w-full max-w-[780px] max-h-[94dvh] flex flex-col overflow-hidden tibia-window">
            <div className="tibia-titlebar !justify-center relative !py-[3px] shrink-0">
              <span className="text-[11.5px] font-bold text-[#e6e6e6] tracking-wide">
                {marketView === 'my_offers'
                  ? 'My Offers'
                  : marketView === 'history'
                    ? 'Offer History'
                    : 'Market'}
              </span>
              <button
                onClick={onClose}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#464646] border border-[#121212] flex items-center justify-center text-[10px] text-[#dcdcdc] hover:bg-[#6e3232]"
                aria-label="Close Market"
              >
                ✕
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-2 pb-4 flex flex-col gap-2">
              {(marketView === 'offers' || marketView === 'details') && (
                <div className="grid grid-cols-1 sm:grid-cols-[186px_1fr] gap-2">
                  {/* COLUNA ESQUERDA: CATEGORIAS + LEVEL/VOC/1H/2H + LOCKER + ITEMS + SEARCH */}
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <DragScrollBox className="tibia-recessed h-[104px] p-[2px]">
                      {MARKET_CATEGORIES.map((c) => {
                        const sel = marketCat === c.id;
                        return (
                          <button
                            key={c.id}
                            onClick={() => setMarketCat(c.id)}
                            className={`w-full text-left px-1.5 py-[1px] text-[10.5px] leading-tight block ${
                              sel
                                ? 'bg-[#545454] text-white font-bold'
                                : 'text-[#cfcfcf] hover:bg-[#3a3a3a]'
                            }`}
                          >
                            {c.label}
                          </button>
                        );
                      })}
                    </DragScrollBox>

                    <div className="grid grid-cols-4 gap-[3px]">
                      <button
                        className={`q-btn !px-0 !py-[2px] text-[9.5px] ${filterLevel ? 'btn-gold' : ''}`}
                        onClick={() => setFilterLevel((v) => !v)}
                      >
                        Level
                      </button>
                      <button
                        className={`q-btn !px-0 !py-[2px] text-[9.5px] ${filterVoc ? 'btn-gold' : ''}`}
                        onClick={() => setFilterVoc((v) => !v)}
                      >
                        Voc.
                      </button>
                      <button
                        className={`q-btn !px-0 !py-[2px] text-[9.5px] ${filter1H ? 'btn-gold' : ''}`}
                        onClick={() => {
                          setFilter1H((v) => !v);
                          if (!filter1H) setFilter2H(false);
                        }}
                      >
                        1H
                      </button>
                      <button
                        className={`q-btn !px-0 !py-[2px] text-[9.5px] ${filter2H ? 'btn-gold' : ''}`}
                        onClick={() => {
                          setFilter2H((v) => !v);
                          if (!filter2H) setFilter1H(false);
                        }}
                      >
                        2H
                      </button>
                    </div>

                    <label className="flex items-center gap-1.5 text-[10.5px] text-[#dcdcdc] cursor-pointer px-0.5">
                      <input
                        type="checkbox"
                        checked={filterOwnedOnly}
                        onChange={(e) => setFilterOwnedOnly(e.target.checked)}
                        className="accent-[#e8cf7d]"
                      />
                      <span>Show Locker only</span>
                    </label>

                    <div className="text-[10.5px] text-[#dcdcdc] leading-none pt-0.5">Items:</div>
                    <DragScrollBox className="tibia-recessed h-[168px] sm:h-[208px] divide-y divide-[#1a1a1a]">
                      {marketCatalogItems.map((def) => {
                        const owned = getOwnedCount(def.id);
                        const selected = activeMarketItem.id === def.id;
                        return (
                          <button
                            key={def.id}
                            onClick={() => {
                              setSelectedMarketItemId(def.id);
                              setSelectedSellOfferId(null);
                              setSelectedBuyOfferId(null);
                              setBuyAmount(1);
                              setFulfillAmount(1);
                              setOfferQty(1);
                              setOfferUnitPrice(
                                def.id === 'antica_coin'
                                  ? 2500
                                  : Math.max(10, Math.round((def.sellPrice || def.buyPrice || 30) * 1.4)),
                              );
                            }}
                            className={`w-full flex items-center gap-1.5 px-1 py-[2px] text-left ${
                              selected
                                ? 'bg-[#545454] text-white font-bold'
                                : owned > 0
                                  ? 'text-[#e2e2e2] hover:bg-[#383838]'
                                  : 'text-[#8c8c8c] hover:bg-[#343434]'
                            }`}
                          >
                            <div className="relative w-[26px] h-[26px] bg-[#242424] border border-[#121212] flex items-center justify-center shrink-0">
                              <img
                                src={SpriteEngine.getUrl(def.icon)}
                                alt={def.name}
                                referrerPolicy="no-referrer"
                                className="w-[20px] h-[20px] object-contain pixelated"
                              />
                              <span className="absolute bottom-0 right-[1px] text-[8px] font-num text-[#e6e6e6] leading-none drop-shadow-[0_1px_1px_#000]">
                                {owned}
                              </span>
                            </div>
                            <span className="text-[10.5px] truncate">{def.name}</span>
                          </button>
                        );
                      })}
                      {marketCatalogItems.length === 0 && (
                        <div className="p-3 text-center text-[10px] text-[#8f8f8f]">No items found.</div>
                      )}
                    </DragScrollBox>

                    {/* Ícone Selecionado + Search */}
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <div className="relative w-[34px] h-[34px] rpg-slot flex items-center justify-center shrink-0">
                        <img
                          src={SpriteEngine.getUrl(activeMarketItem.icon)}
                          alt={activeMarketItem.name}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 object-contain pixelated"
                        />
                        <span className="absolute bottom-0 right-[2px] text-[8.5px] font-num font-bold text-white leading-none drop-shadow-[0_1px_1px_#000]">
                          {getOwnedCount(activeMarketItem.id)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span className="text-[10px] text-[#dcdcdc] leading-none">Search:</span>
                        <div className="flex items-center gap-0.5">
                          <input
                            type="text"
                            value={marketSearch}
                            onChange={(e) => setMarketSearch(e.target.value)}
                            placeholder="Type to search"
                            className="tibia-input flex-1 min-w-0 px-1.5 py-[2px] text-[10px]"
                          />
                          <button
                            className="q-btn !py-[2px] !px-1.5 text-[9.5px]"
                            onClick={() => setMarketSearch('')}
                            aria-label="Clear search"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* COLUNA DIREITA: OFFERS OU DETAILS */}
                  {marketView === 'offers' ? (
                    <div className="flex flex-col gap-2 min-w-0">
                      {/* SELL OFFERS */}
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                          <span className="text-[#e2e2e2]">Sell Offers:</span>
                          <div className="flex items-center gap-1.5 font-num flex-wrap">
                            <span className="text-[#d2d2d2]">Amount:</span>
                            <span className="w-5 text-right text-white">{activeSellOffer ? buyAmount : 0}</span>
                            <input
                              type="range"
                              min={1}
                              max={Math.max(1, activeSellOffer?.qty || 1)}
                              disabled={!activeSellOffer}
                              value={activeSellOffer ? buyAmount : 1}
                              onChange={(e) => setBuyAmount(Number(e.target.value) || 1)}
                              className="w-20 sm:w-28 h-2.5 accent-[#7a7a7a] cursor-pointer"
                            />
                            <span className="text-[#e2e2e2]">
                              Total:{' '}
                              <strong className="text-[#f2da91]">
                                {((activeSellOffer?.unitPrice || 0) * (activeSellOffer ? buyAmount : 0)).toLocaleString('pt-BR')}
                              </strong>{' '}
                              <span className="inline-block w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108] align-middle" />
                            </span>
                            <button
                              className="q-btn !py-[2px] !px-2 text-[10px]"
                              disabled={!activeSellOffer || activeSellOffer.isOwn}
                              onClick={() => {
                                if (activeSellOffer) {
                                  engine?.buyMarketOffer(activeSellOffer.id, buyAmount);
                                  setBuyAmount(1);
                                }
                              }}
                            >
                              Accept
                            </button>
                          </div>
                        </div>

                        <div className="tibia-recessed overflow-hidden">
                          <div className="grid grid-cols-[1.2fr_52px_74px_80px_1fr] bg-[#3b3b3b] text-[10px] font-bold text-[#e2e2e2] border-b border-[#141414] divide-x divide-[#141414]">
                            <span className="px-1.5 py-[2px]">Name</span>
                            <span className="px-1.5 py-[2px] text-right">Amount</span>
                            <span className="px-1.5 py-[2px] text-right">Piece Price</span>
                            <span className="px-1.5 py-[2px] text-right">Total Price</span>
                            <span className="px-1.5 py-[2px] text-right">Ends At</span>
                          </div>
                          <DragScrollBox className="h-[112px]">
                            {itemSellOffers.map((offer, i) => {
                              const sel = activeSellOffer?.id === offer.id;
                              const total = offer.qty * offer.unitPrice;
                              const cantAfford = hud.gold < offer.unitPrice;
                              return (
                                <button
                                  key={offer.id}
                                  onClick={() => {
                                    setSelectedSellOfferId(offer.id);
                                    setBuyAmount(1);
                                  }}
                                  className={`w-full grid grid-cols-[1.2fr_52px_74px_80px_1fr] text-[10px] text-left items-center divide-x divide-[#222222] ${
                                    sel
                                      ? 'bg-[#545454] text-white font-bold'
                                      : i % 2 === 0
                                        ? `bg-[#2b2b2b] hover:bg-[#3a3a3a] ${cantAfford ? 'text-[#d96c6c]' : 'text-[#dcdcdc]'}`
                                        : `bg-[#313131] hover:bg-[#3a3a3a] ${cantAfford ? 'text-[#d96c6c]' : 'text-[#dcdcdc]'}`
                                  }`}
                                >
                                  <span className="px-1.5 py-[2px] truncate">
                                    {offer.anonymous ? 'Anonymous' : offer.seller}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num">{offer.qty}</span>
                                  <span className="px-1.5 py-[2px] text-right font-num">
                                    {offer.unitPrice.toLocaleString('pt-BR')}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num">
                                    {total.toLocaleString('pt-BR')}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num text-[9.5px] truncate">
                                    {offer.expiresLabel}
                                  </span>
                                </button>
                              );
                            })}
                            {itemSellOffers.length === 0 && (
                              <div className="p-3 text-center text-[10px] text-[#8a8a8a]">No sell offers.</div>
                            )}
                          </DragScrollBox>
                        </div>
                      </div>

                      {/* BUY OFFERS */}
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                          <span className="text-[#e2e2e2]">Buy Offers:</span>
                          <div className="flex items-center gap-1.5 font-num flex-wrap">
                            <span className="text-[#d2d2d2]">Amount:</span>
                            <span className="w-5 text-right text-white">
                              {activeBuyOffer && getOwnedCount(activeMarketItem.id) > 0 ? fulfillAmount : 0}
                            </span>
                            <input
                              type="range"
                              min={1}
                              max={Math.max(1, Math.min(activeBuyOffer?.qty || 1, Math.max(1, getOwnedCount(activeMarketItem.id))))}
                              disabled={!activeBuyOffer || getOwnedCount(activeMarketItem.id) <= 0}
                              value={fulfillAmount}
                              onChange={(e) => setFulfillAmount(Number(e.target.value) || 1)}
                              className="w-20 sm:w-28 h-2.5 accent-[#7a7a7a] cursor-pointer"
                            />
                            <span className="text-[#e2e2e2]">
                              Total:{' '}
                              <strong className="text-[#f2da91]">
                                {(
                                  (activeBuyOffer?.unitPrice || 0) *
                                  (activeBuyOffer && getOwnedCount(activeMarketItem.id) > 0 ? fulfillAmount : 0)
                                ).toLocaleString('pt-BR')}
                              </strong>{' '}
                              <span className="inline-block w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108] align-middle" />
                            </span>
                            <button
                              className="q-btn !py-[2px] !px-2 text-[10px]"
                              disabled={!activeBuyOffer || activeBuyOffer.isOwn || getOwnedCount(activeMarketItem.id) <= 0}
                              onClick={() => {
                                if (activeBuyOffer) {
                                  engine?.fulfillBuyOffer(activeBuyOffer.id, fulfillAmount);
                                  setFulfillAmount(1);
                                }
                              }}
                            >
                              Accept
                            </button>
                          </div>
                        </div>

                        <div className="tibia-recessed overflow-hidden">
                          <div className="grid grid-cols-[1.2fr_52px_74px_80px_1fr] bg-[#3b3b3b] text-[10px] font-bold text-[#e2e2e2] border-b border-[#141414] divide-x divide-[#141414]">
                            <span className="px-1.5 py-[2px]">Name</span>
                            <span className="px-1.5 py-[2px] text-right">Amount</span>
                            <span className="px-1.5 py-[2px] text-right">Piece Price</span>
                            <span className="px-1.5 py-[2px] text-right">Total Price</span>
                            <span className="px-1.5 py-[2px] text-right">Ends At</span>
                          </div>
                          <DragScrollBox className="h-[112px]">
                            {itemBuyOffers.map((offer, i) => {
                              const sel = activeBuyOffer?.id === offer.id;
                              const total = offer.qty * offer.unitPrice;
                              const lackingItem = getOwnedCount(activeMarketItem.id) <= 0;
                              return (
                                <button
                                  key={offer.id}
                                  onClick={() => {
                                    setSelectedBuyOfferId(offer.id);
                                    setFulfillAmount(1);
                                  }}
                                  className={`w-full grid grid-cols-[1.2fr_52px_74px_80px_1fr] text-[10px] text-left items-center divide-x divide-[#222222] ${
                                    sel
                                      ? 'bg-[#545454] text-white font-bold'
                                      : i % 2 === 0
                                        ? `bg-[#2b2b2b] hover:bg-[#3a3a3a] ${lackingItem ? 'text-[#d96c6c]' : 'text-[#dcdcdc]'}`
                                        : `bg-[#313131] hover:bg-[#3a3a3a] ${lackingItem ? 'text-[#d96c6c]' : 'text-[#dcdcdc]'}`
                                  }`}
                                >
                                  <span className="px-1.5 py-[2px] truncate">
                                    {offer.anonymous ? 'Anonymous' : offer.seller}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num">{offer.qty}</span>
                                  <span className="px-1.5 py-[2px] text-right font-num">
                                    {offer.unitPrice.toLocaleString('pt-BR')}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num">
                                    {total.toLocaleString('pt-BR')}
                                  </span>
                                  <span className="px-1.5 py-[2px] text-right font-num text-[9.5px] truncate">
                                    {offer.expiresLabel}
                                  </span>
                                </button>
                              );
                            })}
                            {itemBuyOffers.length === 0 && (
                              <div className="p-3 text-center text-[10px] text-[#8a8a8a]">No buy offers.</div>
                            )}
                          </DragScrollBox>
                        </div>
                      </div>

                      {/* CREATE OFFER */}
                      <div className="flex flex-col gap-1 pt-0.5 text-[10.5px]">
                        <div className="text-[#e2e2e2]">Create Offer:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-[66px_1fr_175px] gap-2 items-center">
                          <div className="flex sm:flex-col gap-3 sm:gap-1">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                name="mk_kind"
                                checked={offerKind === 'sell'}
                                onChange={() => setOfferKind('sell')}
                                className="accent-[#e8cf7d]"
                              />
                              <span>Sell</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                name="mk_kind"
                                checked={offerKind === 'buy'}
                                onChange={() => setOfferKind('buy')}
                                className="accent-[#e8cf7d]"
                              />
                              <span>Buy</span>
                            </label>
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#dcdcdc]">Amount: {offerQty}</span>
                              <input
                                type="range"
                                min={1}
                                max={offerKind === 'sell' ? Math.max(1, getOwnedCount(activeMarketItem.id)) : 100}
                                value={offerQty}
                                onChange={(e) => setOfferQty(Math.max(1, Number(e.target.value) || 1))}
                                className="flex-1 max-w-[140px] h-2.5 accent-[#7a7a7a] cursor-pointer"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#dcdcdc] shrink-0">Piece Price:</span>
                              <div className="flex items-center gap-1 flex-1 max-w-[140px] tibia-input px-1.5 py-[1px]">
                                <input
                                  type="number"
                                  min={1}
                                  value={offerUnitPrice}
                                  onChange={(e) => setOfferUnitPrice(Math.max(1, Number(e.target.value) || 1))}
                                  className="w-full bg-transparent outline-none font-num text-right text-[#e8e8e8] text-[10.5px]"
                                />
                                <span className="w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108] shrink-0" />
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-0.5 font-num text-[10px]">
                            {(() => {
                              const gross = offerQty * offerUnitPrice;
                              const fee = Math.max(1, Math.round(gross * 0.02));
                              const net = offerKind === 'sell' ? Math.max(0, gross - fee) : gross + fee;
                              return (
                                <>
                                  <div className="flex justify-between">
                                    <span className="text-[#c8c8c8]">Gross {offerKind === 'sell' ? 'Profit' : 'Cost'}:</span>
                                    <span>
                                      {gross.toLocaleString('pt-BR')}{' '}
                                      <span className="inline-block w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108]" />
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[#c8c8c8]">Fee:</span>
                                    <span>
                                      {fee.toLocaleString('pt-BR')}{' '}
                                      <span className="inline-block w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108]" />
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-bold text-[#e2e2e2]">
                                    <span>Total {offerKind === 'sell' ? 'Profit' : 'Cost'}:</span>
                                    <span>
                                      {net.toLocaleString('pt-BR')}{' '}
                                      <span className="inline-block w-2 h-2 rounded-full bg-[#fbbf24] border border-[#5c4108]" />
                                    </span>
                                  </div>
                                </>
                              );
                            })()}
                            <div className="flex items-center justify-end gap-2 pt-0.5 font-sans">
                              <label className="flex items-center gap-1 cursor-pointer text-[10px]">
                                <input
                                  type="checkbox"
                                  checked={offerAnonymous}
                                  onChange={(e) => setOfferAnonymous(e.target.checked)}
                                  className="accent-[#e8cf7d]"
                                />
                                <span>Anonymous</span>
                              </label>
                              <button
                                className="q-btn !py-[2px] !px-2.5 text-[10px]"
                                disabled={offerKind === 'sell' && getOwnedCount(activeMarketItem.id) <= 0}
                                onClick={() => {
                                  engine?.createMarketOrder(
                                    offerKind,
                                    activeMarketItem.id,
                                    offerQty,
                                    offerUnitPrice,
                                    offerAnonymous,
                                  );
                                }}
                              >
                                Create
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* VIEW DETAILS */
                    <div className="flex flex-col gap-2 min-w-0">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10.5px] text-[#e2e2e2]">Details:</span>
                        <DragScrollBox className="tibia-recessed p-2.5 h-[148px] text-[10.5px] space-y-1 text-[#dcdcdc]">
                          {activeMarketItem.atk ? <div>Attack: {activeMarketItem.atk}</div> : null}
                          {activeMarketItem.def ? <div>Defence: {activeMarketItem.def}</div> : null}
                          {activeMarketItem.speed ? <div>Speed: +{activeMarketItem.speed}%</div> : null}
                          {activeMarketItem.reqLevel ? <div>Required Level: {activeMarketItem.reqLevel}</div> : null}
                          {activeMarketItem.vocations !== undefined ? (
                            <div>
                              Vocation:{' '}
                              {activeMarketItem.vocationLabel ||
                                (activeMarketItem.vocations.length > 0
                                  ? activeMarketItem.vocations.map((v) => CONFIG.vocations[v].name).join(', ')
                                  : 'Restrita')}
                            </div>
                          ) : null}
                          <div>NPC Value: {activeMarketItem.sellPrice.toLocaleString('pt-BR')} gp</div>
                          <div>Rarity: {activeMarketItem.rarity}</div>
                          {activeMarketItem.desc && <div>Description: {activeMarketItem.desc}</div>}
                        </DragScrollBox>
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10.5px] text-[#e2e2e2]">Statistics:</span>
                        <DragScrollBox className="tibia-recessed p-2.5 h-[168px] text-[10.5px] space-y-1.5 text-[#dcdcdc] font-num">
                          {(() => {
                            const buyPrices = itemBuyOffers.map((o) => o.unitPrice);
                            const sellPrices = itemSellOffers.map((o) => o.unitPrice);
                            const avg = (arr: number[]) =>
                              arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
                            return (
                              <>
                                <div>
                                  <div className="text-[#e6e6e6]">Buy Offers:</div>
                                  <div className="pl-3 space-y-0.5 text-[#cfcfcf]">
                                    <div>Number of Offers: {itemBuyOffers.length}</div>
                                    <div>Highest Price: {buyPrices.length ? `${Math.max(...buyPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                    <div>Average Price: {buyPrices.length ? `${avg(buyPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                    <div>Lowest Price: {buyPrices.length ? `${Math.min(...buyPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[#e6e6e6]">Sell Offers:</div>
                                  <div className="pl-3 space-y-0.5 text-[#cfcfcf]">
                                    <div>Number of Offers: {itemSellOffers.length}</div>
                                    <div>Highest Price: {sellPrices.length ? `${Math.max(...sellPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                    <div>Average Price: {sellPrices.length ? `${avg(sellPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                    <div>Lowest Price: {sellPrices.length ? `${Math.min(...sellPrices).toLocaleString('pt-BR')} gold` : '—'}</div>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </DragScrollBox>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MY OFFERS VIEW (1:1 FULL WIDTH) */}
              {marketView === 'my_offers' && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] text-[#e2e2e2]">Sell Offers ({mySellOffers.length}):</span>
                    <button
                      className="q-btn !py-[2px] !px-2 text-[10px]"
                      disabled={!mySellOffers.some((o) => o.id === selectedMyOfferId)}
                      onClick={() => {
                        if (selectedMyOfferId) {
                          engine?.cancelMarketOffer(selectedMyOfferId);
                          setSelectedMyOfferId(null);
                        }
                      }}
                    >
                      Cancel Offer
                    </button>
                  </div>
                  <div className="tibia-recessed overflow-hidden">
                    <div className="grid grid-cols-[1.5fr_65px_85px_95px_1fr] bg-[#3b3b3b] text-[10px] font-bold border-b border-[#141414] divide-x divide-[#141414]">
                      <span className="px-2 py-[2px]">Item</span>
                      <span className="px-2 py-[2px] text-right">Amount</span>
                      <span className="px-2 py-[2px] text-right">Piece Price</span>
                      <span className="px-2 py-[2px] text-right">Total Price</span>
                      <span className="px-2 py-[2px] text-right">Ends At</span>
                    </div>
                    <DragScrollBox className="h-[145px]">
                      {mySellOffers.map((o, i) => {
                        const def = CONFIG.items[o.itemId];
                        const sel = selectedMyOfferId === o.id;
                        return (
                          <button
                            key={o.id}
                            onClick={() => setSelectedMyOfferId(o.id)}
                            className={`w-full grid grid-cols-[1.5fr_65px_85px_95px_1fr] text-[10px] text-left divide-x divide-[#222222] ${
                              sel ? 'bg-[#545454] text-white font-bold' : i % 2 === 0 ? 'bg-[#2b2b2b]' : 'bg-[#313131]'
                            }`}
                          >
                            <span className="px-2 py-[2px] truncate">{def?.name || o.itemId}</span>
                            <span className="px-2 py-[2px] text-right font-num">{o.qty}</span>
                            <span className="px-2 py-[2px] text-right font-num">{o.unitPrice.toLocaleString('pt-BR')}</span>
                            <span className="px-2 py-[2px] text-right font-num">{(o.qty * o.unitPrice).toLocaleString('pt-BR')}</span>
                            <span className="px-2 py-[2px] text-right font-num text-[#b4b4b4]">{o.expiresLabel}</span>
                          </button>
                        );
                      })}
                      {mySellOffers.length === 0 && (
                        <div className="p-4 text-center text-[10px] text-[#8a8a8a]">No active sell offers.</div>
                      )}
                    </DragScrollBox>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10.5px] text-[#e2e2e2]">Buy Offers ({myBuyOffers.length}):</span>
                    <button
                      className="q-btn !py-[2px] !px-2 text-[10px]"
                      disabled={!myBuyOffers.some((o) => o.id === selectedMyOfferId)}
                      onClick={() => {
                        if (selectedMyOfferId) {
                          engine?.cancelMarketOffer(selectedMyOfferId);
                          setSelectedMyOfferId(null);
                        }
                      }}
                    >
                      Cancel Offer
                    </button>
                  </div>
                  <div className="tibia-recessed overflow-hidden">
                    <div className="grid grid-cols-[1.5fr_65px_85px_95px_1fr] bg-[#3b3b3b] text-[10px] font-bold border-b border-[#141414] divide-x divide-[#141414]">
                      <span className="px-2 py-[2px]">Item</span>
                      <span className="px-2 py-[2px] text-right">Amount</span>
                      <span className="px-2 py-[2px] text-right">Piece Price</span>
                      <span className="px-2 py-[2px] text-right">Total Price</span>
                      <span className="px-2 py-[2px] text-right">Ends At</span>
                    </div>
                    <DragScrollBox className="h-[145px]">
                      {myBuyOffers.map((o, i) => {
                        const def = CONFIG.items[o.itemId];
                        const sel = selectedMyOfferId === o.id;
                        return (
                          <button
                            key={o.id}
                            onClick={() => setSelectedMyOfferId(o.id)}
                            className={`w-full grid grid-cols-[1.5fr_65px_85px_95px_1fr] text-[10px] text-left divide-x divide-[#222222] ${
                              sel ? 'bg-[#545454] text-white font-bold' : i % 2 === 0 ? 'bg-[#2b2b2b]' : 'bg-[#313131]'
                            }`}
                          >
                            <span className="px-2 py-[2px] truncate">{def?.name || o.itemId}</span>
                            <span className="px-2 py-[2px] text-right font-num">{o.qty}</span>
                            <span className="px-2 py-[2px] text-right font-num">{o.unitPrice.toLocaleString('pt-BR')}</span>
                            <span className="px-2 py-[2px] text-right font-num">{(o.qty * o.unitPrice).toLocaleString('pt-BR')}</span>
                            <span className="px-2 py-[2px] text-right font-num text-[#b4b4b4]">{o.expiresLabel}</span>
                          </button>
                        );
                      })}
                      {myBuyOffers.length === 0 && (
                        <div className="p-4 text-center text-[10px] text-[#8a8a8a]">No active buy offers.</div>
                      )}
                    </DragScrollBox>
                  </div>
                </div>
              )}

              {/* OFFER HISTORY VIEW (1:1 FULL WIDTH) */}
              {marketView === 'history' && (
                <div className="flex flex-col gap-2">
                  {(['sell', 'buy'] as const).map((hKind) => {
                    const rows = hud.marketHistory.filter((h) => h.kind === hKind);
                    return (
                      <div key={hKind} className="flex flex-col gap-0.5">
                        <span className="text-[10.5px] text-[#e2e2e2]">
                          {hKind === 'sell' ? `Sell Offers (${rows.length}):` : `Buy Offers (${rows.length}):`}
                        </span>
                        <div className="tibia-recessed overflow-hidden">
                          <div className="grid grid-cols-[1.4fr_55px_80px_85px_1.2fr_75px] bg-[#3b3b3b] text-[10px] font-bold border-b border-[#141414] divide-x divide-[#141414]">
                            <span className="px-2 py-[2px]">Item</span>
                            <span className="px-2 py-[2px] text-right">Amount</span>
                            <span className="px-2 py-[2px] text-right">Piece Price</span>
                            <span className="px-2 py-[2px] text-right">Total Price</span>
                            <span className="px-2 py-[2px] text-right">Ended At</span>
                            <span className="px-2 py-[2px] text-right">Status</span>
                          </div>
                          <DragScrollBox className="h-[145px]">
                            {rows.map((h, i) => {
                              const def = CONFIG.items[h.itemId];
                              return (
                                <div
                                  key={h.id}
                                  className={`grid grid-cols-[1.4fr_55px_80px_85px_1.2fr_75px] text-[10px] divide-x divide-[#222222] ${
                                    i % 2 === 0 ? 'bg-[#2b2b2b]' : 'bg-[#313131]'
                                  }`}
                                >
                                  <span className="px-2 py-[2px] truncate font-semibold">{def?.name || h.itemId}</span>
                                  <span className="px-2 py-[2px] text-right font-num">{h.qty}</span>
                                  <span className="px-2 py-[2px] text-right font-num">{h.unitPrice.toLocaleString('pt-BR')}</span>
                                  <span className="px-2 py-[2px] text-right font-num">{(h.qty * h.unitPrice).toLocaleString('pt-BR')}</span>
                                  <span className="px-2 py-[2px] text-right font-num text-[9.5px] text-[#b4b4b4] truncate">{h.endedAt}</span>
                                  <span
                                    className={`px-2 py-[2px] text-right ${
                                      h.status === 'sold' || h.status === 'bought'
                                        ? 'text-[#dcdcdc]'
                                        : 'text-[#b4b4b4]'
                                    }`}
                                  >
                                    {h.status}
                                  </span>
                                </div>
                              );
                            })}
                            {rows.length === 0 && (
                              <div className="p-4 text-center text-[10px] text-[#8a8a8a]">No offer history.</div>
                            )}
                          </DragScrollBox>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* RODAPÉ CLÁSSICO 1:1 DO TIBIA MARKET */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#141414]">
                <div className="flex items-center gap-1 flex-wrap">
                  <div className="tibia-recessed px-2 py-[2px] font-num text-[10.5px] flex items-center gap-1.5 min-w-[92px] justify-end">
                    <span className="text-[#e6e6e6]">{hud.gold.toLocaleString('pt-BR')}</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24] border border-[#5c4108] inline-block" />
                  </div>
                  <div className="tibia-recessed px-2 py-[2px] font-num text-[10.5px] flex items-center gap-1.5 min-w-[74px] justify-end">
                    <span className="text-[#e6e6e6]">{hud.tokens.toLocaleString('pt-BR')}</span>
                    <span className="px-[3px] rounded-full bg-[#36567a] border border-[#8ec8e8] text-[8px] font-bold text-[#e2e2e2]">
                      AC
                    </span>
                  </div>
                  <button
                    className="q-btn btn-emerald !py-[2px] !px-2.5 text-[10px]"
                    onClick={() => {
                      if (onOpenTokensShop) onOpenTokensShop();
                    }}
                  >
                    Get
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  {marketView === 'my_offers' || marketView === 'history' ? (
                    <>
                      <button
                        className={`q-btn !py-[2px] !px-3 text-[10px] ${marketView === 'my_offers' ? 'btn-gold' : ''}`}
                        onClick={() => setMarketView('my_offers')}
                      >
                        Current Offers
                      </button>
                      <button
                        className={`q-btn !py-[2px] !px-3 text-[10px] ${marketView === 'history' ? 'btn-gold' : ''}`}
                        onClick={() => setMarketView('history')}
                      >
                        Offer History
                      </button>
                      <button
                        className="q-btn !py-[2px] !px-3 text-[10px]"
                        onClick={() => setMarketView('offers')}
                      >
                        Market
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className={`q-btn !py-[2px] !px-3 text-[10px] ${marketView === 'offers' ? 'btn-gold' : ''}`}
                        onClick={() => setMarketView('offers')}
                      >
                        Offers
                      </button>
                      <button
                        className={`q-btn !py-[2px] !px-3 text-[10px] ${marketView === 'details' ? 'btn-gold' : ''}`}
                        onClick={() => setMarketView('details')}
                      >
                        Details
                      </button>
                      <button
                        className="q-btn !py-[2px] !px-3 text-[10px]"
                        onClick={() => setMarketView('my_offers')}
                      >
                        My Offers
                      </button>
                      <button className="q-btn !py-[2px] !px-3 text-[10px]" onClick={onClose}>
                        Close
                      </button>
                    </>
                  )}
                </div>
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 3B. MODAL NPC LÍVIA (SOMENTE NA CIDADE INICIAL — COMPRA & VENDA PADRÃO) */}
      {activeModal === 'npc' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[820px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <span className="font-display text-[#f2da91] text-[12.5px] truncate">
                NPC Lívia — Comércio da Cidade Inicial
              </span>
              <div className="flex items-center gap-1.5">
                {hud.currentZone === 'town' && (
                  <button className="q-btn btn-gold py-0.5 px-2 text-[10px]" onClick={() => engine?.sellAllCreatureLoot()}>
                    Vender Todo Loot
                  </button>
                )}
                <button className="q-btn btn-crimson py-0.5 px-2 shrink-0" onClick={onClose}>
                  Fechar
                </button>
              </div>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-2.5 pb-6 flex flex-col gap-3">
              {hud.currentZone !== 'town' && (
                <div className="obsidian-inset border border-[#a83232] bg-[#3a1f1f] p-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#ffd6d6]">
                    Você precisa estar na <strong className="text-[#f2da91]">Cidade Inicial (Santuário de Aethel)</strong> para comprar poções/itens ou vender seu loot para o NPC Lívia.
                  </span>
                  <button
                    className="q-btn btn-emerald shrink-0"
                    onClick={() => engine?.returnToTown()}
                  >
                    Voltar para Cidade Inicial
                  </button>
                </div>
              )}

              {/* VENDA DE ITENS DA MOCHILA PARA O NPC */}
              <div className="obsidian-inset p-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[11px] text-[#f2da91]">
                    Vender Itens da Mochila ao NPC (Preço Padrão)
                  </span>
                  <span className="text-[10px] text-[#b8b5ac]">
                    {hud.currentZone === 'town' ? 'NPC Lívia disponível na cidade' : 'Disponível apenas na cidade'}
                  </span>
                </div>
                {sellableBackpack.length > 0 ? (
                  <DragScrollBox className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-[150px]">
                    {sellableBackpack.map(({ slot, idx, def }) => {
                      const totalVal = def!.sellPrice * slot!.qty;
                      return (
                        <div
                          key={idx}
                          className="bg-[#262626] border border-[#121212] p-1.5 flex items-center justify-between gap-2 text-[10px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <img
                              src={SpriteEngine.getUrl(def!.icon)}
                              alt={def!.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[#eae6df] truncate">
                                {def!.name} ({slot!.qty}x)
                              </div>
                              <div className="font-num text-[#e8cf7d]">
                                {totalVal.toLocaleString('pt-BR')} gp ({def!.sellPrice} gp/un)
                              </div>
                            </div>
                          </div>
                          <button
                            className="q-btn btn-gold py-0.5 px-2 text-[9.5px] shrink-0"
                            disabled={hud.currentZone !== 'town'}
                            onClick={() => engine?.sellBackpackItem(idx)}
                          >
                            Vender
                          </button>
                        </div>
                      );
                    })}
                  </DragScrollBox>
                ) : (
                  <div className="text-[10.5px] text-[#9e9e9e] py-1">
                    Nenhum item vendável na mochila no momento.
                  </div>
                )}
              </div>

              {/* ESTOQUE DO NPC PARA COMPRA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {CONFIG.shopStock.map((itemId) => {
                  const def = CONFIG.items[itemId];
                  if (!def) return null;
                  const qty = def.type === 'potion' ? 5 : 1;
                  const cost = def.buyPrice * qty;
                  const vocText =
                    def.vocations !== undefined
                      ? def.vocationLabel ||
                        (def.vocations.length > 0
                          ? def.vocations.map((v) => CONFIG.vocations[v].name).join('/')
                          : 'Restrita')
                      : null;
                  return (
                    <div key={itemId} className="p-2 obsidian-inset flex items-center gap-2">
                      <img src={SpriteEngine.getUrl(def.icon)} alt={def.name} referrerPolicy="no-referrer" className="w-9 h-9 object-contain shrink-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]" />
                      <div className="flex-1 min-w-0 text-[10px]">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-[11px] text-[#fdf6e9] truncate">
                            {def.name}{qty > 1 ? ` x${qty}` : ''}
                          </span>
                          {def.reqLevel && def.reqLevel > 1 && (
                            <span className="shrink-0 px-1 py-0.2 rounded bg-[#262626] border border-[#121212] text-[#f2da91] font-num text-[9px]">
                              Nív {def.reqLevel}
                            </span>
                          )}
                        </div>
                        <div className="text-[#b8b5ac] truncate">
                          {def.atk ? `Atk +${def.atk} ` : ''}
                          {def.def ? `Def +${def.def} ` : ''}
                          {def.speed ? `Vel +${def.speed}% ` : ''}
                          {vocText ? `[${vocText}] ` : ''}
                          {!def.atk && !def.def && !def.speed ? (def.desc || '') : ''}
                        </div>
                        <button
                          className="q-btn btn-gold mt-1 py-0.5 px-2 text-[10px]"
                          disabled={hud.currentZone !== 'town'}
                          onClick={() => engine?.buyItem(itemId)}
                        >
                          Comprar {cost.toLocaleString('pt-BR')} gp
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 3C. MODAL FORJA DE BALTAZAR (+1..+5 — BOTÃO ÚNICO NO MENU) */}
      {activeModal === 'forge' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[740px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <span className="font-display text-[#f2da91] text-[12.5px] truncate">
                Forja de Baltazar (+1..+5)
              </span>
              <button className="q-btn btn-crimson py-0.5 px-2 shrink-0" onClick={onClose}>
                Fechar
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-2.5 pb-6 flex flex-col gap-2">
              <div className="p-2.5 obsidian-inset text-[11px] text-[#d6d2c8] flex items-center justify-between gap-2">
                <span>
                  Cada refino na <strong className="text-[#f2da91]">Forja de Baltazar</strong> aumenta os atributos do item equipado em +22% (máximo +5).
                </span>
                <span className="font-num text-[#38bdf8] font-bold shrink-0">
                  Pedras na Mochila: {engine?.countItem('forge_stone') ?? 0}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    'arma',
                    'armadura',
                    'escudo',
                    'elmo',
                    'pernas',
                    'botas',
                    'anel',
                    'amuleto',
                    'mochila',
                    'municao',
                  ] as EquipSlot[]
                ).map((slot) => {
                  const itemId = hud.equipment[slot];
                  const def = itemId ? CONFIG.items[itemId] : null;
                  const tier = hud.equipUpgrades[slot] || 0;
                  const rolledRarity = hud.equipRarities[slot];
                  const effRarity = rolledRarity || def?.rarity;
                  const rarityCls =
                    tier >= 3
                      ? 'rarity-legendary'
                      : effRarity && effRarity !== 'common'
                        ? `rarity-${effRarity}`
                        : '';
                  const goldCost = (tier + 1) * 180;
                  const stoneCost = tier >= 2 ? 2 : 1;

                  return (
                    <div key={slot} className="p-2 obsidian-inset flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`rpg-slot w-10 h-10 flex items-center justify-center shrink-0 ${rarityCls}`}>
                          {def ? (
                            <img src={SpriteEngine.getUrl(def.icon)} alt={def.name} referrerPolicy="no-referrer" className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)]" />
                          ) : (
                            <span className="text-[9px] text-[#8f939c] uppercase">{slot}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[11px] text-[#eae6df] truncate">
                            {def ? `${def.name} ${tier > 0 ? `+${tier}` : ''}` : `Slot ${slot} vazio`}
                          </div>
                          <div className="text-[10px] text-[#b8b5ac]">
                            {def
                              ? tier >= 5
                                ? 'Refino Máximo (+5) alcançado!'
                                : `Próx: +${tier + 1} (${goldCost} gp + ${stoneCost} pedra)`
                              : 'Equipe um item para refinar'}
                          </div>
                        </div>
                      </div>

                      {def && tier < 5 && (
                        <button
                          className="q-btn btn-azure text-[10px] shrink-0"
                          onClick={() => engine?.upgradeEquipSlot(slot)}
                        >
                          Forjar +{tier + 1}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 4. MODAL TASKS & RANKING ONLINE */}
      {activeModal === 'tasks' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[660px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <span className="font-display text-[#fbbf24] text-[13px]">Tasks de Caça &amp; Ranking do Servidor</span>
              <button className="q-btn btn-crimson py-0.5 px-2" onClick={onClose}>
                Fechar
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-3 pb-6 flex flex-col gap-2.5">
              <div className="flex gap-1.5">
                <button
                  className={`q-btn ${taskTab === 'tasks' ? 'btn-gold' : ''}`}
                  onClick={() => setTaskTab('tasks')}
                >
                  Contratos de Caça ({CONFIG.tasks.length})
                </button>
                <button
                  className={`q-btn ${taskTab === 'ranking' ? 'btn-gold' : ''}`}
                  onClick={() => setTaskTab('ranking')}
                >
                  Ranking Online
                </button>
              </div>

              {taskTab === 'tasks' ? (
                <div className="flex flex-col gap-2">
                  {CONFIG.tasks.map((task) => {
                    const mon = CONFIG.monsters[task.monsterType];
                    const prog = hud.tasks.progress[task.id] || 0;
                    const done = prog >= task.required;
                    const isActive = hud.tasks.activeId === task.id;
                    const pct = Math.min(100, (prog / task.required) * 100);

                    return (
                      <div
                        key={task.id}
                        className={`p-2.5 obsidian-inset flex items-center justify-between gap-3 ${
                          isActive ? 'border-[#fbbf24]/60' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <img
                            src={SpriteEngine.getUrl(`${mon.sprite}_down_0`)}
                            alt={mon.name}
                            className="w-10 h-10 object-contain shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-[12px] text-[#fdf6e9] truncate">{task.title}</strong>
                              <span className="font-num text-[11px] text-[#34d399]">
                                {prog}/{task.required} {mon.name}
                              </span>
                            </div>
                            <div className="h-2 bg-[#23262b] rounded overflow-hidden mt-1 border border-[#1a1c20]">
                              <div className="h-full bar-task" style={{ width: `${pct}%` }} />
                            </div>
                            <div className="text-[10px] text-[#b8b5ac] mt-1">
                              Recompensa: <span className="text-[#6ee7b7]">+{task.rewardXp} XP</span> ·{' '}
                              <span className="text-[#f2da91]">+{task.rewardGold} gp</span> ·{' '}
                              <span className="text-[#38bdf8]">+{task.rewardStones} Pedra(s) de Forja</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          {done ? (
                            <button
                              className="q-btn btn-emerald"
                              onClick={() => engine?.claimTaskReward(task.id)}
                            >
                              Resgatar
                            </button>
                          ) : (
                            <button
                              className={`q-btn ${isActive ? 'btn-gold' : ''}`}
                              onClick={() => engine?.selectTask(task.id)}
                            >
                              {isActive ? 'Rastreando' : 'Rastrear'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="obsidian-inset overflow-hidden">
                  <div className="grid grid-cols-[44px_1.3fr_1fr_70px_90px] px-3 py-1.5 bg-[#363636] text-[10px] font-bold text-[#d8d8d8] border-b border-[#121212]">
                    <span>#</span>
                    <span>Personagem</span>
                    <span>Vocação</span>
                    <span className="text-right">Nível</span>
                    <span className="text-right">XP/h</span>
                  </div>
                  <div className="divide-y divide-[#121212]">
                    {rankingRows.map((row, idx) => (
                      <div
                        key={row.name}
                        className={`grid grid-cols-[44px_1.3fr_1fr_70px_90px] px-3 py-2 text-[11px] items-center ${
                          row.isMe ? 'bg-[#464646] text-[#e8cf7d] font-bold' : ''
                        }`}
                      >
                        <span className="font-num text-[#b8b5ac]">#{idx + 1}</span>
                        <span>{row.name} {row.isMe ? '(Você)' : ''}</span>
                        <span className="text-[#d6d2c8]">{row.vocation}</span>
                        <span className="text-right font-num">{row.level}</span>
                        <span className="text-right font-num text-[#34d399]">
                          {row.xpHour.toLocaleString('pt-BR')}/h
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 5. MODAL BESTIÁRIO & CONQUISTAS */}
      {activeModal === 'bestiary' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-1.5 sm:p-3 px-safe">
          <div className="w-full max-w-[740px] max-h-[92dvh] flex flex-col overflow-hidden obsidian-panel">
            <div className="panel-header shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-[#f2da91] text-[13px]">Bestiário &amp; Conquistas de Aethel</span>
                <span className="text-[10px] font-num bg-[#262626] border border-[#121212] px-2 py-0.5 rounded text-[#f2da91]">
                  Baús Dourados: {hud.chestsOpened}
                </span>
              </div>
              <button className="q-btn btn-crimson py-0.5 px-2" onClick={onClose}>
                Fechar
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-3 pb-6 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 obsidian-inset px-3 py-2 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <button
                    className={`q-btn ${bestiaryTab === 'bestiary' ? 'btn-gold' : ''}`}
                    onClick={() => setBestiaryTab('bestiary')}
                  >
                    Bestiário ({bestiaryCompletedCount}/{CONFIG.bestiary.length})
                  </button>
                  <button
                    className={`q-btn ${bestiaryTab === 'achievements' ? 'btn-gold' : ''}`}
                    onClick={() => setBestiaryTab('achievements')}
                  >
                    Conquistas ({CONFIG.achievements.length})
                  </button>
                </div>

                <div className="flex items-center gap-2 font-num text-[10.5px]">
                  <span className="text-[#b8b5ac]">Bônus Permanentes:</span>
                  <span className="text-[#34d399] font-bold">+{hud.bestiaryBonuses.xpPct}% XP</span>
                  <span className="text-[#fb923c] font-bold">+{hud.bestiaryBonuses.dmgPct}% Dano</span>
                  <span className="text-[#f2da91] font-bold">+{hud.bestiaryBonuses.dropPct}% Drop</span>
                </div>
              </div>

              {bestiaryTab === 'bestiary' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CONFIG.bestiary.map((entry) => {
                    const mon = CONFIG.monsters[entry.monsterType];
                    const kills = hud.bestiaryKills[entry.monsterType] || 0;
                    const unlocked = kills >= entry.goal;
                    const pct = Math.min(100, (kills / entry.goal) * 100);

                    return (
                      <div
                        key={entry.monsterType}
                        className={`p-2.5 obsidian-inset flex items-center gap-2.5 ${
                          unlocked ? 'border-[#c8a64b]/80 bg-[#3a3a3a]' : ''
                        }`}
                      >
                        <div className="w-12 h-12 rounded bg-[#262626] border border-[#121212] flex items-center justify-center shrink-0">
                          <img
                            src={SpriteEngine.getUrl(`${mon.sprite}_down_0`)}
                            alt={mon.name}
                            className="w-10 h-10 object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <strong className="text-[12px] text-[#eae6df] truncate">{mon.name}</strong>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${
                                unlocked
                                  ? 'text-[#6ee7b7] border-[#34d399]/50 bg-[#1a422b]/70'
                                  : 'text-[#f2da91] border-[#1a1c20] bg-[#32353b]'
                              }`}
                            >
                              {unlocked ? `ATIVO ${entry.bonusLabel}` : entry.bonusLabel}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#b8b5ac] truncate mt-0.5">{entry.lore}</div>
                          <div className="h-2 bg-[#23262b] rounded overflow-hidden mt-1.5 border border-[#1a1c20]">
                            <div
                              className="h-full bar-task transition-all duration-200"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] font-num mt-0.5 text-[#d6d2c8]">
                            <span>Abates registrados</span>
                            <span className={unlocked ? 'text-[#34d399] font-bold' : ''}>
                              {Math.min(kills, entry.goal)}/{entry.goal}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CONFIG.achievements.map((ach) => {
                    let current = 0;
                    if (ach.metric === 'kills') current = hud.analyzer.kills;
                    else if (ach.metric === 'bosses') current = hud.chestsOpened;
                    else if (ach.metric === 'level') current = hud.level;
                    else if (ach.metric === 'bestiary') current = bestiaryCompletedCount;
                    else if (ach.metric === 'forge') current = maxForgeTier;

                    const done = current >= ach.target;
                    const pct = Math.min(100, (current / ach.target) * 100);

                    return (
                      <div
                        key={ach.id}
                        className={`p-2.5 obsidian-inset flex flex-col gap-1.5 ${
                          done ? 'border-[#c8a64b]/80 bg-[#3a3a3a]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[12px] text-[#eae6df]">{ach.title}</strong>
                          <span
                            className={`px-1.5 py-0.5 text-[9.5px] font-bold border ${
                              done
                                ? 'text-[#e8cf7d] border-[#c8a64b]/70 bg-[#4f3c18]'
                                : 'text-[#b8b5ac] border-[#121212] bg-[#363636]'
                            }`}
                          >
                            {done ? 'DESBLOQUEADO' : ach.rewardText}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#d6d2c8]">{ach.desc}</p>
                        <div className="h-2 bg-[#23262b] rounded overflow-hidden border border-[#1a1c20]">
                          <div className="h-full bar-xp transition-all duration-200" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between text-[10px] font-num text-[#b8b5ac]">
                          <span>Selo: {ach.rewardText}</span>
                          <span className={done ? 'text-[#f2da91] font-bold' : ''}>
                            {Math.min(current, ach.target)}/{ach.target}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 6. RELATÓRIO DOS TRAINERS OFFLINE */}
      {hud.offlineReport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-3 px-safe">
          <div className="w-full max-w-[400px] obsidian-panel">
            <div className="panel-header">
              <span className="font-display text-[#f2da91]">Relatório dos Trainers Offline</span>
              <button className="q-btn btn-emerald py-0.5 px-2.5" onClick={() => engine?.dismissOfflineReport()}>
                Coletar
              </button>
            </div>
            <div className="p-3.5 text-[12px] leading-relaxed space-y-2.5">
              <p className="text-[#d6d2c8]">
                Enquanto você esteve desconectado por{' '}
                <strong className="font-num text-[#eae6df]">{hud.offlineReport.minutes} min</strong>, seu herói (
                <strong className="text-[#f2da91]">{hud.offlineReport.vocationName}</strong>) treinou nos{' '}
                <strong className="text-[#6ee7b7]">Trainers AFK de Santuário de Aethel</strong> sem risco e sem gastar poções.
              </p>
              <div className="obsidian-inset p-2.5 space-y-1.5 font-num text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#d6d2c8]">{hud.offlineReport.primarySkillLabel}:</span>
                  <strong className="text-[#f2da91]">
                    {hud.offlineReport.primaryBefore} → {hud.offlineReport.primaryAfter}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#d6d2c8]">Magic Level:</span>
                  <strong className="text-[#c084fc]">
                    {hud.offlineReport.magicBefore} → {hud.offlineReport.magicAfter}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#d6d2c8]">Escudo (Defesa):</span>
                  <strong className="text-[#38bdf8]">
                    {hud.offlineReport.shieldBefore} → {hud.offlineReport.shieldAfter}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. CUSTOMISE CHARACTER — QUADRADO COMPACTO DE PREVIEW + CORES PEQUENAS + CATÁLOGO AMPLO */}
      {activeModal === 'outfit' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-1 sm:p-2 px-safe">
          <div className="w-full max-w-[740px] max-h-[94dvh] flex flex-col overflow-hidden tibia-window">
            <div className="tibia-titlebar !justify-center relative !py-[3px] shrink-0">
              <span className="text-[11.5px] font-bold text-[#e6e6e6] truncate">Customise Character</span>
              <button
                onClick={onClose}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#464646] border border-[#121212] flex items-center justify-center text-[10px] text-[#dcdcdc] hover:bg-[#6e3232]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 p-2 pb-4 flex flex-col gap-2">
              <div className="grid grid-cols-1 md:grid-cols-[264px_1fr] gap-2">
                {/* COLUNA ESQUERDA: PREVIEW EM QUADRADO COMPACTO + CONFIGURE + CORES PEQUENAS */}
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-start gap-1.5">
                    {/* Configure compacto ao lado do quadrado */}
                    <div className="obsidian-inset p-1.5 flex flex-col gap-1 text-[9.5px] flex-1 min-w-0">
                      <div className="font-bold text-[#dcdcdc] border-b border-[#1c1c1c] pb-0.5">Configure</div>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hud.addon1}
                          disabled={!hud.unlockedAddons.addon1}
                          onChange={(e) => engine?.setOutfitCustomization({ addon1: e.target.checked })}
                          className="accent-[#e8cf7d]"
                        />
                        <span className={hud.unlockedAddons.addon1 ? 'text-[#ededed]' : 'text-[#888888]'}>Addon 1</span>
                      </label>
                      {!hud.unlockedAddons.addon1 && (
                        <button
                          className="q-btn btn-gold !py-[1px] !px-1 text-[8.5px]"
                          onClick={() => engine?.buyTokenUnlock('addon1')}
                        >
                          {ADDON_DEFS.addon1.tokenPrice} AC
                        </button>
                      )}

                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hud.addon2}
                          disabled={!hud.unlockedAddons.addon2}
                          onChange={(e) => engine?.setOutfitCustomization({ addon2: e.target.checked })}
                          className="accent-[#e8cf7d]"
                        />
                        <span className={hud.unlockedAddons.addon2 ? 'text-[#ededed]' : 'text-[#888888]'}>Addon 2</span>
                      </label>
                      {!hud.unlockedAddons.addon2 && (
                        <button
                          className="q-btn btn-gold !py-[1px] !px-1 text-[8.5px]"
                          onClick={() => engine?.buyTokenUnlock('addon2')}
                        >
                          {ADDON_DEFS.addon2.tokenPrice} AC
                        </button>
                      )}

                      <label className="flex items-center gap-1 cursor-pointer pt-0.5 border-t border-[#1e1e1e]">
                        <input
                          type="checkbox"
                          checked={previewShowMount}
                          onChange={(e) => setPreviewShowMount(e.target.checked)}
                          className="accent-[#8ec8e8]"
                        />
                        <span className="text-[#c8e4f5] truncate">Ver Montaria</span>
                      </label>

                      <button
                        className={`q-btn !py-[2px] !px-1 text-[9px] mt-0.5 ${hud.mounted ? 'btn-emerald' : ''}`}
                        onClick={() => engine?.toggleMount()}
                      >
                        {hud.mounted ? 'Desmontar' : 'Montar'}
                      </button>
                    </div>

                    {/* QUADRADO DE PREVIEW COMPACTO (SEM SOBRAS LATERAIS) */}
                    <div
                      className="obsidian-inset relative w-[124px] h-[124px] shrink-0 flex items-center justify-center overflow-hidden"
                      style={{
                        backgroundColor: '#6d6f72',
                        backgroundImage:
                          'linear-gradient(to right, rgba(0,0,0,0.34) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.34) 1px, transparent 1px), radial-gradient(circle at 50% 45%, rgba(255,255,255,0.12), rgba(0,0,0,0.28))',
                        backgroundSize: '31px 31px, 31px 31px, 100% 100%',
                      }}
                    >
                      {(() => {
                        const colors = hud.outfitColors;
                        const h = TIBIA_COLOR_SWATCHES[colors.head] || TIBIA_COLOR_SWATCHES[29];
                        const b = TIBIA_COLOR_SWATCHES[colors.body] || TIBIA_COLOR_SWATCHES[9];
                        const l = TIBIA_COLOR_SWATCHES[colors.legs] || TIBIA_COLOR_SWATCHES[10];
                        const f = TIBIA_COLOR_SWATCHES[colors.feet] || TIBIA_COLOR_SWATCHES[32];
                        const showMountInPreview = previewShowMount;
                        const selectedMount = MOUNTS.find((mount) => mount.id === hud.mountId) || MOUNTS[0];
                        const mountSpriteKey = selectedMount.spriteKey || 'mount_cavalo_colorido';
                        const previewUrl =
                          SpriteEngine.getOutfitFrameUrl(hud.outfitId, hud.sex, previewDir, {
                            head: h,
                            body: b,
                            legs: l,
                            feet: f,
                          }) ||
                          SpriteEngine.getCitizenCustomUrl(showMountInPreview, previewDir, h, b, l, f) ||
                          SpriteEngine.getUrl(`player_${hud.vocation}_${previewDir}_0`);
                        const mountUrl = showMountInPreview
                          ? SpriteEngine.getUrl(`${mountSpriteKey}_${previewDir}_0`)
                          : '';
                        return (
                          <div className="relative w-[86px] h-[86px] flex items-center justify-center">
                            {showMountInPreview && mountUrl && (
                              <img
                                src={mountUrl}
                                alt={selectedMount.name}
                                className="absolute bottom-0 left-1/2 h-[68px] w-[68px] -translate-x-1/2 object-contain pixelated"
                              />
                            )}
                            <img
                              src={previewUrl}
                              alt={hud.playerName}
                              className={`relative z-10 object-contain pixelated drop-shadow-[0_3px_3px_rgba(0,0,0,0.65)] ${
                                showMountInPreview ? 'mb-3 h-[62px] w-[62px]' : 'h-[86px] w-[86px]'
                              }`}
                            />
                          </div>
                        );
                      })()}

                      <button
                        className="q-btn absolute bottom-1 left-1 w-5 h-5 !p-0 text-[10px]"
                        onClick={() => {
                          const idx = PREVIEW_DIRS.indexOf(previewDir);
                          setPreviewDir(PREVIEW_DIRS[(idx + 3) % 4]);
                        }}
                        aria-label="Girar esquerda"
                      >
                        ↺
                      </button>
                      <button
                        className="q-btn absolute bottom-1 right-1 w-5 h-5 !p-0 text-[10px]"
                        onClick={() => {
                          const idx = PREVIEW_DIRS.indexOf(previewDir);
                          setPreviewDir(PREVIEW_DIRS[(idx + 1) % 4]);
                        }}
                        aria-label="Girar direita"
                      >
                        ↻
                      </button>
                    </div>
                  </div>

                  {/* CHANGE APPEARANCE: PARTES + GRADE DE CORES PEQUENA CLÁSSICA TIBIA */}
                  <div className="obsidian-inset p-1.5 flex flex-col gap-1.5">
                    <div className="grid grid-cols-4 gap-[2px]">
                      {(
                        [
                          { id: 'head', label: 'Head' },
                          { id: 'body', label: 'Primary' },
                          { id: 'legs', label: 'Secondary' },
                          { id: 'feet', label: 'Detail' },
                        ] as const
                      ).map((part) => {
                        const rgb = TIBIA_COLOR_SWATCHES[hud.outfitColors[part.id]] || [200, 200, 200];
                        return (
                          <button
                            key={part.id}
                            onClick={() => setColorPart(part.id)}
                            className={`q-btn !py-[2px] !px-1 text-[9px] flex items-center justify-center gap-1 ${
                              colorPart === part.id ? 'btn-gold' : ''
                            }`}
                          >
                            <span
                              className="w-2 h-2 border border-black shrink-0"
                              style={{ backgroundColor: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` }}
                            />
                            <span className="truncate">{part.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Paleta Tibia completa: 19 colunas por 7 linhas */}
                    <div className="flex justify-center bg-[#1c1c1c] p-1 border border-[#111111]">
                      <div className="grid w-full grid-cols-[repeat(19,minmax(0,1fr))] gap-[2px]">
                        {TIBIA_COLOR_SWATCHES.map((rgb, idx) => {
                          const selected = hud.outfitColors[colorPart] === idx;
                          return (
                            <button
                              key={idx}
                              title={`Cor #${idx + 1}`}
                              onClick={() => {
                                engine?.setOutfitCustomization({
                                  outfitColors: { ...hud.outfitColors, [colorPart]: idx },
                                });
                              }}
                              className={`aspect-square w-full border ${
                                selected ? 'border-white scale-110 z-10' : 'border-[#111111]'
                              }`}
                              style={{ backgroundColor: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* DIREITA: MAIS ESPAÇO PARA OUTFITS, MONTARIAS & ANTICA COINS */}
                <div className="obsidian-inset p-1.5 flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        className={`q-btn !py-[2px] !px-2 text-[10px] ${outfitTab === 'outfit' ? 'btn-gold' : ''}`}
                        onClick={() => setOutfitTab('outfit')}
                      >
                        Outfits ({OUTFITS.filter((o) => hud.unlockedOutfits.includes(o.id)).length}/{OUTFITS.filter((o) => !o.spriteSources || o.spriteSources[hud.sex]).length})
                      </button>
                      <button
                        className={`q-btn !py-[2px] !px-2 text-[10px] ${outfitTab === 'mount' ? 'btn-gold' : ''}`}
                        onClick={() => setOutfitTab('mount')}
                      >
                        Montarias ({hud.unlockedMounts.length}/{MOUNTS.length})
                      </button>
                      <button
                        className={`q-btn !py-[2px] !px-2 text-[10px] ${outfitTab === 'tokens' ? 'btn-emerald' : ''}`}
                        onClick={() => setOutfitTab('tokens')}
                      >
                        Antica Coins ({hud.tokens})
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label className="flex items-center gap-1 text-[9.5px] text-[#dcdcdc] shrink-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={onlyMineOutfits}
                        onChange={(e) => setOnlyMineOutfits(e.target.checked)}
                        className="accent-[#e8cf7d]"
                      />
                      <span>Only mine</span>
                    </label>
                    <input
                      type="text"
                      value={outfitSearch}
                      onChange={(e) => setOutfitSearch(e.target.value)}
                      placeholder="Type to search"
                      className="tibia-input flex-1 px-1.5 py-[2px] text-[10px]"
                    />
                  </div>

                  <DragScrollBox className="max-h-[260px] pr-0.5">
                    {outfitTab === 'outfit' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {OUTFITS.filter((o) => {
                          if (o.spriteSources && !o.spriteSources[hud.sex]) return false;
                          if (onlyMineOutfits && !hud.unlockedOutfits.includes(o.id)) return false;
                          if (outfitSearch.trim() && !o.name.toLowerCase().includes(outfitSearch.toLowerCase())) return false;
                          return true;
                        }).map((o) => {
                          const unlocked = hud.unlockedOutfits.includes(o.id);
                          const active = hud.outfitId === o.id;
                          const hCol = TIBIA_COLOR_SWATCHES[hud.outfitColors.head] || TIBIA_COLOR_SWATCHES[29];
                          const bCol = TIBIA_COLOR_SWATCHES[hud.outfitColors.body] || TIBIA_COLOR_SWATCHES[9];
                          const lCol = TIBIA_COLOR_SWATCHES[hud.outfitColors.legs] || TIBIA_COLOR_SWATCHES[10];
                          const fCol = TIBIA_COLOR_SWATCHES[hud.outfitColors.feet] || TIBIA_COLOR_SWATCHES[32];
                          const tileUrl =
                            SpriteEngine.getOutfitFrameUrl(o.id, hud.sex, 'down', {
                              head: hCol,
                              body: bCol,
                              legs: lCol,
                              feet: fCol,
                            }) ||
                            SpriteEngine.getCitizenCustomUrl(false, 'down', hCol, bCol, lCol, fCol) ||
                            SpriteEngine.getUrl(`player_${hud.vocation}_down_0`);

                          return (
                            <div
                              key={o.id}
                              className={`border p-1.5 flex flex-col items-center gap-1 text-center ${
                                active
                                  ? 'bg-[#2a425c] border-[#e8cf7d]'
                                  : unlocked
                                    ? 'bg-[#2a2a2a] border-[#121212]'
                                    : 'bg-[#212121] border-[#121212] opacity-90'
                              }`}
                            >
                              <div className="relative w-12 h-12 bg-[#1c1c1c] border border-[#121212] flex items-center justify-center">
                                <img src={tileUrl} alt={o.name} className="w-10 h-10 object-contain pixelated" />
                                <span
                                  className="absolute top-0.5 left-0.5 w-2 h-2 border border-black"
                                  style={{ backgroundColor: o.accentHex }}
                                />
                                {!unlocked && (
                                  <span className="absolute bottom-0 right-0 px-0.5 bg-black/80 text-[8px]">🔒</span>
                                )}
                              </div>
                              <div className="w-full min-w-0">
                                <div className="font-bold text-[10px] text-[#f0f0f0] truncate">{o.name}</div>
                                <div className="text-[8.5px] text-[#a8a8a8] truncate">{o.desc}</div>
                              </div>
                              {unlocked ? (
                                <button
                                  className={`q-btn w-full !py-[2px] text-[9.5px] ${active ? 'btn-gold' : ''}`}
                                  onClick={() => engine?.setOutfitCustomization({ outfitId: o.id })}
                                >
                                  {active ? 'Em uso' : 'Usar'}
                                </button>
                              ) : (
                                <button
                                  className="q-btn btn-emerald w-full !py-[2px] text-[9.5px]"
                                  onClick={() => engine?.buyTokenUnlock('outfit', o.id)}
                                >
                                  {o.tokenPrice} AC
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {outfitTab === 'mount' && (
                      <div className="flex flex-col gap-1.5">
                        <div className="bg-[#262626] border border-[#121212] p-1.5 flex items-center justify-between gap-2">
                          <div className="text-[10px] text-[#eaeaea] font-semibold">Sem Montaria (A pé)</div>
                          <button
                            className={`q-btn !py-[2px] text-[9.5px] ${!hud.mounted ? 'btn-gold' : ''}`}
                            onClick={() => engine?.setOutfitCustomization({ mounted: false })}
                          >
                            {!hud.mounted ? 'Ativo' : 'Desmontar'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {MOUNTS.filter((m) => {
                            if (onlyMineOutfits && !hud.unlockedMounts.includes(m.id)) return false;
                            if (outfitSearch.trim() && !m.name.toLowerCase().includes(outfitSearch.toLowerCase())) return false;
                            return true;
                          }).map((m) => {
                            const unlocked = hud.unlockedMounts.includes(m.id);
                            const active = hud.mounted && hud.mountId === m.id;
                            return (
                              <div
                                key={m.id}
                                className={`border p-1.5 flex flex-col items-center gap-1 text-center ${
                                  active ? 'bg-[#2a425c] border-[#e8cf7d]' : 'bg-[#262626] border-[#121212]'
                                }`}
                              >
                                <div className="relative w-12 h-12 bg-[#1e1e1e] border border-[#121212] flex items-center justify-center">
                                  <img
                                    src={SpriteEngine.getUrl(`${m.spriteKey || 'mount_cavalo_colorido'}_down_0`)}
                                    alt={m.name}
                                    className="w-10 h-10 object-contain pixelated"
                                  />
                                  {!unlocked && (
                                    <span className="absolute bottom-0 right-0 px-0.5 bg-black/80 text-[8px]">🔒</span>
                                  )}
                                </div>
                                <div className="w-full min-w-0">
                                  <div className="font-bold text-[10px] text-[#f0f0f0] truncate">{m.name}</div>
                                  <div className="text-[8.5px] font-num text-[#6ee7b7]">+{m.speedPct}% Vel</div>
                                </div>
                                {unlocked ? (
                                  <button
                                    className={`q-btn w-full !py-[2px] text-[9.5px] ${active ? 'btn-gold' : 'btn-emerald'}`}
                                    onClick={() => engine?.setOutfitCustomization({ mountId: m.id, mounted: true })}
                                  >
                                    {active ? 'Montado' : 'Montar'}
                                  </button>
                                ) : (
                                  <button
                                    className="q-btn btn-gold w-full !py-[2px] text-[9.5px]"
                                    onClick={() => engine?.buyTokenUnlock('mount', m.id)}
                                  >
                                    {m.tokenPrice} AC
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {outfitTab === 'tokens' && (
                      <div className="flex flex-col gap-1.5 text-[10px]">
                        <div className="bg-[#2b2b2b] border border-[#121212] p-1.5 flex items-center justify-between gap-2">
                          <span className="text-[#d6d6d6]">Saldo Antica Coins (negociável no Market):</span>
                          <strong className="font-num text-[#6ee7b7] text-[11px] shrink-0">
                            {hud.tokens} AC
                          </strong>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {OUTFITS.filter((o) => o.exclusive && (!o.spriteSources || o.spriteSources[hud.sex])).map((o) => {
                            const owned = hud.unlockedOutfits.includes(o.id);
                            return (
                              <div key={o.id} className="bg-[#262626] border border-[#121212] p-1.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold text-[#e8cf7d] truncate">{o.name}</div>
                                  <div className="text-[9px] text-[#ababab]">Outfit Exclusivo</div>
                                </div>
                                <button
                                  className={`q-btn !py-[2px] text-[9.5px] shrink-0 ${owned ? 'btn-emerald' : 'btn-gold'}`}
                                  disabled={owned}
                                  onClick={() => engine?.buyTokenUnlock('outfit', o.id)}
                                >
                                  {owned ? 'Liberado' : `${o.tokenPrice} AC`}
                                </button>
                              </div>
                            );
                          })}
                          {MOUNTS.filter((m) => m.exclusive).map((m) => {
                            const owned = hud.unlockedMounts.includes(m.id);
                            return (
                              <div key={m.id} className="bg-[#262626] border border-[#121212] p-1.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold text-[#8ec8e8] truncate">{m.name}</div>
                                  <div className="text-[9px] text-[#ababab]">Montaria +{m.speedPct}% Vel</div>
                                </div>
                                <button
                                  className={`q-btn !py-[2px] text-[9.5px] shrink-0 ${owned ? 'btn-emerald' : 'btn-gold'}`}
                                  disabled={owned}
                                  onClick={() => engine?.buyTokenUnlock('mount', m.id)}
                                >
                                  {owned ? 'Liberado' : `${m.tokenPrice} AC`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </DragScrollBox>
                </div>
              </div>

              <div className="flex justify-end gap-1.5 pt-1 border-t border-[#141414]">
                <button className="q-btn !py-[2px] !px-4 text-[10px]" onClick={onClose}>
                  Ok
                </button>
              </div>
            </DragScrollBox>
          </div>
        </div>
      )}

      {/* 8. GUIA PWA iOS */}
      {activeModal === 'ios' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-3 px-safe">
          <div className="w-full max-w-[350px] obsidian-panel">
            <div className="panel-header">
              <span className="font-display text-[#f2da91]">Instalar no iPhone / iPad</span>
              <button className="q-btn py-0.5 px-2" onClick={onClose}>
                OK
              </button>
            </div>
            <div className="p-3.5 text-[12px] leading-relaxed space-y-2 text-[#d6d2c8]">
              <p>1. Toque no botão <strong className="text-[#eae6df]">Compartilhar</strong> na barra do Safari.</p>
              <p>2. Role para baixo e toque em <strong className="text-[#eae6df]">Adicionar à Tela de Início</strong>.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
