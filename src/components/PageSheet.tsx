import type { CSSProperties, ReactNode } from 'react';

interface PageSheetProps {
  pageNumber: number;
  totalPages: number;
  blockGap?: number;
  children: ReactNode;
}

export function PageSheet({ pageNumber, totalPages, blockGap, children }: PageSheetProps) {
  const contentStyle = blockGap
    ? ({ '--page-block-gap': `${blockGap}px` } as CSSProperties)
    : undefined;

  return (
    <section className="page" aria-label={`Page ${pageNumber} of ${totalPages}`}>
      <div className="page-content" style={contentStyle}>
        {children}
      </div>
      {totalPages > 1 && (
        <footer className="page-footer">
          <span>
            Page {pageNumber} of {totalPages}
          </span>
        </footer>
      )}
    </section>
  );
}
