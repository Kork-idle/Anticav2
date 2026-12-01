import type { EquipSlot, ItemDef, Rarity, VocationId } from '../config';

interface RawTibiaItem {
  id: string;
  name: string;
  category: string;
  sprite?: string;
  spriteUrl?: string;
  levelReq?: string | number;
  levelToUse?: string | number;
  magicLevelToUse?: string | number;
  vocation?: string;
  hands?: string;
  range?: string | number;
  attack?: string | number;
  elementalDamage?: string;
  averageDamage?: string | number;
  damageType?: string;
  defense?: string | number;
  defenseMod?: string;
  armor?: string | number;
  hitPercent?: string;
  bonus?: string;
  skillBonus?: string;
  protection?: string;
  modifiers?: string;
  augments?: string;
  attributes?: string;
  effect?: string;
  spellWords?: string;
  charges?: string | number;
  durationMin?: string | number;
  slots?: string | number;
  tier?: string | number;
  weight?: string | number;
  droppedBy?: string;
}

const FOLDER_MODULES: Array<{ folder: string; modules: Record<string, unknown> }> = [
  { folder: 'Swords', modules: import.meta.glob('../../data/Swords/*.json', { eager: true }) },
  { folder: 'Axes', modules: import.meta.glob('../../data/Axes/*.json', { eager: true }) },
  { folder: 'Clubs', modules: import.meta.glob('../../data/Clubs/*.json', { eager: true }) },
  { folder: 'Wands', modules: import.meta.glob('../../data/Wands/*.json', { eager: true }) },
  { folder: 'Rods', modules: import.meta.glob('../../data/Rods/*.json', { eager: true }) },
  { folder: 'Crossbows', modules: import.meta.glob('../../data/Crossbows/*.json', { eager: true }) },
  { folder: 'Ammo', modules: import.meta.glob('../../data/Ammo/*.json', { eager: true }) },
  { folder: 'Helmets', modules: import.meta.glob('../../data/Helmets/*.json', { eager: true }) },
  { folder: 'Armors', modules: import.meta.glob('../../data/Armors/*.json', { eager: true }) },
  { folder: 'Legs', modules: import.meta.glob('../../data/Legs/*.json', { eager: true }) },
  { folder: 'Boots', modules: import.meta.glob('../../data/Boots/*.json', { eager: true }) },
  { folder: 'Shields', modules: import.meta.glob('../../data/Shields/*.json', { eager: true }) },
  { folder: 'Spellbooks', modules: import.meta.glob('../../data/Spellbooks/*.json', { eager: true }) },
  { folder: 'Potions', modules: import.meta.glob('../../data/Potions/*.json', { eager: true }) },
  { folder: 'Rings', modules: import.meta.glob('../../data/Rings/*.json', { eager: true }) },
  { folder: 'Amulets', modules: import.meta.glob('../../data/Amulets/*.json', { eager: true }) },
  { folder: 'Runes', modules: import.meta.glob('../../data/Runes/*.json', { eager: true }) },
  { folder: 'Imbuements', modules: import.meta.glob('../../data/Imbuements/*.json', { eager: true }) },
  { folder: 'Valiosos', modules: import.meta.glob('../../data/Valiosos/*.json', { eager: true }) },
];

function extractNumeric(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (typeof val !== 'string') return 0;
  const cleaned = val.trim();
  if (!cleaned || /^nenhum(a)?$/i.test(cleaned)) return 0;
  const rangeMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    return Math.round((Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2);
  }
  const numMatch = cleaned.match(/-?\d+(?:\.\d+)?/);
  return numMatch ? Math.max(0, Math.round(Number(numMatch[0]))) : 0;
}

function isUsefulText(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const t = val.trim();
  return Boolean(
    t &&
      !/^nenhum(a)?\.?$/i.test(t) &&
      !/^ningu[eé]m\.?$/i.test(t) &&
      !/^desconhecido\.?$/i.test(t) &&
      t !== '0' &&
      t !== '-',
  );
}

function mapCategoryAndSlot(
  rawCat: string,
  folder: string,
): { category: ItemDef['category']; slot?: EquipSlot; type: ItemDef['type'] } {
  const c = (rawCat || '').toLowerCase();
  if (c === 'sword' || folder === 'Swords') return { category: 'sword', slot: 'arma', type: 'equip' };
  if (c === 'axe' || folder === 'Axes') return { category: 'axe', slot: 'arma', type: 'equip' };
  if (c === 'club' || folder === 'Clubs') return { category: 'club', slot: 'arma', type: 'equip' };
  if (c === 'wand' || folder === 'Wands') return { category: 'wand', slot: 'arma', type: 'equip' };
  if (c === 'rod' || folder === 'Rods') return { category: 'rod', slot: 'arma', type: 'equip' };
  if (c === 'crossbow' || c === 'bow' || folder === 'Crossbows') return { category: 'bow', slot: 'arma', type: 'equip' };
  if (c === 'ammo' || folder === 'Ammo') return { category: 'ammo', slot: 'municao', type: 'equip' };
  if (c === 'helmet' || folder === 'Helmets') return { category: 'helmet', slot: 'elmo', type: 'equip' };
  if (c === 'armor' || folder === 'Armors') return { category: 'armor', slot: 'armadura', type: 'equip' };
  if (c === 'leg' || c === 'legs' || folder === 'Legs') return { category: 'legs', slot: 'pernas', type: 'equip' };
  if (c === 'boot' || c === 'boots' || folder === 'Boots') return { category: 'boots', slot: 'botas', type: 'equip' };
  if (c === 'spellbook' || folder === 'Spellbooks') return { category: 'spellbook', slot: 'escudo', type: 'equip' };
  if (c === 'ring' || folder === 'Rings') return { category: 'accessory', slot: 'anel', type: 'equip' };
  if (c === 'amulet' || folder === 'Amulets') return { category: 'accessory', slot: 'amuleto', type: 'equip' };
  if (c === 'potion' || folder === 'Potions') return { category: 'potion', type: 'potion' };
  if (c === 'rune' || folder === 'Runes') return { category: 'rune', type: 'potion' };
  if (c === 'imbuement' || folder === 'Imbuements') return { category: 'material', type: 'material' };
  if (c === 'valioso' || folder === 'Valiosos') return { category: 'loot', type: 'loot' };
  return { category: 'shield', slot: 'escudo', type: 'equip' };
}

function resolveStrictVocations(
  category: ItemDef['category'],
  rawVoc?: string,
): { vocations?: VocationId[]; vocationLabel?: string } {
  if (category === 'sword' || category === 'axe' || category === 'club') {
    return { vocations: ['knight'], vocationLabel: 'Knights' };
  }
  if (category === 'wand') {
    return { vocations: ['sorcerer'], vocationLabel: 'Sorcerers' };
  }
  if (category === 'rod') {
    return { vocations: ['druid'], vocationLabel: 'Druids' };
  }
  if (category === 'bow' || category === 'ammo') {
    return { vocations: ['paladin'], vocationLabel: 'Paladins' };
  }

  const v = (rawVoc || '').trim().toLowerCase();
  if (!v || v === 'todas' || v === 'players without vocation') {
    if (category === 'spellbook') {
      return { vocations: ['sorcerer', 'druid'], vocationLabel: 'Sorcerers/Druids' };
    }
    return { vocations: undefined, vocationLabel: undefined };
  }
  if (v === 'monks' || v === 'monk') {
    return { vocations: [], vocationLabel: 'Monks' };
  }

  const vocs: VocationId[] = [];
  if (v.includes('knight')) vocs.push('knight');
  if (v.includes('paladin')) vocs.push('paladin');
  if (v.includes('sorcerer')) vocs.push('sorcerer');
  if (v.includes('druid')) vocs.push('druid');

  if (vocs.length === 0) {
    return category === 'spellbook'
      ? { vocations: ['sorcerer', 'druid'], vocationLabel: 'Sorcerers/Druids' }
      : { vocations: undefined, vocationLabel: undefined };
  }

  return { vocations: vocs };
}

function parseSpeedBonus(raw: RawTibiaItem, category: ItemDef['category'], tier: number): number {
  let speed = 0;
  const bonusStr = `${raw.bonus || ''} ${raw.skillBonus || ''}`;
  const speedMatch = bonusStr.match(/speed\s*\+?(\d+)/i);
  if (speedMatch) {
    speed = Number(speedMatch[1]) || 0;
  } else if (category === 'boots') {
    speed = Math.max(4, tier * 4);
  }
  return speed;
}

function parseAccessoryBonusStats(raw: RawTibiaItem): { atk: number; def: number } {
  const bonusStr = `${raw.bonus || ''} ${raw.skillBonus || ''}`;
  const protStr = `${raw.protection || ''}`;
  let atk = 0;
  let def = Math.max(0, extractNumeric(raw.armor));

  const matches = bonusStr.matchAll(/(?:magic level|holy magic level|fire magic level|energy magic level|ice magic level|healing magic level|sword fighting|axe fighting|club fighting|distance fighting|shielding|critical)\s*\+?(-?\d+)/gi);
  for (const m of matches) {
    const val = Number(m[1]) || 0;
    const label = m[0].toLowerCase();
    if (label.includes('shielding')) {
      def += Math.max(0, val);
    } else if (val > 0) {
      atk += label.includes('magic level') ? val * 3 : val * 2;
    }
  }

  const protMatches = protStr.matchAll(/\+(\d+)%/g);
  for (const pm of protMatches) {
    def += Math.max(1, Math.round((Number(pm[1]) || 0) / 4));
  }

  return { atk, def };
}

function computeRarity(tier: number, reqLevel: number): Rarity {
  if (tier >= 4 || reqLevel >= 200) return 'epic';
  if (tier === 3 || reqLevel >= 80) return 'rare';
  if (tier === 2 || reqLevel >= 25) return 'uncommon';
  return 'common';
}

function buildDescription(raw: RawTibiaItem): string {
  const parts: string[] = [];
  if (isUsefulText(raw.spellWords)) parts.push(`Magia: "${raw.spellWords}"`);
  if (isUsefulText(raw.effect)) parts.push(raw.effect);
  if (isUsefulText(raw.attributes)) parts.push(raw.attributes);
  if (isUsefulText(raw.elementalDamage)) parts.push(`Elem: ${raw.elementalDamage}`);
  if (isUsefulText(raw.damageType)) parts.push(`Tipo: ${raw.damageType}`);
  if (isUsefulText(raw.bonus)) parts.push(raw.bonus);
  if (isUsefulText(raw.skillBonus)) parts.push(raw.skillBonus);
  if (isUsefulText(raw.protection)) parts.push(`Prot: ${raw.protection}`);
  if (isUsefulText(raw.modifiers)) parts.push(raw.modifiers);
  if (isUsefulText(raw.augments)) parts.push(raw.augments);
  const slotsNum = extractNumeric(raw.slots);
  if (slotsNum > 0) parts.push(`${slotsNum} slots`);
  if (isUsefulText(raw.droppedBy)) {
    const firstDropLine = raw.droppedBy.split('\n')[0].trim();
    if (firstDropLine.length <= 72) {
      parts.push(`Drop: ${firstDropLine}`);
    } else {
      parts.push(`Drop: ${firstDropLine.slice(0, 69)}...`);
    }
  }
  return parts.join(' · ');
}

function resolvePotionStats(raw: RawTibiaItem): {
  subType: 'hp' | 'mp';
  healHp?: number;
  healMp?: number;
  buyPrice: number;
  rarity: Rarity;
} {
  const id = raw.id.toLowerCase();
  if (id.includes('supreme_health')) {
    return { subType: 'hp', healHp: 960, buyPrice: 500, rarity: 'epic' };
  }
  if (id.includes('ultimate_health')) {
    return { subType: 'hp', healHp: 700, buyPrice: 310, rarity: 'rare' };
  }
  if (id.includes('great_health')) {
    return { subType: 'hp', healHp: 460, buyPrice: 190, rarity: 'uncommon' };
  }
  if (id.includes('strong_health')) {
    return { subType: 'hp', healHp: 260, buyPrice: 100, rarity: 'uncommon' };
  }
  if (id.includes('small_health') || id === 'lifefluid') {
    return { subType: 'hp', healHp: 85, buyPrice: 35, rarity: 'common' };
  }
  if (id.includes('health')) {
    return { subType: 'hp', healHp: 115, buyPrice: 45, rarity: 'common' };
  }
  if (id.includes('ultimate_spirit')) {
    return { subType: 'hp', healHp: 560, healMp: 240, buyPrice: 380, rarity: 'epic' };
  }
  if (id.includes('great_spirit')) {
    return { subType: 'hp', healHp: 340, healMp: 160, buyPrice: 195, rarity: 'rare' };
  }
  if (id.includes('superior_mana') || id.includes('distilled_ultimate_mana')) {
    return { subType: 'mp', healMp: 560, buyPrice: 420, rarity: 'epic' };
  }
  if (id.includes('ultimate_mana')) {
    return { subType: 'mp', healMp: 440, buyPrice: 320, rarity: 'rare' };
  }
  if (id.includes('distilled_superior_mana') || id.includes('great_mana')) {
    return { subType: 'mp', healMp: 260, buyPrice: 144, rarity: 'uncommon' };
  }
  if (id.includes('strong_mana')) {
    return { subType: 'mp', healMp: 165, buyPrice: 93, rarity: 'uncommon' };
  }
  if (id.includes('mana')) {
    return { subType: 'mp', healMp: 85, buyPrice: 50, rarity: 'common' };
  }
  if (id.includes('berserk') || id.includes('bullseye') || id.includes('mastermind') || id.includes('transcendence')) {
    return { subType: 'mp', healHp: 120, healMp: 120, buyPrice: 500, rarity: 'rare' };
  }
  return { subType: 'hp', healHp: 60, buyPrice: 40, rarity: 'common' };
}

function resolveRuneStats(raw: RawTibiaItem, reqLevel: number): {
  subType?: 'hp' | 'mp';
  healHp?: number;
  atk: number;
  buyPrice: number;
  rarity: Rarity;
} {
  const id = raw.id.toLowerCase();
  if (id.includes('ultimate_healing')) {
    return { subType: 'hp', healHp: 480, atk: 0, buyPrice: 175, rarity: 'rare' };
  }
  if (id.includes('intense_healing') || id.includes('cure_poison')) {
    return { subType: 'hp', healHp: 210, atk: 0, buyPrice: 95, rarity: 'uncommon' };
  }
  if (id.includes('sudden_death')) {
    return { atk: 120, buyPrice: 135, rarity: 'epic' };
  }
  if (id.includes('avalanche') || id.includes('great_fireball') || id.includes('thunderstorm') || id.includes('stone_shower')) {
    return { atk: 75, buyPrice: 57, rarity: 'rare' };
  }
  const atk = Math.max(25, reqLevel * 2);
  const rarity: Rarity = reqLevel >= 40 ? 'rare' : reqLevel >= 25 ? 'uncommon' : 'common';
  return { atk, buyPrice: Math.max(25, reqLevel * 3), rarity };
}

function convertRawItem(raw: RawTibiaItem, folder: string, idOverride?: string): ItemDef {
  const id = idOverride || raw.id;
  const { category, slot, type } = mapCategoryAndSlot(raw.category, folder);
  const { vocations, vocationLabel } = resolveStrictVocations(category, raw.vocation);

  const reqLevel = Math.max(1, extractNumeric(raw.levelReq ?? raw.levelToUse) || 1);
  const tier = Math.max(1, extractNumeric(raw.tier) || 1);
  let rarity = computeRarity(tier, reqLevel);

  if (category === 'potion') {
    const pot = resolvePotionStats(raw);
    return {
      id,
      name: raw.name,
      category: 'potion',
      type: 'potion',
      subType: pot.subType,
      healHp: pot.healHp,
      healMp: pot.healMp,
      stackable: true,
      icon: raw.spriteUrl || 'potion_red',
      buyPrice: pot.buyPrice,
      sellPrice: Math.max(8, Math.round(pot.buyPrice * 0.45)),
      rarity: pot.rarity,
      desc: buildDescription(raw) || raw.name,
    };
  }

  if (category === 'rune') {
    const rune = resolveRuneStats(raw, reqLevel);
    return {
      id,
      name: raw.name,
      category: 'rune',
      type: 'potion',
      subType: rune.subType,
      healHp: rune.healHp,
      atk: rune.atk,
      reqLevel,
      vocations,
      vocationLabel,
      stackable: true,
      icon: raw.spriteUrl || 'item_stone',
      buyPrice: rune.buyPrice,
      sellPrice: Math.max(8, Math.round(rune.buyPrice * 0.45)),
      rarity: rune.rarity,
      desc: buildDescription(raw) || raw.name,
    };
  }

  if (type === 'material' || type === 'loot') {
    const weightVal = Math.max(1, Math.round(parseFloat(String(raw.weight || '1')) || 1));
    const isScrollOrToken = /scroll|token|bag|gem|crystal|figurine|coin|bar_of_gold|gold_ingot/i.test(id);
    const buyPrice = type === 'material'
      ? Math.max(90, weightVal * 45)
      : isScrollOrToken
        ? Math.max(450, weightVal * 180)
        : Math.max(60, weightVal * 35);
    const matRarity: Rarity =
      /powerful|bag_you|primal|giant_|greater_|exalted|diamond|crystal_coin/i.test(id)
        ? 'epic'
        : /intricate|token|gem|shard|soul_core/i.test(id)
          ? 'rare'
          : 'uncommon';
    return {
      id,
      name: raw.name,
      category,
      type,
      stackable: true,
      icon: raw.spriteUrl || 'item_stone',
      buyPrice,
      sellPrice: Math.max(12, Math.round(buyPrice * 0.45)),
      rarity: matRarity,
      desc: buildDescription(raw) || `${raw.name} (${folder})`,
    };
  }

  const physAtk = extractNumeric(raw.attack);
  const elemAtk = extractNumeric(raw.elementalDamage);
  const avgDmg = extractNumeric(raw.averageDamage);
  const rawDefense = extractNumeric(raw.defense);
  const rawArmor = extractNumeric(raw.armor);
  const bonusStr = `${raw.bonus || ''} ${raw.skillBonus || ''}`;
  const bonusStatMatch = bonusStr.match(/(?:magic level|sword|axe|club|distance|shielding)\s*\+?(\d+)/i);
  const bonusStat = bonusStatMatch ? Number(bonusStatMatch[1]) || 0 : 0;

  let atk = 0;
  let def = 0;

  if (category === 'sword' || category === 'axe' || category === 'club') {
    atk = Math.max(8, physAtk + elemAtk + bonusStat * 2);
    def = Math.max(0, Math.round(rawDefense / 5));
  } else if (category === 'wand' || category === 'rod') {
    atk = Math.max(10, avgDmg + bonusStat * 3);
    def = Math.max(0, bonusStat);
  } else if (category === 'bow') {
    const hitPct = extractNumeric(raw.hitPercent);
    atk = Math.max(12, physAtk * 4 + elemAtk + Math.round(hitPct / 2) + bonusStat * 2);
    def = 0;
  } else if (category === 'ammo') {
    atk = Math.max(4, Math.round((physAtk + elemAtk) * 0.45));
    def = 0;
  } else if (category === 'shield') {
    def = Math.max(4, Math.round(rawDefense * 0.55) + bonusStat);
    atk = bonusStat > 0 ? bonusStat : 0;
  } else if (category === 'spellbook') {
    def = Math.max(4, Math.round(rawDefense * 0.65));
    atk = Math.max(2, bonusStat * 3 + tier * 2);
  } else if (category === 'accessory') {
    const acc = parseAccessoryBonusStats(raw);
    atk = acc.atk;
    def = Math.max(1, acc.def);
    if (reqLevel >= 200 || /plasma|alicorn|arboreal|arcanomancer|spiritthorn|cobra|theurgic/i.test(id)) {
      rarity = 'epic';
    } else if (reqLevel >= 60 || atk >= 4 || def >= 3) {
      rarity = 'rare';
    }
  } else {
    def = Math.max(category === 'boots' ? 1 : 2, rawArmor > 0 ? rawArmor + tier : tier * 2);
    atk = bonusStat > 0 ? bonusStat * 2 : 0;
  }

  const speed = parseSpeedBonus(raw, category, tier);
  const hands: 1 | 2 | undefined =
    raw.hands === 'Duas'
      ? 2
      : raw.hands === 'Uma'
        ? 1
        : category === 'bow'
          ? 2
          : undefined;

  const powerScore = atk * 24 + def * 22 + reqLevel * 18 + tier * 140;
  const rarPriceMult = rarity === 'epic' ? 1.55 : rarity === 'rare' ? 1.3 : rarity === 'uncommon' ? 1.12 : 1;
  const buyPrice = Math.max(45, Math.round(powerScore * rarPriceMult));
  const sellPrice = Math.max(18, Math.round(buyPrice * 0.44));

  return {
    id,
    name: raw.name,
    category,
    type: 'equip',
    slot,
    reqLevel,
    vocations,
    vocationLabel,
    hands,
    atk,
    def,
    speed,
    icon: raw.spriteUrl || 'item_gold',
    buyPrice,
    sellPrice,
    rarity,
    desc: buildDescription(raw) || `${raw.name} (${folder})`,
  };
}

export const EXTERNAL_ITEMS: Record<string, ItemDef> = {};
export const EXTERNAL_BY_ID_SPRITE: Record<string, string> = {};

for (const { folder, modules } of FOLDER_MODULES) {
  for (const mod of Object.values(modules)) {
    const raw = ((mod as { default?: RawTibiaItem }).default ?? mod) as RawTibiaItem;
    if (!raw || !raw.id || !raw.name) continue;
    if (raw.spriteUrl && !EXTERNAL_BY_ID_SPRITE[raw.id]) {
      EXTERNAL_BY_ID_SPRITE[raw.id] = raw.spriteUrl;
    }
    let targetId = raw.id;
    if (EXTERNAL_ITEMS[targetId]) {
      targetId = folder === 'Rods' ? `${raw.id}_rod` : `${raw.id}_${folder.toLowerCase()}`;
    }
    EXTERNAL_ITEMS[targetId] = convertRawItem(raw, folder, targetId);
  }
}

export function mergeExternalItems(baseItems: Record<string, ItemDef>): Record<string, ItemDef> {
  const merged: Record<string, ItemDef> = { ...EXTERNAL_ITEMS };

  for (const [id, baseDef] of Object.entries(baseItems)) {
    const ext = EXTERNAL_ITEMS[id];
    const spriteUrl = EXTERNAL_BY_ID_SPRITE[id];

    if (ext) {
      merged[id] = {
        ...baseDef,
        hands: ext.hands ?? baseDef.hands,
        vocations:
          baseDef.vocations !== undefined
            ? baseDef.vocations
            : ext.vocations !== undefined
              ? ext.vocations
              : undefined,
        vocationLabel: ext.vocationLabel ?? baseDef.vocationLabel,
        icon: spriteUrl || baseDef.icon,
        desc: baseDef.desc || ext.desc,
      };
    } else {
      merged[id] = { ...baseDef };
    }
  }

  return merged;
}

export const EXTERNAL_SHOP_IDS: string[] = [
  // Axes (Knight)
  'hand_axe',
  'battle_axe',
  'knight_axe',
  'fire_axe',
  'noble_axe',
  'royal_axe',
  // Clubs (Knight)
  'mace',
  'morning_star',
  'dragon_hammer',
  'skull_staff',
  'arcane_staff',
  // Swords extra (Knight)
  'bright_sword',
  'magic_sword',
  'giant_sword',
  // Wands (Sorcerer)
  'wand_of_vortex',
  'wand_of_dragonbreath',
  'wand_of_decay',
  'wand_of_cosmic_energy',
  'wand_of_inferno',
  'wand_of_voodoo',
  // Rods (Druid)
  'snakebite_rod',
  'moonlight_rod',
  'necrotic_rod',
  'terra_rod',
  'hailstorm_rod',
  'underworld_rod',
  // Distance Weapons (Crossbows/Spears/Stars - Paladin) & Ammo (Paladin)
  'spear',
  'hunting_spear',
  'royal_spear',
  'enchanted_spear',
  'glooth_spear',
  'assassin_star',
  'royal_star',
  'arrow',
  'sniper_arrow',
  'flaming_arrow',
  'onyx_arrow',
  'crystalline_arrow',
  'diamond_arrow',
  // Helmets, Armors, Legs, Boots, Shields, Spellbooks com vocações específicas
  'warrior_helmet',
  'crusader_helmet',
  'crown_helmet',
  'demon_helmet',
  'yalahari_mask',
  'zaoan_helmet',
  'noble_armor',
  'crown_armor',
  'golden_armor',
  'magic_plate_armor',
  'royal_draken_mail',
  'calopteryx_cape',
  'blue_robe',
  'crown_legs',
  'golden_legs',
  'zaoan_legs',
  'blue_legs',
  'steel_boots',
  'guardian_boots',
  'pair_of_soft_boots',
  'draken_boots',
  'dragon_shield',
  'vampire_shield',
  'mastermind_shield',
  'spellbook_of_enlightenment',
  'spellbook_of_warding',
  'spellbook_of_mind_control',
  'spellbook_of_dark_mysteries',
  // Potions extras (HP, MP, Spirit & Buffs)
  'strong_health_potion',
  'great_health_potion',
  'ultimate_health_potion',
  'supreme_health_potion',
  'strong_mana_potion',
  'great_mana_potion',
  'ultimate_mana_potion',
  'great_spirit_potion',
  'ultimate_spirit_potion',
  'berserk_potion',
  'bullseye_potion',
  'mastermind_potion',
  // Runes (com restrição de vocação)
  'light_magic_missile_rune',
  'heavy_magic_missile_rune',
  'fireball_rune',
  'icicle_rune',
  'great_fireball_rune',
  'avalanche_rune',
  'thunderstorm_rune',
  'stone_shower_rune',
  'sudden_death_rune',
  'intense_healing_rune',
  'ultimate_healing_rune',
  'holy_missile_rune',
  // Rings & Amulets (com restrição de vocação)
  'axe_ring',
  'club_ring',
  'time_ring',
  'might_ring',
  'energy_ring',
  'ring_of_healing',
  'ring_of_red_plasma',
  'ring_of_blue_plasma',
  'ring_of_green_plasma',
  'amulet_of_loss',
  'elven_amulet',
  'stone_skin_amulet',
  'dragon_necklace',
  'terra_amulet',
  'glacier_amulet',
  'magma_amulet',
  'lightning_pendant',
  'collar_of_red_plasma',
  'collar_of_blue_plasma',
  'collar_of_green_plasma',
  // Imbuements & Valiosos
  'vampire_teeth',
  'bloody_pincers',
  'rope_belt',
  'silencer_claws',
  'protective_charm',
  'sabretooth_item',
  'vexclaw_talon',
  'gold_token',
  'silver_token',
];
