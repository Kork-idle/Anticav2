import { CONFIG, Direction, MonsterKey, ZoneId } from './config';

export type TileKind =
  | 'sand'
  | 'grass'
  | 'stone'
  | 'carpet'
  | 'wall'
  | 'ice'
  | 'pit'
  | 'ice_wall'
  | 'earth_wall'
  | 'cobble'
  | 'slate'
  | 'checker'
  | 'wood'
  | 'water'
  | 'snow'
  | 'thais_wall';

export type PropKind =
  | 'palm'
  | 'rock'
  | 'stairs'
  | 'stairs_red'
  | 'brazier'
  | 'grate'
  | 'depot_crate'
  | 'depot_table'
  | 'depot_counter'
  | 'depot_locker'
  | 'fountain'
  | 'cypress'
  | 'rose_bush'
  | 'flower_red'
  | 'flower_white'
  | 'bench'
  | 'bed'
  | 'barrel'
  | 'chair'
  | 'bookshelf'
  | 'fern'
  | 'candelabra_table'
  | 'blackboard'
  | 'ladder'
  | 'lantern_pillar'
  | 'carrot_patch'
  | 'dirt_patch'
  | 'sign_post'
  | 'sign_sword'
  | 'sign_shovel'
  | 'sign_potion'
  | 'mailbox'
  | 'weapon_rack'
  | 'teleport_pad'
  | 'statue_knight'
  | 'statue_knight_stone'
  | 'target_board'
  | 'lectern'
  | 'dead_tree'
  | 'wagon'
  | 'cart'
  | 'cage'
  | 'monument'
  | 'wood_post'
  | 'banner_purple'
  | 'rune_cross'
  | 'lava_cauldron'
  | 'armillary'
  | 'shrine_pedestal'
  | 'shrine_energy'
  | 'shrine_earth'
  | 'shrine_ice'
  | 'shrine_fire'
  | 'blood_altar'
  | 'deco_treasure_hoard'
  | 'deco_bank_treasure'
  | 'deco_gold_chest'
  | 'deco_alchemy'
  | 'deco_arena_gear'
  | 'deco_post';

export interface MapProp {
  kind: PropKind;
  x: number;
  y: number;
  blocking: boolean;
}

export interface NpcEntity {
  id: string;
  name: string;
  role: 'shop' | 'forge' | 'sage';
  title: string;
  x: number;
  y: number;
  sprite: 'npc_teal' | 'npc_gold' | 'npc_emerald';
  dir: Direction;
}

export interface SpawnPoint {
  id: string;
  type: MonsterKey;
  x: number;
  y: number;
  isSubBoss?: boolean;
}

export interface GeneratedZoneMap {
  zoneId: ZoneId;
  floor: 0 | 1;
  width: number;
  height: number;
  grid: TileKind[][];
  props: MapProp[];
  torches: Array<{ x: number; y: number }>;
  npcs: NpcEntity[];
  spawnPoints: SpawnPoint[];
  entryPoint: { x: number; y: number };
  stairsPoint: { x: number; y: number } | null;
  stairsPoints?: Array<{ x: number; y: number }>;
}

const DEFAULT_W = CONFIG.mapWidth;
const DEFAULT_H = CONFIG.mapHeight;

let currentMap: GeneratedZoneMap | null = null;

function createBlankGrid(fill: TileKind, width: number, height: number): TileKind[][] {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => fill));
}

function setRect(
  grid: TileKind[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tile: TileKind,
) {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  for (let y = Math.max(0, y1); y <= Math.min(h - 1, y2); y++) {
    for (let x = Math.max(0, x1); x <= Math.min(w - 1, x2); x++) {
      grid[y][x] = tile;
    }
  }
}

function buildThaisTownExact(floor: 0 | 1): GeneratedZoneMap {
  const W = 60;
  const H = 34;
  const grid = createBlankGrid(floor === 0 ? 'cobble' : 'water', W, H);
  const props: MapProp[] = [];
  const torches: Array<{ x: number; y: number }> = [];
  const npcs: NpcEntity[] = [];
  const spawnPoints: SpawnPoint[] = [];

  const drawBox = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    interior: TileKind,
    wall: TileKind = 'thais_wall',
  ) => {
    setRect(grid, x1, y1, x2, y2, wall);
    setRect(grid, x1 + 1, y1 + 1, x2 - 1, y2 - 1, interior);
  };

  const stairsPoints: Array<{ x: number; y: number }> = [
    { x: 14, y: 12 }, // Porto Inn SE
    { x: 15, y: 25 }, // Apartamentos SW
    { x: 26, y: 13 }, // Depot interno
    { x: 27, y: 28 }, // Arena dos Cavaleiros Sul
    { x: 32, y: 11 }, // Biblioteca Real
    { x: 34, y: 25 }, // Templo Ala Oeste
    { x: 46, y: 9 },  // Forja / Loja Nordeste
    { x: 56, y: 10 }, // Casa Leste Norte
    { x: 56, y: 28 }, // Casa Leste Sul
  ];

  if (floor === 1) {
    // 2º Andar de Thais — Salões superiores acessíveis pelas escadas
    drawBox(8, 7, 16, 13, 'checker');
    drawBox(12, 20, 17, 27, 'checker');
    drawBox(19, 7, 30, 19, 'slate');
    drawBox(24, 20, 30, 30, 'stone');
    drawBox(31, 7, 37, 19, 'wood');
    drawBox(33, 20, 51, 29, 'slate');
    drawBox(45, 7, 52, 14, 'checker');
    drawBox(54, 7, 58, 15, 'checker');
    drawBox(53, 23, 58, 29, 'checker');

    // Corredores elevados ligando Porto -> Depot -> Biblioteca -> Arena -> Templo -> Lojas
    setRect(grid, 16, 10, 19, 12, 'stone');
    setRect(grid, 17, 23, 25, 25, 'stone');
    setRect(grid, 29, 10, 32, 12, 'stone');
    setRect(grid, 26, 18, 28, 21, 'stone');
    setRect(grid, 33, 18, 36, 22, 'stone');
    setRect(grid, 45, 13, 47, 21, 'stone');
    setRect(grid, 51, 10, 55, 12, 'stone');
    setRect(grid, 50, 25, 54, 27, 'stone');

    props.push(
      { kind: 'bed', x: 10, y: 9, blocking: true },
      { kind: 'bed', x: 14, y: 22, blocking: true },
      { kind: 'bookshelf', x: 34, y: 9, blocking: true },
      { kind: 'bookshelf', x: 35, y: 9, blocking: true },
      { kind: 'candelabra_table', x: 24, y: 11, blocking: true },
      { kind: 'candelabra_table', x: 41, y: 24, blocking: true },
      { kind: 'deco_treasure_hoard', x: 48, y: 23, blocking: true },
      { kind: 'chair', x: 48, y: 10, blocking: true },
      { kind: 'depot_table', x: 49, y: 10, blocking: true },
    );

    for (const sp of stairsPoints) {
      if (grid[sp.y][sp.x] === 'thais_wall' || grid[sp.y][sp.x] === 'water') {
        grid[sp.y][sp.x] = 'stone';
      }
      props.push({ kind: 'stairs_red', x: sp.x, y: sp.y, blocking: false });
    }
    torches.push(
      { x: 10, y: 8 },
      { x: 22, y: 9 },
      { x: 35, y: 8 },
      { x: 41, y: 22 },
      { x: 48, y: 9 },
    );

    return {
      zoneId: 'town',
      floor,
      width: W,
      height: H,
      grid,
      props,
      torches,
      npcs,
      spawnPoints,
      entryPoint: { x: 26, y: 13 },
      stairsPoint: stairsPoints[0],
      stairsPoints,
    };
  }

  // ================= FLOOR 0 (TÉRREO DE THAIS) =================

  // 1. Orla Oeste: Mar Azul, Grama Costeira, Píeres e Neve SW
  setRect(grid, 0, 0, 2, 13, 'water');
  setRect(grid, 3, 0, 4, 11, 'grass');
  setRect(grid, 2, 0, 3, 1, 'wood'); // Píer Norte
  grid[5][2] = 'wood'; // Píer Meio
  grid[9][2] = 'wood'; // Píer Sul
  setRect(grid, 0, 12, 4, 15, 'snow');
  grid[12][0] = 'water';
  grid[13][0] = 'water';
  grid[14][0] = 'thais_wall';
  grid[15][0] = 'thais_wall';

  // 2. Borda Norte (Fachadas, Portão dos Cavaleiros & Terraço Verde)
  drawBox(5, 0, 31, 2, 'checker');
  for (const doorX of [8, 14, 20, 26]) {
    grid[2][doorX] = 'stone';
    grid[1][doorX] = 'checker';
  }
  grid[2][10] = 'thais_wall';

  // Portão Norte com duas estátuas de cavaleiro (x=32..37, y=0..2)
  drawBox(32, 0, 37, 2, 'stone');
  grid[2][34] = 'stone';
  grid[2][35] = 'stone';

  // Terraço Norte Verde com 3 monumentos (x=38..46, y=0..2)
  setRect(grid, 38, 0, 46, 2, 'grass');
  setRect(grid, 38, 0, 46, 0, 'thais_wall');

  // Casas Nordeste (x=47..59, y=0..2)
  drawBox(47, 0, 59, 2, 'checker');
  grid[2][50] = 'stone';
  grid[2][55] = 'stone';

  // 3. Porto Inn (x=9..15, y=7..11)
  drawBox(9, 7, 15, 11, 'checker');
  setRect(grid, 12, 7, 12, 11, 'thais_wall');
  grid[10][12] = 'checker'; // porta interna entre quarto e balcão
  grid[9][15] = 'stone';    // entrada leste do Porto Inn
  grid[12][14] = 'stone';   // escada SE

  // 4. Casas SW, Pátio Verde & Fonte Circular Azul (x=0..18, y=14..32)
  drawBox(0, 16, 4, 23, 'checker');
  grid[20][4] = 'stone'; // porta para o pátio
  drawBox(0, 24, 5, 29, 'checker');
  grid[27][5] = 'stone'; // porta para o pátio/rua

  // Jardim Verde Central SW + Piso de Pedra ao redor da Fonte
  setRect(grid, 5, 15, 12, 26, 'grass');
  setRect(grid, 7, 21, 9, 23, 'stone');
  setRect(grid, 5, 25, 12, 26, 'cobble');

  // Apartamentos Leste SW (x=13..17, y=14..25)
  drawBox(13, 14, 17, 19, 'checker');
  drawBox(13, 19, 17, 25, 'checker');
  grid[17][17] = 'stone'; // porta norte
  grid[22][17] = 'stone'; // porta sul
  setRect(grid, 18, 14, 18, 26, 'stone'); // viela de pedra ao lado dos apartamentos

  // 5. Depot, Banco, Correios & Teleports (x=19..30, y=7..19)
  drawBox(19, 7, 30, 19, 'slate');
  // Lajes 3x3 embutidas no piso escuro do Depot
  setRect(grid, 21, 9, 22, 10, 'stone');
  setRect(grid, 23, 11, 24, 12, 'stone');
  setRect(grid, 21, 13, 22, 14, 'stone');
  setRect(grid, 23, 15, 24, 16, 'stone');
  // Divisória interna Post / Teleports / Lockers
  setRect(grid, 26, 7, 26, 19, 'thais_wall');
  grid[10][26] = 'stone'; // passagem para sala de teleports
  grid[13][26] = 'stone'; // escada interna
  grid[16][26] = 'slate'; // acesso às cabines de locker
  setRect(grid, 27, 8, 29, 12, 'stone');
  setRect(grid, 28, 9, 28, 12, 'carpet');
  setRect(grid, 27, 13, 29, 13, 'thais_wall');
  grid[13][28] = 'stone';
  // Cabines de Locker SE
  grid[14][27] = 'carpet';
  grid[14][29] = 'carpet';
  grid[18][27] = 'carpet';
  grid[18][29] = 'carpet';
  setRect(grid, 28, 14, 28, 18, 'slate');
  // Entradas externas do Depot
  grid[10][19] = 'stone'; // oeste
  grid[7][24] = 'stone';  // norte (Correios)
  grid[19][22] = 'stone'; // sul esquerda
  grid[19][23] = 'stone'; // sul direita

  // 6. Taverna (x=19..23, y=20..29) & Arena dos Cavaleiros (x=23..30, y=20..29)
  drawBox(19, 20, 23, 24, 'wood');
  drawBox(19, 24, 23, 29, 'wood');
  grid[24][21] = 'wood';   // passagem bar -> salão
  grid[22][19] = 'wood';   // porta oeste
  grid[29][21] = 'cobble'; // saída sul da taverna

  drawBox(23, 20, 30, 29, 'stone');
  grid[24][23] = 'stone'; // conexão taverna <-> arena
  setRect(grid, 25, 22, 29, 26, 'stone');
  setRect(grid, 26, 22, 28, 26, 'carpet');
  grid[24][27] = 'stone';
  setRect(grid, 24, 27, 29, 27, 'thais_wall');
  grid[27][26] = 'stone';
  grid[27][28] = 'stone';
  grid[29][27] = 'stone'; // saída sul da arena (escada em 27,28)

  // 7. Biblioteca Real (x=31..37, y=7..14) & Loja de Alquimia (x=31..37, y=14..19)
  drawBox(31, 7, 37, 14, 'wood');
  grid[7][33] = 'stone';  // porta norte
  grid[7][35] = 'stone';  // porta norte
  grid[14][34] = 'stone'; // ligação interna biblioteca <-> alquimia

  drawBox(31, 14, 37, 19, 'slate');
  setRect(grid, 33, 15, 35, 17, 'stone');
  grid[19][33] = 'stone'; // saída sul alquimia -> beco
  grid[16][37] = 'stone'; // porta leste -> Passeio dos Ciprestes

  // 8. Passeio Central dos Ciprestes (x=38..42, y=7..19)
  setRect(grid, 38, 7, 38, 19, 'grass');
  setRect(grid, 39, 7, 41, 19, 'cobble');
  setRect(grid, 42, 7, 42, 19, 'grass');
  grid[19][38] = 'cobble';
  grid[19][42] = 'cobble';

  // 9. Grande Templo de Thais (x=32..51, y=19..28)
  drawBox(35, 19, 39, 23, 'slate'); // Ala NW do Tesouro
  drawBox(42, 19, 46, 23, 'slate'); // Ala NE do Caldeirão de Lava
  drawBox(32, 22, 38, 28, 'slate'); // Ala Oeste (Shrines & Armilar)
  drawBox(38, 19, 44, 28, 'slate'); // Nave Central
  drawBox(44, 22, 51, 28, 'slate'); // Ala Leste (4 Altares Elementais)
  // Interior contínuo do templo
  setRect(grid, 36, 20, 45, 22, 'slate');
  setRect(grid, 33, 23, 50, 27, 'slate');
  setRect(grid, 39, 20, 43, 27, 'slate');
  // Portão Norte do Templo (conectado ao Passeio dos Ciprestes)
  setRect(grid, 39, 19, 41, 19, 'slate');
  // Corredor de saída Sul do Templo (y=28..30 entre os dois pátios)
  setRect(grid, 39, 28, 41, 30, 'slate');

  // Tapetes reais vermelho e dourado em cruz dentro do Templo
  setRect(grid, 40, 20, 40, 23, 'carpet');
  setRect(grid, 40, 27, 40, 30, 'carpet');
  setRect(grid, 35, 25, 38, 25, 'carpet');
  setRect(grid, 42, 25, 48, 25, 'carpet');

  // 4 Pilares do Templo
  grid[21][38] = 'thais_wall';
  grid[21][42] = 'thais_wall';
  grid[23][38] = 'thais_wall';
  grid[23][42] = 'thais_wall';

  // 10. Pátios Sul do Templo (y=28..30; avenida sul aberta em y=31..32!)
  drawBox(33, 28, 38, 30, 'cobble');
  grid[30][36] = 'cobble'; // abertura para avenida sul
  setRect(grid, 34, 29, 37, 29, 'cobble');

  drawBox(42, 28, 49, 30, 'grass');
  setRect(grid, 43, 29, 47, 29, 'cobble');
  grid[30][45] = 'cobble'; // abertura para avenida sul

  // 11. Lojas Leste, Pátio do Barril & Casas (x=44..58, y=7..28)
  drawBox(45, 7, 52, 14, 'checker');
  setRect(grid, 47, 8, 50, 10, 'stone');
  grid[11][45] = 'stone'; // porta oeste
  grid[11][52] = 'stone'; // porta leste

  drawBox(46, 14, 52, 20, 'checker');
  grid[17][46] = 'stone'; // porta oeste

  // Pátio Verde Leste
  setRect(grid, 50, 20, 53, 23, 'grass');
  drawBox(52, 23, 58, 29, 'checker');
  grid[26][52] = 'stone'; // porta oeste

  // Casa Extremo Leste
  drawBox(54, 7, 58, 17, 'checker');
  setRect(grid, 55, 8, 57, 11, 'stone');
  grid[13][54] = 'stone'; // porta oeste

  // 12. Jardins Sul & Borda Externa
  setRect(grid, 6, 32, 12, 32, 'grass');
  setRect(grid, 19, 32, 24, 32, 'grass');
  setRect(grid, 0, 33, 59, 33, 'thais_wall');
  setRect(grid, 59, 0, 59, 33, 'thais_wall');

  // Escadas funcionais no Térreo
  for (const sp of stairsPoints) {
    if (grid[sp.y][sp.x] === 'thais_wall' || grid[sp.y][sp.x] === 'water') {
      grid[sp.y][sp.x] = 'stone';
    }
    props.push({ kind: 'stairs_red', x: sp.x, y: sp.y, blocking: false });
  }

  // ============== PROPS & DECORAÇÕES NÃO-PEGÁVEIS ==============
  props.push(
    // Porto & Orla
    { kind: 'ladder', x: 4, y: 6, blocking: false },
    { kind: 'wood_post', x: 7, y: 5, blocking: true },
    { kind: 'wood_post', x: 7, y: 9, blocking: true },
    { kind: 'depot_crate', x: 3, y: 14, blocking: true },
    { kind: 'depot_crate', x: 4, y: 14, blocking: true },
    { kind: 'depot_crate', x: 7, y: 8, blocking: true },
    { kind: 'depot_crate', x: 8, y: 8, blocking: true },
    { kind: 'depot_crate', x: 8, y: 9, blocking: true },

    // Porto Inn (9..15, 7..11)
    { kind: 'bed', x: 10, y: 8, blocking: true },
    { kind: 'blackboard', x: 11, y: 9, blocking: true },
    { kind: 'depot_counter', x: 13, y: 9, blocking: true },
    { kind: 'cypress', x: 9, y: 6, blocking: true },
    { kind: 'rose_bush', x: 11, y: 6, blocking: true },
    { kind: 'rose_bush', x: 14, y: 6, blocking: true },
    { kind: 'rose_bush', x: 11, y: 12, blocking: true },

    // Avenida Norte & Portão dos Cavaleiros
    { kind: 'grate', x: 11, y: 3, blocking: false },
    { kind: 'grate', x: 20, y: 3, blocking: false },
    { kind: 'grate', x: 40, y: 4, blocking: false },
    { kind: 'grate', x: 54, y: 4, blocking: false },
    { kind: 'dirt_patch', x: 33, y: 4, blocking: false },
    { kind: 'dirt_patch', x: 37, y: 5, blocking: false },
    { kind: 'dirt_patch', x: 42, y: 4, blocking: false },
    { kind: 'statue_knight_stone', x: 33, y: 2, blocking: true },
    { kind: 'statue_knight_stone', x: 36, y: 2, blocking: true },
    { kind: 'sign_shovel', x: 37, y: 3, blocking: false },
    { kind: 'sign_sword', x: 38, y: 3, blocking: false },
    { kind: 'sign_potion', x: 43, y: 5, blocking: false },
    { kind: 'monument', x: 40, y: 1, blocking: true },
    { kind: 'monument', x: 42, y: 1, blocking: true },
    { kind: 'monument', x: 44, y: 1, blocking: true },
    { kind: 'cypress', x: 45, y: 1, blocking: true },

    // Casas SW & Pátio da Fonte
    { kind: 'bed', x: 2, y: 18, blocking: true },
    { kind: 'bed', x: 2, y: 26, blocking: true },
    { kind: 'bed', x: 14, y: 15, blocking: true },
    { kind: 'bed', x: 14, y: 21, blocking: true },
    { kind: 'fountain', x: 8, y: 22, blocking: true },
    { kind: 'bench', x: 6, y: 16, blocking: true },
    { kind: 'bench', x: 8, y: 19, blocking: true },
    { kind: 'bench', x: 5, y: 22, blocking: true },
    { kind: 'bench', x: 10, y: 25, blocking: true },
    { kind: 'cypress', x: 6, y: 17, blocking: true },
    { kind: 'cypress', x: 11, y: 17, blocking: true },
    { kind: 'cypress', x: 11, y: 24, blocking: true },
    { kind: 'rose_bush', x: 7, y: 17, blocking: true },
    { kind: 'rose_bush', x: 10, y: 17, blocking: true },
    { kind: 'rose_bush', x: 11, y: 21, blocking: true },
    { kind: 'flower_red', x: 6, y: 19, blocking: false },
    { kind: 'flower_white', x: 10, y: 19, blocking: false },
    { kind: 'flower_red', x: 10, y: 23, blocking: false },
    { kind: 'grate', x: 17, y: 27, blocking: false },
    { kind: 'grate', x: 4, y: 13, blocking: false },
    { kind: 'lantern_pillar', x: 5, y: 31, blocking: true },
    { kind: 'lantern_pillar', x: 11, y: 31, blocking: true },
    { kind: 'lantern_pillar', x: 17, y: 31, blocking: true },
    { kind: 'lantern_pillar', x: 31, y: 31, blocking: true },
    { kind: 'lantern_pillar', x: 51, y: 31, blocking: true },
    { kind: 'carrot_patch', x: 8, y: 32, blocking: true },
    { kind: 'cypress', x: 6, y: 32, blocking: true },

    // Depot, Banco, Correios & Teleports
    { kind: 'brazier', x: 21, y: 18, blocking: true },
    { kind: 'brazier', x: 24, y: 18, blocking: true },
    { kind: 'depot_counter', x: 20, y: 13, blocking: true },
    { kind: 'deco_bank_treasure', x: 20, y: 14, blocking: true },
    { kind: 'deco_bank_treasure', x: 20, y: 15, blocking: true },
    { kind: 'depot_counter', x: 20, y: 16, blocking: true },
    { kind: 'barrel', x: 24, y: 17, blocking: true },
    { kind: 'depot_counter', x: 25, y: 8, blocking: true },
    { kind: 'deco_post', x: 25, y: 9, blocking: true },
    { kind: 'mailbox', x: 25, y: 11, blocking: true },
    { kind: 'weapon_rack', x: 27, y: 8, blocking: true },
    { kind: 'teleport_pad', x: 28, y: 10, blocking: false },
    { kind: 'teleport_pad', x: 28, y: 12, blocking: false },
    { kind: 'depot_locker', x: 27, y: 14, blocking: true },
    { kind: 'depot_locker', x: 29, y: 14, blocking: true },
    { kind: 'depot_locker', x: 27, y: 18, blocking: true },
    { kind: 'depot_locker', x: 29, y: 18, blocking: true },

    // Taverna & Arena dos Cavaleiros
    { kind: 'barrel', x: 20, y: 21, blocking: true },
    { kind: 'barrel', x: 20, y: 22, blocking: true },
    { kind: 'barrel', x: 20, y: 23, blocking: true },
    { kind: 'depot_counter', x: 22, y: 21, blocking: true },
    { kind: 'depot_counter', x: 22, y: 22, blocking: true },
    { kind: 'ladder', x: 22, y: 20, blocking: false },
    { kind: 'depot_table', x: 21, y: 26, blocking: true },
    { kind: 'chair', x: 20, y: 26, blocking: true },
    { kind: 'chair', x: 22, y: 26, blocking: true },
    { kind: 'depot_table', x: 21, y: 28, blocking: true },
    { kind: 'chair', x: 20, y: 28, blocking: true },

    { kind: 'deco_arena_gear', x: 25, y: 21, blocking: true },
    { kind: 'deco_arena_gear', x: 26, y: 21, blocking: true },
    { kind: 'deco_arena_gear', x: 27, y: 21, blocking: true },
    { kind: 'lectern', x: 29, y: 21, blocking: true },
    { kind: 'target_board', x: 26, y: 22, blocking: true },
    { kind: 'target_board', x: 28, y: 22, blocking: true },
    { kind: 'statue_knight', x: 27, y: 24, blocking: true },
    { kind: 'dead_tree', x: 31, y: 26, blocking: true },

    // Biblioteca & Alquimia
    { kind: 'fern', x: 32, y: 8, blocking: true },
    { kind: 'fern', x: 36, y: 8, blocking: true },
    { kind: 'bookshelf', x: 34, y: 9, blocking: true },
    { kind: 'bookshelf', x: 35, y: 9, blocking: true },
    { kind: 'bookshelf', x: 34, y: 11, blocking: true },
    { kind: 'bookshelf', x: 35, y: 11, blocking: true },
    { kind: 'bookshelf', x: 34, y: 13, blocking: true },
    { kind: 'candelabra_table', x: 32, y: 13, blocking: true },
    { kind: 'depot_counter', x: 32, y: 16, blocking: true },
    { kind: 'deco_alchemy', x: 33, y: 16, blocking: true },
    { kind: 'deco_alchemy', x: 35, y: 17, blocking: true },

    // Passeio Central dos Ciprestes
    { kind: 'grate', x: 40, y: 12, blocking: false },

    // Grande Templo de Thais
    { kind: 'deco_treasure_hoard', x: 36, y: 20, blocking: true },
    { kind: 'deco_treasure_hoard', x: 37, y: 20, blocking: true },
    { kind: 'deco_treasure_hoard', x: 36, y: 21, blocking: true },
    { kind: 'lava_cauldron', x: 44, y: 21, blocking: true },
    { kind: 'banner_purple', x: 38, y: 22, blocking: false },
    { kind: 'banner_purple', x: 42, y: 22, blocking: false },
    { kind: 'shrine_pedestal', x: 35, y: 24, blocking: true },
    { kind: 'shrine_pedestal', x: 36, y: 24, blocking: true },
    { kind: 'deco_gold_chest', x: 37, y: 24, blocking: true },
    { kind: 'armillary', x: 33, y: 26, blocking: true },
    { kind: 'rune_cross', x: 40, y: 25, blocking: false },
    { kind: 'shrine_energy', x: 45, y: 24, blocking: true },
    { kind: 'shrine_earth', x: 47, y: 24, blocking: true },
    { kind: 'shrine_ice', x: 45, y: 26, blocking: true },
    { kind: 'shrine_fire', x: 47, y: 26, blocking: true },
    { kind: 'blood_altar', x: 49, y: 25, blocking: true },
    { kind: 'brazier', x: 49, y: 26, blocking: true },
    { kind: 'brazier', x: 39, y: 29, blocking: true },
    { kind: 'brazier', x: 41, y: 29, blocking: true },

    // Pátios Sul (Carroça & Jaulas)
    { kind: 'wagon', x: 34, y: 29, blocking: true },
    { kind: 'cart', x: 36, y: 29, blocking: true },
    { kind: 'depot_crate', x: 35, y: 29, blocking: true },
    { kind: 'flower_red', x: 37, y: 29, blocking: false },
    { kind: 'cage', x: 43, y: 29, blocking: true },
    { kind: 'barrel', x: 44, y: 29, blocking: true },
    { kind: 'cage', x: 46, y: 29, blocking: true },
    { kind: 'cage', x: 47, y: 29, blocking: true },
    { kind: 'bench', x: 46, y: 31, blocking: true },
    { kind: 'sign_post', x: 43, y: 31, blocking: false },

    // Lojas Leste & Pátio Verde
    { kind: 'blackboard', x: 48, y: 11, blocking: true },
    { kind: 'depot_counter', x: 49, y: 12, blocking: true },
    { kind: 'depot_counter', x: 49, y: 17, blocking: true },
    { kind: 'blackboard', x: 48, y: 17, blocking: true },
    { kind: 'barrel', x: 50, y: 21, blocking: true },
    { kind: 'rose_bush', x: 52, y: 21, blocking: true },
    { kind: 'cypress', x: 53, y: 22, blocking: true },
    { kind: 'candelabra_table', x: 55, y: 26, blocking: true },
    { kind: 'chair', x: 54, y: 26, blocking: true },
    { kind: 'barrel', x: 56, y: 13, blocking: true },
    { kind: 'depot_crate', x: 57, y: 13, blocking: true },
  );

  // Árvores e flores simétricas do Passeio dos Ciprestes
  for (let y = 8; y <= 18; y += 2) {
    props.push(
      { kind: 'cypress', x: 38, y, blocking: true },
      { kind: 'cypress', x: 42, y, blocking: true },
    );
    if (y + 1 <= 17) {
      props.push(
        { kind: y % 4 === 0 ? 'flower_red' : 'rose_bush', x: 38, y: y + 1, blocking: y % 4 !== 0 },
        { kind: y % 4 === 0 ? 'flower_red' : 'rose_bush', x: 42, y: y + 1, blocking: y % 4 !== 0 },
      );
    }
  }

  // Tochas de parede & avenida
  torches.push(
    { x: 10, y: 7 },
    { x: 15, y: 7 },
    { x: 20, y: 8 },
    { x: 24, y: 8 },
    { x: 31, y: 8 },
    { x: 36, y: 15 },
    { x: 38, y: 21 },
    { x: 42, y: 21 },
    { x: 46, y: 8 },
    { x: 54, y: 24 },
  );

  // NPCs funcionais integrados nos distritos autênticos de Thais
  npcs.push(
    {
      id: 'npc_anselmo',
      name: 'Irmão Anselmo',
      role: 'sage',
      title: 'Tarefas & Ranking',
      x: 40,
      y: 24,
      sprite: 'npc_teal',
      dir: 'down',
    },
    {
      id: 'npc_livia',
      name: 'Boticária Lívia',
      role: 'shop',
      title: 'Poções & Market',
      x: 33,
      y: 17,
      sprite: 'npc_emerald',
      dir: 'up',
    },
    {
      id: 'npc_baltazar',
      name: 'Mestre Baltazar',
      role: 'forge',
      title: 'Forja & Equipamentos',
      x: 49,
      y: 11,
      sprite: 'npc_gold',
      dir: 'down',
    },
  );

  // Dummies de treino na Arena dos Cavaleiros
  spawnPoints.push(
    { id: 'town_dummy_1', type: 'dummy', x: 25, y: 24 },
    { id: 'town_dummy_2', type: 'dummy', x: 25, y: 26 },
    { id: 'town_dummy_3', type: 'dummy', x: 29, y: 24 },
    { id: 'town_dummy_4', type: 'dummy', x: 29, y: 26 },
  );

  return {
    zoneId: 'town',
    floor,
    width: W,
    height: H,
    grid,
    props,
    torches,
    npcs,
    spawnPoints,
    entryPoint: { x: 40, y: 26 },
    stairsPoint: stairsPoints[0],
    stairsPoints,
  };
}

export const WorldMap = {
  get W(): number {
    return this.active.width;
  },

  get H(): number {
    return this.active.height;
  },

  get active(): GeneratedZoneMap {
    if (!currentMap) {
      currentMap = this.generateZoneMap('oasis', 0);
    }
    return currentMap;
  },

  loadZone(zoneId: ZoneId, floor: 0 | 1): GeneratedZoneMap {
    currentMap = this.generateZoneMap(zoneId, floor);
    return currentMap;
  },

  generateZoneMap(zoneId: ZoneId, floor: 0 | 1): GeneratedZoneMap {
    if (zoneId === 'town') {
      return buildThaisTownExact(floor);
    }

    const W = DEFAULT_W;
    const H = DEFAULT_H;
    const def = CONFIG.zones[zoneId];
    const baseTile: TileKind =
      def.floorTheme === 'ice'
        ? 'ice'
        : def.floorTheme === 'grass'
          ? 'grass'
          : def.floorTheme === 'sand'
            ? 'sand'
            : 'stone';
    const grid = createBlankGrid(baseTile, W, H);
    const props: MapProp[] = [];
    const torches: Array<{ x: number; y: number }> = [];
    const npcs: NpcEntity[] = [];
    const spawnPoints: SpawnPoint[] = [];
    let entryPoint = { x: 12, y: 11 };
    let stairsPoint: { x: number; y: number } | null = null;

    // Bordas externas
    for (let x = 0; x < W; x++) {
      grid[0][x] = 'wall';
      grid[H - 1][x] = 'wall';
    }
    for (let y = 0; y < H; y++) {
      grid[y][0] = 'wall';
      grid[y][W - 1] = 'wall';
    }

    if (zoneId === 'meadow') {
      setRect(grid, 1, 1, W - 2, H - 2, 'grass');
      setRect(grid, 10, 8, 15, 11, 'stone');
      const rocks = [
        [5, 4], [6, 4], [18, 5], [19, 5], [7, 14], [17, 14], [18, 14],
      ];
      for (const [rx, ry] of rocks) {
        props.push({ kind: 'rock', x: rx, y: ry, blocking: true });
      }
      props.push(
        { kind: 'palm', x: 4, y: 12, blocking: true },
        { kind: 'palm', x: 21, y: 10, blocking: true },
      );

      stairsPoint = { x: 22, y: 4 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[4, 5], [8, 4], [15, 4], [20, 7], [5, 15], [10, 16], [16, 16], [21, 15]]
        : [[4, 4], [8, 5], [13, 4], [20, 5], [22, 9], [4, 14], [9, 15], [14, 16], [20, 15], [16, 10]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `meadow_${floor}_${i}`,
          type: i % 3 === 2 ? 'rat' : 'tick',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'desert') {
      setRect(grid, 1, 1, W - 2, H - 2, 'sand');
      const walls = [
        [7, 5], [8, 5], [17, 5], [18, 5], [7, 13], [8, 13], [17, 14],
      ];
      for (const [wx, wy] of walls) grid[wy][wx] = 'wall';
      setRect(grid, 10, 9, 14, 11, 'stone');
      props.push(
        { kind: 'rock', x: 5, y: 9, blocking: true },
        { kind: 'rock', x: 20, y: 10, blocking: true },
        { kind: 'palm', x: 11, y: 5, blocking: true },
      );
      torches.push({ x: 10, y: 9 }, { x: 14, y: 9 });

      stairsPoint = { x: 22, y: 15 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[4, 4], [14, 4], [21, 5], [5, 15], [12, 16], [19, 16], [21, 12], [6, 10]]
        : [[4, 4], [10, 4], [15, 4], [21, 6], [4, 14], [10, 16], [15, 16], [20, 13], [18, 9], [6, 8]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `desert_${floor}_${i}`,
          type: floor === 1 && i === spCoords.length - 1 ? 'dragon' : i === 2 && floor === 0 ? 'rat' : 'scorpion',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'oasis') {
      setRect(grid, 1, 1, W - 2, H - 2, 'sand');

      for (let y = 1; y < H - 1; y++) {
        const ridgeX = Math.max(2, Math.min(8, Math.floor(8 - y * 0.28)));
        for (let x = 1; x <= ridgeX; x++) {
          grid[y][x] = x === ridgeX ? 'wall' : 'stone';
        }
      }
      setRect(grid, 18, 13, 23, 17, 'stone');
      grid[14][19] = 'wall';
      grid[16][22] = 'wall';

      props.push(
        { kind: 'palm', x: 10, y: 6, blocking: true },
        { kind: 'palm', x: 12, y: 4, blocking: true },
        { kind: 'rock', x: 15, y: 7, blocking: true },
        { kind: 'rock', x: 19, y: 7, blocking: true },
        { kind: 'rock', x: 15, y: 15, blocking: true },
      );

      stairsPoint = { x: 17, y: 7 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[11, 8], [14, 9], [16, 10], [20, 5], [22, 9], [11, 14], [14, 13], [19, 12]]
        : [[10, 5], [14, 5], [21, 4], [22, 8], [13, 10], [16, 12], [10, 15], [14, 16], [21, 15], [17, 14]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `oasis_${floor}_${i}`,
          type: i === 2 || (floor === 1 && i === spCoords.length - 1) ? 'dragon' : i % 4 === 3 ? 'scorpion' : 'mantis',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'ruins') {
      setRect(grid, 1, 1, W - 2, H - 2, 'stone');
      setRect(grid, 4, 4, 9, 8, 'sand');
      setRect(grid, 16, 11, 21, 15, 'sand');
      const pillars = [
        [6, 5], [12, 4], [18, 5], [7, 13], [13, 14], [19, 13], [12, 9],
      ];
      for (const [px, py] of pillars) grid[py][px] = 'wall';
      torches.push({ x: 11, y: 5 }, { x: 14, y: 13 }, { x: 5, y: 11 });
      props.push(
        { kind: 'rock', x: 15, y: 5, blocking: true },
        { kind: 'rock', x: 9, y: 14, blocking: true },
      );

      stairsPoint = { x: 22, y: 4 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 10, y: 10 };

      const spCoords = floor === 0
        ? [[4, 4], [9, 4], [16, 4], [21, 8], [4, 15], [10, 16], [17, 16], [21, 15]]
        : [[3, 3], [8, 4], [15, 4], [20, 6], [22, 10], [4, 14], [9, 16], [15, 16], [21, 15], [14, 10]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `ruins_${floor}_${i}`,
          type: i % 4 === 3 ? 'mantis' : 'spider',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'gs_cave') {
      setRect(grid, 1, 1, W - 2, H - 2, 'stone');
      setRect(grid, 4, 4, 8, 8, 'sand');
      setRect(grid, 17, 11, 22, 16, 'sand');
      const rocks = [
        [6, 6], [19, 13], [15, 6], [9, 14], [20, 7],
      ];
      for (const [rx, ry] of rocks) {
        props.push({ kind: 'rock', x: rx, y: ry, blocking: true });
      }
      torches.push({ x: 10, y: 9 }, { x: 14, y: 9 }, { x: 6, y: 12 }, { x: 19, y: 5 });

      stairsPoint = { x: 22, y: 4 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[4, 5], [8, 4], [15, 4], [21, 8], [5, 15], [10, 16], [17, 16], [21, 14]]
        : [[3, 4], [8, 3], [14, 4], [19, 5], [22, 10], [4, 14], [9, 16], [15, 16], [21, 15], [15, 10]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `gs_cave_${floor}_${i}`,
          type: 'giant_spider',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'dl_cave') {
      setRect(grid, 1, 1, W - 2, H - 2, 'sand');
      setRect(grid, 1, 1, 3, H - 2, 'stone');
      setRect(grid, 22, 1, W - 2, H - 2, 'stone');
      setRect(grid, 10, 9, 14, 11, 'stone');
      const walls = [
        [7, 5], [8, 5], [17, 5], [18, 5], [7, 14], [8, 14], [17, 14], [18, 14],
      ];
      for (const [wx, wy] of walls) grid[wy][wx] = 'wall';
      props.push(
        { kind: 'rock', x: 5, y: 10, blocking: true },
        { kind: 'rock', x: 20, y: 10, blocking: true },
      );
      torches.push({ x: 10, y: 9 }, { x: 14, y: 9 }, { x: 10, y: 11 }, { x: 14, y: 11 });

      stairsPoint = { x: 22, y: 5 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[4, 4], [12, 4], [21, 4], [5, 15], [12, 16], [20, 16], [21, 12], [6, 8]]
        : [[4, 4], [10, 4], [15, 4], [21, 7], [4, 15], [10, 16], [15, 16], [20, 13], [18, 9], [6, 8]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `dl_cave_${floor}_${i}`,
          type: 'dragon_lord',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'demon_cave') {
      setRect(grid, 1, 1, W - 2, H - 2, 'stone');
      setRect(grid, 9, 8, 16, 12, 'carpet');
      const pillars = [
        [6, 4], [6, 15], [19, 4], [19, 15], [9, 5], [16, 5], [9, 15], [16, 15],
      ];
      for (const [px, py] of pillars) grid[py][px] = 'wall';
      torches.push(
        { x: 9, y: 8 }, { x: 16, y: 8 }, { x: 9, y: 12 }, { x: 16, y: 12 },
        { x: 4, y: 4 }, { x: 21, y: 4 }, { x: 4, y: 15 }, { x: 21, y: 15 },
      );

      stairsPoint = { x: 12, y: 3 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 14 };

      const spCoords = floor === 0
        ? [[4, 6], [8, 3], [17, 3], [22, 6], [4, 12], [8, 16], [17, 16], [22, 12]]
        : [[3, 4], [8, 3], [17, 3], [22, 5], [3, 12], [8, 16], [17, 16], [22, 14], [13, 6], [13, 16]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `demon_cave_${floor}_${i}`,
          type: 'demon',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else if (zoneId === 'gruta_norte') {
      setRect(grid, 1, 1, W - 2, H - 2, 'ice');

      setRect(grid, 0, 4, 6, 14, 'pit');
      setRect(grid, 7, 6, 7, 12, 'pit');
      grid[4][6] = 'ice';
      grid[14][6] = 'ice';

      setRect(grid, 14, 2, 21, 7, 'ice_wall');
      setRect(grid, 15, 3, 20, 6, 'pit');
      grid[4][14] = 'pit';
      grid[5][14] = 'pit';
      grid[4][15] = 'pit';
      grid[5][15] = 'pit';

      setRect(grid, 22, 11, W - 1, H - 1, 'earth_wall');
      setRect(grid, 21, 13, 22, H - 1, 'earth_wall');
      setRect(grid, 20, 15, 21, H - 1, 'earth_wall');
      torches.push({ x: 20, y: 15 });

      props.push(
        { kind: 'brazier', x: 13, y: 8, blocking: true },
        { kind: 'grate', x: 7, y: 5, blocking: false },
      );

      stairsPoint = { x: 23, y: 3 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 10, y: 9 };

      const spCoords =
        floor === 0
          ? [[9, 12], [11, 12], [10, 14], [12, 14], [16, 10], [18, 13], [11, 4], [22, 7]]
          : [[8, 12], [11, 12], [10, 15], [13, 14], [17, 10], [19, 13], [11, 4], [22, 8], [16, 15], [13, 3]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `gruta_norte_${floor}_${i}`,
          type: floor === 1 && i === spCoords.length - 1 ? 'giant_spider' : 'skeleton',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    } else {
      setRect(grid, 1, 1, W - 2, H - 2, 'stone');
      setRect(grid, 10, 8, 15, 11, 'carpet');
      const pillars = [
        [6, 4], [6, 14], [19, 4], [19, 14], [10, 5], [15, 5], [10, 14], [15, 14],
      ];
      for (const [px, py] of pillars) grid[py][px] = 'wall';
      torches.push(
        { x: 9, y: 8 }, { x: 16, y: 8 }, { x: 9, y: 11 }, { x: 16, y: 11 },
        { x: 4, y: 4 }, { x: 21, y: 4 }, { x: 4, y: 15 }, { x: 21, y: 15 },
      );

      stairsPoint = { x: 12, y: 3 };
      props.push({ kind: 'stairs', x: stairsPoint.x, y: stairsPoint.y, blocking: false });
      entryPoint = { x: 12, y: 10 };

      const spCoords = floor === 0
        ? [[4, 6], [8, 3], [17, 3], [22, 6], [4, 12], [8, 16], [17, 16], [22, 12]]
        : [[3, 4], [8, 3], [17, 3], [22, 5], [3, 11], [8, 16], [17, 16], [22, 14], [13, 6], [13, 15]];
      spCoords.forEach(([sx, sy], i) => {
        spawnPoints.push({
          id: `catacomb_${floor}_${i}`,
          type: floor === 1 && i === spCoords.length - 2 ? 'dragon' : i % 4 === 3 ? 'spider' : 'skeleton',
          x: sx,
          y: sy,
          isSubBoss: floor === 1 && i === spCoords.length - 1,
        });
      });
    }

    const additionalCreatures: Partial<Record<ZoneId, MonsterKey[]>> = {
      meadow: ['goblin', 'snake', 'wasp'],
      desert: ['minotaur', 'orc', 'rotwom', 'slime', 'orc_shaman'],
      oasis: ['cyclops', 'dwarf_guard', 'ghoul'],
      ruins: ['kongra'],
      catacomb: ['banshee', 'beholder', 'demon_skeleton', 'vampire'],
      dl_cave: ['ancient_scarab'],
      demon_cave: ['hydra'],
    };
    const spawnCells: Partial<Record<ZoneId, Array<{ x: number; y: number }>>> = {
      meadow: [{ x: 3, y: 3 }, { x: 22, y: 3 }, { x: 3, y: 16 }],
      desert: [
        { x: 3, y: 3 }, { x: 22, y: 3 }, { x: 3, y: 16 }, { x: 22, y: 16 }, { x: 12, y: 3 },
      ],
      oasis: [{ x: 11, y: 3 }, { x: 23, y: 3 }, { x: 21, y: 16 }],
      ruins: [{ x: 5, y: 3 }],
      catacomb: [{ x: 3, y: 3 }, { x: 22, y: 3 }, { x: 3, y: 16 }, { x: 22, y: 16 }],
      dl_cave: [{ x: 4, y: 3 }],
      demon_cave: [{ x: 4, y: 3 }],
    };
    const newCreatures = additionalCreatures[zoneId] || [];
    const newCells = spawnCells[zoneId] || [];
    newCreatures.forEach((type, index) => {
      const cell = newCells[index];
      const tile = cell ? grid[cell.y]?.[cell.x] : undefined;
      if (!cell || !tile || ['wall', 'thais_wall', 'water', 'pit', 'ice_wall', 'earth_wall'].includes(tile)) return;
      if (props.some((prop) => prop.x === cell.x && prop.y === cell.y)) return;
      if (npcs.some((npc) => npc.x === cell.x && npc.y === cell.y)) return;
      if (spawnPoints.some((spawn) => spawn.x === cell.x && spawn.y === cell.y)) return;
      spawnPoints.push({
        id: `${zoneId}_${floor}_new_${type}`,
        type,
        x: cell.x,
        y: cell.y,
      });
    });

    return {
      zoneId,
      floor,
      width: W,
      height: H,
      grid,
      props,
      torches,
      npcs,
      spawnPoints,
      entryPoint,
      stairsPoint,
      stairsPoints: stairsPoint ? [stairsPoint] : [],
    };
  },

  isWalkable(x: number, y: number): boolean {
    const map = this.active;
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return false;
    const t = map.grid[y][x];
    if (
      t === 'wall' ||
      t === 'thais_wall' ||
      t === 'water' ||
      t === 'pit' ||
      t === 'ice_wall' ||
      t === 'earth_wall'
    ) {
      return false;
    }
    for (const pr of map.props) {
      if (pr.blocking && pr.x === x && pr.y === y) return false;
    }
    for (const npc of map.npcs) {
      if (npc.x === x && npc.y === y) return false;
    }
    return true;
  },

  getZoneLabel(zoneId: ZoneId, floor: 0 | 1 = 0): string {
    const z = CONFIG.zones[zoneId];
    if (!z) return 'Terras de Quimera';
    if (zoneId === 'town') return floor === 1 ? 'Thais · 2º Andar' : z.name;
    return `${z.name} · ${floor === 0 ? 'Térreo' : 'Subsolo'}`;
  },

  findPath(
    sx: number,
    sy: number,
    tx: number,
    ty: number,
    blockedSet: Set<number> | null = null,
  ): Array<{ x: number; y: number }> | null {
    const map = this.active;
    const w = map.width;
    const h = map.height;
    if (sx < 0 || sy < 0 || tx < 0 || ty < 0 || sx >= w || sy >= h || tx >= w || ty >= h) {
      return null;
    }
    if (sx === tx && sy === ty) return [];
    const queue: Array<[number, number]> = [[sx, sy]];
    const visited = new Uint8Array(w * h);
    const parent = new Int16Array(w * h).fill(-1);
    visited[sy * w + sx] = 1;

    const dirs = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];
    let found = false;

    while (queue.length > 0) {
      const [cx, cy] = queue.shift()!;
      if (cx === tx && cy === ty) {
        found = true;
        break;
      }
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!this.isWalkable(nx, ny)) continue;
        const idx = ny * w + nx;
        if (visited[idx]) continue;
        if (blockedSet && !(nx === tx && ny === ty) && blockedSet.has(idx)) continue;
        visited[idx] = 1;
        parent[idx] = cy * w + cx;
        queue.push([nx, ny]);
      }
    }

    if (!found) return null;
    const path: Array<{ x: number; y: number }> = [];
    let cur = ty * w + tx;
    const startIdx = sy * w + sx;
    while (cur !== startIdx && cur !== -1) {
      path.push({ x: cur % w, y: Math.floor(cur / w) });
      cur = parent[cur];
    }
    path.reverse();
    return path;
  },
};
