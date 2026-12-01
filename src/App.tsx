import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Globe, HelpCircle } from 'lucide-react';
import { AnticaEmblem } from './components/AnticaEmblem';
import { AuthCard } from './components/AuthCard';
import { BeginnersGuideModal } from './components/BeginnersGuideModal';
import { CharacterSelectPanel } from './components/CharacterSelectPanel';
import { CreateCharacterModal } from './components/CreateCharacterModal';
import { FaqModal } from './components/FaqModal';
import { Preloader } from './components/Preloader';
import { QuimeraGameView } from './components/QuimeraGameView';
import { RotatePhoneOverlay } from './components/RotatePhoneOverlay';
import { VideoBackground } from './components/VideoBackground';
import { TRANSLATIONS, type Language } from './i18n/translations';
import { isSupabaseConfigured, signOutHero, supabase } from './lib/supabase';
import {
  INITIAL_DEMO_CHARACTERS,
  normalizeCharacter,
  type CharacterData,
} from './types/character';

type AppStage = 'preloader' | 'auth' | 'characters' | 'create_character' | 'playing';

const LANG_KEY = 'antica_idle_lang_v1';
const CHAR_STORAGE_PREFIX = 'antica_chars_v1_';

function loadCharactersForAccount(account: string): CharacterData[] {
  const key = `${CHAR_STORAGE_PREFIX}${account.toLowerCase()}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((c) => normalizeCharacter(c as CharacterData));
      }
    }
  } catch {
    // ignore storage errors
  }

  if (account.toLowerCase() === 'heroi@antica.com') {
    return INITIAL_DEMO_CHARACTERS.map((c) => normalizeCharacter(c));
  }
  return [];
}

function saveCharactersForAccount(account: string, chars: CharacterData[]) {
  if (!account) return;
  const key = `${CHAR_STORAGE_PREFIX}${account.toLowerCase()}`;
  try {
    localStorage.setItem(key, JSON.stringify(chars));
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY) as Language | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // ignore
    }
    return 'pt-BR';
  });

  const [stage, setStage] = useState<AppStage>('preloader');
  const [videoReady, setVideoReady] = useState(false);

  const [accountLabel, setAccountLabel] = useState('');
  const [isTestMode, setIsTestMode] = useState(false);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [playingCharId, setPlayingCharId] = useState<string | null>(null);

  const [guideOpen, setGuideOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Restore active Supabase session automatically if configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email;
      if (email && !accountLabel) {
        const list = loadCharactersForAccount(email);
        setAccountLabel(email);
        setIsTestMode(false);
        setCharacters(list);
        setSelectedCharId(list[0]?.id ?? null);
      }
    });
  }, []);

  const handlePreloadComplete = useCallback(() => {
    setStage((prev) => {
      if (prev !== 'preloader') return prev;
      return accountLabel ? 'characters' : 'auth';
    });
  }, [accountLabel]);

  const handleLoginSuccess = useCallback(
    ({ account, isTestMode: testMode }: { account: string; isTestMode: boolean }) => {
      const list = loadCharactersForAccount(account);
      setAccountLabel(account);
      setIsTestMode(testMode);
      setCharacters(list);
      setSelectedCharId(list[0]?.id ?? null);
      setStage('characters');
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    await signOutHero();
    setAccountLabel('');
    setIsTestMode(false);
    setCharacters([]);
    setSelectedCharId(null);
    setPlayingCharId(null);
    setStage('auth');
  }, []);

  const handleCreateCharacter = useCallback(
    (newChar: CharacterData) => {
      const normalized = normalizeCharacter({
        ...newChar,
        level: 1,
        xp: 0,
        gold: 0,
      });
      setCharacters((prev) => {
        const next = [...prev, normalized].slice(0, 2);
        saveCharactersForAccount(accountLabel, next);
        return next;
      });
      setSelectedCharId(normalized.id);
      setStage('characters');
    },
    [accountLabel]
  );

  const handleDeleteCharacter = useCallback(
    (id: string) => {
      setCharacters((prev) => {
        const next = prev.filter((c) => c.id !== id);
        saveCharactersForAccount(accountLabel, next);
        setSelectedCharId(next[0]?.id ?? null);
        return next;
      });
      try {
        localStorage.removeItem(`quimera_idle_online_v2_char_${id}`);
      } catch {
        // ignore
      }
    },
    [accountLabel]
  );

  const handlePlayCharacter = useCallback((char: CharacterData) => {
    setSelectedCharId(char.id);
    setPlayingCharId(char.id);
    setStage('playing');
  }, []);

  const handleSyncCharacter = useCallback(
    (patch: Partial<CharacterData>) => {
      if (!playingCharId) return;
      setCharacters((prev) => {
        const next = prev.map((c) =>
          c.id === playingCharId ? normalizeCharacter({ ...c, ...patch }) : c
        );
        saveCharactersForAccount(accountLabel, next);
        return next;
      });
    },
    [accountLabel, playingCharId]
  );

  const activePlayingChar =
    characters.find((c) => c.id === playingCharId) ??
    characters.find((c) => c.id === selectedCharId) ??
    characters[0] ??
    null;

  if (stage === 'playing' && activePlayingChar) {
    return (
      <>
        <QuimeraGameView
          key={activePlayingChar.id}
          character={activePlayingChar}
          onSyncCharacter={handleSyncCharacter}
          onBackToCharacters={() => setStage('characters')}
        />
        <RotatePhoneOverlay t={t} />
      </>
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto text-[#EAE6DF]">
      <VideoBackground
        onVideoReady={() => setVideoReady(true)}
        startPlayback={stage !== 'playing'}
      />

      {stage === 'preloader' && (
        <Preloader
          t={t}
          videoReady={videoReady}
          onComplete={handlePreloadComplete}
        />
      )}

      {/* Top Bar: Language + Guide / FAQ */}
      {stage !== 'preloader' && (
        <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-3 pt-2 sm:px-6 sm:pt-3 [@media(max-height:480px)]:pt-1.5 px-safe">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="tibia-btn inline-flex min-h-[32px] sm:min-h-[34px] items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#F2DA91]" />
              <span className="hidden sm:inline">{t.hero.guideLink}</span>
            </button>
            <button
              type="button"
              onClick={() => setFaqOpen(true)}
              className="tibia-btn inline-flex min-h-[32px] sm:min-h-[34px] items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-semibold"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#7DD3FC]" />
              <span className="hidden sm:inline">{t.hero.faqLink}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 tibia-panel px-2 py-0.5 sm:py-1">
            <Globe className="h-3.5 w-3.5 text-[#F2DA91]" />
            {(['pt-BR', 'en', 'es'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                  lang === code
                    ? 'bg-[#3D638E] text-[#F2DA91] border border-[#1A1C20]'
                    : 'text-[#B8B5AC] hover:text-[#EAE6DF]'
                }`}
              >
                {code === 'pt-BR' ? 'PT' : code.toUpperCase()}
              </button>
            ))}
          </div>
        </header>
      )}

      {/* Main Centered Pre-Game Flow */}
      <main className="relative z-20 mx-auto flex min-h-[calc(100dvh-46px)] w-full max-w-6xl items-center justify-center px-3 py-2 sm:px-6 sm:py-4 [@media(max-height:480px)]:py-1 px-safe pb-safe">
        {stage === 'auth' && (
          <div className="flex w-full flex-col min-[540px]:flex-row landscape:flex-row items-center justify-center min-[540px]:justify-between gap-4 sm:gap-6 lg:gap-10">
            <div className="flex max-w-xs sm:max-w-sm lg:max-w-md flex-col items-center text-center min-[540px]:items-start min-[540px]:text-left landscape:items-start landscape:text-left">
              <div className="[@media(max-height:480px)]:scale-[0.82] [@media(max-height:480px)]:origin-left">
                <AnticaEmblem size="hero" showWordmark />
              </div>
              <h1 className="mt-3 [@media(max-height:480px)]:mt-1.5 lg:mt-4 font-display text-base sm:text-lg lg:text-2xl font-bold leading-snug text-[#F2DA91] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                {t.hero.slogan}
              </h1>
              <p className="mt-1.5 [@media(max-height:480px)]:mt-1 text-xs sm:text-sm font-medium text-[#D6D2C8] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {t.hero.subtitle}
              </p>
              <p className="mt-1.5 hidden lg:block text-xs leading-relaxed text-[#B8B5AC] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {t.hero.description}
              </p>
            </div>

            <AuthCard t={t} onLoginSuccess={handleLoginSuccess} />
          </div>
        )}

        {stage === 'characters' && (
          <CharacterSelectPanel
            t={t}
            accountLabel={accountLabel}
            isTestMode={isTestMode}
            characters={characters}
            selectedId={selectedCharId}
            onSelect={(id) => setSelectedCharId(id)}
            onOpenCreate={() => setStage('create_character')}
            onDelete={handleDeleteCharacter}
            onPlay={handlePlayCharacter}
            onSignOut={handleSignOut}
          />
        )}

        {stage === 'create_character' && (
          <CreateCharacterModal
            t={t}
            onCancel={() => setStage('characters')}
            onCreate={handleCreateCharacter}
          />
        )}
      </main>

      <BeginnersGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        t={t}
      />
      <FaqModal open={faqOpen} onClose={() => setFaqOpen(false)} t={t} />
      <RotatePhoneOverlay t={t} />
    </div>
  );
}
