export interface BlockMeasurement {
  id: string;
  height: number;
}

export interface PageAllocation {
  blockIds: string[];
  usedHeight: number;
  fillRatio: number;
}

export function packBlocks(
  blocks: BlockMeasurement[],
  pageContentHeight: number,
  blockGap: number,
): PageAllocation[] {
  if (blocks.length === 0) return [];

  const safeGap = Math.max(0, blockGap);

  if (pageContentHeight <= 0) {
    const usedHeight =
      blocks.reduce((sum, b) => sum + b.height, 0) + safeGap * (blocks.length - 1);
    return [{ blockIds: blocks.map((b) => b.id), usedHeight, fillRatio: 1 }];
  }

  const pages: PageAllocation[] = [];
  let currentIds: string[] = [];
  let currentHeight = 0;

  const flush = () => {
    if (currentIds.length === 0) return;
    pages.push({
      blockIds: currentIds,
      usedHeight: currentHeight,
      fillRatio: currentHeight / pageContentHeight,
    });
    currentIds = [];
    currentHeight = 0;
  };

  for (const block of blocks) {
    if (currentIds.length === 0) {
      currentIds.push(block.id);
      currentHeight = block.height;
      continue;
    }

    const candidateHeight = currentHeight + safeGap + block.height;
    if (candidateHeight <= pageContentHeight) {
      currentIds.push(block.id);
      currentHeight = candidateHeight;
    } else {
      flush();
      currentIds.push(block.id);
      currentHeight = block.height;
    }
  }

  flush();
  return pages;
}
