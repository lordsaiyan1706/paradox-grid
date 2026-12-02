import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { SettingsModal } from './components/SettingsModal';
import { StatisticsModal } from './components/StatisticsModal';
import { getPracticePuzzle } from './engine/dailyPuzzle';
import type { GameState } from './engine/gameLogic';
import type { Difficulty } from './engine/types';
import { useDailyPuzzle } from './hooks/useDailyPuzzle';
import { useSettings } from './hooks/useSettings';
import { useStatistics } from './hooks/useStatistics';
import { formatNumber } from './utils/dateUtils';
import { KEYS, load, save } from './utils/storage';

type View = 'home' | 'daily' | 'practice';
type ModalName = 'help' | 'stats' | 'settings' | null;

interface PracticeRef {
  seed: number;
  difficulty: Difficulty;
}

const randomSeed = () => {
  try {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  } catch {
    return Math.floor(Math.random() * 2 ** 32);
  }
};

export default function App() {
  const [view, setView] = useState<View>('home');
  const [modal, setModal] = useState<ModalName>(() => (load(KEYS.seenTutorial, false) ? null : 'help'));
  const { settings, update } = useSettings();
  const { stats, record, reset } = useStatistics();
  const daily = useDailyPuzzle();
  const [practiceRef, setPracticeRef] = useState<PracticeRef | null>(() => load<PracticeRef | null>(KEYS.practicePuzzle, null));
  const practicePuzzle = useMemo(() => (practiceRef ? getPracticePuzzle(practiceRef.seed, practiceRef.difficulty) : null), [practiceRef]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings.reduceMotion]);

  const closeModal = useCallback(() => {
    if (modal === 'help') save(KEYS.seenTutorial, true);
    setModal(null);
  }, [modal]);

  const startPractice = (difficulty: Difficulty) => {
    const ref = { seed: randomSeed(), difficulty };
    save(KEYS.practicePuzzle, ref);
    setPracticeRef(ref);
    setView('practice');
  };

  const dailyMeta = useMemo(() => ({ dateKey: daily.dateKey, dailyNumber: daily.number }), [daily.dateKey, daily.number]);
  const dailyState = view === 'home' ? load<GameState | null>(KEYS.dailyGame(daily.dateKey), null) : null;
  const practiceState = view === 'home' ? load<GameState | null>(KEYS.practice, null) : null;

  const subtitle =
    view === 'daily'
      ? `Daily ${formatNumber(daily.number)} · ${daily.puzzle.difficulty}`
      : view === 'practice' && practicePuzzle
        ? `Practice · ${practicePuzzle.difficulty}`
        : undefined;

  return (
    <div className="min-h-screen">
      <Header
        subtitle={subtitle}
        onHome={view === 'home' ? undefined : () => setView('home')}
        onHelp={() => setModal('help')}
        onStats={() => setModal('stats')}
        onSettings={() => setModal('settings')}
      />

      {view === 'home' && (
        <HomeScreen
          dailyNumber={daily.number}
          dailyDifficulty={daily.puzzle.difficulty}
          dailyState={dailyState?.puzzleId === daily.puzzle.id ? dailyState : null}
          practiceState={practiceState && practicePuzzle && practiceState.puzzleId === practicePuzzle.id ? practiceState : null}
          onDaily={() => setView('daily')}
          onPractice={startPractice}
          onContinuePractice={() => setView('practice')}
          onHelp={() => setModal('help')}
          onStats={() => setModal('stats')}
        />
      )}

      {view === 'daily' && (
        <GameScreen
          key={daily.puzzle.id}
          puzzle={daily.puzzle}
          mode="daily"
          storageKey={KEYS.dailyGame(daily.dateKey)}
          meta={dailyMeta}
          settings={settings}
          onFinish={record}
          modalOpen={modal !== null}
        />
      )}

      {view === 'practice' && practicePuzzle && (
        <GameScreen
          key={practicePuzzle.id}
          puzzle={practicePuzzle}
          mode="practice"
          storageKey={KEYS.practice}
          settings={settings}
          onFinish={record}
          onNewPuzzle={() => startPractice(practiceRef!.difficulty)}
          modalOpen={modal !== null}
        />
      )}

      <HowToPlayModal open={modal === 'help'} onClose={closeModal} />
      <StatisticsModal open={modal === 'stats'} onClose={closeModal} stats={stats} />
      <SettingsModal open={modal === 'settings'} onClose={closeModal} settings={settings} onChange={update} onResetStats={reset} />
    </div>
  );
}
