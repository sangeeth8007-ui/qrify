import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <span className={styles.logo}>QRify</span>
          <p>Free QR code generator. Fast, private, no limits.</p>
        </div>
        <nav className={styles.links} aria-label="Footer navigation">
          <Link to="/">Generate</Link>
          <Link to="/register">Sign up</Link>
          <Link to="/login">Sign in</Link>
        </nav>
        <p className={styles.copy}>© {year} QRify. All rights reserved.</p>
      </div>
    </footer>
  );
}
