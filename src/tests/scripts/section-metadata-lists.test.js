/**
 * List values in Section Metadata read the same from SharePoint (rendering v1, as typed) and from
 * Document Authoring (rendering v2: trimmed parts joined with ",", then a space put back after
 * each comma by normalizeServerSectionMetadata).
 */
import { describe, expect, it } from 'vitest';
import { createNanoBlock, renderNanoBlocks, splitMetadataList } from '../../scripts/utils/utils.js';

describe('splitMetadataList', () => {
  it.each([
    ['SharePoint, typed without spaces', 'ts_i/5/1,ps_i/5/1'],
    ['SharePoint, typed with spaces', 'ts_i/5/1, ps_i/5/1'],
    ['SharePoint, a trailing comma', 'ts_i/5/1,ps_i/5/1,'],
    ['rendering v2', 'ts_i/5/1, ps_i/5/1'],
  ])('reads trimmed items (%s)', (_, value) => {
    expect(splitMetadataList(value)).toEqual(['ts_i/5/1', 'ps_i/5/1']);
  });

  it('reads a missing row as no items', () => {
    expect(splitMetadataList(undefined)).toEqual([]);
    expect(splitMetadataList('')).toEqual([]);
  });

  it('takes another separator', () => {
    expect(splitMetadataList('Monthly | Yearly', '|')).toEqual(['Monthly', 'Yearly']);
  });
});

describe('nanoblock parameters from Section Metadata', () => {
  const calls = [];
  createNanoBlock('recordSavings', (...params) => {
    calls.push(params.slice(0, 2));
    return document.createElement('div');
  });

  function render(value) {
    document.body.innerHTML = `
      <main><div class="section" data-recordsavings1="${value}">
        <div class="block"><p>{recordSavings}</p></div>
      </div></main>`;
    renderNanoBlocks(document.querySelector('.block'), undefined, 0);
    return calls.at(-1);
  }

  // en-us/consumer/vpn HighlightSavings1: ",," on SharePoint, "," with rendering v2
  it('gets the same text and percent placeholder on both versions', () => {
    const v1 = render('BEST VALUE! GO ANNUAL &amp; SAVE,, {percent}');
    const v2 = render('BEST VALUE! GO ANNUAL &amp; SAVE, {percent}');

    expect(v2).toEqual(v1);
    expect(v2).toEqual(['BEST VALUE! GO ANNUAL & SAVE', 'percent']);
  });
});
