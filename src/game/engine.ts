import {
  ADDON_DEFS,
  CONFIG,
  Direction,
  EquipSlot,
  getHotkeysForVocation,
  HotkeyPresetId,
  MagicEffectId,
  MarketHistoryEntry,
  MarketOffer,
  MonsterKey,
  MOUNTS,
  MissileSpriteId,
  OUTFITS,
  OutfitColors,
  Rarity,
  RiskMode,
  TargetPriority,
  TIBIA_COLOR_SWATCHES,
  VocationId,
  ZoneId,
} from './config';
import { MapProp, NpcEntity, SpawnPoint, WorldMap } from './map';
import { SoundFX } from './sound';
import { SpriteEngine } from './sprites';
import { drawPlayerAddon } from './rendering/playerAddons';
import { drawThaisFloorProp, drawThaisUprightProp } from './rendering/thaisProps';

export interface BackpackSlot {
  itemId: string;
  qty: number;
  rarity?: Rarity;
}

export type WeatherMode = 'auto' | 'clear' | 'magic_dust' | 'rain';

export type ChatChannel = 'local' | 'world' | 'trade';

export interface ChatEntry {
  id: number;
  channel: ChatChannel;
  time: string;
  sender?: string;
  text: string;
  cls: 'log-hit' | 'log-dmg' | 'log-heal' | 'log-loot' | 'log-sys' | 'log-trade';
}

export interface OfflineReport {
  mode: 'trainers';
  minutes: number;
  vocationName: string;
  primarySkillLabel: string;
  primaryBefore: number;
  primaryAfter: number;
  magicBefore: number;
  magicAfter: number;
  shieldBefore: number;
  shieldAfter: number;
}

export interface OnlinePeer {
  id: string;
  name: string;
  level: number;
  sprite: 'npc_teal' | 'npc_gold' | 'npc_emerald' | 'npc_crimson';
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  dir: Direction;
  moving: boolean;
  homeX: number;
  homeY: number;
  lastMoveAt: number;
  trainer?: boolean;
}

export interface CharacterProfileInit {
  id: string;
  name: string;
  vocation: VocationId;
  sex?: 'male' | 'female';
  level: number;
  xp?: number;
  gold?: number;
}

export interface GameState {
  player: {
    name: string;
    x: number;
    y: number;
    renderX: number;
    renderY: number;
    dir: Direction;
    moving: boolean;
    vocation: VocationId;
    sex: 'male' | 'female';
    level: number;
    xp: number;
    hp: number;
    mp: number;
    soul: number;
    swordSkill: number;
    swordProg: number;
    distanceSkill: number;
    distanceProg: number;
    magicLevel: number;
    magicProg: number;
    shieldSkill: number;
    shieldProg: number;
    gold: number;
    hasteUntil: number;
    slowUntil: number;
    shieldUntil: number;
    manaShieldUntil: number;
    regenUntil: number;
    recoverUntil: number;
    lastMoveAt: number;
    lastAttackAt: number;
    mounted: boolean;
    mountId: string;
    outfitId: string;
    outfitColors: OutfitColors;
    addon1: boolean;
    addon2: boolean;
    tokens: number;
    unlockedOutfits: string[];
    unlockedMounts: string[];
    unlockedAddons: { addon1: boolean; addon2: boolean };
  };
  currentZone: ZoneId;
  gmSamCoinGrantClaimed: boolean;
  currentFloor: 0 | 1;
  equipment: Record<EquipSlot, string | null>;
  equipUpgrades: Record<EquipSlot, number>;
  equipRarities: Partial<Record<EquipSlot, Rarity>>;
  backpack: Array<BackpackSlot | null>;
  settings: {
    autoHunt: boolean;
    autoRotate: boolean;
    activePreset: HotkeyPresetId;
    riskMode: RiskMode;
    targetPriority: TargetPriority;
    retaliate: boolean;
    autoLoot: boolean;
    keepDistance: boolean;
    lureCount: number;
    healHpPct: number;
    healMpPct: number;
    hotkeyAuto: Record<string, boolean>;
    weatherMode: WeatherMode;
  };
  tasks: {
    activeId: string;
    progress: Record<string, number>;
    completedCount: Record<string, number>;
  };
  bestiaryKills: Partial<Record<MonsterKey, number>>;
  chestsOpened: number;
  marketOffers: MarketOffer[];
  marketHistory: MarketHistoryEntry[];
  wave: {
    number: number;
    kills: number;
  };
  analyzer: {
    startTime: number;
    xp: number;
    lootGp: number;
    wasteGp: number;
    damageDealt: number;
    kills: number;
  };
  cooldowns: Record<string, number>;
  targetMonsterId: string | null;
  lastSavedAt: number;
}

export interface MonsterInstance {
  uid: string;
  spawnId: string;
  spawnX: number;
  spawnY: number;
  type: MonsterKey;
  name: string;
  sprite: MonsterKey;
  boss: boolean;
  isDummy: boolean;
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  dir: Direction;
  moving: boolean;
  hp: number;
  maxHp: number;
  minDmg: number;
  maxDmg: number;
  attackMs: number;
  moveMs: number;
  xp: number;
  respawnMs: number;
  alive: boolean;
  respawnAt: number;
  lastAttackAt: number;
  lastAbilityAt: number;
  lastMoveAt: number;
  poisonUntil?: number;
  poisonTickAt?: number;
  poisonDmg?: number;
  slowUntil?: number;
}

interface GroundLoot {
  id: string;
  x: number;
  y: number;
  gold: number;
  items: Array<{ itemId: string; qty: number; rarity?: Rarity }>;
  isChest?: boolean;
}

export type EffectKind = 'ring' | 'slash' | 'explosion' | 'heal';

interface VisualEffect {
  x: number;
  y: number;
  color: string;
  radius: number;
  createdAt: number;
  duration: number;
  kind?: EffectKind;
  angle?: number;
  spriteId?: MagicEffectId;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
  duration: number;
  crit?: boolean;
}

interface Projectile {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  color: string;
  createdAt: number;
  duration: number;
  kind?: 'orb' | 'arrow' | 'sprite';
  missileId?: MissileSpriteId | number;
}

interface HitParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  createdAt: number;
  duration: number;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export interface HUDSnapshot {
  now: number;
  playerName: string;
  vocation: VocationId;
  sex: 'male' | 'female';
  vocationName: string;
  vocationTitle: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  xp: number;
  reqXp: number;
  soul: number;
  cap: number;
  swordSkill: number;
  distanceSkill: number;
  magicLevel: number;
  shieldSkill: number;
  gold: number;
  atk: number;
  def: number;
  spdPct: number;
  mounted: boolean;
  mountId: string;
  outfitId: string;
  outfitColors: OutfitColors;
  addon1: boolean;
  addon2: boolean;
  tokens: number;
  unlockedOutfits: string[];
  unlockedMounts: string[];
  unlockedAddons: { addon1: boolean; addon2: boolean };
  battleList: Array<{
    uid: string;
    name: string;
    sprite: MonsterKey;
    hp: number;
    maxHp: number;
    boss: boolean;
    dist: number;
  }>;
  currentZone: ZoneId;
  currentFloor: 0 | 1;
  zoneName: string;
  zoneLevelRange: string;
  zoneLabel: string;
  hasStairs: boolean;
  waveNumber: number;
  waveKills: number;
  posX: number;
  posY: number;
  targetName: string | null;
  targetHp: number;
  targetMaxHp: number;
  autoHunt: boolean;
  autoRotate: boolean;
  activePreset: HotkeyPresetId;
  riskMode: RiskMode;
  targetPriority: TargetPriority;
  retaliate: boolean;
  autoLoot: boolean;
  keepDistance: boolean;
  lureCount: number;
  healHpPct: number;
  healMpPct: number;
  hotkeyAuto: Record<string, boolean>;
  cooldowns: Record<string, number>;
  potionCounts: Record<string, number>;
  equipment: Record<EquipSlot, string | null>;
  equipUpgrades: Record<EquipSlot, number>;
  equipRarities: Partial<Record<EquipSlot, Rarity>>;
  backpack: Array<BackpackSlot | null>;
  tasks: {
    activeId: string;
    progress: Record<string, number>;
    completedCount: Record<string, number>;
  };
  bestiaryKills: Partial<Record<MonsterKey, number>>;
  chestsOpened: number;
  bestiaryBonuses: {
    xpPct: number;
    dmgPct: number;
    dropPct: number;
  };
  marketOffers: MarketOffer[];
  marketHistory: MarketHistoryEntry[];
  analyzer: {
    elapsedSec: number;
    xp: number;
    xpHour: number;
    tnlSec: number | null;
    lootGp: number;
    lootPerHour: number;
    wasteGp: number;
    wastePerHour: number;
    balanceGp: number;
    balancePerHour: number;
    damageDealt: number;
    kills: number;
  };
  inGameClock: {
    timeStr: string;
    period: 'Manhã' | 'Tarde' | 'Noite';
    weather: string;
    weatherMode: WeatherMode;
  };
  minimapZoom: number;
  chatMessages: ChatEntry[];
  offlineReport: OfflineReport | null;
  lastNpcClicked: NpcEntity['role'] | null;
}

const EQUIP_SLOTS: EquipSlot[] = [
  'amuleto',
  'elmo',
  'mochila',
  'arma',
  'armadura',
  'escudo',
  'anel',
  'pernas',
  'municao',
  'botas',
];

const ONLINE_PEER_TEMPLATES: Array<Omit<OnlinePeer, 'renderX' | 'renderY' | 'moving' | 'lastMoveAt'>> = [
  { id: 'peer_1', name: 'Druidinha', level: 24, sprite: 'npc_emerald', x: 26, y: 24, dir: 'left', homeX: 26, homeY: 24, trainer: true },
  { id: 'peer_2', name: 'RaphaelPala', level: 31, sprite: 'npc_gold', x: 28, y: 24, dir: 'right', homeX: 28, homeY: 24, trainer: true },
  { id: 'peer_3', name: 'SuiSeil', level: 19, sprite: 'npc_teal', x: 26, y: 26, dir: 'left', homeX: 26, homeY: 26, trainer: true },
  { id: 'peer_4', name: 'Cannidira', level: 28, sprite: 'npc_crimson', x: 22, y: 11, dir: 'down', homeX: 22, homeY: 11 },
  { id: 'peer_5', name: 'TioPig', level: 15, sprite: 'npc_teal', x: 40, y: 14, dir: 'down', homeX: 40, homeY: 14 },
  { id: 'peer_6', name: 'Lendaa', level: 42, sprite: 'npc_gold', x: 15, y: 5, dir: 'left', homeX: 15, homeY: 5 },
];

export class GameEngine {
  private state: GameState;
  private floorMonsters: Record<0 | 1, MonsterInstance[]> = { 0: [], 1: [] };
  private floorLoot: Record<0 | 1, GroundLoot[]> = { 0: [], 1: [] };
  private monsters: MonsterInstance[] = [];
  private onlinePeers: OnlinePeer[] = [];
  private groundLoot: GroundLoot[] = [];
  private effects: VisualEffect[] = [];
  private floatingTexts: FloatingText[] = [];
  private projectiles: Projectile[] = [];
  private hitParticles: HitParticle[] = [];
  private weatherParticles: WeatherParticle[] = [];
  private manualMovePath: Array<{ x: number; y: number }> = [];
  private joystickDir: { dx: number; dy: number } = { dx: 0, dy: 0 };
  private lastStairsStepAt = 0;
  private steppedOffStairs = true;
  private autoPatrolRoute: Array<{ x: number; y: number; kind: 'spawn' | 'stairs' }> = [];
  private autoPatrolIndex = 0;
  private chatMessages: ChatEntry[] = [];
  private chatSeq = 1;
  private offlineReport: OfflineReport | null = null;
  private lastNpcClicked: NpcEntity['role'] | null = null;
  private minimapZoom = 1;

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private minimap: HTMLCanvasElement | null = null;
  private mctx: CanvasRenderingContext2D | null = null;
  private lightCanvas: HTMLCanvasElement;
  private lctx: CanvasRenderingContext2D;
  private terrainCanvas: HTMLCanvasElement | null = null;
  private terrainCacheKey = '';

  private rafId: number | null = null;
  private lastFrameTime = performance.now();
  private lastWallTick = Date.now();
  private lastSaveTime = performance.now();
  private lastPeerChatTime = performance.now();
  private lastHudPush = 0;
  private walkAnimClock = 0;
  private screenShakeUntil = 0;
  private screenShakeMag = 0;
  private onHudUpdate: (snap: HUDSnapshot) => void;
  private charInit?: CharacterProfileInit;
  private hadSavedState = false;

  private handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      this.saveGame();
    } else {
      const now = Date.now();
      const elapsedSec = (now - this.lastWallTick) / 1000;
      if (elapsedSec >= 2) {
        this.simulateBackgroundHunt(elapsedSec);
      }
      this.lastWallTick = now;
      this.lastFrameTime = performance.now();
    }
  };

  constructor(onHudUpdate: (snap: HUDSnapshot) => void, charInit?: CharacterProfileInit) {
    this.onHudUpdate = onHudUpdate;
    this.charInit = charInit;
    SpriteEngine.init();
    this.lightCanvas = document.createElement('canvas');
    this.lctx = this.lightCanvas.getContext('2d')!;
    this.state = this.loadGame();
    WorldMap.loadZone(this.state.currentZone, this.state.currentFloor);
    this.ensureValidPlayerPosition();
    this.initMonsters();
    this.initOnlinePeers();
    this.seedInitialChat();
    if (this.hadSavedState) {
      this.applyOfflineProgress();
    }
    this.grantGmSamCoinsOnce();
  }

  private getSaveKey(): string {
    return this.charInit ? `${CONFIG.saveKey}_char_${this.charInit.id}` : CONFIG.saveKey;
  }

  private grantGmSamCoinsOnce() {
    const player = this.state.player;
    if (player.name.trim().toLocaleLowerCase() !== 'gm sam' || this.state.gmSamCoinGrantClaimed) return;
    player.tokens += 99999;
    this.state.gmSamCoinGrantClaimed = true;
    this.addChat('local', 'Crédito único de 99.999 Antica Coins aplicado ao GM Sam.', 'log-loot');
    this.saveGame();
  }

  private ensureValidPlayerPosition() {
    const p = this.state.player;
    if (!WorldMap.isWalkable(p.x, p.y)) {
      p.x = WorldMap.active.entryPoint.x;
      p.y = WorldMap.active.entryPoint.y;
      p.renderX = p.x;
      p.renderY = p.y;
    }
  }

  private createDefaultState(): GameState {
    const vocId: VocationId = this.charInit?.vocation ?? 'knight';
    const voc = CONFIG.vocations[vocId] || CONFIG.vocations.knight;
    const level = Math.max(1, this.charInit?.level ?? 1);
    const xp = Math.max(0, this.charInit?.xp ?? 0);
    const gold = Math.max(0, this.charInit?.gold ?? 0);
    const playerName = this.charInit?.name?.trim() || CONFIG.playerBase.name;

    const maxHp = Math.round((voc.baseHp + (level - 1) * voc.hpPerLevel) * (1 + (voc.hpBonusPct || 0)));
    const maxMp = Math.round((voc.baseMp + (level - 1) * voc.mpPerLevel) * (1 + (voc.mpBonusPct || 0)));

    const bp: Array<BackpackSlot | null> = new Array(20).fill(null);
    bp[0] = { itemId: 'health_potion', qty: 5 };
    bp[1] = { itemId: 'mana_potion', qty: 5 };

    const autoMap: Record<string, boolean> = {};
    CONFIG.hotkeys.forEach((hk) => {
      autoMap[hk.id] = hk.defaultAuto;
    });

    const isCaster = vocId === 'sorcerer' || vocId === 'druid';
    const isPaladin = vocId === 'paladin';

    return {
      player: {
        name: playerName,
        x: 40,
        y: 26,
        renderX: 40,
        renderY: 26,
        dir: 'down',
        moving: false,
        vocation: vocId,
        sex: this.charInit?.sex ?? 'male',
        level,
        xp,
        hp: maxHp,
        mp: maxMp,
        soul: 10,
        swordSkill: 10,
        swordProg: 0,
        distanceSkill: 10,
        distanceProg: 0,
        magicLevel: 1,
        magicProg: 0,
        shieldSkill: 10,
        shieldProg: 0,
        gold,
        hasteUntil: 0,
        slowUntil: 0,
        shieldUntil: 0,
        manaShieldUntil: 0,
        regenUntil: 0,
        recoverUntil: 0,
        lastMoveAt: 0,
        lastAttackAt: 0,
        mounted: false,
        mountId: 'cavalo_colorido',
        outfitId: 'citizen',
        outfitColors:
          vocId === 'knight'
            ? { head: 29, body: 9, legs: 10, feet: 32 }
            : vocId === 'paladin'
              ? { head: 6, body: 1, legs: 20, feet: 32 }
              : vocId === 'sorcerer'
                ? { head: 14, body: 15, legs: 32, feet: 10 }
                : { head: 24, body: 26, legs: 4, feet: 27 },
        addon1: false,
        addon2: false,
        tokens: 25,
        unlockedOutfits: ['citizen', 'knight_royal'],
        unlockedMounts: ['cavalo_colorido'],
        unlockedAddons: { addon1: false, addon2: false },
      },
      currentZone: 'town',
      gmSamCoinGrantClaimed: false,
      currentFloor: 0,
      equipment: {
        elmo: 'leather_helmet',
        armadura: isCaster ? 'mage_tunic' : 'leather_armor',
        pernas: 'leather_legs',
        botas: 'leather_boots',
        arma:
          isPaladin
            ? 'hunter_bow'
            : vocId === 'knight'
              ? 'short_sword'
              : vocId === 'druid'
                ? 'apprentice_rod'
                : 'apprentice_wand',
        escudo: isCaster ? 'novice_spellbook' : 'wooden_shield',
        anel: null,
        amuleto: null,
        mochila: 'leather_backpack',
        municao: isPaladin ? 'quiver_arrows' : null,
      },
      equipUpgrades: {
        elmo: 0,
        armadura: 0,
        pernas: 0,
        botas: 0,
        arma: 0,
        escudo: 0,
        anel: 0,
        amuleto: 0,
        mochila: 0,
        municao: 0,
      },
      equipRarities: {},
      backpack: bp,
      settings: {
        autoHunt: false,
        autoRotate: true,
        activePreset: 'hunt',
        riskMode: 'balanced',
        targetPriority: 'nearest',
        retaliate: true,
        autoLoot: true,
        keepDistance: vocId !== 'knight',
        lureCount: 1,
        healHpPct: 68,
        healMpPct: 40,
        hotkeyAuto: autoMap,
        weatherMode: 'auto',
      },
      tasks: {
        activeId: 'task_tick',
        progress: {},
        completedCount: {},
      },
      bestiaryKills: {},
      chestsOpened: 0,
      marketOffers: CONFIG.initialMarketOffers.map((o) => ({ ...o })),
      marketHistory: [],
      wave: { number: 1, kills: 0 },
      analyzer: { startTime: Date.now(), xp: 0, lootGp: 0, wasteGp: 0, damageDealt: 0, kills: 0 },
      cooldowns: {},
      targetMonsterId: null,
      lastSavedAt: Date.now(),
    };
  }

  private initOnlinePeers() {
    this.onlinePeers = ONLINE_PEER_TEMPLATES.map((t) => ({
      ...t,
      renderX: t.x,
      renderY: t.y,
      moving: false,
      lastMoveAt: Date.now() + Math.floor(Math.random() * 1500),
    }));
  }

  private seedInitialChat() {
    this.addChat('local', 'Bem-vindo a Quimera Idle! Use F1–F12 ou ative a Caça Automática.', 'log-sys');
    this.addChat('world', 'O bônus global de XP (+10% fim de semana) está ativo em todas as instâncias.', 'log-sys', 'Sistema');
    this.addChat('trade', 'Vendo Albino Plate 780 gp no Market! Oferta ativa por 6 dias.', 'log-trade', 'Druidinha');
  }

  attachCanvases(gameCanvas: HTMLCanvasElement, minimapCanvas: HTMLCanvasElement) {
    this.canvas = gameCanvas;
    this.ctx = gameCanvas.getContext('2d');
    this.minimap = minimapCanvas;
    this.mctx = minimapCanvas.getContext('2d');
    this.resizeCanvas();
  }

  resizeCanvas() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.max(320, Math.floor(rect.width));
    this.canvas.height = Math.max(240, Math.floor(rect.height));
    this.lightCanvas.width = this.canvas.width;
    this.lightCanvas.height = this.canvas.height;
  }

  start() {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    this.lastWallTick = Date.now();
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.pushHud(true);
    const loop = (perfNow: number) => {
      this.tick(perfNow);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.saveGame();
  }

  dismissOfflineReport() {
    this.offlineReport = null;
    this.pushHud(true);
  }

  clearNpcClicked() {
    this.lastNpcClicked = null;
    this.pushHud(true);
  }

  setMinimapZoom(delta: number) {
    this.minimapZoom = Math.max(1, Math.min(2.5, Number((this.minimapZoom + delta).toFixed(2))));
    this.pushHud(true);
  }

  getHotkeys() {
    return getHotkeysForVocation(this.state.player.vocation);
  }

  setVocation(voc: VocationId) {
    if (!CONFIG.vocations[voc]) return;
    const prev = this.state.player.vocation;
    this.state.player.vocation = voc;
    this.state.settings.keepDistance = voc !== 'knight';

    // Desequipa itens incompatíveis com a nova vocação e equipa arma/escudo adequados se disponíveis
    const slotsToCheck: EquipSlot[] = ['arma', 'escudo', 'elmo', 'armadura', 'pernas', 'botas', 'municao'];
    for (const sl of slotsToCheck) {
      const id = this.state.equipment[sl];
      if (!id) continue;
      const itemDef = CONFIG.items[id];
      if (itemDef?.vocations !== undefined && !itemDef.vocations.includes(voc)) {
        const emptyIdx = this.state.backpack.findIndex((s) => s === null);
        if (emptyIdx !== -1) {
          const rar = this.state.equipRarities[sl];
          this.state.backpack[emptyIdx] = rar ? { itemId: id, qty: 1, rarity: rar } : { itemId: id, qty: 1 };
        }
        this.state.equipment[sl] = null;
        delete this.state.equipRarities[sl];
      }
    }

    // Tenta equipar da mochila o melhor item compatível para arma/escudo/armadura vazios
    for (const sl of slotsToCheck) {
      if (this.state.equipment[sl]) continue;
      const matchIdx = this.state.backpack.findIndex((bp) => {
        if (!bp) return false;
        const d = CONFIG.items[bp.itemId];
        return (
          d &&
          d.type === 'equip' &&
          d.slot === sl &&
          (!d.reqLevel || this.state.player.level >= d.reqLevel) &&
          (d.vocations === undefined || d.vocations.includes(voc))
        );
      });
      if (matchIdx >= 0) {
        const picked = this.state.backpack[matchIdx]!;
        this.state.equipment[sl] = picked.itemId;
        if (picked.rarity) this.state.equipRarities[sl] = picked.rarity;
        this.state.backpack[matchIdx] = null;
      }
    }

    // Garante equipamento inicial Tier 1 da vocação caso o jogador fique sem arma ou offhand
    if (!this.state.equipment.arma) {
      this.state.equipment.arma =
        voc === 'paladin'
          ? 'hunter_bow'
          : voc === 'knight'
            ? 'short_sword'
            : voc === 'druid'
              ? 'apprentice_rod'
              : 'apprentice_wand';
    }
    if (!this.state.equipment.escudo) {
      this.state.equipment.escudo =
        voc === 'sorcerer' || voc === 'druid' ? 'novice_spellbook' : 'wooden_shield';
    }

    this.state.player.hp = Math.min(this.getMaxHp(), this.state.player.hp);
    this.state.player.mp = Math.min(this.getMaxMp(), this.state.player.mp);
    const def = CONFIG.vocations[voc];
    SoundFX.spell();
    this.spawnEffect(this.state.player.x, this.state.player.y, def.accentColor, 32, 460, 'explosion');
    if (prev !== voc) {
      this.addChat('local', `Vocação alterada para ${def.name} (${def.title})!`, 'log-sys');
    }
    this.saveGame();
    this.pushHud(true);
  }

  toggleMount() {
    const p = this.state.player;
    p.mounted = !p.mounted;
    const mDef = MOUNTS.find((m) => m.id === p.mountId) || MOUNTS[0];
    SoundFX.spell();
    this.spawnEffect(p.x, p.y, p.mounted ? mDef.tintHex : '#94a3b8', 24, 340, 'heal');
    this.addChat(
      'local',
      p.mounted
        ? `Montou em ${mDef.name} (+${mDef.speedPct}% de velocidade)!`
        : `Desmontou de ${mDef.name}.`,
      'log-sys',
    );
    this.saveGame();
    this.pushHud(true);
  }

  setOutfitCustomization(opts: {
    outfitId?: string;
    outfitColors?: OutfitColors;
    addon1?: boolean;
    addon2?: boolean;
    mountId?: string;
    mounted?: boolean;
  }) {
    const p = this.state.player;
    const outfit = opts.outfitId ? OUTFITS.find((entry) => entry.id === opts.outfitId) : undefined;
    if (
      opts.outfitId &&
      p.unlockedOutfits.includes(opts.outfitId) &&
      outfit &&
      (!outfit.spriteSources || outfit.spriteSources[p.sex])
    ) {
      p.outfitId = opts.outfitId;
    }
    if (opts.outfitColors) {
      p.outfitColors = { ...opts.outfitColors };
    }
    if (typeof opts.addon1 === 'boolean' && (p.unlockedAddons.addon1 || !opts.addon1)) {
      p.addon1 = opts.addon1;
    }
    if (typeof opts.addon2 === 'boolean' && (p.unlockedAddons.addon2 || !opts.addon2)) {
      p.addon2 = opts.addon2;
    }
    if (opts.mountId && p.unlockedMounts.includes(opts.mountId)) {
      p.mountId = opts.mountId;
    }
    if (typeof opts.mounted === 'boolean') {
      p.mounted = opts.mounted;
    }
    SoundFX.spell();
    this.spawnEffect(p.x, p.y, '#e8cf7d', 22, 280, 'heal');
    this.saveGame();
    this.pushHud(true);
  }

  buyTokenUnlock(kind: 'outfit' | 'mount' | 'addon1' | 'addon2', id?: string): boolean {
    const p = this.state.player;
    if (kind === 'outfit' && id) {
      const def = OUTFITS.find((o) => o.id === id);
      if (!def || (def.spriteSources && !def.spriteSources[p.sex]) || p.unlockedOutfits.includes(id)) return false;
      if (p.tokens < def.tokenPrice) {
        this.addChat('local', `Antica Coins insuficientes para ${def.name} (${def.tokenPrice} Antica Coins).`, 'log-sys');
        return false;
      }
      p.tokens -= def.tokenPrice;
      p.unlockedOutfits = [...p.unlockedOutfits, id];
      p.outfitId = id;
      SoundFX.levelUp();
      this.spawnEffect(p.x, p.y, def.accentHex, 28, 420, 'explosion');
      this.addChat('local', `Outfit exclusivo "${def.name}" desbloqueado com ${def.tokenPrice} Antica Coins!`, 'log-loot');
      this.saveGame();
      this.pushHud(true);
      return true;
    }
    if (kind === 'mount' && id) {
      const def = MOUNTS.find((m) => m.id === id);
      if (!def || p.unlockedMounts.includes(id)) return false;
      if (p.tokens < def.tokenPrice) {
        this.addChat('local', `Antica Coins insuficientes para ${def.name} (${def.tokenPrice} Antica Coins).`, 'log-sys');
        return false;
      }
      p.tokens -= def.tokenPrice;
      p.unlockedMounts = [...p.unlockedMounts, id];
      p.mountId = id;
      p.mounted = true;
      SoundFX.levelUp();
      this.spawnEffect(p.x, p.y, def.tintHex, 28, 420, 'heal');
      this.addChat('local', `Montaria "${def.name}" desbloqueada com ${def.tokenPrice} Antica Coins!`, 'log-loot');
      this.saveGame();
      this.pushHud(true);
      return true;
    }
    if (kind === 'addon1') {
      if (p.unlockedAddons.addon1) return false;
      const cost = ADDON_DEFS.addon1.tokenPrice;
      if (p.tokens < cost) {
        this.addChat('local', `Antica Coins insuficientes para Addon 1 (${cost} Antica Coins).`, 'log-sys');
        return false;
      }
      p.tokens -= cost;
      p.unlockedAddons = { ...p.unlockedAddons, addon1: true };
      p.addon1 = true;
      SoundFX.levelUp();
      this.addChat('local', `Addon 1 desbloqueado e equipado por ${cost} Antica Coins!`, 'log-loot');
      this.saveGame();
      this.pushHud(true);
      return true;
    }
    if (kind === 'addon2') {
      if (p.unlockedAddons.addon2) return false;
      const cost = ADDON_DEFS.addon2.tokenPrice;
      if (p.tokens < cost) {
        this.addChat('local', `Antica Coins insuficientes para Addon 2 (${cost} Antica Coins).`, 'log-sys');
        return false;
      }
      p.tokens -= cost;
      p.unlockedAddons = { ...p.unlockedAddons, addon2: true };
      p.addon2 = true;
      SoundFX.levelUp();
      this.addChat('local', `Addon 2 desbloqueado e equipado por ${cost} Antica Coins!`, 'log-loot');
      this.saveGame();
      this.pushHud(true);
      return true;
    }
    return false;
  }

  selectMonster(uid: string) {
    const m = this.monsters.find((x) => x.uid === uid && x.alive);
    if (!m) return;
    if (this.state.targetMonsterId === m.uid) {
      this.state.targetMonsterId = null;
      this.addChat('local', `Alvo desmarcado: ${m.name}.`, 'log-sys');
    } else {
      this.state.targetMonsterId = m.uid;
      this.addChat('local', `Alvo selecionado: ${m.name}.`, 'log-sys');
    }
    this.pushHud(true);
  }

  getBestiaryBonuses() {
    let xpPct = 0;
    let dmgPct = 0;
    let dropPct = 0;
    for (const b of CONFIG.bestiary) {
      const kills = this.state.bestiaryKills[b.monsterType] || 0;
      if (kills >= b.goal) {
        if (b.bonusType === 'xp') xpPct += b.bonusPct;
        else if (b.bonusType === 'dmg') dmgPct += b.bonusPct;
        else dropPct += b.bonusPct;
      }
    }
    return { xpPct, dmgPct, dropPct };
  }

  private getStatRarityMult(rarity?: Rarity): number {
    if (rarity === 'epic') return 1.3;
    if (rarity === 'rare') return 1.15;
    return 1;
  }

  private triggerShake(mag: number, durationMs: number) {
    this.screenShakeMag = Math.max(this.screenShakeMag, mag);
    this.screenShakeUntil = Math.max(this.screenShakeUntil, performance.now() + durationMs);
  }

  private spawnHitParticles(wx: number, wy: number, colors: string[], count = 8, spread = 2.6) {
    const nowPerf = performance.now();
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.45 + Math.random() * 0.9) * spread;
      this.hitParticles.push({
        x: wx + 0.5 + (Math.random() - 0.5) * 0.25,
        y: wy + 0.5 + (Math.random() - 0.5) * 0.25,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.65,
        color: colors[i % colors.length],
        size: 1.8 + Math.random() * 2.4,
        createdAt: nowPerf,
        duration: 320 + Math.random() * 240,
      });
    }
  }

  getMaxHp(): number {
    const voc = CONFIG.vocations[this.state.player.vocation] || CONFIG.vocations.knight;
    const base = voc.baseHp + (this.state.player.level - 1) * voc.hpPerLevel;
    return Math.floor(base * (1 + voc.hpBonusPct / 100));
  }

  getMaxMp(): number {
    const voc = CONFIG.vocations[this.state.player.vocation] || CONFIG.vocations.knight;
    const base = voc.baseMp + (this.state.player.level - 1) * voc.mpPerLevel;
    return Math.floor(base * (1 + voc.mpBonusPct / 100));
  }

  getEquipBonuses() {
    let atk = 0, def = 0, speed = 0;
    const voc = CONFIG.vocations[this.state.player.vocation] || CONFIG.vocations.knight;
    for (const slot of EQUIP_SLOTS) {
      const id = this.state.equipment[slot];
      if (!id) continue;
      const item = CONFIG.items[id];
      if (!item) continue;
      const tier = this.state.equipUpgrades[slot] || 0;
      const rarityMult = this.getStatRarityMult(this.state.equipRarities[slot]);
      const mult = (1 + tier * 0.22) * rarityMult;
      const ammoBonus = slot === 'municao' && voc.id === 'paladin' ? 1.5 : 1;
      const shieldBonus = slot === 'escudo' ? voc.shieldBlockMult : 1;
      atk += Math.round((item.atk || 0) * mult * ammoBonus);
      def += Math.round((item.def || 0) * mult * shieldBonus);
      speed += (item.speed || 0) + (slot === 'botas' ? tier * 2 : 0);
    }
    return { atk, def, speed };
  }

  getTotalAttack(): number {
    const eq = this.getEquipBonuses();
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
    const skillContrib =
      voc.id === 'paladin'
        ? p.distanceSkill * 1.05
        : voc.id === 'sorcerer' || voc.id === 'druid'
          ? p.magicLevel * 2.35 + p.swordSkill * 0.25
          : p.swordSkill * 0.96;
    const bestiaryDmgMult = 1 + this.getBestiaryBonuses().dmgPct / 100;
    return Math.floor((eq.atk + skillContrib + p.level * 1.45) * voc.atkMult * bestiaryDmgMult);
  }

  getTotalDefense(now = Date.now()): number {
    const eq = this.getEquipBonuses();
    const voc = CONFIG.vocations[this.state.player.vocation] || CONFIG.vocations.knight;
    let def = Math.floor(
      (eq.def + this.state.player.shieldSkill * (voc.id === 'knight' ? 0.72 : 0.5) + this.state.player.level * 0.65) *
        voc.defMult,
    );
    if (this.state.player.shieldUntil > now) def = Math.floor(def * 1.35);
    return def;
  }

  getMoveDelayMs(now = Date.now()): number {
    const eq = this.getEquipBonuses();
    let mult = 1 + eq.speed / 100;
    if (this.state.player.hasteUntil > now) mult += 0.35;
    if (this.state.player.slowUntil > now) mult /= 1.45;
    if (this.state.player.mounted) {
      const mDef = MOUNTS.find((m) => m.id === this.state.player.mountId) || MOUNTS[0];
      mult += mDef.speedPct / 100;
    }
    return Math.max(92, Math.floor(CONFIG.playerBase.baseMoveMs / mult));
  }

  getAttackDelayMs(): number {
    const eq = this.getEquipBonuses();
    const mult = 1 + eq.speed / 220;
    return Math.max(500, Math.floor(CONFIG.playerBase.baseAttackMs / mult));
  }

  getCap(): number {
    const voc = CONFIG.vocations[this.state.player.vocation] || CONFIG.vocations.knight;
    const used = this.state.backpack.reduce((acc, s) => acc + (s ? Math.min(25, s.qty * 2) : 0), 0);
    return Math.max(40, voc.baseCap + (this.state.player.level - 1) * voc.capPerLevel - used);
  }

  private addChat(
    channel: ChatChannel,
    text: string,
    cls: ChatEntry['cls'] = 'log-hit',
    sender?: string,
  ) {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    this.chatMessages.push({ id: this.chatSeq++, channel, time: `${hh}:${mm}`, sender, text, cls });
    if (this.chatMessages.length > 90) this.chatMessages.shift();
  }

  sendChatMessage(channel: ChatChannel, text: string) {
    const clean = text.trim();
    if (!clean) return;
    const cls: ChatEntry['cls'] = channel === 'trade' ? 'log-trade' : channel === 'world' ? 'log-sys' : 'log-hit';
    this.addChat(channel, clean, cls, this.state.player.name || CONFIG.playerBase.name);
    this.pushHud(true);
  }

  private spawnFloatText(wx: number, wy: number, text: string, color = '#ffffff', crit = false) {
    this.floatingTexts.push({
      x: wx,
      y: wy,
      text,
      color,
      createdAt: performance.now(),
      duration: crit ? 1180 : 950,
      crit,
    });
  }

  private spawnEffect(
    wx: number,
    wy: number,
    color: string,
    radius = 20,
    duration = 360,
    kind: EffectKind = 'ring',
    angle = 0,
    spriteId?: MagicEffectId,
  ) {
    this.effects.push({ x: wx, y: wy, color, radius, createdAt: performance.now(), duration, kind, angle, spriteId });
  }

  private initMonsters() {
    const zoneId = this.state.currentZone;
    const activeFloor = this.state.currentFloor;
    if (zoneId === 'town') {
      const m0 = activeFloor === 0 ? WorldMap.active : WorldMap.generateZoneMap('town', 0);
      this.floorMonsters[0] = m0.spawnPoints.map((sp) =>
        this.createMonsterFromSpawn(sp, !!sp.isSubBoss, 0),
      );
      this.floorMonsters[1] = [];
    } else {
      const m0 = activeFloor === 0 ? WorldMap.active : WorldMap.generateZoneMap(zoneId, 0);
      const m1 = activeFloor === 1 ? WorldMap.active : WorldMap.generateZoneMap(zoneId, 1);
      this.floorMonsters[0] = m0.spawnPoints.map((sp) => this.createMonsterFromSpawn(sp, !!sp.isSubBoss, 0));
      this.floorMonsters[1] = m1.spawnPoints.map((sp) => this.createMonsterFromSpawn(sp, !!sp.isSubBoss, 1));
    }
    this.floorLoot = { 0: [], 1: [] };
    this.monsters = this.floorMonsters[activeFloor];
    this.groundLoot = this.floorLoot[activeFloor];
    this.initAutoPatrol(activeFloor);
  }

  private createMonsterFromSpawn(sp: SpawnPoint, isBoss: boolean, floor: 0 | 1 = this.state.currentFloor): MonsterInstance {
    const tpl = CONFIG.monsters[sp.type];
    const floorBonus = floor === 1 ? 1.25 : 1;
    const hpMult = (isBoss ? 2.4 : 1) * floorBonus;
    const dmgMult = (isBoss ? 1.32 : 1) * (floor === 1 ? 1.15 : 1);
    const xpMult = (isBoss ? 3.0 : 1) * (floor === 1 ? 1.3 : 1);

    return {
      uid: `${sp.id}_${Math.random().toString(36).slice(2, 7)}`,
      spawnId: sp.id,
      spawnX: sp.x,
      spawnY: sp.y,
      type: sp.type,
      name: isBoss ? `Alfa ${tpl.name}` : tpl.name,
      sprite: tpl.sprite,
      boss: isBoss,
      isDummy: !!tpl.isDummy,
      x: sp.x,
      y: sp.y,
      renderX: sp.x,
      renderY: sp.y,
      dir: 'down',
      moving: false,
      hp: Math.floor(tpl.maxHp * hpMult),
      maxHp: Math.floor(tpl.maxHp * hpMult),
      minDmg: Math.floor(tpl.minDmg * dmgMult),
      maxDmg: Math.floor(tpl.maxDmg * dmgMult),
      attackMs: tpl.attackMs,
      moveMs: tpl.moveMs,
      xp: Math.floor(tpl.xp * xpMult),
      respawnMs: tpl.isDummy ? tpl.respawnMs : Math.max(7500, Math.round(tpl.respawnMs * 1.7)),
      alive: true,
      respawnAt: 0,
      lastAttackAt: 0,
      lastAbilityAt: 0,
      lastMoveAt: 0,
    };
  }

  private initAutoPatrol(floor: 0 | 1, fromPlayerPos = false) {
    const map = WorldMap.active;
    if (map.zoneId === 'town') {
      this.autoPatrolRoute = [];
      this.autoPatrolIndex = 0;
      return;
    }

    const remaining = map.spawnPoints.map((sp) => ({ x: sp.x, y: sp.y }));
    const route: Array<{ x: number; y: number; kind: 'spawn' | 'stairs' }> = [];
    let cx = fromPlayerPos
      ? this.state.player.x
      : floor === 0
        ? map.entryPoint.x
        : (map.stairsPoint?.x ?? map.entryPoint.x);
    let cy = fromPlayerPos
      ? this.state.player.y
      : floor === 0
        ? map.entryPoint.y
        : (map.stairsPoint?.y ?? map.entryPoint.y);

    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = Math.abs(remaining[i].x - cx) + Math.abs(remaining[i].y - cy);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const picked = remaining.splice(bestIdx, 1)[0];
      route.push({ x: picked.x, y: picked.y, kind: 'spawn' });
      cx = picked.x;
      cy = picked.y;
    }

    if (map.stairsPoint) {
      route.push({ x: map.stairsPoint.x, y: map.stairsPoint.y, kind: 'stairs' });
    }

    this.autoPatrolRoute = route;
    this.autoPatrolIndex = 0;
  }

  goToZone(zoneId: ZoneId, _floor: 0 | 1 = 0) {
    if (!CONFIG.zones[zoneId]) return;
    this.state.currentZone = zoneId;
    this.state.currentFloor = 0;
    const map = WorldMap.loadZone(zoneId, 0);
    this.state.player.x = map.entryPoint.x;
    this.state.player.y = map.entryPoint.y;
    this.state.player.renderX = map.entryPoint.x;
    this.state.player.renderY = map.entryPoint.y;
    this.state.targetMonsterId = null;
    this.manualMovePath = [];
    this.steppedOffStairs = true;
    this.effects = [];
    this.projectiles = [];
    this.initMonsters();
    this.spawnEffect(map.entryPoint.x, map.entryPoint.y, '#38bdf8', 32, 460);
    this.addChat('local', `Teleportado para ${WorldMap.getZoneLabel(zoneId, 0)}.`, 'log-sys');
    this.saveGame();
    this.pushHud(true);
  }

  returnToTown() {
    this.goToZone('town', 0);
  }

  private getStairAt(x: number, y: number): { x: number; y: number } | null {
    const list = WorldMap.active.stairsPoints;
    if (list && list.length > 0) {
      return list.find((s) => s.x === x && s.y === y) || null;
    }
    const sp = WorldMap.active.stairsPoint;
    return sp && sp.x === x && sp.y === y ? sp : null;
  }

  private transitionFloorViaStairs(stairOverride?: { x: number; y: number }) {
    const curStairs =
      stairOverride ||
      this.getStairAt(this.state.player.x, this.state.player.y) ||
      WorldMap.active.stairsPoint;
    if (!curStairs) return;

    const prevFloor = this.state.currentFloor;
    const nextFloor: 0 | 1 = prevFloor === 0 ? 1 : 0;

    this.floorMonsters[prevFloor] = this.monsters;
    this.floorLoot[prevFloor] = this.groundLoot;

    this.state.currentFloor = nextFloor;
    const map = WorldMap.loadZone(this.state.currentZone, nextFloor);

    this.monsters = this.floorMonsters[nextFloor];
    this.groundLoot = this.floorLoot[nextFloor];

    const matchingStair =
      map.stairsPoints?.find((s) => s.x === curStairs.x && s.y === curStairs.y) ||
      map.stairsPoint ||
      map.entryPoint;
    const dest = matchingStair;
    this.state.player.x = dest.x;
    this.state.player.y = dest.y;
    this.state.player.renderX = dest.x;
    this.state.player.renderY = dest.y;
    this.state.targetMonsterId = null;
    this.manualMovePath = [];
    this.effects = [];
    this.projectiles = [];
    this.lastStairsStepAt = Date.now();
    this.steppedOffStairs = false;
    this.initAutoPatrol(nextFloor);

    this.spawnEffect(dest.x, dest.y, '#38bdf8', 26, 380);
    if (this.state.currentZone === 'town') {
      this.addChat(
        'local',
        nextFloor === 1 ? 'Subiu a escada para o 2º Andar de Thais.' : 'Desceu a escada para o Térreo de Thais.',
        'log-sys',
      );
    } else {
      this.addChat(
        'local',
        nextFloor === 1 ? 'Desceu a escada para o Subsolo.' : 'Subiu a escada para o Térreo.',
        'log-sys',
      );
    }
    this.saveGame();
    this.pushHud(true);
  }

  private spawnWaveBoss() {
    if (this.state.currentZone === 'town') return;
    const sps = WorldMap.active.spawnPoints;
    if (sps.length === 0) return;
    const sp = sps[Math.floor(Math.random() * sps.length)];
    const boss = this.createMonsterFromSpawn(sp, true);
    this.monsters.push(boss);
    this.addChat('local', `ONDA ${this.state.wave.number}! Um ${boss.name} surgiu na instância!`, 'log-sys');
    this.spawnFloatText(boss.x, boss.y - 0.6, 'CHEFE DA ONDA!', '#fbbf24');
  }

  countItem(itemId: string): number {
    let total = 0;
    for (const slot of this.state.backpack) {
      if (slot && slot.itemId === itemId) total += slot.qty;
    }
    return total;
  }

  private addItemToBackpack(itemId: string, qty = 1, rarity?: Rarity): boolean {
    const def = CONFIG.items[itemId];
    if (!def) return false;
    if (itemId === 'gold_coin') {
      this.state.player.gold += qty;
      return true;
    }
    if (def.stackable && !rarity) {
      for (let i = 0; i < this.state.backpack.length; i++) {
        const s = this.state.backpack[i];
        if (s && s.itemId === itemId && s.qty < 999) {
          const add = Math.min(qty, 999 - s.qty);
          s.qty += add;
          qty -= add;
          if (qty <= 0) return true;
        }
      }
    }
    while (qty > 0) {
      const emptyIdx = this.state.backpack.findIndex((s) => s === null);
      if (emptyIdx === -1) return false;
      const put = def.stackable ? Math.min(qty, 999) : 1;
      this.state.backpack[emptyIdx] = rarity ? { itemId, qty: put, rarity } : { itemId, qty: put };
      qty -= put;
    }
    return true;
  }

  private consumeItem(itemId: string, qty = 1): boolean {
    let remaining = qty;
    for (let i = 0; i < this.state.backpack.length; i++) {
      const s = this.state.backpack[i];
      if (s && s.itemId === itemId) {
        if (s.qty > remaining) {
          s.qty -= remaining;
          return true;
        } else {
          remaining -= s.qty;
          this.state.backpack[i] = null;
          if (remaining <= 0) return true;
        }
      }
    }
    return remaining < qty;
  }

  private dropMonsterLoot(m: MonsterInstance) {
    if (m.isDummy) return;
    const tpl = CONFIG.monsters[m.type];
    const mult = m.boss ? 2.8 : 1;
    const gold = Math.floor((tpl.goldMin + Math.random() * (tpl.goldMax - tpl.goldMin + 1)) * mult);
    const items: Array<{ itemId: string; qty: number; rarity?: Rarity }> = [];
    const dropBonusMult = 1 + this.getBestiaryBonuses().dropPct / 100;

    for (const entry of tpl.lootTable) {
      const baseChance = m.boss ? Math.min(0.95, entry.chance * 2.4) : entry.chance;
      if (Math.random() <= Math.min(0.98, baseChance * dropBonusMult)) {
        items.push({ itemId: entry.itemId, qty: 1 });
      }
    }

    if (m.boss) {
      const chestPool = [
        'wyvern_sword',
        'fire_sword',
        'arbalest_crossbow',
        'warsinger_bow',
        'glacial_rod',
        'arcane_scepter',
        'tower_shield',
        'demon_shield',
        'warding_spellbook',
        'umbral_spellbook',
        'albino_plate',
        'knight_armor',
        'paladin_armor',
        'master_archer_armor',
        'focus_cape',
        'royal_robe',
        'royal_helmet',
        'knight_legs',
        'boots_of_haste',
        'sword_ring',
        'platinum_amulet',
        'royal_backpack',
        'burst_arrows',
        'crystalline_arrows',
      ];
      const rolledId = chestPool[Math.floor(Math.random() * chestPool.length)];
      const rolledRarity: Rarity = Math.random() < 0.32 ? 'epic' : 'rare';
      items.unshift({ itemId: rolledId, qty: 1, rarity: rolledRarity });

      const chest: GroundLoot = {
        id: 'chest_' + Math.random().toString(36).slice(2, 8),
        x: m.x,
        y: m.y,
        gold: Math.max(85, gold),
        items,
        isChest: true,
      };
      this.groundLoot.push(chest);
      this.spawnEffect(m.x, m.y, '#fbbf24', 36, 520, 'explosion');
      this.spawnFloatText(m.x, m.y - 0.55, 'BAÚ DO CHEFE!', '#fde047', true);
      this.addChat('local', `${m.name} deixou cair um Baú Dourado de Chefe!`, 'log-loot');
      return;
    }

    const drop: GroundLoot = {
      id: 'loot_' + Math.random().toString(36).slice(2, 8),
      x: m.x,
      y: m.y,
      gold,
      items,
    };

    if (this.state.settings.autoLoot && Math.abs(m.x - this.state.player.x) <= 2 && Math.abs(m.y - this.state.player.y) <= 2) {
      this.collectLootObj(drop);
    } else {
      this.groundLoot.push(drop);
    }
  }

  private collectLootObj(lootObj: GroundLoot) {
    let totalValue = 0;
    const parts: string[] = [];
    if (lootObj.gold > 0) {
      this.state.player.gold += lootObj.gold;
      totalValue += lootObj.gold;
      parts.push(`${lootObj.gold} gp`);
    }
    for (const it of lootObj.items) {
      const def = CONFIG.items[it.itemId];
      if (!def) continue;
      const ok = this.addItemToBackpack(it.itemId, it.qty, it.rarity);
      const rarMult = this.getStatRarityMult(it.rarity);
      const val = Math.round((def.sellPrice || 5) * rarMult) * it.qty;
      totalValue += val;
      const rarTag = it.rarity === 'epic' ? ' [Épico]' : it.rarity === 'rare' ? ' [Raro]' : '';
      if (ok) {
        parts.push(`${def.name}${rarTag}`);
      } else {
        const salvage = Math.max(1, Math.floor(val * 0.85));
        this.state.player.gold += salvage;
        parts.push(`${def.name}${rarTag} (${salvage}gp*)`);
      }
    }
    this.state.analyzer.lootGp += totalValue;
    if (lootObj.isChest) {
      this.state.chestsOpened = (this.state.chestsOpened || 0) + 1;
      SoundFX.levelUp();
      this.triggerShake(5.5, 320);
      this.spawnEffect(lootObj.x, lootObj.y, '#fbbf24', 44, 560, 'explosion');
      this.spawnHitParticles(lootObj.x, lootObj.y, ['#fde047', '#fbbf24', '#c084fc', '#38bdf8'], 18, 3.8);
      this.addChat('local', `Baú Dourado aberto! Recompensa: ${parts.join(', ')}.`, 'log-loot');
      this.spawnFloatText(lootObj.x, lootObj.y - 0.5, `BAÚ +${totalValue}gp!`, '#fde047', true);
    } else if (parts.length > 0) {
      SoundFX.coin();
      this.addChat('local', `Loot de criatura: ${parts.join(', ')}.`, 'log-loot');
      this.spawnFloatText(lootObj.x, lootObj.y - 0.3, `+${totalValue}`, '#fbbf24');
    }
    this.groundLoot = this.groundLoot.filter((l) => l.id !== lootObj.id);
    this.pushHud(true);
  }

  private grantXp(rawAmount: number, silentFloat = false) {
    const bestiaryXpMult = 1 + this.getBestiaryBonuses().xpPct / 100;
    const amount = Math.max(1, Math.round(rawAmount * bestiaryXpMult));
    const p = this.state.player;
    p.xp += amount;
    this.state.analyzer.xp += amount;
    if (!silentFloat) {
      this.spawnFloatText(p.x, p.y - 0.72, `+${amount}`, '#34d399');
    }

    let req = CONFIG.playerBase.xpCurve(p.level);
    while (p.xp >= req) {
      p.xp -= req;
      p.level += 1;
      p.hp = this.getMaxHp();
      p.mp = this.getMaxMp();
      p.soul = Math.min(200, p.soul + 2);
      SoundFX.levelUp();
      this.spawnEffect(p.x, p.y, '#fbbf24', 36, 650);
      this.spawnFloatText(p.x, p.y - 1.15, `LEVEL ${p.level}!`, '#fde047', true);
      this.addChat('local', `Parabéns! Você avançou para o Nível ${p.level}!`, 'log-sys');
      req = CONFIG.playerBase.xpCurve(p.level);
    }
  }

  private trainSkill(type: 'sword' | 'distance' | 'shield' | 'magic', points = 1) {
    const p = this.state.player;
    if (type === 'sword') {
      p.swordProg += points;
      const need = 18 + p.swordSkill * 4;
      if (p.swordProg >= need) {
        p.swordProg -= need;
        p.swordSkill += 1;
        this.spawnFloatText(p.x, p.y - 0.9, `+1 ESPADA`, '#38bdf8');
        this.addChat('local', `Skill de Espada subiu para ${p.swordSkill}!`, 'log-sys');
      }
    } else if (type === 'distance') {
      p.distanceProg += points;
      const need = 18 + p.distanceSkill * 4;
      if (p.distanceProg >= need) {
        p.distanceProg -= need;
        p.distanceSkill += 1;
        this.spawnFloatText(p.x, p.y - 0.9, `+1 DISTÂNCIA`, '#fbbf24');
        this.addChat('local', `Skill de Distância subiu para ${p.distanceSkill}!`, 'log-sys');
      }
    } else if (type === 'shield') {
      p.shieldProg += points;
      const need = 20 + p.shieldSkill * 4;
      if (p.shieldProg >= need) {
        p.shieldProg -= need;
        p.shieldSkill += 1;
        this.addChat('local', `Skill de Escudo subiu para ${p.shieldSkill}!`, 'log-sys');
      }
    } else {
      p.magicProg += points;
      const need = 35 + p.magicLevel * 18;
      if (p.magicProg >= need) {
        p.magicProg -= need;
        p.magicLevel += 1;
        this.addChat('local', `Magic Level subiu para ${p.magicLevel}!`, 'log-sys');
      }
    }
  }

  private updateTaskProgress(monsterType: MonsterKey) {
    for (const task of CONFIG.tasks) {
      if (task.monsterType === monsterType) {
        const cur = this.state.tasks.progress[task.id] || 0;
        if (cur < task.required) {
          this.state.tasks.progress[task.id] = cur + 1;
          if (cur + 1 === task.required) {
            this.addChat('local', `Task "${task.title}" pronta para resgatar!`, 'log-sys');
          }
        }
      }
    }
  }

  selectTask(taskId: string) {
    if (!CONFIG.tasks.some((t) => t.id === taskId)) return;
    this.state.tasks.activeId = taskId;
    this.saveGame();
    this.pushHud(true);
  }

  claimTaskReward(taskId: string) {
    const task = CONFIG.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const prog = this.state.tasks.progress[taskId] || 0;
    if (prog < task.required) return;

    this.state.tasks.progress[taskId] = 0;
    this.state.tasks.completedCount[taskId] = (this.state.tasks.completedCount[taskId] || 0) + 1;
    this.state.player.gold += task.rewardGold;
    this.state.player.tokens = (this.state.player.tokens || 0) + 2;
    this.state.analyzer.lootGp += task.rewardGold;
    this.grantXp(task.rewardXp);
    if (task.rewardStones > 0) {
      this.addItemToBackpack('forge_stone', task.rewardStones);
    }
    SoundFX.levelUp();
    this.addChat(
      'local',
      `Task "${task.title}" concluída! +${task.rewardXp} XP, +${task.rewardGold} gp, +${task.rewardStones} Pedra(s) e +2 Antica Coins!`,
      'log-loot',
    );
    this.saveGame();
    this.pushHud(true);
  }

  private damageMonster(m: MonsterInstance, dmg: number, color = '#f87171', crit = false) {
    if (!m.alive) return;
    this.state.analyzer.damageDealt += dmg;
    this.spawnFloatText(m.x, m.y - (crit ? 0.5 : 0.35), crit ? `CRIT! -${dmg}` : `-${dmg}`, crit ? '#fde047' : color, crit);

    if (m.isDummy) {
      // Bonecos de treino treinam apenas skills de combate; nunca concedem XP de nível
      return;
    }

    m.hp -= dmg;
    if (crit) this.triggerShake(3.2, 160);
    if (m.hp <= 0) {
      m.hp = 0;
      m.alive = false;
      m.respawnAt = Date.now() + m.respawnMs;
      if (this.state.targetMonsterId === m.uid) this.state.targetMonsterId = null;

      this.addChat('local', `${m.name} derrotado (+${m.xp} XP).`, 'log-hit');
      this.grantXp(m.xp);
      this.dropMonsterLoot(m);
      this.updateTaskProgress(m.type);
      this.state.analyzer.kills += 1;
      if (m.boss) {
        this.state.player.tokens = (this.state.player.tokens || 0) + 2;
        this.addChat('local', `Chefe abatido! Você recebeu +2 Antica Coins.`, 'log-loot');
      }

      const prevBest = this.state.bestiaryKills[m.type] || 0;
      this.state.bestiaryKills[m.type] = prevBest + 1;
      const bEntry = CONFIG.bestiary.find((b) => b.monsterType === m.type);
      if (bEntry && prevBest < bEntry.goal && prevBest + 1 >= bEntry.goal) {
        SoundFX.levelUp();
        this.addChat('local', `Bestiário de ${m.name} completo! Bônus permanente ${bEntry.bonusLabel} desbloqueado!`, 'log-sys');
      }

      this.state.wave.kills += 1;
      if (this.state.wave.kills >= CONFIG.waves.killsPerWave) {
        this.state.wave.kills = 0;
        this.state.wave.number += 1;
        const bXp = this.state.wave.number * CONFIG.waves.bonusXpPerWave;
        const bGold = this.state.wave.number * CONFIG.waves.bonusGoldPerWave;
        this.state.player.gold += bGold;
        this.state.analyzer.lootGp += bGold;
        this.grantXp(bXp);
        this.addChat('local', `Onda ${this.state.wave.number - 1} concluída! Bônus +${bXp} XP e +${bGold} gp.`, 'log-sys');
        this.spawnWaveBoss();
      }

      if (m.boss && !m.spawnId.includes('subboss')) {
        const killedFloor = this.state.currentFloor;
        setTimeout(() => {
          this.floorMonsters[killedFloor] = this.floorMonsters[killedFloor].filter((x) => x.uid !== m.uid);
          if (this.state.currentFloor === killedFloor) {
            this.monsters = this.floorMonsters[killedFloor];
          }
        }, 600);
      }
    }
  }

  getTargetMonster(): MonsterInstance | null {
    if (!this.state.targetMonsterId) return null;
    const m = this.monsters.find((x) => x.uid === this.state.targetMonsterId && x.alive);
    if (!m) this.state.targetMonsterId = null;
    return m || null;
  }

  triggerHotkey(index: number, isAuto = false): boolean {
    const hk = this.getHotkeys()[index];
    if (!hk) return false;
    const now = Date.now();
    const cdEnd = this.state.cooldowns[hk.id] || 0;
    if (now < cdEnd) return false;

    const p = this.state.player;
    const maxHp = this.getMaxHp();
    const maxMp = this.getMaxMp();

    if (hk.type === 'potion' && hk.itemId) {
      const itemDef = CONFIG.items[hk.itemId];
      if (!itemDef || this.countItem(hk.itemId) <= 0) return false;
      if (itemDef.subType === 'hp' && p.hp >= maxHp) return false;
      if (itemDef.subType === 'mp' && p.mp >= maxMp) return false;

      this.consumeItem(hk.itemId, 1);
      this.state.analyzer.wasteGp += itemDef.buyPrice;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;

      if (itemDef.subType === 'hp') {
        const heal = (itemDef.healHp || 115) + Math.floor(Math.random() * 18);
        p.hp = Math.min(maxHp, p.hp + heal);
        SoundFX.heal();
        this.spawnEffect(p.x, p.y, '#ef4444', 18, 300);
        this.spawnFloatText(p.x, p.y - 0.5, `+${heal} HP`, '#6ee7b7');
        this.addChat('local', `Usou ${itemDef.name} (+${heal} HP).`, 'log-heal');
      } else {
        const mana = (itemDef.healMp || 80) + Math.floor(Math.random() * 14);
        p.mp = Math.min(maxMp, p.mp + mana);
        SoundFX.heal();
        this.spawnEffect(p.x, p.y, '#3b82f6', 18, 300);
        this.spawnFloatText(p.x, p.y - 0.5, `+${mana} MP`, '#93c5fd');
        this.addChat('local', `Usou ${itemDef.name} (+${mana} MP).`, 'log-heal');
      }
      this.pushHud(true);
      return true;
    }

    const manaCost = hk.mana || 0;
    if (p.mp < manaCost) {
      if (!isAuto) this.addChat('local', `Mana insuficiente para ${hk.name}.`, 'log-dmg');
      return false;
    }

    if (hk.type === 'heal') {
      if (isAuto && p.hp >= maxHp) return false;
      p.mp -= manaCost;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;
      this.trainSkill('magic', manaCost);
      const healMult = p.vocation === 'druid' ? 1.18 : 1;
      const heal = Math.floor(((hk.power || 75) + p.magicLevel * 6 + p.level * 1.5) * healMult);
      p.hp = Math.min(maxHp, p.hp + heal);
      if (p.vocation === 'druid') {
        p.regenUntil = Math.max(p.regenUntil || 0, now + 6500);
      }
      SoundFX.heal();
      this.spawnEffect(p.x, p.y, '#34d399', 24, 420, 'heal', 0, hk.effectId);
      this.spawnFloatText(p.x, p.y - 0.5, `+${heal}`, '#6ee7b7');
      this.addChat('local', `${hk.name}: +${heal} HP${p.vocation === 'druid' ? ' + Regeneração' : ''}.`, 'log-heal');
      this.pushHud(true);
      return true;
    }

    if (hk.type === 'buff_haste') {
      if (isAuto && p.hasteUntil > now + 1500) return false;
      p.mp -= manaCost;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;
      p.hasteUntil = now + (hk.durationMs || 14000);
      this.trainSkill('magic', manaCost);
      SoundFX.spell();
      this.spawnEffect(p.x, p.y, '#38bdf8', 22, 420, 'ring', 0, hk.effectId);
      this.spawnFloatText(p.x, p.y - 0.6, 'UTANI HUR!', '#7dd3fc');
      this.addChat('local', 'Utani Hur ativo (+35% velocidade).', 'log-sys');
      this.pushHud(true);
      return true;
    }

    if (hk.type === 'buff_shield') {
      const isManaShield = p.vocation === 'sorcerer';
      const activeUntil = isManaShield ? p.manaShieldUntil : p.shieldUntil;
      if (isAuto && activeUntil > now + 1500) return false;
      p.mp -= manaCost;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;
      if (isManaShield) {
        p.manaShieldUntil = now + (hk.durationMs || 16000);
      } else {
        p.shieldUntil = now + (hk.durationMs || 14000);
        if (p.vocation === 'druid') p.regenUntil = Math.max(p.regenUntil || 0, now + 8000);
      }
      this.trainSkill('magic', manaCost);
      SoundFX.spell();
      this.spawnEffect(p.x, p.y, isManaShield ? '#a855f7' : '#60a5fa', 24, 450, 'ring', 0, hk.effectId);
      this.spawnFloatText(p.x, p.y - 0.6, isManaShield ? 'UTAMO VITA!' : `${hk.name.toUpperCase()}!`, isManaShield ? '#d8b4fe' : '#93c5fd');
      this.addChat(
        'local',
        isManaShield
          ? 'Utamo Vita ativo (Escudo de Mana absorve dano com MP)!'
          : `${hk.name} ativo (+35% defesa).`,
        'log-sys',
      );
      this.pushHud(true);
      return true;
    }

    const aliveMonsters = this.monsters.filter((m) => m.alive);
    const target =
      this.getTargetMonster() ||
      aliveMonsters.find((m) => Math.hypot(m.x - p.x, m.y - p.y) <= (hk.range || 1.6));

    const vocDef = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;

    if (hk.type === 'aoe') {
      const range = hk.range || 1.6;
      const hits = aliveMonsters.filter((m) => Math.hypot(m.x - p.x, m.y - p.y) <= range + 0.3);
      if (hits.length === 0) return false;
      p.mp -= manaCost;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;
      this.trainSkill('magic', manaCost);
      SoundFX.spell();
      const col =
        p.vocation === 'druid'
          ? '#34d399'
          : p.vocation === 'sorcerer'
            ? '#f97316'
            : hk.id === 'exori_mas'
              ? '#fbbf24'
              : hk.id === 'exori_gran'
                ? '#f87171'
                : '#38bdf8';
      this.spawnEffect(p.x, p.y, col, range * 28, 450, 'explosion', 0, hk.effectId);
      this.triggerShake(2.6, 150);
      for (const m of hits) {
        const base = this.getTotalAttack() + p.magicLevel * 3;
        const isCrit = Math.random() < vocDef.critChance;
        const dmg = Math.max(
          1,
          Math.floor(base * (hk.mult || 1.5) * vocDef.spellMult * (0.85 + Math.random() * 0.3) * (isCrit ? 1.5 : 1)),
        );
        if (p.vocation === 'druid' && !m.isDummy) {
          m.slowUntil = now + 4000;
          m.poisonUntil = now + 5000;
          m.poisonDmg = Math.max(5, Math.floor(dmg * 0.18));
        }
        this.spawnHitParticles(m.x, m.y, [col, '#fef08a', '#ffffff'], 7, 2.5);
        this.damageMonster(m, dmg, col, isCrit);
      }
      this.addChat('local', `${hk.name} atingiu ${hits.length} criatura(s)!`, 'log-hit');
      this.pushHud(true);
      return true;
    }

    if (hk.type === 'ranged' || hk.type === 'ranged_aoe') {
      if (!target || Math.hypot(target.x - p.x, target.y - p.y) > (hk.range || 4.5) + 0.4) return false;
      p.mp -= manaCost;
      this.state.cooldowns[hk.id] = now + hk.cooldownMs;
      this.trainSkill('magic', manaCost);
      SoundFX.spell();

      const pColor =
        p.vocation === 'druid'
          ? '#4ade80'
          : hk.id === 'sd_rune'
            ? '#c084fc'
            : hk.id === 'gfb_rune'
              ? '#fb923c'
              : vocDef.accentColor;
      this.projectiles.push({
        sx: p.x, sy: p.y, tx: target.x, ty: target.y,
        color: pColor, createdAt: performance.now(), duration: 170,
        kind: p.vocation === 'paladin' ? 'arrow' : 'orb',
        missileId: hk.missileId,
      });

      const base = this.getTotalAttack() + p.magicLevel * 4;
      if (hk.type === 'ranged_aoe') {
        this.spawnEffect(target.x, target.y, pColor, 48, 440, 'explosion', 0, hk.effectId);
        const splash = aliveMonsters.filter((m) => Math.hypot(m.x - target.x, m.y - target.y) <= 1.9);
        for (const m of splash) {
          const isCrit = Math.random() < vocDef.critChance;
          const dmg = Math.max(
            1,
            Math.floor(base * (hk.mult || 1.7) * vocDef.spellMult * (0.85 + Math.random() * 0.3) * (isCrit ? 1.5 : 1)),
          );
          if (p.vocation === 'druid' && !m.isDummy) {
            m.slowUntil = now + 4000;
            m.poisonUntil = now + 5000;
            m.poisonDmg = Math.max(5, Math.floor(dmg * 0.18));
          }
          this.spawnHitParticles(m.x, m.y, [pColor, '#fde047'], 8, 2.6);
          this.damageMonster(m, dmg, pColor, isCrit);
        }
        this.addChat('local', `${hk.name} explodiu em ${splash.length} alvo(s)!`, 'log-hit');
      } else {
        this.spawnEffect(target.x, target.y, pColor, 26, 360, 'explosion', 0, hk.effectId);
        const isCrit = Math.random() < vocDef.critChance;
        const dmg = Math.max(
          1,
          Math.floor(base * (hk.mult || 1.45) * vocDef.spellMult * (0.88 + Math.random() * 0.25) * (isCrit ? 1.55 : 1)),
        );
        if (p.vocation === 'druid' && !target.isDummy) {
          target.slowUntil = now + 4200;
          target.poisonUntil = now + 5000;
          target.poisonDmg = Math.max(5, Math.floor(dmg * 0.2));
        }
        this.spawnHitParticles(target.x, target.y, [pColor, '#ffffff'], 7, 2.2);
        this.damageMonster(target, dmg, pColor, isCrit);
      }
      this.pushHud(true);
      return true;
    }

    return false;
  }

  private stepToward(
    entity: { x: number; y: number; dir: Direction; lastMoveAt: number; moving: boolean },
    nx: number,
    ny: number,
    now: number,
    delayMs: number,
  ): boolean {
    if (now - entity.lastMoveAt < delayMs) return false;
    const dx = nx - entity.x;
    const dy = ny - entity.y;
    if (dx > 0) entity.dir = 'right';
    else if (dx < 0) entity.dir = 'left';
    else if (dy > 0) entity.dir = 'down';
    else if (dy < 0) entity.dir = 'up';
    entity.x = nx;
    entity.y = ny;
    entity.lastMoveAt = now;
    entity.moving = true;
    return true;
  }

  private getOccupiedSet(ignoreEntity: MonsterInstance | null = null): Set<number> {
    const set = new Set<number>();
    for (const m of this.monsters) {
      if (m.alive && m !== ignoreEntity) set.add(m.y * WorldMap.W + m.x);
    }
    return set;
  }

  private performMeleeAttack(m: MonsterInstance, now: number) {
    const p = this.state.player;
    if (now - p.lastAttackAt < this.getAttackDelayMs()) return;
    p.lastAttackAt = now;

    const dx = m.x - p.x;
    const dy = m.y - p.y;
    if (Math.abs(dx) >= Math.abs(dy)) p.dir = dx >= 0 ? 'right' : 'left';
    else p.dir = dy >= 0 ? 'down' : 'up';

    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
    const atk = this.getTotalAttack();
    const isCrit = Math.random() < voc.critChance;
    const dmg = Math.max(2, Math.floor(atk * (0.78 + Math.random() * 0.52) * (isCrit ? 1.6 : 1)));
    const angle = Math.atan2(dy, dx);

    if (voc.combatStyle === 'melee') {
      SoundFX.hit();
      this.trainSkill('sword', 1);
      this.spawnEffect(m.x, m.y, isCrit ? '#fbbf24' : '#e0f2fe', isCrit ? 26 : 20, 260, 'slash', angle);
      this.spawnHitParticles(m.x, m.y, ['#ef4444', '#fca5a5', '#fde047'], isCrit ? 10 : 6, 2.4);
      this.damageMonster(m, dmg, '#ffffff', isCrit);
    } else {
      const pCol =
        voc.combatStyle === 'ranged_bow'
          ? '#fde047'
          : voc.combatStyle === 'magic_fire'
            ? '#fb923c'
            : '#34d399';
      const effectId: MagicEffectId =
        voc.combatStyle === 'ranged_bow'
          ? 'holy'
          : p.vocation === 'sorcerer'
            ? 'fire'
            : 'nature';
      const missileId: MissileSpriteId =
        voc.combatStyle === 'ranged_bow'
          ? 'holy'
          : p.vocation === 'sorcerer'
            ? 'fire'
            : 'nature';
      SoundFX.spell();
      this.trainSkill(voc.combatStyle === 'ranged_bow' ? 'distance' : 'magic', voc.combatStyle === 'ranged_bow' ? 1 : 2);
      this.projectiles.push({
        sx: p.x,
        sy: p.y,
        tx: m.x,
        ty: m.y,
        color: pCol,
        createdAt: performance.now(),
        duration: 150,
        kind: voc.combatStyle === 'ranged_bow' ? 'arrow' : 'orb',
        missileId,
      });
      if (voc.combatStyle === 'magic_nature' && !m.isDummy) {
        m.slowUntil = now + 3200;
        m.poisonUntil = now + 4500;
        m.poisonDmg = Math.max(4, Math.floor(dmg * 0.2));
      }
      this.spawnEffect(m.x, m.y, pCol, isCrit ? 24 : 18, 260, 'explosion', 0, effectId);
      this.spawnHitParticles(m.x, m.y, [pCol, '#ffffff', '#fde047'], isCrit ? 10 : 6, 2.5);
      this.damageMonster(m, dmg, pCol, isCrit);
    }
  }

  private runAutoHunt(now: number) {
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
    const maxHp = this.getMaxHp();
    const maxMp = this.getMaxMp();
    const hpPct = (p.hp / maxHp) * 100;
    const mpPct = (p.mp / maxMp) * 100;

    const riskOffset = this.state.settings.riskMode === 'conservative' ? 12 : this.state.settings.riskMode === 'aggressive' ? -12 : 0;
    const effectiveHealPct = Math.min(92, Math.max(25, this.state.settings.healHpPct + riskOffset));

    if (hpPct < effectiveHealPct) {
      let healed = false;
      if (hpPct < 42 && this.state.settings.hotkeyAuto.exura_gran) healed = this.triggerHotkey(1, true);
      if (!healed && this.state.settings.hotkeyAuto.exura) healed = this.triggerHotkey(0, true);
      if (!healed && this.state.settings.hotkeyAuto.hp_potion) healed = this.triggerHotkey(10, true);
    }

    if (mpPct < this.state.settings.healMpPct && this.state.settings.hotkeyAuto.mp_potion) {
      this.triggerHotkey(11, true);
    }

    if (now < p.recoverUntil && hpPct < 85) return;

    if (this.state.settings.autoLoot && this.groundLoot.length > 0) {
      let nearestLoot: GroundLoot | null = null;
      let bestD = 999;
      for (const l of this.groundLoot) {
        const d = Math.abs(l.x - p.x) + Math.abs(l.y - p.y);
        if (d < bestD) { bestD = d; nearestLoot = l; }
      }
      if (nearestLoot && bestD <= 8) {
        if (bestD === 0) {
          this.collectLootObj(nearestLoot);
          return;
        }
        const path = WorldMap.findPath(p.x, p.y, nearestLoot.x, nearestLoot.y, this.getOccupiedSet());
        if (path && path.length > 0) {
          this.stepToward(p, path[0].x, path[0].y, now, this.getMoveDelayMs(now));
          return;
        }
      }
    }

    if (this.state.currentZone === 'town') return;

    if (this.autoPatrolRoute.length === 0) {
      this.initAutoPatrol(this.state.currentFloor, true);
    }

    let wp = this.autoPatrolRoute[this.autoPatrolIndex];
    let target = this.getTargetMonster();
    if (target) {
      const targetDist = Math.abs(target.x - p.x) + Math.abs(target.y - p.y);
      if (target.isDummy || targetDist > 11) {
        this.state.targetMonsterId = null;
        target = null;
      }
    }

    if (!target) {
      const candidates = this.monsters.filter((m) => {
        if (!m.alive || m.isDummy) return false;
        const distPlayer = Math.abs(m.x - p.x) + Math.abs(m.y - p.y);
        if (distPlayer <= 6) return true;
        if (wp && wp.kind === 'spawn') {
          const distWp = Math.abs(m.x - wp.x) + Math.abs(m.y - wp.y);
          if (distWp <= 4) return true;
        }
        return false;
      });
      let bestScore = Infinity;
      for (const m of candidates) {
        const dist = Math.abs(m.x - p.x) + Math.abs(m.y - p.y);
        let score = dist - (m.boss ? 2 : 0);
        if (this.state.settings.targetPriority === 'lowest_hp') {
          score = (m.hp / m.maxHp) * 20 + dist * 0.4;
        } else if (this.state.settings.targetPriority === 'highest_xp') {
          score = -m.xp * 0.25 + dist;
        }
        if (score < bestScore) {
          bestScore = score;
          target = m;
        }
      }
      if (target) this.state.targetMonsterId = target.uid;
    }

    if (target) {
      const cheb = Math.max(Math.abs(target.x - p.x), Math.abs(target.y - p.y));
      if (this.state.settings.keepDistance && voc.attackRange > 1 && cheb <= 1) {
        const dirs = [
          [p.x - target.x, 0],
          [0, p.y - target.y],
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ];
        for (const [dx, dy] of dirs) {
          const sx = Math.sign(dx);
          const sy = Math.sign(dy);
          if (sx === 0 && sy === 0) continue;
          const nx = p.x + sx;
          const ny = p.y + sy;
          const occupied = this.monsters.some((m) => m.alive && m.x === nx && m.y === ny);
          if (WorldMap.isWalkable(nx, ny) && !occupied && Math.max(Math.abs(target.x - nx), Math.abs(target.y - ny)) >= 2) {
            if (this.stepToward(p, nx, ny, now, this.getMoveDelayMs(now))) break;
          }
        }
      }

      if (cheb <= voc.attackRange) {
        this.performMeleeAttack(target, now);
      } else {
        let path = WorldMap.findPath(p.x, p.y, target.x, target.y, this.getOccupiedSet());
        if (!path) path = WorldMap.findPath(p.x, p.y, target.x, target.y, null);
        if (path && path.length > 0) {
          const next = path[0];
          const blocker = this.monsters.find((m) => m.alive && m.x === next.x && m.y === next.y);
          if (!blocker) this.stepToward(p, next.x, next.y, now, this.getMoveDelayMs(now));
          else if (!blocker.isDummy) this.performMeleeAttack(blocker, now);
        }
      }

      if (this.state.settings.autoRotate) {
        const hotkeys = this.getHotkeys();
        for (let i = 2; i <= 9; i++) {
          const hk = hotkeys[i];
          if (hk && this.state.settings.hotkeyAuto[hk.id]) {
            if (this.triggerHotkey(i, true)) break;
          }
        }
      }
      return;
    }

    // Patrulha completa da cave: parte superior -> escada -> subsolo -> volta pela escada -> repete
    if (this.autoPatrolRoute.length > 0) {
      wp = this.autoPatrolRoute[this.autoPatrolIndex];
      if (!wp) {
        this.autoPatrolIndex = 0;
        wp = this.autoPatrolRoute[0];
      }

      if (wp.kind === 'stairs' && p.x === wp.x && p.y === wp.y) {
        this.transitionFloorViaStairs();
        return;
      }

      if (wp.kind === 'spawn' && Math.max(Math.abs(p.x - wp.x), Math.abs(p.y - wp.y)) <= 2) {
        this.autoPatrolIndex = (this.autoPatrolIndex + 1) % this.autoPatrolRoute.length;
        wp = this.autoPatrolRoute[this.autoPatrolIndex];
      }

      if (wp) {
        let path = WorldMap.findPath(p.x, p.y, wp.x, wp.y, this.getOccupiedSet());
        if (!path) path = WorldMap.findPath(p.x, p.y, wp.x, wp.y, null);
        if (path && path.length > 0) {
          const nxt = path[0];
          const blocker = this.monsters.find((m) => m.alive && m.x === nxt.x && m.y === nxt.y);
          if (blocker && !blocker.isDummy) {
            this.state.targetMonsterId = blocker.uid;
            this.performMeleeAttack(blocker, now);
          } else if (!blocker) {
            this.stepToward(p, nxt.x, nxt.y, now, this.getMoveDelayMs(now));
          }
        } else if (wp.kind === 'spawn') {
          this.autoPatrolIndex = (this.autoPatrolIndex + 1) % this.autoPatrolRoute.length;
        }
      }
    }
  }

  private updateMonsters(now: number) {
    const p = this.state.player;
    const isTown = this.state.currentZone === 'town';

    if (!isTown) {
      const otherFloor: 0 | 1 = this.state.currentFloor === 0 ? 1 : 0;
      for (const om of this.floorMonsters[otherFloor]) {
        if (!om.alive && now >= om.respawnAt) {
          om.alive = true;
          om.hp = om.maxHp;
          om.x = om.spawnX;
          om.y = om.spawnY;
          om.renderX = om.x;
          om.renderY = om.y;
        }
      }
    }

    for (const m of this.monsters) {
      if (!m.alive) {
        if (now >= m.respawnAt) {
          m.alive = true;
          m.hp = m.maxHp;
          m.x = m.spawnX;
          m.y = m.spawnY;
          m.renderX = m.x;
          m.renderY = m.y;
          m.lastAbilityAt = 0;
          this.spawnEffect(m.x, m.y, '#a855f7', 16, 300);
        }
        continue;
      }

      if (m.isDummy || isTown) continue;

      // Dano contínuo de veneno aplicado por Druid
      if (m.poisonUntil && now < m.poisonUntil && m.poisonDmg && now - (m.poisonTickAt || 0) >= 1000) {
        m.poisonTickAt = now;
        this.damageMonster(m, m.poisonDmg, '#4ade80', false);
        if (!m.alive) continue;
      }

      const slowMoveMult = m.slowUntil && now < m.slowUntil ? 1.45 : 1;
      const slowAtkMult = m.slowUntil && now < m.slowUntil ? 1.3 : 1;
      const effMoveMs = Math.floor(m.moveMs * slowMoveMult);
      const effAtkMs = Math.floor(m.attackMs * slowAtkMult);

      const dist = Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y));
      const aggroRange = m.boss ? 8 : 6;
      const monsterTemplate = CONFIG.monsters[m.type];
      const ability = monsterTemplate.abilities?.[0];
      const canCastAbility =
        !!ability &&
        dist <= ability.range &&
        now - m.lastAbilityAt >= ability.cooldownMs &&
        now - m.lastAttackAt >= effAtkMs;

      if (dist <= aggroRange) {
        if (dist <= 1 || canCastAbility) {
          if (now - m.lastAttackAt >= effAtkMs) {
            m.lastAttackAt = now;
            const usingAbility = dist > 1 && canCastAbility ? ability : undefined;
            if (usingAbility) m.lastAbilityAt = now;
            const baseDamage = m.minDmg + Math.floor(Math.random() * (m.maxDmg - m.minDmg + 1));
            const raw = usingAbility
              ? Math.floor(baseDamage * usingAbility.damageMultiplier)
              : baseDamage;
            const mitigated = Math.max(1, raw - Math.floor(this.getTotalDefense(now) * 0.55));
            this.trainSkill('shield', 1);
            const effectId = monsterTemplate.effectId || 'energy';
            const missileId = monsterTemplate.missileId || 'energy';
            const attackColor =
              effectId === 'fire' ? '#fb923c' :
                effectId === 'nature' ? '#4ade80' :
                  effectId === 'death' ? '#c084fc' :
                    effectId === 'holy' ? '#fde047' : '#38bdf8';
            this.projectiles.push({
              sx: m.x,
              sy: m.y,
              tx: p.x,
              ty: p.y,
              color: attackColor,
              createdAt: performance.now(),
              duration: 140,
              kind: 'sprite',
              missileId,
            });
            this.spawnEffect(
              p.x,
              p.y,
              attackColor,
              usingAbility?.areaRadius ? 18 + usingAbility.areaRadius * 10 : 18,
              240,
              'explosion',
              0,
              effectId,
            );

            if (usingAbility?.manaDrain) {
              p.mp -= Math.min(p.mp, usingAbility.manaDrain);
            }
            if (usingAbility?.slowMs) {
              p.slowUntil = Math.max(p.slowUntil, now + usingAbility.slowMs);
            }

            if (p.manaShieldUntil > now && p.mp > 0) {
              const absorbed = Math.min(Math.floor(p.mp), mitigated);
              p.mp -= absorbed;
              const rem = mitigated - absorbed;
              this.spawnFloatText(p.x, p.y - 0.52, `-${absorbed} MP`, '#60a5fa');
              if (rem > 0) {
                p.hp -= rem;
                this.spawnFloatText(p.x, p.y - 0.25, `-${rem}`, '#f87171');
              }
            } else {
              p.hp -= mitigated;
              this.spawnFloatText(p.x, p.y - 0.4, `-${mitigated}`, '#f87171');
            }

            if (usingAbility) {
              this.addChat(
                'local',
                `${m.name} lançou ${usingAbility.name}${usingAbility.manaDrain ? ' e drenou mana' : ''}${usingAbility.slowMs ? ' e reduziu sua velocidade' : ''}.`,
                'log-dmg',
              );
            }

            if (p.hp <= 0) {
              p.hp = Math.floor(this.getMaxHp() * 0.65);
              p.mp = Math.floor(this.getMaxMp() * 0.65);
              p.recoverUntil = now + 3500;
              this.addChat('local', 'Você sofreu um golpe fatal e retornou ao Santuário de Aethel!', 'log-dmg');
              this.returnToTown();
              return;
            }
          }
        } else if (now - m.lastMoveAt >= effMoveMs) {
          const occ = this.getOccupiedSet(m);
          occ.add(p.y * WorldMap.W + p.x);
          const path = WorldMap.findPath(m.x, m.y, p.x, p.y, occ);
          if (path && path.length > 0) {
            const nxt = path[0];
            if (!(nxt.x === p.x && nxt.y === p.y)) {
              this.stepToward(m, nxt.x, nxt.y, now, effMoveMs);
            }
          }
        }
      } else if (now - m.lastMoveAt >= effMoveMs * 3.5) {
        const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
        const nx = m.x + dx;
        const ny = m.y + dy;
        const distHome = Math.abs(nx - m.spawnX) + Math.abs(ny - m.spawnY);
        const occupied =
          this.monsters.some((o) => o.alive && o.x === nx && o.y === ny) ||
          (p.x === nx && p.y === ny);
        if (distHome <= 2 && WorldMap.isWalkable(nx, ny) && !occupied) {
          this.stepToward(m, nx, ny, now, effMoveMs);
        } else {
          m.lastMoveAt = now;
        }
      }
    }
  }

  private updateOnlinePeers(now: number, perfNow: number) {
    if (this.state.currentZone === 'town') {
      for (const peer of this.onlinePeers) {
        if (peer.trainer) {
          peer.moving = Math.sin(perfNow * 0.008 + peer.homeX) > 0.7;
          continue;
        }
        if (now - peer.lastMoveAt > 2400) {
          const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
          const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
          const nx = peer.x + dx;
          const ny = peer.y + dy;
          const blocksDummyOrNpc =
            this.monsters.some((m) => Math.abs(m.x - nx) <= 1 && Math.abs(m.y - ny) <= 1) ||
            WorldMap.active.npcs.some((n) => n.x === nx && n.y === ny) ||
            this.onlinePeers.some((o) => o !== peer && o.x === nx && o.y === ny);
          if (
            Math.abs(nx - peer.homeX) + Math.abs(ny - peer.homeY) <= 3 &&
            WorldMap.isWalkable(nx, ny) &&
            !blocksDummyOrNpc &&
            !(this.state.player.x === nx && this.state.player.y === ny)
          ) {
            this.stepToward(peer, nx, ny, now, 400);
          } else {
            peer.lastMoveAt = now;
          }
        }
      }
    }

    if (perfNow - this.lastPeerChatTime > 24000) {
      this.lastPeerChatTime = perfNow;
      const samples: Array<{ ch: ChatChannel; sender: string; text: string; cls: ChatEntry['cls'] }> = [
        { ch: 'trade', sender: 'RaphaelPala', text: 'Compro Pedra de Forja 260gp cada!', cls: 'log-trade' },
        { ch: 'world', sender: 'Cannidira', text: 'Alguém indo Subsolo das Catacumbas? Loot está ótimo.', cls: 'log-sys' },
        { ch: 'trade', sender: 'Lendaa', text: 'Anunciei Seda de Viúva no Market, confiram lá!', cls: 'log-trade' },
        { ch: 'world', sender: 'TioPig', text: 'Acabei de forjar minha Espada Solar para +3!', cls: 'log-sys' },
      ];
      const pick = samples[Math.floor(Math.random() * samples.length)];
      this.addChat(pick.ch, pick.text, pick.cls, pick.sender);
    }
  }

  setJoystickDir(dx: number, dy: number) {
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);
    this.joystickDir = { dx: sx, dy: sy };
    if (sx !== 0 || sy !== 0) {
      this.manualMovePath = [];
      if (this.state.settings.autoHunt) {
        this.setAutoHunt(false);
        this.addChat('local', 'Auto-Hunt pausado para movimento manual.', 'log-sys');
      }
    }
  }

  private tryJoystickStep(now: number) {
    const { dx, dy } = this.joystickDir;
    if (dx === 0 && dy === 0) return;

    const p = this.state.player;
    const isFree = (tx: number, ty: number) =>
      WorldMap.isWalkable(tx, ty) && !this.monsters.some((m) => m.alive && m.x === tx && m.y === ty);

    const candidates: Array<[number, number]> = [];
    if (dx !== 0 && dy !== 0) {
      if (WorldMap.isWalkable(p.x + dx, p.y) || WorldMap.isWalkable(p.x, p.y + dy)) {
        candidates.push([p.x + dx, p.y + dy]);
      }
      candidates.push([p.x + dx, p.y], [p.x, p.y + dy]);
    } else {
      candidates.push([p.x + dx, p.y + dy]);
    }

    for (const [nx, ny] of candidates) {
      if (!isFree(nx, ny)) continue;
      if (this.stepToward(p, nx, ny, now, this.getMoveDelayMs(now))) {
        const curTarget = this.getTargetMonster();
        if (curTarget?.isDummy) {
          const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
          const cheb = Math.max(Math.abs(curTarget.x - p.x), Math.abs(curTarget.y - p.y));
          if (cheb > voc.attackRange) {
            this.state.targetMonsterId = null;
          }
        }
        const stairs = this.getStairAt(p.x, p.y);
        if (stairs) {
          if (this.steppedOffStairs && now - this.lastStairsStepAt > 900) {
            this.transitionFloorViaStairs(stairs);
          }
        } else {
          this.steppedOffStairs = true;
        }
      }
      break;
    }
  }

  movePlayerManualDir(dx: number, dy: number) {
    if (this.state.settings.autoHunt) {
      this.setAutoHunt(false);
      this.addChat('local', 'Auto-Hunt pausado para movimento manual.', 'log-sys');
    }
    this.manualMovePath = [];
    const p = this.state.player;
    const nx = p.x + dx;
    const ny = p.y + dy;
    const now = Date.now();
    if (!WorldMap.isWalkable(nx, ny)) return;
    const mon = this.monsters.find((m) => m.alive && m.x === nx && m.y === ny);
    if (mon) {
      this.state.targetMonsterId = mon.uid;
      this.performMeleeAttack(mon, now);
      return;
    }
    if (this.stepToward(p, nx, ny, now, this.getMoveDelayMs(now))) {
      const stairs = this.getStairAt(p.x, p.y);
      if (stairs) {
        if (this.steppedOffStairs && now - this.lastStairsStepAt > 900) {
          this.transitionFloorViaStairs(stairs);
        }
      } else {
        this.steppedOffStairs = true;
      }
    }
  }

  private simulateBackgroundHunt(elapsedSec: number) {
    if (!this.state.settings.autoHunt || this.state.currentZone === 'town') return;
    const simSec = Math.min(elapsedSec, 4 * 3600);
    if (simSec < 2) return;

    const zoneDef = CONFIG.zones[this.state.currentZone];
    const tpl = CONFIG.monsters[zoneDef.primaryMonster];
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
    const killRate = Math.max(0.14, (1 / Math.max(1.8, tpl.maxHp / Math.max(18, this.getTotalAttack()))) * (this.state.currentFloor === 1 ? 0.85 : 1));
    const kills = Math.max(1, Math.floor(simSec * killRate * 0.72));

    // Consumo realista de poções em segundo plano
    const hpPots = Math.min(this.countItem('health_potion'), Math.floor(simSec / 48));
    const mpPots = Math.min(this.countItem('mana_potion'), Math.floor(simSec / 55));
    if (hpPots > 0) {
      this.consumeItem('health_potion', hpPots);
      this.state.analyzer.wasteGp += hpPots * CONFIG.items.health_potion.buyPrice;
    }
    if (mpPots > 0) {
      this.consumeItem('mana_potion', mpPots);
      this.state.analyzer.wasteGp += mpPots * CONFIG.items.mana_potion.buyPrice;
    }

    const avgGold = (tpl.goldMin + tpl.goldMax) * 0.5;
    const goldGained = Math.floor(kills * avgGold);
    const xpGained = Math.floor(kills * tpl.xp);

    p.gold += goldGained;
    this.state.analyzer.lootGp += goldGained;
    this.state.analyzer.kills += kills;
    this.state.analyzer.damageDealt += kills * tpl.maxHp;
    this.state.bestiaryKills[tpl.id] = (this.state.bestiaryKills[tpl.id] || 0) + kills;
    for (let k = 0; k < kills; k++) this.updateTaskProgress(tpl.id);
    this.trainSkill(voc.combatStyle === 'ranged_bow' ? 'distance' : voc.combatStyle === 'melee' ? 'sword' : 'magic', Math.max(1, Math.floor(kills * 1.4)));
    this.grantXp(xpGained, true);

    const mins = Math.max(1, Math.round(simSec / 60));
    this.addChat('local', `Caça em segundo plano (${mins} min): ${kills}x ${tpl.name}, +${xpGained} XP e +${goldGained} gp.`, 'log-loot');
    this.saveGame();
    this.pushHud(true);
  }

  private tick(perfNow: number) {
    const now = Date.now();
    const wallDeltaSec = (now - this.lastWallTick) / 1000;
    this.lastWallTick = now;
    if (wallDeltaSec >= 2.0) {
      this.simulateBackgroundHunt(wallDeltaSec);
    }

    const dt = Math.max(0, Math.min(0.1, (perfNow - this.lastFrameTime) / 1000));
    this.lastFrameTime = perfNow;
    this.walkAnimClock += dt;
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;

    const inTown = this.state.currentZone === 'town';
    const regenMult = (inTown ? CONFIG.playerBase.townHealMult : 1) * voc.regenMult * (p.regenUntil > now ? 2.4 : 1);
    p.hp = Math.min(this.getMaxHp(), p.hp + CONFIG.playerBase.regenHpPerSec * regenMult * dt);
    p.mp = Math.min(this.getMaxMp(), p.mp + CONFIG.playerBase.regenMpPerSec * voc.regenMult * (inTown ? CONFIG.playerBase.townHealMult : 1) * dt);

    const onLoot = this.groundLoot.find((l) => l.x === p.x && l.y === p.y);
    if (onLoot) this.collectLootObj(onLoot);

    if (this.state.settings.autoHunt) {
      this.runAutoHunt(now);
    } else {
      const joystickActive = this.joystickDir.dx !== 0 || this.joystickDir.dy !== 0;
      if (joystickActive) {
        this.tryJoystickStep(now);
      } else if (this.manualMovePath.length > 0) {
        const nxt = this.manualMovePath[0];
        const occ = this.monsters.some((m) => m.alive && m.x === nxt.x && m.y === nxt.y);
        if (occ) {
          this.manualMovePath = [];
        } else if (this.stepToward(p, nxt.x, nxt.y, now, this.getMoveDelayMs(now))) {
          this.manualMovePath.shift();
          const stairs = this.getStairAt(p.x, p.y);
          if (stairs) {
            if (this.manualMovePath.length === 0 && this.steppedOffStairs) {
              this.transitionFloorViaStairs(stairs);
            }
          } else {
            this.steppedOffStairs = true;
          }
        }
      }
      const target = this.getTargetMonster();
      if (target) {
        const cheb = Math.max(Math.abs(target.x - p.x), Math.abs(target.y - p.y));
        if (cheb <= voc.attackRange) {
          this.performMeleeAttack(target, now);
        } else if (this.manualMovePath.length === 0 && !joystickActive) {
          const path = WorldMap.findPath(p.x, p.y, target.x, target.y, this.getOccupiedSet());
          if (path && path.length > 0) this.stepToward(p, path[0].x, path[0].y, now, this.getMoveDelayMs(now));
        }
      }
    }

    this.updateMonsters(now);
    this.updateOnlinePeers(now, perfNow);

    const lerpEntity = (e: { x: number; y: number; renderX: number; renderY: number; moving: boolean }) => {
      const dx = e.x - e.renderX;
      const dy = e.y - e.renderY;
      if (Math.hypot(dx, dy) < 0.03) {
        e.renderX = e.x;
        e.renderY = e.y;
        e.moving = false;
      } else {
        const spd = Math.min(1, dt * 11);
        e.renderX += dx * spd;
        e.renderY += dy * spd;
        e.moving = true;
      }
    };
    lerpEntity(p);
    for (const m of this.monsters) if (m.alive) lerpEntity(m);
    if (inTown) {
      for (const peer of this.onlinePeers) {
        if (!peer.trainer) lerpEntity(peer);
      }
    }

    this.effects = this.effects.filter((ef) => perfNow - ef.createdAt < ef.duration);
    this.floatingTexts = this.floatingTexts.filter((ft) => perfNow - ft.createdAt < ft.duration);
    this.projectiles = this.projectiles.filter((pr) => perfNow - pr.createdAt < pr.duration);
    for (const hp of this.hitParticles) {
      hp.x += hp.vx * dt;
      hp.y += hp.vy * dt;
      hp.vy += 4.2 * dt;
    }
    this.hitParticles = this.hitParticles.filter((hp) => perfNow - hp.createdAt < hp.duration);

    this.updateWeatherParticles(dt, now);

    this.renderWorld(perfNow, now);
    this.renderMinimap();

    if (perfNow - this.lastHudPush > 110) {
      this.pushHud(false);
      this.lastHudPush = perfNow;
    }

    if (perfNow - this.lastSaveTime > 5000) {
      this.saveGame();
      this.lastSaveTime = perfNow;
    }
  }

  private getCameraParams() {
    const c = this.canvas!;
    const zoom = c.width < 520 ? 1.25 : 1.55;
    const ts = CONFIG.tileSize * zoom;
    const p = this.state.player;
    const worldW = WorldMap.W * ts;
    const worldH = WorldMap.H * ts;

    let camX = p.renderX * ts + ts / 2 - c.width / 2;
    let camY = p.renderY * ts + ts / 2 - c.height / 2;
    camX = Math.max(0, Math.min(Math.max(0, worldW - c.width), camX));
    camY = Math.max(0, Math.min(Math.max(0, worldH - c.height), camY));
    if (worldW < c.width) camX = -(c.width - worldW) / 2;
    if (worldH < c.height) camY = -(c.height - worldH) / 2;

    return { zoom, ts, camX: Math.round(camX), camY: Math.round(camY) };
  }

  private getEffectiveWeather(now: number): 'clear' | 'magic_dust' | 'rain' {
    const mode = this.state.settings.weatherMode || 'auto';
    if (mode !== 'auto') return mode;
    const z = this.state.currentZone;
    if (z === 'catacomb' || z === 'ruins' || z === 'town') return 'magic_dust';
    if (z === 'meadow') {
      const slot = Math.floor(now / 120000) % 3;
      return slot === 1 ? 'rain' : 'magic_dust';
    }
    return 'magic_dust';
  }

  private updateWeatherParticles(dt: number, now: number) {
    if (!this.canvas) return;
    const wType = this.getEffectiveWeather(now);
    if (wType === 'clear') {
      if (this.weatherParticles.length > 0) this.weatherParticles = [];
      return;
    }
    const targetCount = wType === 'rain' ? 58 : 34;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    while (this.weatherParticles.length < targetCount) {
      this.weatherParticles.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: wType === 'rain' ? -95 - Math.random() * 45 : (Math.random() - 0.5) * 22,
        vy: wType === 'rain' ? 360 + Math.random() * 140 : -14 - Math.random() * 16,
        size: wType === 'rain' ? 1.4 : 1.5 + Math.random() * 2.2,
        alpha: wType === 'rain' ? 0.28 + Math.random() * 0.24 : 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
    if (this.weatherParticles.length > targetCount) {
      this.weatherParticles.length = targetCount;
    }

    for (const pt of this.weatherParticles) {
      if (wType === 'rain') {
        pt.vx = -105;
        pt.vy = 410;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.phase += dt * 2.4;

      if (pt.y > ch + 10) {
        pt.y = -10;
        pt.x = Math.random() * (cw + 80);
      } else if (pt.y < -10) {
        pt.y = ch + 10;
        pt.x = Math.random() * cw;
      }
      if (pt.x < -20) pt.x = cw + 15;
      else if (pt.x > cw + 20) pt.x = -15;
    }
  }

  private getInGameClock(now: number): {
    timeStr: string;
    period: 'Manhã' | 'Tarde' | 'Noite';
    weather: string;
    weatherMode: WeatherMode;
    nightFactor: number;
  } {
    // Ciclo completo de 24h in-game a cada 12 minutos reais
    const cycleMin = Math.floor((now / 500) % (24 * 60));
    const hh = Math.floor(cycleMin / 60);
    const mm = cycleMin % 60;
    const timeStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    let period: 'Manhã' | 'Tarde' | 'Noite' = 'Manhã';
    let nightFactor = 0;
    if (hh >= 6 && hh < 12) {
      period = 'Manhã';
      nightFactor = 0;
    } else if (hh >= 12 && hh < 18) {
      period = 'Tarde';
      nightFactor = 0.04;
    } else {
      period = 'Noite';
      nightFactor = 0.16;
    }
    const mode = this.state.settings.weatherMode || 'auto';
    const eff = this.getEffectiveWeather(now);
    const weather =
      eff === 'rain'
        ? 'Chuva Leve'
        : eff === 'magic_dust'
          ? this.state.currentZone === 'oasis' || this.state.currentZone === 'desert'
            ? 'Brisa Dourada'
            : 'Poeira Mágica'
          : 'Limpo';
    return { timeStr, period, weather, weatherMode: mode, nightFactor };
  }

  private getBakedTerrain(ts: number): HTMLCanvasElement {
    const map = WorldMap.active;
    const key = `${map.zoneId}_${map.floor}_${ts.toFixed(2)}`;
    if (this.terrainCanvas && this.terrainCacheKey === key) {
      return this.terrainCanvas;
    }

    const w = Math.ceil(WorldMap.W * ts);
    const h = Math.ceil(WorldMap.H * ts);
    const c = this.terrainCanvas || document.createElement('canvas');
    c.width = w;
    c.height = h;
    const tctx = c.getContext('2d')!;
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.lineJoin = 'round';
    tctx.lineCap = 'round';

    this.bakeTerrainCanvas(tctx, w, h, ts);
    this.terrainCanvas = c;
    this.terrainCacheKey = key;
    return c;
  }

  private getZoneLiquidPools(zoneId: ZoneId): Array<{ x: number; y: number; rx: number; ry: number; kind: 'water' | 'lava' }> {
    switch (zoneId) {
      case 'town':
        return [];
      case 'meadow':
        return [{ x: 2.5, y: 8.6, rx: 1.1, ry: 1.7, kind: 'water' }];
      case 'oasis':
        return [
          { x: 2.5, y: 4.4, rx: 1.1, ry: 2.0, kind: 'water' },
          { x: 2.6, y: 13.6, rx: 0.95, ry: 1.3, kind: 'water' },
        ];
      case 'desert':
        return [{ x: 2.4, y: 8.5, rx: 1.0, ry: 1.35, kind: 'water' }];
      case 'ruins':
        return [{ x: 2.3, y: 8.6, rx: 0.9, ry: 1.5, kind: 'lava' }];
      case 'gs_cave':
        return [{ x: 2.3, y: 9.0, rx: 0.9, ry: 1.5, kind: 'water' }];
      case 'dl_cave':
        return [
          { x: 2.4, y: 6.0, rx: 0.95, ry: 1.6, kind: 'lava' },
          { x: 22.8, y: 14.0, rx: 0.95, ry: 1.5, kind: 'lava' },
        ];
      case 'demon_cave':
        return [
          { x: 2.2, y: 8.5, rx: 0.85, ry: 2.0, kind: 'lava' },
          { x: 22.8, y: 8.5, rx: 0.85, ry: 2.0, kind: 'lava' },
        ];
      case 'catacomb':
        return [
          { x: 2.2, y: 8.5, rx: 0.85, ry: 2.0, kind: 'lava' },
          { x: 22.8, y: 8.5, rx: 0.85, ry: 2.0, kind: 'lava' },
        ];
      case 'gruta_norte':
        return [];
      default:
        return [];
    }
  }

  private bakeTerrainCanvas(
    tctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    ts: number,
  ) {
    const map = WorldMap.active;
    const rawTheme = CONFIG.zones[map.zoneId].floorTheme;
    const theme: 'sand' | 'grass' | 'stone' | 'ice' =
      rawTheme === 'ice'
        ? 'ice'
        : rawTheme === 'grass'
          ? 'grass'
          : rawTheme === 'sand'
            ? 'sand'
            : 'stone';
    const hash = (x: number, y: number, salt: number) => {
      const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
      return n - Math.floor(n);
    };

    // 1. Base orgânica contínua sem emendas de grade
    const bg = tctx.createLinearGradient(0, 0, w, h);
    if (theme === 'ice') {
      bg.addColorStop(0, '#5a87a0');
      bg.addColorStop(0.5, '#4b7891');
      bg.addColorStop(1, '#3d667e');
    } else if (theme === 'sand') {
      bg.addColorStop(0, '#edd393');
      bg.addColorStop(0.5, '#dbb769');
      bg.addColorStop(1, '#c5984b');
    } else if (theme === 'grass') {
      bg.addColorStop(0, '#629f4b');
      bg.addColorStop(0.5, '#4c833a');
      bg.addColorStop(1, '#39682c');
    } else {
      bg.addColorStop(0, '#505869');
      bg.addColorStop(0.5, '#3d4453');
      bg.addColorStop(1, '#2b313e');
    }
    tctx.fillStyle = bg;
    tctx.fillRect(0, 0, w, h);

    // Grandes dunas / clareiras iluminadas suaves para profundidade 2.5D
    for (let i = 0; i < 16; i++) {
      const px = hash(i, 1, 11) * w;
      const py = hash(i, 2, 17) * h;
      const rx = ts * (2.6 + hash(i, 3, 23) * 3.2);
      const warm = i % 2 === 0;
      const g = tctx.createRadialGradient(px - rx * 0.18, py - rx * 0.18, rx * 0.1, px, py, rx);
      if (theme === 'ice') {
        g.addColorStop(0, warm ? 'rgba(148, 206, 230, 0.22)' : 'rgba(28, 60, 82, 0.22)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (theme === 'sand') {
        g.addColorStop(0, warm ? 'rgba(254, 243, 199, 0.28)' : 'rgba(146, 94, 34, 0.22)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (theme === 'grass') {
        g.addColorStop(0, warm ? 'rgba(163, 230, 53, 0.16)' : 'rgba(20, 83, 45, 0.22)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        g.addColorStop(0, warm ? 'rgba(148, 163, 184, 0.15)' : 'rgba(15, 23, 42, 0.28)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      tctx.fillStyle = g;
      tctx.beginPath();
      tctx.arc(px, py, rx, 0, Math.PI * 2);
      tctx.fill();
    }

    // 2. Transições orgânicas arredondadas de biomas secundários OU pisos arquitetônicos de Thais
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        const tile = map.grid[y][x];
        if (
          tile === 'wall' ||
          tile === 'thais_wall' ||
          tile === 'carpet' ||
          tile === 'pit' ||
          tile === 'ice_wall' ||
          tile === 'earth_wall'
        ) {
          continue;
        }

        const tx = x * ts;
        const ty = y * ts;
        const rA = hash(x, y, 3);
        const rB = hash(x, y, 7);

        if (tile === 'water') {
          const wg = tctx.createLinearGradient(tx, ty, tx + ts, ty + ts);
          wg.addColorStop(0, '#1e64c8');
          wg.addColorStop(0.55, '#1852aa');
          wg.addColorStop(1, '#123e88');
          tctx.fillStyle = wg;
          tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
          // Borda espumante da costa se vizinho à direita/baixo/cima não for água
          const rightTile = map.grid[y]?.[x + 1];
          const botTile = map.grid[y + 1]?.[x];
          if (rightTile && rightTile !== 'water') {
            tctx.fillStyle = rightTile === 'snow' ? '#cbd5e1' : '#85582a';
            tctx.fillRect(tx + ts * 0.86, ty, ts * 0.14 + 0.5, ts + 0.5);
            tctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
            tctx.fillRect(tx + ts * 0.78, ty, ts * 0.08, ts + 0.5);
          }
          if (botTile && botTile !== 'water') {
            tctx.fillStyle = botTile === 'snow' ? '#cbd5e1' : '#85582a';
            tctx.fillRect(tx, ty + ts * 0.86, ts + 0.5, ts * 0.14 + 0.5);
            tctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
            tctx.fillRect(tx, ty + ts * 0.78, ts + 0.5, ts * 0.08);
          }
          continue;
        }

        if (tile === 'snow') {
          tctx.fillStyle = rA > 0.5 ? '#d8e0e8' : '#ccd6e0';
          tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
          for (let d = 0; d < 4; d++) {
            tctx.fillStyle = d % 2 === 0 ? '#f1f5f9' : '#94a3b8';
            tctx.fillRect(
              tx + hash(x + d, y, 51) * ts * 0.85,
              ty + hash(x, y + d, 59) * ts * 0.85,
              Math.max(1.5, ts * 0.06),
              Math.max(1.5, ts * 0.06),
            );
          }
          continue;
        }

        if (tile === 'cobble') {
          tctx.fillStyle = '#3b2e21';
          tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
          const cols = ['#6b553d', '#7c6449', '#5a4632', '#705d49'];
          for (let py = 0; py < 3; py++) {
            for (let px = 0; px < 3; px++) {
              const sSeed = hash(x * 3 + px, y * 3 + py, 19);
              const bx = tx + (px + 0.15 + (sSeed - 0.5) * 0.16) * (ts / 3);
              const by = ty + (py + 0.15 + (hash(px, py, x + y) - 0.5) * 0.16) * (ts / 3);
              const bw = (ts / 3) * 0.78;
              const bh = (ts / 3) * 0.74;
              tctx.fillStyle = cols[Math.floor(sSeed * cols.length) % cols.length];
              tctx.beginPath();
              tctx.roundRect(bx, by, bw, bh, ts * 0.07);
              tctx.fill();
              tctx.fillStyle = 'rgba(255,255,255,0.08)';
              tctx.fillRect(bx + 1, by + 1, bw * 0.6, Math.max(1, bh * 0.25));
            }
          }
          continue;
        }

        if (tile === 'slate') {
          tctx.fillStyle = (x + y) % 2 === 0 ? '#2b2e36' : '#31353e';
          tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
          tctx.strokeStyle = '#191b20';
          tctx.lineWidth = 1.2;
          tctx.strokeRect(tx + 0.5, ty + 0.5, ts - 1, ts - 1);
          tctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
          tctx.strokeRect(tx + 2, ty + 2, ts - 4, ts - 4);
          continue;
        }

        if (tile === 'checker') {
          const half = ts * 0.5;
          for (let qy = 0; qy < 2; qy++) {
            for (let qx = 0; qx < 2; qx++) {
              tctx.fillStyle = (qx + qy) % 2 === 0 ? '#d2be98' : '#967c5c';
              tctx.fillRect(tx + qx * half, ty + qy * half, half + 0.5, half + 0.5);
            }
          }
          tctx.strokeStyle = 'rgba(62, 44, 24, 0.25)';
          tctx.lineWidth = 1;
          tctx.strokeRect(tx, ty, ts, ts);
          continue;
        }

        if (tile === 'wood') {
          tctx.fillStyle = '#734b28';
          tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
          const plankH = ts / 3;
          for (let pIdx = 0; pIdx < 3; pIdx++) {
            tctx.fillStyle = pIdx % 2 === 0 ? '#81552f' : '#6a4423';
            tctx.fillRect(tx, ty + pIdx * plankH + 1, ts + 0.5, plankH - 1.5);
            tctx.fillStyle = 'rgba(30, 16, 6, 0.45)';
            tctx.fillRect(tx, ty + (pIdx + 1) * plankH - 1, ts + 0.5, 1.2);
          }
          continue;
        }

        if (map.zoneId === 'town') {
          if (tile === 'grass') {
            tctx.fillStyle = rA > 0.5 ? '#2f6b28' : '#285e21';
            tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
            if (rB > 0.45) {
              tctx.fillStyle = '#4ade80';
              tctx.fillRect(tx + rA * ts * 0.7, ty + rB * ts * 0.7, 2, 2);
            }
          } else if (tile === 'stone') {
            tctx.fillStyle = rA > 0.5 ? '#6d6962' : '#615d56';
            tctx.fillRect(tx, ty, ts + 0.5, ts + 0.5);
            tctx.strokeStyle = '#433f39';
            tctx.lineWidth = 1;
            tctx.strokeRect(tx + 1, ty + 1, ts - 2, ts - 2);
          }
          continue;
        }

        if (tile === theme) continue;

        const cx = (x + 0.5) * ts;
        const cy = (y + 0.5) * ts;
        const jitX = (hash(x, y, 1) - 0.5) * ts * 0.18;
        const jitY = (hash(x, y, 2) - 0.5) * ts * 0.18;

        if (tile === 'grass') {
          const rad = ts * 0.92;
          const gg = tctx.createRadialGradient(cx + jitX - ts * 0.12, cy + jitY - ts * 0.12, ts * 0.18, cx + jitX, cy + jitY, rad);
          gg.addColorStop(0, 'rgba(104, 168, 76, 0.95)');
          gg.addColorStop(0.62, 'rgba(71, 125, 54, 0.88)');
          gg.addColorStop(1, 'rgba(71, 125, 54, 0)');
          tctx.fillStyle = gg;
          tctx.beginPath();
          tctx.arc(cx + jitX, cy + jitY, rad, 0, Math.PI * 2);
          tctx.fill();
        } else if (tile === 'sand') {
          const rad = ts * 0.96;
          const sg = tctx.createRadialGradient(cx + jitX - ts * 0.15, cy + jitY - ts * 0.15, ts * 0.2, cx + jitX, cy + jitY, rad);
          sg.addColorStop(0, 'rgba(240, 214, 152, 0.95)');
          sg.addColorStop(0.6, 'rgba(211, 173, 98, 0.86)');
          sg.addColorStop(1, 'rgba(211, 173, 98, 0)');
          tctx.fillStyle = sg;
          tctx.beginPath();
          tctx.arc(cx + jitX, cy + jitY, rad, 0, Math.PI * 2);
          tctx.fill();
        } else if (tile === 'stone') {
          const rad = ts * 0.78;
          tctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          tctx.beginPath();
          tctx.ellipse(cx + jitX + ts * 0.06, cy + jitY + ts * 0.1, rad * 1.02, rad * 0.9, 0, 0, Math.PI * 2);
          tctx.fill();

          const stg = tctx.createRadialGradient(cx + jitX - ts * 0.2, cy + jitY - ts * 0.2, ts * 0.14, cx + jitX, cy + jitY, rad);
          stg.addColorStop(0, '#788296');
          stg.addColorStop(0.65, '#545d6f');
          stg.addColorStop(1, 'rgba(65, 72, 86, 0.12)');
          tctx.fillStyle = stg;
          tctx.beginPath();
          tctx.ellipse(cx + jitX, cy + jitY, rad, rad * 0.88, 0, 0, Math.PI * 2);
          tctx.fill();
        }
      }
    }

    // 3. Caminho sinuoso de terra batida nas áreas de caça (omitido em gelo glacial)
    if (map.zoneId !== 'town' && theme !== 'ice') {
      const ex = (map.entryPoint.x + 0.5) * ts;
      const ey = (map.entryPoint.y + 0.5) * ts;
      const st = map.stairsPoint
        ? { x: (map.stairsPoint.x + 0.5) * ts, y: (map.stairsPoint.y + 0.5) * ts }
        : { x: w * 0.76, y: h * 0.28 };

      const pathPts: Array<[number, number]> =
        map.zoneId === 'oasis'
          ? [
              [(9.5) * ts, (15.5) * ts],
              [(12.2) * ts, (12.8) * ts],
              [ex, ey],
              [(14.8) * ts, (8.6) * ts],
              [st.x, st.y],
              [(21.2) * ts, (9.4) * ts],
            ]
          : [
              [(5.2) * ts, (14.8) * ts],
              [(8.8) * ts, (12.2) * ts],
              [ex, ey],
              [(16.4) * ts, (7.6) * ts],
              [st.x, st.y],
            ];

      const traceSinuous = () => {
        tctx.beginPath();
        tctx.moveTo(pathPts[0][0], pathPts[0][1]);
        for (let i = 1; i < pathPts.length - 1; i++) {
          const mx = (pathPts[i][0] + pathPts[i + 1][0]) * 0.5;
          const my = (pathPts[i][1] + pathPts[i + 1][1]) * 0.5;
          tctx.quadraticCurveTo(pathPts[i][0], pathPts[i][1], mx, my);
        }
        const last = pathPts[pathPts.length - 1];
        tctx.lineTo(last[0], last[1]);
      };

      tctx.save();
      traceSinuous();
      tctx.strokeStyle = theme === 'stone' ? 'rgba(30, 34, 45, 0.42)' : 'rgba(116, 79, 41, 0.32)';
      tctx.lineWidth = ts * 1.15;
      tctx.stroke();

      traceSinuous();
      tctx.strokeStyle = theme === 'stone' ? 'rgba(98, 90, 82, 0.58)' : 'rgba(166, 121, 70, 0.62)';
      tctx.lineWidth = ts * 0.72;
      tctx.stroke();

      traceSinuous();
      tctx.strokeStyle = theme === 'stone' ? 'rgba(148, 138, 126, 0.34)' : 'rgba(218, 178, 120, 0.42)';
      tctx.lineWidth = ts * 0.32;
      tctx.stroke();
      tctx.restore();
    }

    // 4. Tapetes reais arredondados com borda dourada
    const carpetVisited = new Set<string>();
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (map.grid[y][x] !== 'carpet' || carpetVisited.has(`${x},${y}`)) continue;
        let x2 = x;
        while (x2 + 1 < WorldMap.W && map.grid[y][x2 + 1] === 'carpet') x2++;
        let y2 = y;
        outer: while (y2 + 1 < WorldMap.H) {
          for (let cx = x; cx <= x2; cx++) {
            if (map.grid[y2 + 1][cx] !== 'carpet') break outer;
          }
          y2++;
        }
        for (let cy = y; cy <= y2; cy++) {
          for (let cx = x; cx <= x2; cx++) carpetVisited.add(`${cx},${cy}`);
        }
        const rx = x * ts + ts * 0.08;
        const ry = y * ts + ts * 0.08;
        const rw = (x2 - x + 1) * ts - ts * 0.16;
        const rh = (y2 - y + 1) * ts - ts * 0.16;
        const r = ts * 0.28;

        tctx.fillStyle = 'rgba(4, 7, 14, 0.36)';
        tctx.beginPath();
        tctx.roundRect(rx + 3, ry + 5, rw, rh, r);
        tctx.fill();

        const cg = tctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
        cg.addColorStop(0, '#b91c1c');
        cg.addColorStop(0.5, '#991b1b');
        cg.addColorStop(1, '#6b1111');
        tctx.fillStyle = cg;
        tctx.beginPath();
        tctx.roundRect(rx, ry, rw, rh, r);
        tctx.fill();
        tctx.strokeStyle = '#fbbf24';
        tctx.lineWidth = Math.max(2, ts * 0.06);
        tctx.stroke();

        tctx.strokeStyle = 'rgba(254, 240, 138, 0.32)';
        tctx.lineWidth = 1.5;
        tctx.beginPath();
        tctx.roundRect(rx + ts * 0.14, ry + ts * 0.14, rw - ts * 0.28, rh - ts * 0.28, Math.max(4, r * 0.65));
        tctx.stroke();
      }
    }

    // 5. Micro-detalhes orgânicos (ondulações de duna, gelo fissurado Tibia, tufos de vegetação, pedrinhas 3D, lajes arredondadas)
    for (let y = 1; y < WorldMap.H - 1; y++) {
      for (let x = 1; x < WorldMap.W - 1; x++) {
        const tile = map.grid[y][x];
        if (
          map.zoneId === 'town' ||
          tile === 'wall' ||
          tile === 'thais_wall' ||
          tile === 'carpet' ||
          tile === 'pit' ||
          tile === 'ice_wall' ||
          tile === 'earth_wall'
        ) {
          continue;
        }
        const r1 = hash(x, y, 31);
        const r2 = hash(x, y, 47);
        const cx = (x + 0.2 + r1 * 0.6) * ts;
        const cy = (y + 0.2 + r2 * 0.6) * ts;

        if (tile === 'ice') {
          const tx = x * ts;
          const ty = y * ts;
          // Sutis placas de gelo estilo pixel Tibia com estrias diagonais
          if ((x + y) % 2 === 0 || r1 > 0.52) {
            tctx.fillStyle = r2 > 0.5 ? 'rgba(134, 188, 214, 0.14)' : 'rgba(34, 68, 90, 0.14)';
            tctx.fillRect(tx, ty, ts, ts);
          }

          // Estrias diagonais características do gelo do Tibia
          for (let s = 0; s < 4; s++) {
            const sx1 = tx + hash(x + s, y, 91 + s) * ts * 0.68;
            const sy1 = ty + ts * 0.22 + hash(x, y + s, 103 + s) * ts * 0.7;
            const len = ts * (0.24 + hash(x + s, y + s, 117) * 0.26);
            tctx.strokeStyle = s % 2 === 0 ? 'rgba(165, 214, 236, 0.38)' : 'rgba(36, 68, 88, 0.36)';
            tctx.lineWidth = Math.max(1, ts * 0.032);
            tctx.beginPath();
            tctx.moveTo(sx1, sy1);
            tctx.lineTo(sx1 + len, sy1 - len * 0.58);
            tctx.stroke();
          }

          // Pontinhos de geada/neve cintilante
          for (let d = 0; d < 4; d++) {
            const dx = tx + hash(x * 3 + d, y, 131) * ts * 0.9;
            const dy = ty + hash(x, y * 3 + d, 137) * ts * 0.9;
            tctx.fillStyle = d === 0 ? 'rgba(218, 242, 255, 0.45)' : 'rgba(54, 92, 116, 0.42)';
            tctx.fillRect(dx, dy, Math.max(1.5, ts * 0.045), Math.max(1.5, ts * 0.045));
          }

          // Tufos verdes esparsos no gelo (como os musgos da foto)
          if (r1 < 0.26) {
            tctx.fillStyle = 'rgba(14, 34, 24, 0.38)';
            tctx.beginPath();
            tctx.ellipse(cx, cy + ts * 0.04, ts * 0.13, ts * 0.055, 0, 0, Math.PI * 2);
            tctx.fill();
            const leafCols = ['#2f6629', '#4c943c', '#73bf57'];
            for (let b = -1; b <= 1; b++) {
              tctx.strokeStyle = leafCols[b + 1];
              tctx.lineWidth = Math.max(1.4, ts * 0.048);
              tctx.beginPath();
              tctx.moveTo(cx + b * ts * 0.03, cy + ts * 0.03);
              tctx.lineTo(cx + b * ts * 0.11, cy - ts * (0.09 + (b === 0 ? 0.05 : 0.01)));
              tctx.stroke();
            }
          } else if (r1 > 0.85) {
            // Pequenos fragmentos de cristal azul/violeta no gelo
            const cr = ts * 0.075;
            tctx.fillStyle = r2 > 0.5 ? '#6366f1' : '#38bdf8';
            tctx.beginPath();
            tctx.moveTo(cx, cy - cr);
            tctx.lineTo(cx + cr * 0.8, cy + cr * 0.3);
            tctx.lineTo(cx - cr * 0.7, cy + cr * 0.6);
            tctx.closePath();
            tctx.fill();
            tctx.strokeStyle = '#1e293b';
            tctx.lineWidth = 1;
            tctx.stroke();
          }
        } else if (tile === 'sand') {
          if (r1 < 0.36) {
            // Crista suave de duna com luz & sombra
            tctx.strokeStyle = 'rgba(254, 243, 199, 0.32)';
            tctx.lineWidth = Math.max(1.4, ts * 0.045);
            tctx.beginPath();
            tctx.moveTo(cx - ts * 0.26, cy + ts * 0.04);
            tctx.quadraticCurveTo(cx, cy - ts * 0.08, cx + ts * 0.28, cy + ts * 0.03);
            tctx.stroke();
            tctx.strokeStyle = 'rgba(138, 92, 34, 0.24)';
            tctx.beginPath();
            tctx.moveTo(cx - ts * 0.24, cy + ts * 0.09);
            tctx.quadraticCurveTo(cx, cy - ts * 0.03, cx + ts * 0.26, cy + ts * 0.08);
            tctx.stroke();
          } else if (r1 > 0.74) {
            // Pedrinha arredondada 3D na areia ou rachadura orgânica
            if (r2 < 0.45) {
              tctx.strokeStyle = 'rgba(110, 70, 26, 0.32)';
              tctx.lineWidth = 1.2;
              tctx.beginPath();
              tctx.moveTo(cx - ts * 0.14, cy);
              tctx.lineTo(cx, cy + ts * 0.06);
              tctx.lineTo(cx + ts * 0.15, cy - ts * 0.04);
              tctx.stroke();
            } else {
              const pr = ts * (0.06 + r2 * 0.055);
              tctx.fillStyle = 'rgba(70, 44, 16, 0.28)';
              tctx.beginPath();
              tctx.ellipse(cx + 2, cy + 2, pr * 1.15, pr * 0.85, 0, 0, Math.PI * 2);
              tctx.fill();
              const pg = tctx.createRadialGradient(cx - pr * 0.3, cy - pr * 0.3, 1, cx, cy, pr * 1.1);
              pg.addColorStop(0, '#e2e8f0');
              pg.addColorStop(1, '#64748b');
              tctx.fillStyle = pg;
              tctx.beginPath();
              tctx.ellipse(cx, cy, pr, pr * 0.78, r2 * 1.4, 0, Math.PI * 2);
              tctx.fill();
            }
          } else if (r2 > 0.82) {
            // Tufo desértico verde-oliva com pequena flor
            tctx.fillStyle = 'rgba(20, 45, 22, 0.26)';
            tctx.beginPath();
            tctx.ellipse(cx, cy + ts * 0.05, ts * 0.14, ts * 0.06, 0, 0, Math.PI * 2);
            tctx.fill();
            tctx.strokeStyle = '#65a30d';
            tctx.lineWidth = Math.max(1.5, ts * 0.05);
            for (const ang of [-0.45, 0, 0.45]) {
              tctx.beginPath();
              tctx.moveTo(cx, cy + ts * 0.03);
              tctx.quadraticCurveTo(cx + ang * ts * 0.22, cy - ts * 0.1, cx + ang * ts * 0.34, cy - ts * 0.14);
              tctx.stroke();
            }
          }
        } else if (tile === 'grass') {
          if (r1 < 0.56) {
            // Tufo de vegetação vibrante 3D + flores silvestres
            tctx.fillStyle = 'rgba(14, 46, 22, 0.26)';
            tctx.beginPath();
            tctx.ellipse(cx, cy + ts * 0.05, ts * 0.16, ts * 0.06, 0, 0, Math.PI * 2);
            tctx.fill();
            tctx.strokeStyle = r2 > 0.5 ? '#84cc16' : '#4ade80';
            tctx.lineWidth = Math.max(1.6, ts * 0.052);
            for (const ang of [-0.45, 0, 0.45]) {
              tctx.beginPath();
              tctx.moveTo(cx, cy + ts * 0.02);
              tctx.quadraticCurveTo(cx + ang * ts * 0.22, cy - ts * 0.13, cx + ang * ts * 0.36, cy - ts * 0.18);
              tctx.stroke();
            }
            if (r2 > 0.72) {
              tctx.fillStyle = r1 > 0.28 ? '#fde047' : r2 > 0.88 ? '#38bdf8' : '#f472b6';
              tctx.beginPath();
              tctx.arc(cx + ts * 0.09, cy - ts * 0.13, Math.max(1.8, ts * 0.05), 0, Math.PI * 2);
              tctx.fill();
            }
          } else if (r1 > 0.82) {
            const pr = ts * 0.085;
            const pg = tctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, pr);
            pg.addColorStop(0, '#cbd5e1');
            pg.addColorStop(1, '#475569');
            tctx.fillStyle = pg;
            tctx.beginPath();
            tctx.ellipse(cx, cy, pr, pr * 0.72, r2, 0, Math.PI * 2);
            tctx.fill();
          }
        } else if (tile === 'stone') {
          // Lajes de pedra chanfradas + musgo + rachaduras sutis
          if (r1 < 0.7) {
            const bw = ts * (0.34 + r2 * 0.24);
            const bh = ts * (0.26 + r1 * 0.2);
            const bx = x * ts + ts * 0.12 + r2 * ts * 0.25;
            const by = y * ts + ts * 0.14 + r1 * ts * 0.25;
            tctx.fillStyle = r2 > 0.5 ? 'rgba(148, 163, 184, 0.18)' : 'rgba(15, 23, 42, 0.2)';
            tctx.beginPath();
            tctx.roundRect(bx, by, bw, bh, ts * 0.1);
            tctx.fill();
            tctx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
            tctx.lineWidth = 1;
            tctx.stroke();
            if (r2 > 0.78) {
              tctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
              tctx.beginPath();
              tctx.ellipse(bx + bw * 0.7, by + bh * 0.7, ts * 0.09, ts * 0.05, 0.3, 0, Math.PI * 2);
              tctx.fill();
            }
          }
        }
      }
    }

    // 5b. Bacias côncavas 2.5D para lagos cristalinos e fendas de lava
    const pools = this.getZoneLiquidPools(map.zoneId);
    for (const pool of pools) {
      const px = pool.x * ts;
      const py = pool.y * ts;
      const rx = Math.max(8, pool.rx * ts);
      const ry = Math.max(8, pool.ry * ts);

      const rimG = tctx.createRadialGradient(px, py, Math.min(rx, ry) * 0.65, px, py, Math.max(rx, ry) * 1.28);
      if (pool.kind === 'lava') {
        rimG.addColorStop(0, 'rgba(15, 6, 4, 0.85)');
        rimG.addColorStop(0.65, 'rgba(67, 20, 7, 0.55)');
        rimG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        rimG.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
        rimG.addColorStop(0.68, theme === 'sand' ? 'rgba(161, 114, 52, 0.55)' : 'rgba(51, 65, 85, 0.45)');
        rimG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      tctx.fillStyle = rimG;
      tctx.beginPath();
      tctx.ellipse(px, py, rx * 1.28, ry * 1.24, 0, 0, Math.PI * 2);
      tctx.fill();

      // Borda esculpida com profundidade 2.5D
      tctx.fillStyle = pool.kind === 'lava' ? '#27130d' : theme === 'sand' ? '#a67b42' : '#475569';
      tctx.beginPath();
      tctx.ellipse(px, py + ts * 0.05, rx * 1.07, ry * 1.07, 0, 0, Math.PI * 2);
      tctx.fill();

      tctx.fillStyle = pool.kind === 'lava' ? '#140805' : '#0b2d3c';
      tctx.beginPath();
      tctx.ellipse(px, py, rx * 0.99, ry * 0.98, 0, 0, Math.PI * 2);
      tctx.fill();
    }

    // 6. Paredes e Rochedos 2.5D elevados (topo iluminado + parede frontal sombreada + sombra projetada)
    const isWall = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < WorldMap.W && y < WorldMap.H && map.grid[y][x] === 'wall';
    const warmCliff = theme === 'sand';

    // Pass A: Sombra suave projetada no chão ao redor de todas as paredes
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (!isWall(x, y)) continue;
        const wx = x * ts;
        const wy = y * ts;
        const sg = tctx.createRadialGradient(
          wx + ts * 0.62,
          wy + ts * 0.72,
          ts * 0.22,
          wx + ts * 0.62,
          wy + ts * 0.72,
          ts * 0.96,
        );
        sg.addColorStop(0, 'rgba(5, 8, 15, 0.52)');
        sg.addColorStop(0.55, 'rgba(5, 8, 15, 0.22)');
        sg.addColorStop(1, 'rgba(5, 8, 15, 0)');
        tctx.fillStyle = sg;
        tctx.beginPath();
        tctx.arc(wx + ts * 0.62, wy + ts * 0.72, ts * 0.96, 0, Math.PI * 2);
        tctx.fill();
      }
    }

    // Pass B: Corpo frontal sombreado + Topo iluminado 2.5D conectado
    const drawConnectedRect = (
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      tl: number,
      tr: number,
      br: number,
      bl: number,
    ) => {
      tctx.beginPath();
      tctx.roundRect(rx, ry, rw, rh, [tl, tr, br, bl]);
    };

    const lift = ts * 0.24;
    const rad = ts * 0.34;
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (!isWall(x, y)) continue;
        const n = isWall(x, y - 1);
        const s = isWall(x, y + 1);
        const wN = isWall(x - 1, y);
        const eN = isWall(x + 1, y);

        const wx = x * ts;
        const wy = y * ts;
        const padL = wN ? 0 : ts * 0.04;
        const padR = eN ? 0 : ts * 0.04;
        const rx = wx + padL;
        const rw = ts - padL - padR + (eN ? 1 : 0);

        const tl = !n && !wN ? rad : 0;
        const tr = !n && !eN ? rad : 0;
        const bl = !s && !wN ? rad * 0.75 : 0;
        const br = !s && !eN ? rad * 0.75 : 0;

        // Parede frontal sombreada 2.5D
        if (!s || !wN || !eN) {
          const fg = tctx.createLinearGradient(rx, wy + ts * 0.15, rx, wy + ts * 1.02);
          if (warmCliff) {
            fg.addColorStop(0, '#6e5536');
            fg.addColorStop(0.55, '#4b3822');
            fg.addColorStop(1, '#2d2013');
          } else {
            fg.addColorStop(0, '#3f485b');
            fg.addColorStop(0.55, '#252b38');
            fg.addColorStop(1, '#141822');
          }
          drawConnectedRect(rx, wy + ts * 0.08, rw, ts * 0.94, tl, tr, br, bl);
          tctx.fillStyle = fg;
          tctx.fill();
          if (!s) {
            tctx.strokeStyle = 'rgba(8, 12, 20, 0.75)';
            tctx.lineWidth = 1.6;
            tctx.stroke();
          }
        }

        // Topo elevado iluminado (plano 2.5D)
        const topY = wy - lift;
        const topH = ts + (s ? 1 : 0);
        const tg = tctx.createLinearGradient(rx, topY, rx + rw, topY + topH);
        if (warmCliff) {
          tg.addColorStop(0, '#cfa971');
          tg.addColorStop(0.55, '#a88451');
          tg.addColorStop(1, '#7d5f37');
        } else {
          tg.addColorStop(0, '#8591a6');
          tg.addColorStop(0.55, '#5d677a');
          tg.addColorStop(1, '#414959');
        }
        drawConnectedRect(rx, topY, rw, topH, tl, tr, br, bl);
        tctx.fillStyle = tg;
        tctx.fill();

        // Realce especular suave na quina iluminada (topo-esquerda)
        if (!n) {
          tctx.strokeStyle = warmCliff ? 'rgba(254, 243, 199, 0.42)' : 'rgba(241, 245, 249, 0.34)';
          tctx.lineWidth = Math.max(1.5, ts * 0.045);
          tctx.beginPath();
          tctx.moveTo(rx + tl * 0.6, topY + 1.5);
          tctx.lineTo(rx + rw - tr * 0.6, topY + 1.5);
          tctx.stroke();
        }
        if (!s) {
          tctx.strokeStyle = 'rgba(10, 14, 22, 0.55)';
          tctx.lineWidth = 1.5;
          tctx.beginPath();
          tctx.moveTo(rx + bl * 0.6, topY + topH - 1);
          tctx.lineTo(rx + rw - br * 0.6, topY + topH - 1);
          tctx.stroke();
        }

        // Detalhe orgânico de rocha arredondada no topo
        if (hash(x, y, 71) > 0.62) {
          const rockX = rx + rw * (0.28 + hash(x, y, 73) * 0.44);
          const rockY = topY + topH * (0.28 + hash(x, y, 79) * 0.44);
          const rockR = ts * 0.17;
          const rg = tctx.createRadialGradient(rockX - 2, rockY - 2, 1, rockX, rockY, rockR);
          rg.addColorStop(0, warmCliff ? 'rgba(254, 243, 199, 0.24)' : 'rgba(226, 232, 240, 0.22)');
          rg.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
          tctx.fillStyle = rg;
          tctx.beginPath();
          tctx.ellipse(rockX, rockY, rockR, rockR * 0.72, 0.2, 0, Math.PI * 2);
          tctx.fill();
        }
      }
    }

    // 6b. Paredes de Pedra Lavrada de Thais ('thais_wall') com janelas góticas alaranjadas e relevo 2.5D
    const isThaisWall = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < WorldMap.W && y < WorldMap.H && map.grid[y][x] === 'thais_wall';
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (!isThaisWall(x, y)) continue;
        const wx = x * ts;
        const wy = y * ts;
        const s = isThaisWall(x, y + 1);
        const wN = isThaisWall(x - 1, y);
        const eN = isThaisWall(x + 1, y);

        // Sombra projetada da muralha no piso
        tctx.fillStyle = 'rgba(4, 6, 12, 0.42)';
        tctx.fillRect(wx + ts * 0.14, wy + ts * 0.18, ts, ts);

        // Face frontal sombreada
        if (!s) {
          const fg = tctx.createLinearGradient(wx, wy + ts * 0.4, wx, wy + ts);
          fg.addColorStop(0, '#434c59');
          fg.addColorStop(1, '#232933');
          tctx.fillStyle = fg;
          tctx.fillRect(wx, wy + ts * 0.3, ts + 0.5, ts * 0.72);
        }

        // Topo elevado de blocos de pedra cinza-azulada
        const topY = wy - ts * 0.14;
        const wg = tctx.createLinearGradient(wx, topY, wx + ts, topY + ts);
        wg.addColorStop(0, '#6c788a');
        wg.addColorStop(0.55, '#525c6b');
        wg.addColorStop(1, '#3c4552');
        tctx.fillStyle = wg;
        tctx.fillRect(wx, topY, ts + 0.5, ts + (s ? 1 : 0));

        // Rejunte dos blocos de alvenaria
        tctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        tctx.lineWidth = 1.2;
        tctx.strokeRect(wx + 0.5, topY + 0.5, ts - 1, ts * 0.5);
        tctx.strokeRect(wx + 0.5, topY + ts * 0.5, ts - 1, ts * 0.5);

        // Janela gótica alaranjada em trechos retos de parede
        if (wN && eN && !s && hash(x, y, 88) > 0.48) {
          tctx.fillStyle = '#1e293b';
          tctx.beginPath();
          tctx.roundRect(wx + ts * 0.24, topY + ts * 0.22, ts * 0.52, ts * 0.62, ts * 0.22);
          tctx.fill();
          tctx.fillStyle = '#c2410c';
          tctx.beginPath();
          tctx.roundRect(wx + ts * 0.3, topY + ts * 0.28, ts * 0.4, ts * 0.5, ts * 0.16);
          tctx.fill();
          tctx.strokeStyle = '#111827';
          tctx.lineWidth = 1.2;
          tctx.beginPath();
          tctx.moveTo(wx + ts * 0.5, topY + ts * 0.28);
          tctx.lineTo(wx + ts * 0.5, topY + ts * 0.78);
          tctx.moveTo(wx + ts * 0.3, topY + ts * 0.52);
          tctx.lineTo(wx + ts * 0.7, topY + ts * 0.52);
          tctx.stroke();
        }
      }
    }

    // 7. ABISMOS ESCUROS ('pit'), BORDAS DE PEDRA ARREDONDADA TIBIA, BLOCOS DE GELO AZUL ('ice_wall') E PAREDE TERROSA ('earth_wall')
    const isPit = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < WorldMap.W && y < WorldMap.H && map.grid[y][x] === 'pit';
    const isWalkFloor = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= WorldMap.W || y >= WorldMap.H) return false;
      const t = map.grid[y][x];
      return (
        t === 'ice' ||
        t === 'stone' ||
        t === 'sand' ||
        t === 'grass' ||
        t === 'carpet' ||
        t === 'cobble' ||
        t === 'slate' ||
        t === 'checker' ||
        t === 'wood' ||
        t === 'snow'
      );
    };

    const drawCobbleCluster = (cx: number, cy: number, rx: number, ry: number, seed: number) => {
      tctx.fillStyle = 'rgba(4, 4, 6, 0.65)';
      tctx.beginPath();
      tctx.ellipse(cx + 2, cy + 3, rx * 1.12, ry * 1.1, 0, 0, Math.PI * 2);
      tctx.fill();

      const cg = tctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, 1, cx, cy, Math.max(rx, ry) * 1.1);
      cg.addColorStop(0, seed > 0.5 ? '#5c5c66' : '#4c4c55');
      cg.addColorStop(0.55, '#2f2f36');
      cg.addColorStop(1, '#141418');
      tctx.fillStyle = cg;
      tctx.beginPath();
      tctx.ellipse(cx, cy, rx, ry, (seed - 0.5) * 0.6, 0, Math.PI * 2);
      tctx.fill();
      tctx.strokeStyle = '#08080a';
      tctx.lineWidth = 1.4;
      tctx.stroke();
    };

    // 7a. Fundo escuro texturizado dos abismos + bordas arredondadas de basalto escuro
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (!isPit(x, y)) continue;
        const px = x * ts;
        const py = y * ts;
        tctx.fillStyle = '#0d0b08';
        tctx.fillRect(px, py, ts + 0.5, ts + 0.5);
        // Textura terrosa sutil no fundo do buraco
        for (let i = 0; i < 4; i++) {
          const sx = px + hash(x * 3 + i, y, 211) * ts;
          const sy = py + hash(x, y * 3 + i, 223) * ts;
          tctx.fillStyle = i % 2 === 0 ? 'rgba(38, 30, 20, 0.36)' : 'rgba(6, 5, 4, 0.65)';
          tctx.fillRect(sx, sy, ts * 0.14, ts * 0.1);
        }
      }
    }

    // Desenha borda de pedras arredondadas pretas/cinza onde 'pit' encontra o chão de gelo
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (!isPit(x, y)) continue;
        const px = x * ts;
        const py = y * ts;
        if (isWalkFloor(x, y - 1)) {
          for (let i = 0; i < 3; i++) {
            drawCobbleCluster(px + ts * (0.18 + i * 0.32), py + ts * 0.08, ts * 0.24, ts * 0.19, hash(x + i, y, 301));
          }
        }
        if (isWalkFloor(x, y + 1)) {
          for (let i = 0; i < 3; i++) {
            drawCobbleCluster(px + ts * (0.18 + i * 0.32), py + ts * 0.9, ts * 0.25, ts * 0.2, hash(x + i, y, 307));
          }
        }
        if (isWalkFloor(x - 1, y)) {
          for (let i = 0; i < 3; i++) {
            drawCobbleCluster(px + ts * 0.1, py + ts * (0.18 + i * 0.32), ts * 0.2, ts * 0.24, hash(x, y + i, 313));
          }
        }
        if (isWalkFloor(x + 1, y)) {
          for (let i = 0; i < 3; i++) {
            drawCobbleCluster(px + ts * 0.9, py + ts * (0.18 + i * 0.32), ts * 0.21, ts * 0.24, hash(x, y + i, 317));
          }
        }
      }
    }

    // 7b. Blocos de cristal de gelo azulado ('ice_wall') — estrutura C no topo direito
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (map.grid[y][x] !== 'ice_wall') continue;
        const px = x * ts;
        const py = y * ts;
        const ig = tctx.createLinearGradient(px, py, px + ts, py + ts);
        ig.addColorStop(0, '#2a5d8e');
        ig.addColorStop(0.55, '#193d61');
        ig.addColorStop(1, '#0d2238');
        tctx.fillStyle = ig;
        tctx.fillRect(px, py, ts + 0.5, ts + 0.5);

        // Blocos facetados azuis sobrepostos (aparência cristalina Tibia)
        for (let b = 0; b < 4; b++) {
          const bx = px + ts * (b % 2 === 0 ? 0.28 : 0.72);
          const by = py + ts * (b < 2 ? 0.28 : 0.72);
          const brx = ts * (0.28 + hash(x + b, y, 401) * 0.1);
          const bry = ts * (0.26 + hash(x, y + b, 409) * 0.1);
          const bg2 = tctx.createRadialGradient(bx - brx * 0.3, by - bry * 0.3, 1, bx, by, brx * 1.2);
          bg2.addColorStop(0, '#589ad1');
          bg2.addColorStop(0.45, '#255785');
          bg2.addColorStop(1, '#0e253d');
          tctx.fillStyle = bg2;
          tctx.beginPath();
          tctx.ellipse(bx, by, brx, bry, hash(x, y, 419 + b) * 0.8, 0, Math.PI * 2);
          tctx.fill();
          tctx.strokeStyle = '#071422';
          tctx.lineWidth = 1.4;
          tctx.stroke();

          // Fresta brilhante de gelo
          tctx.strokeStyle = 'rgba(155, 218, 255, 0.42)';
          tctx.lineWidth = 1.2;
          tctx.beginPath();
          tctx.moveTo(bx - brx * 0.45, by - bry * 0.25);
          tctx.lineTo(bx + brx * 0.2, by - bry * 0.45);
          tctx.stroke();
        }
      }
    }

    // 7c. Parede terrosa/arenosa ('earth_wall') — canto inferior direito da caverna
    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        if (map.grid[y][x] !== 'earth_wall') continue;
        const px = x * ts;
        const py = y * ts;
        const leftOpen = isWalkFloor(x - 1, y);
        const topOpen = isWalkFloor(x, y - 1);

        if (leftOpen || topOpen) {
          tctx.fillStyle = 'rgba(15, 10, 4, 0.42)';
          tctx.beginPath();
          tctx.ellipse(px + ts * 0.4, py + ts * 0.55, ts * 0.58, ts * 0.52, 0, 0, Math.PI * 2);
          tctx.fill();
        }

        const eg = tctx.createLinearGradient(px, py - ts * 0.15, px + ts, py + ts);
        eg.addColorStop(0, '#b59259');
        eg.addColorStop(0.5, '#866535');
        eg.addColorStop(1, '#4c3618');
        tctx.fillStyle = eg;
        tctx.beginPath();
        tctx.roundRect(px + (leftOpen ? ts * 0.08 : 0), py - ts * 0.12, ts + 1, ts * 1.12, leftOpen ? ts * 0.35 : 0);
        tctx.fill();

        // Rochas arredondadas de terra na borda
        for (let b = 0; b < 3; b++) {
          const rx = px + ts * (0.28 + (b % 2) * 0.42);
          const ry = py + ts * (0.2 + b * 0.28);
          const rg = tctx.createRadialGradient(rx - 2, ry - 2, 1, rx, ry, ts * 0.26);
          rg.addColorStop(0, '#cfa96c');
          rg.addColorStop(0.6, '#7c5d30');
          rg.addColorStop(1, '#3b2911');
          tctx.fillStyle = rg;
          tctx.beginPath();
          tctx.ellipse(rx, ry, ts * 0.25, ts * 0.2, 0.2, 0, Math.PI * 2);
          tctx.fill();
          tctx.strokeStyle = '#261807';
          tctx.lineWidth = 1.2;
          tctx.stroke();
        }
      }
    }
  }

  private renderWorld(perfNow: number, now: number) {
    if (!this.canvas || !this.ctx) return;
    const c = this.canvas;
    const ctx = this.ctx;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#0c0908';
    ctx.fillRect(0, 0, c.width, c.height);

    const { ts, camX: rawCamX, camY: rawCamY } = this.getCameraParams();
    let shakeX = 0;
    let shakeY = 0;
    if (perfNow < this.screenShakeUntil) {
      const decay = Math.min(1, (this.screenShakeUntil - perfNow) / 200);
      shakeX = Math.round((Math.random() - 0.5) * 2 * this.screenShakeMag * decay);
      shakeY = Math.round((Math.random() - 0.5) * 2 * this.screenShakeMag * decay);
    } else {
      this.screenShakeMag = 0;
    }
    const camX = rawCamX + shakeX;
    const camY = rawCamY + shakeY;
    const map = WorldMap.active;
    const p = this.state.player;

    // 1. Terreno 2.5D orgânico pré-renderizado + sombras de nuvens deslizando suavemente
    const bakedTerrain = this.getBakedTerrain(ts);
    ctx.drawImage(bakedTerrain, -camX, -camY);

    if (map.zoneId !== 'catacomb' && map.zoneId !== 'gruta_norte') {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const span = c.width + ts * 9;
        const cx = (((perfNow * (0.016 + i * 0.004) + i * 310) % span) - ts * 4.5);
        const cy = c.height * (0.18 + i * 0.21) + Math.sin(perfNow * 0.0004 + i) * 18;
        const radX = ts * (3.0 + (i % 2) * 1.1);
        const radY = ts * 1.45;
        ctx.translate(cx, cy);
        ctx.scale(1, radY / radX);
        const cg = ctx.createRadialGradient(0, 0, radX * 0.15, 0, 0, radX);
        cg.addColorStop(0, 'rgba(8, 12, 22, 0.16)');
        cg.addColorStop(0.6, 'rgba(8, 12, 22, 0.07)');
        cg.addColorStop(1, 'rgba(8, 12, 22, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, radX, 0, Math.PI * 2);
        ctx.fill();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.restore();
    }

    // 1b. Água cristalina e lava incandescente animadas em 2.5D
    const liquidPools = this.getZoneLiquidPools(map.zoneId);
    for (let idx = 0; idx < liquidPools.length; idx++) {
      const pool = liquidPools[idx];
      const px = Math.round(pool.x * ts - camX);
      const py = Math.round(pool.y * ts - camY);
      const rx = Math.max(8, pool.rx * ts);
      const ry = Math.max(8, pool.ry * ts);
      if (px + rx * 1.5 < 0 || py + ry * 1.5 < 0 || px - rx * 1.5 > c.width || py - ry * 1.5 > c.height) continue;

      const phase = perfNow * 0.0024 + idx * 1.7;
      ctx.save();
      if (pool.kind === 'water') {
        const wg = ctx.createRadialGradient(px - rx * 0.2, py - ry * 0.2, 2, px, py, Math.max(rx, ry));
        wg.addColorStop(0, '#38bdf8');
        wg.addColorStop(0.55, '#0284c7');
        wg.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.ellipse(px, py, rx * 0.95, ry * 0.94, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ondas concêntricas e reflexo especular animado
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 2; r++) {
          const rp = (phase * 0.35 + r * 0.5) % 1;
          ctx.globalAlpha = (1 - rp) * 0.55;
          ctx.beginPath();
          ctx.ellipse(px, py, Math.max(2, rx * (0.28 + rp * 0.58)), Math.max(2, ry * (0.28 + rp * 0.58)), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.72 + 0.22 * Math.sin(phase * 1.8);
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.ellipse(
          px - rx * 0.25 + Math.sin(phase) * 3,
          py - ry * 0.24 + Math.cos(phase * 1.3) * 2,
          Math.max(2, rx * 0.2),
          Math.max(1.5, ry * 0.09),
          -0.28,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      } else {
        const pulse = 0.85 + 0.15 * Math.sin(phase * 1.9);
        const lg = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
        lg.addColorStop(0, '#fde047');
        lg.addColorStop(0.42, '#f97316');
        lg.addColorStop(0.85, '#dc2626');
        lg.addColorStop(1, '#450a0a');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(px, py, rx * 0.95, ry * 0.94, 0, 0, Math.PI * 2);
        ctx.fill();

        // Veias incandescentes e bolhas de magma
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - rx * 0.45, py - ry * 0.25);
        ctx.quadraticCurveTo(px + Math.sin(phase) * 5, py, px + rx * 0.42, py + ry * 0.3);
        ctx.stroke();

        ctx.globalCompositeOperation = 'lighter';
        const haloR = Math.max(rx, ry) * (1.35 * pulse);
        const glow = ctx.createRadialGradient(px, py, 2, px, py, haloR);
        glow.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
        glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 1c. Brilhos animados sobre água do porto de Thais
    if (map.zoneId === 'town') {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 1.4;
      for (let y = 0; y < Math.min(15, WorldMap.H); y++) {
        for (let x = 0; x < 4; x++) {
          if (map.grid[y]?.[x] !== 'water') continue;
          const wx = Math.round(x * ts - camX);
          const wy = Math.round(y * ts - camY);
          const wave = Math.sin(perfNow * 0.003 + x * 1.4 + y * 0.9) * ts * 0.08;
          ctx.beginPath();
          ctx.moveTo(wx + ts * 0.2, wy + ts * 0.45 + wave);
          ctx.lineTo(wx + ts * 0.72, wy + ts * 0.45 + wave);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 2. Escadas e ralos no piso e sombras projetadas de props
    for (const pr of map.props) {
      const sx = Math.round(pr.x * ts - camX);
      const sy = Math.round(pr.y * ts - camY);
      if (sx + ts * 1.4 < 0 || sy + ts * 1.4 < 0 || sx - ts > c.width || sy - ts > c.height) continue;
      if (drawThaisFloorProp(ctx, pr, sx, sy, ts, perfNow)) {
        continue;
      }
      if (pr.kind === 'stairs') {
        ctx.drawImage(SpriteEngine.get('prop_stairs'), sx, sy, ts, ts);
      } else if (pr.kind === 'grate') {
        // Ralo/grelha de pedra quadrada embutida no gelo ou calçada
        const gx = sx + ts * 0.18;
        const gy = sy + ts * 0.18;
        const gw = ts * 0.64;
        ctx.save();
        ctx.fillStyle = '#384e62';
        ctx.fillRect(gx, gy, gw, gw);
        ctx.strokeStyle = '#182430';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(gx, gy, gw, gw);
        ctx.fillStyle = '#121b24';
        ctx.fillRect(gx + gw * 0.16, gy + gw * 0.16, gw * 0.68, gw * 0.68);
        ctx.strokeStyle = '#4e677d';
        ctx.lineWidth = 1.4;
        for (let b = 1; b <= 3; b++) {
          const offset = (gw * 0.68 * b) / 4;
          ctx.beginPath();
          ctx.moveTo(gx + gw * 0.16 + offset, gy + gw * 0.16);
          ctx.lineTo(gx + gw * 0.16 + offset, gy + gw * 0.84);
          ctx.stroke();
        }
        ctx.restore();
      } else if (pr.kind === 'brazier') {
        this.drawCastShadow(ctx, sx + ts * 0.52, sy + ts * 0.84, ts * 0.36, ts * 0.12);
      } else if (pr.kind === 'rock') {
        this.drawCastShadow(ctx, sx + ts * 0.54, sy + ts * 0.86, ts * 0.42, ts * 0.14);
      } else {
        this.drawCastShadow(ctx, sx + ts * 0.54, sy + ts * 0.88, ts * 0.36, ts * 0.12);
      }
    }

    const flicker = Math.sin(perfNow * 0.015) * 1.5;
    for (let idx = 0; idx < map.torches.length; idx++) {
      const t = map.torches[idx];
      const sx = Math.round(t.x * ts - camX);
      const sy = Math.round(t.y * ts - camY);
      const localFlicker = Math.sin(perfNow * 0.016 + idx * 2.1) * 1.6;
      const sway = Math.cos(perfNow * 0.012 + idx * 1.3) * 1.8;

      this.drawCastShadow(ctx, sx + ts * 0.53, sy + ts * 0.78, ts * 0.22, ts * 0.08);

      // Suporte de ferro esculpido em 2.5D
      const postG = ctx.createLinearGradient(sx + ts * 0.41, sy + ts * 0.36, sx + ts * 0.59, sy + ts * 0.76);
      postG.addColorStop(0, '#64748b');
      postG.addColorStop(0.5, '#334155');
      postG.addColorStop(1, '#1e293b');
      ctx.fillStyle = postG;
      ctx.beginPath();
      ctx.roundRect(sx + ts * 0.43, sy + ts * 0.38, ts * 0.14, ts * 0.38, 3);
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(sx + ts * 0.5, sy + ts * 0.38, ts * 0.14, ts * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brilho quente 2.5D da tocha
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowR = Math.max(8, ts * 1.15 + localFlicker * 2.4);
      const tg = ctx.createRadialGradient(sx + ts * 0.5, sy + ts * 0.32, 2, sx + ts * 0.5, sy + ts * 0.32, glowR);
      tg.addColorStop(0, 'rgba(251, 146, 60, 0.46)');
      tg.addColorStop(0.5, 'rgba(249, 115, 22, 0.16)');
      tg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(sx + ts * 0.5, sy + ts * 0.32, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Chama multicamadas + faísca ascendente
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(sx + ts * 0.38, sy + ts * 0.36);
      ctx.quadraticCurveTo(sx + ts * 0.5 + sway, sy + ts * 0.06 - localFlicker, sx + ts * 0.62, sy + ts * 0.36);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(sx + ts * 0.43, sy + ts * 0.36);
      ctx.quadraticCurveTo(sx + ts * 0.5 + sway * 0.6, sy + ts * 0.14 - localFlicker * 0.6, sx + ts * 0.57, sy + ts * 0.36);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(sx + ts * 0.5, sy + ts * 0.33, Math.max(1.5, ts * 0.055), 0, Math.PI * 2);
      ctx.fill();

      const sparkP = ((perfNow * 0.0014 + idx * 0.37) % 1);
      ctx.fillStyle = `rgba(254, 240, 138, ${(1 - sparkP).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx + ts * 0.5 + Math.sin(sparkP * 6 + idx) * 4, sy + ts * 0.28 - sparkP * ts * 0.34, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const m of this.monsters) {
      if (!m.alive && m.respawnAt - now < 1600 && m.respawnAt > now) {
        const sx = Math.round(m.spawnX * ts - camX + ts / 2);
        const sy = Math.round(m.spawnY * ts - camY + ts / 2);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, ts * 0.32), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (const l of this.groundLoot) {
      const sx = Math.round(l.x * ts - camX);
      const sy = Math.round(l.y * ts - camY);
      if (l.isChest) {
        const pulse = 0.8 + 0.2 * Math.sin(perfNow * 0.008);
        this.drawCastShadow(ctx, sx + ts / 2, sy + ts * 0.84, ts * 0.38, ts * 0.13);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const cg = ctx.createRadialGradient(sx + ts / 2, sy + ts * 0.56, 2, sx + ts / 2, sy + ts * 0.56, ts * 0.72 * pulse);
        cg.addColorStop(0, 'rgba(253, 224, 71, 0.52)');
        cg.addColorStop(0.55, 'rgba(245, 158, 11, 0.22)');
        cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(sx + ts / 2, sy + ts * 0.56, ts * 0.72 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        const bob = Math.sin(perfNow * 0.006) * 2;
        ctx.drawImage(SpriteEngine.get('chest_gold'), sx - ts * 0.02, sy - ts * 0.04 + bob, ts * 1.04, ts * 1.04);
      } else {
        const iconKey = l.items.length > 0 ? CONFIG.items[l.items[0].itemId]?.icon || 'item_gold' : 'item_gold';
        this.drawCastShadow(ctx, sx + ts / 2, sy + ts * 0.82, ts * 0.24, ts * 0.09);
        ctx.drawImage(SpriteEngine.get(iconKey), sx + ts * 0.1, sy + ts * 0.1, ts * 0.8, ts * 0.8);
      }
    }

    type RenderEntity =
      | { kind: 'prop'; ref: MapProp; y: number }
      | { kind: 'monster'; ref: MonsterInstance; y: number }
      | { kind: 'npc'; ref: NpcEntity; y: number }
      | { kind: 'peer'; ref: OnlinePeer; y: number }
      | { kind: 'player'; ref: GameState['player']; y: number };

    const flatFloorKinds = new Set([
      'stairs',
      'stairs_red',
      'grate',
      'dirt_patch',
      'ladder',
      'teleport_pad',
      'rune_cross',
      'flower_red',
      'flower_white',
      'sign_post',
      'sign_sword',
      'sign_shovel',
      'sign_potion',
    ]);

    const entities: RenderEntity[] = [
      ...map.props
        .filter((pr) => !flatFloorKinds.has(pr.kind))
        .map((pr) => ({ kind: 'prop' as const, ref: pr, y: pr.y })),
      ...this.monsters.filter((m) => m.alive).map((m) => ({ kind: 'monster' as const, ref: m, y: m.renderY })),
      ...map.npcs.map((n) => ({ kind: 'npc' as const, ref: n, y: n.y })),
      ...(this.state.currentZone === 'town'
        ? this.onlinePeers.map((peer) => ({ kind: 'peer' as const, ref: peer, y: peer.renderY }))
        : []),
      { kind: 'player' as const, ref: p, y: p.renderY },
    ].sort((a, b) => a.y - b.y);

    const frameWalk = Math.floor(this.walkAnimClock * 7) % 2 === 0 ? 1 : 2;
    const weaponTier = this.state.equipUpgrades.arma || 0;

    for (const ent of entities) {
      if (ent.kind === 'prop') {
        const pr = ent.ref;
        const sx = Math.round(pr.x * ts - camX);
        const sy = Math.round(pr.y * ts - camY);
        if (pr.kind === 'brazier') {
          // Braseiro aceso Tibia com tigela de bronze/pedra, fogo animado e brilho quente
          const fFlk = Math.sin(perfNow * 0.017 + pr.x) * 1.5;
          const sway = Math.cos(perfNow * 0.013 + pr.y) * 1.6;
          // Base do braseiro
          ctx.fillStyle = '#3b2514';
          ctx.beginPath();
          ctx.ellipse(sx + ts * 0.5, sy + ts * 0.72, ts * 0.28, ts * 0.14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#120b05';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Tigela dourada/cobre
          const bowlG = ctx.createRadialGradient(sx + ts * 0.45, sy + ts * 0.52, 2, sx + ts * 0.5, sy + ts * 0.56, ts * 0.34);
          bowlG.addColorStop(0, '#d97706');
          bowlG.addColorStop(0.65, '#92400e');
          bowlG.addColorStop(1, '#451a03');
          ctx.fillStyle = bowlG;
          ctx.beginPath();
          ctx.ellipse(sx + ts * 0.5, sy + ts * 0.58, ts * 0.34, ts * 0.21, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1c0e04';
          ctx.stroke();

          // Fogo multicamada animado
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.moveTo(sx + ts * 0.28, sy + ts * 0.58);
          ctx.quadraticCurveTo(sx + ts * 0.5 + sway, sy + ts * 0.18 - fFlk, sx + ts * 0.72, sy + ts * 0.58);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(sx + ts * 0.36, sy + ts * 0.58);
          ctx.quadraticCurveTo(sx + ts * 0.5 + sway * 0.6, sy + ts * 0.28 - fFlk * 0.6, sx + ts * 0.64, sy + ts * 0.58);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.ellipse(sx + ts * 0.5, sy + ts * 0.52, ts * 0.1, ts * 0.08, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (pr.kind === 'depot_crate' || pr.kind === 'depot_locker') {
          const x = sx + ts * 0.14;
          const y = sy + ts * 0.25;
          const w = ts * 0.72;
          const h = ts * 0.56;
          ctx.save();
          ctx.fillStyle = '#5b3016';
          ctx.fillRect(x + w * 0.1, y + h * 0.16, w, h);
          ctx.fillStyle = '#b87538';
          ctx.fillRect(x, y, w, h * 0.72);
          ctx.fillStyle = '#d59a55';
          ctx.fillRect(x + 2, y + 2, w - 4, h * 0.16);
          ctx.strokeStyle = '#542b13';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, w, h * 0.72);
          ctx.beginPath();
          ctx.moveTo(x + w * 0.5, y + 2);
          ctx.lineTo(x + w * 0.5, y + h * 0.72);
          ctx.moveTo(x + 2, y + h * 0.34);
          ctx.lineTo(x + w - 2, y + h * 0.34);
          if (pr.kind === 'depot_crate') {
            ctx.moveTo(x + 3, y + 3);
            ctx.lineTo(x + w - 3, y + h * 0.72 - 3);
            ctx.moveTo(x + w - 3, y + 3);
            ctx.lineTo(x + 3, y + h * 0.72 - 3);
          }
          ctx.stroke();
          ctx.restore();
        } else if (pr.kind === 'depot_table' || pr.kind === 'depot_counter') {
          const width = pr.kind === 'depot_counter' ? ts * 0.9 : ts * 0.72;
          const x = sx + (ts - width) / 2;
          const y = sy + ts * 0.28;
          ctx.save();
          ctx.fillStyle = '#542b13';
          ctx.fillRect(x + width * 0.12, y + ts * 0.2, width * 0.76, ts * 0.42);
          ctx.fillStyle = '#9a5728';
          ctx.fillRect(x + width * 0.12, y + ts * 0.2, ts * 0.1, ts * 0.45);
          ctx.fillRect(x + width * 0.78, y + ts * 0.2, ts * 0.1, ts * 0.45);
          ctx.fillStyle = '#d59a55';
          ctx.fillRect(x, y, width, ts * 0.28);
          ctx.fillStyle = '#f0c47e';
          ctx.fillRect(x + 2, y + 2, width - 4, ts * 0.08);
          ctx.strokeStyle = '#542b13';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, width, ts * 0.28);
          if (pr.kind === 'depot_counter') {
            ctx.fillStyle = '#efe2c3';
            ctx.fillRect(x + width * 0.18, y + ts * 0.11, width * 0.2, ts * 0.1);
            ctx.fillStyle = '#6f3b1a';
            ctx.fillRect(x + width * 0.66, y + ts * 0.08, width * 0.18, ts * 0.14);
          }
          ctx.restore();
        } else if (pr.kind === 'rock') {
          ctx.drawImage(SpriteEngine.get('prop_rock'), sx - ts * 0.05, sy - ts * 0.08, ts * 1.1, ts * 1.1);
        } else if (pr.kind === 'palm') {
          ctx.drawImage(SpriteEngine.get('prop_palm'), sx - ts * 0.16, sy - ts * 0.42, ts * 1.32, ts * 1.42);
        } else {
          drawThaisUprightProp(ctx, pr, sx, sy, ts, perfNow);
        }
      } else if (ent.kind === 'monster') {
        const m = ent.ref;
        const sx = Math.round(m.renderX * ts - camX);
        const sy = Math.round(m.renderY * ts - camY);

        if (m.type === 'dragon') {
          const dragonTime = perfNow * 0.001 + m.spawnX * 0.7;
          const hoverPhase = Math.sin(dragonTime * 5.8 - 1.1);
          const shHover = 1 - hoverPhase * 0.14;
          // Sombra separada no solo para criar ilusão 3D real de voo e altura
          this.drawCastShadow(
            ctx,
            sx + ts * 0.5,
            sy + ts * 0.88,
            ts * (m.boss ? 0.46 : 0.39) * shHover,
            ts * 0.14 * shHover,
          );
          if (this.state.targetMonsterId === m.uid) {
            this.drawTargetRing(ctx, sx + ts * 0.5, sy + ts * 0.84, ts * 0.52, perfNow);
          }
          if (m.boss) {
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(sx + ts * 0.5, sy + ts * 0.84, ts * 0.56, ts * 0.23, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          SpriteEngine.drawDragon(
            ctx,
            sx + ts * 0.5,
            sy + ts * 0.54,
            ts * (m.boss ? 1.32 : 1.18),
            m.dir,
            dragonTime,
            m.boss,
          );
          this.drawEntityBar(
            ctx,
            sx,
            sy - 14,
            ts,
            this.state.targetMonsterId === m.uid ? m.name : '',
            m.hp / m.maxHp,
            m.boss ? '#fbbf24' : '#fca5a5',
          );
          continue;
        }

        const frame = m.moving ? frameWalk : 0;
        const shScale = m.moving ? 0.92 : 1;
        this.drawCastShadow(ctx, sx + ts * 0.5, sy + ts * 0.86, ts * (m.boss ? 0.39 : 0.33) * shScale, ts * 0.12 * shScale);

        if (this.state.targetMonsterId === m.uid) {
          this.drawTargetRing(ctx, sx + ts * 0.5, sy + ts * 0.83, ts * 0.44, perfNow);
        }
        if ((m.poisonUntil && now < m.poisonUntil) || (m.slowUntil && now < m.slowUntil)) {
          ctx.strokeStyle = m.poisonUntil && now < m.poisonUntil ? 'rgba(74, 222, 128, 0.78)' : 'rgba(56, 189, 248, 0.78)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(sx + ts * 0.5, sy + ts * 0.82, ts * 0.38, ts * 0.15, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (m.boss) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(sx + ts / 2, sy + ts * 0.82, ts * 0.48, ts * 0.19, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const tibiaPhase = m.moving
          ? 1 + (Math.floor(this.walkAnimClock * 11) % 8)
          : m.type === 'dragon_lord'
            ? Math.floor(perfNow / 145) % 9
            : 0;
        const realMonsterSpr = SpriteEngine.getOptional(`${m.sprite}_${m.dir}_${tibiaPhase}`);
        if (realMonsterSpr) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          const drawSize = ts * (m.boss ? 2.02 : 1.76);
          ctx.drawImage(
            realMonsterSpr,
            sx + ts * 0.5 - drawSize * 0.54,
            sy + ts * 0.5 - drawSize * 0.58,
            drawSize,
            drawSize,
          );
          ctx.restore();
        } else {
          const spr = SpriteEngine.get(`${m.sprite}_${m.dir}_${frame}`);
          ctx.drawImage(spr, sx - ts * 0.06, sy - ts * 0.08, ts * 1.12, ts * 1.12);
        }
        this.drawEntityBar(
          ctx,
          sx,
          sy - 8,
          ts,
          this.state.targetMonsterId === m.uid ? m.name : '',
          m.hp / m.maxHp,
          m.boss ? '#fbbf24' : m.isDummy ? '#cbd5e1' : '#e2e8f0',
        );
      } else if (ent.kind === 'npc') {
        const n = ent.ref;
        const sx = Math.round(n.x * ts - camX);
        const sy = Math.round(n.y * ts - camY);
        this.drawCastShadow(ctx, sx + ts * 0.5, sy + ts * 0.86, ts * 0.31, ts * 0.11);
        const spr = SpriteEngine.get(`${n.sprite}_${n.dir}_0`);
        ctx.drawImage(spr, sx - ts * 0.06, sy - ts * 0.08, ts * 1.12, ts * 1.12);
        ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#000';
        ctx.fillText(n.name, sx + ts / 2 + 1, sy - 7);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(n.name, sx + ts / 2, sy - 8);
      } else if (ent.kind === 'peer') {
        const peer = ent.ref;
        const sx = Math.round(peer.renderX * ts - camX);
        const sy = Math.round(peer.renderY * ts - camY);
        const frame = peer.moving ? frameWalk : 0;
        const shScale = peer.moving ? 0.92 : 1;
        this.drawCastShadow(ctx, sx + ts * 0.5, sy + ts * 0.86, ts * 0.31 * shScale, ts * 0.11 * shScale);
        const spr = SpriteEngine.get(`${peer.sprite}_${peer.dir}_${frame}`);
        ctx.drawImage(spr, sx - ts * 0.06, sy - ts * 0.08, ts * 1.12, ts * 1.12);
        this.drawEntityBar(ctx, sx, sy - 8, ts, peer.name, 1, '#93c5fd');
      } else {
        const sx = Math.round(p.renderX * ts - camX);
        const sy = Math.round(p.renderY * ts - camY);
        const frame = p.moving ? frameWalk : 0;
        const shScale = p.moving ? 0.92 : 1;
        this.drawCastShadow(ctx, sx + ts * 0.5, sy + ts * 0.86, ts * 0.32 * shScale, ts * 0.115 * shScale);

        if (weaponTier >= 2 || p.shieldUntil > now || p.manaShieldUntil > now || p.hasteUntil > now) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const auraCol = p.manaShieldUntil > now
            ? 'rgba(168, 85, 247, 0.4)'
            : p.shieldUntil > now
              ? 'rgba(56, 189, 248, 0.38)'
              : p.hasteUntil > now
                ? 'rgba(34, 211, 238, 0.34)'
                : 'rgba(251, 191, 36, 0.28)';
          const ag = ctx.createRadialGradient(sx + ts / 2, sy + ts * 0.55, 2, sx + ts / 2, sy + ts * 0.55, Math.max(4, ts * 0.62));
          ag.addColorStop(0, auraCol);
          ag.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.arc(sx + ts / 2, sy + ts * 0.55, Math.max(4, ts * 0.62), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = p.manaShieldUntil > now ? 'rgba(192, 132, 252, 0.85)' : p.shieldUntil > now ? 'rgba(56, 189, 248, 0.82)' : 'rgba(251, 191, 36, 0.6)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx + ts / 2, sy + ts * 0.55, Math.max(2, ts * 0.45), 0, Math.PI * 2);
          ctx.stroke();
        }
        const citizenPhase = p.moving ? 1 + (Math.floor(this.walkAnimClock * 12) % 8) : 0;
        const colors = p.outfitColors || { head: 29, body: 9, legs: 10, feet: 32 };
        const headRgb = TIBIA_COLOR_SWATCHES[colors.head] || TIBIA_COLOR_SWATCHES[29];
        const bodyRgb = TIBIA_COLOR_SWATCHES[colors.body] || TIBIA_COLOR_SWATCHES[9];
        const legsRgb = TIBIA_COLOR_SWATCHES[colors.legs] || TIBIA_COLOR_SWATCHES[10];
        const feetRgb = TIBIA_COLOR_SWATCHES[colors.feet] || TIBIA_COLOR_SWATCHES[32];
        const outfitSpr = SpriteEngine.getOutfitFrame(
          p.outfitId,
          p.sex,
          p.dir,
          citizenPhase,
          { head: headRgb, body: bodyRgb, legs: legsRgb, feet: feetRgb },
        );
        const citizenSpr =
          outfitSpr ||
          SpriteEngine.getCitizenCustom(p.mounted, p.dir, citizenPhase, headRgb, bodyRgb, legsRgb, feetRgb) ||
          SpriteEngine.getOptional(`citizen_${p.vocation}_${p.mounted ? 'm' : 'u'}_${p.dir}_${citizenPhase}`) ||
          SpriteEngine.get(`player_${p.vocation}_${p.dir}_${frame}`);
        const mountDef = MOUNTS.find((m) => m.id === p.mountId);
        const mountSpriteKey = mountDef?.spriteKey || 'mount_cavalo_colorido';
        const mountSpr = p.mounted
          ? SpriteEngine.getOptional(`${mountSpriteKey}_${p.dir}_${citizenPhase}`) ||
            SpriteEngine.getOptional(`mount_cavalo_colorido_${p.dir}_${citizenPhase}`)
          : null;
        const outfitDef = OUTFITS.find((o) => o.id === p.outfitId);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (p.mounted && mountSpr) {
          const mountSize = ts * 1.72;
          const mountX = sx + ts * 0.5 - mountSize * 0.5;
          const mountY = sy + ts * 0.5 - mountSize * 0.38;
          ctx.drawImage(mountSpr, mountX, mountY, mountSize, mountSize);
        }

        const drawSize = ts * (p.mounted ? 1.48 : 1.72);
        const dx = sx + ts * 0.5 - drawSize * 0.5;
        const dy = sy + ts * 0.5 - drawSize * (p.mounted ? 0.72 : 0.58);
        const addonLayout = { x: dx, y: dy, size: drawSize, mounted: p.mounted };
        const addonColor = outfitDef?.accentHex || '#c8a64b';

        if (p.addon2) {
          drawPlayerAddon(
            ctx,
            'addon2',
            p.dir,
            citizenPhase,
            addonColor,
            addonLayout,
            SpriteEngine.getOptional(`${ADDON_DEFS.addon2.spriteKey}_${p.dir}_${citizenPhase}`),
          );
        }

        ctx.drawImage(citizenSpr, dx, dy, drawSize, drawSize);

        if (p.addon1) {
          drawPlayerAddon(
            ctx,
            'addon1',
            p.dir,
            citizenPhase,
            addonColor,
            addonLayout,
            SpriteEngine.getOptional(`${ADDON_DEFS.addon1.spriteKey}_${p.dir}_${citizenPhase}`),
          );
        }
        ctx.restore();
        this.drawEntityBar(ctx, sx, sy - 8, ts, `${p.name || CONFIG.playerBase.name}`, p.hp / this.getMaxHp(), '#4ade80');
      }
    }

    // Projéteis (flechas/lanças de Paladin e magias 2.5D)
    for (const pr of this.projectiles) {
      const t = Math.max(0, Math.min(1, (perfNow - pr.createdAt) / pr.duration));
      const px = (pr.sx + (pr.tx - pr.sx) * t) * ts - camX + ts / 2;
      const py = (pr.sy + (pr.ty - pr.sy) * t) * ts - camY + ts / 2;

      const missileSprite = pr.missileId ? SpriteEngine.getMissileSprite(pr.missileId) : null;
      if (missileSprite) {
        const angle = Math.atan2(pr.ty - pr.sy, pr.tx - pr.sx);
        const size = ts * (pr.kind === 'sprite' ? 0.78 : 0.68);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(missileSprite, -size / 2, -size / 2, size, size);
        ctx.restore();
        continue;
      }

      if (pr.kind === 'arrow') {
        const ang = Math.atan2(pr.ty - pr.sy, pr.tx - pr.sx);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.strokeStyle = '#070a10';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(4, -3.5);
        ctx.lineTo(4, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-12, -2.5, 4, 5);
        ctx.restore();
        continue;
      }

      const prevT = Math.max(0, t - 0.24);
      const tx0 = (pr.sx + (pr.tx - pr.sx) * prevT) * ts - camX + ts / 2;
      const ty0 = (pr.sy + (pr.ty - pr.sy) * prevT) * ts - camY + ts / 2;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const pg = ctx.createRadialGradient(px, py, 1, px, py, 18);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.32, pr.color);
      pg.addColorStop(0.68, pr.color + '44');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ef of this.effects) {
      const prog = Math.max(0, Math.min(1, (perfNow - ef.createdAt) / ef.duration));
      const ex = ef.x * ts - camX + ts / 2;
      const ey = ef.y * ts - camY + ts / 2;
      const rad = Math.max(2, ef.radius * (0.42 + prog * 0.85));
      const kind = ef.kind || 'ring';
      const magicSprite = ef.spriteId ? SpriteEngine.getMagicEffectFrame(ef.spriteId, prog) : null;
      if (magicSprite) {
        const size = Math.max(ts * 1.15, Math.min(ef.radius * 1.8, ts * 4));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, 1 - prog * 0.45);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(magicSprite, ex - size / 2, ey - size / 2, size, size);
        ctx.restore();
        continue;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (kind === 'slash') {
        const ang = ef.angle || 0;
        const slashR = Math.max(10, ef.radius * (0.9 + prog * 0.55));
        const sweep = 1.65;
        ctx.translate(ex, ey);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.95);
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = Math.max(2, (1 - prog) * 7.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, slashR, -sweep * 0.5, sweep * 0.5);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, (1 - prog) * 3.2);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(4, slashR - 2), -sweep * 0.42, sweep * 0.42);
        ctx.stroke();

        // Faíscas do golpe de espada
        for (let s = -1; s <= 1; s++) {
          const sa = s * 0.48;
          const dist = slashR * (0.85 + prog * 0.5);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(Math.cos(sa) * dist, Math.sin(sa) * dist, Math.max(1, (1 - prog) * 2.6), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'explosion') {
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.8);
        const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, rad * 1.35);
        eg.addColorStop(0, '#ffffff');
        eg.addColorStop(0.28, ef.color);
        eg.addColorStop(0.65, ef.color + '55');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, rad * 1.35, 0, Math.PI * 2);
        ctx.fill();

        // Raios estelares da explosão mágica
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.88);
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = Math.max(1.2, (1 - prog) * 3);
        for (let i = 0; i < 8; i++) {
          const ra = (i / 8) * Math.PI * 2 + prog * 0.5;
          ctx.beginPath();
          ctx.moveTo(ex + Math.cos(ra) * rad * 0.3, ey + Math.sin(ra) * rad * 0.3);
          ctx.lineTo(ex + Math.cos(ra) * rad * 1.2, ey + Math.sin(ra) * rad * 1.2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(ex, ey, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 'heal') {
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.78);
        const hg = ctx.createRadialGradient(ex, ey, 1, ex, ey, rad * 1.2);
        hg.addColorStop(0, '#ffffff');
        hg.addColorStop(0.35, ef.color);
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(ex, ey, rad * 1.2, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 4; i++) {
          const ha = (i / 4) * Math.PI * 2 + prog * 2;
          ctx.fillStyle = '#a7f3d0';
          ctx.beginPath();
          ctx.arc(ex + Math.cos(ha) * rad * 0.65, ey + Math.sin(ha) * rad * 0.35 - prog * 18, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.72);
        const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, rad * 1.25);
        eg.addColorStop(0, '#ffffff');
        eg.addColorStop(0.28, ef.color);
        eg.addColorStop(0.65, ef.color + '55');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, rad * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.9);
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, ey, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Partículas de impacto (sangue, faíscas, moedas e estilhaços arcanos)
    for (const hp of this.hitParticles) {
      const prog = Math.max(0, Math.min(1, (perfNow - hp.createdAt) / hp.duration));
      const px = hp.x * ts - camX;
      const py = hp.y * ts - camY;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - prog * prog);
      ctx.fillStyle = hp.color;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.8, hp.size * (1 - prog * 0.45)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Iluminação dinâmica (zona + ciclo dia/noite)
    const zoneDef = CONFIG.zones[this.state.currentZone];
    const clock = this.getInGameClock(now);
    const floorDark = this.state.currentFloor === 1 ? 0.14 : 0;
    const isIceCave = zoneDef.floorTheme === 'ice';
    const darkness = isIceCave
      ? Math.min(0.46, zoneDef.ambientDarkness + floorDark)
      : Math.min(0.66, zoneDef.ambientDarkness + clock.nightFactor + floorDark);
    this.lctx.clearRect(0, 0, this.lightCanvas.width, this.lightCanvas.height);
    this.lctx.fillStyle = isIceCave ? `rgba(8, 22, 36, ${darkness})` : `rgba(6, 8, 16, ${darkness})`;
    this.lctx.fillRect(0, 0, this.lightCanvas.width, this.lightCanvas.height);

    this.lctx.globalCompositeOperation = 'destination-out';
    const punchLight = (wx: number, wy: number, rawRad: number) => {
      const rad = Math.max(2, rawRad);
      const lx = wx * ts - camX + ts / 2;
      const ly = wy * ts - camY + ts / 2;
      const g = this.lctx.createRadialGradient(lx, ly, rad * 0.15, lx, ly, rad);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      this.lctx.fillStyle = g;
      this.lctx.beginPath();
      this.lctx.arc(lx, ly, rad, 0, Math.PI * 2);
      this.lctx.fill();
    };

    const pLightRad = (p.shieldUntil > now ? 5.2 : 4.2) * ts;
    punchLight(p.renderX, p.renderY, pLightRad);
    for (const t of map.torches) punchLight(t.x, t.y, 3.2 * ts + flicker * 2);
    for (const pr of map.props) {
      if (pr.kind === 'brazier' || pr.kind === 'lava_cauldron' || pr.kind === 'lantern_pillar') {
        punchLight(pr.x, pr.y, 3.6 * ts + flicker * 2);
      }
    }
    for (const pool of liquidPools) {
      punchLight(pool.x - 0.5, pool.y - 0.5, (pool.kind === 'lava' ? 3.8 : 2.1) * ts);
    }
    for (const ef of this.effects) punchLight(ef.x, ef.y, 2.5 * ts);
    this.lctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.lightCanvas, 0, 0);

    // Aura ciano do jogador e brilho âmbar quente dos braseiros/tochas sobre o gelo
    if (isIceCave) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pxL = p.renderX * ts - camX + ts / 2;
      const pyL = p.renderY * ts - camY + ts / 2;
      const pRad = 3.7 * ts;
      const pg = ctx.createRadialGradient(pxL, pyL, ts * 0.3, pxL, pyL, pRad);
      pg.addColorStop(0, 'rgba(130, 232, 255, 0.22)');
      pg.addColorStop(0.55, 'rgba(90, 200, 240, 0.08)');
      pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pxL, pyL, pRad, 0, Math.PI * 2);
      ctx.fill();

      const drawWarmPool = (gx: number, gy: number, r: number) => {
        const sxL = gx * ts - camX + ts / 2;
        const syL = gy * ts - camY + ts / 2;
        const wg = ctx.createRadialGradient(sxL, syL, ts * 0.2, sxL, syL, r);
        wg.addColorStop(0, 'rgba(255, 165, 65, 0.26)');
        wg.addColorStop(0.55, 'rgba(245, 130, 40, 0.11)');
        wg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(sxL, syL, r, 0, Math.PI * 2);
        ctx.fill();
      };
      for (const pr of map.props) {
        if (pr.kind === 'brazier') drawWarmPool(pr.x, pr.y, 3.6 * ts + flicker * 2);
      }
      for (const t of map.torches) drawWarmPool(t.x, t.y, 2.8 * ts + flicker * 2);
      ctx.restore();
    }

    // Partículas de luz flutuantes / clima atmosférico com halo suave
    const wType = this.getEffectiveWeather(now);
    if (wType !== 'clear' && this.weatherParticles.length > 0) {
      ctx.save();
      if (wType === 'rain') {
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.36)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (const pt of this.weatherParticles) {
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - 4, pt.y + 13);
        }
        ctx.stroke();
      } else {
        const isDesert = this.state.currentZone === 'oasis' || this.state.currentZone === 'desert';
        ctx.globalCompositeOperation = 'lighter';
        for (const pt of this.weatherParticles) {
          const pulse = 0.65 + 0.35 * Math.sin(pt.phase);
          const haloR = Math.max(2.5, pt.size * 3.4 * pulse);
          const coreR = Math.max(0.8, pt.size * 0.72 * pulse);
          const alpha = pt.alpha * pulse;
          const mg = ctx.createRadialGradient(pt.x, pt.y, 0.4, pt.x, pt.y, haloR);
          mg.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(2)})`);
          mg.addColorStop(
            0.35,
            isDesert
              ? `rgba(253, 224, 71, ${(alpha * 0.55).toFixed(2)})`
              : `rgba(125, 211, 252, ${(alpha * 0.55).toFixed(2)})`,
          );
          mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, haloR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, coreR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const prog = Math.max(0, Math.min(1, (perfNow - ft.createdAt) / ft.duration));
      const fx = ft.x * ts - camX + ts / 2;
      const fy = ft.y * ts - camY - prog * (ft.crit ? 32 : 24);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 2));
      if (ft.crit) {
        const popScale = prog < 0.18 ? 0.9 + (prog / 0.18) * 0.32 : 1.22 - Math.min(0.22, (prog - 0.18) * 0.4);
        ctx.translate(fx, fy);
        ctx.scale(popScale, popScale);
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#070a10';
        ctx.strokeText(ft.text, 0, 0);
        const cg = ctx.createLinearGradient(0, -10, 0, 2);
        cg.addColorStop(0, '#fef9c3');
        cg.addColorStop(0.5, '#fde047');
        cg.addColorStop(1, '#f97316');
        ctx.fillStyle = cg;
        ctx.fillText(ft.text, 0, 0);
      } else {
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillStyle = '#000';
        ctx.fillText(ft.text, fx + 1, fy + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, fx, fy);
      }
      ctx.restore();
    }
  }

  private drawTargetRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, perfNow: number) {
    const pulse = 0.92 + 0.1 * Math.sin(perfNow * 0.008);
    const ry = rx * 0.4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * pulse, ry * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -(perfNow * 0.03);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.12 * pulse, ry * 1.12 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawCastShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
    const safeRx = Math.max(2, rx);
    const safeRy = Math.max(1, ry);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, safeRy / safeRx);
    const g = ctx.createRadialGradient(0, 0, safeRx * 0.2, 0, 0, safeRx);
    g.addColorStop(0, 'rgba(4, 7, 14, 0.56)');
    g.addColorStop(0.7, 'rgba(4, 7, 14, 0.32)');
    g.addColorStop(1, 'rgba(4, 7, 14, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, safeRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawEntityBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    label: string,
    ratio: number,
    nameColor: string,
  ) {
    const r = Math.max(0, Math.min(1, ratio));
    const bw = Math.max(28, w - 6);
    const bx = x + (w - bw) / 2;
    if (label) {
      ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(label, x + w / 2 + 1, y - 3);
      ctx.fillStyle = nameColor;
      ctx.fillText(label, x + w / 2, y - 4);
    }

    ctx.fillStyle = '#000';
    ctx.fillRect(bx - 1, y - 1, bw + 2, 5);
    ctx.fillStyle = r > 0.55 ? '#22c55e' : r > 0.25 ? '#eab308' : '#ef4444';
    ctx.fillRect(bx, y, Math.round(bw * r), 3);
  }

  private renderMinimap() {
    if (!this.minimap || !this.mctx) return;
    const mw = this.minimap.width;
    const mh = this.minimap.height;
    const mctx = this.mctx;
    const map = WorldMap.active;

    mctx.fillStyle = '#0b0d12';
    mctx.fillRect(0, 0, mw, mh);

    const sx = (mw / WorldMap.W) * this.minimapZoom;
    const sy = (mh / WorldMap.H) * this.minimapZoom;
    const p = this.state.player;
    const offX = this.minimapZoom > 1 ? Math.max(-(WorldMap.W * sx - mw), Math.min(0, mw / 2 - p.x * sx)) : 0;
    const offY = this.minimapZoom > 1 ? Math.max(-(WorldMap.H * sy - mh), Math.min(0, mh / 2 - p.y * sy)) : 0;

    for (let y = 0; y < WorldMap.H; y++) {
      for (let x = 0; x < WorldMap.W; x++) {
        const tile = map.grid[y][x];
        mctx.fillStyle =
          tile === 'wall'
            ? '#1d202b'
            : tile === 'thais_wall'
              ? '#4b5563'
              : tile === 'water'
                ? '#1d4ed8'
                : tile === 'snow'
                  ? '#e2e8f0'
                  : tile === 'cobble'
                    ? '#785a3a'
                    : tile === 'slate'
                      ? '#2d313b'
                      : tile === 'checker'
                        ? '#c7b08a'
                        : tile === 'wood'
                          ? '#7c4d26'
                          : tile === 'pit'
                            ? '#0b0908'
                            : tile === 'ice_wall'
                              ? '#1c4a75'
                              : tile === 'earth_wall'
                                ? '#7d5d30'
                                : tile === 'ice'
                                  ? '#5887a1'
                                  : tile === 'carpet'
                                    ? '#991b1b'
                                    : tile === 'stone'
                                      ? '#52586b'
                                      : tile === 'grass'
                                        ? '#4a7a3a'
                                        : '#cca95e';
        mctx.fillRect(Math.floor(x * sx + offX), Math.floor(y * sy + offY), Math.ceil(sx), Math.ceil(sy));
      }
    }

    const minimapStairs = map.stairsPoints && map.stairsPoints.length > 0 ? map.stairsPoints : map.stairsPoint ? [map.stairsPoint] : [];
    for (const st of minimapStairs) {
      mctx.fillStyle = '#38bdf8';
      mctx.fillRect(Math.floor(st.x * sx + offX), Math.floor(st.y * sy + offY), 4, 4);
    }

    for (const m of this.monsters) {
      if (!m.alive) continue;
      mctx.fillStyle = m.isDummy ? '#e2e8f0' : m.boss ? '#fbbf24' : '#ef4444';
      mctx.fillRect(Math.floor(m.x * sx + offX), Math.floor(m.y * sy + offY), 3, 3);
    }

    if (this.state.currentZone === 'town') {
      for (const peer of this.onlinePeers) {
        mctx.fillStyle = '#60a5fa';
        mctx.fillRect(Math.floor(peer.x * sx + offX), Math.floor(peer.y * sy + offY), 3, 3);
      }
    }

    mctx.fillStyle = '#4ade80';
    mctx.fillRect(Math.floor(p.x * sx + offX) - 1, Math.floor(p.y * sy + offY) - 1, 5, 5);
    mctx.strokeStyle = '#000';
    mctx.strokeRect(Math.floor(p.x * sx + offX) - 1, Math.floor(p.y * sy + offY) - 1, 5, 5);
  }

  isPointOnPlayer(clientX: number, clientY: number): boolean {
    if (!this.canvas) return false;
    const rect = this.canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { ts, camX, camY } = this.getCameraParams();
    const pCenterX = this.state.player.renderX * ts - camX + ts * 0.5;
    const pCenterY = this.state.player.renderY * ts - camY + ts * 0.5;
    return Math.abs(cx - pCenterX) <= ts * 0.78 && Math.abs(cy - pCenterY) <= ts * 0.92;
  }

  handleCanvasClick(clientX: number, clientY: number) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { ts, camX, camY } = this.getCameraParams();
    const tx = Math.floor((cx + camX) / ts);
    const ty = Math.floor((cy + camY) / ts);
    if (tx < 0 || ty < 0 || tx >= WorldMap.W || ty >= WorldMap.H) return;

    const clickedNpc = WorldMap.active.npcs.find((n) => n.x === tx && n.y === ty);
    if (clickedNpc) {
      this.lastNpcClicked = clickedNpc.role;
      this.addChat('local', `Conversando com ${clickedNpc.name} (${clickedNpc.title}).`, 'log-sys');
      this.pushHud(true);
      return;
    }

    const clickedMonster = this.monsters.find((m) => m.alive && m.x === tx && m.y === ty);
    if (clickedMonster) {
      if (this.state.targetMonsterId === clickedMonster.uid) {
        this.state.targetMonsterId = null;
        this.addChat('local', `Alvo desmarcado: ${clickedMonster.name}.`, 'log-sys');
      } else {
        this.state.targetMonsterId = clickedMonster.uid;
        this.addChat('local', `Alvo selecionado: ${clickedMonster.name}.`, 'log-sys');
      }
      this.pushHud(true);
      return;
    }

    const stairs = this.getStairAt(tx, ty);
    if (stairs && Math.abs(this.state.player.x - tx) <= 1 && Math.abs(this.state.player.y - ty) <= 1) {
      this.transitionFloorViaStairs(stairs);
      return;
    }

    const loot = this.groundLoot.find((l) => l.x === tx && l.y === ty);
    if (loot && Math.abs(loot.x - this.state.player.x) <= 1 && Math.abs(loot.y - this.state.player.y) <= 1) {
      this.collectLootObj(loot);
      return;
    }

    this.walkToTile(tx, ty);
  }

  handleMinimapClick(clientX: number, clientY: number) {
    if (!this.minimap) return;
    const rect = this.minimap.getBoundingClientRect();
    const mw = this.minimap.width;
    const mh = this.minimap.height;
    const cx = ((clientX - rect.left) / rect.width) * mw;
    const cy = ((clientY - rect.top) / rect.height) * mh;
    const sx = (mw / WorldMap.W) * this.minimapZoom;
    const sy = (mh / WorldMap.H) * this.minimapZoom;
    const p = this.state.player;
    const offX = this.minimapZoom > 1 ? Math.max(-(WorldMap.W * sx - mw), Math.min(0, mw / 2 - p.x * sx)) : 0;
    const offY = this.minimapZoom > 1 ? Math.max(-(WorldMap.H * sy - mh), Math.min(0, mh / 2 - p.y * sy)) : 0;
    const tx = Math.max(0, Math.min(WorldMap.W - 1, Math.floor((cx - offX) / sx)));
    const ty = Math.max(0, Math.min(WorldMap.H - 1, Math.floor((cy - offY) / sy)));
    this.walkToTile(tx, ty);
  }

  private walkToTile(tx: number, ty: number) {
    if (!WorldMap.isWalkable(tx, ty)) return;
    if (this.state.settings.autoHunt) {
      this.setAutoHunt(false);
      this.addChat('local', 'Auto-Hunt pausado para movimento manual.', 'log-sys');
    } else if (this.state.targetMonsterId) {
      this.state.targetMonsterId = null;
      this.pushHud(false);
    }
    const path = WorldMap.findPath(this.state.player.x, this.state.player.y, tx, ty, this.getOccupiedSet());
    if (path) {
      this.manualMovePath = path;
      this.spawnEffect(tx, ty, '#4ade80', 10, 240);
    }
  }

  equipFromBackpack(bpIndex: number) {
    const slotObj = this.state.backpack[bpIndex];
    if (!slotObj) return;
    const def = CONFIG.items[slotObj.itemId];
    if (!def) return;

    if (def.type === 'potion') {
      if (def.reqLevel && this.state.player.level < def.reqLevel) {
        this.addChat('local', `Precisa de Nível ${def.reqLevel} para usar ${def.name}.`, 'log-dmg');
        this.pushHud(true);
        return;
      }
      if (def.vocations !== undefined && !def.vocations.includes(this.state.player.vocation)) {
        const allowed =
          def.vocationLabel ||
          (def.vocations.length > 0
            ? def.vocations.map((v) => CONFIG.vocations[v].name).join('/')
            : 'outra vocação');
        this.addChat('local', `Apenas ${allowed} podem usar ${def.name}.`, 'log-dmg');
        this.pushHud(true);
        return;
      }

      if (def.id === 'health_potion') {
        this.triggerHotkey(10, false);
        return;
      }
      if (def.id === 'mana_potion') {
        this.triggerHotkey(11, false);
        return;
      }

      const p = this.state.player;
      const maxHp = this.getMaxHp();
      const maxMp = this.getMaxMp();

      if (def.category === 'rune') {
        if (def.healHp) {
          if (p.hp >= maxHp) {
            this.addChat('local', 'Seu HP já está cheio.', 'log-sys');
            this.pushHud(true);
            return;
          }
          if (!this.consumeItem(def.id, 1)) return;
          const heal = def.healHp + p.magicLevel * 3 + Math.floor(Math.random() * 18);
          p.hp = Math.min(maxHp, p.hp + heal);
          this.state.analyzer.wasteGp += def.buyPrice;
          SoundFX.heal();
          this.spawnEffect(p.x, p.y, '#10b981', 20, 340, 'heal');
          this.spawnFloatText(p.x, p.y - 0.5, `+${heal} HP`, '#6ee7b7');
          this.addChat('local', `Usou ${def.name} (+${heal} HP).`, 'log-heal');
          this.saveGame();
          this.pushHud(true);
          return;
        }

        const target = this.getTargetMonster();
        if (!target) {
          this.addChat('local', `Selecione um monstro alvo para usar ${def.name}.`, 'log-dmg');
          this.pushHud(true);
          return;
        }
        if (!this.consumeItem(def.id, 1)) return;
        const dmg = Math.max(12, Math.floor((def.atk || 35) + p.magicLevel * 3 + p.level * 0.8 + Math.random() * 14));
        this.state.analyzer.wasteGp += def.buyPrice;
        SoundFX.spell();
        this.spawnEffect(target.x, target.y, '#a855f7', 26, 360, 'explosion');
        this.damageMonster(target, dmg, '#c084fc');
        this.addChat('local', `Usou ${def.name} em ${target.name} (-${dmg}).`, 'log-hit');
        this.saveGame();
        this.pushHud(true);
        return;
      }

      const needsHp = Boolean(def.healHp) && p.hp < maxHp;
      const needsMp = Boolean(def.healMp) && p.mp < maxMp;
      if (!needsHp && !needsMp) {
        this.addChat('local', 'Vida e mana já estão cheias para esta poção.', 'log-sys');
        this.pushHud(true);
        return;
      }

      if (!this.consumeItem(def.id, 1)) return;
      this.state.analyzer.wasteGp += def.buyPrice;

      const parts: string[] = [];
      if (def.healHp) {
        const heal = def.healHp + Math.floor(Math.random() * 24);
        p.hp = Math.min(maxHp, p.hp + heal);
        this.spawnEffect(p.x, p.y, '#ef4444', 18, 300);
        this.spawnFloatText(p.x, p.y - 0.5, `+${heal} HP`, '#6ee7b7');
        parts.push(`+${heal} HP`);
      }
      if (def.healMp) {
        const mana = def.healMp + Math.floor(Math.random() * 18);
        p.mp = Math.min(maxMp, p.mp + mana);
        this.spawnEffect(p.x, p.y, '#3b82f6', 18, 300);
        this.spawnFloatText(p.x, p.y - (def.healHp ? 0.85 : 0.5), `+${mana} MP`, '#93c5fd');
        parts.push(`+${mana} MP`);
      }
      SoundFX.heal();
      this.addChat('local', `Usou ${def.name} (${parts.join(', ')}).`, 'log-heal');
      this.saveGame();
      this.pushHud(true);
      return;
    }

    if (def.type !== 'equip' || !def.slot) return;
    if (def.reqLevel && this.state.player.level < def.reqLevel) {
      this.addChat('local', `Precisa de Nível ${def.reqLevel} para equipar ${def.name}.`, 'log-dmg');
      this.pushHud(true);
      return;
    }
    if (def.vocations !== undefined && !def.vocations.includes(this.state.player.vocation)) {
      const allowed =
        def.vocationLabel ||
        (def.vocations.length > 0
          ? def.vocations.map((v) => CONFIG.vocations[v].name).join('/')
          : 'outra vocação');
      this.addChat('local', `Apenas ${allowed} podem equipar ${def.name}.`, 'log-dmg');
      this.pushHud(true);
      return;
    }

    const targetSlot = def.slot;
    const prevId = this.state.equipment[targetSlot];
    const prevRarity = this.state.equipRarities[targetSlot];
    this.state.equipment[targetSlot] = slotObj.itemId;
    if (slotObj.rarity) this.state.equipRarities[targetSlot] = slotObj.rarity;
    else delete this.state.equipRarities[targetSlot];
    this.state.backpack[bpIndex] = prevId
      ? prevRarity
        ? { itemId: prevId, qty: 1, rarity: prevRarity }
        : { itemId: prevId, qty: 1 }
      : null;
    SoundFX.hit();
    this.addChat('local', `Equipou ${def.name} em [${targetSlot}].`, 'log-sys');
    this.saveGame();
    this.pushHud(true);
  }

  unequipToBackpack(equipSlot: EquipSlot, targetBpIdx = -1) {
    const itemId = this.state.equipment[equipSlot];
    if (!itemId) return;
    const rarity = this.state.equipRarities[equipSlot];
    const putSlot: BackpackSlot = rarity ? { itemId, qty: 1, rarity } : { itemId, qty: 1 };
    if (targetBpIdx >= 0 && this.state.backpack[targetBpIdx] === null) {
      this.state.backpack[targetBpIdx] = putSlot;
      this.state.equipment[equipSlot] = null;
      delete this.state.equipRarities[equipSlot];
    } else {
      const empty = this.state.backpack.findIndex((s) => s === null);
      if (empty === -1) {
        this.addChat('local', 'Mochila cheia para desequipar este item.', 'log-dmg');
        this.pushHud(true);
        return;
      }
      this.state.backpack[empty] = putSlot;
      this.state.equipment[equipSlot] = null;
      delete this.state.equipRarities[equipSlot];
    }
    this.saveGame();
    this.pushHud(true);
  }

  moveOrSwapBackpack(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const a = this.state.backpack[fromIdx];
    const b = this.state.backpack[toIdx];
    if (a && b && a.itemId === b.itemId && CONFIG.items[a.itemId]?.stackable) {
      const space = 999 - b.qty;
      const move = Math.min(space, a.qty);
      b.qty += move;
      a.qty -= move;
      if (a.qty <= 0) this.state.backpack[fromIdx] = null;
    } else {
      this.state.backpack[fromIdx] = b;
      this.state.backpack[toIdx] = a;
    }
    this.saveGame();
    this.pushHud(true);
  }

  upgradeEquipSlot(slot: EquipSlot) {
    const itemId = this.state.equipment[slot];
    if (!itemId) return;
    const def = CONFIG.items[itemId];
    const curTier = this.state.equipUpgrades[slot] || 0;
    if (curTier >= 5) return;

    const goldCost = (curTier + 1) * 180;
    const stoneCost = curTier >= 2 ? 2 : 1;
    if (this.state.player.gold < goldCost) {
      this.addChat('local', `Ouro insuficiente para forjar ${def.name} (+${curTier + 1}).`, 'log-dmg');
      this.pushHud(true);
      return;
    }
    if (this.countItem('forge_stone') < stoneCost) {
      this.addChat('local', `Precisa de ${stoneCost} Pedra(s) de Forja.`, 'log-dmg');
      this.pushHud(true);
      return;
    }

    this.state.player.gold -= goldCost;
    this.consumeItem('forge_stone', stoneCost);
    this.state.equipUpgrades[slot] = curTier + 1;
    SoundFX.levelUp();
    this.spawnEffect(this.state.player.x, this.state.player.y, '#fbbf24', 28, 450);
    this.addChat('local', `Forja bem-sucedida! ${def.name} agora é +${curTier + 1}!`, 'log-loot');
    this.saveGame();
    this.pushHud(true);
  }

  private formatMarketTimestamp(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  private pushMarketHistory(entry: Omit<MarketHistoryEntry, 'id' | 'endedAt'>) {
    this.state.marketHistory.unshift({
      ...entry,
      id: `mh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      endedAt: this.formatMarketTimestamp(),
    });
    if (this.state.marketHistory.length > 40) {
      this.state.marketHistory.length = 40;
    }
  }

  buyMarketOffer(offerId: string, qtyRequested = 1) {
    const idx = this.state.marketOffers.findIndex((o) => o.id === offerId && (o.kind ?? 'sell') === 'sell');
    if (idx === -1) return;
    const offer = this.state.marketOffers[idx];
    const qty = Math.max(1, Math.min(offer.qty, qtyRequested));
    const totalCost = qty * offer.unitPrice;
    if (this.state.player.gold < totalCost) {
      this.addChat('trade', `Ouro insuficiente para comprar no Market (${totalCost} gp).`, 'log-dmg');
      this.pushHud(true);
      return;
    }

    if (offer.itemId === 'antica_coin') {
      this.state.player.tokens = (this.state.player.tokens || 0) + qty;
    } else if (!this.addItemToBackpack(offer.itemId, qty)) {
      this.addChat('trade', 'Mochila cheia para receber compra do Market!', 'log-dmg');
      this.pushHud(true);
      return;
    }

    this.state.player.gold -= totalCost;
    offer.qty -= qty;
    if (offer.qty <= 0) {
      this.state.marketOffers.splice(idx, 1);
    }
    this.pushMarketHistory({
      kind: 'buy',
      itemId: offer.itemId,
      qty,
      unitPrice: offer.unitPrice,
      status: 'bought',
    });
    SoundFX.coin();
    const itemName = CONFIG.items[offer.itemId]?.name || offer.itemId;
    this.addChat('trade', `Comprou ${qty}x ${itemName} de ${offer.seller} por ${totalCost.toLocaleString('pt-BR')} gp.`, 'log-trade');
    this.saveGame();
    this.pushHud(true);
  }

  fulfillBuyOffer(offerId: string, qtyRequested = 1) {
    const idx = this.state.marketOffers.findIndex((o) => o.id === offerId && o.kind === 'buy');
    if (idx === -1) return;
    const offer = this.state.marketOffers[idx];
    const owned = offer.itemId === 'antica_coin' ? (this.state.player.tokens || 0) : this.countItem(offer.itemId);
    const qty = Math.max(0, Math.min(offer.qty, owned, qtyRequested));
    if (qty <= 0) {
      this.addChat('trade', `Você não possui ${CONFIG.items[offer.itemId]?.name || offer.itemId} suficiente para atender esta oferta.`, 'log-dmg');
      this.pushHud(true);
      return;
    }
    if (offer.itemId === 'antica_coin') {
      this.state.player.tokens -= qty;
    } else {
      this.consumeItem(offer.itemId, qty);
    }
    const gross = qty * offer.unitPrice;
    this.state.player.gold += gross;
    offer.qty -= qty;
    if (offer.qty <= 0) {
      this.state.marketOffers.splice(idx, 1);
    }
    this.pushMarketHistory({
      kind: 'sell',
      itemId: offer.itemId,
      qty,
      unitPrice: offer.unitPrice,
      status: 'sold',
    });
    SoundFX.coin();
    const itemName = CONFIG.items[offer.itemId]?.name || offer.itemId;
    this.addChat('trade', `Vendeu ${qty}x ${itemName} para ${offer.seller} por ${gross.toLocaleString('pt-BR')} gp.`, 'log-trade');
    this.saveGame();
    this.pushHud(true);
  }

  createMarketOrder(kind: 'sell' | 'buy', itemId: string, qty: number, unitPrice: number, anonymous = false) {
    const def = CONFIG.items[itemId];
    if (!def || qty <= 0 || unitPrice <= 0) return;
    const fee = Math.max(1, Math.round(qty * unitPrice * 0.02));

    if (kind === 'sell') {
      const owned = itemId === 'antica_coin' ? (this.state.player.tokens || 0) : this.countItem(itemId);
      const take = Math.min(owned, qty);
      if (take <= 0) {
        this.addChat('trade', `Você não possui ${def.name} para anunciar venda.`, 'log-dmg');
        this.pushHud(true);
        return;
      }
      if (this.state.player.gold < fee) {
        this.addChat('trade', `Ouro insuficiente para taxa do Market (${fee} gp).`, 'log-dmg');
        this.pushHud(true);
        return;
      }
      this.state.player.gold -= fee;
      if (itemId === 'antica_coin') this.state.player.tokens -= take;
      else this.consumeItem(itemId, take);

      this.state.marketOffers.unshift({
        id: `mk_${Date.now().toString(36)}`,
        kind: 'sell',
        seller: anonymous ? 'Anonymous' : (this.state.player.name || CONFIG.playerBase.name),
        itemId,
        qty: take,
        unitPrice,
        isOwn: true,
        anonymous,
        expiresLabel: '7d 0h',
      });
      this.addChat('trade', `Ordem de venda criada: ${take}x ${def.name} por ${unitPrice.toLocaleString('pt-BR')} gp/un (taxa ${fee} gp).`, 'log-trade');
    } else {
      const totalEscrow = qty * unitPrice + fee;
      if (this.state.player.gold < totalEscrow) {
        this.addChat('trade', `Ouro insuficiente para criar ordem de compra (${totalEscrow.toLocaleString('pt-BR')} gp com taxa).`, 'log-dmg');
        this.pushHud(true);
        return;
      }
      this.state.player.gold -= totalEscrow;
      this.state.marketOffers.unshift({
        id: `mk_${Date.now().toString(36)}`,
        kind: 'buy',
        seller: anonymous ? 'Anonymous' : (this.state.player.name || CONFIG.playerBase.name),
        itemId,
        qty,
        unitPrice,
        isOwn: true,
        anonymous,
        expiresLabel: '7d 0h',
      });
      this.addChat('trade', `Ordem de compra criada: ${qty}x ${def.name} por ${unitPrice.toLocaleString('pt-BR')} gp/un.`, 'log-trade');
    }

    SoundFX.coin();
    this.saveGame();
    this.pushHud(true);
  }

  createMarketOffer(bpIndex: number, qty: number, unitPrice: number) {
    const slot = this.state.backpack[bpIndex];
    if (!slot || qty <= 0 || unitPrice <= 0) return;
    this.createMarketOrder('sell', slot.itemId, qty, unitPrice, false);
  }

  cancelMarketOffer(offerId: string) {
    const idx = this.state.marketOffers.findIndex((o) => o.id === offerId && o.isOwn);
    if (idx === -1) return;
    const offer = this.state.marketOffers[idx];
    const kind = offer.kind ?? 'sell';
    if (kind === 'buy') {
      this.state.player.gold += offer.qty * offer.unitPrice;
    } else if (offer.itemId === 'antica_coin') {
      this.state.player.tokens = (this.state.player.tokens || 0) + offer.qty;
    } else if (!this.addItemToBackpack(offer.itemId, offer.qty)) {
      this.addChat('trade', 'Mochila cheia para cancelar oferta.', 'log-dmg');
      return;
    }
    this.state.marketOffers.splice(idx, 1);
    this.pushMarketHistory({
      kind,
      itemId: offer.itemId,
      qty: offer.qty,
      unitPrice: offer.unitPrice,
      status: 'cancelled',
    });
    this.saveGame();
    this.pushHud(true);
  }

  sellBackpackItem(bpIdx: number) {
    if (this.state.currentZone !== 'town') {
      this.addChat('local', 'Volte à Cidade Inicial e fale com o NPC Mercador para vender itens.', 'log-dmg');
      this.pushHud(true);
      return;
    }
    const slotObj = this.state.backpack[bpIdx];
    if (!slotObj) return;
    const def = CONFIG.items[slotObj.itemId];
    if (!def || !def.sellPrice) return;
    const total = def.sellPrice * slotObj.qty;
    this.state.player.gold += total;
    this.state.backpack[bpIdx] = null;
    SoundFX.coin();
    this.addChat('local', `Vendeu ${slotObj.qty}x ${def.name} no NPC da cidade por ${total} gp.`, 'log-loot');
    this.saveGame();
    this.pushHud(true);
  }

  sellAllCreatureLoot() {
    if (this.state.currentZone !== 'town') {
      this.addChat('local', 'Volte à Cidade Inicial e fale com o NPC Mercador para vender loot.', 'log-dmg');
      this.pushHud(true);
      return;
    }
    let earned = 0;
    let count = 0;
    for (let i = 0; i < this.state.backpack.length; i++) {
      const s = this.state.backpack[i];
      if (!s) continue;
      const def = CONFIG.items[s.itemId];
      if (def && def.type === 'loot') {
        earned += def.sellPrice * s.qty;
        count += s.qty;
        this.state.backpack[i] = null;
      }
    }
    if (earned > 0) {
      this.state.player.gold += earned;
      SoundFX.coin();
      this.addChat('local', `Vendeu ${count} item(ns) de criatura para o NPC da cidade por ${earned} gp.`, 'log-loot');
      this.saveGame();
      this.pushHud(true);
    } else {
      this.addChat('local', 'Nenhum produto de criatura para vender.', 'log-sys');
      this.pushHud(true);
    }
  }

  buyItem(itemId: string) {
    if (this.state.currentZone !== 'town') {
      this.addChat('local', 'Volte à Cidade Inicial e fale com o NPC Mercador para comprar poções ou equipamentos.', 'log-dmg');
      this.pushHud(true);
      return;
    }
    const def = CONFIG.items[itemId];
    if (!def) return;
    const qty = def.type === 'potion' ? 5 : 1;
    const cost = def.buyPrice * qty;
    if (this.state.player.gold < cost) {
      this.addChat('local', `Ouro insuficiente (precisa de ${cost} gp).`, 'log-dmg');
      this.pushHud(true);
      return;
    }
    if (!this.addItemToBackpack(itemId, qty)) {
      this.addChat('local', 'Mochila cheia!', 'log-dmg');
      this.pushHud(true);
      return;
    }
    this.state.player.gold -= cost;
    SoundFX.coin();
    this.addChat('local', `Comprou ${qty}x ${def.name} no NPC da cidade por ${cost} gp.`, 'log-sys');
    this.saveGame();
    this.pushHud(true);
  }

  clearTarget() {
    this.state.targetMonsterId = null;
    this.pushHud(true);
  }

  setAutoHunt(val: boolean) {
    this.state.settings.autoHunt = val;
    if (val) {
      this.manualMovePath = [];
      this.initAutoPatrol(this.state.currentFloor, true);
    } else {
      this.state.targetMonsterId = null;
      this.manualMovePath = [];
    }
    this.saveGame();
    this.pushHud(true);
  }

  toggleAutoRotate() {
    this.state.settings.autoRotate = !this.state.settings.autoRotate;
    this.saveGame();
    this.pushHud(true);
  }

  toggleHotkeyAuto(id: string) {
    this.state.settings.hotkeyAuto[id] = !this.state.settings.hotkeyAuto[id];
    this.saveGame();
    this.pushHud(true);
  }

  applyPreset(presetId: HotkeyPresetId) {
    const ids = CONFIG.hotkeyPresets[presetId] || [];
    this.state.settings.activePreset = presetId;
    for (const hk of CONFIG.hotkeys) {
      this.state.settings.hotkeyAuto[hk.id] = ids.includes(hk.id);
    }
    this.addChat('local', `Preset "${presetId.toUpperCase()}" aplicado nas hotkeys.`, 'log-sys');
    this.saveGame();
    this.pushHud(true);
  }

  updateAutoHuntConfig(patch: Partial<GameState['settings']>) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.saveGame();
    this.pushHud(true);
  }

  cycleWeatherMode() {
    const order: WeatherMode[] = ['auto', 'magic_dust', 'rain', 'clear'];
    const cur = this.state.settings.weatherMode || 'auto';
    const nxt = order[(order.indexOf(cur) + 1) % order.length];
    this.state.settings.weatherMode = nxt;
    this.weatherParticles = [];
    this.saveGame();
    this.pushHud(true);
  }

  resetAnalyzer() {
    this.state.analyzer = { startTime: Date.now(), xp: 0, lootGp: 0, wasteGp: 0, damageDealt: 0, kills: 0 };
    this.saveGame();
    this.pushHud(true);
  }

  resetSave() {
    const gmSamCoinGrantClaimed = this.state.gmSamCoinGrantClaimed;
    localStorage.removeItem(this.getSaveKey());
    this.state = this.createDefaultState();
    this.state.gmSamCoinGrantClaimed = gmSamCoinGrantClaimed;
    WorldMap.loadZone(this.state.currentZone, this.state.currentFloor);
    this.groundLoot = [];
    this.effects = [];
    this.floatingTexts = [];
    this.projectiles = [];
    this.initMonsters();
    this.addChat('local', 'Progresso reiniciado para uma nova jornada.', 'log-sys');
    this.grantGmSamCoinsOnce();
    this.saveGame();
    this.pushHud(true);
  }

  saveGame() {
    this.state.lastSavedAt = Date.now();
    try {
      localStorage.setItem(this.getSaveKey(), JSON.stringify(this.state));
    } catch {
      // ignore quota errors
    }
  }

  private loadGame(): GameState {
    const def = this.createDefaultState();
    try {
      const raw = localStorage.getItem(this.getSaveKey());
      if (!raw) return def;
      this.hadSavedState = true;
      const parsed = JSON.parse(raw) as Partial<GameState>;
      const validZone = parsed.currentZone && CONFIG.zones[parsed.currentZone] ? parsed.currentZone : def.currentZone;
      const parsedEquip = parsed.equipment || {};
      const mergedEquip = { ...def.equipment, ...parsedEquip };
      if (mergedEquip.mochila === undefined) mergedEquip.mochila = def.equipment.mochila;
      if (mergedEquip.municao === undefined) mergedEquip.municao = def.equipment.municao;
      const loadedBackpack: Array<BackpackSlot | null> =
        Array.isArray(parsed.backpack) && parsed.backpack.length === 20
          ? [...parsed.backpack]
          : [...def.backpack];
      const loadedVoc: VocationId = parsed.player?.vocation && CONFIG.vocations[parsed.player.vocation]
        ? parsed.player.vocation
        : def.player.vocation;
      const loadedRarities = { ...(parsed.equipRarities || {}) };

      // Sanitiza equipamentos salvos caso alguma peça seja incompatível com a vocação
      for (const sl of EQUIP_SLOTS) {
        const eqId = mergedEquip[sl];
        if (!eqId) continue;
        const eqDef = CONFIG.items[eqId];
        if (!eqDef) {
          mergedEquip[sl] = null;
          continue;
        }
        if (eqDef.vocations !== undefined && !eqDef.vocations.includes(loadedVoc)) {
          if (sl === 'arma' && loadedVoc === 'druid' && eqId === 'apprentice_wand') {
            mergedEquip.arma = 'apprentice_rod';
          } else {
            const emptyIdx = loadedBackpack.findIndex((s) => s === null);
            if (emptyIdx !== -1) {
              const rar = loadedRarities[sl];
              loadedBackpack[emptyIdx] = rar ? { itemId: eqId, qty: 1, rarity: rar } : { itemId: eqId, qty: 1 };
            }
            mergedEquip[sl] = def.equipment[sl] && (CONFIG.items[def.equipment[sl]!]?.vocations === undefined || CONFIG.items[def.equipment[sl]!]?.vocations?.includes(loadedVoc))
              ? def.equipment[sl]
              : null;
            delete loadedRarities[sl];
          }
        }
      }

      return {
        ...def,
        ...parsed,
        currentZone: validZone,
        gmSamCoinGrantClaimed: parsed.gmSamCoinGrantClaimed === true,
        currentFloor: parsed.currentFloor === 1 ? 1 : 0,
        player: {
          ...def.player,
          ...(parsed.player || {}),
          sex: this.charInit?.sex ?? (parsed.player?.sex === 'female' ? 'female' : 'male'),
          mounted: Boolean(parsed.player?.mounted),
          slowUntil: typeof parsed.player?.slowUntil === 'number' ? parsed.player.slowUntil : 0,
          mountId:
            typeof parsed.player?.mountId === 'string' && MOUNTS.some((m) => m.id === parsed.player?.mountId)
              ? parsed.player.mountId
              : 'cavalo_colorido',
          outfitId:
            typeof parsed.player?.outfitId === 'string' && OUTFITS.some((o) => o.id === parsed.player?.outfitId)
              ? parsed.player.outfitId
              : 'citizen',
          outfitColors: parsed.player?.outfitColors || def.player.outfitColors,
          addon1: Boolean(parsed.player?.addon1),
          addon2: Boolean(parsed.player?.addon2),
          tokens: typeof parsed.player?.tokens === 'number' ? parsed.player.tokens : def.player.tokens,
          unlockedOutfits: Array.isArray(parsed.player?.unlockedOutfits)
            ? parsed.player.unlockedOutfits
            : def.player.unlockedOutfits,
          unlockedMounts: Array.isArray(parsed.player?.unlockedMounts)
            ? parsed.player.unlockedMounts
            : def.player.unlockedMounts,
          unlockedAddons: parsed.player?.unlockedAddons || def.player.unlockedAddons,
        },
        equipment: mergedEquip,
        equipUpgrades: { ...def.equipUpgrades, ...(parsed.equipUpgrades || {}) },
        equipRarities: loadedRarities,
        backpack: loadedBackpack,
        settings: {
          ...def.settings,
          ...(parsed.settings || {}),
          hotkeyAuto: { ...def.settings.hotkeyAuto, ...((parsed.settings && parsed.settings.hotkeyAuto) || {}) },
        },
        tasks: {
          ...def.tasks,
          ...(parsed.tasks || {}),
          progress: { ...def.tasks.progress, ...((parsed.tasks && parsed.tasks.progress) || {}) },
          completedCount: { ...def.tasks.completedCount, ...((parsed.tasks && parsed.tasks.completedCount) || {}) },
        },
        bestiaryKills: { ...(parsed.bestiaryKills || {}) },
        chestsOpened: typeof parsed.chestsOpened === 'number' ? parsed.chestsOpened : 0,
        marketOffers: Array.isArray(parsed.marketOffers) && parsed.marketOffers.length > 0 ? parsed.marketOffers : def.marketOffers,
        marketHistory: Array.isArray(parsed.marketHistory) ? parsed.marketHistory : [],
        wave: { ...def.wave, ...(parsed.wave || {}) },
        analyzer: { ...def.analyzer, ...(parsed.analyzer || {}) },
      };
    } catch {
      return def;
    }
  }

  private applyOfflineProgress() {
    if (!this.state.lastSavedAt) return;
    const elapsedSec = Math.floor((Date.now() - this.state.lastSavedAt) / 1000);
    if (elapsedSec < 60) return;

    const simSec = Math.min(elapsedSec, 8 * 3600);
    const minutes = Math.max(1, Math.floor(simSec / 60));
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;

    // Quando o aplicativo ficou totalmente fechado, move o herói para os Trainers AFK da Arena de Thais
    this.state.currentZone = 'town';
    this.state.currentFloor = 0;
    const map = WorldMap.loadZone('town', 0);
    p.x = 26;
    p.y = 24;
    p.renderX = 26;
    p.renderY = 24;
    p.dir = 'left';
    this.state.targetMonsterId = null;
    this.initMonsters();

    const isDist = voc.combatStyle === 'ranged_bow';
    const isMage = voc.combatStyle === 'magic_fire' || voc.combatStyle === 'magic_nature';
    const primaryBefore = isDist ? p.distanceSkill : p.swordSkill;
    const magicBefore = p.magicLevel;
    const shieldBefore = p.shieldSkill;

    const primaryPts = Math.max(12, Math.floor(minutes * (isMage ? 0.8 : 2.3)));
    const magicPts = Math.max(8, Math.floor(minutes * (isMage ? 3.8 : 1.2)));
    const shieldPts = Math.max(10, Math.floor(minutes * (voc.id === 'knight' ? 2.1 : 1.3)));

    this.trainSkill(isDist ? 'distance' : 'sword', primaryPts);
    this.trainSkill('magic', magicPts);
    this.trainSkill('shield', shieldPts);

    const primaryAfter = isDist ? p.distanceSkill : p.swordSkill;
    const magicAfter = p.magicLevel;
    const shieldAfter = p.shieldSkill;

    this.offlineReport = {
      mode: 'trainers',
      minutes,
      vocationName: voc.name,
      primarySkillLabel: isDist ? 'Distância' : 'Espada',
      primaryBefore,
      primaryAfter,
      magicBefore,
      magicAfter,
      shieldBefore,
      shieldAfter,
    };
    this.addChat('local', `Você treinou ${minutes} min nos Trainers AFK de Aethel enquanto esteve offline.`, 'log-sys');
    if (!WorldMap.isWalkable(p.x, p.y)) {
      p.x = map.entryPoint.x;
      p.y = map.entryPoint.y;
      p.renderX = p.x;
      p.renderY = p.y;
    }
  }

  private pushHud(_force: boolean) {
    const now = Date.now();
    const p = this.state.player;
    const voc = CONFIG.vocations[p.vocation] || CONFIG.vocations.knight;
    const maxHp = this.getMaxHp();
    const maxMp = this.getMaxMp();
    const reqXp = CONFIG.playerBase.xpCurve(p.level);
    const eq = this.getEquipBonuses();
    const target = this.getTargetMonster();
    const zoneDef = CONFIG.zones[this.state.currentZone];

    const elapsedSec = Math.max(1, (now - this.state.analyzer.startTime) / 1000);
    const xpHour = Math.round((this.state.analyzer.xp / elapsedSec) * 3600);
    const lootPerHour = Math.round((this.state.analyzer.lootGp / elapsedSec) * 3600);
    const wastePerHour = Math.round((this.state.analyzer.wasteGp / elapsedSec) * 3600);
    const balanceGp = this.state.analyzer.lootGp - this.state.analyzer.wasteGp;
    const balancePerHour = Math.round((balanceGp / elapsedSec) * 3600);
    const remXp = Math.max(0, reqXp - p.xp);
    const tnlSec = xpHour > 0 ? Math.min(99 * 3600, Math.round((remXp / xpHour) * 3600)) : null;
    const clock = this.getInGameClock(now);

    this.onHudUpdate({
      now,
      playerName: p.name || CONFIG.playerBase.name,
      vocation: voc.id,
      sex: p.sex,
      vocationName: voc.name,
      vocationTitle: voc.title,
      level: p.level,
      hp: Math.floor(p.hp),
      maxHp,
      mp: Math.floor(p.mp),
      maxMp,
      xp: p.xp,
      reqXp,
      soul: p.soul,
      cap: this.getCap(),
      swordSkill: p.swordSkill,
      distanceSkill: p.distanceSkill,
      magicLevel: p.magicLevel,
      shieldSkill: p.shieldSkill,
      gold: p.gold,
      atk: this.getTotalAttack(),
      def: this.getTotalDefense(now),
      spdPct:
        100 +
        eq.speed +
        (p.hasteUntil > now ? 35 : 0) +
        (p.slowUntil > now ? -31 : 0) +
        (p.mounted ? MOUNTS.find((m) => m.id === p.mountId)?.speedPct ?? 10 : 0),
      mounted: Boolean(p.mounted),
      mountId: p.mountId || 'cavalo_colorido',
      outfitId: p.outfitId || 'citizen',
      outfitColors: p.outfitColors || { head: 29, body: 9, legs: 10, feet: 32 },
      addon1: Boolean(p.addon1),
      addon2: Boolean(p.addon2),
      tokens: p.tokens ?? 25,
      unlockedOutfits: p.unlockedOutfits || ['citizen', 'knight_royal'],
      unlockedMounts: p.unlockedMounts || ['cavalo_colorido'],
      unlockedAddons: p.unlockedAddons || { addon1: false, addon2: false },
      battleList: this.monsters
        .filter((m) => m.alive)
        .map((m) => ({
          uid: m.uid,
          name: m.name,
          sprite: m.sprite,
          hp: m.hp,
          maxHp: m.maxHp,
          boss: m.boss,
          dist: Math.hypot(m.x - p.x, m.y - p.y),
        }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 12),
      currentZone: this.state.currentZone,
      currentFloor: this.state.currentFloor,
      zoneName: zoneDef.name,
      zoneLevelRange: this.state.currentZone === 'town' ? 'Área Segura' : `nível ${zoneDef.minLevel}–${zoneDef.maxLevel}`,
      zoneLabel: WorldMap.getZoneLabel(this.state.currentZone, this.state.currentFloor),
      hasStairs: !!WorldMap.active.stairsPoint,
      waveNumber: this.state.wave.number,
      waveKills: this.state.wave.kills,
      posX: p.x,
      posY: p.y,
      targetName: target ? target.name : null,
      targetHp: target ? target.hp : 0,
      targetMaxHp: target ? target.maxHp : 0,
      autoHunt: this.state.settings.autoHunt,
      autoRotate: this.state.settings.autoRotate,
      activePreset: this.state.settings.activePreset,
      riskMode: this.state.settings.riskMode,
      targetPriority: this.state.settings.targetPriority,
      retaliate: this.state.settings.retaliate,
      autoLoot: this.state.settings.autoLoot,
      keepDistance: this.state.settings.keepDistance,
      lureCount: this.state.settings.lureCount,
      healHpPct: this.state.settings.healHpPct,
      healMpPct: this.state.settings.healMpPct,
      hotkeyAuto: { ...this.state.settings.hotkeyAuto },
      cooldowns: { ...this.state.cooldowns },
      potionCounts: {
        health_potion: this.countItem('health_potion'),
        mana_potion: this.countItem('mana_potion'),
      },
      equipment: { ...this.state.equipment },
      equipUpgrades: { ...this.state.equipUpgrades },
      equipRarities: { ...this.state.equipRarities },
      backpack: this.state.backpack.map((s) => (s ? { ...s } : null)),
      tasks: {
        activeId: this.state.tasks.activeId,
        progress: { ...this.state.tasks.progress },
        completedCount: { ...this.state.tasks.completedCount },
      },
      bestiaryKills: { ...this.state.bestiaryKills },
      chestsOpened: this.state.chestsOpened || 0,
      bestiaryBonuses: this.getBestiaryBonuses(),
      marketOffers: this.state.marketOffers.map((o) => ({ ...o })),
      marketHistory: (this.state.marketHistory || []).map((h) => ({ ...h })),
      analyzer: {
        elapsedSec,
        xp: this.state.analyzer.xp,
        xpHour,
        tnlSec,
        lootGp: this.state.analyzer.lootGp,
        lootPerHour,
        wasteGp: this.state.analyzer.wasteGp,
        wastePerHour,
        balanceGp,
        balancePerHour,
        damageDealt: this.state.analyzer.damageDealt,
        kills: this.state.analyzer.kills,
      },
      inGameClock: {
        timeStr: clock.timeStr,
        period: clock.period,
        weather: clock.weather,
        weatherMode: clock.weatherMode,
      },
      minimapZoom: this.minimapZoom,
      chatMessages: [...this.chatMessages],
      offlineReport: this.offlineReport,
      lastNpcClicked: this.lastNpcClicked,
    });
  }
}
