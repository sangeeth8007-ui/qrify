import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`} role="banner">
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo} aria-label="QRify home">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#6366f1"/>
            <rect x="6" y="6" width="8" height="8" rx="1.5" fill="white"/>
            <rect x="18" y="6" width="8" height="8" rx="1.5" fill="white"/>
            <rect x="6" y="18" width="8" height="8" rx="1.5" fill="white"/>
            <rect x="18" y="18" width="3.5" height="3.5" rx="0.5" fill="white"/>
            <rect x="23.5" y="18" width="3.5" height="3.5" rx="0.5" fill="white"/>
            <rect x="18" y="23.5" width="3.5" height="3.5" rx="0.5" fill="white"/>
            <rect x="23.5" y="23.5" width="3.5" height="3.5" rx="0.5" fill="white"/>
            <rect x="8" y="8" width="4" height="4" rx="0.5" fill="#6366f1"/>
            <rect x="20" y="8" width="4" height="4" rx="0.5" fill="#6366f1"/>
            <rect x="8" y="20" width="4" height="4" rx="0.5" fill="#6366f1"/>
          </svg>
          <span className={styles.logoText}>QRify</span>
        </Link>

        {/* Desktop Nav */}
        <nav className={styles.nav} aria-label="Main navigation">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                Dashboard
              </NavLink>
              <div className={styles.userMenu}>
                <span className={styles.userName}>{user.name}</span>
                <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                Sign in
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className={styles.hamburger}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((p) => !p)}
        >
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className={styles.mobileMenu} aria-label="Mobile navigation">
          {user ? (
            <>
              <Link to="/dashboard" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <button onClick={handleLogout} className={styles.mobileLink}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/register" className={`${styles.mobileLink} ${styles.mobilePrimary}`} onClick={() => setMenuOpen(false)}>
                Get started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
