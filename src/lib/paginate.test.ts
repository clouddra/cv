import { describe, expect, it } from 'vitest';
import { packBlocks } from './paginate';

describe('packBlocks', () => {
  it('returns empty array for no blocks', () => {
    expect(packBlocks([], 900, 12)).toEqual([]);
  });

  it('packs blocks that fit on one page without splitting', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 200 },
        { id: 'b', height: 300 },
      ],
      600,
      16,
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
    expect(pages[0].usedHeight).toBe(516);
    expect(pages[0].fillRatio).toBeCloseTo(516 / 600);
  });

  it('moves an entire block to the next page when it would overflow', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 400 },
        { id: 'b', height: 400 },
        { id: 'c', height: 300 },
      ],
      700,
      16,
    );
    expect(pages.map((p) => p.blockIds)).toEqual([['a'], ['b'], ['c']]);
  });

  it('handles exact-fit boundary without creating an extra page', () => {
    const pages = packBlocks(
      [
        { id: 'a', height: 490 },
        { id: 'b', height: 500 },
      ],
      1000,
      10,
    );
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
  });

  it('places an oversized single block on its own page without looping', () => {
    const pages = packBlocks(
      [
        { id: 'small', height: 100 },
        { id: 'giant', height: 1200 },
        { id: 'after', height: 100 },
      ],
      900,
      10,
    );
    expect(pages.map((p) => p.blockIds)).toEqual([['small'], ['giant'], ['after']]);
  });
});
