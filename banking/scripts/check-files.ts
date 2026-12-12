// Workers Free allows 20,000 asset files per version. Fail at 19,000 so there is headroom (round 21 hosting rule).
// Usage: node scripts/check-files.ts [outDir] [--limit=19000]
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export function countFiles(dir: string): number {
  return readdirSync(dir, { withFileTypes: true }).reduce(
    (sum, entry) => sum + (entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1),
    0,
  );
}

const args = process.argv.slice(2);
const out = resolve(process.cwd(), args.find((arg) => !arg.startsWith('--')) ?? 'dist');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.slice('--limit='.length)) : 19_000;

if (!existsSync(out)) {
  console.error(`Missing ${out}. Run pnpm build first.`);
  process.exit(1);
}
const total = countFiles(out);
if (total > limit) {
  console.error(`File count FAILED: ${total} files in dist/, limit ${limit} (Workers cap 20,000).`);
  process.exit(1);
}
console.log(`File count OK: ${total} files in dist/ (limit ${limit}).`);
