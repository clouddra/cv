import type { ReactNode } from 'react';

interface PageSheetProps {
  pageNumber: number;
  totalPages: number;
  ownerName: string;
  children: ReactNode;
}

export function PageSheet({ pageNumber, totalPages, ownerName, children }: PageSheetProps) {
  return (
    <section className="page" aria-label={`Page ${pageNumber} of ${totalPages}`}>
      <div className="page-content">{children}</div>
      {totalPages > 1 && (
        <footer className="page-footer">
          <span>{ownerName}</span>
          <span>
            Page {pageNumber} of {totalPages}
          </span>
        </footer>
      )}
    </section>
  );
}
