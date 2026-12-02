import { describe, expect, it } from 'vitest';
import { formatReport, runBulkValidation } from '../bulkValidation';

describe('bulk validation (1,000 puzzles)', () => {
  it('generates and independently verifies 1,000 puzzles', () => {
    const report = runBulkValidation(1000, 7);
    console.log(`\n${formatReport(report)}\n`);
    expect(report.generated).toBe(1000);
    expect(report.uniqueRate).toBe(1);
    expect(report.deducibleRate).toBe(1);
    expect(report.fullyValidRate).toBe(1);
    expect(report.failures).toEqual([]);
  });
});
