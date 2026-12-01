import {
  CONFIG,
  Direction,
  MagicEffectId,
  MissileSpriteId,
  MonsterKey,
  OUTFITS,
  VocationId,
} from './config';
import {
  MAGIC_EFFECT_APPEARANCES,
  MISSILE_APPEARANCE_BY_ID,
} from './data/missiles';
import { buildAllSvgIconUrls } from './svgIcons';

type SpriteSource = HTMLCanvasElement | HTMLImageElement;
type Pt = [number, number];

const cache = new Map<string, SpriteSource>();
const dataUrlCache = new Map<string, string>();
const listeners: Array<() => void> = [];
let initialized = false;

const S = 96; // Resolução vetorial para personagens, monstros, itens e magias
const T = 128; // Resolução vetorial para tiles e props do mapa

function makeCanvas(size = S): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return [c, ctx];
}

function poly(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 2.6,
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function shadowEllipse(ctx: CanvasRenderingContext2D, cx = 48, cy = 83, rx = 22, ry = 7) {
  ctx.save();
  const safeRx = Math.max(2, rx);
  ctx.translate(cx, cy);
  ctx.scale(1, Math.max(0.15, ry / safeRx));
  const g = ctx.createRadialGradient(0, 0, safeRx * 0.15, 0, 0, safeRx);
  g.addColorStop(0, 'rgba(6, 9, 16, 0.5)');
  g.addColorStop(0.7, 'rgba(6, 9, 16, 0.25)');
  g.addColorStop(1, 'rgba(6, 9, 16, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, safeRx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function mirrorPts(pts: Pt[], width = S): Pt[] {
  return pts.map(([x, y]) => [width - x, y]);
}

function radGrad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  hi: string,
  mid: string,
  lo: string,
): CanvasGradient {
  const g = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.28, Math.max(1, r * 0.08), cx, cy, Math.max(2, r));
  g.addColorStop(0, hi);
  g.addColorStop(0.52, mid);
  g.addColorStop(1, lo);
  return g;
}

function linGrad(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  c0: string,
  c1: string,
  c2?: string,
): CanvasGradient {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0, c0);
  if (c2) {
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c2);
  } else {
    g.addColorStop(1, c1);
  }
  return g;
}

function roundShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lw = 2.2,
  rot = 0,
) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================
// 1. HERÓI, NPCs & JOGADORES ONLINE (LOW-POLY 2D / 4 DIREÇÕES)
// ============================================================
interface HeroPalette {
  vocation: VocationId | 'npc';
  capeHi: string;
  capeMid: string;
  capeLo: string;
  steelHi: string;
  steelMid: string;
  steelLo: string;
  gold: string;
  skin: string;
  leather: string;
  gem: string;
  outline: string;
}

function makeHeroPal(
  capeHi: string,
  capeMid: string,
  capeLo: string,
  gem: string,
  vocation: VocationId | 'npc' = 'knight',
): HeroPalette {
  return {
    vocation,
    capeHi,
    capeMid,
    capeLo,
    steelHi: vocation === 'paladin' ? '#fef3c7' : vocation === 'sorcerer' ? '#f3e8ff' : vocation === 'druid' ? '#dcfce7' : '#f8fafc',
    steelMid: vocation === 'paladin' ? '#d9a441' : vocation === 'sorcerer' ? '#7c3aed' : vocation === 'druid' ? '#15803d' : '#94a3b8',
    steelLo: vocation === 'paladin' ? '#78350f' : vocation === 'sorcerer' ? '#3b0764' : vocation === 'druid' ? '#052e16' : '#334155',
    gold: '#fbbf24',
    skin: '#f6c89d',
    leather: '#6d3b1a',
    gem,
    outline: '#090c12',
  };
}

function drawHeroFrame(pal: HeroPalette, dir: 'down' | 'up' | 'left' | 'right', frame: 0 | 1 | 2): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const bob = frame === 0 ? 0 : -2.6;
  const stride = frame === 1 ? 5.2 : frame === 2 ? -5.2 : 0;

  if (dir === 'left') {
    ctx.save();
    ctx.translate(S, 0);
    ctx.scale(-1, 1);
    drawHeroRight(ctx, pal, bob, stride);
    ctx.restore();
    return c;
  }
  if (dir === 'right') {
    drawHeroRight(ctx, pal, bob, stride);
    return c;
  }
  if (dir === 'up') {
    drawHeroUp(ctx, pal, bob, stride);
    return c;
  }
  drawHeroDown(ctx, pal, bob, stride);
  return c;
}

function drawHeroDown(ctx: CanvasRenderingContext2D, p: HeroPalette, bob: number, stride: number) {
  const o = p.outline;
  const flare = stride * 0.45;
  const isMage = p.vocation === 'sorcerer' || p.vocation === 'druid';
  const isPala = p.vocation === 'paladin';

  // Capa animada com movimento e volume 2.5D
  ctx.beginPath();
  ctx.moveTo(29, 39 + bob);
  ctx.quadraticCurveTo(48, 35 + bob, 67, 39 + bob);
  ctx.quadraticCurveTo(76 + flare * 0.4, 58 + bob, 73 + flare * 0.6, 74 + bob);
  ctx.quadraticCurveTo(48, 80 + bob, 23 - flare * 0.6, 74 + bob);
  ctx.quadraticCurveTo(20 - flare * 0.4, 58 + bob, 29, 39 + bob);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, 24, 38 + bob, 72, 78 + bob, p.capeHi, p.capeMid, p.capeLo);
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Pernas & Botas arredondadas 3D
  const lLeg = linGrad(ctx, 34, 60 + bob, 45, 78 + bob, p.steelMid, p.steelLo);
  roundShape(ctx, 40, 70 + bob + stride * 0.35, 5.5, 9.5, lLeg, o, 2.2);
  roundShape(ctx, 56, 70 + bob - stride * 0.35, 5.5, 9.5, lLeg, o, 2.2);
  const bootG = linGrad(ctx, 34, 72 + bob, 46, 84 + bob, '#b46934', p.leather, '#3b1e0a');
  roundShape(ctx, 39.5, 78 + bob + stride * 0.55, 6.5, 5, bootG, o, 2.2);
  roundShape(ctx, 56.5, 78 + bob - stride * 0.55, 6.5, 5, bootG, o, 2.2);

  // Peitoral / Túnica 2.5D saturada
  ctx.beginPath();
  ctx.moveTo(31, 39 + bob);
  ctx.quadraticCurveTo(48, 35 + bob, 65, 39 + bob);
  ctx.quadraticCurveTo(67, 56 + bob, isMage ? 64 : 60, isMage ? 68 + bob : 63 + bob);
  ctx.quadraticCurveTo(48, isMage ? 71 + bob : 66 + bob, isMage ? 32 : 36, isMage ? 68 + bob : 63 + bob);
  ctx.quadraticCurveTo(29, 56 + bob, 31, 39 + bob);
  ctx.closePath();
  ctx.fillStyle = radGrad(ctx, 44, 46 + bob, 22, p.steelHi, p.steelMid, p.steelLo);
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Brilho metálico diagonal / ornamento + cinto dourado
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 43 + bob);
  ctx.quadraticCurveTo(44, 41 + bob, 50, 46 + bob);
  ctx.stroke();
  roundShape(ctx, 48, 60 + bob, 13.5, 3.6, linGrad(ctx, 35, 58 + bob, 61, 63 + bob, '#fef08a', p.gold, '#92400e'), o, 1.8);
  roundShape(ctx, 48, 60 + bob, 3.3, 3.3, p.gem, o, 1.4);

  // Ombreiras esculpidas
  roundShape(ctx, 28, 42 + bob, 7.5, 6.2, radGrad(ctx, 27, 40 + bob, 9, '#fef08a', p.capeHi, p.capeLo), o, 2.2, -0.25);
  roundShape(ctx, 68, 42 + bob, 7.5, 6.2, radGrad(ctx, 67, 40 + bob, 9, '#fef08a', p.capeHi, p.capeLo), o, 2.2, 0.25);

  // Arma por Vocação
  const swY = bob - stride * 0.35;
  if (isMage) {
    // Cajado Arcano (Sorcerer) ou Cajado da Natureza (Druid)
    ctx.strokeStyle = o;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(20, 18 + swY);
    ctx.lineTo(22, 68 + swY);
    ctx.stroke();
    ctx.strokeStyle = p.vocation === 'druid' ? '#a16207' : '#6d28d9';
    ctx.lineWidth = 3;
    ctx.stroke();
    roundShape(ctx, 19.5, 16 + swY, 6.8, 6.8, radGrad(ctx, 17, 13 + swY, 8, '#ffffff', p.gem, p.capeLo), '#fbbf24', 1.8);
    // Orbe mágico na mão direita
    roundShape(ctx, 74, 52 + bob + stride * 0.25, 7, 7, radGrad(ctx, 72, 49 + bob, 8, '#ffffff', p.gem, p.capeLo), '#fbbf24', 1.6);
  } else if (isPala) {
    // Arco Recurvo Sagrado + Aljava dourada
    ctx.strokeStyle = o;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, 42 + swY, 17, Math.PI * 0.65, Math.PI * 1.45);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 26 + swY);
    ctx.lineTo(18, 58 + swY);
    ctx.stroke();
    // Escudo leve / broquel dourado
    roundShape(ctx, 73, 52 + bob + stride * 0.25, 6.5, 9, radGrad(ctx, 71, 49 + bob, 9, '#fef9c3', '#fbbf24', '#92400e'), o, 2);
  } else {
    // Espada rúnica 3D + Escudo heráldico
    ctx.beginPath();
    ctx.moveTo(18, 17 + swY);
    ctx.lineTo(23, 21 + swY);
    ctx.lineTo(24, 50 + swY);
    ctx.lineTo(17, 50 + swY);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 16, 18 + swY, 25, 50 + swY, '#ffffff', '#e2e8f0', '#94a3b8');
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.strokeStyle = p.gem;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(20.5, 24 + swY);
    ctx.lineTo(20.5, 47 + swY);
    ctx.stroke();
    roundShape(ctx, 20.5, 51 + swY, 8.5, 2.6, linGrad(ctx, 12, 49 + swY, 29, 53 + swY, '#fef08a', p.gold, '#92400e'), o, 1.8);
    roundShape(ctx, 20.5, 57 + swY, 2.6, 4.5, p.leather, o, 1.6);

    const shY = bob + stride * 0.3;
    ctx.beginPath();
    ctx.moveTo(64, 41 + shY);
    ctx.quadraticCurveTo(73, 39 + shY, 83, 41 + shY);
    ctx.quadraticCurveTo(83, 58 + shY, 73.5, 69 + shY);
    ctx.quadraticCurveTo(64, 58 + shY, 64, 41 + shY);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 64, 40 + shY, 83, 68 + shY, '#f8fafc', '#94a3b8', '#334155');
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    roundShape(ctx, 73.5, 52 + shY, 6.2, 8.5, radGrad(ctx, 72, 49 + shY, 9, '#e0f2fe', p.gem, '#0f172a'), '#fbbf24', 1.5);
    roundShape(ctx, 73.5, 52 + shY, 2.6, 3.2, '#fef08a');
  }

  // Cabeça / Elmo / Capuz / Chapéu Arcano
  if (p.vocation === 'sorcerer') {
    // Chapéu pontudo arcano com faixa dourada
    poly(ctx, [[27, 25 + bob], [69, 25 + bob], [48, 3 + bob]], linGrad(ctx, 30, 5 + bob, 64, 25 + bob, p.capeHi, p.capeMid, p.capeLo), o, 2.4);
    roundShape(ctx, 48, 25 + bob, 20, 4.5, linGrad(ctx, 28, 22 + bob, 68, 28 + bob, '#fde047', '#d97706', '#78350f'), o, 2);
  } else if (p.vocation === 'druid') {
    // Capuz silvestre com folhas/galhos dourados
    roundShape(ctx, 48, 27 + bob, 16.5, 14, radGrad(ctx, 43, 21 + bob, 18, p.capeHi, p.capeMid, p.capeLo), o, 2.4);
    poly(ctx, [[34, 18 + bob], [28, 7 + bob], [38, 12 + bob]], '#a3e635', o, 1.8);
    poly(ctx, [[62, 18 + bob], [68, 7 + bob], [58, 12 + bob]], '#a3e635', o, 1.8);
  } else if (p.vocation === 'paladin') {
    // Capuz de caçador real com pena dourada
    roundShape(ctx, 48, 27 + bob, 16, 13.5, radGrad(ctx, 43, 21 + bob, 18, p.capeHi, p.capeMid, p.capeLo), o, 2.4);
    poly(ctx, [[52, 16 + bob], [62, 5 + bob], [59, 17 + bob]], '#fef08a', o, 1.8);
  } else {
    // Penacho de cavaleiro + elmo esférico 3D
    ctx.beginPath();
    ctx.moveTo(41, 17 + bob);
    ctx.quadraticCurveTo(47, 3 + bob, 57, 9 + bob);
    ctx.quadraticCurveTo(60, 15 + bob, 53, 19 + bob);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 41, 6 + bob, 58, 19 + bob, '#ffffff', p.capeHi, p.capeLo);
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    roundShape(ctx, 48, 28 + bob, 16, 13.5, radGrad(ctx, 43, 22 + bob, 18, '#ffffff', p.steelMid, '#334155'), o, 2.5);
  }

  // Rosto & Viseira
  roundShape(ctx, 48, 31.5 + bob, 10.5, 6.2, linGrad(ctx, 38, 27 + bob, 58, 36 + bob, '#fde4c8', p.skin, '#c88c5b'), o, 1.8);
  roundShape(ctx, 43.5, 31.5 + bob, 1.8, 2.2, '#0f172a');
  roundShape(ctx, 52.5, 31.5 + bob, 1.8, 2.2, '#0f172a');
  if (p.vocation === 'knight' || p.vocation === 'npc') {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(48, 23 + bob);
    ctx.lineTo(48, 34 + bob);
    ctx.stroke();
  }
}

function drawHeroUp(ctx: CanvasRenderingContext2D, p: HeroPalette, bob: number, stride: number) {
  const o = p.outline;
  const flare = stride * 0.55;
  const bootG = linGrad(ctx, 34, 64 + bob, 46, 82 + bob, '#b46934', p.leather, '#3b1e0a');
  roundShape(ctx, 40, 74 + bob - stride * 0.45, 6, 8, bootG, o, 2.2);
  roundShape(ctx, 56, 74 + bob + stride * 0.45, 6, 8, bootG, o, 2.2);

  // Arma / Aljava nas costas
  if (p.vocation === 'paladin') {
    poly(ctx, [[64, 24 + bob], [74, 24 + bob], [70, 56 + bob], [60, 56 + bob]], '#92400e', o, 2);
    roundShape(ctx, 68, 22 + bob, 6, 3, '#fef08a', o, 1.5);
  } else if (p.vocation === 'sorcerer' || p.vocation === 'druid') {
    ctx.strokeStyle = o;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(74, 16 + bob);
    ctx.lineTo(74, 58 + bob);
    ctx.stroke();
    roundShape(ctx, 74, 16 + bob, 5.5, 5.5, p.gem, '#fbbf24', 1.6);
  } else {
    ctx.beginPath();
    ctx.moveTo(71, 18 + bob);
    ctx.lineTo(77, 16 + bob);
    ctx.lineTo(79, 52 + bob);
    ctx.lineTo(71, 52 + bob);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 70, 17 + bob, 79, 52 + bob, '#ffffff', p.steelMid, p.steelLo);
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    roundShape(ctx, 75, 51 + bob, 8, 2.5, p.gold, o, 1.8);
  }

  // Capa volumétrica animada nas costas
  ctx.beginPath();
  ctx.moveTo(27, 38 + bob);
  ctx.quadraticCurveTo(48, 34 + bob, 69, 38 + bob);
  ctx.quadraticCurveTo(76 + flare * 0.4, 58 + bob, 73 + flare * 0.6, 74 + bob);
  ctx.quadraticCurveTo(48, 80 + bob, 23 - flare * 0.6, 74 + bob);
  ctx.quadraticCurveTo(20 - flare * 0.4, 58 + bob, 27, 38 + bob);
  ctx.closePath();
  ctx.fillStyle = radGrad(ctx, 42, 46 + bob, 28, p.capeHi, p.capeMid, p.capeLo);
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  if (p.vocation === 'sorcerer') {
    poly(ctx, [[27, 25 + bob], [69, 25 + bob], [48, 3 + bob]], linGrad(ctx, 30, 5 + bob, 64, 25 + bob, p.capeHi, p.capeMid, p.capeLo), o, 2.4);
  } else {
    roundShape(ctx, 48, 28 + bob, 16, 13.5, radGrad(ctx, 43, 23 + bob, 18, p.capeHi, p.capeMid, p.capeLo), o, 2.5);
    roundShape(ctx, 48, 15 + bob, 6.5, 9, linGrad(ctx, 42, 7 + bob, 54, 24 + bob, '#ffffff', p.capeHi, p.capeLo), o, 2.2);
  }
}

function drawHeroRight(ctx: CanvasRenderingContext2D, p: HeroPalette, bob: number, stride: number) {
  const o = p.outline;
  const isMage = p.vocation === 'sorcerer' || p.vocation === 'druid';
  const isPala = p.vocation === 'paladin';

  // Capa flutuante animada
  ctx.beginPath();
  ctx.moveTo(22, 39 + bob);
  ctx.quadraticCurveTo(36, 37 + bob, 41, 44 + bob);
  ctx.quadraticCurveTo(40, 62 + bob, 36 - stride * 0.35, 74 + bob);
  ctx.quadraticCurveTo(21 - stride * 0.5, 72 + bob, 15 - stride * 0.6, 65 + bob);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, 18, 39 + bob, 38, 72 + bob, p.capeHi, p.capeMid, p.capeLo);
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Pernas em passada 3D
  const bootG = linGrad(ctx, 35, 62 + bob, 58, 82 + bob, p.steelMid, p.leather, '#2e1607');
  roundShape(ctx, 42 - stride * 0.8, 72 + bob, 5.8, 9.5, bootG, o, 2.2, 0.12);
  roundShape(ctx, 53 + stride * 0.8, 72 + bob, 5.8, 9.5, bootG, o, 2.2, -0.12);

  // Peitoral perfil
  roundShape(ctx, 47, 50 + bob, 12.5, 13.5, radGrad(ctx, 50, 44 + bob, 16, p.steelHi, p.steelMid, p.steelLo), o, 2.4);
  roundShape(ctx, 47, 59 + bob, 11.5, 3, linGrad(ctx, 36, 57 + bob, 58, 62 + bob, '#fef08a', p.gold, '#92400e'), o, 1.8);

  const sw = stride * 0.45;
  if (isMage) {
    ctx.strokeStyle = o;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(56, 55 + bob);
    ctx.lineTo(79, 25 + bob + sw);
    ctx.stroke();
    ctx.strokeStyle = p.vocation === 'druid' ? '#a16207' : '#7c3aed';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    roundShape(ctx, 80, 24 + bob + sw, 6.2, 6.2, radGrad(ctx, 78, 22 + bob + sw, 7, '#ffffff', p.gem, p.capeLo), '#fbbf24', 1.6);
  } else if (isPala) {
    ctx.strokeStyle = o;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(58, 48 + bob, 14, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 48 + bob);
    ctx.lineTo(84, 48 + bob + sw * 0.4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(56, 46 + bob);
    ctx.lineTo(87, 36 + bob + sw);
    ctx.lineTo(89, 41 + bob + sw);
    ctx.lineTo(58, 52 + bob);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 56, 36 + bob, 88, 52 + bob, '#ffffff', '#e2e8f0', '#94a3b8');
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    roundShape(ctx, 56, 48 + bob, 3.2, 7.5, p.gold, o, 1.8, -0.15);
    roundShape(ctx, 44, 53 + bob, 8.2, 12.5, radGrad(ctx, 46, 48 + bob, 13, '#e0f2fe', p.gem, '#0f172a'), '#fbbf24', 2);
    roundShape(ctx, 45, 53 + bob, 3, 4.5, '#fef08a');
  }

  // Cabeça perfil
  if (p.vocation === 'sorcerer') {
    poly(ctx, [[32, 24 + bob], [66, 24 + bob], [44, 4 + bob]], linGrad(ctx, 32, 4 + bob, 64, 24 + bob, p.capeHi, p.capeMid, p.capeLo), o, 2.2);
  } else {
    ctx.beginPath();
    ctx.moveTo(33, 18 + bob);
    ctx.quadraticCurveTo(38, 6 + bob, 52, 10 + bob);
    ctx.quadraticCurveTo(54, 17 + bob, 46, 20 + bob);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, 33, 8 + bob, 52, 20 + bob, '#ffffff', p.capeHi, p.capeLo);
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  roundShape(ctx, 48, 28 + bob, 14.5, 13, radGrad(ctx, 50, 22 + bob, 16, p.steelHi, p.steelMid, p.steelLo), o, 2.4);
  roundShape(ctx, 54.5, 31 + bob, 6.2, 5, p.skin, o, 1.6);
  roundShape(ctx, 56.8, 30.8 + bob, 1.6, 2, '#0f172a');
}

// ============================================================
// 2. MONSTROS & DRAGÃO EM 2.5D VOLUMÉTRICO (ESTILO 3D PRÉ-RENDERIZADO)
// ============================================================
type MonsterSpriteKind = 'mantis' | 'spider' | 'scorpion' | 'skeleton' | 'tick' | 'rat' | 'dragon' | 'dummy';

function drawDragonScene(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  dir: Direction,
  timeSec: number,
  isBoss = false,
) {
  const s = size / 96;
  const flap = Math.sin(timeSec * 5.8);
  const tipWave = Math.sin(timeSec * 5.8 - 0.75);
  const tailSway = Math.sin(timeSec * 3.6);
  const hoverLift = Math.sin(timeSec * 5.8 - 1.1) * 5.5 - 12; // Flutua acima do chão

  const scHi = isBoss ? '#fbbf24' : '#f87171';
  const scMid = isBoss ? '#b91c1c' : '#dc2626';
  const scLo = isBoss ? '#450a0a' : '#7f1d1d';
  const wingHi = isBoss ? '#f59e0b' : '#fb923c';
  const wingLo = isBoss ? '#450a0a' : '#6b1212';
  const hornCol = isBoss ? '#fef08a' : '#fcd34d';
  const o = '#0b0e16';

  ctx.save();
  ctx.translate(cx, cy + hoverLift * s);
  if (dir === 'left') ctx.scale(-s, s);
  else ctx.scale(s, s);

  const drawWing = (side: -1 | 1) => {
    const sx = side * 10;
    const sy = -4;
    const elbowX = side * (28 + flap * 3.5);
    const elbowY = -20 - flap * 14;
    const tipX = side * (46 - Math.abs(flap) * 4);
    const tipY = -12 - flap * 20 - tipWave * 6;
    const innerX = side * 24;
    const innerY = 12 - flap * 5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(side * 18, sy - 14 - flap * 8, elbowX, elbowY);
    ctx.quadraticCurveTo(side * 39, elbowY - 4 - tipWave * 5, tipX, tipY);
    ctx.quadraticCurveTo(side * 38, innerY - 4, side * 32, innerY + 3);
    ctx.quadraticCurveTo(side * 24, innerY - 3, innerX, innerY);
    ctx.quadraticCurveTo(side * 16, sy + 10, sx, sy + 6);
    ctx.closePath();

    const wg = ctx.createLinearGradient(sx, sy - 10, tipX, tipY + 20);
    wg.addColorStop(0, wingHi);
    wg.addColorStop(0.5, scMid);
    wg.addColorStop(1, wingLo);
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Nervuras ósseas das asas articuladas
    ctx.strokeStyle = hornCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(tipX, tipY);
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(side * 32, innerY + 2);
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(innerX, innerY);
    ctx.stroke();
    ctx.restore();
  };

  // Asas articuladas atrás do corpo (ou nas laterais)
  drawWing(-1);
  drawWing(1);

  // Cauda sinuosa com espinhos
  ctx.beginPath();
  ctx.moveTo(-4, 14);
  ctx.quadraticCurveTo(-18 + tailSway * 5, 25, -31 + tailSway * 8, 19);
  ctx.quadraticCurveTo(-24 + tailSway * 6, 30, -2, 21);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, -30, 14, 0, 26, scMid, scLo);
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2;
  ctx.stroke();
  poly(ctx, [[-34 + tailSway * 8, 14], [-27 + tailSway * 8, 19], [-32 + tailSway * 8, 25]], hornCol, o, 1.6);

  // Corpo escamado 3D + barriga blindada dourada
  roundShape(ctx, 0, 4, 15, 18, radGrad(ctx, -4, -3, 20, scHi, scMid, scLo), o, 2.4);
  roundShape(ctx, 0, 7, 9, 13, linGrad(ctx, 0, -5, 0, 20, '#fef08a', '#f59e0b', '#92400e'), o, 1.6);
  // Patas dianteiras com garras
  roundShape(ctx, -11, 14, 4.5, 6.5, radGrad(ctx, -12, 12, 6, scHi, scMid, scLo), o, 2, 0.3);
  roundShape(ctx, 11, 14, 4.5, 6.5, radGrad(ctx, 10, 12, 6, scHi, scMid, scLo), o, 2, -0.3);

  // Pescoço & Cabeça de Dragão orientada conforme direção
  const headShiftX = dir === 'right' ? 6 : 0;
  const headY = dir === 'up' ? -19 : -15;
  // Chifres curvados dourados
  ctx.strokeStyle = o;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-6 + headShiftX, headY - 4);
  ctx.quadraticCurveTo(-14 + headShiftX, headY - 16, -18 + headShiftX, headY - 19);
  ctx.moveTo(6 + headShiftX, headY - 4);
  ctx.quadraticCurveTo(14 + headShiftX, headY - 16, 18 + headShiftX, headY - 19);
  ctx.stroke();
  ctx.strokeStyle = hornCol;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  roundShape(ctx, headShiftX, headY, 11.5, 9.5, radGrad(ctx, headShiftX - 3, headY - 4, 13, scHi, scMid, scLo), o, 2.4);
  if (dir !== 'up') {
    // Focinho & presas
    roundShape(ctx, headShiftX + (dir === 'right' ? 5 : 0), headY + 4, 7.5, 5.2, radGrad(ctx, headShiftX, headY + 2, 8, scHi, scMid, scLo), o, 2);
    // Olhos incandescentes
    roundShape(ctx, headShiftX - 4.2, headY - 1.5, 2.3, 1.8, '#fef08a', o, 1.1);
    roundShape(ctx, headShiftX + 4.2, headY - 1.5, 2.3, 1.8, '#fef08a', o, 1.1);
    // Brilho de brasa nas narinas
    roundShape(ctx, headShiftX - 2.2 + (dir === 'right' ? 5 : 0), headY + 4.5, 1.4, 1.4, '#fb923c');
    roundShape(ctx, headShiftX + 2.2 + (dir === 'right' ? 5 : 0), headY + 4.5, 1.4, 1.4, '#fb923c');
  }

  ctx.restore();
}

function drawPolyMonster(
  kind: MonsterSpriteKind,
  dir: 'down' | 'up' | 'left' | 'right',
  frame: 0 | 1 | 2,
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  if (kind === 'dragon') {
    const phase = frame === 0 ? 0.15 : frame === 1 ? 0.45 : 0.82;
    drawDragonScene(ctx, 48, 56, S * 0.96, dir, phase, false);
    return c;
  }

  const o = '#080b10';
  const bob = frame === 0 ? 0 : -2.5;
  const legSwing = frame === 1 ? 4 : frame === 2 ? -4 : 0;

  if (dir === 'left') {
    ctx.save();
    ctx.translate(S, 0);
    ctx.scale(-1, 1);
    drawMonsterInternal(ctx, kind, 'right', bob, legSwing, o);
    ctx.restore();
    return c;
  }
  drawMonsterInternal(ctx, kind, dir, bob, legSwing, o);
  return c;
}

function drawMonsterInternal(
  ctx: CanvasRenderingContext2D,
  kind: Exclude<MonsterSpriteKind, 'dragon'>,
  dir: 'down' | 'up' | 'right',
  bob: number,
  swing: number,
  o: string,
) {
  if (kind === 'mantis') {
    const sideShift = dir === 'right' ? 5 : 0;
    // Pernas articuladas
    ctx.strokeStyle = o;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(36, 56 + bob); ctx.lineTo(21, 63 + swing); ctx.lineTo(25, 79 + swing);
    ctx.moveTo(60, 56 + bob); ctx.lineTo(75, 63 - swing); ctx.lineTo(71, 79 - swing);
    ctx.stroke();
    ctx.strokeStyle = '#65a30d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Abdômen & tórax com brilho quitinoso 3D
    roundShape(ctx, 48, 61 + bob, 16, 14, radGrad(ctx, 43, 55 + bob, 18, '#d9f99d', '#65a30d', '#365314'), o, 2.4);
    roundShape(ctx, 48, 42 + bob, 10.5, 11, radGrad(ctx, 44, 37 + bob, 12, '#ecfccb', '#84cc16', '#3f6212'), o, 2.4);

    // Garras foice âmbar com gradiente metálico
    const clawG = linGrad(ctx, 14, 26 + bob, 32, 52 + bob, '#fef08a', '#f59e0b', '#92400e');
    poly(ctx, [[37, 36 + bob], [16, 26 + bob - swing * 0.4], [11, 46 + bob], [21, 52 + bob], [26, 38 + bob]], clawG, o, 2.4);
    poly(ctx, [[59, 36 + bob], [80, 26 + bob + swing * 0.4], [85, 46 + bob], [75, 52 + bob], [70, 38 + bob]], clawG, o, 2.4);

    // Cabeça + antenas + olhos rubi
    ctx.strokeStyle = '#4d7c0f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(39 + sideShift, 19 + bob); ctx.quadraticCurveTo(30, 8 + bob, 25, 8 + bob);
    ctx.moveTo(57 + sideShift, 19 + bob); ctx.quadraticCurveTo(66, 8 + bob, 71, 8 + bob);
    ctx.stroke();
    roundShape(ctx, 48 + sideShift, 26 + bob, 12.5, 9, radGrad(ctx, 44 + sideShift, 22 + bob, 13, '#ecfccb', '#a3e635', '#4d7c0f'), o, 2.4);
    if (dir !== 'up') {
      roundShape(ctx, 41 + sideShift, 25 + bob, 3.2, 3.2, radGrad(ctx, 40 + sideShift, 24 + bob, 4, '#fecaca', '#ef4444', '#7f1d1d'), o, 1.4);
      roundShape(ctx, 55 + sideShift, 25 + bob, 3.2, 3.2, radGrad(ctx, 54 + sideShift, 24 + bob, 4, '#fecaca', '#ef4444', '#7f1d1d'), o, 1.4);
    }
    return;
  }

  if (kind === 'spider') {
    const legPairs: Array<[Pt, Pt, Pt]> = [
      [[32, 42], [14, 24 + swing], [10, 44 + swing]],
      [[30, 48], [10, 44 - swing], [8, 66 - swing]],
      [[32, 54], [14, 62 + swing], [14, 80 + swing]],
      [[36, 58], [22, 72 - swing], [26, 84 - swing]],
    ];
    for (const [a, b, c] of legPairs) {
      ctx.strokeStyle = o; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1] + bob); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 2.6; ctx.stroke();
      const ma = mirrorPts([a, b, c]);
      ctx.strokeStyle = o; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(ma[0][0], ma[0][1] + bob); ctx.lineTo(ma[1][0], ma[1][1]); ctx.lineTo(ma[2][0], ma[2][1]); ctx.stroke();
      ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 2.6; ctx.stroke();
    }
    roundShape(ctx, 48, 36 + bob, 19.5, 19, radGrad(ctx, 41, 27 + bob, 22, '#a78bfa', '#4c1d95', '#1e1b4b'), o, 2.6);
    poly(ctx, [[43, 27 + bob], [53, 27 + bob], [48, 35 + bob], [53, 43 + bob], [43, 43 + bob], [48, 35 + bob]], '#f43f5e', o, 1.5);
    roundShape(ctx, 48, 56 + bob, 11.5, 9.5, radGrad(ctx, 44, 52 + bob, 13, '#6d28d9', '#312e81', '#0f172a'), o, 2.4);
    if (dir !== 'up') {
      roundShape(ctx, 43, 57 + bob, 2.6, 2.6, '#ef4444', o, 1.2);
      roundShape(ctx, 53, 57 + bob, 2.6, 2.6, '#ef4444', o, 1.2);
      poly(ctx, [[42, 63 + bob], [45, 63 + bob], [43.5, 70 + bob]], '#f8fafc', o, 1.3);
      poly(ctx, [[51, 63 + bob], [54, 63 + bob], [52.5, 70 + bob]], '#f8fafc', o, 1.3);
    }
    return;
  }

  if (kind === 'scorpion') {
    for (let i = 0; i < 3; i++) {
      const y0 = 46 + i * 7 + bob;
      const s = i % 2 === 0 ? swing : -swing;
      ctx.strokeStyle = o; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(34, y0); ctx.lineTo(18, y0 + 5 + s); ctx.lineTo(15, y0 + 13 + s); ctx.stroke();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = o; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(62, y0); ctx.lineTo(78, y0 + 5 - s); ctx.lineTo(81, y0 + 13 - s); ctx.stroke();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.4; ctx.stroke();
    }
    const clawG = radGrad(ctx, 20, 27 + bob, 12, '#fef08a', '#f59e0b', '#92400e');
    poly(ctx, [[34, 46 + bob], [19, 34 + bob], [14, 21 + bob], [25, 24 + bob], [26, 36 + bob]], clawG, o, 2.4);
    poly(ctx, [[62, 46 + bob], [77, 34 + bob], [82, 21 + bob], [71, 24 + bob], [70, 36 + bob]], clawG, o, 2.4);
    roundShape(ctx, 48, 55 + bob, 14.5, 16, radGrad(ctx, 43, 47 + bob, 18, '#fef08a', '#d97706', '#78350f'), o, 2.5);
    // Cauda curvada 3D
    ctx.strokeStyle = o; ctx.lineWidth = 9.5;
    ctx.beginPath(); ctx.moveTo(48, 43 + bob); ctx.quadraticCurveTo(58, 22 + bob, 48, 13 + bob); ctx.stroke();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.stroke();
    roundShape(ctx, 52, 13 + bob, 6.5, 5, radGrad(ctx, 50, 11 + bob, 7, '#bbf7d0', '#22c55e', '#14532d'), o, 2, -0.4);
    if (dir !== 'up') {
      roundShape(ctx, 43, 57 + bob, 2, 2, '#0f172a');
      roundShape(ctx, 53, 57 + bob, 2, 2, '#0f172a');
    }
    return;
  }

  if (kind === 'skeleton') {
    const boneG = linGrad(ctx, 36, 36 + bob, 60, 80 + bob, '#ffffff', '#cbd5e1', '#64748b');
    roundShape(ctx, 41, 70 + bob + strideShift(swing), 4, 10, boneG, o, 2);
    roundShape(ctx, 55, 70 + bob - strideShift(swing), 4, 10, boneG, o, 2);
    roundShape(ctx, 48, 49 + bob, 13, 12.5, radGrad(ctx, 44, 43 + bob, 15, '#ffffff', '#cbd5e1', '#475569'), o, 2.4);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(40, 45 + bob); ctx.lineTo(56, 45 + bob);
    ctx.moveTo(41, 51 + bob); ctx.lineTo(55, 51 + bob);
    ctx.stroke();

    // Espada antiga + escudo carmesim
    poly(ctx, [[16, 20 + bob], [23, 15 + bob], [26, 50 + bob], [19, 50 + bob]], linGrad(ctx, 16, 15 + bob, 26, 50 + bob, '#f8fafc', '#94a3b8', '#475569'), o, 2.2);
    roundShape(ctx, 22, 50 + bob, 7.5, 2.5, '#fbbf24', o, 1.8);
    roundShape(ctx, 73, 55 + bob, 8.5, 13, radGrad(ctx, 71, 49 + bob, 13, '#fca5a5', '#991b1b', '#450a0a'), '#fbbf24', 2);

    // Crânio 3D + coroa dourada
    roundShape(ctx, 48, 26 + bob, 13.5, 11.5, radGrad(ctx, 43, 21 + bob, 15, '#ffffff', '#e2e8f0', '#64748b'), o, 2.4);
    poly(ctx, [[38, 10 + bob], [44, 16 + bob], [48, 8 + bob], [52, 16 + bob], [58, 10 + bob], [59, 17 + bob], [37, 17 + bob]], '#fbbf24', o, 2);
    if (dir !== 'up') {
      roundShape(ctx, 42.5, 25 + bob, 3, 3.2, '#38bdf8', o, 1.4);
      roundShape(ctx, 53.5, 25 + bob, 3, 3.2, '#38bdf8', o, 1.4);
    }
    return;
  }

  if (kind === 'tick') {
    for (let i = 0; i < 3; i++) {
      const y0 = 42 + i * 9 + bob;
      const s = i % 2 === 0 ? swing : -swing;
      ctx.strokeStyle = o; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(32, y0); ctx.lineTo(15, y0 + 6 + s); ctx.stroke();
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = o; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(64, y0); ctx.lineTo(81, y0 + 6 - s); ctx.stroke();
      ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 2.6; ctx.stroke();
    }
    roundShape(ctx, 48, 47 + bob, 22, 23, radGrad(ctx, 40, 36 + bob, 25, '#93c5fd', '#2563eb', '#1e3a8a'), o, 2.8);
    roundShape(ctx, 48, 36 + bob, 8, 6, '#bae6fd');
    if (dir !== 'up') {
      roundShape(ctx, 42.5, 58 + bob, 2.5, 2.5, '#f43f5e', o, 1.2);
      roundShape(ctx, 53.5, 58 + bob, 2.5, 2.5, '#f43f5e', o, 1.2);
    }
    return;
  }

  if (kind === 'rat') {
    ctx.strokeStyle = o; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(48, 63 + bob); ctx.quadraticCurveTo(68, 70 + bob, 82, 58 + bob); ctx.stroke();
    ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 2.4; ctx.stroke();

    roundShape(ctx, 35, 30 + bob, 6.5, 7, radGrad(ctx, 34, 28 + bob, 7, '#fbcfe8', '#f472b6', '#be185d'), o, 2.2);
    roundShape(ctx, 61, 30 + bob, 6.5, 7, radGrad(ctx, 60, 28 + bob, 7, '#fbcfe8', '#f472b6', '#be185d'), o, 2.2);
    roundShape(ctx, 48, 52 + bob, 20, 17, radGrad(ctx, 42, 43 + bob, 22, '#e8b382', '#9a5b32', '#522c13'), o, 2.6);
    if (dir !== 'up') {
      roundShape(ctx, 42, 46 + bob, 2.2, 2.2, '#090c12');
      roundShape(ctx, 54, 46 + bob, 2.2, 2.2, '#090c12');
      roundShape(ctx, 48, 54 + bob, 3.2, 2.4, '#fb7185', o, 1.4);
    }
    return;
  }

  // Boneco de Treino (dummy 3D)
  roundShape(ctx, 48, 69, 5.5, 13, linGrad(ctx, 42, 56, 54, 82, '#a16207', '#78350f', '#451a03'), o, 2.4);
  roundShape(ctx, 48, 42, 27, 4.2, linGrad(ctx, 21, 38, 75, 46, '#b45309', '#78350f'), o, 2.4);
  roundShape(ctx, 48, 48, 14, 14.5, radGrad(ctx, 43, 41, 17, '#fef08a', '#eab308', '#a16207'), o, 2.6);
  roundShape(ctx, 48, 48, 5.5, 5.5, '#ef4444', '#ffffff', 1.6);
  roundShape(ctx, 48, 22, 11.5, 11, radGrad(ctx, 44, 17, 13, '#fef08a', '#facc15', '#a16207'), o, 2.4);
  roundShape(ctx, 43.5, 21, 2, 2, '#dc2626');
  roundShape(ctx, 52.5, 21, 2, 2, '#dc2626');
}

function strideShift(swing: number): number {
  return swing * 0.55;
}

// ============================================================
// 3. ITENS & EQUIPAMENTOS (96x96 HIGH-CONTRAST LOW-POLY)
// ============================================================
const ITEM_MATS: Record<string, { hi: string; mid: string; lo: string; trim: string; gem: string }> = {
  leather: { hi: '#c98246', mid: '#925424', lo: '#572d0e', trim: '#fbbf24', gem: '#38bdf8' },
  iron:    { hi: '#e2e8f0', mid: '#94a3b8', lo: '#475569', trim: '#fbbf24', gem: '#38bdf8' },
  albino:  { hi: '#ffffff', mid: '#cbd5e1', lo: '#64748b', trim: '#38bdf8', gem: '#0ea5e9' },
  gold:    { hi: '#fef08a', mid: '#f59e0b', lo: '#92400e', trim: '#ef4444', gem: '#ef4444' },
  wood:    { hi: '#d97706', mid: '#92400e', lo: '#451a03', trim: '#cbd5e1', gem: '#34d399' },
  fire:    { hi: '#fef08a', mid: '#f97316', lo: '#b91c1c', trim: '#fbbf24', gem: '#ffffff' },
  demon:   { hi: '#fca5a5', mid: '#dc2626', lo: '#7f1d1d', trim: '#fbbf24', gem: '#fef08a' },
  haste:   { hi: '#fef9c3', mid: '#eab308', lo: '#a16207', trim: '#ffffff', gem: '#38bdf8' },
};

function drawEquipIcon(kind: string, matKey: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const m = ITEM_MATS[matKey] || ITEM_MATS.iron;
  const o = '#080b10';

  if (kind === 'helmet') {
    poly(ctx, [[41, 10], [55, 10], [59, 24], [37, 24]], m.trim, o, 3.2);
    poly(ctx, [[22, 26], [74, 26], [80, 52], [72, 82], [58, 82], [55, 56], [41, 56], [38, 82], [24, 82], [16, 52]], m.mid, o, 3.4);
    poly(ctx, [[24, 28], [48, 28], [48, 48], [18, 48]], m.hi);
    poly(ctx, [[48, 28], [72, 28], [78, 48], [48, 48]], m.lo);
    poly(ctx, [[34, 42], [62, 42], [58, 52], [52, 52], [52, 74], [44, 74], [44, 52], [38, 52]], '#090d16', o, 2.4);
    poly(ctx, [[44, 24], [52, 24], [54, 38], [42, 38]], m.trim, o, 2);
  } else if (kind === 'armor') {
    poly(ctx, [[10, 22], [32, 14], [48, 22], [64, 14], [86, 22], [82, 48], [72, 48], [70, 82], [26, 82], [24, 48], [14, 48]], m.mid, o, 3.4);
    poly(ctx, [[12, 23], [32, 16], [48, 24], [48, 79], [28, 79], [25, 45], [15, 45]], m.hi);
    poly(ctx, [[48, 24], [64, 16], [84, 23], [80, 45], [70, 45], [68, 79], [48, 79]], m.lo);
    // Gola e fivela brilhante
    poly(ctx, [[36, 17], [60, 17], [54, 28], [42, 28]], '#0b0f18', o, 2.6);
    poly(ctx, [[27, 62], [69, 62], [69, 71], [27, 71]], m.trim, o, 2.4);
    poly(ctx, [[43, 35], [53, 35], [48, 48]], m.gem, o, 2);
  } else if (kind === 'legs') {
    poly(ctx, [[22, 16], [74, 16], [78, 82], [55, 82], [48, 48], [41, 82], [18, 82]], m.mid, o, 3.4);
    poly(ctx, [[24, 24], [48, 24], [48, 46], [40, 80], [20, 80]], m.hi);
    poly(ctx, [[48, 24], [72, 24], [76, 80], [56, 80], [48, 46]], m.lo);
    poly(ctx, [[21, 15], [75, 15], [75, 25], [21, 25]], m.trim, o, 2.8);
    poly(ctx, [[44, 16], [52, 16], [50, 24], [46, 24]], m.gem);
  } else if (kind === 'boots') {
    const drawSingleBoot = (ox: number) => {
      poly(ctx, [[ox + 4, 24], [ox + 26, 24], [ox + 26, 56], [ox + 36, 63], [ox + 36, 78], [ox + 2, 78]], m.mid, o, 3.2);
      poly(ctx, [[ox + 6, 26], [ox + 18, 26], [ox + 18, 66], [ox + 5, 66]], m.hi);
      poly(ctx, [[ox + 2, 71], [ox + 36, 71], [ox + 36, 79], [ox + 2, 79]], m.lo, o, 2.4);
      if (matKey === 'haste') {
        poly(ctx, [[ox + 2, 34], [ox - 8, 24], [ox - 4, 42], [ox + 4, 44]], '#ffffff', o, 2);
      }
    };
    drawSingleBoot(10);
    drawSingleBoot(52);
  } else if (kind === 'sword') {
    // Espada grande diagonal para máxima leitura
    poly(ctx, [[78, 10], [86, 10], [86, 18], [40, 64], [32, 56]], m.hi, o, 3.4);
    poly(ctx, [[86, 10], [86, 18], [40, 64], [36, 60]], m.mid);
    // Guarda dourada
    poly(ctx, [[20, 44], [52, 76], [46, 82], [14, 50]], m.trim, o, 3.2);
    // Cabo e pomo
    poly(ctx, [[27, 63], [33, 69], [20, 82], [14, 76]], '#572d0e', o, 3);
    poly(ctx, [[12, 75], [21, 84], [15, 88], [8, 81]], m.gem, o, 2.6);
  } else if (kind === 'shield') {
    poly(ctx, [[18, 16], [78, 16], [76, 56], [48, 84], [20, 56]], m.trim, o, 3.6);
    poly(ctx, [[24, 22], [72, 22], [70, 53], [48, 76], [26, 53]], m.mid, o, 2.4);
    poly(ctx, [[25, 23], [48, 23], [48, 75], [27, 52]], m.hi);
    poly(ctx, [[48, 23], [71, 23], [69, 52], [48, 75]], m.lo);
    poly(ctx, [[48, 32], [58, 46], [48, 62], [38, 46]], m.gem, o, 2.6);
  } else if (kind === 'ring') {
    poly(ctx, [[48, 26], [72, 42], [72, 66], [48, 82], [24, 66], [24, 42]], m.trim, o, 3.6);
    poly(ctx, [[48, 38], [60, 48], [60, 61], [48, 70], [36, 61], [36, 48]], '#0b0d12', o, 3);
    poly(ctx, [[48, 12], [62, 24], [48, 37], [34, 24]], m.hi, o, 3.2);
    poly(ctx, [[48, 15], [57, 24], [48, 33], [39, 24]], m.gem);
  } else if (kind === 'amulet') {
    poly(ctx, [[26, 14], [70, 14], [62, 48], [48, 56], [34, 48]], 'transparent', m.trim, 4);
    ctx.beginPath();
    ctx.moveTo(26, 18); ctx.lineTo(48, 48); ctx.lineTo(70, 18);
    ctx.strokeStyle = o; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = m.trim; ctx.lineWidth = 3.5; ctx.stroke();
    poly(ctx, [[48, 40], [68, 58], [48, 82], [28, 58]], m.trim, o, 3.4);
    poly(ctx, [[48, 46], [60, 58], [48, 74], [36, 58]], m.hi, o, 2.2);
    poly(ctx, [[48, 50], [55, 58], [48, 68], [41, 58]], m.gem);
  } else if (kind === 'backpack') {
    poly(ctx, [[22, 24], [74, 24], [78, 78], [70, 84], [26, 84], [18, 78]], m.mid, o, 3.4);
    poly(ctx, [[20, 22], [76, 22], [74, 48], [48, 56], [22, 48]], m.hi, o, 3);
    poly(ctx, [[30, 56], [66, 56], [66, 78], [30, 78]], m.lo, o, 2.6);
    poly(ctx, [[43, 46], [53, 46], [53, 56], [43, 56]], m.trim, o, 2.2);
  } else if (kind === 'ammo') {
    poly(ctx, [[32, 34], [64, 30], [58, 84], [38, 84]], '#6d3b1a', o, 3.2);
    poly(ctx, [[34, 14], [42, 14], [46, 34], [38, 34]], m.trim, o, 2.4);
    poly(ctx, [[48, 10], [56, 10], [54, 32], [46, 32]], m.hi, o, 2.4);
    poly(ctx, [[60, 16], [68, 16], [62, 34], [54, 34]], m.gem, o, 2.4);
  }

  return c;
}

function drawPotionIcon(hi: string, mid: string, lo: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const o = '#080b10';
  // Rolha e gargalo
  poly(ctx, [[39, 10], [57, 10], [55, 22], [41, 22]], '#b45309', o, 3);
  poly(ctx, [[34, 21], [62, 21], [60, 28], [55, 28], [55, 38], [41, 38], [41, 28], [36, 28]], '#cbd5e1', o, 3);
  // Corpo do frasco facetado
  poly(ctx, [[38, 36], [58, 36], [76, 56], [72, 78], [58, 84], [38, 84], [24, 78], [20, 56]], '#e2e8f0', o, 3.6);
  // Líquido vibrante preenchendo o frasco
  poly(ctx, [[27, 53], [69, 53], [73, 58], [69, 75], [56, 81], [40, 81], [27, 75], [23, 58]], mid, o, 2.2);
  poly(ctx, [[27, 54], [48, 54], [48, 80], [40, 80], [27, 74], [24, 58]], hi);
  poly(ctx, [[48, 54], [69, 54], [72, 58], [68, 74], [56, 80], [48, 80]], lo);
  // Brilho de vidro
  poly(ctx, [[31, 56], [37, 56], [35, 70], [29, 68]], '#ffffff');
  return c;
}

function drawLootIcon(kind: 'gold' | 'stone' | 'claw' | 'tail' | 'silk' | 'skull'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const o = '#080b10';

  if (kind === 'gold') {
    const coin = (cx: number, cy: number) => {
      poly(ctx, [[cx - 18, cy - 10], [cx, cy - 20], [cx + 18, cy - 10], [cx + 18, cy + 10], [cx, cy + 20], [cx - 18, cy + 10]], '#f59e0b', o, 3.2);
      poly(ctx, [[cx - 14, cy - 8], [cx, cy - 16], [cx + 14, cy - 8], [cx, cy + 16], [cx - 14, cy + 8]], '#fde047');
      poly(ctx, [[cx - 4, cy - 7], [cx + 4, cy - 7], [cx + 4, cy + 7], [cx - 4, cy + 7]], '#b45309');
    };
    coin(58, 38);
    coin(36, 56);
    coin(58, 64);
  } else if (kind === 'stone') {
    // Cristal de Forja azul celeste
    poly(ctx, [[48, 12], [72, 34], [66, 74], [48, 84], [30, 74], [24, 34]], '#0284c7', o, 3.6);
    poly(ctx, [[48, 14], [70, 35], [48, 52], [26, 35]], '#7dd3fc');
    poly(ctx, [[26, 35], [48, 52], [48, 82], [31, 72]], '#38bdf8');
    poly(ctx, [[48, 32], [58, 48], [48, 66], [38, 48]], '#ffffff');
  } else if (kind === 'claw') {
    poly(ctx, [[64, 14], [76, 18], [62, 54], [40, 82], [24, 72], [42, 48]], '#84cc16', o, 3.4);
    poly(ctx, [[64, 16], [73, 20], [58, 52], [36, 76], [28, 71]], '#bef264');
    poly(ctx, [[22, 68], [42, 82], [32, 86], [16, 76]], '#b45309', o, 2.8);
  } else if (kind === 'tail') {
    poly(ctx, [[22, 74], [34, 50], [56, 36], [74, 22], [78, 36], [56, 56], [36, 80]], '#d97706', o, 3.4);
    poly(ctx, [[66, 22], [80, 12], [84, 30], [72, 34]], '#4ade80', o, 3);
  } else if (kind === 'silk') {
    poly(ctx, [[20, 26], [54, 18], [76, 38], [72, 72], [38, 78], [18, 58]], '#e2e8f0', o, 3.4);
    poly(ctx, [[24, 30], [52, 22], [68, 40], [42, 68], [22, 56]], '#ffffff');
    poly(ctx, [[34, 36], [62, 46], [52, 66], [30, 56]], '#94a3b8');
  } else {
    // skull
    poly(ctx, [[26, 20], [70, 20], [76, 46], [64, 64], [60, 80], [36, 80], [32, 64], [20, 46]], '#f1f5f9', o, 3.6);
    poly(ctx, [[28, 22], [48, 22], [48, 52], [24, 45]], '#ffffff');
    poly(ctx, [[30, 40], [44, 40], [42, 54], [32, 54]], '#0f172a');
    poly(ctx, [[52, 40], [66, 40], [64, 54], [54, 54]], '#0f172a');
    poly(ctx, [[45, 56], [51, 56], [48, 65]], '#334155');
  }
  return c;
}

// ============================================================
// 4. ÍCONES DE MAGIA LOW-POLY (F1–F10)
// ============================================================
function drawSpellIcon(slot: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const o = '#07090e';

  // Fundo medalhão facetado
  poly(ctx, [[6, 6], [90, 6], [90, 90], [6, 90]], '#151926', '#2b3246', 4);
  poly(ctx, [[8, 8], [88, 8], [48, 48], [8, 48]], '#1d2436');

  if (slot === 'f1' || slot === 'f2') {
    const col = slot === 'f1' ? '#34d399' : '#fbbf24';
    const hi = slot === 'f1' ? '#a7f3d0' : '#fef08a';
    poly(ctx, [[40, 16], [56, 16], [56, 40], [80, 40], [80, 56], [56, 56], [56, 80], [40, 80], [40, 56], [16, 56], [16, 40], [40, 40]], col, o, 3.2);
    poly(ctx, [[43, 19], [53, 19], [53, 43], [77, 43], [77, 48], [48, 48], [48, 77], [43, 77]], hi);
  } else if (slot === 'f3' || slot === 'f5' || slot === 'f10') {
    const col = slot === 'f10' ? '#fbbf24' : slot === 'f5' ? '#f87171' : '#38bdf8';
    poly(ctx, [[48, 12], [82, 36], [68, 80], [28, 80], [14, 36]], col, o, 3.2);
    poly(ctx, [[48, 22], [68, 42], [48, 70], [28, 42]], '#ffffff', o, 2.4);
  } else if (slot === 'f4') {
    poly(ctx, [[76, 16], [42, 48], [62, 50], [20, 82], [42, 48], [26, 44]], '#38bdf8', o, 3.2);
    poly(ctx, [[70, 20], [46, 46], [58, 48], [28, 76]], '#e0f2fe');
  } else if (slot === 'f6') {
    poly(ctx, [[26, 18], [70, 18], [76, 48], [60, 78], [36, 78], [20, 48]], '#a855f7', o, 3.4);
    poly(ctx, [[32, 38], [44, 38], [40, 52], [32, 52]], '#090c12');
    poly(ctx, [[52, 38], [64, 38], [64, 52], [56, 52]], '#090c12');
  } else if (slot === 'f7') {
    poly(ctx, [[48, 14], [74, 44], [68, 76], [48, 84], [28, 76], [22, 44]], '#f97316', o, 3.4);
    poly(ctx, [[48, 28], [64, 52], [48, 76], [32, 52]], '#fde047');
  } else if (slot === 'f8') {
    poly(ctx, [[16, 62], [52, 22], [80, 20], [60, 48], [74, 54], [38, 78]], '#38bdf8', o, 3.2);
    poly(ctx, [[28, 60], [56, 30], [72, 26], [52, 52]], '#ffffff');
  } else {
    // f9 Aegis
    poly(ctx, [[22, 18], [74, 18], [72, 56], [48, 82], [24, 56]], '#3b82f6', o, 3.4);
    poly(ctx, [[30, 26], [66, 26], [64, 52], [48, 70], [32, 52]], '#93c5fd');
  }
  return c;
}

// ============================================================
// 5. TILES & PROPS ESTILIZADOS 2.5D (128x128: pedrinhas, rachaduras, tufos de grama)
// ============================================================
function drawTilePoly(
  kind: 'sand' | 'grass',
  colors: [string, string, string, string],
  seed: number,
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  const grid = 4;
  const step = T / grid;
  const pts: Pt[][] = [];
  for (let y = 0; y <= grid; y++) {
    pts[y] = [];
    for (let x = 0; x <= grid; x++) {
      const edge = x === 0 || y === 0 || x === grid || y === grid;
      const jx = edge ? 0 : (((x * 37 + y * 53 + seed * 19) % 13) - 6) * 1.6;
      const jy = edge ? 0 : (((x * 29 + y * 41 + seed * 23) % 13) - 6) * 1.6;
      pts[y][x] = [x * step + jx, y * step + jy];
    }
  }
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const idx1 = (x * 3 + y * 5 + seed) % 4;
      const idx2 = (x * 5 + y * 3 + seed + 1) % 4;
      const p00 = pts[y][x];
      const p10 = pts[y][x + 1];
      const p01 = pts[y + 1][x];
      const p11 = pts[y + 1][x + 1];
      poly(ctx, [p00, p10, p11], colors[idx1], colors[idx1], 0.8);
      poly(ctx, [p00, p11, p01], colors[idx2], colors[idx2], 0.8);
    }
  }

  // Detalhes de variação orgânica por variante
  if (kind === 'sand') {
    // Ondulações sutis de duna
    ctx.strokeStyle = 'rgba(138, 97, 36, 0.24)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const ry = 26 + ((seed * 31 + i * 52) % 76);
      const rx = 14 + ((seed * 17 + i * 29) % 24);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 28, ry - 7, rx + 56, ry + 2);
      ctx.stroke();
    }
    // Pedrinhas na areia
    const pebCount = 3 + (seed % 3);
    for (let i = 0; i < pebCount; i++) {
      const px = 18 + ((seed * 47 + i * 31) % 92);
      const py = 18 + ((seed * 23 + i * 43) % 92);
      poly(ctx, [[px - 4, py + 2], [px - 1, py - 3], [px + 5, py - 1], [px + 3, py + 4]], '#a88446', '#6b4f21', 1.4);
      poly(ctx, [[px - 3, py + 1], [px, py - 2], [px + 3, py - 1]], '#f5e1a8');
    }
    // Pequenas rachaduras secas na variante 2 e 3
    if (seed >= 2) {
      const cx = 36 + (seed * 19) % 44;
      const cy = 34 + (seed * 27) % 48;
      ctx.strokeStyle = 'rgba(104, 68, 22, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 12, cy + 8);
      ctx.lineTo(cx + 22, cy + 5);
      ctx.moveTo(cx + 12, cy + 8);
      ctx.lineTo(cx + 16, cy + 19);
      ctx.stroke();
    }
  } else {
    // Tufos de grama estilizados (tufos de grama + folhinhas claras)
    const tuftCount = 3 + (seed % 3);
    for (let i = 0; i < tuftCount; i++) {
      const tx = 18 + ((seed * 37 + i * 41) % 90);
      const ty = 24 + ((seed * 53 + i * 33) % 86);
      // Sombra do tufo
      ctx.fillStyle = 'rgba(18, 40, 14, 0.35)';
      ctx.beginPath();
      ctx.ellipse(tx, ty + 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      poly(ctx, [[tx - 6, ty + 2], [tx - 9, ty - 8], [tx - 2, ty - 2]], '#74b856', '#214218', 1.4);
      poly(ctx, [[tx - 2, ty + 2], [tx, ty - 11], [tx + 3, ty + 2]], '#8fd669', '#214218', 1.4);
      poly(ctx, [[tx + 2, ty + 2], [tx + 8, ty - 7], [tx + 6, ty + 2]], '#65a349', '#214218', 1.4);
    }
    // Pedrinha ou florzinha sutil
    if (seed % 2 === 0) {
      const fx = 28 + (seed * 29) % 68;
      const fy = 26 + (seed * 37) % 72;
      poly(ctx, [[fx - 3, fy], [fx, fy - 3], [fx + 3, fy], [fx, fy + 3]], '#fef08a', '#713f12', 1.1);
    } else {
      const px = 32 + (seed * 41) % 64;
      const py = 30 + (seed * 19) % 68;
      poly(ctx, [[px - 4, py + 1], [px, py - 3], [px + 5, py], [px + 2, py + 4]], '#94a3b8', '#334155', 1.4);
    }
  }

  return c;
}

function drawStoneTilePoly(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  ctx.fillStyle = '#1c202c';
  ctx.fillRect(0, 0, T, T);
  const slabs =
    variant % 2 === 0
      ? [
          [4, 4, 58, 58, '#475066', '#616c87'],
          [66, 4, 58, 58, '#3f475b', '#56617a'],
          [4, 66, 74, 58, '#414a5e', '#5a6580'],
          [82, 66, 42, 58, '#495268', '#636e8a'],
        ]
      : [
          [4, 4, 74, 58, '#434c61', '#5c6782'],
          [82, 4, 42, 58, '#4a5369', '#646f8a'],
          [4, 66, 58, 58, '#3e4659', '#556078'],
          [66, 66, 58, 58, '#475066', '#606b85'],
        ];
  for (const s of slabs) {
    const x = s[0] as number;
    const y = s[1] as number;
    const w = s[2] as number;
    const h = s[3] as number;
    const base = s[4] as string;
    const hi = s[5] as string;
    poly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], base, '#141822', 2.2);
    poly(ctx, [[x + 2, y + 2], [x + w - 2, y + 2], [x + w - 6, y + 9], [x + 6, y + 9]], hi);
    // Sombra inferior chanfrada da laje
    poly(ctx, [[x + 4, y + h - 6], [x + w - 4, y + h - 6], [x + w - 2, y + h - 2], [x + 2, y + h - 2]], '#2c3344');
  }

  // Rachaduras sutis e pedrinhas nas lajes
  ctx.strokeStyle = '#191e2b';
  ctx.lineWidth = 1.6;
  const rx = 20 + (variant * 27) % 64;
  const ry = 22 + (variant * 19) % 58;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + 12, ry + 10);
  ctx.lineTo(rx + 24, ry + 7);
  ctx.moveTo(rx + 12, ry + 10);
  ctx.lineTo(rx + 10, ry + 22);
  ctx.stroke();

  if (variant >= 2) {
    // Pedrinha ou musgo sutil nas frestas
    const mx = 62 + ((variant * 13) % 24);
    const my = 60 + ((variant * 11) % 20);
    poly(ctx, [[mx - 4, my], [mx, my - 3], [mx + 5, my + 1], [mx + 1, my + 4]], '#64748b', '#1e293b', 1.2);
  }
  return c;
}

function drawCarpetTilePoly(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  poly(ctx, [[0, 0], [T, 0], [T, T], [0, T]], '#7f1d1d');
  poly(ctx, [[8, 8], [T - 8, 8], [T - 8, T - 8], [8, T - 8]], '#991b1b', '#d97706', 3);
  poly(ctx, [[64, 24], [104, 64], [64, 104], [24, 64]], '#b91c1c', '#fbbf24', 2);
  poly(ctx, [[64, 42], [86, 64], [64, 86], [42, 64]], '#dc2626', '#fef08a', 1.5);
  return c;
}

function drawWallTilePoly(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  const o = '#0b0f18';
  // Topo arredondado 2.5D iluminado
  ctx.beginPath();
  ctx.roundRect(4, 4, 120, 64, 14);
  ctx.fillStyle = linGrad(ctx, 4, 4, 124, 68, '#94a3b8', '#64748b', '#475569');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Face frontal sombreada 3D
  ctx.beginPath();
  ctx.roundRect(4, 56, 120, 68, [4, 4, 14, 14]);
  ctx.fillStyle = linGrad(ctx, 4, 56, 4, 124, '#334155', '#1e293b', '#0f172a');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  return c;
}

function drawPropPalmPoly(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  const o = '#0a0f14';
  shadowEllipse(ctx, 66, 114, 34, 11);

  // Tronco curvado volumétrico 3D
  ctx.beginPath();
  ctx.moveTo(57, 110);
  ctx.quadraticCurveTo(50, 78, 59, 44);
  ctx.lineTo(71, 44);
  ctx.quadraticCurveTo(64, 78, 74, 110);
  ctx.closePath();
  ctx.fillStyle = linGrad(ctx, 52, 44, 74, 110, '#d97706', '#92400e', '#451a03');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Anéis suaves no tronco
  ctx.strokeStyle = 'rgba(69, 26, 3, 0.55)';
  ctx.lineWidth = 1.8;
  for (let y = 56; y <= 98; y += 11) {
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.quadraticCurveTo(64, y + 3, 70, y);
    ctx.stroke();
  }

  // Folhas arredondadas e volumétricas (camada sombreada + camada iluminada)
  const fronds: Array<[number, number, number, number, string, string]> = [
    [64, 44, 14, 32, '#15803d', '#22c55e'],
    [64, 44, 114, 36, '#166534', '#16a34a'],
    [64, 44, 22, 16, '#22c55e', '#86efac'],
    [64, 44, 106, 16, '#16a34a', '#4ade80'],
    [64, 44, 64, 10, '#22c55e', '#86efac'],
    [64, 44, 44, 66, '#16a34a', '#4ade80'],
    [64, 44, 86, 66, '#15803d', '#22c55e'],
  ];
  for (const [sx, sy, ex, ey, lo, hi] of fronds) {
    const mx = (sx + ex) * 0.5;
    const my = Math.min(sy, ey) - 10;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my - 8, ex, ey);
    ctx.quadraticCurveTo(mx, my + 10, sx, sy + 4);
    ctx.closePath();
    ctx.fillStyle = linGrad(ctx, sx, sy, ex, ey, hi, lo);
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Cocos 3D no centro
  roundShape(ctx, 59, 46, 5, 5, radGrad(ctx, 58, 44, 5, '#b45309', '#78350f', '#451a03'), o, 1.6);
  roundShape(ctx, 68, 47, 5, 5, radGrad(ctx, 67, 45, 5, '#b45309', '#78350f', '#451a03'), o, 1.6);
  return c;
}

function drawPropRockPoly(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  const o = '#0b1018';
  shadowEllipse(ctx, 66, 106, 44, 14);

  // Pedra arredondada principal com volume 3D
  ctx.beginPath();
  ctx.moveTo(22, 86);
  ctx.bezierCurveTo(18, 52, 42, 28, 66, 30);
  ctx.bezierCurveTo(94, 32, 110, 56, 106, 86);
  ctx.bezierCurveTo(96, 104, 34, 104, 22, 86);
  ctx.closePath();
  ctx.fillStyle = radGrad(ctx, 52, 46, 48, '#cbd5e1', '#64748b', '#1e293b');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Pedra menor encaixada ao lado
  roundShape(ctx, 88, 86, 18, 12, radGrad(ctx, 84, 81, 18, '#94a3b8', '#475569', '#1e293b'), o, 2.2, -0.2);

  // Brilho suave no topo arredondado
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(38, 48);
  ctx.quadraticCurveTo(58, 34, 80, 42);
  ctx.stroke();
  return c;
}

function drawStairsPoly(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(T);
  const o = '#090d16';
  ctx.beginPath();
  ctx.roundRect(12, 12, 104, 104, 16);
  ctx.fillStyle = radGrad(ctx, 64, 64, 62, '#1e293b', '#0f172a', '#020617');
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const y = 22 + i * 21;
    ctx.beginPath();
    ctx.roundRect(22, y, 84, 17, 6);
    ctx.fillStyle = linGrad(ctx, 22, y, 22, y + 17, i % 2 === 0 ? '#64748b' : '#475569', '#1e293b');
    ctx.fill();
    ctx.strokeStyle = o;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  roundShape(ctx, 64, 64, 10, 10, radGrad(ctx, 61, 61, 12, '#e0f2fe', '#38bdf8', '#0284c7'), o, 2);
  return c;
}

function drawGoldenChestSprite(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(S);
  const o = '#0b0a08';
  shadowEllipse(ctx, 48, 82, 30, 10);

  // Base em madeira nobre e ferro forjado dourado 2.5D
  ctx.beginPath();
  ctx.roundRect(18, 44, 60, 34, 6);
  ctx.fillStyle = linGrad(ctx, 18, 44, 78, 78, '#b45309', '#78350f', '#451a03');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Tampa abaulada dourada 2.5D
  ctx.beginPath();
  ctx.moveTo(16, 46);
  ctx.quadraticCurveTo(48, 18, 80, 46);
  ctx.lineTo(78, 52);
  ctx.lineTo(18, 52);
  ctx.closePath();
  ctx.fillStyle = radGrad(ctx, 42, 32, 36, '#fef9c3', '#f59e0b', '#92400e');
  ctx.fill();
  ctx.strokeStyle = o;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Cintas douradas e fecho com gema rubi
  ctx.fillStyle = linGrad(ctx, 25, 28, 33, 78, '#fef08a', '#d97706', '#78350f');
  ctx.fillRect(25, 35, 7, 42);
  ctx.fillRect(64, 35, 7, 42);
  ctx.strokeStyle = o;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(25, 35, 7, 42);
  ctx.strokeRect(64, 35, 7, 42);

  roundShape(ctx, 48, 51, 7, 8, linGrad(ctx, 41, 43, 55, 59, '#fef08a', '#f59e0b', '#92400e'), o, 2);
  roundShape(ctx, 48, 51, 3, 3.5, '#ef4444');
  return c;
}

// ============================================================
// REGISTRO & EXPORTAÇÃO
// ============================================================
function registerHero(
  prefix: string,
  capeHi: string,
  capeMid: string,
  capeLo: string,
  gem: string,
  vocation: VocationId | 'npc' = 'knight',
) {
  const pal = makeHeroPal(capeHi, capeMid, capeLo, gem, vocation);
  for (const dir of ['down', 'up', 'left', 'right'] as const) {
    for (const f of [0, 1, 2] as const) {
      cache.set(`${prefix}_${dir}_${f}`, drawHeroFrame(pal, dir, f));
    }
  }
}

function registerMonster(kind: MonsterSpriteKind) {
  for (const dir of ['down', 'up', 'left', 'right'] as const) {
    for (const f of [0, 1, 2] as const) {
      cache.set(`${kind}_${dir}_${f}`, drawPolyMonster(kind, dir, f));
    }
  }
}

const realSpriteKeys = new Set<string>();
const TINT_DIRS: Direction[] = ['up', 'right', 'down', 'left'];
const monsterAssetUrls = import.meta.glob<string>('../../monster/*/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});
const mountAssetUrls = import.meta.glob<string>('../../Mounts/*/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});
const magicEffectAssetUrls = import.meta.glob<string>([
  '../../all sprites/efeitos magia/png/Appearances_000[0-8].png',
  '../../all sprites/efeitos magia/png/Appearances_0029.png',
  '../../all sprites/efeitos magia/png/Appearances_003[0-5].png',
  '../../all sprites/efeitos magia/png/Appearances_006[0-3].png',
  '../../all sprites/efeitos magia/png/Appearances_008[0-9].png',
  '../../all sprites/efeitos magia/png/Appearances_009[0-5].png',
  '../../all sprites/efeitos magia/png/Appearances_018[8-9].png',
  '../../all sprites/efeitos magia/png/Appearances_019[0-9].png',
  '../../all sprites/efeitos magia/png/Appearances_020[0-7].png',
  '../../all sprites/efeitos magia/png/Appearances_010[4-9].png',
  '../../all sprites/efeitos magia/png/Appearances_011[0-1].png',
], {
  eager: true,
  query: '?url',
  import: 'default',
});
const magicMissileAssetUrls = import.meta.glob<string>(
  '../../all sprites/missiles/png/Appearances_*.png',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
);

function loadTibia36Sheet(
  keyPrefix: string,
  baseUrl: string,
  onReadyDown0?: (url: string) => void,
) {
  for (let idx = 0; idx < 36; idx++) {
    const phase = Math.floor(idx / 4);
    const dir = TINT_DIRS[idx % 4];
    const url = `${baseUrl}/${idx}.png`;
    const img = new Image();
    img.onload = () => {
      const k = `${keyPrefix}_${dir}_${phase}`;
      cache.set(k, img);
      realSpriteKeys.add(k);
      if (phase === 0) {
        dataUrlCache.set(k, url);
        if (dir === 'down' && onReadyDown0) onReadyDown0(url);
        listeners.forEach((fn) => fn());
      }
    };
    img.src = url;
  }
}

function getIndexedAssetUrl(assets: Record<string, string>, index: number): string | null {
  const filename = `Appearances_${String(index).padStart(4, '0')}.png`;
  return Object.entries(assets).find(([path]) => path.endsWith(`/${filename}`))?.[1] || null;
}

function loadAppearanceAssets(assets: Record<string, string>, assetType: 'monster' | 'mount') {
  const groups = new Map<string, Array<{ index: number; url: string }>>();
  const folderPattern =
    assetType === 'monster'
      ? /monster\/([^/]+)\/Appearances_png_(\d+)\.png$/
      : /Mounts\/([^/]+)\/Appearances_png_(\d+)\.png$/;

  for (const [path, url] of Object.entries(assets)) {
    const match = path.match(folderPattern);
    if (!match) continue;
    const folder = match[1];
    const index = Number(match[2]);
    const frames = groups.get(folder) || [];
    frames.push({ index, url });
    groups.set(folder, frames);
  }

  for (const [folder, frames] of groups) {
    frames.sort((a, b) => a.index - b.index);
    const slug = folder.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const prefix = assetType === 'monster' ? slug : `mount_${slug}`;
    const phaseCount = Math.max(1, Math.ceil(Math.min(36, frames.length) / 4));

    frames.slice(0, 36).forEach((frame, frameIndex) => {
      const aliases: string[] = [];
      for (let phase = 0; phase < 9; phase++) {
        for (let dirIndex = 0; dirIndex < TINT_DIRS.length; dirIndex++) {
          const sourceIndex = Math.min((phase % phaseCount) * 4 + dirIndex, frames.length - 1);
          if (sourceIndex === frameIndex) {
            aliases.push(`${prefix}_${TINT_DIRS[dirIndex]}_${phase}`);
          }
        }
      }
      if (aliases.length === 0) return;

      const img = new Image();
      img.onload = () => {
        for (const key of aliases) {
          cache.set(key, img);
          realSpriteKeys.add(key);
          dataUrlCache.delete(key);
        }
        if (aliases.includes(`${prefix}_${TINT_DIRS[2]}_0`)) {
          listeners.forEach((fn) => fn());
        }
      };
      img.onerror = () => console.error(`Unable to load sprite asset: ${frame.url}`);
      img.src = frame.url;
    });
  }
}

function loadMagicAssets() {
  for (const [effectId, frameIds] of Object.entries(MAGIC_EFFECT_APPEARANCES) as Array<[MagicEffectId, number[]]>) {
    frameIds.forEach((frameId, phase) => {
      const url = getIndexedAssetUrl(magicEffectAssetUrls, frameId);
      if (!url) {
        console.error(`Missing magic effect sprite ${frameId} for ${effectId}.`);
        return;
      }
      const key = `magic_effect_${effectId}_${phase}`;
      const img = new Image();
      img.onload = () => {
        cache.set(key, img);
        realSpriteKeys.add(key);
        listeners.forEach((fn) => fn());
      };
      img.onerror = () => console.error(`Unable to load magic effect sprite: ${url}`);
      img.src = url;
    });
  }

  const foundMissileIds = new Set<number>();
  for (const [path, url] of Object.entries(magicMissileAssetUrls)) {
    const match = path.match(/Appearances_(\d+)\.png$/);
    if (!match) continue;
    const appearanceId = Number(match[1]);
    foundMissileIds.add(appearanceId);
    const img = new Image();
    img.onload = () => {
      const spriteKey = `missile_sprite_${appearanceId}`;
      cache.set(spriteKey, img);
      realSpriteKeys.add(spriteKey);
      for (const [missileId, mappedId] of Object.entries(MISSILE_APPEARANCE_BY_ID)) {
        if (mappedId === appearanceId) {
          const alias = `magic_missile_${missileId}`;
          cache.set(alias, img);
          realSpriteKeys.add(alias);
        }
      }
      listeners.forEach((fn) => fn());
    };
    img.onerror = () => console.error(`Unable to load missile sprite ${appearanceId}: ${url}`);
    img.src = url;
  }

  for (const [missileId, appearanceId] of Object.entries(MISSILE_APPEARANCE_BY_ID)) {
    if (!foundMissileIds.has(appearanceId)) {
      console.error(`Missing missile sprite ${appearanceId} for ${missileId}.`);
    }
  }
}

function tintCitizenFrameWithPalette(
  baseImg: HTMLImageElement,
  maskImg: HTMLImageElement,
  pal: {
    head: [number, number, number];
    body: [number, number, number];
    legs: [number, number, number];
    feet: [number, number, number];
  },
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(baseImg, 0, 0, 64, 64);
  const baseData = ctx.getImageData(0, 0, 64, 64);

  const mc = document.createElement('canvas');
  mc.width = 64;
  mc.height = 64;
  const mctx = mc.getContext('2d')!;
  mctx.imageSmoothingEnabled = false;
  mctx.drawImage(maskImg, 0, 0, 64, 64);
  const maskData = mctx.getImageData(0, 0, 64, 64);

  const bd = baseData.data;
  const md = maskData.data;

  for (let i = 0; i < bd.length; i += 4) {
    if (bd[i + 3] === 0) continue;
    if (md[i + 3] < 25) continue;
    const mr = md[i];
    const mg = md[i + 1];
    const mb = md[i + 2];

    let tint: [number, number, number] | null = null;
    if (mr > 155 && mg > 155 && mb < 110) {
      tint = pal.head;
    } else if (mr > 155 && mg < 110 && mb < 110) {
      tint = pal.body;
    } else if (mg > 155 && mr < 110 && mb < 110) {
      tint = pal.legs;
    } else if (mb > 155 && mr < 110 && mg < 110) {
      tint = pal.feet;
    }

    if (tint) {
      bd[i] = Math.min(255, Math.round((bd[i] / 255) * tint[0] * 1.18));
      bd[i + 1] = Math.min(255, Math.round((bd[i + 1] / 255) * tint[1] * 1.18));
      bd[i + 2] = Math.min(255, Math.round((bd[i + 2] / 255) * tint[2] * 1.18));
    }
  }

  ctx.putImageData(baseData, 0, 0);
  return c;
}

const outfitRawImages = new Map<string, HTMLImageElement>();
const outfitImageErrors = new Set<string>();
const outfitFrameCache = new Map<string, SpriteSource>();

function getOutfitPairIndex(dir: Direction, phase: number): number {
  const dirIdx = TINT_DIRS.indexOf(dir);
  const animationPhase = Math.floor(Math.max(0, phase)) % 6;
  return animationPhase * 12 + (dirIdx >= 0 ? dirIdx : 0);
}

function getOutfitImage(url: string): HTMLImageElement | null {
  let img = outfitRawImages.get(url);
  if (!img) {
    if (outfitImageErrors.has(url)) return null;
    img = new Image();
    outfitRawImages.set(url, img);
    img.onload = () => listeners.forEach((fn) => fn());
    img.onerror = () => {
      outfitImageErrors.add(url);
      outfitRawImages.delete(url);
      console.error(`Unable to load outfit sprite asset: ${url}`);
    };
    img.src = url;
    return null;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export const SpriteEngine = {
  drawDragon: drawDragonScene,

  init() {
    if (initialized) return;
    initialized = true;

    // Jogador por Vocação + NPCs / Jogadores Online (2.5D Volumétrico)
    registerHero('player', '#f87171', '#dc2626', '#7f1d1d', '#38bdf8', 'knight');
    registerHero('player_knight', '#f87171', '#dc2626', '#7f1d1d', '#38bdf8', 'knight');
    registerHero('player_paladin', '#fde047', '#ca8a04', '#713f12', '#fef08a', 'paladin');
    registerHero('player_sorcerer', '#c084fc', '#9333ea', '#4c1d95', '#f43f5e', 'sorcerer');
    registerHero('player_druid', '#4ade80', '#16a34a', '#14532d', '#34d399', 'druid');
    registerHero('npc_teal', '#2dd4bf', '#0d9488', '#115e59', '#fbbf24', 'npc');
    registerHero('npc_gold', '#fbbf24', '#d97706', '#92400e', '#ef4444', 'npc');
    registerHero('npc_emerald', '#4ade80', '#16a34a', '#166534', '#38bdf8', 'npc');
    registerHero('npc_crimson', '#f87171', '#dc2626', '#7f1d1d', '#fbbf24', 'npc');
    cache.set('chest_gold', drawGoldenChestSprite());

    // Monstros + Dragão
    registerMonster('mantis');
    registerMonster('spider');
    registerMonster('scorpion');
    registerMonster('skeleton');
    registerMonster('tick');
    registerMonster('rat');
    registerMonster('dragon');
    registerMonster('dummy');

    const creatureFallbacks: Partial<Record<MonsterKey, MonsterSpriteKind>> = {
      ancient_scarab: 'scorpion',
      banshee: 'skeleton',
      beholder: 'spider',
      cyclops: 'skeleton',
      demon_skeleton: 'skeleton',
      dwarf_guard: 'skeleton',
      ghoul: 'skeleton',
      goblin: 'rat',
      hydra: 'dragon',
      kongra: 'rat',
      minotaur: 'skeleton',
      orc: 'skeleton',
      orc_shaman: 'skeleton',
      rotwom: 'rat',
      slime: 'tick',
      snake: 'rat',
      vampire: 'skeleton',
      wasp: 'tick',
    };
    for (const dir of ['down', 'up', 'left', 'right'] as const) {
      for (const f of [0, 1, 2] as const) {
        cache.set(`giant_spider_${dir}_${f}`, cache.get(`spider_${dir}_${f}`)!);
        cache.set(`dragon_lord_${dir}_${f}`, cache.get(`dragon_${dir}_${f}`)!);
        cache.set(`demon_${dir}_${f}`, cache.get(`skeleton_${dir}_${f}`)!);
        for (const [monster, fallback] of Object.entries(creatureFallbacks)) {
          cache.set(`${monster}_${dir}_${f}`, cache.get(`${fallback}_${dir}_${f}`)!);
        }
      }
    }

    // Sprites PNG das criaturas e montarias enviados no workspace.
    loadAppearanceAssets(monsterAssetUrls, 'monster');
    loadAppearanceAssets(mountAssetUrls, 'mount');
    loadTibia36Sheet('mount_cavalo_colorido', '/sprites/mounts/cavalo_colorido');
    loadMagicAssets();

    // Terrenos & Props 2.5D Estilizados (128x128 com 4 variantes)
    cache.set('tile_sand_0', drawTilePoly('sand', ['#e6c882', '#d7b467', '#f0d799', '#c7a050'], 0));
    cache.set('tile_sand_1', drawTilePoly('sand', ['#d7b467', '#e6c882', '#c7a050', '#f0d799'], 1));
    cache.set('tile_sand_2', drawTilePoly('sand', ['#e2c179', '#d2ae60', '#edd390', '#c49b4a'], 2));
    cache.set('tile_sand_3', drawTilePoly('sand', ['#d9b86c', '#ebd08a', '#c9a354', '#f2da9d'], 3));

    cache.set('tile_grass_0', drawTilePoly('grass', ['#559142', '#477c36', '#67a651', '#3d6b2d'], 0));
    cache.set('tile_grass_1', drawTilePoly('grass', ['#477c36', '#67a651', '#559142', '#3d6b2d'], 1));
    cache.set('tile_grass_2', drawTilePoly('grass', ['#508b3e', '#447833', '#62a14d', '#39662a'], 2));
    cache.set('tile_grass_3', drawTilePoly('grass', ['#5b9747', '#4b8239', '#6cad57', '#40702f'], 3));

    cache.set('tile_stone_0', drawStoneTilePoly(0));
    cache.set('tile_stone_1', drawStoneTilePoly(1));
    cache.set('tile_stone_2', drawStoneTilePoly(2));
    cache.set('tile_stone_3', drawStoneTilePoly(3));
    cache.set('tile_carpet_0', drawCarpetTilePoly());
    cache.set('tile_wall_0', drawWallTilePoly());
    cache.set('prop_palm', drawPropPalmPoly());
    cache.set('prop_rock', drawPropRockPoly());
    cache.set('prop_stairs', drawStairsPoly());

    // Fallbacks síncronos para Canvas (caso o SVG ainda esteja decodificando no primeiro frame)
    cache.set('potion_red', drawPotionIcon('#fca5a5', '#ef4444', '#991b1b'));
    cache.set('potion_blue', drawPotionIcon('#93c5fd', '#3b82f6', '#1d4ed8'));
    cache.set('eq_helmet_leather', drawEquipIcon('helmet', 'leather'));
    cache.set('eq_helmet_iron', drawEquipIcon('helmet', 'iron'));
    cache.set('eq_helmet_gold', drawEquipIcon('helmet', 'gold'));
    cache.set('eq_armor_leather', drawEquipIcon('armor', 'leather'));
    cache.set('eq_armor_iron', drawEquipIcon('armor', 'iron'));
    cache.set('eq_armor_albino', drawEquipIcon('armor', 'albino'));
    cache.set('eq_armor_gold', drawEquipIcon('armor', 'gold'));
    cache.set('eq_armor_ranger', drawEquipIcon('armor', 'leather'));
    cache.set('eq_armor_paladin', drawEquipIcon('armor', 'albino'));
    cache.set('eq_armor_archer', drawEquipIcon('armor', 'gold'));
    cache.set('eq_robe_novice', drawEquipIcon('armor', 'iron'));
    cache.set('eq_robe_spirit', drawEquipIcon('armor', 'albino'));
    cache.set('eq_robe_focus', drawEquipIcon('armor', 'fire'));
    cache.set('eq_robe_royal', drawEquipIcon('armor', 'gold'));
    cache.set('eq_legs_leather', drawEquipIcon('legs', 'leather'));
    cache.set('eq_legs_iron', drawEquipIcon('legs', 'iron'));
    cache.set('eq_legs_gold', drawEquipIcon('legs', 'gold'));
    cache.set('eq_boots_leather', drawEquipIcon('boots', 'leather'));
    cache.set('eq_boots_haste', drawEquipIcon('boots', 'haste'));
    cache.set('eq_sword_iron', drawEquipIcon('sword', 'iron'));
    cache.set('eq_sword_knight', drawEquipIcon('sword', 'gold'));
    cache.set('eq_sword_wyvern', drawEquipIcon('sword', 'albino'));
    cache.set('eq_sword_fire', drawEquipIcon('sword', 'fire'));
    cache.set('eq_bow_hunter', drawEquipIcon('ammo', 'leather'));
    cache.set('eq_bow_composite', drawEquipIcon('ammo', 'iron'));
    cache.set('eq_crossbow_imperial', drawEquipIcon('ammo', 'albino'));
    cache.set('eq_bow_celestial', drawEquipIcon('ammo', 'gold'));
    cache.set('eq_wand_apprentice', drawEquipIcon('sword', 'leather'));
    cache.set('eq_wand_inferno', drawEquipIcon('sword', 'fire'));
    cache.set('eq_rod_glacial', drawEquipIcon('sword', 'albino'));
    cache.set('eq_scepter_arcane', drawEquipIcon('sword', 'gold'));
    cache.set('eq_shield_wood', drawEquipIcon('shield', 'wood'));
    cache.set('eq_shield_iron', drawEquipIcon('shield', 'iron'));
    cache.set('eq_shield_tower', drawEquipIcon('shield', 'albino'));
    cache.set('eq_shield_demon', drawEquipIcon('shield', 'demon'));
    cache.set('eq_book_novice', drawEquipIcon('shield', 'leather'));
    cache.set('eq_book_enlightened', drawEquipIcon('shield', 'iron'));
    cache.set('eq_book_warding', drawEquipIcon('shield', 'albino'));
    cache.set('eq_book_umbral', drawEquipIcon('shield', 'demon'));
    cache.set('eq_ring_green', drawEquipIcon('ring', 'haste'));
    cache.set('eq_ring_gold', drawEquipIcon('ring', 'gold'));
    cache.set('eq_amulet_silver', drawEquipIcon('amulet', 'iron'));
    cache.set('eq_amulet_gold', drawEquipIcon('amulet', 'gold'));
    cache.set('eq_backpack_leather', drawEquipIcon('backpack', 'leather'));
    cache.set('eq_backpack_royal', drawEquipIcon('backpack', 'fire'));
    cache.set('eq_ammo_arrows', drawEquipIcon('ammo', 'iron'));
    cache.set('eq_ammo_spears', drawEquipIcon('ammo', 'gold'));
    cache.set('eq_ammo_burst', drawEquipIcon('ammo', 'fire'));
    cache.set('eq_ammo_crystal', drawEquipIcon('ammo', 'albino'));
    cache.set('item_gold', drawLootIcon('gold'));
    cache.set('item_stone', drawLootIcon('stone'));
    cache.set('item_claw', drawLootIcon('claw'));
    cache.set('item_tail', drawLootIcon('tail'));
    cache.set('item_silk', drawLootIcon('silk'));
    cache.set('item_skull', drawLootIcon('skull'));
    for (let i = 1; i <= 10; i++) {
      cache.set(`spell_f${i}`, drawSpellIcon(`f${i}`));
    }

    // Ícones SVG vetoriais detalhados (viewBox 0 0 64 64) usados imediatamente na UI e no Canvas
    const svgUrls = buildAllSvgIconUrls();
    Object.entries(svgUrls).forEach(([key, url]) => {
      dataUrlCache.set(key, url);
      const img = new Image();
      img.onload = () => {
        cache.set(key, img);
      };
      img.src = url;
    });

    // Suporte a overrides externos (.png / .svg) via CONFIG
    const overrides = CONFIG.sprites.overrides || {};
    Object.entries(overrides).forEach(([key, url]) => {
      if (!url) return;
      const img = new Image();
      img.onload = () => {
        cache.set(key, img);
        realSpriteKeys.add(key);
        dataUrlCache.set(key, url);
        listeners.forEach((fn) => fn());
      };
      img.onerror = () => console.error(`Unable to load sprite override "${key}": ${url}`);
      img.src = url;
    });
  },

  hasRealSprite(key: string): boolean {
    if (!initialized) this.init();
    return realSpriteKeys.has(key);
  },

  getOptional(key: string): SpriteSource | null {
    if (!initialized) this.init();
    if (!realSpriteKeys.has(key)) return null;
    return cache.get(key) || null;
  },

  getMagicEffectFrame(effectId: MagicEffectId, progress: number): SpriteSource | null {
    if (!initialized) this.init();
    const frames = MAGIC_EFFECT_APPEARANCES[effectId];
    const frame = Math.min(frames.length - 1, Math.floor(Math.max(0, progress) * frames.length));
    return cache.get(`magic_effect_${effectId}_${frame}`) || null;
  },

  getMissileSprite(missileId: MissileSpriteId | number): SpriteSource | null {
    if (!initialized) this.init();
    const key =
      typeof missileId === 'number'
        ? `missile_sprite_${missileId}`
        : `magic_missile_${missileId}`;
    return cache.get(key) || null;
  },

  getAvailableMissileIds(): number[] {
    return Object.keys(magicMissileAssetUrls)
      .map((path) => path.match(/Appearances_(\d+)\.png$/))
      .filter((match): match is RegExpMatchArray => match !== null)
      .map((match) => Number(match[1]))
      .sort((a, b) => a - b);
  },

  getOutfitFrame(
    outfitId: string,
    sex: 'male' | 'female',
    dir: Direction,
    phase: number,
    colors: {
      head: [number, number, number];
      body: [number, number, number];
      legs: [number, number, number];
      feet: [number, number, number];
    },
  ): SpriteSource | null {
    if (!initialized) this.init();
    const source = OUTFITS.find((outfit) => outfit.id === outfitId)?.spriteSources?.[sex];
    if (!source) return null;

    const pairIndex = getOutfitPairIndex(dir, phase);
    const firstId = source.firstAppearanceId + pairIndex * 2;
    const folderUrl = `/Outfits/${encodeURIComponent(source.folder)}/${source.filenamePrefix}`;
    const base = getOutfitImage(`${folderUrl}${firstId}.png`);
    const mask = getOutfitImage(`${folderUrl}${firstId + 1}.png`);
    if (!base || !mask) return null;

    const key = [
      outfitId,
      sex,
      pairIndex,
      colors.head.join('-'),
      colors.body.join('-'),
      colors.legs.join('-'),
      colors.feet.join('-'),
    ].join('_');
    let rendered = outfitFrameCache.get(key);
    if (!rendered) {
      rendered = tintCitizenFrameWithPalette(base, mask, colors);
      outfitFrameCache.set(key, rendered);
    }
    return rendered;
  },

  getOutfitFrameUrl(
    outfitId: string,
    sex: 'male' | 'female',
    dir: Direction,
    colors: {
      head: [number, number, number];
      body: [number, number, number];
      legs: [number, number, number];
      feet: [number, number, number];
    },
  ): string {
    const frame = this.getOutfitFrame(outfitId, sex, dir, 0, colors);
    if (!frame) return '';
    if (frame instanceof HTMLImageElement) return frame.src;
    return frame.toDataURL();
  },

  getCitizenCustom(
    _mounted: boolean,
    dir: Direction,
    phase: number,
    head: [number, number, number],
    body: [number, number, number],
    legs: [number, number, number],
    feet: [number, number, number],
  ): SpriteSource | null {
    return this.getOutfitFrame('citizen', 'male', dir, phase, { head, body, legs, feet });
  },

  getCitizenCustomUrl(
    mounted: boolean,
    dir: Direction,
    head: [number, number, number],
    body: [number, number, number],
    legs: [number, number, number],
    feet: [number, number, number],
  ): string {
    const spr = this.getCitizenCustom(mounted, dir, 0, head, body, legs, feet);
    if (!spr) return '';
    if (spr instanceof HTMLImageElement) return spr.src;
    return spr.toDataURL();
  },

  get(key: string): SpriteSource {
    if (!initialized) this.init();
    return cache.get(key) || cache.get('item_gold')!;
  },

  getUrl(key: string): string {
    if (!key) return '';
    if (key.startsWith('http://') || key.startsWith('https://') || key.startsWith('/')) {
      return key;
    }
    if (!initialized) this.init();
    if (dataUrlCache.has(key)) return dataUrlCache.get(key)!;
    const entry = this.get(key);
    if (!entry) return '';
    if (entry instanceof HTMLImageElement) {
      dataUrlCache.set(key, entry.src);
      return entry.src;
    }
    const url = entry.toDataURL();
    dataUrlCache.set(key, url);
    return url;
  },

  onUpdate(fn: () => void): () => void {
    listeners.push(fn);
    return () => {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  },
};
