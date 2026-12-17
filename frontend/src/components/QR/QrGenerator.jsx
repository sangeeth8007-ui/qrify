import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQrGenerator } from '../../hooks/useQrGenerator.js';
import api from '../../services/api.js';
import styles from './QrGenerator.module.css';

export default function QrGenerator({ onSaved }) {
  const { user } = useAuth();
  const { qrDataUrl, generatedUrl, generating, error, generate, reset, download } = useQrGenerator();
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const inputRef = useRef(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSaveMsg(null);
    setSaveError(null);
    const validUrl = await generate(url);
    if (validUrl && user) {
      await saveToHistory(validUrl, label.trim());
    }
  };

  const saveToHistory = async (targetUrl, targetLabel) => {
    try {
      setSaving(true);
      await api.post('/qr/generate', {
        url: targetUrl,
        label: targetLabel || undefined,
      });
      setSaveMsg('Saved to your history');
      onSaved?.();
    } catch (err) {
      setSaveError(err.message || 'Generated locally, but could not save to history');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    let fallbackName = 'qrcode';
    if (generatedUrl) {
      try {
        fallbackName = new URL(generatedUrl).hostname;
      } catch {
        fallbackName = 'qrcode';
      }
    }
    download(label.trim() || fallbackName);
  };

  const handleReset = () => {
    reset();
    setUrl('');
    setLabel('');
    setSaveMsg(null);
    setSaveError(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <section className={styles.generator} aria-label="QR code generator">
      <form onSubmit={handleGenerate} className={styles.form} noValidate>
        <div className={styles.inputGroup}>
          <div className={styles.inputWrapper}>
            <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
            <input
              ref={inputRef}
              id="url-input"
              className={`input ${styles.urlInput} ${error ? 'error' : ''}`}
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://your-link.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-label="URL to convert to QR code"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'url-error' : undefined}
              autoFocus
            />
          </div>
          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.generateBtn}`}
            disabled={generating || !url.trim()}
          >
            {generating ? (
              <><span className="spinner" aria-hidden="true" /> Generating…</>
            ) : 'Generate QR'}
          </button>
        </div>

        {user && (
          <div className={styles.labelRow}>
            <input
              className={`input ${styles.labelInput}`}
              type="text"
              placeholder="Optional label for history (e.g. Portfolio, Menu)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={100}
              aria-label="Optional label for this QR code"
            />
          </div>
        )}

        {error && (
          <p id="url-error" className={`alert alert-error ${styles.errorMsg}`} role="alert">
            {error}
          </p>
        )}
      </form>

      {/* QR Result */}
      {qrDataUrl && (
        <div className={styles.result} aria-live="polite">
          <div className={styles.qrFrame}>
            <div className={styles.qrCorner} aria-hidden="true" />
            <img
              src={qrDataUrl}
              alt={`QR code for ${generatedUrl || url}`}
              className={styles.qrImage}
              width={240}
              height={240}
            />
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleDownload}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Download PNG
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
            >
              Generate another
            </button>
          </div>

          {user && (
            <div className={styles.saveStatus}>
              {saving && <span className={styles.savingText}><span className="spinner" aria-hidden="true" /> Saving…</span>}
              {saveMsg && <span className={styles.savedText}>{saveMsg}</span>}
              {saveError && <span className={styles.saveErrorText} role="alert">{saveError}</span>}
            </div>
          )}

          {!user && (
            <p className={styles.guestNote}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <Link to="/register">Create a free account</Link> to save your QR history.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
