import { describe, expect, it } from 'vitest';
import decorate, { parseBenefits } from '../../../blocks/products-sideview/products-sideview.js';

// The same Section Metadata as SharePoint (rendering v1) and Document Authoring (rendering v2)
// deliver it. v1 reads the Benefits paragraphs as "[6,1,6],,[10,2,10]"; v2 joins the trimmed,
// non-empty parts with "," and normalizeServerSectionMetadata adds a space after each comma.
const V1 = {
  price: 'soho_new,soho_new_m',
  selectmembers: '6,8,10',
  benefits: '[6,6,3],,[8,8,4],,[10,10,5]',
  membersText: 'device,devices',
  defaultSelection: 'soho_new-8-1',
};
const V2 = {
  price: 'soho_new, soho_new_m',
  selectmembers: '6, 8, 10',
  benefits: '[6,6,3], [8,8,4], [10,10,5]',
  membersText: 'device, devices',
  defaultSelection: 'soho_new-8-1',
};

function render(dataset) {
  document.body.innerHTML = `
    <main><div class="section">
      <div class="products-sideview-wrapper">
        <div class="products-sideview">
          <div>
            <div>
              <p>{monthlyYearly, Monthly, Yearly}</p>
              <p>{selectMembers}</p>
              <ul><li>{benefits} devices</li><li>{benefits} emails</li><li>{benefits} admins</li></ul>
            </div>
            <div><h4>Feature</h4><p>Text</p></div>
          </div>
        </div>
      </div>
    </div></main>`;
  const section = document.querySelector('.section');
  Object.assign(section.dataset, dataset);
  const block = section.querySelector('.products-sideview');
  decorate(block);
  return block;
}

describe('products-sideview Benefits', () => {
  it.each([
    ['SharePoint', V1.benefits],
    ['rendering v2', V2.benefits],
  ])('reads one list per members option (%s)', (_, value) => {
    expect(parseBenefits(value)).toEqual(['[6,6,3]', '[8,8,4]', '[10,10,5]']);
  });

  it('keeps a list an author typed a space into', () => {
    expect(parseBenefits('[4,1 ,4],,[6,1,6]')).toEqual(['[4,1 ,4]', '[6,1,6]']);
    expect(parseBenefits('[4,1,4], [6,1,6]')).toEqual(['[4,1,4]', '[6,1,6]']);
  });

  it('has nothing to read without the row', () => {
    expect(parseBenefits(undefined)).toBeUndefined();
    expect(parseBenefits('')).toBeUndefined();
  });
});

describe('products-sideview on both rendering versions', () => {
  it.each([['SharePoint', V1], ['rendering v2', V2]])('renders the selector, radios and counts (%s)', (_, dataset) => {
    const block = render(dataset);

    const radios = [...block.querySelectorAll('.products-sideview-radio input')];
    expect(radios.map((radio) => radio.dataset.storeSetId)).toEqual(['soho_new_m', 'soho_new']);
    expect(block.querySelector('#yearly').checked).toBe(true);

    const options = [...block.querySelectorAll('.products-sideview-selector option')];
    expect(options.map((option) => option.textContent.trim())).toEqual(['6 devices', '8 devices', '10 devices']);
    expect(block.querySelector('select').value).toBe('8');

    // the second list, for the default 8 members
    const tags = [...block.querySelectorAll('.benefits-list .tag-blue')];
    expect(tags.map((tag) => tag.textContent.trim())).toEqual(['8x', '8x', '4x']);
  });

  it('follows the members selector', () => {
    const block = render(V2);
    const select = block.querySelector('select');

    select.value = '10';
    select.dispatchEvent(new Event('change'));

    const tags = [...block.querySelectorAll('.benefits-list .tag-blue')];
    expect(tags.map((tag) => tag.textContent.trim())).toEqual(['10x', '10x', '5x']);
  });
});
