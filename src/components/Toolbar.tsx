export function Toolbar() {
  return (
    <nav className="toolbar" aria-label="Document actions">
      <a className="toolbar-btn toolbar-btn--primary" href="./cv.pdf" download="Yun_Long_Chong_CV.pdf">
        Download PDF
      </a>
      <button type="button" className="toolbar-btn" onClick={() => window.print()}>
        Print
      </button>
    </nav>
  );
}
