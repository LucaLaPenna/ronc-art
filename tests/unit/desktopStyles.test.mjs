import { readdirSync, readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { describe, expect, it } from 'vitest';

// The phone layout must never change because of desktop work, so every rule
// in src/styles/desktop has to sit inside the desktop breakpoint.
const desktopDirectory = new URL('../../src/styles/desktop/', import.meta.url);
const desktopQuery = /^@media \(min-width: 1024px\)/;

function topLevelStatements(css) {
  const statements = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < css.length; index += 1) {
    const character = css[index];
    if (character === '{') depth += 1;
    if (character === '}') depth -= 1;
    const endsBlock = character === '}' && depth === 0;
    const endsAtRule = character === ';' && depth === 0;
    if (endsBlock || endsAtRule) {
      statements.push(css.slice(start, index + 1).trim());
      start = index + 1;
    }
  }
  const rest = css.slice(start).trim();
  if (rest) statements.push(rest);
  return statements;
}

describe('desktop styles', () => {
  const files = readdirSync(desktopDirectory).filter((file) =>
    file.endsWith('.css'),
  );

  it('has style files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s only styles screens 1024px and wider', (file) => {
    const css = readFileSync(new URL(file, desktopDirectory), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const statements = topLevelStatements(css);
    expect(statements.length).toBeGreaterThan(0);
    for (const statement of statements) {
      const allowed =
        desktopQuery.test(statement) ||
        /^@import '\.\/[\w-]+\.css';$/.test(statement);
      expect(allowed, statement.slice(0, 80)).toBe(true);
    }
  });
});
