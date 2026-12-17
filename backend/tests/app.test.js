import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_automated_verification_only_123456';
process.env.ALLOWED_ORIGINS = 'http://localhost:5173';

const { default: app } = await import('../src/app.js');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('QRify Backend API', () => {
  it('GET /health and /api/health return 200 with security headers', async () => {
    for (const path of ['/health', '/api/health']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, 'ok');
      assert.ok(body.timestamp);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    }
  });

  it('GET /api/unknown returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('POST /api/qr/generate generates PNG data URL for guest', async () => {
    const res = await fetch(`${baseUrl}/api/qr/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://qrify.in', label: 'Homepage' }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.match(body.data.imageData, /^data:image\/png;base64,/);
    assert.equal(body.data.saved, null);
  });

  it('POST /api/qr/generate rejects invalid and oversized URLs with 422', async () => {
    const invalidUrls = [
      '',
      'not-a-url',
      'javascript:alert(1)',
      'ftp://example.com/file',
      `https://example.com/${'a'.repeat(2050)}`,
    ];

    for (const url of invalidUrls) {
      const res = await fetch(`${baseUrl}/api/qr/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      assert.equal(res.status, 422, `Expected 422 for URL: ${url.slice(0, 40)}`);
      const body = await res.json();
      assert.equal(body.success, false);
      assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
    }
  });

  it('Protected routes reject unauthenticated and invalid-token requests with 401', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/qr/history' },
      { method: 'DELETE', path: '/api/qr/sample-id' },
    ];

    for (const ep of endpoints) {
      const unauthRes = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(unauthRes.status, 401);

      const badJwtRes = await fetch(`${baseUrl}${ep.path}`, {
        method: ep.method,
        headers: { Authorization: 'Bearer invalid.jwt.token' },
      });
      assert.equal(badJwtRes.status, 401);
    }
  });

  it('POST /api/auth/register returns 422 with field errors on weak inputs', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad-email', password: 'weak' }),
    });
    assert.equal(res.status, 422);
    const body = await res.json();
    assert.equal(body.success, false);
    const paths = body.errors.map((e) => e.path);
    assert.ok(paths.includes('name'));
    assert.ok(paths.includes('email'));
    assert.ok(paths.includes('password'));
  });

  it('POST /api/auth/login returns 422 on invalid payload', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    });
    assert.equal(res.status, 422);
  });

  it('POST /api/auth/logout succeeds and clears token cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    const setCookie = res.headers.get('set-cookie') || '';
    assert.match(setCookie, /token=;/);
  });

  it('CORS allows configured origin and blocks disallowed origins', async () => {
    const okRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(okRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');

    const badRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(badRes.status, 403);
    assert.equal(badRes.headers.get('access-control-allow-origin'), null);
  });

  it('JWT verification rejects expired tokens', async () => {
    const expiredToken = jwt.sign(
      { id: 'u1', email: 'u@example.com', name: 'User' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(res.status, 401);
  });
});
