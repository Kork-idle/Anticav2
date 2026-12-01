import { MapProp } from '../map';

export function drawThaisFloorProp(
  ctx: CanvasRenderingContext2D,
  pr: MapProp,
  sx: number,
  sy: number,
  ts: number,
  perfNow: number,
): boolean {
  switch (pr.kind) {
    case 'stairs_red': {
      ctx.save();
      ctx.fillStyle = '#2d231c';
      ctx.fillRect(sx + ts * 0.08, sy + ts * 0.06, ts * 0.84, ts * 0.88);
      // Corrimãos de madeira/pedra escuros
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(sx + ts * 0.08, sy + ts * 0.06, ts * 0.1, ts * 0.88);
      ctx.fillRect(sx + ts * 0.82, sy + ts * 0.06, ts * 0.1, ts * 0.88);
      // 5 degraus com tapete vermelho e friso dourado
      for (let i = 0; i < 5; i++) {
        const stepY = sy + ts * (0.1 + i * 0.16);
        const stepH = ts * 0.13;
        ctx.fillStyle = i % 2 === 0 ? '#991b1b' : '#7f1d1d';
        ctx.fillRect(sx + ts * 0.18, stepY, ts * 0.64, stepH);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(sx + ts * 0.18, stepY, ts * 0.64, Math.max(1.5, ts * 0.025));
        ctx.fillStyle = '#450a0a';
        ctx.fillRect(sx + ts * 0.18, stepY + stepH, ts * 0.64, Math.max(1.5, ts * 0.03));
      }
      ctx.strokeStyle = '#18110b';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sx + ts * 0.08, sy + ts * 0.06, ts * 0.84, ts * 0.88);
      ctx.restore();
      return true;
    }
    case 'dirt_patch': {
      ctx.save();
      const cx = sx + ts * 0.5;
      const cy = sy + ts * 0.5;
      const g = ctx.createRadialGradient(cx, cy, ts * 0.1, cx, cy, ts * 0.85);
      g.addColorStop(0, 'rgba(104, 58, 22, 0.78)');
      g.addColorStop(0.65, 'rgba(92, 50, 18, 0.52)');
      g.addColorStop(1, 'rgba(92, 50, 18, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, ts * 0.88, ts * 0.65, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'ladder': {
      ctx.save();
      ctx.translate(sx + ts * 0.5, sy + ts * 0.5);
      ctx.rotate(-0.22);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-ts * 0.24 + 2, -ts * 0.4 + 3, ts * 0.48, ts * 0.8);
      ctx.fillStyle = '#9a5b25';
      ctx.fillRect(-ts * 0.24, -ts * 0.4, ts * 0.08, ts * 0.8);
      ctx.fillRect(ts * 0.16, -ts * 0.4, ts * 0.08, ts * 0.8);
      ctx.fillStyle = '#b97435';
      for (let i = -2; i <= 2; i++) {
        ctx.fillRect(-ts * 0.2, i * ts * 0.15 - ts * 0.025, ts * 0.4, ts * 0.055);
      }
      ctx.restore();
      return true;
    }
    case 'teleport_pad': {
      const phase = perfNow * 0.005 + pr.x;
      const cx = sx + ts * 0.5;
      const cy = sy + ts * 0.5;
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx + ts * 0.12, sy + ts * 0.12, ts * 0.76, ts * 0.76);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + ts * 0.12, sy + ts * 0.12, ts * 0.76, ts * 0.76);
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, ts * 0.42);
      rg.addColorStop(0, '#e0f2fe');
      rg.addColorStop(0.35, '#3b82f6');
      rg.addColorStop(0.75, '#1d4ed8');
      rg.addColorStop(1, 'rgba(29, 78, 216, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * (0.36 + 0.05 * Math.sin(phase)), 0, Math.PI * 2);
      ctx.fill();
      // Raios azuis dançando
      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const a = phase + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * ts * 0.3, cy + Math.sin(a) * ts * 0.3);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }
    case 'rune_cross': {
      // Cruz sagrada de 4 runas do Templo de Thais (toda em pedra esculpida + contorno dourado)
      const cx = sx + ts * 0.5;
      const cy = sy + ts * 0.5;
      const r = ts * 0.44;
      ctx.save();
      // Contorno dourado no piso ao redor da cruz
      ctx.strokeStyle = '#d4a644';
      ctx.lineWidth = Math.max(1.5, ts * 0.045);
      ctx.strokeRect(sx - ts * 0.45, sy - ts * 0.45, ts * 1.9, ts * 1.9);

      const drawSlab = (ox: number, oy: number, glyph: 'skull' | 'fire' | 'sun' | 'wave') => {
        const bx = cx + ox * ts - r;
        const by = cy + oy * ts - r;
        ctx.fillStyle = '#8b8d94';
        ctx.fillRect(bx, by, r * 2, r * 2);
        ctx.strokeStyle = '#4c4e54';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, r * 2, r * 2);
        ctx.fillStyle = '#5c5e66';
        ctx.fillRect(bx + 3, by + 3, r * 2 - 6, r * 2 - 6);
        ctx.fillStyle = glyph === 'skull' ? '#dc2626' : '#383a40';
        ctx.beginPath();
        ctx.arc(bx + r, by + r, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      };
      drawSlab(0, 0, 'sun');
      drawSlab(0, -1, 'skull');
      drawSlab(-1, 0, 'fire');
      drawSlab(1, 0, 'sun');
      drawSlab(0, 1, 'wave');
      ctx.restore();
      return true;
    }
    case 'flower_red':
    case 'flower_white': {
      const cx = sx + ts * 0.5;
      const cy = sy + ts * 0.52;
      ctx.save();
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.ellipse(cx, cy + ts * 0.06, ts * 0.22, ts * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      const col = pr.kind === 'flower_red' ? '#ef4444' : '#f8fafc';
      for (let i = 0; i < 3; i++) {
        const fx = cx + (i - 1) * ts * 0.11;
        const fy = cy + (i === 1 ? -ts * 0.07 : ts * 0.02);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(fx, fy, ts * 0.075, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(fx, fy, ts * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }
    case 'sign_post':
    case 'sign_sword':
    case 'sign_shovel':
    case 'sign_potion': {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(sx + ts * 0.5, sy + ts * 0.82, ts * 0.18, ts * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      // Poste de madeira
      ctx.fillStyle = '#6b3e1b';
      ctx.fillRect(sx + ts * 0.45, sy + ts * 0.36, ts * 0.1, ts * 0.46);
      // Placa inclinada
      ctx.fillStyle = '#b47438';
      ctx.fillRect(sx + ts * 0.2, sy + ts * 0.18, ts * 0.6, ts * 0.26);
      ctx.strokeStyle = '#47250e';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + ts * 0.2, sy + ts * 0.18, ts * 0.6, ts * 0.26);
      // Símbolo na placa
      ctx.fillStyle =
        pr.kind === 'sign_potion'
          ? '#3b82f6'
          : pr.kind === 'sign_sword'
            ? '#e2e8f0'
            : pr.kind === 'sign_shovel'
              ? '#cbd5e1'
              : '#fef3c7';
      ctx.fillRect(sx + ts * 0.42, sy + ts * 0.24, ts * 0.16, ts * 0.14);
      ctx.restore();
      return true;
    }
    default:
      return false;
  }
}

export function drawThaisUprightProp(
  ctx: CanvasRenderingContext2D,
  pr: MapProp,
  sx: number,
  sy: number,
  ts: number,
  perfNow: number,
): boolean {
  const cx = sx + ts * 0.5;
  const cy = sy + ts * 0.5;

  switch (pr.kind) {
    case 'fountain': {
      const phase = perfNow * 0.006;
      ctx.save();
      // Anel de pedra octogonal/circular
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Água azul brilhante
      const wg = ctx.createRadialGradient(cx, cy, 2, cx, cy, ts * 0.38);
      wg.addColorStop(0, '#7dd3fc');
      wg.addColorStop(0.6, '#2563eb');
      wg.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.38, 0, Math.PI * 2);
      ctx.fill();
      // Jato central espumante animado
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.06, ts * (0.14 + 0.03 * Math.sin(phase)), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * (0.2 + ((phase * 0.12) % 0.16)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'cypress': {
      ctx.save();
      // Sombra diagonal característica de Tibia
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(cx + ts * 0.16, sy + ts * 0.8, ts * 0.24, ts * 0.12, -0.35, 0, Math.PI * 2);
      ctx.fill();
      // Tronco
      ctx.fillStyle = '#4a2e16';
      ctx.fillRect(cx - ts * 0.06, sy + ts * 0.62, ts * 0.12, ts * 0.22);
      // Copa cônica alta verde-oliva escuro
      const cg = ctx.createLinearGradient(cx - ts * 0.2, sy - ts * 0.35, cx + ts * 0.2, sy + ts * 0.65);
      cg.addColorStop(0, '#4d6b3c');
      cg.addColorStop(0.5, '#334d28');
      cg.addColorStop(1, '#1e3017');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cx, sy - ts * 0.38);
      ctx.quadraticCurveTo(cx + ts * 0.28, sy + ts * 0.24, cx + ts * 0.22, sy + ts * 0.68);
      ctx.lineTo(cx - ts * 0.22, sy + ts * 0.68);
      ctx.quadraticCurveTo(cx - ts * 0.28, sy + ts * 0.24, cx, sy - ts * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#13200f';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'rose_bush': {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.78, ts * 0.36, ts * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b2c1d';
      ctx.beginPath();
      ctx.arc(cx, cy + ts * 0.04, ts * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d4c23';
      ctx.beginPath();
      ctx.arc(cx - ts * 0.05, cy, ts * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Rosas vermelhas no arbusto
      const pts = [[-0.14, -0.1], [0.1, -0.14], [-0.04, 0.06], [0.16, 0.04], [-0.16, 0.12]];
      for (const [ox, oy] of pts) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(cx + ox * ts, cy + oy * ts, ts * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }
    case 'bench': {
      ctx.save();
      ctx.fillStyle = '#47270e';
      ctx.fillRect(sx + ts * 0.12, sy + ts * 0.56, ts * 0.76, ts * 0.22);
      ctx.fillStyle = '#a16227';
      ctx.fillRect(sx + ts * 0.1, sy + ts * 0.38, ts * 0.8, ts * 0.2);
      ctx.fillStyle = '#c58038';
      ctx.fillRect(sx + ts * 0.1, sy + ts * 0.24, ts * 0.8, ts * 0.12);
      ctx.strokeStyle = '#381e0a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + ts * 0.1, sy + ts * 0.24, ts * 0.8, ts * 0.34);
      ctx.restore();
      return true;
    }
    case 'bed': {
      ctx.save();
      ctx.fillStyle = '#5c3417';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.1, ts * 0.68, ts * 0.82);
      // Lençol azul-acinzentado + travesseiro branco
      ctx.fillStyle = '#4b6584';
      ctx.fillRect(sx + ts * 0.22, sy + ts * 0.26, ts * 0.56, ts * 0.6);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(sx + ts * 0.26, sy + ts * 0.16, ts * 0.48, ts * 0.14);
      ctx.strokeStyle = '#29170a';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(sx + ts * 0.16, sy + ts * 0.1, ts * 0.68, ts * 0.82);
      ctx.restore();
      return true;
    }
    case 'barrel': {
      ctx.save();
      ctx.fillStyle = '#5c3018';
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.6, ts * 0.28, ts * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a46431';
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.44, ts * 0.26, ts * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.52, ts * 0.27, ts * 0.12, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'chair': {
      ctx.save();
      ctx.fillStyle = '#b47133';
      ctx.fillRect(sx + ts * 0.28, sy + ts * 0.36, ts * 0.44, ts * 0.38);
      ctx.fillStyle = '#8a501e';
      ctx.fillRect(sx + ts * 0.28, sy + ts * 0.16, ts * 0.44, ts * 0.2);
      ctx.strokeStyle = '#47250d';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(sx + ts * 0.28, sy + ts * 0.16, ts * 0.44, ts * 0.58);
      ctx.restore();
      return true;
    }
    case 'bookshelf': {
      ctx.save();
      ctx.fillStyle = '#4d2c14';
      ctx.fillRect(sx + ts * 0.06, sy + ts * 0.1, ts * 0.88, ts * 0.8);
      ctx.fillStyle = '#925a2b';
      ctx.fillRect(sx + ts * 0.1, sy + ts * 0.14, ts * 0.8, ts * 0.7);
      // Livros coloridos não-pegáveis nas prateleiras
      const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#eab308', '#9333ea', '#ea580c'];
      for (let row = 0; row < 2; row++) {
        const by = sy + ts * (0.2 + row * 0.32);
        ctx.fillStyle = '#381e0c';
        ctx.fillRect(sx + ts * 0.12, by + ts * 0.2, ts * 0.76, ts * 0.05);
        for (let b = 0; b < 6; b++) {
          ctx.fillStyle = bookCols[(b + row * 2) % bookCols.length];
          ctx.fillRect(sx + ts * (0.14 + b * 0.12), by, ts * 0.1, ts * 0.2);
        }
      }
      ctx.restore();
      return true;
    }
    case 'fern': {
      ctx.save();
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.74, ts * 0.18, ts * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.2;
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, sy + ts * 0.56);
        ctx.lineTo(cx + Math.cos(ang) * ts * 0.28, sy + ts * 0.5 + Math.sin(ang) * ts * 0.22);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }
    case 'candelabra_table': {
      ctx.save();
      ctx.fillStyle = '#854d1e';
      ctx.fillRect(sx + ts * 0.18, sy + ts * 0.26, ts * 0.64, ts * 0.52);
      ctx.fillStyle = '#b47438';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.2, ts * 0.68, ts * 0.26);
      // Candelabro dourado + 3 chamas
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cx - ts * 0.03, sy + ts * 0.1, ts * 0.06, ts * 0.22);
      ctx.fillRect(cx - ts * 0.16, sy + ts * 0.16, ts * 0.32, ts * 0.04);
      for (const ox of [-0.14, 0, 0.14]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx + ox * ts, sy + ts * 0.08, ts * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }
    case 'blackboard': {
      ctx.save();
      ctx.fillStyle = '#c2782e';
      ctx.fillRect(sx + ts * 0.14, sy + ts * 0.12, ts * 0.72, ts * 0.64);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx + ts * 0.2, sy + ts * 0.18, ts * 0.6, ts * 0.52);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx + ts * 0.26, sy + ts * 0.28, ts * 0.42, ts * 0.04);
      ctx.fillRect(sx + ts * 0.26, sy + ts * 0.42, ts * 0.34, ts * 0.04);
      ctx.restore();
      return true;
    }
    case 'lantern_pillar': {
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx + ts * 0.34, sy + ts * 0.18, ts * 0.32, ts * 0.68);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx + ts * 0.3, sy + ts * 0.12, ts * 0.4, ts * 0.24);
      // Lanterna dourada pendurada
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx + ts * 0.18, sy + ts * 0.52, ts * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'carrot_patch': {
      ctx.save();
      ctx.fillStyle = '#6b4220';
      ctx.fillRect(sx + ts * 0.1, sy + ts * 0.16, ts * 0.8, ts * 0.68);
      ctx.strokeStyle = '#3d220e';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(sx + ts * 0.1, sy + ts * 0.16, ts * 0.8, ts * 0.68);
      for (const [ox, oy] of [[-0.18, -0.06], [0.1, 0.08], [-0.04, 0.18]]) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.ellipse(cx + ox * ts, cy + oy * ts, ts * 0.09, ts * 0.045, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(cx + ox * ts + ts * 0.06, cy + oy * ts - ts * 0.05, ts * 0.06, ts * 0.06);
      }
      ctx.restore();
      return true;
    }
    case 'mailbox': {
      ctx.save();
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(sx + ts * 0.24, sy + ts * 0.22, ts * 0.52, ts * 0.56);
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.ellipse(cx, sy + ts * 0.26, ts * 0.26, ts * 0.14, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx + ts * 0.32, sy + ts * 0.38, ts * 0.36, ts * 0.07);
      ctx.restore();
      return true;
    }
    case 'weapon_rack': {
      ctx.save();
      ctx.fillStyle = '#783f18';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.24, ts * 0.1, ts * 0.62);
      ctx.fillRect(sx + ts * 0.74, sy + ts * 0.24, ts * 0.1, ts * 0.62);
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.34, ts * 0.68, ts * 0.08);
      // Lanças decorativas (não-pegáveis)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + ts * 0.32, sy + ts * 0.74);
      ctx.lineTo(sx + ts * 0.48, sy + ts * 0.12);
      ctx.moveTo(sx + ts * 0.54, sy + ts * 0.74);
      ctx.lineTo(sx + ts * 0.7, sy + ts * 0.14);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'statue_knight':
    case 'statue_knight_stone': {
      const isGold = pr.kind === 'statue_knight';
      ctx.save();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx + ts * 0.22, sy + ts * 0.62, ts * 0.56, ts * 0.26);
      // Corpo da estátua
      ctx.fillStyle = isGold ? '#eab308' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(cx, sy + ts * 0.42, ts * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - ts * 0.16, sy + ts * 0.42, ts * 0.32, ts * 0.28);
      // Cabeça + Elmo
      ctx.fillStyle = isGold ? '#fde047' : '#cbd5e1';
      ctx.beginPath();
      ctx.arc(cx, sy + ts * 0.22, ts * 0.13, 0, Math.PI * 2);
      ctx.fill();
      // Lança/Espada & Escudo
      ctx.strokeStyle = isGold ? '#f59e0b' : '#475569';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - ts * 0.22, sy + ts * 0.7);
      ctx.lineTo(cx - ts * 0.22, sy + ts * 0.08);
      ctx.stroke();
      ctx.fillStyle = isGold ? '#fef08a' : '#64748b';
      ctx.fillRect(cx + ts * 0.1, sy + ts * 0.42, ts * 0.16, ts * 0.22);
      ctx.restore();
      return true;
    }
    case 'target_board': {
      ctx.save();
      ctx.fillStyle = '#783f18';
      ctx.fillRect(cx - ts * 0.05, sy + ts * 0.56, ts * 0.1, ts * 0.28);
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.04, ts * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(2, ts * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.04, ts * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.04, ts * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'lectern': {
      ctx.save();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx + ts * 0.2, sy + ts * 0.24, ts * 0.6, ts * 0.56);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx + ts * 0.26, sy + ts * 0.18, ts * 0.48, ts * 0.34);
      ctx.strokeStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(cx, sy + ts * 0.18);
      ctx.lineTo(cx, sy + ts * 0.52);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'dead_tree': {
      ctx.save();
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = Math.max(2.5, ts * 0.1);
      ctx.beginPath();
      ctx.moveTo(cx, sy + ts * 0.84);
      ctx.lineTo(cx - ts * 0.08, sy + ts * 0.42);
      ctx.lineTo(cx - ts * 0.28, sy + ts * 0.14);
      ctx.moveTo(cx - ts * 0.08, sy + ts * 0.42);
      ctx.lineTo(cx + ts * 0.24, sy + ts * 0.18);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'wagon': {
      ctx.save();
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(sx + ts * 0.14, sy + ts * 0.32, ts * 0.72, ts * 0.5);
      // Teto de lona branca arqueado
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(sx + ts * 0.18, sy + ts * 0.12, ts * 0.64, ts * 0.58, ts * 0.22);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Rodas vermelhas/marrons
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(sx + ts * 0.24, sy + ts * 0.76, ts * 0.11, 0, Math.PI * 2);
      ctx.arc(sx + ts * 0.76, sy + ts * 0.76, ts * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'cart': {
      ctx.save();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.28, ts * 0.68, ts * 0.44);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(sx + ts * 0.22, sy + ts * 0.32, ts * 0.56, ts * 0.34);
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(sx + ts * 0.26, sy + ts * 0.76, ts * 0.1, 0, Math.PI * 2);
      ctx.arc(sx + ts * 0.74, sy + ts * 0.76, ts * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'cage': {
      ctx.save();
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.26, ts * 0.68, ts * 0.54);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(sx + ts * 0.18, sy + ts * 0.18, ts * 0.64, ts * 0.58);
      for (let i = 1; i <= 3; i++) {
        const bx = sx + ts * (0.18 + i * 0.16);
        ctx.beginPath();
        ctx.moveTo(bx, sy + ts * 0.18);
        ctx.lineTo(bx, sy + ts * 0.76);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }
    case 'monument': {
      ctx.save();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(sx + ts * 0.22, sy + ts * 0.2, ts * 0.56, ts * 0.68);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx + ts * 0.26, sy + ts * 0.16, ts * 0.48, ts * 0.44);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + ts * 0.22, sy + ts * 0.2, ts * 0.56, ts * 0.68);
      ctx.restore();
      return true;
    }
    case 'wood_post': {
      ctx.save();
      ctx.fillStyle = '#854d1e';
      ctx.fillRect(sx + ts * 0.4, sy + ts * 0.24, ts * 0.2, ts * 0.6);
      ctx.strokeStyle = '#47250d';
      ctx.strokeRect(sx + ts * 0.4, sy + ts * 0.24, ts * 0.2, ts * 0.6);
      ctx.restore();
      return true;
    }
    case 'banner_purple': {
      ctx.save();
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.moveTo(sx + ts * 0.3, sy + ts * 0.1);
      ctx.lineTo(sx + ts * 0.7, sy + ts * 0.1);
      ctx.lineTo(sx + ts * 0.7, sy + ts * 0.65);
      ctx.lineTo(cx, sy + ts * 0.78);
      ctx.lineTo(sx + ts * 0.3, sy + ts * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'lava_cauldron': {
      const pulse = 0.8 + 0.2 * Math.sin(perfNow * 0.008);
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(cx, cy + ts * 0.05, ts * 0.44, 0, Math.PI * 2);
      ctx.fill();
      const lg = ctx.createRadialGradient(cx, cy, 2, cx, cy, ts * 0.34);
      lg.addColorStop(0, '#fef08a');
      lg.addColorStop(0.45, '#f97316');
      lg.addColorStop(1, '#dc2626');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(cx, cy, ts * (0.31 + 0.02 * pulse), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'armillary': {
      ctx.save();
      ctx.fillStyle = '#a16207';
      ctx.fillRect(cx - ts * 0.14, sy + ts * 0.68, ts * 0.28, ts * 0.18);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy - ts * 0.04, ts * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - ts * 0.04, ts * 0.3, ts * 0.13, 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - ts * 0.04, ts * 0.3, ts * 0.13, -0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'shrine_pedestal': {
      ctx.save();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx + ts * 0.24, sy + ts * 0.26, ts * 0.52, ts * 0.58);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx + ts * 0.28, sy + ts * 0.16, ts * 0.44, ts * 0.26);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(sx + ts * 0.34, sy + ts * 0.48, ts * 0.32, ts * 0.14);
      ctx.restore();
      return true;
    }
    case 'shrine_energy':
    case 'shrine_earth':
    case 'shrine_ice':
    case 'shrine_fire': {
      const zap = Math.sin(perfNow * 0.025 + pr.x * 2);
      ctx.save();
      // Base do altar elemental
      if (pr.kind === 'shrine_energy') {
        ctx.fillStyle = '#d6b672';
        ctx.beginPath();
        ctx.ellipse(cx, cy + ts * 0.08, ts * 0.42, ts * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + ts * 0.28, sy + ts * 0.18, ts * 0.44, ts * 0.52);
      } else if (pr.kind === 'shrine_earth') {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(cx, cy + ts * 0.06, ts * 0.44, ts * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#65a30d';
        ctx.fillRect(sx + ts * 0.26, sy + ts * 0.22, ts * 0.48, ts * 0.42);
      } else if (pr.kind === 'shrine_ice') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(sx + ts * 0.14, sy + ts * 0.36);
        ctx.lineTo(sx + ts * 0.56, sy + ts * 0.14);
        ctx.lineTo(sx + ts * 0.88, sy + ts * 0.56);
        ctx.lineTo(sx + ts * 0.44, sy + ts * 0.82);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.ellipse(cx, cy + ts * 0.06, ts * 0.44, ts * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, cy, ts * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      // Raios azul-brancos crepitantes sobre os 4 altares elementais
      ctx.strokeStyle = zap > 0 ? '#e0f2fe' : '#60a5fa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - ts * 0.24, cy - ts * 0.12);
      ctx.lineTo(cx, cy + zap * ts * 0.08);
      ctx.lineTo(cx + ts * 0.24, cy - ts * 0.04);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'blood_altar': {
      ctx.save();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx + ts * 0.16, sy + ts * 0.18, ts * 0.68, ts * 0.64);
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(cx, cy, ts * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'deco_treasure_hoard':
    case 'deco_bank_treasure':
    case 'deco_gold_chest': {
      // Decoração visual pura (moedas, armadura dourada, baú, cristais) — NUNCA pegável!
      ctx.save();
      ctx.fillStyle = '#eab308';
      for (let i = 0; i < 6; i++) {
        const gx = sx + ts * (0.2 + ((i * 29) % 60) / 100);
        const gy = sy + ts * (0.28 + ((i * 43) % 50) / 100);
        ctx.beginPath();
        ctx.arc(gx, gy, ts * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(gx - 1, gy - 1, ts * 0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#eab308';
      }
      if (pr.kind === 'deco_gold_chest') {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(sx + ts * 0.22, sy + ts * 0.22, ts * 0.52, ts * 0.36);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + ts * 0.22, sy + ts * 0.22, ts * 0.52, ts * 0.36);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(sx + ts * 0.72, sy + ts * 0.38, ts * 0.12, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'deco_bank_treasure') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx + ts * 0.14, cy - ts * 0.08, ts * 0.11, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - ts * 0.1, sy + ts * 0.16, ts * 0.22, ts * 0.24);
      }
      ctx.restore();
      return true;
    }
    case 'deco_alchemy':
    case 'deco_arena_gear':
    case 'deco_post': {
      ctx.save();
      ctx.fillStyle = '#854d1e';
      ctx.fillRect(sx + ts * 0.14, sy + ts * 0.24, ts * 0.72, ts * 0.54);
      ctx.fillStyle = '#b47438';
      ctx.fillRect(sx + ts * 0.14, sy + ts * 0.18, ts * 0.72, ts * 0.24);
      if (pr.kind === 'deco_alchemy') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(sx + ts * 0.34, sy + ts * 0.26, ts * 0.09, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(sx + ts * 0.64, sy + ts * 0.26, ts * 0.09, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'deco_arena_gear') {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(sx + ts * 0.32, sy + ts * 0.16, ts * 0.36, ts * 0.24);
      } else {
        ctx.fillStyle = '#f5f5f4';
        ctx.fillRect(sx + ts * 0.28, sy + ts * 0.18, ts * 0.44, ts * 0.22);
      }
      ctx.restore();
      return true;
    }
    default:
      return false;
  }
}
