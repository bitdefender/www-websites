import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/* A Section Metadata Id reaches the page lowercased on both sites: rendering v2 writes it
   with toSectionId, and decorateSections does the same for SharePoint. A selector such as
   #heroColumn matches nothing on either, so selectors use the lowercase id. Element ids that
   blocks create themselves keep their case. */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '../../');
const ELEMENT_IDS = new Set(['#inputDiv', '#switchCheckbox']);

function files(dir, extension) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return ['tests', 'vendor'].includes(entry.name) ? [] : files(path, extension);
    return entry.name.endsWith(extension) ? [path] : [];
  });
}

export function mixedCaseIds(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[a-z][\w-]*[A-Z][\w-]*/g)]
    .map(([id]) => id)
    .filter((id) => !/^#[0-9a-f]+$/i.test(id) && !ELEMENT_IDS.has(id));
}

// `section.id === 'heroColumn'` and `querySelector('.x #heroColumn')` in scripts
export function mixedCaseIdsInScript(js) {
  const compared = [...js.matchAll(/\.id\s*===?\s*['"]([^'"]*[A-Z][^'"]*)['"]/g)].map(([, id]) => `#${id}`);
  const selected = [...js.matchAll(/querySelector(?:All)?\(\s*['"`]([^'"`]*)['"`]/g)]
    .flatMap(([, selector]) => mixedCaseIds(selector));
  return [...compared, ...selected].filter((id) => !ELEMENT_IDS.has(id));
}

describe('section id selectors', () => {
  it('finds a mixed-case id selector', () => {
    expect(mixedCaseIds('.subscriber #heroColumn td { color: #FFFFFF; }')).toEqual(['#heroColumn']);
    expect(mixedCaseIds('#herocolumn { color: #fFf; } #inputDiv {}')).toEqual([]);
  });

  it('uses lowercase section ids in every stylesheet', () => {
    const found = files(SRC, '.css').flatMap((file) => mixedCaseIds(readFileSync(file, 'utf8'))
      .map((id) => `${file.slice(SRC.length)} ${id}`));
    expect(found).toEqual([]);
  });

  it('finds a mixed-case id in a script', () => {
    expect(mixedCaseIdsInScript("if (section.id === 'customQuoteCarousel') {}")).toEqual(['#customQuoteCarousel']);
    expect(mixedCaseIdsInScript("document.querySelectorAll('.subscriber #heroColumn td')")).toEqual(['#heroColumn']);
    expect(mixedCaseIdsInScript("document.getElementById('inputDiv'); x.id === 'herocolumn'")).toEqual([]);
  });

  it('uses lowercase section ids in every script', () => {
    const found = files(SRC, '.js').flatMap((file) => mixedCaseIdsInScript(readFileSync(file, 'utf8'))
      .map((id) => `${file.slice(SRC.length)} ${id}`));
    expect(found).toEqual([]);
  });
});
