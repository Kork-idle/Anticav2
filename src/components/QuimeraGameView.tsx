import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Crosshair,
  Download,
  Eye,
  Gem,
  Gift,
  Hammer,
  Home,
  IdCard,
  LogOut,
  Map as MapIcon,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  Minus,
  Package,
  PawPrint,
  Plus,
  RotateCcw,
  Scale,
  Settings,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { DragScrollBox } from './DragScrollBox';
import { ActiveModalType, Modals } from './Modals';
import { VirtualJoystick } from './VirtualJoystick';
import {
  CONFIG,
  EquipSlot,
  getHotkeysForVocation,
  HotkeyPresetId,
  ItemDef,
  MOUNTS,
  Rarity,
} from '../game/config';
import { ChatChannel, GameEngine, HUDSnapshot } from '../game/engine';
import { SoundFX } from '../game/sound';
import { SpriteEngine } from '../game/sprites';
import { EMPTY_SLOT_SVG_URLS } from '../game/svgIcons';
import { useOnlineStatus, usePWAInstall } from '../game/usePWAInstall';
import type { CharacterData } from '../types/character';

interface QuimeraGameViewProps {
  character: CharacterData;
  onSyncCharacter?: (patch: Partial<CharacterData>) => void;
  onBackToCharacters: () => void;
}

type LeftWidgetId = 'analyzer' | 'battle' | 'tasks';
type RightWidgetId = 'skills' | 'backpack' | 'spells';
type AnyWidgetId = LeftWidgetId | RightWidgetId;

const PAPERDOLL_LAYOUT: Array<{ slot: EquipSlot | 'soul' | 'cap' | null; label: string; shortLabel: string }> = [
  { slot: 'amuleto', label: 'Amuleto', shortLabel: 'AMUL' },
  { slot: 'elmo', label: 'Elmo', shortLabel: 'ELMO' },
  { slot: 'mochila', label: 'Backpack', shortLabel: 'BP' },
  { slot: 'arma', label: 'Arma', shortLabel: 'ARMA' },
  { slot: 'armadura', label: 'Armadura', shortLabel: 'ARM' },
  { slot: 'escudo', label: 'Escudo', shortLabel: 'ESC' },
  { slot: 'anel', label: 'Anel', shortLabel: 'ANEL' },
  { slot: 'pernas', label: 'Calças', shortLabel: 'CALÇA' },
  { slot: 'municao', label: 'Munição', shortLabel: 'MUN' },
  { slot: 'soul', label: 'Soul', shortLabel: 'Soul' },
  { slot: 'botas', label: 'Botas', shortLabel: 'BOTA' },
  { slot: 'cap', label: 'Cap', shortLabel: 'Cap' },
];

const EMPTY_SLOT_TOOLTIPS: Record<EquipSlot, { title: string; sub: string; extra: string }> = {
  amuleto: {
    title: 'Slot de Amuleto',
    sub: 'Equipe um colar ou amuleto mágico para proteção adicional.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  elmo: {
    title: 'Slot de Elmo',
    sub: 'Equipe um elmo ou capacete para aumentar sua defesa.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  mochila: {
    title: 'Slot de Backpack',
    sub: 'Equipe uma mochila para armazenar seus itens.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  arma: {
    title: 'Slot de Arma',
    sub: 'Equipe uma espada, arco ou cajado para aumentar seu ataque.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  armadura: {
    title: 'Slot de Armadura',
    sub: 'Equipe um peitoral ou túnica para defesa física.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  escudo: {
    title: 'Slot de Escudo',
    sub: 'Equipe um escudo ou grimório para bloqueio.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  anel: {
    title: 'Slot de Anel',
    sub: 'Equipe um anel encantado para bônus extras.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  pernas: {
    title: 'Slot de Calças',
    sub: 'Equipe perneiras reforçadas para aumentar defesa.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  municao: {
    title: 'Slot de Munição / Flechas',
    sub: 'Equipe flechas ou munições para ampliar seu dano.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
  botas: {
    title: 'Slot de Botas',
    sub: 'Equipe botas para defesa e velocidade.',
    extra: 'Vazio · Arraste ou dê duplo clique na mochila',
  },
};

function EmptySlotSilhouette({ slot }: { slot: EquipSlot }) {
  return (
    <img
      src={EMPTY_SLOT_SVG_URLS[`empty_${slot}`]}
      alt=""
      aria-hidden="true"
      className="rpg-slot-silhouette pointer-events-none select-none"
    />
  );
}

type DragPayload =
  | { source: 'bp'; index: number }
  | { source: 'equip'; slot: EquipSlot }
  | null;

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}h${String(m).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatCompact(n: number): string {
  if (Math.abs(n) >= 100000) return `${(n / 1000).toFixed(0)}k`;
  if (Math.abs(n) >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString('pt-BR');
}

function detectTouchCapable(): boolean {
  if (typeof window === 'undefined') return false;
  const isCoarse =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(any-pointer: coarse)').matches;
  const ua = window.navigator.userAgent || '';
  const isMobileUA = /android|iphone|ipad|ipod|mobile|tablet|silk|kindle/i.test(ua);
  const hasTouch = (window.navigator.maxTouchPoints ?? 0) > 0 || 'ontouchstart' in window;
  return isCoarse || isMobileUA || hasTouch;
}

function detectMobileHUD(): boolean {
  if (typeof window === 'undefined') return false;
  const isCoarse =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(any-pointer: coarse)').matches;
  const ua = window.navigator.userAgent || '';
  const isMobileUA = /android|iphone|ipad|ipod|mobile|tablet|silk|kindle/i.test(ua);
  const hasTouch = (window.navigator.maxTouchPoints ?? 0) > 0 || 'ontouchstart' in window;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w < 1024) return true;
  if ((isCoarse || isMobileUA || hasTouch) && h <= 620) return true;
  return false;
}

export const QuimeraGameView: React.FC<QuimeraGameViewProps> = ({
  character,
  onSyncCharacter,
  onBackToCharacters,
}) => {
  const gameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapContainerRef = useRef<HTMLElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const dragRef = useRef<DragPayload>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);
  const onSyncRef = useRef(onSyncCharacter);
  const lastSyncedRef = useRef<{ level: number; xp: number; gold: number }>({
    level: character.level,
    xp: character.xp ?? 0,
    gold: character.gold ?? 0,
  });

  onSyncRef.current = onSyncCharacter;

  const [hud, setHud] = useState<HUDSnapshot | null>(null);
  const [, setSpriteVersion] = useState(0);
  const [selectedBp, setSelectedBp] = useState<number>(-1);
  const [soundOn, setSoundOn] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [chatTab, setChatTab] = useState<ChatChannel>('local');
  const [chatInput, setChatInput] = useState('');
  const [chatOpen, setChatOpen] = useState(true);

  // Collapsible sidebars & minimizable widgets (classic Tibia style — começam zeradas!)
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightExtraOpen, setRightExtraOpen] = useState(false);
  const [paperdollOpen, setPaperdollOpen] = useState(true);
  const [menusOpen, setMenusOpen] = useState(true);

  const dockStorageKey = `quimera_dock_layout_${character.id}`;
  const defaultHeights: Record<AnyWidgetId, number> = {
    analyzer: 138,
    battle: 132,
    tasks: 64,
    skills: 175,
    backpack: 164,
    spells: 138,
  };

  const [leftWidgets, setLeftWidgets] = useState<AnyWidgetId[]>(() => {
    try {
      const raw = localStorage.getItem(dockStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.left)) return parsed.left;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [rightWidgets, setRightWidgets] = useState<AnyWidgetId[]>(() => {
    try {
      const raw = localStorage.getItem(dockStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.right)) return parsed.right;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [minimizedWidgets, setMinimizedWidgets] = useState<Record<AnyWidgetId, boolean>>({
    analyzer: false,
    battle: false,
    tasks: false,
    skills: false,
    backpack: false,
    spells: false,
  });

  const [widgetHeights, setWidgetHeights] = useState<Record<AnyWidgetId, number>>(() => {
    try {
      const raw = localStorage.getItem(dockStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.heights) return { ...defaultHeights, ...parsed.heights };
      }
    } catch {
      // ignore
    }
    return defaultHeights;
  });

  const dragWidgetRef = useRef<{ id: AnyWidgetId; fromSide: 'left' | 'right' } | null>(null);
  const [dragOverSide, setDragOverSide] = useState<'left' | 'right' | null>(null);
  const [dragOverWidget, setDragOverWidget] = useState<AnyWidgetId | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        dockStorageKey,
        JSON.stringify({ left: leftWidgets, right: rightWidgets, heights: widgetHeights }),
      );
    } catch {
      // ignore
    }
  }, [dockStorageKey, leftWidgets, rightWidgets, widgetHeights]);

  // Detecção de tela Mobile Horizontal (iOS / Android) vs Desktop PC
  const [isMobileHUD, setIsMobileHUD] = useState<boolean>(() => detectMobileHUD());
  const [isTouchCapable, setIsTouchCapable] = useState<boolean>(() => detectTouchCapable());
  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'left' | 'right'>('none');
  const [mobileTabDrawer, setMobileTabDrawer] = useState<'none' | 'equip' | 'backpack' | AnyWidgetId>('none');
  const [mobileMenusOpen, setMobileMenusOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [mobileLogExpanded, setMobileLogExpanded] = useState(true);
  const [mobileHotkeyPage, setMobileHotkeyPage] = useState<0 | 1>(0);
  const [selectedEquipSlot, setSelectedEquipSlot] = useState<EquipSlot | null>(null);

  // Modals
  const [activeModal, setActiveModal] = useState<ActiveModalType>('none');
  const [tasksInitialTab, setTasksInitialTab] = useState<'tasks' | 'ranking'>('tasks');
  const [outfitInitialTab, setOutfitInitialTab] = useState<'outfit' | 'mount' | 'tokens'>('outfit');

  // Player right-click / long-press context menu
  const [playerMenuPos, setPlayerMenuPos] = useState<{ x: number; y: number } | null>(null);

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    sub: string;
    extra?: string;
  } | null>(null);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const engine = new GameEngine((snap) => setHud(snap), {
      id: character.id,
      name: character.name,
      vocation: character.charClass,
      sex: character.sex,
      level: character.level,
      xp: character.xp ?? 0,
      gold: character.gold ?? 0,
    });
    engineRef.current = engine;

    if (gameCanvasRef.current && minimapCanvasRef.current) {
      engine.attachCanvases(gameCanvasRef.current, minimapCanvasRef.current);
    }
    engine.start();

    const unsubSprites = SpriteEngine.onUpdate(() => setSpriteVersion((v) => v + 1));
    const onResize = () => {
      setIsMobileHUD(detectMobileHUD());
      setIsTouchCapable(detectTouchCapable());
      engine.resizeCanvas();
    };
    const onOrientationChange = () => {
      setIsMobileHUD(detectMobileHUD());
      setIsTouchCapable(detectTouchCapable());
      engine.resizeCanvas();
      setTimeout(() => {
        setIsMobileHUD(detectMobileHUD());
        setIsTouchCapable(detectTouchCapable());
        engine.resizeCanvas();
      }, 160);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrientationChange);

    const onKeyDown = (ev: KeyboardEvent) => {
      const targetTag = (ev.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') return;

      const fMatch = /^F([1-9]|1[0-2])$/.exec(ev.key);
      if (fMatch) {
        ev.preventDefault();
        engine.triggerHotkey(Number(fMatch[1]) - 1, false);
        return;
      }
      if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
        ev.preventDefault();
        engine.movePlayerManualDir(0, -1);
      } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
        ev.preventDefault();
        engine.movePlayerManualDir(0, 1);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        ev.preventDefault();
        engine.movePlayerManualDir(-1, 0);
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        ev.preventDefault();
        engine.movePlayerManualDir(1, 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.removeEventListener('keydown', onKeyDown);
      unsubSprites();
      engine.saveGame();
      engine.stop();
    };
  }, [character.id]);

  // Re-anexar canvases e ResizeObserver quando alternar entre layout Mobile Horizontal e Desktop PC
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (gameCanvasRef.current && minimapCanvasRef.current) {
      engine.attachCanvases(gameCanvasRef.current, minimapCanvasRef.current);
      engine.resizeCanvas();
    }
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
      ro = new ResizeObserver(() => engine.resizeCanvas());
      ro.observe(mapContainerRef.current);
    }
    return () => {
      ro?.disconnect();
    };
  }, [isMobileHUD]);

  // Sync player level/xp/gold back to character list
  useEffect(() => {
    if (!hud) return;
    const prev = lastSyncedRef.current;
    if (prev.level !== hud.level || prev.xp !== hud.xp || prev.gold !== hud.gold) {
      lastSyncedRef.current = { level: hud.level, xp: hud.xp, gold: hud.gold };
      onSyncRef.current?.({
        level: hud.level,
        xp: hud.xp,
        gold: hud.gold,
      });
    }
  }, [hud?.level, hud?.xp, hud?.gold]);

  // Close player context menu on outside click
  useEffect(() => {
    if (!playerMenuPos) return;
    const close = () => setPlayerMenuPos(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [playerMenuPos]);

  // Abrir modal correspondente ao clicar em um NPC na Cidade Inicial
  useEffect(() => {
    if (!hud?.lastNpcClicked) return;
    if (hud.lastNpcClicked === 'shop') {
      setActiveModal('npc');
    } else if (hud.lastNpcClicked === 'forge') {
      setActiveModal('forge');
    } else if (hud.lastNpcClicked === 'sage') {
      setTasksInitialTab('tasks');
      setActiveModal('tasks');
    }
    engineRef.current?.clearNpcClicked();
  }, [hud?.lastNpcClicked]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [hud?.chatMessages.length, chatTab]);

  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 3500);
    return () => clearTimeout(t);
  }, [confirmReset]);

  const showHintTip = (title: string, sub: string, ev: React.MouseEvent, extra?: string) => {
    setTooltip({
      x: Math.min(window.innerWidth - 245, Math.max(8, ev.clientX - 10)),
      y: Math.min(window.innerHeight - 110, ev.clientY + 16),
      title,
      sub,
      extra,
    });
  };

  const showItemTip = (
    def: ItemDef,
    qty: number,
    ev: React.MouseEvent,
    upgradeTier = 0,
    rolledRarity?: Rarity,
  ) => {
    const rarMult = rolledRarity === 'epic' ? 1.3 : rolledRarity === 'rare' ? 1.15 : 1;
    const mult = (1 + upgradeTier * 0.22) * rarMult;
    const stats: string[] = [];
    if (def.atk) stats.push(`Ataque: +${Math.round(def.atk * mult)}`);
    if (def.def) stats.push(`Defesa: +${Math.round(def.def * mult)}`);
    if (def.speed) stats.push(`Velocidade: +${def.speed}%`);
    if (def.healHp) stats.push(`Cura ~${def.healHp} HP`);
    if (def.healMp) stats.push(`Restaura ~${def.healMp} MP`);
    if (def.reqLevel && def.reqLevel > 1) stats.push(`Nível mín.: ${def.reqLevel}`);
    if (def.vocations !== undefined) {
      const vocLabel =
        def.vocationLabel ||
        (def.vocations.length > 0
          ? def.vocations.map((v) => CONFIG.vocations[v].name).join('/')
          : 'Restrita');
      stats.push(`Vocação: ${vocLabel}`);
    }
    if (def.sellPrice) stats.push(`Venda: ${Math.round(def.sellPrice * rarMult)} gp`);
    const rarLabel =
      rolledRarity === 'epic' ? ' [Épico +30%]' : rolledRarity === 'rare' ? ' [Raro +15%]' : '';
    setTooltip({
      x: Math.min(window.innerWidth - 245, ev.clientX + 14),
      y: Math.min(window.innerHeight - 130, ev.clientY + 14),
      title: `${def.name}${upgradeTier > 0 ? ` +${upgradeTier}` : ''}${rarLabel}${qty > 1 ? ` (x${qty})` : ''}`,
      sub: def.desc || stats.join(' · '),
      extra: def.desc && stats.length ? stats.join(' · ') : undefined,
    });
  };

  const openMarketTab = (tab: 'market' | 'npc' | 'forge') => {
    setActiveModal(tab);
  };

  const openTasksTab = (tab: 'tasks' | 'ranking') => {
    setTasksInitialTab(tab);
    setActiveModal('tasks');
  };

  const openOutfitTab = (tab: 'outfit' | 'mount' | 'tokens') => {
    setOutfitInitialTab(tab);
    setActiveModal('outfit');
  };

  const isDesktop = () => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const isWidgetOpen = (id: AnyWidgetId) => leftWidgets.includes(id) || rightWidgets.includes(id);

  const closeWidget = (id: AnyWidgetId) => {
    setLeftWidgets((prev) => prev.filter((x) => x !== id));
    setRightWidgets((prev) => prev.filter((x) => x !== id));
  };

  const moveWidgetToSide = (id: AnyWidgetId, targetSide: 'left' | 'right', insertBeforeId?: AnyWidgetId) => {
    setLeftWidgets((prevLeft) => {
      const cleanLeft = prevLeft.filter((x) => x !== id);
      if (targetSide !== 'left') return cleanLeft;
      if (insertBeforeId && cleanLeft.includes(insertBeforeId)) {
        const idx = cleanLeft.indexOf(insertBeforeId);
        const next = [...cleanLeft];
        next.splice(idx, 0, id);
        return next;
      }
      return [...cleanLeft, id];
    });
    setRightWidgets((prevRight) => {
      const cleanRight = prevRight.filter((x) => x !== id);
      if (targetSide !== 'right') return cleanRight;
      if (insertBeforeId && cleanRight.includes(insertBeforeId)) {
        const idx = cleanRight.indexOf(insertBeforeId);
        const next = [...cleanRight];
        next.splice(idx, 0, id);
        return next;
      }
      return [...cleanRight, id];
    });
    if (isDesktop()) {
      if (targetSide === 'left') setLeftOpen(true);
      else setRightExtraOpen(true);
    } else {
      setMobileDrawer(targetSide);
    }
  };

  const toggleWidget = (id: AnyWidgetId) => {
    if (isMobileHUD) {
      if (!isWidgetOpen(id)) {
        const defaultSide: 'left' | 'right' =
          id === 'analyzer' || id === 'battle' || id === 'tasks' ? 'left' : 'right';
        setMinimizedWidgets((p) => ({ ...p, [id]: false }));
        if (defaultSide === 'left') setLeftWidgets((p) => (p.includes(id) ? p : [...p, id]));
        else setRightWidgets((p) => (p.includes(id) ? p : [...p, id]));
      }
      setMobileTabDrawer(id === 'backpack' ? 'backpack' : id);
      setMobileMenusOpen(false);
      return;
    }

    const inLeft = leftWidgets.includes(id);
    const inRight = rightWidgets.includes(id);
    if (inLeft || inRight) {
      closeWidget(id);
      return;
    }
    const defaultSide: 'left' | 'right' =
      id === 'analyzer' || id === 'battle' || id === 'tasks' ? 'left' : 'right';
    setMinimizedWidgets((p) => ({ ...p, [id]: false }));
    moveWidgetToSide(id, defaultSide);
  };

  const toggleWidgetVerticalMax = (id: AnyWidgetId) => {
    setMinimizedWidgets((p) => ({ ...p, [id]: false }));
    setWidgetHeights((prev) => {
      const cur = prev[id] ?? 140;
      const isExpanded = cur >= 250;
      return { ...prev, [id]: isExpanded ? defaultHeights[id] : 310 };
    });
  };

  const startWidgetResize = (id: AnyWidgetId, ev: React.PointerEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    const startY = ev.clientY;
    const startH = widgetHeights[id] ?? 140;
    const onMove = (moveEv: PointerEvent) => {
      const delta = moveEv.clientY - startY;
      const clamped = Math.max(36, Math.min(440, startH + delta));
      setWidgetHeights((prev) => ({ ...prev, [id]: clamped }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const toggleLeftSidebar = () => {
    if (isDesktop()) {
      setLeftOpen((v) => !v);
    } else {
      setMobileDrawer((v) => (v === 'left' ? 'none' : 'left'));
    }
    setTimeout(() => engineRef.current?.resizeCanvas(), 60);
  };

  const toggleRightSidebar = () => {
    if (isDesktop()) {
      setRightExtraOpen((v) => !v);
    } else {
      setMobileDrawer((v) => (v === 'right' ? 'none' : 'right'));
    }
    setTimeout(() => engineRef.current?.resizeCanvas(), 60);
  };

  const visibleChat = (hud?.chatMessages ?? []).filter((m) => m.channel === chatTab);
  const equippedBackpackId = hud?.equipment.mochila ?? null;
  const hasBackpackEquipped = Boolean(equippedBackpackId);
  const recoveryBackpackIdx =
    !hasBackpackEquipped && hud
      ? hud.backpack.findIndex((s) => s && CONFIG.items[s.itemId]?.slot === 'mochila')
      : -1;
  const recoveryBackpackDef =
    recoveryBackpackIdx >= 0 && hud?.backpack[recoveryBackpackIdx]
      ? CONFIG.items[hud.backpack[recoveryBackpackIdx]!.itemId]
      : null;

  const selectedSlotObj = hasBackpackEquipped && hud && selectedBp >= 0 ? hud.backpack[selectedBp] : null;
  const selectedDef = selectedSlotObj ? CONFIG.items[selectedSlotObj.itemId] : null;

  const activeTaskDef =
    CONFIG.tasks.find((t) => t.id === (hud?.tasks.activeId || 'task_tick')) || CONFIG.tasks[0];
  const activeTaskMonster = CONFIG.monsters[activeTaskDef.monsterType];
  const activeTaskProg = hud?.tasks.progress[activeTaskDef.id] || 0;
  const activeTaskPct = Math.min(100, (activeTaskProg / activeTaskDef.required) * 100);

  const activeHotkeys = getHotkeysForVocation(hud?.vocation ?? character.charClass);
  const activeVoc = CONFIG.vocations[hud?.vocation ?? character.charClass] || CONFIG.vocations.knight;
  const activeMountDef = MOUNTS.find((m) => m.id === (hud?.mountId || 'cavalo_colorido')) || MOUNTS[0];

  /* ==============================================================
   * RENDERERS DOS WIDGETS ARRASTÁVEIS & REDIMENSIONÁVEIS (TIBIA)
   * ============================================================== */
  const WIDGET_TITLES: Record<AnyWidgetId, string> = {
    analyzer: 'Hunt Analyzer',
    battle: 'Batalha',
    tasks: 'Tasks',
    skills: 'Skills',
    backpack: 'Backpack',
    spells: 'Habilidades',
  };

  const renderWidgetBody = (id: AnyWidgetId) => {
    if (id === 'analyzer') {
      return (
        <div className="p-1.5 flex flex-col gap-1 text-[10px]">
          <div className="flex items-center justify-between gap-1 shrink-0">
            <button className="q-btn py-0.5 px-1.5 text-[9.5px]" onClick={() => openMarketTab('market')}>
              Market
            </button>
            <span className="font-num text-[#a8a8a8] text-[9.5px]">
              {hud ? formatDuration(hud.analyzer.elapsedSec) : '00:00'}
            </span>
            <button
              className="q-btn py-0.5 px-1.5 text-[9.5px]"
              onClick={() => engineRef.current?.resetAnalyzer()}
            >
              Reiniciar
            </button>
          </div>
          <div className="obsidian-inset p-1.5 space-y-0.5 text-[10px]">
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">XP</span>
              <span className="font-num text-[#f0f0f0]">
                {hud ? formatCompact(hud.analyzer.xp) : '0'}{' '}
                <span className="text-[#9e9e9e]">{hud ? formatCompact(hud.analyzer.xpHour) : '0'}/h</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">Próx. nível</span>
              <span className="font-num text-[#d8d8d8]">
                {hud?.analyzer.tnlSec ? formatDuration(hud.analyzer.tnlSec) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">Loot</span>
              <span className="font-num text-[#e8cf7d]">
                {hud ? formatCompact(hud.analyzer.lootGp) : '0'}{' '}
                <span className="text-[#9e9e9e]">{hud ? formatCompact(hud.analyzer.lootPerHour) : '0'}/h</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">Gastos</span>
              <span className="font-num text-[#f0f0f0]">
                {hud ? formatCompact(hud.analyzer.wasteGp) : '0'}{' '}
                <span className="text-[#9e9e9e]">{hud ? formatCompact(hud.analyzer.wastePerHour) : '0'}/h</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">Saldo</span>
              <span
                className={`font-num font-bold ${
                  (hud?.analyzer.balanceGp ?? 0) >= 0 ? 'text-[#6ee7b7]' : 'text-[#ef7373]'
                }`}
              >
                {hud ? `${hud.analyzer.balanceGp >= 0 ? '+' : ''}${formatCompact(hud.analyzer.balanceGp)}` : '0'}{' '}
                <span className="font-normal text-[#9e9e9e]">
                  {hud ? formatCompact(hud.analyzer.balancePerHour) : '0'}/h
                </span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c8c8c8]">Dano</span>
              <span className="font-num text-[#f0f0f0]">
                {hud ? formatCompact(hud.analyzer.damageDealt) : '0'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (id === 'battle') {
      return (
        <div className="p-1.5 flex flex-col gap-1 text-[10px]">
          <div className="flex items-center gap-1 shrink-0">
            <select
              className="tibia-input flex-1 px-1.5 py-0.5 text-[10px] text-[#e0e0e0]"
              value={hud?.targetPriority ?? 'nearest'}
              onChange={(e) =>
                engineRef.current?.updateAutoHuntConfig({
                  targetPriority: e.target.value as 'nearest' | 'lowest_hp' | 'highest_xp',
                })
              }
            >
              <option value="nearest">Mais perto</option>
              <option value="lowest_hp">Menor HP</option>
              <option value="highest_xp">Maior XP</option>
            </select>
            <button className="q-btn py-0.5 px-1.5 text-[9.5px]" onClick={() => setActiveModal('autohunt')}>
              Filtros
            </button>
          </div>
          <div className="obsidian-inset p-1 space-y-1">
            {hud && hud.battleList.length > 0 ? (
              hud.battleList.map((m) => {
                const pct = Math.max(0, Math.min(100, (m.hp / m.maxHp) * 100));
                const isTarget = hud.targetName === m.name && hud.targetHp === m.hp;
                return (
                  <button
                    key={m.uid}
                    onClick={() => engineRef.current?.selectMonster(m.uid)}
                    className={`w-full flex items-center gap-1.5 p-1 text-left border ${
                      isTarget
                        ? 'bg-[#423232] border-[#c43a3a]'
                        : 'bg-[#2a2a2a] border-[#141414] hover:bg-[#353535]'
                    }`}
                  >
                    <img
                      src={SpriteEngine.getUrl(`${m.sprite}_down_0`)}
                      alt={m.name}
                      className="w-5 h-5 object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-[#ededed] truncate leading-tight">
                        {m.boss ? '★ ' : ''}
                        {m.name}
                      </div>
                      <div className="h-[4px] bg-[#141414] border border-[#0c0c0c] mt-0.5">
                        <div className="h-full bg-[#3eb557]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center text-[#8e8e8e] py-2 text-[9.5px]">Nenhuma criatura por perto.</div>
            )}
          </div>
        </div>
      );
    }

    if (id === 'tasks') {
      return (
        <div className="p-1.5">
          <button
            onClick={() => openTasksTab('tasks')}
            className="w-full obsidian-inset p-1.5 flex items-center gap-2 text-left hover:border-[#686868]"
          >
            <img
              src={SpriteEngine.getUrl(`${activeTaskMonster.sprite}_down_0`)}
              alt={activeTaskMonster.name}
              className="w-7 h-7 object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[10.5px] font-bold text-[#e6e6e6] truncate">{activeTaskMonster.name}</div>
              <div className="h-[10px] bg-[#141414] border border-[#0b0b0b] relative mt-0.5">
                <div className="h-full bar-task" style={{ width: `${activeTaskPct}%` }} />
                <span className="absolute inset-0 flex items-center justify-center text-[8.5px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                  {activeTaskProg}/{activeTaskDef.required}
                </span>
              </div>
            </div>
          </button>
        </div>
      );
    }

    if (id === 'skills') {
      return (
        <div className="p-1.5">
          <div className="obsidian-inset p-1.5 space-y-0.5 text-[10px]">
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Nível</span>
              <strong className="font-num text-[#f0f0f0]">{hud?.level ?? 1}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Experiência</span>
              <span className="font-num text-[#f0f0f0]">{hud ? hud.xp.toLocaleString('pt-BR') : '0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Vida</span>
              <span className="font-num text-[#f0f0f0]">{hud ? `${hud.hp} / ${hud.maxHp}` : '0 / 0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Mana</span>
              <span className="font-num text-[#f0f0f0]">{hud ? `${hud.mp} / ${hud.maxMp}` : '0 / 0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Capacidade</span>
              <span className="font-num text-[#f0f0f0]">{hud?.cap ?? 420}</span>
            </div>
            <div className="h-[1px] bg-[#181818] my-1" />
            <div className="flex justify-between">
              <span className="text-[#9ec5f0]">Nível mágico</span>
              <strong className="font-num text-[#f0f0f0]">{hud?.magicLevel ?? 1}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">
                {activeVoc.combatStyle === 'ranged_bow' ? 'Distância' : 'Espada'}
              </span>
              <strong className="font-num text-[#f0f0f0]">
                {activeVoc.combatStyle === 'ranged_bow' ? (hud?.distanceSkill ?? 10) : (hud?.swordSkill ?? 10)}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Escudo</span>
              <strong className="font-num text-[#f0f0f0]">{hud?.shieldSkill ?? 10}</strong>
            </div>
            <div className="h-[1px] bg-[#181818] my-1" />
            <div className="text-[9.5px] font-bold text-[#e8cf7d] uppercase">Atributos &amp; Bônus</div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Ataque Total</span>
              <strong className="font-num text-[#6ee7b7]">{hud?.atk ?? 0}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Defesa Total</span>
              <strong className="font-num text-[#8ec8e8]">{hud?.def ?? 0}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#c6c6c6]">Velocidade</span>
              <strong className="font-num text-[#e8cf7d]">{hud?.spdPct ?? 100}%</strong>
            </div>
          </div>
        </div>
      );
    }

    if (id === 'backpack') {
      return (
        <div className="p-1.5 pb-6 flex flex-col gap-1.5">
          {hasBackpackEquipped ? (
            <div className="grid grid-cols-4 gap-[3px] w-[160px] mx-auto">
              {Array.from({ length: 20 }).map((_, idx) => {
                const slot = hud?.backpack[idx] || null;
                const def = slot ? CONFIG.items[slot.itemId] : null;
                const rarityCls = slot?.rarity && slot.rarity !== 'common' ? `rarity-${slot.rarity}` : '';
                const isOver = dragOverKey === `bp:${idx}`;

                return (
                  <button
                    key={idx}
                    type="button"
                    draggable={false}
                    onClick={() => setSelectedBp(idx)}
                    onDoubleClick={() => engineRef.current?.equipFromBackpack(idx)}
                    onMouseEnter={(e) => def && slot && showItemTip(def, slot.qty, e, 0, slot.rarity)}
                    onMouseLeave={() => setTooltip(null)}
                    className={`rpg-slot aspect-square ${rarityCls} ${
                      selectedBp === idx ? 'selected' : ''
                    } ${isOver ? 'drag-over' : ''}`}
                  >
                    {def && slot && (
                      <>
                        <img src={SpriteEngine.getUrl(def.icon)} alt={def.name} referrerPolicy="no-referrer" />
                        {slot.qty > 1 && <span className="slot-qty">{slot.qty}</span>}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="obsidian-inset p-2 text-center text-[10px] space-y-1.5">
              <p className="text-[#c8c8c8]">Equipe uma mochila no slot de Backpack.</p>
              {recoveryBackpackDef && recoveryBackpackIdx >= 0 && (
                <button
                  className="q-btn btn-emerald w-full text-[10px]"
                  onClick={() => engineRef.current?.equipFromBackpack(recoveryBackpackIdx)}
                >
                  Reequipar {recoveryBackpackDef.name}
                </button>
              )}
            </div>
          )}

          {hasBackpackEquipped && (
            <div className="flex items-center justify-between gap-1 text-[9.5px] pt-0.5 px-1">
              <span className="text-[#a8a8a8] truncate flex-1">
                {selectedDef
                  ? `${selectedDef.name} (${selectedSlotObj?.qty}x)`
                  : isMobileHUD
                    ? 'Toque para selecionar'
                    : '2 cliques equipa'}
              </span>
              <button
                className="q-btn py-0.5 px-2 text-[9.5px]"
                disabled={!selectedDef}
                onClick={() => {
                  if (selectedBp >= 0) engineRef.current?.equipFromBackpack(selectedBp);
                }}
              >
                Usar
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="p-1.5 pb-4">
        <div className="p-1.5 obsidian-inset space-y-1">
          {activeHotkeys
            .filter((hk) => hk.type !== 'potion')
            .map((hk, idx) => (
              <button
                key={hk.id}
                onClick={() => engineRef.current?.triggerHotkey(activeHotkeys.indexOf(hk), false)}
                className="w-full flex items-center gap-1.5 bg-[#2a2a2a] hover:bg-[#363636] border border-[#121212] p-1 text-left"
              >
                <img src={SpriteEngine.getUrl(hk.icon)} alt={hk.name} className="w-6 h-6 object-contain shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold text-[#efefef] truncate">{hk.name}</div>
                  <div className="text-[9px] text-[#9e9e9e] font-num">
                    {hk.mana || 0} mana · {Math.round(hk.cooldownMs / 1000)}s · tecla {idx + 1}
                  </div>
                </div>
              </button>
            ))}
        </div>
      </div>
    );
  };

  const renderDockWidget = (id: AnyWidgetId, side: 'left' | 'right') => {
    const min = minimizedWidgets[id];
    const h = widgetHeights[id] ?? defaultHeights[id];
    const isDropTarget = dragOverWidget === id;
    return (
      <section
        key={id}
        onDragOver={(e) => {
          if (!dragWidgetRef.current || dragWidgetRef.current.id === id) return;
          e.preventDefault();
          e.stopPropagation();
          setDragOverWidget(id);
          setDragOverSide(side);
        }}
        onDragLeave={() => {
          if (dragOverWidget === id) setDragOverWidget(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const payload = dragWidgetRef.current;
          dragWidgetRef.current = null;
          setDragOverWidget(null);
          setDragOverSide(null);
          if (payload && payload.id !== id) {
            moveWidgetToSide(payload.id, side, id);
          }
        }}
        className={`obsidian-panel flex flex-col shrink-0 ${
          isDropTarget ? 'outline outline-1 outline-[#e8cf7d]' : ''
        }`}
      >
        {/* CABEÇALHO ARRASTÁVEL + MOVER LADO + MAXIMIZAR/MINIMIZAR + FECHAR */}
        <div
          draggable
          onDragStart={(e) => {
            dragWidgetRef.current = { id, fromSide: side };
            e.dataTransfer.effectAllowed = 'move';
          }}
          onDragEnd={() => {
            dragWidgetRef.current = null;
            setDragOverWidget(null);
            setDragOverSide(null);
          }}
          className="panel-header cursor-grab active:cursor-grabbing select-none"
        >
          <span className="truncate">{WIDGET_TITLES[id]}</span>
          <div className="flex items-center gap-[2px] shrink-0">
            <button
              className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] flex items-center justify-center text-[#dcdcdc] hover:bg-[#585858]"
              onClick={() => moveWidgetToSide(id, side === 'left' ? 'right' : 'left')}
              onMouseEnter={(e) =>
                showHintTip(
                  side === 'left' ? 'Mover para Aba Direita' : 'Mover para Aba Esquerda',
                  'Ou arraste o cabeçalho direto para o lado desejado',
                  e,
                )
              }
              onMouseLeave={() => setTooltip(null)}
              aria-label="Mover para o outro lado"
            >
              <ArrowLeftRight className="w-2.5 h-2.5" />
            </button>
            <button
              className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] flex items-center justify-center text-[#dcdcdc] hover:bg-[#585858]"
              onClick={() => toggleWidgetVerticalMax(id)}
              onMouseEnter={(e) => showHintTip('Maximizar / Restaurar altura', 'Expande ou compacta verticalmente', e)}
              onMouseLeave={() => setTooltip(null)}
              aria-label="Maximizar ou restaurar altura"
            >
              {h >= 250 ? <Minimize2 className="w-2.5 h-2.5" /> : <Maximize2 className="w-2.5 h-2.5" />}
            </button>
            <button
              className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] flex items-center justify-center text-[#dcdcdc] hover:bg-[#585858]"
              onClick={() => setMinimizedWidgets((p) => ({ ...p, [id]: !p[id] }))}
              aria-label={`Minimizar ${WIDGET_TITLES[id]}`}
            >
              {min ? <Plus className="w-2.5 h-2.5" /> : <Minus className="w-2.5 h-2.5" />}
            </button>
            <button
              className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] flex items-center justify-center text-[#dcdcdc] hover:bg-[#6e3232]"
              onClick={() => closeWidget(id)}
              aria-label={`Fechar ${WIDGET_TITLES[id]}`}
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        {/* CORPO COM ALTURA AJUSTÁVEL + BARRA DE REDIMENSIONAMENTO VERTICAL */}
        {!min && (
          <>
            <DragScrollBox style={{ height: `${h}px` }} className="min-h-0">
              {renderWidgetBody(id)}
            </DragScrollBox>
            <div
              onPointerDown={(e) => startWidgetResize(id, e)}
              onDoubleClick={() => toggleWidgetVerticalMax(id)}
              onMouseEnter={(e) =>
                showHintTip('Redimensionar altura', 'Arraste para cima ou para baixo para ajustar o tamanho', e)
              }
              onMouseLeave={() => setTooltip(null)}
              className="h-[6px] bg-[#303030] hover:bg-[#494949] border-t border-[#121212] cursor-ns-resize touch-none flex items-center justify-center select-none"
            >
              <span className="w-5 h-[2px] bg-[#666666]" />
            </div>
          </>
        )}
      </section>
    );
  };

  /* ==============================================================
   * RENDER DO MENU DE ÍCONES CLÁSSICO (MAIOR & SEM TEXTO NOS BOTÕES)
   * ============================================================== */
  const renderMenusPanel = () => {
    const iconBtnCls =
      'w-full h-[32px] lg:h-[36px] bg-[#464646] hover:bg-[#565656] border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22),inset_-1px_-1px_0_rgba(0,0,0,0.45)] flex items-center justify-center text-[#dfdfdf] active:translate-y-[0.5px] transition-colors cursor-pointer';

    return (
      <section className="obsidian-panel flex flex-col shrink-0">
        <div className="panel-header">
          <span>Menus</span>
          <button
            className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] flex items-center justify-center text-[#dcdcdc] hover:bg-[#585858]"
            onClick={() => setMenusOpen((v) => !v)}
            aria-label="Minimizar Menus"
          >
            {menusOpen ? <Minus className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}
          </button>
        </div>

        {menusOpen && (
          <div className="p-2 flex flex-col gap-2">
            {/* Linha Principal (Antica Coins, Presentes, Backpack, Market Online, Cidade) */}
            <div className="grid grid-cols-5 gap-[4px]">
              <button
                className={`${iconBtnCls} !bg-[#7a5c1d] !border-[#2d2107] !text-[#fde68a]`}
                onClick={() => openOutfitTab('tokens')}
                onMouseEnter={(e) => showHintTip('Loja Antica Coin', `Saldo atual: ${hud?.tokens ?? 0} Antica Coins`, e)}
                onMouseLeave={() => setTooltip(null)}
                aria-label="Loja Antica Coin"
              >
                <Gem className="w-[17px] h-[17px]" />
              </button>
              <button
                className={iconBtnCls}
                onClick={() => setActiveModal('bestiary')}
                onMouseEnter={(e) => showHintTip('Conquistas & Recompensas', 'Ver bônus e recompensas desbloqueadas', e)}
                onMouseLeave={() => setTooltip(null)}
                aria-label="Recompensas"
              >
                <Gift className="w-[17px] h-[17px]" />
              </button>
              <button
                className={`${iconBtnCls} ${isWidgetOpen('backpack') ? '!bg-[#2a5480] !text-white' : ''}`}
                onClick={() => toggleWidget('backpack')}
                onMouseEnter={(e) => showHintTip('Backpack (Inventário)', 'Abrir ou fechar grade da mochila na aba', e)}
                onMouseLeave={() => setTooltip(null)}
                aria-label="Backpack"
              >
                <Package className="w-[17px] h-[17px]" />
              </button>
              <button
                className={iconBtnCls}
                onClick={() => openMarketTab('market')}
                onMouseEnter={(e) => showHintTip('Market Online', 'Negociar itens entre jogadores', e)}
                onMouseLeave={() => setTooltip(null)}
                aria-label="Market Online"
              >
                <Scale className="w-[17px] h-[17px]" />
              </button>
              <button
                className={iconBtnCls}
                onClick={() => engineRef.current?.returnToTown()}
                onMouseEnter={(e) => showHintTip('Cidade Inicial (NPCs)', 'Voltar à cidade para falar com NPCs, comprar poções e vender loot', e)}
                onMouseLeave={() => setTooltip(null)}
                aria-label="Cidade Inicial"
              >
                <Home className="w-[17px] h-[17px]" />
              </button>
            </div>

            {/* CAÇA */}
            <div>
              <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-[3px]">Caça</div>
              <div className="grid grid-cols-5 gap-[4px]">
                <button
                  className={`${iconBtnCls} ${hud?.autoHunt ? '!bg-[#266936] !text-[#b9f7c7]' : ''}`}
                  onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
                  onMouseEnter={(e) =>
                    showHintTip(
                      hud?.autoHunt ? 'Auto-Hunt Ligado' : 'Auto-Hunt Desligado',
                      'Clique para ligar ou pausar a caça automática',
                      e,
                    )
                  }
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Auto-Hunt"
                >
                  <Zap className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} ${hud && hud.currentZone !== 'town' ? '!bg-[#266936] !text-[#b9f7c7]' : ''}`}
                  onClick={() => setActiveModal('hunts')}
                  onMouseEnter={(e) => showHintTip('Caçadas & Mapa', 'Teleportar para zonas de caça e chefes', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Caçadas"
                >
                  <MapIcon className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} ${isWidgetOpen('analyzer') ? '!bg-[#5a5a5a] !text-[#e8cf7d]' : ''}`}
                  onClick={() => toggleWidget('analyzer')}
                  onMouseEnter={(e) => showHintTip('Hunt Analyzer', 'Abrir ou fechar medidor de XP/h, Loot e Saldo', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Hunt Analyzer"
                >
                  <TrendingUp className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} ${isWidgetOpen('battle') ? '!bg-[#5a5a5a] !text-[#e8cf7d]' : ''}`}
                  onClick={() => toggleWidget('battle')}
                  onMouseEnter={(e) => showHintTip('Batalha', 'Mostrar criaturas próximas e selecionar alvo', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Batalha"
                >
                  <Crosshair className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} ${isWidgetOpen('tasks') ? '!bg-[#5a5a5a] !text-[#e8cf7d]' : ''}`}
                  onClick={() => toggleWidget('tasks')}
                  onMouseEnter={(e) => showHintTip('Tasks Ativas', 'Abrir painel lateral da task ou contratos', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Tasks"
                >
                  <ClipboardList className="w-[17px] h-[17px]" />
                </button>
              </div>
            </div>

            {/* PERSONAGEM */}
            <div>
              <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-[3px]">Personagem</div>
              <div className="grid grid-cols-5 gap-[4px]">
                <button
                  className={`${iconBtnCls} ${isWidgetOpen('skills') ? '!bg-[#353535] !text-[#e8cf7d]' : ''}`}
                  onClick={() => toggleWidget('skills')}
                  onMouseEnter={(e) =>
                    showHintTip('Skills & Atributos', 'Ver Nível, Magic Level, Atk, Def e Velocidade', e)
                  }
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Skills e Atributos"
                >
                  <IdCard className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} ${isWidgetOpen('spells') ? '!bg-[#5a5a5a] !text-[#e8cf7d]' : ''}`}
                  onClick={() => toggleWidget('spells')}
                  onMouseEnter={(e) => showHintTip('Habilidades & Magias', 'Abrir lista de magias da vocação', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Habilidades"
                >
                  <Sparkles className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => openOutfitTab('outfit')}
                  onMouseEnter={(e) =>
                    showHintTip('Outfits, Cores & Addons', 'Botão direito no herói ou clique aqui para customizar', e)
                  }
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Outfits"
                >
                  <Shirt className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => openOutfitTab('mount')}
                  onMouseEnter={(e) =>
                    showHintTip('Montarias', 'Selecionar, montar/desmontar ou liberar com Antica Coins', e)
                  }
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Montarias"
                >
                  <PawPrint className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => openMarketTab('forge')}
                  onMouseEnter={(e) => showHintTip('Forja (+1..+5)', 'Refinar equipamentos usando Pedras de Forja', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Forja"
                >
                  <Hammer className="w-[17px] h-[17px]" />
                </button>
              </div>
            </div>

            {/* PROGRESSO & SISTEMA */}
            <div>
              <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-[3px]">
                Progresso &amp; Sistema
              </div>
              <div className="grid grid-cols-5 gap-[4px]">
                <button
                  className={iconBtnCls}
                  onClick={() => openTasksTab('tasks')}
                  onMouseEnter={(e) => showHintTip('Contratos de Caça', 'Escolher e resgatar recompensas de Tasks', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Contratos"
                >
                  <BookOpen className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => setActiveModal('bestiary')}
                  onMouseEnter={(e) => showHintTip('Bestiário & Chefes', 'Progresso permanente contra criaturas', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Bestiário"
                >
                  <Skull className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => openTasksTab('ranking')}
                  onMouseEnter={(e) => showHintTip('Ranking Online', 'Comparar nível e XP/h no servidor', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Ranking"
                >
                  <Trophy className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => setActiveModal('autohunt')}
                  onMouseEnter={(e) => showHintTip('Táticas & Auto-Cura', 'Configurar prioridade, distância e % de poções', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Táticas e Configurações"
                >
                  <Eye className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => engineRef.current?.returnToTown()}
                  onMouseEnter={(e) => showHintTip('Santuário de Aethel', 'Voltar para Cidade Inicial e Trainers AFK', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Cidade Inicial"
                >
                  <Home className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => setActiveModal('bestiary')}
                  onMouseEnter={(e) => showHintTip('Conquistas', 'Selos e metas globais do herói', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Conquistas"
                >
                  <Award className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => engineRef.current?.returnToTown()}
                  onMouseEnter={(e) => showHintTip('Treino Offline AFK', 'Ir para os Trainers seguros de Aethel', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Trainers AFK"
                >
                  <Calendar className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={iconBtnCls}
                  onClick={() => setActiveModal('autohunt')}
                  onMouseEnter={(e) => showHintTip('Configurações', 'Ajustar opções da caça e poções', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Configurações"
                >
                  <Settings className="w-[17px] h-[17px]" />
                </button>
                <button
                  className={`${iconBtnCls} !text-[#f0a5a5] col-span-2`}
                  onClick={onBackToCharacters}
                  onMouseEnter={(e) => showHintTip('Trocar Personagem', 'Salvar e voltar à seleção de personagens', e)}
                  onMouseLeave={() => setTooltip(null)}
                  aria-label="Trocar Personagem"
                >
                  <LogOut className="w-[17px] h-[17px]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  };

  const handleMobileWidgetOpen = (id: AnyWidgetId) => {
    if (!isWidgetOpen(id)) {
      const defaultSide: 'left' | 'right' =
        id === 'analyzer' || id === 'battle' || id === 'tasks' ? 'left' : 'right';
      if (defaultSide === 'left') setLeftWidgets((p) => (p.includes(id) ? p : [...p, id]));
      else setRightWidgets((p) => (p.includes(id) ? p : [...p, id]));
    }
    setMobileTabDrawer(id === 'backpack' ? 'backpack' : id);
    setMobileMenusOpen(false);
  };

  const renderMobilePaperdollPanel = () => (
    <div className="p-2 pb-10 flex flex-col gap-1.5">
      {/* Cabeçalho de tempo / andar */}
      <div className="obsidian-inset px-2 py-1 flex items-center justify-between text-[10px]">
        <span className="font-num text-[#e8cf7d]">
          {hud?.inGameClock.timeStr ?? '12:00'} {hud?.inGameClock.period ?? 'Dia'}
        </span>
        <span className="text-[#c4c4c4]">
          {hud?.currentFloor === 1 ? (hud.currentZone === 'town' ? '2º Andar' : 'Subsolo 1') : 'Térreo'}
        </span>
      </div>

      {/* Nome + Nível + Barras */}
      <div className="flex items-center justify-between text-[11px] leading-tight px-0.5">
        <div className="flex items-center gap-1 min-w-0">
          <strong className="text-[#ededed] truncate">{hud?.playerName ?? character.name}</strong>
          <Shield className="w-3 h-3 text-[#e8cf7d] shrink-0" />
        </div>
        <span className="font-num text-[#e8cf7d] font-bold shrink-0">Nível {hud?.level ?? 1}</span>
      </div>

      <div className="space-y-[2px]">
        <div className="h-[12px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
          <div
            className="h-full bar-hp"
            style={{ width: `${hud ? Math.max(0, (hud.hp / Math.max(1, hud.maxHp)) * 100) : 100}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
            {hud ? `${hud.hp}/${hud.maxHp}` : '0/0'}
          </span>
        </div>
        <div className="h-[12px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
          <div
            className="h-full bar-mp"
            style={{ width: `${hud ? Math.max(0, (hud.mp / Math.max(1, hud.maxMp)) * 100) : 100}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
            {hud ? `${hud.mp}/${hud.maxMp}` : '0/0'}
          </span>
        </div>
        <div className="h-[4px] bg-[#141414] border border-[#0b0b0b] overflow-hidden">
          <div
            className="h-full bar-xp"
            style={{ width: `${hud ? Math.min(100, (hud.xp / Math.max(1, hud.reqXp)) * 100) : 0}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          className="q-btn w-[26px] py-0.5 px-0 text-[11px] font-bold shrink-0"
          onClick={() => setPaperdollOpen((v) => !v)}
          aria-label="Alternar Equipamentos"
        >
          {paperdollOpen ? '−' : '+'}
        </button>
        <button
          className={`q-btn flex-1 py-0.5 text-[10px] ${hud?.autoHunt ? 'btn-emerald' : ''}`}
          onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
        >
          {hud?.autoHunt ? 'Caçando' : 'Parado'}
        </button>
      </div>

      {paperdollOpen && (
        <div className="grid grid-cols-3 gap-[3px] w-[142px] mx-auto">
          {PAPERDOLL_LAYOUT.map((cell, idx) => {
            if (!cell.slot) return <div key={`m_empty_${idx}`} />;
            if (cell.slot === 'soul' || cell.slot === 'cap') {
              const isSoul = cell.slot === 'soul';
              return (
                <div
                  key={cell.slot}
                  className="bg-[#2a2a2a] border border-[#121212] shadow-[inset_1px_1px_0_rgba(0,0,0,0.5)] flex flex-col items-center justify-center py-1 leading-none"
                >
                  <span className="text-[9.5px] text-[#bdbdbd]">{isSoul ? 'Soul' : 'Cap'}</span>
                  <strong className="font-num text-[12px] text-[#f0f0f0] mt-0.5">
                    {isSoul ? (hud?.soul ?? 10) : (hud?.cap ?? 420)}
                  </strong>
                </div>
              );
            }
            const slot = cell.slot;
            const itemId = hud?.equipment[slot] ?? null;
            const def = itemId ? CONFIG.items[itemId] : null;
            const tier = hud?.equipUpgrades[slot] ?? 0;
            const rolledRarity = hud?.equipRarities[slot];
            const effRarity = rolledRarity || def?.rarity;
            const rarityCls =
              tier >= 3 ? 'rarity-legendary' : effRarity && effRarity !== 'common' ? `rarity-${effRarity}` : '';
            const isSel = selectedEquipSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedEquipSlot(isSel ? null : slot)}
                onDoubleClick={() => engineRef.current?.unequipToBackpack(slot)}
                className={`rpg-slot w-full aspect-square ${rarityCls} ${isSel ? 'outline outline-1 outline-[#f2da91]' : ''}`}
              >
                {def ? (
                  <>
                    <img src={SpriteEngine.getUrl(def.icon)} alt={def.name} referrerPolicy="no-referrer" />
                    {tier > 0 && (
                      <span className="absolute top-[1px] right-[2px] text-[9px] font-num font-bold text-[#e8cf7d] drop-shadow-[0_1px_1px_#000]">
                        +{tier}
                      </span>
                    )}
                  </>
                ) : (
                  <EmptySlotSilhouette slot={slot} />
                )}
              </button>
            );
          })}
        </div>
      )}

      {selectedEquipSlot && hud?.equipment[selectedEquipSlot] && (
        <div className="obsidian-inset px-2 py-1 flex items-center justify-between gap-2 text-[10px]">
          <span className="text-[#e8cf7d] truncate">
            {CONFIG.items[hud.equipment[selectedEquipSlot]!]?.name}
          </span>
          <button
            className="q-btn py-0.5 px-2 text-[9.5px]"
            onClick={() => {
              engineRef.current?.unequipToBackpack(selectedEquipSlot);
              setSelectedEquipSlot(null);
            }}
          >
            Desequipar
          </button>
        </div>
      )}

      <div className="flex items-center justify-between px-1.5 py-1 border-t border-[#222222] text-[10.5px]">
        <span className="text-[#c4c4c4]">Ouro</span>
        <div className="flex items-center gap-2.5 font-num">
          <strong className="text-[#e8cf7d]">{hud ? hud.gold.toLocaleString('pt-BR') : '0'}</strong>
          <button
            onClick={() => openOutfitTab('tokens')}
            className="inline-flex items-center gap-1 text-[#6ee7b7] font-bold"
          >
            <span className="w-2.5 h-2.5 bg-[#4ade80] border border-[#0b3d1e] inline-block" />
            <span>{hud?.tokens ?? 25}</span>
          </button>
        </div>
      </div>
    </div>
  );

  const mobileDrawerTabs: Array<{ id: 'equip' | 'backpack' | AnyWidgetId; label: string }> = [
    { id: 'equip', label: 'Equipamento' },
    { id: 'backpack', label: 'Mochila' },
    ...[...leftWidgets, ...rightWidgets]
      .filter((w, i, arr) => w !== 'backpack' && arr.indexOf(w) === i)
      .map((w) => ({ id: w, label: WIDGET_TITLES[w] })),
  ];

  const mobileRecentLogs = (hud?.chatMessages ?? []).slice(-4);
  const mobilePresetSlice = activeHotkeys.slice(mobileHotkeyPage * 6, mobileHotkeyPage * 6 + 6);

  if (isMobileHUD) {
    return (
      <div className="h-[100dvh] w-full overflow-hidden relative bg-[#111111] text-[#dfdfdf]">
        {/* MAPA FULL-SCREEN NO MOBILE HORIZONTAL */}
        <div
          ref={(el) => {
            mapContainerRef.current = el;
          }}
          className="absolute inset-0 w-full h-full overflow-hidden bg-[#111111]"
        >
          <canvas
            ref={gameCanvasRef}
            onClick={(e) => {
              if (suppressNextClickRef.current) {
                suppressNextClickRef.current = false;
                return;
              }
              setPlayerMenuPos(null);
              engineRef.current?.handleCanvasClick(e.clientX, e.clientY);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (engineRef.current?.isPointOnPlayer(e.clientX, e.clientY)) {
                setPlayerMenuPos({
                  x: Math.min(window.innerWidth - 190, e.clientX),
                  y: Math.min(window.innerHeight - 140, e.clientY),
                });
              }
            }}
            onTouchStart={(e) => {
              if (e.touches.length !== 1) return;
              const touch = e.touches[0];
              const tx = touch.clientX;
              const ty = touch.clientY;
              if (engineRef.current?.isPointOnPlayer(tx, ty)) {
                longPressTimerRef.current = window.setTimeout(() => {
                  suppressNextClickRef.current = true;
                  setPlayerMenuPos({
                    x: Math.min(window.innerWidth - 190, Math.max(8, tx - 60)),
                    y: Math.min(window.innerHeight - 140, Math.max(8, ty - 40)),
                  });
                }, 400);
              }
            }}
            onTouchEnd={() => {
              if (longPressTimerRef.current !== null) {
                clearTimeout(longPressTimerRef.current);
                longPressTimerRef.current = null;
              }
            }}
            onTouchMove={() => {
              if (longPressTimerRef.current !== null) {
                clearTimeout(longPressTimerRef.current);
                longPressTimerRef.current = null;
              }
            }}
            className="w-full h-full block pixelated"
          />
        </div>

        {/* TOPO DO HUD MOBILE HORIZONTAL (ESQUERDA STATUS+LOG · CENTRO ZONA/AUTO · DIREITA MENU+MINIMAPA) */}
        <div className="absolute top-1.5 inset-x-0 z-20 px-safe pt-safe flex items-start justify-between gap-1.5 pointer-events-none">
          {/* TOP-LEFT: STATUS COMPACTO + MINI COMBAT LOG FLUTUANTE */}
          <div className="pointer-events-auto flex flex-col gap-1 w-[170px] sm:w-[196px] shrink-0">
            <div className="bg-[#232323]/92 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.18)] p-1">
              <div className="flex items-center justify-between text-[9.5px] leading-none mb-0.5">
                <button
                  onClick={() => setMobileLogExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 text-[#e8cf7d] font-num"
                  aria-label="Alternar mini log"
                >
                  {mobileLogExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  <span>{hud?.inGameClock.timeStr ?? '12:00'}</span>
                </button>
                <span className="font-bold text-[#eaeaea] truncate max-w-[105px]">
                  {hud?.playerName ?? character.name} · {hud?.level ?? 1}
                </span>
              </div>

              <div className="space-y-[2px]">
                <div className="h-[11px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
                  <div
                    className="h-full bar-hp"
                    style={{ width: `${hud ? Math.max(0, (hud.hp / Math.max(1, hud.maxHp)) * 100) : 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[8.5px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                    {hud ? `${hud.hp}/${hud.maxHp}` : '0/0'}
                  </span>
                </div>
                <div className="h-[11px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
                  <div
                    className="h-full bar-mp"
                    style={{ width: `${hud ? Math.max(0, (hud.mp / Math.max(1, hud.maxMp)) * 100) : 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[8.5px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                    {hud ? `${hud.mp}/${hud.maxMp}` : '0/0'}
                  </span>
                </div>
              </div>
            </div>

            {mobileLogExpanded && !mobileChatOpen && (
              <button
                type="button"
                onClick={() => setMobileChatOpen(true)}
                className="text-left w-[240px] max-w-[44vw] space-y-[1px] pointer-events-auto"
              >
                {mobileRecentLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`bg-[#101215]/70 px-1.5 py-[1px] text-[9.5px] truncate leading-tight ${
                      entry.cls === 'log-dmg'
                        ? 'text-[#ef7373]'
                        : entry.cls === 'log-heal'
                          ? 'text-[#6fd988]'
                          : entry.cls === 'log-loot'
                            ? 'text-[#e8cf7d]'
                            : entry.cls === 'log-trade'
                              ? 'text-[#8ec8e8]'
                              : 'text-[#e2e2e2]'
                    }`}
                  >
                    {entry.sender ? <strong>{entry.sender}: </strong> : ''}
                    {entry.text}
                  </div>
                ))}
              </button>
            )}
          </div>

          {/* TOP-CENTER: BARRA DE ZONA + AUTO-HUNT + CIDADE/CAÇAR */}
          <div className="pointer-events-auto flex items-center gap-1 bg-[#1e1e1e]/92 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.16)] px-2 py-1 max-w-[300px] sm:max-w-[380px]">
            <div className="leading-tight min-w-0 mr-1">
              <div className="font-bold text-[10px] text-[#e8cf7d] truncate max-w-[96px] sm:max-w-[140px]">
                {hud?.zoneName ?? 'Santuário de Aethel'}
              </div>
              <div className="text-[8.5px] text-[#b4b4b4] truncate">
                {hud?.targetName ? `Lutando: ${hud.targetName}` : hud?.zoneLevelRange ?? 'Área Segura'}
              </div>
            </div>
            <button
              className={`q-btn py-1 px-2 text-[9.5px] ${hud?.autoHunt ? 'btn-crimson' : 'btn-emerald'}`}
              onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
            >
              {hud?.autoHunt ? 'Desligar' : 'Ligar auto'}
            </button>
            {hud?.currentZone !== 'town' ? (
              <button
                className="q-btn btn-emerald py-1 px-2 text-[9.5px]"
                onClick={() => engineRef.current?.returnToTown()}
              >
                Cidade
              </button>
            ) : (
              <button
                className="q-btn btn-gold py-1 px-2 text-[9.5px]"
                onClick={() => setActiveModal('hunts')}
              >
                Caçar
              </button>
            )}
          </div>

          {/* TOP-RIGHT: GRADE 6 ÍCONES + MINIMAPA + BÔNUS */}
          <div className="pointer-events-auto flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-start gap-1">
              <div className="grid grid-cols-3 gap-[3px]">
                <button
                  onClick={() => setMobileMenusOpen(true)}
                  className="w-[30px] h-[30px] bg-[#464646]/95 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center text-[#eaeaea] active:scale-95"
                  aria-label="Abrir Menus"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMobileChatOpen((v) => !v)}
                  className={`w-[30px] h-[30px] border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center active:scale-95 ${
                    mobileChatOpen ? 'bg-[#36567a] text-white' : 'bg-[#464646]/95 text-[#eaeaea]'
                  }`}
                  aria-label="Chat"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openMarketTab('market')}
                  className="w-[30px] h-[30px] bg-[#464646]/95 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center text-[#eaeaea] active:scale-95"
                  aria-label="Market Online"
                >
                  <Scale className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveModal('hunts')}
                  className="w-[30px] h-[30px] bg-[#464646]/95 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center text-[#eaeaea] active:scale-95"
                  aria-label="Caçadas"
                >
                  <Crosshair className="w-4 h-4" />
                </button>
                <button
                  onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
                  className={`w-[30px] h-[30px] border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center active:scale-95 ${
                    hud?.autoHunt ? 'bg-[#266936] text-[#c7f7d0]' : 'bg-[#464646]/95 text-[#eaeaea]'
                  }`}
                  aria-label="Auto Hunt"
                >
                  <Zap className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMobileTabDrawer(mobileTabDrawer === 'none' ? 'equip' : 'none')}
                  className={`w-[30px] h-[30px] border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center active:scale-95 ${
                    mobileTabDrawer !== 'none' ? 'bg-[#6e5726] text-[#f5df96]' : 'bg-[#464646]/95 text-[#eaeaea]'
                  }`}
                  aria-label="Equipamentos e Mochila"
                >
                  <User className="w-4 h-4" />
                </button>
              </div>

              <div className="w-[78px] sm:w-[90px] h-[63px] bg-[#2a2a2a]/95 border border-[#121212] p-[2px] relative">
                <canvas
                  ref={minimapCanvasRef}
                  width={184}
                  height={102}
                  onClick={(e) => engineRef.current?.handleMinimapClick(e.clientX, e.clientY)}
                  className="w-full h-full block cursor-pointer pixelated"
                />
              </div>
            </div>

            <div className="bg-[#1e1e1e]/92 border border-[#121212] px-2 py-[2px] text-[9px] font-num flex items-center gap-1.5">
              <span className="text-[#e8cf7d] font-bold">↑ Bônus</span>
              <span>
                XP <strong className="text-[#6ee7b7]">+{hud?.bestiaryBonuses.xpPct ?? 0}%</strong>
              </span>
              <span>
                Drop <strong className="text-[#e8cf7d]">+{hud?.bestiaryBonuses.dropPct ?? 0}%</strong>
              </span>
            </div>
          </div>
        </div>

        {/* CONTROLE TOUCHSCREEN (JOYSTICK ANALÓGICO) NO CANTO INFERIOR ESQUERDO */}
        {!mobileChatOpen && (
          <div className="absolute bottom-2.5 left-3 ml-[env(safe-area-inset-left,0px)] mb-[env(safe-area-inset-bottom,0px)] z-20 pointer-events-auto">
            <VirtualJoystick
              onDirectionChange={(dx, dy) => engineRef.current?.setJoystickDir(dx, dy)}
            />
          </div>
        )}

        {/* ALVO ATUAL AO LADO DO JOYSTICK INFERIOR ESQUERDO */}
        {hud?.targetName && !mobileChatOpen && (
          <div className="absolute bottom-3 left-[122px] ml-[env(safe-area-inset-left,0px)] mb-[env(safe-area-inset-bottom,0px)] z-20 pointer-events-auto">
            <div className="bg-[#1e1e1e]/92 border border-[#a83232] px-2 py-1 text-[10px] flex items-center gap-2">
              <span className="font-bold text-[#f4a4a4] truncate max-w-[100px]">{hud.targetName}</span>
              <div className="w-12 h-[7px] bg-[#141414] border border-[#0b0b0b] overflow-hidden">
                <div
                  className="h-full bar-hp"
                  style={{ width: `${Math.max(0, (hud.targetHp / Math.max(1, hud.targetMaxHp)) * 100)}%` }}
                />
              </div>
              <button
                onClick={() => engineRef.current?.clearTarget()}
                className="px-1 py-0.5 bg-[#4e2222] border border-[#121212] text-[#ffd6d6] text-[9px] font-bold leading-none"
                aria-label="Parar ataque"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* CHAT MOBILE FLUTUANTE INFERIOR ESQUERDO */}
        {mobileChatOpen && (
          <div className="fixed bottom-2 left-2 ml-[env(safe-area-inset-left,0px)] mb-[env(safe-area-inset-bottom,0px)] z-30 w-[300px] sm:w-[340px] max-w-[68vw] h-[165px] obsidian-panel flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-1 pt-[2px] bg-[#363636] border-b border-[#121212]">
              <div className="flex items-center">
                {(['local', 'world', 'trade'] as ChatChannel[]).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setChatTab(ch)}
                    className={`px-2 py-[2px] text-[10px] border-t border-x border-[#121212] mr-[2px] ${
                      chatTab === ch
                        ? 'bg-[#282828] text-[#e8cf7d] font-bold'
                        : 'bg-[#424242] text-[#b4b4b4]'
                    }`}
                  >
                    {ch === 'local' ? 'Local' : ch === 'world' ? 'Mundo' : 'Comércio'}
                  </button>
                ))}
              </div>
              <button
                className="px-1.5 py-0.5 text-[#e4e4e4] hover:text-white"
                onClick={() => setMobileChatOpen(false)}
                aria-label="Fechar chat"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <DragScrollBox
              ref={chatScrollRef}
              className="flex-1 min-h-0 px-2 py-1 text-[10px] leading-snug bg-[#262626] space-y-0.5"
            >
              {visibleChat.map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.cls === 'log-dmg'
                      ? 'text-[#ef7373]'
                      : entry.cls === 'log-heal'
                        ? 'text-[#6fd988]'
                        : entry.cls === 'log-loot'
                          ? 'text-[#e8cf7d]'
                          : entry.cls === 'log-trade'
                            ? 'text-[#8ec8e8]'
                            : 'text-[#e2e2e2]'
                  }
                >
                  <span className="text-[#8a8a8a] font-num">{entry.time}</span>{' '}
                  {entry.sender ? <strong className="text-[#ededed]">{entry.sender}: </strong> : ''}
                  <span>{entry.text}</span>
                </div>
              ))}
            </DragScrollBox>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                engineRef.current?.sendChatMessage(chatTab, chatInput);
                setChatInput('');
              }}
              className="flex gap-[3px] p-[3px] bg-[#363636] border-t border-[#121212]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Enviar mensagem..."
                className="tibia-input flex-1 px-1.5 py-0.5 text-[10px] text-[#ededed]"
              />
              <button type="submit" className="q-btn py-0.5 px-2 text-[10px]">
                Enviar
              </button>
            </form>
          </div>
        )}

        {/* CANTO INFERIOR DIREITO: MINI PRESETS (3x2) + BOTÕES REDONDOS DE AÇÃO */}
        <div className="absolute bottom-2 right-0 px-safe pb-safe z-20 flex items-end gap-2 pointer-events-none">
          <div className="pointer-events-auto obsidian-panel p-1 w-[138px] sm:w-[152px]">
            <div className="flex items-center justify-between px-1 pb-0.5 border-b border-[#121212] text-[9.5px]">
              <button
                onClick={() => {
                  const order: HotkeyPresetId[] = ['hunt', 'boss', 'sustain'];
                  const cur = hud?.activePreset ?? 'hunt';
                  const next = order[(order.indexOf(cur) + 1) % order.length];
                  engineRef.current?.applyPreset(next);
                }}
                className="font-bold text-[#eaeaea] truncate"
              >
                Presets · {hud?.activePreset === 'boss' ? 'Boss' : hud?.activePreset === 'sustain' ? 'Sust.' : 'Caça'}
              </button>
              <button
                onClick={() => engineRef.current?.updateAutoHuntConfig({ autoRotate: !hud?.autoRotate })}
                className={`px-1 border border-[#121212] text-[8.5px] font-bold ${
                  hud?.autoRotate ? 'bg-[#2a6b39] text-[#c7f7d0]' : 'bg-[#363636] text-[#a0a0a0]'
                }`}
              >
                {hud?.autoRotate ? 'ROT' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-[3px] pt-1">
              {mobilePresetSlice.map((hk, localIdx) => {
                const realIdx = mobileHotkeyPage * 6 + localIdx;
                const cdEnd = hud?.cooldowns[hk.id] || 0;
                const rem = hud ? Math.max(0, cdEnd - hud.now) : 0;
                const cdPct = rem > 0 ? Math.min(100, (rem / hk.cooldownMs) * 100) : 0;
                const isAuto = hud?.hotkeyAuto[hk.id] ?? hk.defaultAuto;
                const potCount = hk.itemId && hud ? hud.potionCounts[hk.itemId] ?? 0 : null;

                return (
                  <button
                    key={hk.id}
                    type="button"
                    onClick={() => engineRef.current?.triggerHotkey(realIdx, false)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      engineRef.current?.toggleHotkeyAuto(hk.id);
                    }}
                    className={`relative h-[38px] bg-[#2a2a2a] border flex items-center justify-center overflow-hidden active:scale-95 ${
                      isAuto ? 'border-[#5a9e68]' : 'border-[#121212]'
                    }`}
                  >
                    <span className="absolute top-[1px] left-[2px] text-[8px] font-bold text-[#dcdcdc] z-10">
                      {hk.key}
                    </span>
                    <img src={SpriteEngine.getUrl(hk.icon)} alt={hk.name} className="w-6 h-6 object-contain" />
                    {potCount !== null && (
                      <span className="absolute bottom-0 right-[2px] text-[8.5px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                        {potCount}
                      </span>
                    )}
                    {rem > 0 && (
                      <div
                        className="absolute inset-x-0 bottom-0 bg-black/75 flex items-center justify-center text-[9px] font-num font-bold text-[#e8cf7d] z-20"
                        style={{ height: `${Math.max(35, cdPct)}%` }}
                      >
                        {(rem / 1000).toFixed(1)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-1.5">
            <button
              onClick={() => openOutfitTab('outfit')}
              className="w-9 h-9 rounded-full bg-[#2f2f2f]/95 border border-[#6e6e6e] shadow-lg flex items-center justify-center text-[#eaeaea] active:scale-95"
              aria-label="Outfit e Montarias"
            >
              <Shirt className="w-4 h-4 text-[#e8cf7d]" />
            </button>
            <button
              onClick={() => setMobileHotkeyPage((p) => (p === 0 ? 1 : 0))}
              className="w-9 h-9 rounded-full bg-[#2f2f2f]/95 border border-[#6e6e6e] shadow-lg flex items-center justify-center text-[10px] font-num font-bold text-[#eaeaea] active:scale-95"
              aria-label="Trocar página de presets"
            >
              {mobileHotkeyPage + 1}/2
            </button>
            <button
              onClick={() => {
                if (hud && hud.battleList.length > 0) {
                  engineRef.current?.selectMonster(hud.battleList[0].uid);
                } else {
                  engineRef.current?.setAutoHunt(!hud?.autoHunt);
                }
              }}
              className="w-12 h-12 rounded-full bg-[#6a332e] border-2 border-[#b5655d] shadow-[inset_1px_1px_0_rgba(255,205,200,0.28),0_2px_8px_rgba(0,0,0,0.8)] flex items-center justify-center text-[#f8e5e3] active:scale-95"
              aria-label="Atacar criatura"
            >
              <Swords className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* DRAWER LATERAL DIREITO COM ABAS (EQUIPAMENTO / MOCHILA / WIDGETS ABERTOS) */}
        {mobileTabDrawer !== 'none' && (
          <aside className="fixed inset-y-0 right-0 z-40 h-[100dvh] max-h-[100dvh] w-[290px] sm:w-[320px] max-w-[86vw] obsidian-panel flex flex-col overflow-hidden pr-safe shadow-2xl">
            <div className="flex items-stretch bg-[#333333] border-b border-[#121212] shrink-0">
              <div className="flex-1 flex items-center overflow-x-auto">
                {mobileDrawerTabs.map((tab) => {
                  const active = mobileTabDrawer === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setMobileTabDrawer(tab.id)}
                      className={`px-2.5 py-2 text-[10.5px] font-semibold border-r border-[#121212] whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        active ? 'bg-[#464646] text-[#e8cf7d]' : 'bg-[#363636] text-[#bdbdbd]'
                      }`}
                    >
                      {tab.id === 'equip' && <User className="w-3.5 h-3.5" />}
                      {tab.id === 'backpack' && <Package className="w-3.5 h-3.5" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setMobileTabDrawer('none')}
                className="w-9 flex items-center justify-center bg-[#424242] hover:bg-[#6e3232] border-l border-[#121212] text-[#ededed] shrink-0"
                aria-label="Fechar painel lateral"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <DragScrollBox className="flex-1 min-h-0 pb-14 bg-[#363636]">
              {mobileTabDrawer === 'equip' ? (
                renderMobilePaperdollPanel()
              ) : mobileTabDrawer === 'backpack' ? (
                renderWidgetBody('backpack')
              ) : (
                <div className="p-1.5 space-y-1.5 pb-6">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-[#222222]">
                    <span className="font-bold text-[11px] text-[#e8cf7d]">
                      {WIDGET_TITLES[mobileTabDrawer]}
                    </span>
                    <button
                      className="q-btn btn-crimson py-0.5 px-2 text-[9.5px]"
                      onClick={() => {
                        closeWidget(mobileTabDrawer);
                        setMobileTabDrawer('equip');
                      }}
                    >
                      Fechar aba
                    </button>
                  </div>
                  {renderWidgetBody(mobileTabDrawer)}
                </div>
              )}
            </DragScrollBox>
          </aside>
        )}

        {/* MODAL HUB DE MENUS MOBILE COMPLETO (ESTILO GRADE QUIMERA IDLE) */}
        {mobileMenusOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 px-safe">
            <div className="w-full max-w-[660px] max-h-[92dvh] obsidian-panel flex flex-col overflow-hidden">
              <div className="panel-header shrink-0">
                <span className="font-display text-[#e8cf7d] text-[12px]">Menus do Jogo</span>
                <button className="q-btn btn-crimson py-0.5 px-2.5" onClick={() => setMobileMenusOpen(false)}>
                  Fechar
                </button>
              </div>
              <DragScrollBox className="flex-1 min-h-0 p-2.5 pb-10 space-y-3 text-[10px]">
                {/* LOJA E CONTA */}
                <div>
                  <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-1.5">
                    Comércio e Conta
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openOutfitTab('tokens');
                      }}
                      className="q-btn flex-col py-2 h-[56px] !bg-[#6e521b] !text-[#fde68a]"
                    >
                      <Gem className="w-4 h-4" />
                      <span>Antica Coin</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openMarketTab('market');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Scale className="w-4 h-4" />
                      <span>Market</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        setActiveModal('autohunt');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Config</span>
                    </button>
                    <button
                      onClick={() => {
                        const next = SoundFX.toggle();
                        setSoundOn(next);
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      {soundOn ? <Volume2 className="w-4 h-4 text-[#6ee7b7]" /> : <VolumeX className="w-4 h-4" />}
                      <span>{soundOn ? 'Som On' : 'Som Off'}</span>
                    </button>
                    <button
                      onClick={onBackToCharacters}
                      className="q-btn flex-col py-2 h-[56px] !text-[#f4a4a4]"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Personagens</span>
                    </button>
                    {!isInstalled && (isInstallable || isIOS) && (
                      <button
                        onClick={() => {
                          setMobileMenusOpen(false);
                          if (isIOS) setActiveModal('ios');
                          else install();
                        }}
                        className="q-btn btn-gold flex-col py-2 h-[56px]"
                      >
                        <Download className="w-4 h-4" />
                        <span>Instalar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* CAÇA */}
                <div>
                  <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-1.5">Caça</div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    <button
                      onClick={() => {
                        engineRef.current?.setAutoHunt(!hud?.autoHunt);
                        setMobileMenusOpen(false);
                      }}
                      className={`q-btn flex-col py-2 h-[56px] ${hud?.autoHunt ? 'btn-emerald' : ''}`}
                    >
                      <Zap className="w-4 h-4" />
                      <span>Auto Hunt</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        setActiveModal('hunts');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <MapIcon className="w-4 h-4" />
                      <span>Caçadas</span>
                    </button>
                    <button
                      onClick={() => handleMobileWidgetOpen('analyzer')}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span>Analyzer</span>
                    </button>
                    <button
                      onClick={() => handleMobileWidgetOpen('battle')}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Crosshair className="w-4 h-4" />
                      <span>Batalha</span>
                    </button>
                    <button
                      onClick={() => handleMobileWidgetOpen('tasks')}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <ClipboardList className="w-4 h-4" />
                      <span>Tasks</span>
                    </button>
                    <button
                      onClick={() => {
                        engineRef.current?.returnToTown();
                        setMobileMenusOpen(false);
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Home className="w-4 h-4" />
                      <span>Cidade</span>
                    </button>
                  </div>
                </div>

                {/* PERSONAGEM */}
                <div>
                  <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-1.5">
                    Personagem
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    <button
                      onClick={() => handleMobileWidgetOpen('skills')}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <IdCard className="w-4 h-4" />
                      <span>Skills</span>
                    </button>
                    <button
                      onClick={() => handleMobileWidgetOpen('spells')}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Magias</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        setMobileTabDrawer('backpack');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Package className="w-4 h-4" />
                      <span>Mochila</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openOutfitTab('outfit');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Shirt className="w-4 h-4" />
                      <span>Visual</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openOutfitTab('mount');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <PawPrint className="w-4 h-4" />
                      <span>Montarias</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openMarketTab('forge');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Hammer className="w-4 h-4" />
                      <span>Forja</span>
                    </button>
                  </div>
                </div>

                {/* PROGRESSO */}
                <div>
                  <div className="text-[9.5px] font-bold tracking-wider text-[#b5b5b5] uppercase mb-1.5">
                    Progresso
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openTasksTab('tasks');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Contratos</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        setActiveModal('bestiary');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Skull className="w-4 h-4" />
                      <span>Bestiário</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        openTasksTab('ranking');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Trophy className="w-4 h-4" />
                      <span>Ranking</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenusOpen(false);
                        setActiveModal('bestiary');
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Award className="w-4 h-4" />
                      <span>Conquistas</span>
                    </button>
                    <button
                      onClick={() => {
                        engineRef.current?.returnToTown();
                        setMobileMenusOpen(false);
                      }}
                      className="q-btn flex-col py-2 h-[56px]"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Trainers</span>
                    </button>
                    <button
                      onClick={() => {
                        if (!confirmReset) {
                          setConfirmReset(true);
                          return;
                        }
                        setConfirmReset(false);
                        engineRef.current?.resetSave();
                        setMobileMenusOpen(false);
                      }}
                      className={`q-btn flex-col py-2 h-[56px] ${confirmReset ? 'btn-crimson' : ''}`}
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{confirmReset ? 'Confirmar?' : 'Reset Save'}</span>
                    </button>
                  </div>
                </div>
              </DragScrollBox>
            </div>
          </div>
        )}

        {/* MENU DE CONTEXTO DO PERSONAGEM (SEGURAR / BOTÃO DIREITO NO HERÓI) */}
        {playerMenuPos && (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="obsidian-panel fixed z-50 w-[184px] p-1 flex flex-col gap-0.5 shadow-xl"
            style={{ left: playerMenuPos.x, top: playerMenuPos.y }}
          >
            <div className="panel-header !py-0.5 !px-1.5 !text-[10px]">
              <span>{hud?.playerName ?? character.name}</span>
              <button onClick={() => setPlayerMenuPos(null)}>
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
            <button
              className="q-btn justify-start text-[10.5px] py-1 px-2"
              onClick={() => {
                setPlayerMenuPos(null);
                openOutfitTab('outfit');
              }}
            >
              <Shirt className="w-3 h-3 text-[#e8cf7d]" />
              <span>Outfit, Cores &amp; Addons</span>
            </button>
            <button
              className="q-btn justify-start text-[10.5px] py-1 px-2"
              onClick={() => {
                setPlayerMenuPos(null);
                openOutfitTab('mount');
              }}
            >
              <PawPrint className="w-3 h-3 text-[#8ec8e8]" />
              <span>Selecionar Montaria</span>
            </button>
            <button
              className="q-btn justify-start text-[10.5px] py-1 px-2"
              onClick={() => {
                setPlayerMenuPos(null);
                engineRef.current?.toggleMount();
              }}
            >
              <Zap className="w-3 h-3 text-[#6ee7b7]" />
              <span>{hud?.mounted ? 'Desmontar rápido' : `Montar (${activeMountDef.name})`}</span>
            </button>
            <button
              className="q-btn justify-start text-[10.5px] py-1 px-2"
              onClick={() => {
                setPlayerMenuPos(null);
                openOutfitTab('tokens');
              }}
            >
              <Gem className="w-3 h-3 text-[#fde68a]" />
              <span>Loja Antica Coin</span>
            </button>
          </div>
        )}

        {/* INDICADOR OFFLINE PWA */}
        {!isOnline && (
          <div className="obsidian-panel fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1 text-[11px] font-bold text-[#e8cf7d]">
            Modo Offline — Salvo localmente
          </div>
        )}

        {/* MODAIS */}
        {hud && (
          <Modals
            activeModal={activeModal}
            tasksInitialTab={tasksInitialTab}
            outfitInitialTab={outfitInitialTab}
            onClose={() => setActiveModal('none')}
            onOpenTokensShop={() => openOutfitTab('tokens')}
            hud={hud}
            engine={engineRef.current}
          />
        )}
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col bg-[#242424] text-[#dfdfdf]">
      {/* BARRA SUPERIOR CLÁSSICA TIBIA (DESKTOP PC) */}
      <header className="tibia-titlebar h-[28px] shrink-0 px-2 px-safe border-x-0 border-t-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img src="/icon.svg" alt="Quimera Idle" className="w-4 h-4 pixelated shrink-0" />
          <span className="font-bold text-[11px] text-[#e5e5e5] truncate">Quimera Idle</span>
          <span className="hidden lg:inline text-[11px] font-normal text-[#b2b2b2] truncate">
            — RPG idle online de fantasia
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            className="q-btn py-0.5 px-1.5"
            onClick={() => {
              const next = SoundFX.toggle();
              setSoundOn(next);
            }}
            onMouseEnter={(e) => showHintTip(soundOn ? 'Som Ligado' : 'Som Desligado', 'Alternar efeitos sonoros', e)}
            onMouseLeave={() => setTooltip(null)}
            aria-label="Alternar som"
          >
            {soundOn ? <Volume2 className="w-3 h-3 text-[#6ee7b7]" /> : <VolumeX className="w-3 h-3 text-[#9a9a9a]" />}
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              className="q-btn btn-gold py-0.5 px-1.5 text-[10px]"
              onClick={() => (isIOS ? setActiveModal('ios') : install())}
            >
              <Download className="w-3 h-3" />
              <span className="hidden md:inline">Instalar</span>
            </button>
          )}

          <button
            className={`q-btn py-0.5 px-1.5 text-[10px] ${confirmReset ? 'btn-crimson' : ''}`}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              engineRef.current?.resetSave();
            }}
            onMouseEnter={(e) => showHintTip('Reiniciar Save', 'Restaurar progresso do personagem atual', e)}
            onMouseLeave={() => setTooltip(null)}
          >
            <RotateCcw className="w-3 h-3" />
            {confirmReset && <span>Confirmar?</span>}
          </button>

          <button
            className="q-btn py-0.5 px-1.5 text-[10px]"
            onClick={onBackToCharacters}
            onMouseEnter={(e) => showHintTip('Personagens', 'Voltar para lista de personagens', e)}
            onMouseLeave={() => setTooltip(null)}
          >
            <span>Personagens</span>
          </button>
        </div>
      </header>

      {/* CLIENTE PRINCIPAL */}
      <main className="flex-1 min-h-0 overflow-hidden flex p-[3px] gap-[3px] px-safe pb-safe relative">
        {/* COLUNA ESQUERDA DOCKADA (PC quando leftOpen === true — COMEÇA ZERADA E ACEITA ARRASTAR/SOLTAR) */}
        {leftOpen && (
          <aside
            onDragOver={(e) => {
              if (!dragWidgetRef.current) return;
              e.preventDefault();
              setDragOverSide('left');
            }}
            onDragLeave={() => {
              if (dragOverSide === 'left') setDragOverSide(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const payload = dragWidgetRef.current;
              dragWidgetRef.current = null;
              setDragOverSide(null);
              setDragOverWidget(null);
              if (payload) moveWidgetToSide(payload.id, 'left');
            }}
            className={`hidden lg:flex w-[224px] shrink-0 flex-col min-h-0 overflow-hidden ${
              dragOverSide === 'left' ? 'outline outline-1 outline-[#e8cf7d] bg-[#2a2a2a]/60' : ''
            }`}
          >
            <DragScrollBox className="flex-1 min-h-0 flex flex-col gap-[3px] pb-4">
              {leftWidgets.length === 0 ? (
                <div className="obsidian-panel p-3 text-center text-[10px] text-[#9e9e9e] border-dashed">
                  Aba esquerda vazia. Abra funções no Menu ou arraste uma janela para cá.
                </div>
              ) : (
                leftWidgets.map((wid) => renderDockWidget(wid, 'left'))
              )}
            </DragScrollBox>
          </aside>
        )}

        {/* CENTRO: BARRA COM APENAS 1 SETA NA ESQUERDA + 1 SETA NA DIREITA */}
        <section className="flex-1 min-w-0 min-h-0 flex flex-col gap-[3px]">
          <div className="h-[22px] shrink-0 flex items-center justify-between gap-1">
            <button
              className={`q-btn py-0 px-1.5 h-[20px] ${(leftOpen || mobileDrawer === 'left') ? 'btn-gold' : ''}`}
              onClick={toggleLeftSidebar}
              onMouseEnter={(e) =>
                showHintTip(
                  leftOpen || mobileDrawer === 'left' ? 'Fechar Aba Esquerda' : 'Abrir Aba Esquerda',
                  'Clique para mostrar ou ocultar a aba lateral esquerda',
                  e,
                )
              }
              onMouseLeave={() => setTooltip(null)}
              aria-label="Alternar aba esquerda"
            >
              {leftOpen || mobileDrawer === 'left' ? (
                <ChevronLeft className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            <div className="obsidian-inset px-2 py-0.5 text-[9.5px] font-num flex items-center gap-1.5 truncate">
              <span className="text-[#e8cf7d] font-bold">↑ Bônus</span>
              <span>
                XP <strong className="text-[#6ee7b7]">+{hud?.bestiaryBonuses.xpPct ?? 0}%</strong>
              </span>
              <span>
                Drop <strong className="text-[#e8cf7d]">+{hud?.bestiaryBonuses.dropPct ?? 0}%</strong>
              </span>
              <span className="hidden sm:inline text-[#9a9a9a]">
                · Onda <strong className="text-[#ededed]">{hud?.waveNumber ?? 1}</strong>
              </span>
            </div>

            <button
              className={`q-btn py-0 px-1.5 h-[20px] ${(rightExtraOpen || mobileDrawer === 'right') ? 'btn-gold' : ''}`}
              onClick={toggleRightSidebar}
              onMouseEnter={(e) =>
                showHintTip(
                  rightExtraOpen || mobileDrawer === 'right' ? 'Fechar Aba Direita' : 'Abrir Aba Direita',
                  'Clique para mostrar ou ocultar a aba auxiliar direita',
                  e,
                )
              }
              onMouseLeave={() => setTooltip(null)}
              aria-label="Alternar aba direita"
            >
              {rightExtraOpen || mobileDrawer === 'right' ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* VIEWPORT DO MAPA */}
          <div
            ref={(el) => {
              mapContainerRef.current = el;
            }}
            className="relative flex-1 min-h-0 obsidian-inset overflow-hidden flex items-center justify-center bg-[#111111]"
          >
            <canvas
              ref={gameCanvasRef}
              onClick={(e) => {
                if (suppressNextClickRef.current) {
                  suppressNextClickRef.current = false;
                  return;
                }
                setPlayerMenuPos(null);
                engineRef.current?.handleCanvasClick(e.clientX, e.clientY);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                if (engineRef.current?.isPointOnPlayer(e.clientX, e.clientY)) {
                  setPlayerMenuPos({
                    x: Math.min(window.innerWidth - 190, e.clientX),
                    y: Math.min(window.innerHeight - 130, e.clientY),
                  });
                }
              }}
              onTouchStart={(e) => {
                if (e.touches.length !== 1) return;
                const touch = e.touches[0];
                const tx = touch.clientX;
                const ty = touch.clientY;
                if (engineRef.current?.isPointOnPlayer(tx, ty)) {
                  longPressTimerRef.current = window.setTimeout(() => {
                    suppressNextClickRef.current = true;
                    setPlayerMenuPos({
                      x: Math.min(window.innerWidth - 190, Math.max(8, tx - 60)),
                      y: Math.min(window.innerHeight - 130, Math.max(8, ty - 40)),
                    });
                  }, 400);
                }
              }}
              onTouchEnd={() => {
                if (longPressTimerRef.current !== null) {
                  clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = null;
                }
              }}
              onTouchMove={() => {
                if (longPressTimerRef.current !== null) {
                  clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = null;
                }
              }}
              className="w-full h-full block cursor-crosshair pixelated"
            />

            {/* BARRA FLUTUANTE DE ZONA NO TOPO DO MAPA */}
            <div className="absolute top-1.5 left-1.5 right-1.5 z-10 flex items-center justify-between gap-1 pointer-events-none">
              <div className="pointer-events-auto flex items-center gap-1 bg-[#1e1e1e]/92 border border-[#121212] shadow-[inset_1px_1px_0_rgba(255,255,255,0.16)] px-2 py-1 text-[10px]">
                <div className="leading-tight mr-1">
                  <div className="font-bold text-[#e8cf7d] truncate max-w-[115px] sm:max-w-[170px]">
                    {hud?.zoneName ?? 'Santuário de Aethel'}
                  </div>
                  <div className="text-[9px] text-[#b4b4b4] font-num">
                    {hud?.zoneLevelRange ?? 'Área Segura'}
                  </div>
                </div>
                <button
                  className={`q-btn py-0.5 px-1.5 text-[9.5px] ${hud?.autoHunt ? 'btn-crimson' : 'btn-emerald'}`}
                  onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
                >
                  {hud?.autoHunt ? 'Desligar auto' : 'Ligar auto'}
                </button>
                {hud?.currentZone !== 'town' ? (
                  <button
                    className="q-btn btn-emerald py-0.5 px-1.5 text-[9.5px] hidden sm:inline-flex"
                    onClick={() => engineRef.current?.returnToTown()}
                  >
                    Cidade inicial
                  </button>
                ) : (
                  <button
                    className="q-btn btn-gold py-0.5 px-1.5 text-[9.5px]"
                    onClick={() => setActiveModal('hunts')}
                  >
                    Caçar
                  </button>
                )}
              </div>

              {/* Botão discreto de Outfit rápido no canto do mapa (útil no toque) + Chat mobile */}
              <div className="pointer-events-auto flex items-center gap-1">
                <button
                  className="q-btn py-0.5 px-1.5 text-[9.5px] lg:hidden"
                  onClick={() => setChatOpen((v) => !v)}
                  aria-label="Alternar Chat"
                >
                  <MessageSquare className="w-3 h-3 text-[#e8cf7d]" />
                </button>
              </div>
            </div>

            {/* MENU DE CONTEXTO DO PERSONAGEM (BOTÃO DIREITO / SEGURAR NO HERÓI) */}
            {playerMenuPos && (
              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="obsidian-panel fixed z-40 w-[184px] p-1 flex flex-col gap-0.5 shadow-xl"
                style={{ left: playerMenuPos.x, top: playerMenuPos.y }}
              >
                <div className="panel-header !py-0.5 !px-1.5 !text-[10px]">
                  <span>{hud?.playerName ?? character.name}</span>
                  <button onClick={() => setPlayerMenuPos(null)}>
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
                <button
                  className="q-btn justify-start text-[10.5px] py-1 px-2"
                  onClick={() => {
                    setPlayerMenuPos(null);
                    openOutfitTab('outfit');
                  }}
                >
                  <Shirt className="w-3 h-3 text-[#e8cf7d]" />
                  <span>Outfit, Cores &amp; Addons</span>
                </button>
                <button
                  className="q-btn justify-start text-[10.5px] py-1 px-2"
                  onClick={() => {
                    setPlayerMenuPos(null);
                    openOutfitTab('mount');
                  }}
                >
                  <PawPrint className="w-3 h-3 text-[#8ec8e8]" />
                  <span>Selecionar Montaria</span>
                </button>
                <button
                  className="q-btn justify-start text-[10.5px] py-1 px-2"
                  onClick={() => {
                    setPlayerMenuPos(null);
                    engineRef.current?.toggleMount();
                  }}
                >
                  <Zap className="w-3 h-3 text-[#6ee7b7]" />
                  <span>{hud?.mounted ? 'Desmontar rápido' : `Montar (${activeMountDef.name})`}</span>
                </button>
                <button
                  className="q-btn justify-start text-[10.5px] py-1 px-2"
                  onClick={() => {
                    setPlayerMenuPos(null);
                    openOutfitTab('tokens');
                  }}
                >
                  <Gem className="w-3 h-3 text-[#fde68a]" />
                  <span>Loja Antica Coin</span>
                </button>
              </div>
            )}

            {/* JOYSTICK TOUCH PARA TABLETS / TELAS TOUCH EM MODO DESKTOP */}
            {isTouchCapable && (
              <div className="absolute bottom-2 left-2 z-20 pointer-events-auto">
                <VirtualJoystick
                  onDirectionChange={(dx, dy) => engineRef.current?.setJoystickDir(dx, dy)}
                />
              </div>
            )}

            {/* ALVO SELECIONADO */}
            {hud?.targetName && (
              <div
                className={`absolute bottom-1.5 z-10 bg-[#1e1e1e]/92 border border-[#a83232] px-2 py-0.5 text-[10px] flex items-center gap-2 pointer-events-auto ${
                  isTouchCapable ? 'left-[118px]' : 'left-1.5'
                }`}
              >
                <span className="font-bold text-[#f4a4a4] truncate max-w-[120px]">{hud.targetName}</span>
                <div className="w-16 h-[7px] bg-[#141414] border border-[#0b0b0b] overflow-hidden">
                  <div
                    className="h-full bar-hp"
                    style={{ width: `${Math.max(0, (hud.targetHp / Math.max(1, hud.targetMaxHp)) * 100)}%` }}
                  />
                </div>
                <button
                  onClick={() => engineRef.current?.clearTarget()}
                  className="px-1 bg-[#4e2222] border border-[#121212] text-[#ffd6d6] text-[9px] font-bold leading-tight hover:bg-[#6e3232]"
                  title="Parar de atacar este alvo"
                  aria-label="Parar ataque"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* CHAT CLÁSSICO INFERIOR */}
          <div className={`${chatOpen ? 'flex' : 'hidden lg:flex'} h-[76px] lg:h-[96px] shrink-0 obsidian-panel flex-col`}>
            <div className="flex items-center justify-between px-1 pt-[2px] bg-[#363636] border-b border-[#121212]">
              <div className="flex items-center">
                {(['local', 'world', 'trade'] as ChatChannel[]).map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setChatTab(ch)}
                    className={`px-2 py-[2px] text-[10px] border-t border-x border-[#121212] mr-[2px] ${
                      chatTab === ch
                        ? 'bg-[#282828] text-[#e8cf7d] font-bold'
                        : 'bg-[#424242] text-[#b4b4b4] hover:text-[#e5e5e5]'
                    }`}
                  >
                    {ch === 'local' ? 'Local' : ch === 'world' ? 'Mundo' : 'Comércio'}
                  </button>
                ))}
              </div>
              <button
                className="lg:hidden px-1 text-[#b8b8b8]"
                onClick={() => setChatOpen(false)}
                aria-label="Minimizar chat"
              >
                <Minus className="w-3 h-3" />
              </button>
            </div>

            <DragScrollBox
              ref={chatScrollRef}
              className="flex-1 min-h-0 px-2 py-0.5 text-[10px] leading-snug bg-[#262626] space-y-0.5"
            >
              {visibleChat.map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.cls === 'log-dmg'
                      ? 'text-[#ef7373]'
                      : entry.cls === 'log-heal'
                        ? 'text-[#6fd988]'
                        : entry.cls === 'log-loot'
                          ? 'text-[#e8cf7d]'
                          : entry.cls === 'log-trade'
                            ? 'text-[#8ec8e8]'
                            : entry.cls === 'log-sys'
                              ? 'text-[#d8d8d8]'
                              : 'text-[#e2e2e2]'
                  }
                >
                  <span className="text-[#8a8a8a] font-num">{entry.time}</span>{' '}
                  {entry.sender ? <strong className="text-[#ededed]">{entry.sender}: </strong> : ''}
                  <span>{entry.text}</span>
                </div>
              ))}
            </DragScrollBox>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                engineRef.current?.sendChatMessage(chatTab, chatInput);
                setChatInput('');
              }}
              className="flex gap-[3px] p-[3px] bg-[#363636] border-t border-[#121212]"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Mensagem em ${chatTab === 'local' ? 'Local' : chatTab === 'world' ? 'Mundo' : 'Comércio'}...`}
                className="tibia-input flex-1 px-1.5 py-0.5 text-[10px] text-[#ededed]"
              />
              <button type="submit" className="q-btn py-0.5 px-2 text-[10px]">
                Enviar
              </button>
            </form>
          </div>
        </section>

        {/* BARRA DE HOTKEYS (1 COLUNA NO MOBILE COMPACTO / 2 COLUNAS NO PC) */}
        <aside className="w-[48px] sm:w-[94px] lg:w-[100px] shrink-0 obsidian-panel flex flex-col overflow-hidden">
          <div className="panel-header !px-1">
            <span className="truncate text-[9.5px]">Presets</span>
            <button
              className={`hidden sm:inline-flex px-1 py-0 text-[8.5px] font-bold border border-[#121212] ${
                hud?.autoRotate ? 'bg-[#2a6b39] text-[#c7f7d0]' : 'bg-[#363636] text-[#a0a0a0]'
              }`}
              onClick={() => engineRef.current?.updateAutoHuntConfig({ autoRotate: !hud?.autoRotate })}
            >
              {hud?.autoRotate ? 'ROT' : 'OFF'}
            </button>
          </div>

          <div className="hidden sm:grid grid-cols-3 gap-[2px] p-[3px] bg-[#363636] border-b border-[#121212]">
            {(['hunt', 'boss', 'sustain'] as HotkeyPresetId[]).map((pid) => (
              <button
                key={pid}
                onClick={() => engineRef.current?.applyPreset(pid)}
                className={`py-0.5 text-[8.5px] border border-[#121212] ${
                  hud?.activePreset === pid
                    ? 'bg-[#6e5620] text-[#f5df96] font-bold'
                    : 'bg-[#424242] text-[#b8b8b8] hover:text-white'
                }`}
              >
                {pid === 'hunt' ? 'Caça' : pid === 'boss' ? 'Boss' : 'Sust.'}
              </button>
            ))}
          </div>

          <DragScrollBox className="flex-1 min-h-0 p-[3px] pb-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[3px]">
              {activeHotkeys.map((hk, idx) => {
                const cdEnd = hud?.cooldowns[hk.id] || 0;
                const rem = hud ? Math.max(0, cdEnd - hud.now) : 0;
                const cdPct = rem > 0 ? Math.min(100, (rem / hk.cooldownMs) * 100) : 0;
                const isAuto = hud?.hotkeyAuto[hk.id] ?? hk.defaultAuto;
                const potCount = hk.itemId && hud ? hud.potionCounts[hk.itemId] ?? 0 : null;

                return (
                  <button
                    key={hk.id}
                    type="button"
                    onClick={() => engineRef.current?.triggerHotkey(idx, false)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      engineRef.current?.toggleHotkeyAuto(hk.id);
                    }}
                    onMouseEnter={(e) =>
                      showHintTip(
                        `${hk.key} · ${hk.name}`,
                        hk.desc,
                        e,
                        `Mana: ${hk.mana || 0} · Recarga: ${(hk.cooldownMs / 1000).toFixed(1)}s`,
                      )
                    }
                    onMouseLeave={() => setTooltip(null)}
                    className={`relative h-[34px] sm:h-[42px] bg-[#2a2a2a] border flex items-center justify-center overflow-hidden ${
                      isAuto ? 'border-[#5a9e68]' : 'border-[#121212]'
                    } shadow-[inset_1px_1px_0_rgba(255,255,255,0.08),inset_-1px_-1px_0_rgba(0,0,0,0.65)]`}
                  >
                    <span className="absolute top-[1px] left-[2px] text-[8.5px] font-bold text-[#e5e5e5] z-10">
                      {hk.key}
                    </span>
                    <img
                      src={SpriteEngine.getUrl(hk.icon)}
                      alt={hk.name}
                      className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
                    />
                    {potCount !== null && (
                      <span className="absolute bottom-0 right-[2px] text-[9px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                        {potCount}
                      </span>
                    )}
                    {rem > 0 && (
                      <div
                        className="absolute inset-x-0 bottom-0 bg-black/75 flex items-center justify-center text-[9.5px] font-num font-bold text-[#e8cf7d] z-20"
                        style={{ height: `${Math.max(35, cdPct)}%` }}
                      >
                        {(rem / 1000).toFixed(1)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </DragScrollBox>
        </aside>

        {/* COLUNA DIREITA EXTRA DOCKADA (PC quando rightExtraOpen === true — COMEÇA ZERADA E ACEITA ARRASTAR/SOLTAR) */}
        {rightExtraOpen && (
          <aside
            onDragOver={(e) => {
              if (!dragWidgetRef.current) return;
              e.preventDefault();
              setDragOverSide('right');
            }}
            onDragLeave={() => {
              if (dragOverSide === 'right') setDragOverSide(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const payload = dragWidgetRef.current;
              dragWidgetRef.current = null;
              setDragOverSide(null);
              setDragOverWidget(null);
              if (payload) moveWidgetToSide(payload.id, 'right');
            }}
            className={`hidden lg:flex w-[228px] shrink-0 flex-col min-h-0 overflow-hidden ${
              dragOverSide === 'right' ? 'outline outline-1 outline-[#e8cf7d] bg-[#2a2a2a]/60' : ''
            }`}
          >
            <DragScrollBox className="flex-1 min-h-0 flex flex-col gap-[3px] pb-4">
              {rightWidgets.length === 0 ? (
                <div className="obsidian-panel p-3 text-center text-[10px] text-[#9e9e9e] border-dashed">
                  Aba direita vazia. Abra funções no Menu ou arraste uma janela para cá.
                </div>
              ) : (
                rightWidgets.map((wid) => renderDockWidget(wid, 'right'))
              )}
            </DragScrollBox>
          </aside>
        )}

        {/* COLUNA FAR-RIGHT CORE (MINIMAPA + SET COMPACTO + MENUS MAIOR — COM ARRASTO COM MOUSE E DEDO) */}
        <DragScrollBox className="w-[214px] sm:w-[228px] lg:w-[242px] shrink-0 flex flex-col gap-[3px] min-h-0 pb-4">
          {/* 1. MINIMAPA COMPACTO */}
          <section className="obsidian-panel flex flex-col shrink-0">
            <div className="panel-header">
              <span className="font-num text-[9.5px] text-[#e8cf7d]">
                {hud?.inGameClock.timeStr ?? '12:00'} {hud?.inGameClock.period ?? 'Dia'}
              </span>
              <div className="flex items-center gap-1">
                <span className="text-[9.5px] text-[#c4c4c4]">
                  {hud?.currentFloor === 1 ? (hud.currentZone === 'town' ? '2º Andar' : 'Subsolo 1') : 'Térreo'}
                </span>
                <button
                  className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] text-[9px] leading-none flex items-center justify-center"
                  onClick={() => engineRef.current?.setMinimapZoom(0.4)}
                  aria-label="Aproximar minimapa"
                >
                  +
                </button>
                <button
                  className="w-3.5 h-3.5 bg-[#464646] border border-[#121212] text-[9px] leading-none flex items-center justify-center"
                  onClick={() => engineRef.current?.setMinimapZoom(-0.4)}
                  aria-label="Afastar minimapa"
                >
                  -
                </button>
              </div>
            </div>
            <div className="p-1">
              <div className="obsidian-inset h-[60px] lg:h-[74px] relative overflow-hidden">
                <canvas
                  ref={minimapCanvasRef}
                  width={184}
                  height={102}
                  onClick={(e) => engineRef.current?.handleMinimapClick(e.clientX, e.clientY)}
                  className="w-full h-full block cursor-pointer pixelated"
                />
              </div>
            </div>
          </section>

          {/* 2. CARD DE PERSONAGEM + PAPERDOLL COMPACTO PARA DAR ESPAÇO AO MENU */}
          <section className="obsidian-panel p-1.5 flex flex-col gap-1 shrink-0">
            <div className="flex items-center justify-between text-[10.5px] leading-tight">
              <div className="flex items-center gap-1 min-w-0">
                <strong className="text-[#ededed] truncate">{hud?.playerName ?? character.name}</strong>
                <Shield className="w-3 h-3 text-[#e8cf7d] shrink-0" />
              </div>
              <span className="font-num text-[#e8cf7d] font-bold shrink-0">Nível {hud?.level ?? 1}</span>
            </div>

            {/* BARRAS HP / MP / XP SÓLIDAS */}
            <div className="space-y-[2px]">
              <div className="h-[11px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
                <div
                  className="h-full bar-hp"
                  style={{ width: `${hud ? Math.max(0, (hud.hp / Math.max(1, hud.maxHp)) * 100) : 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                  {hud ? `${hud.hp}/${hud.maxHp}` : '0/0'}
                </span>
              </div>
              <div className="h-[11px] bg-[#141414] border border-[#0b0b0b] relative overflow-hidden">
                <div
                  className="h-full bar-mp"
                  style={{ width: `${hud ? Math.max(0, (hud.mp / Math.max(1, hud.maxMp)) * 100) : 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-num font-bold text-white drop-shadow-[0_1px_1px_#000]">
                  {hud ? `${hud.mp}/${hud.maxMp}` : '0/0'}
                </span>
              </div>
              <div className="h-[4px] bg-[#141414] border border-[#0b0b0b] overflow-hidden">
                <div
                  className="h-full bar-xp"
                  style={{ width: `${hud ? Math.min(100, (hud.xp / Math.max(1, hud.reqXp)) * 100) : 0}%` }}
                />
              </div>
            </div>

            {/* BOTÃO + / - (EQUIPAMENTOS) + BOTÃO CAÇANDO/PARADO */}
            <div className="flex items-center gap-1">
              <button
                className="q-btn w-[24px] py-0.5 px-0 text-[11px] font-bold shrink-0"
                onClick={() => setPaperdollOpen((v) => !v)}
                onMouseEnter={(e) =>
                  showHintTip(
                    paperdollOpen ? 'Minimizar Equipamentos' : 'Expandir Equipamentos',
                    'Mostrar ou ocultar os slots de armadura e armas',
                    e,
                  )
                }
                onMouseLeave={() => setTooltip(null)}
                aria-label="Alternar Equipamentos"
              >
                {paperdollOpen ? '−' : '+'}
              </button>
              <button
                className={`q-btn flex-1 py-0.5 text-[10px] ${hud?.autoHunt ? 'btn-emerald' : ''}`}
                onClick={() => engineRef.current?.setAutoHunt(!hud?.autoHunt)}
              >
                {hud?.autoHunt ? 'Caçando' : 'Parado'}
              </button>
            </div>

            {/* PAPERDOLL 3x4 PROPORCIONAL E COMPACTO COM ARRASTO LIVRE */}
            {paperdollOpen ? (
              <div className="grid grid-cols-3 gap-[2px] w-[116px] lg:w-[128px] mx-auto pt-0.5">
                {PAPERDOLL_LAYOUT.map((cell, idx) => {
                  if (!cell.slot) return <div key={`empty_${idx}`} />;

                  if (cell.slot === 'soul' || cell.slot === 'cap') {
                    const isSoul = cell.slot === 'soul';
                    return (
                      <div
                        key={cell.slot}
                        className="bg-[#2a2a2a] border border-[#121212] shadow-[inset_1px_1px_0_rgba(0,0,0,0.5)] flex flex-col items-center justify-center py-1 leading-none"
                      >
                        <span className="text-[9px] text-[#bdbdbd]">{isSoul ? 'Soul' : 'Cap'}</span>
                        <strong className="font-num text-[11px] text-[#f0f0f0] mt-0.5">
                          {isSoul ? (hud?.soul ?? 10) : (hud?.cap ?? 420)}
                        </strong>
                      </div>
                    );
                  }

                  const slot = cell.slot;
                  const itemId = hud?.equipment[slot] ?? null;
                  const def = itemId ? CONFIG.items[itemId] : null;
                  const tier = hud?.equipUpgrades[slot] ?? 0;
                  const rolledRarity = hud?.equipRarities[slot];
                  const effRarity = rolledRarity || def?.rarity;
                  const rarityCls =
                    tier >= 3 ? 'rarity-legendary' : effRarity && effRarity !== 'common' ? `rarity-${effRarity}` : '';
                  const isOver = dragOverKey === `eq:${slot}`;
                  const emptyTip = EMPTY_SLOT_TOOLTIPS[slot];

                  return (
                    <button
                      key={slot}
                      type="button"
                      draggable={false}
                      onDoubleClick={() => engineRef.current?.unequipToBackpack(slot)}
                      onMouseEnter={(e) =>
                        def
                          ? showItemTip(def, 1, e, tier, rolledRarity)
                          : showHintTip(emptyTip.title, emptyTip.sub, e, emptyTip.extra)
                      }
                      onMouseLeave={() => setTooltip(null)}
                      className={`rpg-slot w-full aspect-square ${rarityCls} ${isOver ? 'drag-over' : ''}`}
                    >
                      {def ? (
                        <>
                          <img src={SpriteEngine.getUrl(def.icon)} alt={def.name} referrerPolicy="no-referrer" />
                          {tier > 0 && (
                            <span className="absolute top-[1px] right-[2px] text-[8.5px] font-num font-bold text-[#e8cf7d] drop-shadow-[0_1px_1px_#000]">
                              +{tier}
                            </span>
                          )}
                        </>
                      ) : (
                        <EmptySlotSilhouette slot={slot} />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* QUANDO PAPERDOLL MINIMIZADO: SOUL | CAP LADO A LADO COMO NA IMAGEM */
              <div className="grid grid-cols-2 gap-[3px]">
                <div className="obsidian-inset px-2 py-0.5 flex items-center justify-between text-[10px]">
                  <span className="text-[#c0c0c0]">Soul</span>
                  <strong className="font-num text-[#f0f0f0]">{hud?.soul ?? 10}</strong>
                </div>
                <div className="obsidian-inset px-2 py-0.5 flex items-center justify-between text-[10px]">
                  <span className="text-[#c0c0c0]">Cap</span>
                  <strong className="font-num text-[#f0f0f0]">{hud?.cap ?? 420}</strong>
                </div>
              </div>
            )}

            {/* OURO & TOKENS */}
            <div className="flex items-center justify-between px-1 pt-0.5 border-t border-[#222222] text-[10px]">
              <span className="text-[#c4c4c4]">Ouro</span>
              <div className="flex items-center gap-2 font-num">
                <strong className="text-[#e8cf7d]">{hud ? hud.gold.toLocaleString('pt-BR') : '0'}</strong>
                <button
                  onClick={() => openOutfitTab('tokens')}
                  onMouseEnter={(e) =>
                    showHintTip('Antica Coins', 'Clique para abrir a Loja de Outfits & Montarias', e)
                  }
                  onMouseLeave={() => setTooltip(null)}
                  className="inline-flex items-center gap-1 text-[#6ee7b7] font-bold hover:underline"
                >
                  <span className="w-2 h-2 bg-[#4ade80] border border-[#0b3d1e] inline-block" />
                  <span>{hud?.tokens ?? 25}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 3. PAINEL MENUS (ÍCONES SEM TEXTO IGUAL À REFERÊNCIA) */}
          {renderMenusPanel()}
        </DragScrollBox>

        {/* DRAWER MOBILE HORIZONTAL (< lg) — COMEÇA ZERADO E ACEITA ARRASTAR/MOVER ENTRE LADOS */}
        {mobileDrawer !== 'none' && (
          <div className="lg:hidden fixed inset-y-[30px] left-1 right-[218px] sm:right-[234px] z-30 flex justify-end pointer-events-none">
            <div className="pointer-events-auto w-full max-w-[260px] h-full obsidian-panel flex flex-col overflow-hidden shadow-2xl">
              <div className="panel-header">
                <span>{mobileDrawer === 'left' ? 'Aba Esquerda' : 'Aba Direita'}</span>
                <div className="flex items-center gap-1">
                  <button
                    className="q-btn py-0 px-1.5 text-[9.5px]"
                    onClick={() => setMobileDrawer(mobileDrawer === 'left' ? 'right' : 'left')}
                  >
                    {mobileDrawer === 'left' ? 'Ir Direita' : 'Ir Esquerda'}
                  </button>
                  <button
                    className="q-btn btn-crimson py-0 px-1.5 text-[9.5px]"
                    onClick={() => setMobileDrawer('none')}
                  >
                    Fechar
                  </button>
                </div>
              </div>
              <DragScrollBox className="flex-1 min-h-0 p-1 pb-8 space-y-1.5 bg-[#2a2a2a]">
                {mobileDrawer === 'left' ? (
                  leftWidgets.length === 0 ? (
                    <div className="text-center text-[10px] text-[#9e9e9e] py-5 px-2">
                      Aba esquerda zerada. Toque nos ícones do Menu para abrir funções aqui ou mova com ⇄.
                    </div>
                  ) : (
                    leftWidgets.map((wid) => renderDockWidget(wid, 'left'))
                  )
                ) : rightWidgets.length === 0 ? (
                  <div className="text-center text-[10px] text-[#9e9e9e] py-5 px-2">
                    Aba direita zerada. Toque nos ícones do Menu para abrir funções aqui ou mova com ⇄.
                  </div>
                ) : (
                  rightWidgets.map((wid) => renderDockWidget(wid, 'right'))
                )}
              </DragScrollBox>
            </div>
          </div>
        )}
      </main>

      {/* TOOLTIP FLUTUANTE */}
      {tooltip && (
        <div
          className="tibia-window fixed z-50 pointer-events-none max-w-[235px] px-2.5 py-1.5 text-[11px] leading-snug"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <strong className="text-[#e8cf7d] block">{tooltip.title}</strong>
          <span className="text-[#e4e4e4]">{tooltip.sub}</span>
          {tooltip.extra && <div className="text-[#8ec8e8] mt-0.5 font-num text-[10px]">{tooltip.extra}</div>}
        </div>
      )}

      {/* INDICADOR OFFLINE PWA */}
      {!isOnline && (
        <div className="obsidian-panel fixed bottom-3 right-3 z-50 flex items-center gap-2 px-3 py-1 text-[11px] font-bold text-[#e8cf7d]">
          Modo Offline — Progresso salvo localmente
        </div>
      )}

      {/* MODAIS */}
      {hud && (
        <Modals
          activeModal={activeModal}
          tasksInitialTab={tasksInitialTab}
          outfitInitialTab={outfitInitialTab}
          onClose={() => setActiveModal('none')}
          onOpenTokensShop={() => openOutfitTab('tokens')}
          hud={hud}
          engine={engineRef.current}
        />
      )}
    </div>
  );
};
