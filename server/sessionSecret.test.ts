import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSessionSecret } from './sessionSecret.ts';

test('uses an explicitly configured session secret', () => {
  assert.equal(
    resolveSessionSecret({
      NODE_ENV: 'production',
      SESSION_SECRET: 'explicit-session-secret',
    }),
    'explicit-session-secret'
  );
});

test('derives a stable secret from the Render database URL and service ID', () => {
  const env = {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgres://user:long-random-password@db.example/hourdrop',
    RENDER_SERVICE_ID: 'srv-hourdrop',
  };

  const secret = resolveSessionSecret(env);
  assert.equal(secret.length, 64);
  assert.equal(resolveSessionSecret(env), secret);
  assert.notEqual(
    resolveSessionSecret({ ...env, RENDER_SERVICE_ID: 'srv-another-service' }),
    secret
  );
  assert.notEqual(
    resolveSessionSecret({ ...env, DATABASE_URL: `${env.DATABASE_URL}?sslmode=require` }),
    secret
  );
});

test('requires a secret or Render database identity in production', () => {
  assert.throws(
    () => resolveSessionSecret({ NODE_ENV: 'production' }),
    /SESSION_SECRET.*DATABASE_URL and RENDER_SERVICE_ID/
  );
  assert.throws(
    () =>
      resolveSessionSecret({
        NODE_ENV: 'production',
        SESSION_SECRET: 'too-short',
        DATABASE_URL: 'postgres://user:password@db.example/hourdrop',
        RENDER_SERVICE_ID: 'srv-hourdrop',
      }),
    /SESSION_SECRET must be at least 16 characters/
  );
});

test('generates a per-process secret outside production', () => {
  const first = resolveSessionSecret({ NODE_ENV: 'development' });
  const second = resolveSessionSecret({ NODE_ENV: 'development' });
  assert.equal(first.length, 64);
  assert.notEqual(first, second);
});
