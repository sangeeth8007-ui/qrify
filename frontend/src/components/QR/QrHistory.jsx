import { useState, useCallback } from 'react';
import api from '../../services/api.js';
import styles from './QrHistory.module.css';

export default function QrHistory({ items, onDelete }) {
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState(null);

  const handleDelete = useCallback(async (id) => {
    setError(null);
    setDeletingId(id);
    try {
      await api.delete(`/qr/${id}`);
      setConfirmId(null);
      onDelete?.(id);
    } catch (err) {
      setError(err.message || 'Failed to delete QR code');
    } finally {
      setDeletingId(null);
    }
  }, [onDelete]);

  const handleDownload = useCallback((item) => {
    const safeName = (item.label || item.url).replace(/[^a-z0-9_-]/gi, '_').toLowerCase() || 'qrcode';
    const link = document.createElement('a');
    link.href = item.imageData;
    link.download = `${safeName}.png`;
    link.click();
  }, []);

  if (!items.length) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
            <path d="M14 14h3v3"/><path d="M17 14h4"/><path d="M14 17v4"/><path d="M17 21h4"/>
          </svg>
        </div>
        <p className={styles.emptyTitle}>No QR codes yet</p>
        <p className={styles.emptyDesc}>Generate your first QR code to see it saved here.</p>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <ul className={styles.grid} role="list" aria-label="QR code history">
        {items.map((item) => {
          const isConfirming = confirmId === item.id;
          const isDeleting = deletingId === item.id;

          return (
            <li key={item.id} className={styles.card}>
              <div className={styles.qrThumb}>
                <img src={item.imageData} alt={`QR code for ${item.label || item.url}`} width={64} height={64} />
              </div>
              <div className={styles.info}>
                <p className={styles.label}>{item.label || 'Untitled'}</p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.url}
                  title={item.url}
                >
                  {item.url.length > 48 ? item.url.slice(0, 48) + '…' : item.url}
                </a>
                <time className={styles.date} dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </time>
              </div>
              <div className={styles.cardActions}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDownload(item)}
                  title="Download PNG"
                  aria-label={`Download QR code for ${item.label || item.url}`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </button>
                {isConfirming ? (
                  <div className={styles.confirmGroup}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(item.id)}
                      disabled={isDeleting}
                      aria-label={`Confirm delete QR code for ${item.label || item.url}`}
                    >
                      {isDeleting ? <span className="spinner" aria-hidden="true" /> : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmId(null)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setConfirmId(item.id)}
                    title="Delete"
                    aria-label={`Delete QR code for ${item.label || item.url}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
