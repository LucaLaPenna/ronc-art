import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const limit = 300;
const extensions = new Set([
  '.astro',
  '.ts',
  '.js',
  '.mjs',
  '.css',
  '.tf',
  '.json',
  '.yaml',
  '.yml',
  '.html',
  '.tsx',
  '.jsx',
]);
const violations = [];
const ignored = new Set([
  'node_modules',
  'dist',
  '.astro',
  '.terraform',
  'coverage',
  '.git',
  '.github',
]);

async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (
      ignored.has(entry.name) ||
      entry.name === 'package-lock.json' ||
      entry.name.endsWith('.generated.ts')
    )
      continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await inspect(path);
    } else if (entry.isFile() && extensions.has(extname(entry.name))) {
      const content = await readFile(path, 'utf8');
      const lines =
        content.split(/\r?\n/).length - Number(content.endsWith('\n'));
      if (lines > limit) violations.push(`${path}: ${lines} lines`);
    }
  }
}

await inspect('.');

if (violations.length) {
  console.error(
    `Source files must not exceed ${limit} lines:\n${violations.join('\n')}`,
  );
  process.exitCode = 1;
} else {
  console.log(`Source length check passed (maximum ${limit} lines).`);
}
