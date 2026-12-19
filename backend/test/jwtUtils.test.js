import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { generateToken, requireJwtSecret } from '../config/jwtUtils.js';

test('requires a strong, non-placeholder JWT_SECRET_KEY', () => {
  const previousSecret = process.env.JWT_SECRET_KEY;

  try {
    for (const secret of [
      undefined,
      'short',
      'your-secret-key-that-is-at-least-thirty-two-bytes',
    ]) {
      if (secret === undefined) {
        delete process.env.JWT_SECRET_KEY;
      } else {
        process.env.JWT_SECRET_KEY = secret;
      }

      assert.throws(requireJwtSecret, /JWT_SECRET_KEY debe ser un secreto/);
    }
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET_KEY;
    } else {
      process.env.JWT_SECRET_KEY = previousSecret;
    }
  }
});

test('signs JWTs without logging the token', () => {
  const previousSecret = process.env.JWT_SECRET_KEY;
  const originalLog = console.log;
  const loggedValues = [];
  process.env.JWT_SECRET_KEY = 'test-secret-that-is-at-least-thirty-two-bytes';
  console.log = (...values) => loggedValues.push(...values);

  try {
    const token = generateToken({ id: 1, email: 'user@example.com' });
    assert.equal(
      jwt.verify(token, process.env.JWT_SECRET_KEY).id,
      1,
    );
    assert.deepEqual(loggedValues, []);
  } finally {
    console.log = originalLog;
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET_KEY;
    } else {
      process.env.JWT_SECRET_KEY = previousSecret;
    }
  }
});
