import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>404 – Page not found | QRify</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className={styles.page}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.desc}>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn btn-primary">Go to homepage</Link>
      </div>
    </>
  );
}
