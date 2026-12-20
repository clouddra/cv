import styles from './Toolbar.module.css';

export function Toolbar() {
  return (
    <nav className={styles.toolbar} aria-label="Document actions">
      <a
        className={`${styles.btn} ${styles.btnPrimary}`}
        href="./cv.pdf"
        download="Yun_Long_Chong_CV.pdf"
      >
        Download PDF
      </a>
      <button type="button" className={styles.btn} onClick={() => window.print()}>
        Print
      </button>
    </nav>
  );
}
