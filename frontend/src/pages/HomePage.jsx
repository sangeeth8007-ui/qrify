import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import QrGenerator from '../components/QR/QrGenerator.jsx';
import styles from './HomePage.module.css';

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>QRify – Free QR Code Generator | URL to QR Code</title>
        <meta name="description" content="Generate QR codes from any URL instantly. Free, fast and no account required. Download as PNG and share anywhere." />
        <link rel="canonical" href="https://qrify-dusky.vercel.app/" />
      </Helmet>

      {/* Hero */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        {/* Background grid */}
        <div className={styles.bgGrid} aria-hidden="true" />
        {/* Glow blobs */}
        <div className={styles.blob1} aria-hidden="true" />
        <div className={styles.blob2} aria-hidden="true" />

        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroContent}>
            <div className={styles.badge} aria-label="Free service">
              <span className="badge badge-accent">Free · No account needed</span>
            </div>

            <h1 id="hero-heading" className={styles.heroTitle}>
              Turn any link into a{' '}
              <span className={styles.heroAccent}>QR code</span>
              <br />in seconds.
            </h1>

            <p className={styles.heroSubtitle}>
              Paste your URL, generate a pixel-perfect QR code, and download it instantly.
              No sign-up required.
            </p>
          </div>

          {/* Generator Card */}
          <div className={styles.generatorCard}>
            <QrGenerator />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features} aria-labelledby="features-heading">
        <div className="container">
          <h2 id="features-heading" className={styles.sectionTitle}>
            Everything you need. Nothing you don't.
          </h2>
          <ul className={styles.featureGrid} role="list">
            {FEATURES.map((f) => (
              <li key={f.title} className={styles.featureItem}>
                <div className={styles.featureIcon} aria-hidden="true">{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta} aria-labelledby="cta-heading">
        <div className="container">
          <div className={styles.ctaInner}>
            <h2 id="cta-heading" className={styles.ctaTitle}>Save your QR history.</h2>
            <p className={styles.ctaDesc}>
              Create a free account to automatically save every QR code you generate and access them from anywhere.
            </p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create a free account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

const FEATURES = [
  {
    title: 'Instant generation',
    desc: 'QR codes render directly in your browser — no server round-trip, no waiting.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
  },
  {
    title: 'High error correction',
    desc: 'QR codes remain scannable even if partially damaged or obscured.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  {
    title: 'PNG download',
    desc: 'Download a crisp 400×400 PNG ready for print, slides or social media.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
    ),
  },
  {
    title: 'History & management',
    desc: 'Sign in to save, label and revisit every QR code you have ever generated.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  {
    title: 'No data collection',
    desc: 'Guest QR codes never leave your browser. Your URLs stay private.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    ),
  },
  {
    title: 'Mobile friendly',
    desc: 'Fully responsive — generate and download QR codes on any device.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
  },
];
