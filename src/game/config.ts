import { TIBIA_COLOR_SWATCHES } from './data/outfitPalette.ts';
import { ADDITIONAL_MONSTERS } from './data/mobs';
import { PLAYER_SPELLS } from './data/spells';
import { HUNT_ZONES } from './data/hunts';
import { ADDON_DEFS } from './data/addons';
import { EXTERNAL_SHOP_IDS, mergeExternalItems } from './data/externalItems';
import { OUTFITS } from './data/outfits.ts';

export { TIBIA_COLOR_SWATCHES };
export { ADDON_DEFS };
export { OUTFITS };

export type Direction = 'down' | 'up' | 'left' | 'right';
export type ZoneId = 'town' | 'meadow' | 'desert' | 'oasis' | 'ruins' | 'gs_cave' | 'catacomb' | 'dl_cave' | 'demon_cave' | 'gruta_norte';
export type MonsterKey =
  | 'tick' | 'rat' | 'scorpion' | 'mantis' | 'spider' | 'giant_spider' | 'skeleton'
  | 'dragon' | 'dragon_lord' | 'demon' | 'dummy'
  | 'ancient_scarab' | 'banshee' | 'beholder' | 'cyclops' | 'demon_skeleton'
  | 'dwarf_guard' | 'ghoul' | 'goblin' | 'hydra' | 'kongra' | 'minotaur'
  | 'orc' | 'orc_shaman' | 'rotwom' | 'slime' | 'snake' | 'vampire' | 'wasp';
export type VocationId = 'knight' | 'paladin' | 'sorcerer' | 'druid';
export type MagicEffectId = 'energy' | 'fire' | 'nature' | 'death' | 'holy' | 'healing' | 'ice';
export type MissileSpriteId = 'energy' | 'fire' | 'nature' | 'death' | 'holy';
export type EquipSlot =
  | 'elmo'
  | 'armadura'
  | 'pernas'
  | 'botas'
  | 'arma'
  | 'escudo'
  | 'anel'
  | 'amuleto'
  | 'mochila'
  | 'municao';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic';
export type RiskMode = 'conservative' | 'balanced' | 'aggressive';
export type TargetPriority = 'nearest' | 'lowest_hp' | 'highest_xp';
export type HotkeyPresetId = 'hunt' | 'boss' | 'sustain';

export interface VocationDef {
  id: VocationId;
  name: string;
  title: string;
  combatStyle: 'melee' | 'ranged_bow' | 'magic_fire' | 'magic_nature';
  primarySkillLabel: string;
  attackRange: number;
  baseHp: number;
  hpPerLevel: number;
  baseMp: number;
  mpPerLevel: number;
  baseCap: number;
  capPerLevel: number;
  hpBonusPct: number;
  mpBonusPct: number;
  atkMult: number;
  spellMult: number;
  defMult: number;
  shieldBlockMult: number;
  critChance: number;
  regenMult: number;
  accentColor: string;
  desc: string;
}

export interface BestiaryDef {
  monsterType: MonsterKey;
  goal: number;
  bonusType: 'xp' | 'dmg' | 'drop';
  bonusPct: number;
  bonusLabel: string;
  lore: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  target: number;
  metric: 'kills' | 'bosses' | 'level' | 'bestiary' | 'forge';
  rewardText: string;
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  region: string;
  minLevel: number;
  maxLevel: number;
  description: string;
  primaryMonster: MonsterKey;
  secondaryMonster?: MonsterKey;
  bossName: string;
  ambientDarkness: number;
  floorTheme: 'town' | 'grass' | 'sand' | 'ruins' | 'catacomb' | 'ice';
}

export interface MonsterTemplate {
  id: MonsterKey;
  name: string;
  sprite: MonsterKey;
  maxHp: number;
  minDmg: number;
  maxDmg: number;
  attackMs: number;
  moveMs: number;
  xp: number;
  respawnMs: number;
  goldMin: number;
  goldMax: number;
  effectId?: MagicEffectId;
  missileId?: MissileSpriteId;
  abilities?: MonsterAbilityDef[];
  isDummy?: boolean;
  lootTable: Array<{ itemId: string; chance: number }>;
}

export interface MonsterAbilityDef {
  id: string;
  name: string;
  range: number;
  cooldownMs: number;
  damageMultiplier: number;
  areaRadius?: number;
  manaDrain?: number;
  slowMs?: number;
}

export interface ItemDef {
  id: string;
  name: string;
  category:
    | 'currency'
    | 'potion'
    | 'rune'
    | 'loot'
    | 'material'
    | 'sword'
    | 'axe'
    | 'club'
    | 'bow'
    | 'wand'
    | 'rod'
    | 'armor'
    | 'shield'
    | 'spellbook'
    | 'helmet'
    | 'legs'
    | 'boots'
    | 'accessory'
    | 'backpack'
    | 'ammo';
  type: 'currency' | 'potion' | 'loot' | 'material' | 'equip';
  subType?: 'hp' | 'mp';
  slot?: EquipSlot;
  reqLevel?: number;
  vocations?: VocationId[];
  vocationLabel?: string;
  hands?: 1 | 2;
  healHp?: number;
  healMp?: number;
  atk?: number;
  def?: number;
  speed?: number;
  stackable?: boolean;
  icon: string;
  buyPrice: number;
  sellPrice: number;
  rarity: Rarity;
  desc?: string;
}

export interface HotkeyDef {
  key: string;
  id: string;
  name: string;
  type: 'heal' | 'aoe' | 'ranged' | 'ranged_aoe' | 'buff_haste' | 'buff_shield' | 'potion';
  mana?: number;
  power?: number;
  mult?: number;
  durationMs?: number;
  cooldownMs: number;
  range?: number;
  itemId?: string;
  effectId?: MagicEffectId;
  missileId?: MissileSpriteId;
  icon: string;
  defaultAuto: boolean;
  desc: string;
}

export interface TaskDef {
  id: string;
  monsterType: MonsterKey;
  title: string;
  required: number;
  rewardXp: number;
  rewardGold: number;
  rewardStones: number;
}

export interface MarketOffer {
  id: string;
  kind?: 'sell' | 'buy';
  seller: string;
  itemId: string;
  qty: number;
  unitPrice: number;
  isOwn?: boolean;
  anonymous?: boolean;
  expiresLabel: string;
}

export interface MarketHistoryEntry {
  id: string;
  kind: 'sell' | 'buy';
  itemId: string;
  qty: number;
  unitPrice: number;
  endedAt: string;
  status: 'sold' | 'bought' | 'cancelled' | 'expired';
}

export interface OutfitColors {
  head: number;
  body: number;
  legs: number;
  feet: number;
}

export interface OutfitDef {
  id: string;
  name: string;
  tokenPrice: number;
  exclusive?: boolean;
  accentHex: string;
  desc: string;
  spriteSources?: Partial<
    Record<'male' | 'female', { folder: string; firstAppearanceId: number; filenamePrefix: 'Appearances_' | 'Appearances_png_' }>
  >;
}

export interface MountDef {
  id: string;
  name: string;
  tokenPrice: number;
  speedPct: number;
  exclusive?: boolean;
  tintHex: string;
  desc: string;
  spriteKey?: string;
}

export const MOUNTS: MountDef[] = [
  {
    id: 'cavalo_colorido',
    name: 'Cavalo de Guerra',
    tokenPrice: 0,
    speedPct: 10,
    tintHex: '#d4a373',
    desc: 'Montaria clássica (+10% de velocidade de movimento).',
  },
  {
    id: 'war_horse',
    name: 'Corcel Encouraçado',
    tokenPrice: 15,
    speedPct: 14,
    exclusive: true,
    tintHex: '#94a3b8',
    desc: 'Corcel blindado exclusivo (+14% de velocidade).',
  },
  {
    id: 'pantera_sombria',
    name: 'Corcel Sombrio',
    tokenPrice: 25,
    speedPct: 18,
    exclusive: true,
    tintHex: '#818cf8',
    desc: 'Montaria noturna veloz (+18% de velocidade).',
  },
  {
    id: 'corcel_esmeralda',
    name: 'Corcel Silvestre',
    tokenPrice: 32,
    speedPct: 20,
    exclusive: true,
    tintHex: '#34d399',
    desc: 'Montaria encantada das florestas (+20% de velocidade).',
  },
  {
    id: 'dragao_real',
    name: 'Corcel Rubro Imperial',
    tokenPrice: 50,
    speedPct: 25,
    exclusive: true,
    tintHex: '#f87171',
    desc: 'Montaria mítica suprema (+25% de velocidade).',
  },
  {
    id: 'green_draptor',
    name: 'Green Draptor',
    tokenPrice: 18,
    speedPct: 15,
    exclusive: true,
    tintHex: '#4ade80',
    desc: 'Draptor veloz das selvas (+15% de velocidade).',
    spriteKey: 'mount_green_draptor',
  },
  {
    id: 'white_kongra',
    name: 'White Kongra',
    tokenPrice: 22,
    speedPct: 17,
    exclusive: true,
    tintHex: '#e2e8f0',
    desc: 'Kongra branco robusto (+17% de velocidade).',
    spriteKey: 'mount_white_kongra',
  },
  {
    id: 'white_pegasus',
    name: 'White Pegasus',
    tokenPrice: 30,
    speedPct: 20,
    exclusive: true,
    tintHex: '#f8fafc',
    desc: 'Pégaso branco encantado (+20% de velocidade).',
    spriteKey: 'mount_white_pegasus',
  },
];

/**
 * CONFIGURAÇÃO CENTRALIZADA DO JOGO
 * Edite zonas, monstros, itens, tarefas, ofertas de mercado e overrides .png aqui.
 */
export const CONFIG = {
  saveKey: 'quimera_idle_online_v2',
  tileSize: 32,
  mapWidth: 26,
  mapHeight: 20,

  sprites: {
    overrides: {
      // Substitua qualquer sprite procedural por um .png 32x32 aqui:
      // player_down_0: '/assets/player_down_0.png',
      // Addons usam uma imagem transparente por direção e frame, por exemplo:
      // addon1_down_0: '/sprites/outfits/addons/addon1_down_0.png',
    } as Record<string, string>,
  },

  playerBase: {
    name: 'Aethel Knight',
    vocation: 'Cavaleiro Arcano',
    startX: 12,
    startY: 11,
    baseHp: 180,
    hpPerLevel: 28,
    baseMp: 80,
    mpPerLevel: 14,
    baseMoveMs: 195,
    baseAttackMs: 900,
    regenHpPerSec: 2.4,
    regenMpPerSec: 2.2,
    townHealMult: 4.5,
    xpCurve: (lvl: number) => Math.floor(110 * Math.pow(lvl, 1.52)),
  },

  waves: {
    killsPerWave: 10,
    bonusXpPerWave: 60,
    bonusGoldPerWave: 45,
  },

  vocations: {
    knight: {
      id: 'knight',
      name: 'Knight',
      title: 'Cavaleiro Real',
      combatStyle: 'melee',
      primarySkillLabel: 'Espada',
      attackRange: 1,
      baseHp: 225,
      hpPerLevel: 15,
      baseMp: 50,
      mpPerLevel: 5,
      baseCap: 420,
      capPerLevel: 25,
      hpBonusPct: 0,
      mpBonusPct: 0,
      atkMult: 1.08,
      spellMult: 0.9,
      defMult: 1.25,
      shieldBlockMult: 1.35,
      critChance: 0.14,
      regenMult: 1.0,
      accentColor: '#f87171',
      desc: '+15 HP, +5 MP, +25 Cap/nível. Alcance corpo a corpo (1 tile), bloqueio superior de escudo e golpes giratórios.',
    },
    paladin: {
      id: 'paladin',
      name: 'Paladin',
      title: 'Paladino da Luz',
      combatStyle: 'ranged_bow',
      primarySkillLabel: 'Distância',
      attackRange: 4,
      baseHp: 185,
      hpPerLevel: 10,
      baseMp: 85,
      mpPerLevel: 15,
      baseCap: 390,
      capPerLevel: 20,
      hpBonusPct: 0,
      mpBonusPct: 0,
      atkMult: 1.05,
      spellMult: 1.06,
      defMult: 1.0,
      shieldBlockMult: 1.0,
      critChance: 0.28,
      regenMult: 1.12,
      accentColor: '#fbbf24',
      desc: '+10 HP, +15 MP, +20 Cap/nível. Ataca a 4 tiles com flechas/lanças, bônus ampliado de Munição e alto crítico.',
    },
    sorcerer: {
      id: 'sorcerer',
      name: 'Sorcerer',
      title: 'Arquimago Ígneo',
      combatStyle: 'magic_fire',
      primarySkillLabel: 'Arcano',
      attackRange: 4,
      baseHp: 145,
      hpPerLevel: 5,
      baseMp: 120,
      mpPerLevel: 30,
      baseCap: 340,
      capPerLevel: 10,
      hpBonusPct: 0,
      mpBonusPct: 0,
      atkMult: 0.86,
      spellMult: 1.36,
      defMult: 0.78,
      shieldBlockMult: 0.85,
      critChance: 0.16,
      regenMult: 1.15,
      accentColor: '#c084fc',
      desc: '+5 HP, +30 MP, +10 Cap/nível. Maior dano mágico em área (4 tiles) com fogo/energia e Escudo de Mana (Utamo Vita).',
    },
    druid: {
      id: 'druid',
      name: 'Druid',
      title: 'Guardião Silvestre',
      combatStyle: 'magic_nature',
      primarySkillLabel: 'Natureza',
      attackRange: 4,
      baseHp: 150,
      hpPerLevel: 5,
      baseMp: 120,
      mpPerLevel: 30,
      baseCap: 340,
      capPerLevel: 10,
      hpBonusPct: 0,
      mpBonusPct: 0,
      atkMult: 0.88,
      spellMult: 1.22,
      defMult: 0.84,
      shieldBlockMult: 0.9,
      critChance: 0.14,
      regenMult: 1.55,
      accentColor: '#34d399',
      desc: '+5 HP, +30 MP, +10 Cap/nível. Projéteis de gelo/natureza causam veneno e lentidão; melhor cura e regeneração.',
    },
  } as Record<VocationId, VocationDef>,

  bestiary: [
    { monsterType: 'tick', goal: 25, bonusType: 'xp', bonusPct: 5, bonusLabel: '+5% XP', lore: 'Parasita azul veloz das campinas iniciais.' },
    { monsterType: 'rat', goal: 30, bonusType: 'drop', bonusPct: 5, bonusLabel: '+5% Drop', lore: 'Roedor oportunista que guarda moedas brilhantes.' },
    { monsterType: 'scorpion', goal: 40, bonusType: 'dmg', bonusPct: 5, bonusLabel: '+5% Dano', lore: 'Predador couraçado das dunas escaldantes.' },
    { monsterType: 'mantis', goal: 50, bonusType: 'xp', bonusPct: 5, bonusLabel: '+5% XP', lore: 'Caçadora ágil de lâminas âmbar no Oásis Seco.' },
    { monsterType: 'dragon', goal: 35, bonusType: 'dmg', bonusPct: 5, bonusLabel: '+5% Dano', lore: 'Réptil alado cujo sopro incandescente ilumina os cânions.' },
    { monsterType: 'spider', goal: 60, bonusType: 'drop', bonusPct: 5, bonusLabel: '+5% Drop', lore: 'Aranha colossal que tece seda arcana nas ruínas.' },
    { monsterType: 'giant_spider', goal: 50, bonusType: 'drop', bonusPct: 6, bonusLabel: '+6% Drop', lore: 'Predadora veloz de presas venenosas das cavernas profundas.' },
    { monsterType: 'skeleton', goal: 75, bonusType: 'xp', bonusPct: 5, bonusLabel: '+5% XP', lore: 'Sentinela imortal das criptas profundas de Aethel.' },
    { monsterType: 'dragon_lord', goal: 45, bonusType: 'dmg', bonusPct: 6, bonusLabel: '+6% Dano', lore: 'Senhor dos dragões escarlates que incinera intrusos com fogo vivo.' },
    { monsterType: 'demon', goal: 40, bonusType: 'xp', bonusPct: 8, bonusLabel: '+8% XP', lore: 'Entidade abissal suprema das profundezas infernais.' },
    ...Object.values(ADDITIONAL_MONSTERS)
      .filter((monster): monster is MonsterTemplate => Boolean(monster))
      .map((monster) => ({
        monsterType: monster.id,
        goal: 50,
        bonusType: 'xp' as const,
        bonusPct: 5,
        bonusLabel: '+5% XP',
        lore: `Criatura recém-catalogada: ${monster.name}.`,
      })),
  ] as BestiaryDef[],

  achievements: [
    { id: 'ach_first_blood', title: 'Batismo de Aço', desc: 'Abater 25 criaturas em combate.', target: 25, metric: 'kills', rewardText: 'Honra de Recruta' },
    { id: 'ach_slayer', title: 'Caçador Veterano', desc: 'Alcançar 250 abates totais.', target: 250, metric: 'kills', rewardText: 'Título de Caçador' },
    { id: 'ach_boss', title: 'Saqueador de Baús', desc: 'Abrir 3 Baús de Chefe dourados.', target: 3, metric: 'bosses', rewardText: 'Instinto Tesoureiro' },
    { id: 'ach_level20', title: 'Lenda Ascendente', desc: 'Atingir o Nível 20.', target: 20, metric: 'level', rewardText: 'Selo Real' },
    { id: 'ach_bestiary3', title: 'Erudito de Aethel', desc: 'Completar 3 entradas do Bestiário.', target: 3, metric: 'bestiary', rewardText: 'Bônus Acumulados' },
    { id: 'ach_forge3', title: 'Mestre da Bigorna', desc: 'Refinar qualquer item até +3 na Forja.', target: 3, metric: 'forge', rewardText: 'Brilho Lendário' },
  ] as AchievementDef[],

  zones: HUNT_ZONES,

  monsters: {
    dummy: {
      id: 'dummy', name: 'Boneco de Treino', sprite: 'dummy',
      maxHp: 9999, minDmg: 0, maxDmg: 0, attackMs: 2500, moveMs: 99999,
      xp: 4, respawnMs: 1000, goldMin: 0, goldMax: 0, isDummy: true,
      lootTable: [],
    },
    tick: {
      id: 'tick', name: 'Carrapato Azul', sprite: 'tick',
      maxHp: 42, minDmg: 2, maxDmg: 5, attackMs: 1350, moveMs: 420,
      xp: 18, respawnMs: 3200, goldMin: 6, goldMax: 14,
      lootTable: [
        { itemId: 'health_potion', chance: 0.16 },
        { itemId: 'leather_legs', chance: 0.08 },
        { itemId: 'silver_amulet', chance: 0.04 },
        { itemId: 'hunter_bow', chance: 0.04 },
        { itemId: 'apprentice_wand', chance: 0.04 },
        { itemId: 'apprentice_rod', chance: 0.04 },
        { itemId: 'hand_axe', chance: 0.04 },
        { itemId: 'mace', chance: 0.04 },
        { itemId: 'arrow', chance: 0.06 },
      ],
    },
    rat: {
      id: 'rat', name: 'Rato de Campo', sprite: 'rat',
      maxHp: 56, minDmg: 3, maxDmg: 7, attackMs: 1300, moveMs: 380,
      xp: 24, respawnMs: 3500, goldMin: 9, goldMax: 18,
      lootTable: [
        { itemId: 'health_potion', chance: 0.18 },
        { itemId: 'brass_helmet', chance: 0.07 },
        { itemId: 'novice_spellbook', chance: 0.045 },
        { itemId: 'spear', chance: 0.05 },
      ],
    },
    scorpion: {
      id: 'scorpion', name: 'Escorpião Dourado', sprite: 'scorpion',
      maxHp: 95, minDmg: 6, maxDmg: 12, attackMs: 1250, moveMs: 390,
      xp: 46, respawnMs: 4000, goldMin: 16, goldMax: 32,
      lootTable: [
        { itemId: 'scorpion_tail', chance: 0.45 },
        { itemId: 'health_potion', chance: 0.18 },
        { itemId: 'mana_potion', chance: 0.12 },
        { itemId: 'brass_helmet', chance: 0.08 },
        { itemId: 'studded_legs', chance: 0.07 },
        { itemId: 'composite_bow', chance: 0.05 },
        { itemId: 'wand_inferno', chance: 0.05 },
        { itemId: 'snakebite_rod', chance: 0.05 },
        { itemId: 'battle_axe', chance: 0.05 },
        { itemId: 'morning_star', chance: 0.05 },
      ],
    },
    mantis: {
      id: 'mantis', name: 'Mantis da Areia', sprite: 'mantis',
      maxHp: 175, minDmg: 11, maxDmg: 20, attackMs: 1120, moveMs: 330,
      xp: 88, respawnMs: 4400, goldMin: 28, goldMax: 56,
      lootTable: [
        { itemId: 'mantis_claw', chance: 0.42 },
        { itemId: 'health_potion', chance: 0.22 },
        { itemId: 'mana_potion', chance: 0.2 },
        { itemId: 'forge_stone', chance: 0.09 },
        { itemId: 'spike_sword', chance: 0.06 },
        { itemId: 'knight_axe', chance: 0.05 },
        { itemId: 'dragon_hammer', chance: 0.05 },
        { itemId: 'plate_armor', chance: 0.05 },
        { itemId: 'ranger_cloak', chance: 0.05 },
        { itemId: 'spirit_cloak', chance: 0.05 },
        { itemId: 'royal_spears', chance: 0.06 },
        { itemId: 'enlightened_spellbook', chance: 0.045 },
        { itemId: 'moonlight_rod', chance: 0.05 },
      ],
    },
    spider: {
      id: 'spider', name: 'Aranha Viúva', sprite: 'spider',
      maxHp: 265, minDmg: 16, maxDmg: 28, attackMs: 1150, moveMs: 340,
      xp: 142, respawnMs: 4800, goldMin: 42, goldMax: 84,
      lootTable: [
        { itemId: 'spider_silk', chance: 0.4 },
        { itemId: 'health_potion', chance: 0.24 },
        { itemId: 'mana_potion', chance: 0.22 },
        { itemId: 'forge_stone', chance: 0.14 },
        { itemId: 'steel_shield', chance: 0.06 },
        { itemId: 'albino_plate', chance: 0.04 },
        { itemId: 'paladin_armor', chance: 0.04 },
        { itemId: 'focus_cape', chance: 0.04 },
        { itemId: 'arbalest_crossbow', chance: 0.04 },
        { itemId: 'glacial_rod', chance: 0.04 },
        { itemId: 'warding_spellbook', chance: 0.04 },
        { itemId: 'life_ring', chance: 0.05 },
      ],
    },
    skeleton: {
      id: 'skeleton', name: 'Esqueleto Guardião', sprite: 'skeleton',
      maxHp: 390, minDmg: 24, maxDmg: 42, attackMs: 1100, moveMs: 360,
      xp: 230, respawnMs: 5400, goldMin: 68, goldMax: 135,
      lootTable: [
        { itemId: 'ancient_skull', chance: 0.38 },
        { itemId: 'mana_potion', chance: 0.28 },
        { itemId: 'health_potion', chance: 0.26 },
        { itemId: 'forge_stone', chance: 0.2 },
        { itemId: 'knight_armor', chance: 0.045 },
        { itemId: 'master_archer_armor', chance: 0.045 },
        { itemId: 'royal_robe', chance: 0.045 },
        { itemId: 'knight_legs', chance: 0.05 },
        { itemId: 'royal_helmet', chance: 0.045 },
        { itemId: 'fire_sword', chance: 0.035 },
        { itemId: 'warsinger_bow', chance: 0.035 },
        { itemId: 'arcane_scepter', chance: 0.035 },
        { itemId: 'demon_shield', chance: 0.03 },
        { itemId: 'umbral_spellbook', chance: 0.03 },
        { itemId: 'crystalline_arrows', chance: 0.045 },
        { itemId: 'boots_of_haste', chance: 0.035 },
        { itemId: 'sword_ring', chance: 0.045 },
        { itemId: 'platinum_amulet', chance: 0.04 },
      ],
    },
    dragon: {
      id: 'dragon', name: 'Dragão Jovem', sprite: 'dragon',
      maxHp: 215, minDmg: 13, maxDmg: 24, attackMs: 1180, moveMs: 320,
      xp: 125, respawnMs: 4800, goldMin: 40, goldMax: 78,
      lootTable: [
        { itemId: 'mantis_claw', chance: 0.25 },
        { itemId: 'health_potion', chance: 0.25 },
        { itemId: 'mana_potion', chance: 0.22 },
        { itemId: 'forge_stone', chance: 0.14 },
        { itemId: 'wyvern_sword', chance: 0.04 },
        { itemId: 'tower_shield', chance: 0.04 },
        { itemId: 'fire_sword', chance: 0.02 },
      ],
    },
    giant_spider: {
      id: 'giant_spider', name: 'Giant Spider', sprite: 'giant_spider',
      maxHp: 380, minDmg: 22, maxDmg: 38, attackMs: 1120, moveMs: 315,
      xp: 240, respawnMs: 4600, goldMin: 55, goldMax: 110,
      lootTable: [
        { itemId: 'spider_silk', chance: 0.45 },
        { itemId: 'health_potion', chance: 0.26 },
        { itemId: 'mana_potion', chance: 0.22 },
        { itemId: 'forge_stone', chance: 0.18 },
        { itemId: 'knight_legs', chance: 0.05 },
        { itemId: 'paladin_armor', chance: 0.045 },
        { itemId: 'focus_cape', chance: 0.045 },
        { itemId: 'platinum_amulet', chance: 0.04 },
        { itemId: 'burst_arrows', chance: 0.05 },
      ],
    },
    dragon_lord: {
      id: 'dragon_lord', name: 'Dragon Lord', sprite: 'dragon_lord',
      maxHp: 680, minDmg: 34, maxDmg: 58, attackMs: 1150, moveMs: 325,
      xp: 480, respawnMs: 5200, goldMin: 110, goldMax: 210,
      lootTable: [
        { itemId: 'health_potion', chance: 0.28 },
        { itemId: 'mana_potion', chance: 0.28 },
        { itemId: 'forge_stone', chance: 0.24 },
        { itemId: 'royal_helmet', chance: 0.05 },
        { itemId: 'tower_shield', chance: 0.05 },
        { itemId: 'fire_sword', chance: 0.04 },
        { itemId: 'warsinger_bow', chance: 0.04 },
        { itemId: 'arcane_scepter', chance: 0.04 },
        { itemId: 'boots_of_haste', chance: 0.04 },
      ],
    },
    demon: {
      id: 'demon', name: 'Demon', sprite: 'demon',
      maxHp: 1150, minDmg: 48, maxDmg: 82, attackMs: 1100, moveMs: 340,
      xp: 890, respawnMs: 6000, goldMin: 180, goldMax: 340,
      lootTable: [
        { itemId: 'ancient_skull', chance: 0.35 },
        { itemId: 'health_potion', chance: 0.32 },
        { itemId: 'mana_potion', chance: 0.32 },
        { itemId: 'forge_stone', chance: 0.3 },
        { itemId: 'demon_shield', chance: 0.045 },
        { itemId: 'umbral_spellbook', chance: 0.045 },
        { itemId: 'knight_armor', chance: 0.04 },
        { itemId: 'master_archer_armor', chance: 0.04 },
        { itemId: 'royal_robe', chance: 0.04 },
        { itemId: 'crystalline_arrows', chance: 0.05 },
      ],
    },
    ...ADDITIONAL_MONSTERS,
  } as Record<MonsterKey, MonsterTemplate>,

  items: mergeExternalItems({
    gold_coin: {
      id: 'gold_coin', name: 'Moedas de Ouro', category: 'currency', type: 'currency', stackable: true,
      icon: 'item_gold', buyPrice: 1, sellPrice: 1, rarity: 'common', desc: 'Moeda padrão de Aethel.',
    },
    antica_coin: {
      id: 'antica_coin', name: 'Antica Coin', category: 'currency', type: 'currency', stackable: true,
      icon: 'item_gold', buyPrice: 2500, sellPrice: 2200, rarity: 'epic',
      desc: 'Moeda exclusiva negociada entre jogadores e usada para Outfits, Addons e Montarias.',
    },
    health_potion: {
      id: 'health_potion', name: 'Poção de Vida', category: 'potion', type: 'potion', subType: 'hp',
      healHp: 115, stackable: true, icon: 'potion_red', buyPrice: 45, sellPrice: 20,
      rarity: 'common', desc: 'Restaura ~115 pontos de HP.',
    },
    mana_potion: {
      id: 'mana_potion', name: 'Poção de Mana', category: 'potion', type: 'potion', subType: 'mp',
      healMp: 80, stackable: true, icon: 'potion_blue', buyPrice: 50, sellPrice: 22,
      rarity: 'common', desc: 'Restaura ~80 pontos de Mana.',
    },
    forge_stone: {
      id: 'forge_stone', name: 'Pedra de Forja', category: 'material', type: 'material', stackable: true,
      icon: 'item_stone', buyPrice: 320, sellPrice: 140, rarity: 'rare',
      desc: 'Refina equipamentos (+1 até +5) na Forja de Baltazar.',
    },
    scorpion_tail: {
      id: 'scorpion_tail', name: 'Ferrão Dourado', category: 'loot', type: 'loot', stackable: true,
      icon: 'item_tail', buyPrice: 42, sellPrice: 20, rarity: 'common', desc: 'Troféu de caça valorizado.',
    },
    mantis_claw: {
      id: 'mantis_claw', name: 'Garra de Mantis', category: 'loot', type: 'loot', stackable: true,
      icon: 'item_claw', buyPrice: 80, sellPrice: 38, rarity: 'uncommon', desc: 'Lâmina natural muito afiada.',
    },
    spider_silk: {
      id: 'spider_silk', name: 'Seda de Viúva', category: 'loot', type: 'loot', stackable: true,
      icon: 'item_silk', buyPrice: 120, sellPrice: 56, rarity: 'uncommon', desc: 'Fio raro de alta resistência.',
    },
    ancient_skull: {
      id: 'ancient_skull', name: 'Crânio Rúnico', category: 'loot', type: 'loot', stackable: true,
      icon: 'item_skull', buyPrice: 210, sellPrice: 95, rarity: 'rare', desc: 'Relíquia ancestral das catacumbas.',
    },
    leather_helmet: {
      id: 'leather_helmet', name: 'Elmo de Couro', category: 'helmet', type: 'equip', slot: 'elmo', reqLevel: 1,
      def: 2, atk: 0, speed: 0, icon: 'eq_helmet_leather', buyPrice: 60, sellPrice: 25, rarity: 'common',
    },
    brass_helmet: {
      id: 'brass_helmet', name: 'Elmo de Bronze', category: 'helmet', type: 'equip', slot: 'elmo', reqLevel: 10,
      def: 5, atk: 0, speed: 0, icon: 'eq_helmet_iron', buyPrice: 180, sellPrice: 80, rarity: 'uncommon',
    },
    royal_helmet: {
      id: 'royal_helmet', name: 'Elmo Real', category: 'helmet', type: 'equip', slot: 'elmo', reqLevel: 20,
      def: 10, atk: 2, speed: 0, icon: 'eq_helmet_gold', buyPrice: 820, sellPrice: 370, rarity: 'rare',
    },
    // ARMADURAS & MANTOS (4 TIERS POR VOCAÇÃO)
    leather_armor: {
      id: 'leather_armor', name: 'Armadura de Couro', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 1,
      def: 4, atk: 0, speed: 0, icon: 'eq_armor_leather', buyPrice: 90, sellPrice: 38, rarity: 'common',
    },
    plate_armor: {
      id: 'plate_armor', name: 'Armadura de Placas', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 10, vocations: ['knight'],
      def: 10, atk: 0, speed: 0, icon: 'eq_armor_iron', buyPrice: 340, sellPrice: 155, rarity: 'uncommon',
    },
    albino_plate: {
      id: 'albino_plate', name: 'Albino Plate', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 20, vocations: ['knight'],
      def: 15, atk: 2, speed: 4, icon: 'eq_armor_albino', buyPrice: 920, sellPrice: 430, rarity: 'rare',
    },
    knight_armor: {
      id: 'knight_armor', name: 'Armadura Real', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 35, vocations: ['knight'],
      def: 22, atk: 4, speed: 5, icon: 'eq_armor_gold', buyPrice: 1550, sellPrice: 700, rarity: 'epic',
    },
    ranger_cloak: {
      id: 'ranger_cloak', name: 'Manto do Patrulheiro', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 10, vocations: ['paladin'],
      def: 8, atk: 2, speed: 5, icon: 'eq_armor_ranger', buyPrice: 350, sellPrice: 160, rarity: 'uncommon',
    },
    paladin_armor: {
      id: 'paladin_armor', name: 'Couraça do Paladino', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 20, vocations: ['paladin'],
      def: 13, atk: 4, speed: 6, icon: 'eq_armor_paladin', buyPrice: 940, sellPrice: 435, rarity: 'rare',
    },
    master_archer_armor: {
      id: 'master_archer_armor', name: 'Armadura Sagrada de Luz', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 35, vocations: ['paladin'],
      def: 18, atk: 7, speed: 9, icon: 'eq_armor_archer', buyPrice: 1560, sellPrice: 710, rarity: 'epic',
    },
    mage_tunic: {
      id: 'mage_tunic', name: 'Túnica do Noviço', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 1, vocations: ['sorcerer', 'druid'],
      def: 3, atk: 2, speed: 2, icon: 'eq_robe_novice', buyPrice: 95, sellPrice: 40, rarity: 'common',
    },
    spirit_cloak: {
      id: 'spirit_cloak', name: 'Manto Espiritual', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 10, vocations: ['sorcerer', 'druid'],
      def: 7, atk: 4, speed: 4, icon: 'eq_robe_spirit', buyPrice: 360, sellPrice: 165, rarity: 'uncommon',
    },
    focus_cape: {
      id: 'focus_cape', name: 'Manto Arcano Carmesim', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 20, vocations: ['sorcerer', 'druid'],
      def: 11, atk: 7, speed: 6, icon: 'eq_robe_focus', buyPrice: 930, sellPrice: 430, rarity: 'rare',
    },
    royal_robe: {
      id: 'royal_robe', name: 'Veste do Arquimago', category: 'armor', type: 'equip', slot: 'armadura', reqLevel: 35, vocations: ['sorcerer', 'druid'],
      def: 15, atk: 11, speed: 8, icon: 'eq_robe_royal', buyPrice: 1580, sellPrice: 720, rarity: 'epic',
    },

    leather_legs: {
      id: 'leather_legs', name: 'Calça de Couro', category: 'legs', type: 'equip', slot: 'pernas', reqLevel: 1,
      def: 2, atk: 0, speed: 0, icon: 'eq_legs_leather', buyPrice: 70, sellPrice: 30, rarity: 'common',
    },
    studded_legs: {
      id: 'studded_legs', name: 'Calça Cravejada', category: 'legs', type: 'equip', slot: 'pernas', reqLevel: 10,
      def: 5, atk: 0, speed: 0, icon: 'eq_legs_iron', buyPrice: 240, sellPrice: 105, rarity: 'uncommon',
    },
    knight_legs: {
      id: 'knight_legs', name: 'Calça de Cavaleiro', category: 'legs', type: 'equip', slot: 'pernas', reqLevel: 20,
      def: 10, atk: 1, speed: 0, icon: 'eq_legs_gold', buyPrice: 820, sellPrice: 370, rarity: 'rare',
    },
    leather_boots: {
      id: 'leather_boots', name: 'Botas de Couro', category: 'boots', type: 'equip', slot: 'botas', reqLevel: 1,
      def: 1, atk: 0, speed: 5, icon: 'eq_boots_leather', buyPrice: 65, sellPrice: 28, rarity: 'common',
    },
    boots_of_haste: {
      id: 'boots_of_haste', name: 'Botas da Rapidez', category: 'boots', type: 'equip', slot: 'botas', reqLevel: 20,
      def: 4, atk: 0, speed: 28, icon: 'eq_boots_haste', buyPrice: 980, sellPrice: 440, rarity: 'epic',
    },

    // ARMAS KNIGHT (4 TIERS)
    short_sword: {
      id: 'short_sword', name: 'Espada Curta', category: 'sword', type: 'equip', slot: 'arma', reqLevel: 1, vocations: ['knight'],
      atk: 11, def: 1, speed: 0, icon: 'eq_sword_iron', buyPrice: 85, sellPrice: 35, rarity: 'common',
    },
    spike_sword: {
      id: 'spike_sword', name: 'Lâmina Espinhosa', category: 'sword', type: 'equip', slot: 'arma', reqLevel: 10, vocations: ['knight'],
      atk: 21, def: 2, speed: 4, icon: 'eq_sword_knight', buyPrice: 420, sellPrice: 190, rarity: 'uncommon',
    },
    wyvern_sword: {
      id: 'wyvern_sword', name: 'Lâmina Wyvern', category: 'sword', type: 'equip', slot: 'arma', reqLevel: 20, vocations: ['knight'],
      atk: 30, def: 3, speed: 6, icon: 'eq_sword_wyvern', buyPrice: 960, sellPrice: 440, rarity: 'rare',
    },
    fire_sword: {
      id: 'fire_sword', name: 'Espada Solar', category: 'sword', type: 'equip', slot: 'arma', reqLevel: 35, vocations: ['knight'],
      atk: 42, def: 5, speed: 8, icon: 'eq_sword_fire', buyPrice: 1580, sellPrice: 710, rarity: 'epic',
    },

    // ARMAS PALADIN (4 TIERS: ARCOS & BESTAS)
    hunter_bow: {
      id: 'hunter_bow', name: 'Arco de Caçador', category: 'bow', type: 'equip', slot: 'arma', reqLevel: 1, vocations: ['paladin'],
      atk: 12, def: 0, speed: 3, icon: 'eq_bow_hunter', buyPrice: 90, sellPrice: 38, rarity: 'common',
      desc: 'Dispara flechas a até 4 tiles de distância.',
    },
    composite_bow: {
      id: 'composite_bow', name: 'Arco Composto', category: 'bow', type: 'equip', slot: 'arma', reqLevel: 10, vocations: ['paladin'],
      atk: 22, def: 0, speed: 6, icon: 'eq_bow_composite', buyPrice: 430, sellPrice: 195, rarity: 'uncommon',
    },
    arbalest_crossbow: {
      id: 'arbalest_crossbow', name: 'Besta Imperial', category: 'bow', type: 'equip', slot: 'arma', reqLevel: 20, vocations: ['paladin'],
      atk: 31, def: 2, speed: 6, icon: 'eq_crossbow_imperial', buyPrice: 970, sellPrice: 445, rarity: 'rare',
    },
    warsinger_bow: {
      id: 'warsinger_bow', name: 'Arco Celestial', category: 'bow', type: 'equip', slot: 'arma', reqLevel: 35, vocations: ['paladin'],
      atk: 44, def: 0, speed: 10, icon: 'eq_bow_celestial', buyPrice: 1600, sellPrice: 720, rarity: 'epic',
    },

    // ARMAS SORCERER (WANDS) & DRUID (RODS)
    apprentice_wand: {
      id: 'apprentice_wand', name: 'Varinha do Aprendiz', category: 'wand', type: 'equip', slot: 'arma', reqLevel: 1, vocations: ['sorcerer'],
      atk: 11, def: 0, speed: 2, icon: 'https://www.tibiawiki.com.br/images/9/90/Wand_of_Vortex.gif', buyPrice: 90, sellPrice: 38, rarity: 'common',
      desc: 'Varinha exclusiva de Sorcerers. Canaliza projéteis ígneos e arcanos a até 4 tiles.',
    },
    apprentice_rod: {
      id: 'apprentice_rod', name: 'Cajado Silvestre do Aprendiz', category: 'rod', type: 'equip', slot: 'arma', reqLevel: 1, vocations: ['druid'],
      atk: 11, def: 0, speed: 2, icon: 'https://www.tibiawiki.com.br/images/b/be/Snakebite_Rod.gif', buyPrice: 90, sellPrice: 38, rarity: 'common',
      desc: 'Rod exclusiva de Druids. Canaliza projéteis de natureza e gelo a até 4 tiles.',
    },
    wand_inferno: {
      id: 'wand_inferno', name: 'Cajado das Chamas', category: 'wand', type: 'equip', slot: 'arma', reqLevel: 10, vocations: ['sorcerer'],
      atk: 22, def: 0, speed: 5, icon: 'https://www.tibiawiki.com.br/images/c/cb/Wand_of_Inferno.gif', buyPrice: 430, sellPrice: 195, rarity: 'uncommon',
    },
    glacial_rod: {
      id: 'glacial_rod', name: 'Glacial Rod', category: 'rod', type: 'equip', slot: 'arma', reqLevel: 20, vocations: ['druid'],
      atk: 31, def: 2, speed: 6, icon: 'https://www.tibiawiki.com.br/images/8/8f/Glacial_Rod.gif', buyPrice: 970, sellPrice: 445, rarity: 'rare',
    },
    arcane_scepter: {
      id: 'arcane_scepter', name: 'Cajado Supremo de Aethel', category: 'wand', type: 'equip', slot: 'arma', reqLevel: 35, vocations: ['sorcerer'],
      atk: 45, def: 3, speed: 9, icon: 'eq_scepter_arcane', buyPrice: 1620, sellPrice: 730, rarity: 'epic',
    },

    // ESCUDOS KNIGHT (4 TIERS)
    wooden_shield: {
      id: 'wooden_shield', name: 'Escudo de Carvalho', category: 'shield', type: 'equip', slot: 'escudo', reqLevel: 1, vocations: ['knight', 'paladin'],
      def: 5, atk: 0, speed: 0, icon: 'eq_shield_wood', buyPrice: 75, sellPrice: 32, rarity: 'common',
    },
    steel_shield: {
      id: 'steel_shield', name: 'Escudo de Aço', category: 'shield', type: 'equip', slot: 'escudo', reqLevel: 10, vocations: ['knight', 'paladin'],
      def: 12, atk: 0, speed: 0, icon: 'eq_shield_iron', buyPrice: 360, sellPrice: 160, rarity: 'uncommon',
    },
    tower_shield: {
      id: 'tower_shield', name: 'Escudo da Torre', category: 'shield', type: 'equip', slot: 'escudo', reqLevel: 20, vocations: ['knight'],
      def: 17, atk: 1, speed: 0, icon: 'eq_shield_tower', buyPrice: 910, sellPrice: 410, rarity: 'rare',
    },
    demon_shield: {
      id: 'demon_shield', name: 'Escudo Rubro', category: 'shield', type: 'equip', slot: 'escudo', reqLevel: 35, vocations: ['knight'],
      def: 23, atk: 3, speed: 0, icon: 'eq_shield_demon', buyPrice: 1520, sellPrice: 680, rarity: 'epic',
    },

    // LIVROS MÁGICOS / SPELLBOOKS (4 TIERS - SORCERER / DRUID)
    novice_spellbook: {
      id: 'novice_spellbook', name: 'Tomo do Iniciado', category: 'spellbook', type: 'equip', slot: 'escudo', reqLevel: 1, vocations: ['sorcerer', 'druid'],
      def: 4, atk: 2, speed: 0, icon: 'eq_book_novice', buyPrice: 80, sellPrice: 34, rarity: 'common',
      desc: 'Grimório leve que amplifica poder arcano.',
    },
    enlightened_spellbook: {
      id: 'enlightened_spellbook', name: 'Grimório Iluminado', category: 'spellbook', type: 'equip', slot: 'escudo', reqLevel: 10, vocations: ['sorcerer', 'druid'],
      def: 8, atk: 5, speed: 0, icon: 'eq_book_enlightened', buyPrice: 370, sellPrice: 165, rarity: 'uncommon',
    },
    warding_spellbook: {
      id: 'warding_spellbook', name: 'Livro das Runas Sagradas', category: 'spellbook', type: 'equip', slot: 'escudo', reqLevel: 20, vocations: ['sorcerer', 'druid'],
      def: 12, atk: 8, speed: 3, icon: 'eq_book_warding', buyPrice: 920, sellPrice: 415, rarity: 'rare',
    },
    umbral_spellbook: {
      id: 'umbral_spellbook', name: 'Tomo Abissal de Aethel', category: 'spellbook', type: 'equip', slot: 'escudo', reqLevel: 35, vocations: ['sorcerer', 'druid'],
      def: 16, atk: 13, speed: 5, icon: 'eq_book_umbral', buyPrice: 1540, sellPrice: 690, rarity: 'epic',
    },

    life_ring: {
      id: 'life_ring', name: 'Anel da Vitalidade', category: 'accessory', type: 'equip', slot: 'anel', reqLevel: 1,
      def: 3, atk: 2, speed: 0, icon: 'eq_ring_green', buyPrice: 310, sellPrice: 135, rarity: 'uncommon',
    },
    sword_ring: {
      id: 'sword_ring', name: 'Anel do Duelista', category: 'accessory', type: 'equip', slot: 'anel', reqLevel: 20,
      atk: 8, def: 2, speed: 6, icon: 'eq_ring_gold', buyPrice: 760, sellPrice: 340, rarity: 'rare',
    },
    silver_amulet: {
      id: 'silver_amulet', name: 'Amuleto de Prata', category: 'accessory', type: 'equip', slot: 'amuleto', reqLevel: 1,
      def: 3, atk: 1, speed: 0, icon: 'eq_amulet_silver', buyPrice: 240, sellPrice: 105, rarity: 'uncommon',
    },
    platinum_amulet: {
      id: 'platinum_amulet', name: 'Amuleto Astral', category: 'accessory', type: 'equip', slot: 'amuleto', reqLevel: 20,
      def: 7, atk: 4, speed: 4, icon: 'eq_amulet_gold', buyPrice: 940, sellPrice: 420, rarity: 'rare',
    },
    leather_backpack: {
      id: 'leather_backpack', name: 'Mochila de Couro', category: 'backpack', type: 'equip', slot: 'mochila', reqLevel: 1,
      def: 1, atk: 0, speed: 0, icon: 'eq_backpack_leather', buyPrice: 60, sellPrice: 25, rarity: 'common',
      desc: 'Permite abrir e usar os 20 slots da Backpack.',
    },
    royal_backpack: {
      id: 'royal_backpack', name: 'Mochila Arcana', category: 'backpack', type: 'equip', slot: 'mochila', reqLevel: 10,
      def: 3, atk: 0, speed: 5, icon: 'eq_backpack_royal', buyPrice: 540, sellPrice: 240, rarity: 'rare',
      desc: 'Mochila reforçada que garante agilidade extra (+5% vel.).',
    },
    // ALJAVAS / MUNIÇÃO (4 TIERS - EXCLUSIVO PALADIN)
    quiver_arrows: {
      id: 'quiver_arrows', name: 'Aljava de Flechas', category: 'ammo', type: 'equip', slot: 'municao', reqLevel: 1, vocations: ['paladin'],
      atk: 4, def: 0, speed: 0, icon: 'https://www.tibiawiki.com.br/images/6/69/Arrow.gif', buyPrice: 75, sellPrice: 30, rarity: 'common',
      desc: 'Munição exclusiva de Paladins (+50% bônus neste slot).',
    },
    royal_spears: {
      id: 'royal_spears', name: 'Lanças Reais', category: 'ammo', type: 'equip', slot: 'municao', reqLevel: 10, vocations: ['paladin'],
      atk: 7, def: 1, speed: 0, icon: 'https://www.tibiawiki.com.br/images/d/d6/Sniper_Arrow.gif', buyPrice: 260, sellPrice: 115, rarity: 'uncommon',
      desc: 'Munição exclusiva de Paladins (+50% bônus neste slot).',
    },
    burst_arrows: {
      id: 'burst_arrows', name: 'Flechas Flamejantes', category: 'ammo', type: 'equip', slot: 'municao', reqLevel: 20, vocations: ['paladin'],
      atk: 11, def: 0, speed: 3, icon: 'eq_ammo_burst', buyPrice: 540, sellPrice: 240, rarity: 'rare',
      desc: 'Munição exclusiva de Paladins (+50% bônus neste slot).',
    },
    crystalline_arrows: {
      id: 'crystalline_arrows', name: 'Flechas Cristalinas', category: 'ammo', type: 'equip', slot: 'municao', reqLevel: 35, vocations: ['paladin'],
      atk: 16, def: 0, speed: 5, icon: 'eq_ammo_crystal', buyPrice: 1150, sellPrice: 520, rarity: 'epic',
      desc: 'Munição exclusiva de Paladins (+50% bônus neste slot).',
    },
  }) as Record<string, ItemDef>,

  shopStock: Array.from(new Set([
    'health_potion', 'mana_potion', 'forge_stone', 'leather_backpack', 'royal_backpack',
    // Knight 4 Tiers
    'short_sword', 'spike_sword', 'wyvern_sword', 'fire_sword',
    'wooden_shield', 'steel_shield', 'tower_shield', 'demon_shield',
    'plate_armor', 'albino_plate', 'knight_armor',
    // Paladin 4 Tiers
    'hunter_bow', 'composite_bow', 'arbalest_crossbow', 'warsinger_bow',
    'quiver_arrows', 'royal_spears', 'burst_arrows', 'crystalline_arrows',
    'ranger_cloak', 'paladin_armor', 'master_archer_armor',
    // Sorcerer & Druid 4 Tiers
    'apprentice_wand', 'wand_inferno', 'arcane_scepter',
    'apprentice_rod', 'glacial_rod',
    'novice_spellbook', 'enlightened_spellbook', 'warding_spellbook', 'umbral_spellbook',
    'mage_tunic', 'spirit_cloak', 'focus_cape', 'royal_robe',
    // Comuns
    'brass_helmet', 'royal_helmet', 'studded_legs', 'knight_legs',
    'boots_of_haste', 'life_ring', 'sword_ring', 'platinum_amulet',
    // Itens completos das 13 pastas JSON
    ...EXTERNAL_SHOP_IDS,
  ])),

  tasks: [
    { id: 'task_tick', monsterType: 'tick', title: 'Praga na Campina', required: 20, rewardXp: 350, rewardGold: 220, rewardStones: 1 },
    { id: 'task_scorpion', monsterType: 'scorpion', title: 'Veneno do Deserto', required: 30, rewardXp: 950, rewardGold: 480, rewardStones: 1 },
    { id: 'task_mantis', monsterType: 'mantis', title: 'Caça no Oásis Seco', required: 40, rewardXp: 2400, rewardGold: 980, rewardStones: 2 },
    { id: 'task_spider', monsterType: 'spider', title: 'Teias das Ruínas', required: 45, rewardXp: 4600, rewardGold: 1650, rewardStones: 3 },
    { id: 'task_gs', monsterType: 'giant_spider', title: 'Caça à Giant Spider', required: 40, rewardXp: 6800, rewardGold: 2400, rewardStones: 4 },
    { id: 'task_skeleton', monsterType: 'skeleton', title: 'Expurgo da Cripta', required: 50, rewardXp: 8500, rewardGold: 3200, rewardStones: 5 },
    { id: 'task_dl', monsterType: 'dragon_lord', title: 'Fúria do Dragon Lord', required: 35, rewardXp: 14500, rewardGold: 5400, rewardStones: 6 },
    { id: 'task_demon', monsterType: 'demon', title: 'Extermínio Abissal', required: 30, rewardXp: 24000, rewardGold: 9500, rewardStones: 8 },
  ] as TaskDef[],

  initialMarketOffers: [
    { id: 'mk_1', kind: 'sell', seller: 'Druidinha', itemId: 'albino_plate', qty: 1, unitPrice: 780, expiresLabel: '6d 9h' },
    { id: 'mk_2', kind: 'sell', seller: 'RaphaelPala', itemId: 'arbalest_crossbow', qty: 1, unitPrice: 850, expiresLabel: '4d 12h' },
    { id: 'mk_3', kind: 'sell', seller: 'Cannidira', itemId: 'focus_cape', qty: 1, unitPrice: 820, expiresLabel: '5d 3h' },
    { id: 'mk_4', kind: 'sell', seller: 'Hellboy', itemId: 'fire_sword', qty: 1, unitPrice: 1380, expiresLabel: '3d 18h' },
    { id: 'mk_5', kind: 'sell', seller: 'TioPig', itemId: 'boots_of_haste', qty: 1, unitPrice: 860, expiresLabel: '6d 1h' },
    { id: 'mk_6', kind: 'sell', seller: 'SuiSeil', itemId: 'glacial_rod', qty: 1, unitPrice: 840, expiresLabel: '2d 8h' },
    { id: 'mk_7', kind: 'sell', seller: 'Lendaa', itemId: 'warding_spellbook', qty: 1, unitPrice: 790, expiresLabel: '5d 20h' },
    { id: 'mk_8', kind: 'sell', seller: 'TioPig', itemId: 'antica_coin', qty: 15, unitPrice: 2500, expiresLabel: '6d 14h' },
    { id: 'mk_9', kind: 'buy', seller: 'Lendaa', itemId: 'antica_coin', qty: 10, unitPrice: 2150, expiresLabel: '5d 8h' },
    { id: 'mk_10', kind: 'buy', seller: 'Druidinha', itemId: 'forge_stone', qty: 12, unitPrice: 240, expiresLabel: '4d 18h' },
    { id: 'mk_11', kind: 'buy', seller: 'RaphaelPala', itemId: 'spider_silk', qty: 8, unitPrice: 95, expiresLabel: '3d 22h' },
  ] as MarketOffer[],

  hotkeyPresets: {
    hunt: ['exura', 'exori', 'exori_hur', 'utani_hur', 'hp_potion', 'mp_potion'],
    boss: ['exura', 'exura_gran', 'exori', 'exori_gran', 'sd_rune', 'utamo_vita', 'hp_potion', 'mp_potion'],
    sustain: ['exura', 'exura_gran', 'utani_hur', 'utamo_vita', 'hp_potion', 'mp_potion'],
  } as Record<HotkeyPresetId, string[]>,

  hotkeys: PLAYER_SPELLS,
};

export function getHotkeysForVocation(voc: VocationId): HotkeyDef[] {
  const base = CONFIG.hotkeys;
  const visuals: Record<VocationId, Record<string, Partial<HotkeyDef>>> = {
    knight: {
      exori: { effectId: 'holy' },
      exori_hur: { effectId: 'energy', missileId: 'energy' },
      exori_gran: { effectId: 'holy' },
      exori_mas: { effectId: 'holy' },
    },
    paladin: {
      exori: { effectId: 'holy' },
      exori_hur: { effectId: 'holy', missileId: 'holy' },
      exori_gran: { effectId: 'holy', missileId: 'holy' },
      sd_rune: { effectId: 'holy', missileId: 'holy' },
      gfb_rune: { effectId: 'holy', missileId: 'holy' },
      exori_mas: { effectId: 'holy' },
    },
    sorcerer: {
      exori: { effectId: 'fire' },
      exori_hur: { effectId: 'fire', missileId: 'fire' },
      exori_gran: { effectId: 'fire' },
      sd_rune: { effectId: 'death', missileId: 'death' },
      gfb_rune: { effectId: 'fire', missileId: 'fire' },
      exori_mas: { effectId: 'fire' },
    },
    druid: {
      exori: { effectId: 'nature' },
      exori_hur: { effectId: 'ice', missileId: 'nature' },
      exori_gran: { effectId: 'nature' },
      sd_rune: { effectId: 'ice', missileId: 'nature' },
      gfb_rune: { effectId: 'nature', missileId: 'nature' },
      exori_mas: { effectId: 'ice' },
    },
  };
  const applyVisuals = (hotkeys: HotkeyDef[]) =>
    hotkeys.map((hk) => ({ ...hk, ...visuals[voc][hk.id] }));

  if (voc === 'knight') {
    const kMap: Record<string, Partial<HotkeyDef>> = {
      exura: { name: 'Exura Ico', mana: 12, power: 85, desc: 'Wound Cleansing: cura física rápida para cavaleiros.' },
      exura_gran: { name: 'Exura Gran Ico', mana: 28, power: 185, desc: 'Cura intensa de emergência para cavaleiros.' },
      utamo_vita: { name: 'Utamo Tempo', desc: 'Postura Protetora (+35% defesa por 14s).' },
    };
    return applyVisuals(base.map((hk) => (kMap[hk.id] ? { ...hk, ...kMap[hk.id] } : hk)));
  }

  const overrides: Record<Exclude<VocationId, 'knight'>, Record<string, Partial<HotkeyDef>>> = {
    paladin: {
      exura: { name: 'Exura San', mana: 16, power: 105, desc: 'Cura divina sagrada de paladino.' },
      exura_gran: { name: 'Exura Gran San', mana: 30, power: 210, desc: 'Salvação sagrada de emergência.' },
      exori: { name: 'Exevo Mas San', mana: 24, mult: 1.9, range: 2.4, desc: 'Explosão sagrada em área ao redor.' },
      exori_hur: { name: 'Exori Con', mana: 13, mult: 1.7, range: 5.2, desc: 'Ethereal Spear: lança etérea de longo alcance.' },
      exori_gran: { name: 'Exori San', mana: 28, mult: 2.45, range: 4.5, type: 'ranged', desc: 'Míssil sagrado concentrado à distância.' },
      sd_rune: { name: 'Piercing Bolt', mana: 22, mult: 2.4, range: 5.5, desc: 'Disparo perfurante com altíssima chance crítica.' },
      gfb_rune: { name: 'Burst Volley', mana: 28, mult: 1.95, range: 5.0, desc: 'Saraivada de flechas explosivas em área.' },
      exori_mas: { name: 'Mas San', mana: 40, mult: 2.85, range: 3.0, desc: 'Julgamento celestial sagrado em área ampla.' },
    },
    sorcerer: {
      exura: { name: 'Exura', mana: 14, power: 82, desc: 'Cura arcana básica.' },
      exura_gran: { name: 'Exura Vita', mana: 28, power: 190, desc: 'Restaura grande quantidade de vida.' },
      exori: { name: 'Fire Wave', mana: 22, mult: 2.05, range: 2.5, desc: 'Onda flamejante de alto impacto.' },
      exori_hur: { name: 'Exori Flam', mana: 14, mult: 1.75, range: 5.4, desc: 'Chama arcana direcionada à distância.' },
      exori_gran: { name: 'Hellfire Core', mana: 38, mult: 2.95, range: 2.7, desc: 'Núcleo infernal de dano mágico massivo.' },
      sd_rune: { name: 'Sudden Death', mana: 24, mult: 2.65, range: 5.6, desc: 'Runa sombria potencializada pelo arquimago.' },
      gfb_rune: { name: 'Meteor Storm', mana: 32, mult: 2.35, range: 5.2, desc: 'Chuva de meteoros incendiários em área.' },
      utamo_vita: { name: 'Utamo Vita (Mana Shield)', mana: 25, durationMs: 16000, cooldownMs: 15000, desc: 'Escudo de Mana: absorve dano com sua Mana antes do HP.' },
      exori_mas: { name: 'Rage of the Skies', mana: 48, mult: 3.3, range: 3.3, desc: 'Tempestade suprema de raios e fogo.' },
    },
    druid: {
      exura: { name: 'Exura Sio', mana: 12, power: 112, desc: 'Natures Embrace: cura poderosa + regeneração contínua.' },
      exura_gran: { name: 'Mass Healing', mana: 26, power: 235, desc: 'Regeneração ancestral intensa e cura contínua.' },
      exori: { name: 'Venom Spores', mana: 20, mult: 1.9, range: 2.5, desc: 'Esporos tóxicos que envenenam e desaceleram inimigos.' },
      exori_hur: { name: 'Ice Strike', mana: 14, mult: 1.65, range: 5.2, desc: 'Estilhaço glacial que aplica lentidão.' },
      exori_gran: { name: 'Terra Wrath', mana: 34, mult: 2.6, range: 2.6, desc: 'Raízes e espinhos venenosos irrompem do solo.' },
      sd_rune: { name: 'Icicle', mana: 22, mult: 2.35, range: 5.3, desc: 'Lança de gelo cristalina com lentidão prolongada.' },
      gfb_rune: { name: 'Poison Bloom', mana: 28, mult: 2.1, range: 5.0, desc: 'Explosão venenosa em área com dano contínuo.' },
      utamo_vita: { name: 'Natures Bark', mana: 22, desc: 'Casca Ancestral (+35% defesa e regeneração).' },
      exori_mas: { name: 'Blizzard', mana: 44, mult: 3.0, range: 3.2, desc: 'Nevasca esmeralda devastadora com lentidão em área.' },
    },
  };

  const map = overrides[voc];
  return applyVisuals(base.map((hk) => (map[hk.id] ? { ...hk, ...map[hk.id] } : hk)));
}

