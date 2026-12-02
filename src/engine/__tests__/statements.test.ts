import { describe, expect, it } from 'vitest';
import { Rng } from '../seededRandom';
import { evaluateStatement, isConsistent, makeStatement } from '../statementDefinitions';
import { generateStatements, sampleBody } from '../statementGenerator';
import { allBalancedBoards } from '../truthMatrix';
import type { StatementKind } from '../types';
import { REF, at, st } from './helpers';

/*
 * REF board:
 *     1 2 3 4
 *  A  K K N N
 *  B  N N K K
 *  C  K N K N
 *  D  N K N K
 */
describe('statement evaluation', () => {
  it('neighbour statements', () => {
    expect(evaluateStatement(st('A1', { kind: 'neighbour_is', dir: 'right', knight: true }), REF)).toBe(true);
    expect(evaluateStatement(st('A1', { kind: 'neighbour_is', dir: 'down', knight: true }), REF)).toBe(false);
    expect(evaluateStatement(st('C3', { kind: 'neighbour_is', dir: 'up', knight: true }), REF)).toBe(true);
    expect(evaluateStatement(st('C3', { kind: 'neighbour_is', dir: 'left', knight: false }), REF)).toBe(true);
  });

  it('diagonal, opposite and absolute-cell statements', () => {
    expect(evaluateStatement(st('B2', { kind: 'diagonal_is', dir: 'downright', knight: true }), REF)).toBe(true); // C3 = K
    expect(evaluateStatement(st('A1', { kind: 'opposite_is', knight: true }), REF)).toBe(true); // D4 = K
    expect(evaluateStatement(st('A2', { kind: 'opposite_is', knight: true }), REF)).toBe(false); // D3 = N
    expect(evaluateStatement(st('D4', { kind: 'cell_is', target: at('B2'), knight: false }), REF)).toBe(true);
  });

  it('count statements', () => {
    // B2's neighbours: A2(K) B1(N) B3(K) C2(N)
    expect(evaluateStatement(st('B2', { kind: 'group_count', group: 'neighbours', cmp: 'exactly', n: 2, knight: true }), REF)).toBe(true);
    expect(evaluateStatement(st('B2', { kind: 'group_count', group: 'neighbours', cmp: 'atLeast', n: 1, knight: false }), REF)).toBe(true);
    expect(evaluateStatement(st('B2', { kind: 'group_count', group: 'neighbours', cmp: 'atMost', n: 1, knight: true }), REF)).toBe(false);
    // corners A1 K, A4 N, D1 N, D4 K: speaker A1 sees A4, D1, D4 -> 1 Knight
    expect(evaluateStatement(st('A1', { kind: 'group_count', group: 'corners', cmp: 'exactly', n: 1, knight: true }), REF)).toBe(true);
    // characters to the right of C1: C2 N, C3 K, C4 N
    expect(evaluateStatement(st('C1', { kind: 'group_count', group: 'right', cmp: 'exactly', n: 2, knight: false }), REF)).toBe(true);
  });

  it('row/column count statements', () => {
    expect(evaluateStatement(st('B3', { kind: 'line_count', line: 'row', n: 2 }), REF)).toBe(true);
    expect(evaluateStatement(st('B3', { kind: 'line_count', line: 'col', n: 3 }), REF)).toBe(false);
  });

  it('horizontal/vertical flank statements', () => {
    // A2's horizontal neighbours: A1 K, A3 N
    expect(evaluateStatement(st('A2', { kind: 'pair_flank', axis: 'horizontal', knight: true }), REF)).toBe(false);
    // C2's vertical neighbours: B2 N, D2 K
    expect(evaluateStatement(st('B3', { kind: 'pair_flank', axis: 'vertical', knight: true }), REF)).toBe(false);
    // B4's... not flank-capable; C3 horizontal: C2 N, C4 N
    expect(evaluateStatement(st('C3', { kind: 'pair_flank', axis: 'horizontal', knight: false }), REF)).toBe(true);
  });

  it('relational and compound statements', () => {
    expect(evaluateStatement(st('A1', { kind: 'same_as_me', target: at('C1'), same: true }), REF)).toBe(true);
    expect(evaluateStatement(st('A1', { kind: 'pair_relation', a: at('B1'), b: at('D1'), same: true }), REF)).toBe(true);
    const a = { cell: at('A3'), knight: true }; // false
    const b = { cell: at('B3'), knight: true }; // true
    expect(evaluateStatement(st('D1', { kind: 'compound', op: 'and', a, b }), REF)).toBe(false);
    expect(evaluateStatement(st('D1', { kind: 'compound', op: 'or', a, b }), REF)).toBe(true);
    expect(evaluateStatement(st('D1', { kind: 'compound', op: 'implies', a, b }), REF)).toBe(true);
    expect(evaluateStatement(st('D1', { kind: 'compound', op: 'implies', a: b, b: a }), REF)).toBe(false);
    expect(evaluateStatement(st('D1', { kind: 'compound', op: 'neither', a: { cell: at('A3'), knight: true }, b: { cell: at('A4'), knight: true } }), REF)).toBe(true);
  });

  it('Knight statements must be true and Knave statements false to be consistent', () => {
    const s = st('A1', { kind: 'neighbour_is', dir: 'right', knight: true }); // true, A1 is a Knight
    expect(isConsistent(s, REF)).toBe(true);
    const lie = st('A3', { kind: 'neighbour_is', dir: 'left', knight: true }); // true, but A3 is a Knave
    expect(isConsistent(lie, REF)).toBe(false);
    const goodLie = st('A3', { kind: 'neighbour_is', dir: 'left', knight: false }); // false from a Knave
    expect(isConsistent(goodLie, REF)).toBe(true);
  });

  it('generated statements always match their speaker’s nature', () => {
    const rng = new Rng(99);
    for (const b of allBalancedBoards().slice(0, 40)) {
      for (const d of ['easy', 'medium', 'hard'] as const) {
        const stmts = generateStatements(b, rng, d);
        stmts.forEach((s, i) => {
          expect(s.speaker).toBe(i);
          expect(evaluateStatement(s, b)).toBe(b[i] === 1);
        });
      }
    }
  });
});

describe('edge-cell handling', () => {
  const kinds: StatementKind[] = [
    'neighbour_is', 'diagonal_is', 'opposite_is', 'cell_is', 'group_count',
    'pair_flank', 'line_count', 'same_as_me', 'pair_relation', 'compound',
  ];

  it('no sampled statement references a nonexistent or self cell', () => {
    const rng = new Rng(5);
    for (let cell = 0; cell < 16; cell++) {
      for (const kind of kinds) {
        for (let n = 0; n < 40; n++) {
          const body = sampleBody(kind, cell, rng);
          if (!body) continue;
          const s = makeStatement(body, cell);
          expect(s.refs.length).toBeGreaterThan(0);
          for (const r of s.refs) {
            expect(r).toBeGreaterThanOrEqual(0);
            expect(r).toBeLessThan(16);
            expect(r).not.toBe(cell);
          }
          // Must evaluate without throwing on every board.
          expect(typeof evaluateStatement(s, REF)).toBe('boolean');
        }
      }
    }
  });

  it('corner cells never get statements about missing neighbours', () => {
    const rng = new Rng(11);
    for (let n = 0; n < 200; n++) {
      const s = sampleBody('neighbour_is', at('A1'), rng);
      expect(s && s.kind === 'neighbour_is' && ['right', 'down'].includes(s.dir)).toBe(true);
      const d = sampleBody('diagonal_is', at('D4'), rng);
      expect(d && d.kind === 'diagonal_is' && d.dir).toBe('upleft');
    }
    expect(sampleBody('pair_flank', at('A1'), rng)).toBeNull();
    const edge = sampleBody('pair_flank', at('A2'), rng);
    expect(edge && edge.kind === 'pair_flank' && edge.axis).toBe('horizontal');
  });

  it('statement text renders for every kind', () => {
    const s = st('B2', { kind: 'pair_flank', axis: 'horizontal', knight: true });
    expect(s.text).toBe('Both my horizontal neighbours are Knights.');
    expect(st('A1', { kind: 'neighbour_is', dir: 'right', knight: true }).text).toBe('My right neighbour is a Knight.');
    expect(st('C1', { kind: 'cell_is', target: at('B2'), knight: false }).text).toBe('B2 is a Knave.');
    expect(st('C1', { kind: 'group_count', group: 'neighbours', cmp: 'atLeast', n: 1, knight: false }).text).toBe(
      'At least one of my neighbours is a Knave.',
    );
    expect(st('C1', { kind: 'line_count', line: 'col', n: 2 }).text).toBe('My column contains exactly two Knights.');
  });
});
