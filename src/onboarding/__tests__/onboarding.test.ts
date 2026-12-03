import { describe, expect, it } from 'vitest';
import {
  COMPLETE_PROGRESS,
  FRESH_PROGRESS,
  acknowledgeGuide,
  advanceGuide,
  resolveProgress,
  startGuide,
  type GuideSnapshot,
} from '../onboardingState';
import { TUTORIAL_EXAMPLES, consistentAssignments, isConsistent } from '../tutorialExamples';

describe('tutorial examples', () => {
  it.each(TUTORIAL_EXAMPLES.map((e) => [e.key, e] as const))('%s has exactly one consistent answer, and it is the stated one', (_k, ex) => {
    const sols = consistentAssignments(ex);
    expect(sols).toHaveLength(1);
    expect(sols[0]).toEqual(ex.answer);
    expect(isConsistent(ex, ex.answer)).toBe(true);
  });

  it('keeps the classic example from the original tutorial first', () => {
    const [a1, a2] = TUTORIAL_EXAMPLES[0].characters;
    expect(a1.text).toBe('A2 is a Knave.');
    expect(a2.text).toBe('A1 and I are both Knights.');
    expect(TUTORIAL_EXAMPLES[0].answer).toEqual([true, false]);
  });

  it('offers a variety of answers across examples', () => {
    const answers = new Set(TUTORIAL_EXAMPLES.map((e) => e.answer.join()));
    expect(answers.size).toBe(4);
  });

  it('never gives the answer away in the hint', () => {
    for (const ex of TUTORIAL_EXAMPLES) {
      expect(ex.hint.toLowerCase()).toMatch(/^suppose/);
      expect(ex.explanation.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('onboarding progress', () => {
  it('starts brand-new players at the introduction', () => {
    expect(resolveProgress(null, false)).toEqual(FRESH_PROGRESS);
  });

  it('never pushes returning players through onboarding', () => {
    expect(resolveProgress(null, true)).toEqual(COMPLETE_PROGRESS);
  });

  it('honours stored progress over the returning-player heuristic', () => {
    expect(resolveProgress({ introSeen: true }, true)).toEqual({ introSeen: true, tutorialDone: false, guideDone: false });
  });
});

const snap = (p: Partial<GuideSnapshot> = {}): GuideSnapshot => ({
  status: 'playing',
  revealedCount: 2,
  pendingCount: 0,
  confirmedCount: 0,
  checkSeq: 0,
  lastCheckConfirmed: 0,
  ...p,
});

describe('first-game guidance', () => {
  it('walks reveal → read → mark → check → great → done', () => {
    let g = startGuide(snap());
    expect(g.stage).toBe('reveal');
    g = advanceGuide(g, snap({ revealedCount: 3 }));
    expect(g.stage).toBe('read');
    g = acknowledgeGuide(g);
    expect(g.stage).toBe('mark');
    g = advanceGuide(g, snap({ revealedCount: 3, pendingCount: 1 }));
    expect(g.stage).toBe('check');
    g = advanceGuide(g, snap({ revealedCount: 3, checkSeq: 1, lastCheckConfirmed: 1, confirmedCount: 1 }));
    expect(g.stage).toBe('great');
    g = acknowledgeGuide(g);
    expect(g.stage).toBe('done');
  });

  it('is a no-op when nothing relevant changes (timer ticks)', () => {
    const g = startGuide(snap());
    expect(advanceGuide(g, snap())).toBe(g);
  });

  it('jumps straight to "check" if the player marks before revealing', () => {
    const g = advanceGuide(startGuide(snap()), snap({ pendingCount: 2 }));
    expect(g.stage).toBe('check');
  });

  it('returns to "mark" with encouragement after a check that confirmed nothing', () => {
    let g = advanceGuide(startGuide(snap()), snap({ pendingCount: 1 }));
    g = advanceGuide(g, snap({ checkSeq: 1, lastCheckConfirmed: 0 }));
    expect(g.stage).toBe('mark');
    expect(g.retry).toBe(true);
  });

  it('ends when the game ends', () => {
    const g = advanceGuide(startGuide(snap()), snap({ status: 'lost' }));
    expect(g.stage).toBe('done');
  });

  it('does not start on a game already in progress with confirmed cells', () => {
    expect(startGuide(snap({ confirmedCount: 3 })).stage).toBe('done');
  });
});
