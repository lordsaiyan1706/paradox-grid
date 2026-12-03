import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { IntroAnimation } from './components/onboarding/IntroAnimation';
import { SettingsModal } from './components/SettingsModal';
import { StatisticsModal } from './components/StatisticsModal';
import { getPracticePuzzle } from './engine/dailyPuzzle';
import type { GameState } from './engine/gameLogic';
import type { Difficulty } from './engine/types';
import { useDailyPuzzle } from './hooks/useDailyPuzzle';
import { useOnboarding } from './hooks/useOnboarding';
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
  const { progress, update: updateProgress } = useOnboarding();
  // First visit: introduction → How to Play (guided) → first puzzle with tips.
  const [introOpen, setIntroOpen] = useState(() => !progress.introSeen);
  const [modal, setModal] = useState<ModalName>(() => (progress.introSeen && !progress.tutorialDone ? 'help' : null));
  const [helpOnboarding, setHelpOnboarding] = useState(() => !progress.tutorialDone);
  const [helpAfterIntro, setHelpAfterIntro] = useState(false);
  const { settings, update } = useSettings();
  const { stats, record, reset } = useStatistics();
  const daily = useDailyPuzzle();
  const [practiceRef, setPracticeRef] = useState<PracticeRef | null>(() => load<PracticeRef | null>(KEYS.practicePuzzle, null));
  const practicePuzzle = useMemo(() => (practiceRef ? getPracticePuzzle(practiceRef.seed, practiceRef.difficulty) : null), [practiceRef]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  }, [settings.reduceMotion]);

  const closeModal = useCallback(() => {
    if (modal === 'help') {
      save(KEYS.seenTutorial, true);
      // Closing the guided tutorial counts as skipping it: never force it again.
      if (helpOnboarding) updateProgress({ tutorialDone: true });
      setHelpOnboarding(false);
    }
    setModal(null);
  }, [modal, helpOnboarding, updateProgress]);

  const finishIntro = useCallback(() => {
    updateProgress({ introSeen: true });
    setIntroOpen(false);
    if (!progress.tutorialDone) {
      setHelpOnboarding(true);
      setModal('help');
    } else if (helpAfterIntro) {
      setModal('help');
    }
    setHelpAfterIntro(false);
  }, [updateProgress, progress.tutorialDone, helpAfterIntro]);

  const replayIntro = useCallback(
    (fromHelp: boolean) => {
      setHelpAfterIntro(fromHelp && !helpOnboarding);
      setModal(null);
      setIntroOpen(true);
    },
    [helpOnboarding],
  );

  const openHelp = useCallback(() => {
    setHelpOnboarding(!progress.tutorialDone);
    setModal('help');
  }, [progress.tutorialDone]);

  const startPractice = (difficulty: Difficulty) => {
    const ref = { seed: randomSeed(), difficulty };
    save(KEYS.practicePuzzle, ref);
    setPracticeRef(ref);
    setView('practice');
  };

  const startFirstGame = () => {
    updateProgress({ tutorialDone: true });
    save(KEYS.seenTutorial, true);
    setHelpOnboarding(false);
    setModal(null);
    startPractice('easy');
  };

  const guideProps = { guided: !progress.guideDone, onGuideDone: () => updateProgress({ guideDone: true }) };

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
        onHelp={openHelp}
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
          onHelp={openHelp}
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
          modalOpen={modal !== null || introOpen}
          {...guideProps}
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
          modalOpen={modal !== null || introOpen}
          {...guideProps}
        />
      )}

      <HowToPlayModal
        open={modal === 'help'}
        onClose={closeModal}
        onboarding={helpOnboarding}
        onReplayIntro={() => replayIntro(true)}
        onTutorialSolved={() => updateProgress({ tutorialDone: true })}
        onStartFirstGame={startFirstGame}
      />
      <StatisticsModal open={modal === 'stats'} onClose={closeModal} stats={stats} />
      <SettingsModal
        open={modal === 'settings'}
        onClose={closeModal}
        settings={settings}
        onChange={update}
        onResetStats={reset}
        onReplayIntro={() => replayIntro(false)}
        onReplayTutorial={() => {
          setHelpOnboarding(false);
          setModal('help');
        }}
        tipsEnabled={!progress.guideDone}
        onReplayTips={() => updateProgress({ guideDone: false })}
      />
      <IntroAnimation open={introOpen} reduceMotion={settings.reduceMotion} onSkip={finishIntro} onContinue={finishIntro} />
    </div>
  );
}
