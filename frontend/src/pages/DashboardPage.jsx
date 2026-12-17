import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext.jsx';
import QrGenerator from '../components/QR/QrGenerator.jsx';
import QrHistory from '../components/QR/QrHistory.jsx';
import api from '../services/api.js';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyError, setHistoryError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('generate');

  const fetchHistory = useCallback(async (p = 1) => {
    try {
      setLoading(true);
      setHistoryError(null);
      const { data } = await api.get(`/qr/history?page=${p}&limit=12`);
      setItems(data.data.items);
      setPagination(data.data.pagination);
    } catch (err) {
      setHistoryError(err.message || 'Could not load QR history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory(page);
  }, [page, fetchHistory]);

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setPagination((p) => (p ? { ...p, total: Math.max(0, p.total - 1) } : p));
  };

  const handleSaved = () => {
    setPage(1);
    fetchHistory(1);
  };

  return (
    <>
      <Helmet>
        <title>Dashboard – QRify</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className={`container ${styles.page}`}>
        {/* Page header */}
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.greeting}>
              Welcome back, <span className={styles.name}>{user.name.split(' ')[0]}</span>
            </h1>
            <p className={styles.subtext}>
              {pagination ? `${pagination.total} QR code${pagination.total !== 1 ? 's' : ''} saved` : 'Generate and manage your QR codes'}
            </p>
          </div>
        </header>

        {/* Tabs */}
        <div className={styles.tabs} role="tablist" aria-label="Dashboard sections">
          {[
            { id: 'generate', label: 'Generate' },
            { id: 'history', label: 'My QR Codes' },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.id === 'history' && pagination && (
                <span className={styles.tabBadge}>{pagination.total}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'generate' && (
            <div className={styles.generatePanel}>
              <div className={styles.generatorWrap}>
                <QrGenerator onSaved={handleSaved} />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className={styles.historyPanel}>
              {loading ? (
                <div className={styles.loadingState}>
                  <span className="spinner" style={{ width: 28, height: 28 }} aria-label="Loading history" />
                </div>
              ) : historyError ? (
                <div className="alert alert-error" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <span>{historyError}</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => fetchHistory(page)}>
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  <QrHistory items={items} onDelete={handleDelete} />
                  {pagination && pagination.totalPages > 1 && (
                    <div className={styles.pagination}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        Previous
                      </button>
                      <span className={styles.pageInfo}>
                        {page} / {pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={page === pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
