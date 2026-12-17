import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './AuthPage.module.css';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError(null);
    setFieldErrors((p) => ({ ...p, [e.target.name]: null }));
  };

  const validateClient = () => {
    const errs = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;

    if (name.length < 2 || name.length > 60) {
      errs.name = 'Name must be 2–60 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address';
    }
    if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters';
    } else if (!/[A-Z]/.test(password)) {
      errs.password = 'Password must contain an uppercase letter';
    } else if (!/[0-9]/.test(password)) {
      errs.password = 'Password must contain a number';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        err.errors.forEach((item) => {
          if (item.path && !mapped[item.path]) mapped[item.path] = item.msg;
        });
        setFieldErrors(mapped);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create account – QRify</title>
        <meta name="description" content="Create a free QRify account to save and manage your QR codes." />
        <link rel="canonical" href="https://qrify-dusky.vercel.app/register" />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.header}>
            <Link to="/" className={styles.logoLink}>QRify</Link>
            <h1 className={styles.title}>Create your account</h1>
            <p className={styles.subtitle}>Free forever. No credit card required.</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                className={`input ${fieldErrors.name ? 'error' : ''}`}
                placeholder="Your name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'reg-name-error' : undefined}
                required
                autoFocus
              />
              {fieldErrors.name && (
                <span id="reg-name-error" className={styles.fieldError} role="alert">{fieldErrors.name}</span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className={`input ${fieldErrors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'reg-email-error' : undefined}
                required
              />
              {fieldErrors.email && (
                <span id="reg-email-error" className={styles.fieldError} role="alert">{fieldErrors.email}</span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className={`input ${fieldErrors.password ? 'error' : ''}`}
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'reg-password-error' : undefined}
                required
              />
              {fieldErrors.password && (
                <span id="reg-password-error" className={styles.fieldError} role="alert">{fieldErrors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? <><span className="spinner" aria-hidden="true" /> Creating account…</> : 'Create account'}
            </button>
          </form>

          <p className={styles.switchText}>
            Already have an account?{' '}
            <Link to="/login" className={styles.switchLink}>Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
