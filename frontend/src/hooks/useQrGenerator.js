import { useState, useCallback } from 'react';
import QRCode from 'qrcode';

const QR_OPTIONS = {
  errorCorrectionLevel: 'H',
  type: 'image/png',
  quality: 0.95,
  margin: 2,
  color: { dark: '#09090d', light: '#ffffff' },
  width: 400,
};

const MAX_URL_LENGTH = 2048;

function isValidUrl(str) {
  try {
    const url = new URL(str);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function useQrGenerator() {
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [generatedUrl, setGeneratedUrl] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  const generate = useCallback(async (rawUrl) => {
    setError(null);
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setError('Please enter a URL');
      return null;
    }
    if (trimmed.length > MAX_URL_LENGTH) {
      setError(`URL must be under ${MAX_URL_LENGTH} characters`);
      return null;
    }
    if (!isValidUrl(trimmed)) {
      setError('Please enter a valid URL starting with http:// or https://');
      return null;
    }

    setGenerating(true);
    try {
      const dataUrl = await QRCode.toDataURL(trimmed, QR_OPTIONS);
      setQrDataUrl(dataUrl);
      setGeneratedUrl(trimmed);
      return trimmed;
    } catch {
      setError('Failed to generate QR code. Please try again.');
      return null;
    } finally {
      setGenerating(false);
    }
  }, []);

  const reset = useCallback(() => {
    setQrDataUrl(null);
    setGeneratedUrl(null);
    setError(null);
  }, []);

  const download = useCallback((filename = 'qrcode') => {
    if (!qrDataUrl) return;
    const safeName = (filename || 'qrcode').replace(/[^a-z0-9_-]/gi, '_').toLowerCase() || 'qrcode';
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${safeName}.png`;
    link.click();
  }, [qrDataUrl]);

  return { qrDataUrl, generatedUrl, generating, error, generate, reset, download };
}
