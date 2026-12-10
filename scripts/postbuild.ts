// Runs after `next build`. With basePath '/blog/banking', the HTML points at /blog/banking/_next/..., which the
// Worker (assets.base_path '/blog/banking') serves from out/_next/. This script:
// 1. flattens Next.js 16 RSC segment folders (page/__next.page/__PAGE__.txt -> page/__next.page.__PAGE__.txt),
//    because the client router asks for the dotted names and a static host has no rewrites;
// 2. checks that no HTML page links /_next/ without the base path.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_PATH = '/blog/banking';
const out = resolve(process.cwd(), 'out');

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next' && entry.name !== 'pagefind') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

const flattened = flattenSegments(out);

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const bad = htmlFiles(out).filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));
if (bad.length > 0) {
  console.error(`HTML links /_next/ without ${BASE_PATH}: ${bad.join(', ')}`);
  process.exit(1);
}
console.log(
  `postbuild: flattened ${flattened} RSC segment files; all asset URLs start with ${BASE_PATH}/_next/.`,
);
