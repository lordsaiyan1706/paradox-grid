/**
 * Standalone validation run. Usage: npm run validate -- [count]
 */
import { formatReport, runBulkValidation } from '../src/engine/bulkValidation';

const count = Number(process.argv[2] ?? 1000);
const t0 = performance.now();
const report = runBulkValidation(count, 7);
console.log(formatReport(report));
console.log(`Total wall time:          ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(report.fullyValidRate === 1 && report.generated === count ? 0 : 1);
