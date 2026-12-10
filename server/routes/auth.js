import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { createUserWithProfile, findUserByEmail } from '../db.js';
import { AUTH_COOKIE_NAME, getJwtSecret, requireAuth } from '../middleware/auth.js';

const router = Router();

const BCRYPT_ROUNDS = 12;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' },
});

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SEVEN_DAYS_MS,
    path: '/',
  };
}

function setSessionCookie(res, user) {
  const token = jwt.sign(
    { sub: user.id, email: user.email },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

/**
 * POST /api/auth/register
 * Validates { name, email, password }, checks duplicates (409), hashes password (bcrypt cost 12),
 * creates user + empty profile, sets httpOnly JWT cookie (7d), and returns public user object.
 */
router.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!trimmedName) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    if (findUserByEmail(normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = createUserWithProfile({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
    });

    setSessionCookie(res, user);
    return res.status(201).json({ user });
  } catch (err) {
    if (err && typeof err === 'object' && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    return next(err);
  }
});

/**
 * POST /api/auth/login
 * Verifies credentials and sets httpOnly JWT cookie.
 * Always returns generic "Invalid email or password" on any failure.
 */
router.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof password !== 'string' || password.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const record = findUserByEmail(normalizedEmail);
    if (!record) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const matches = await bcrypt.compare(password, record.password_hash);
    if (!matches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = {
      id: record.id,
      name: record.name,
      email: record.email,
      created_at: record.created_at,
    };

    setSessionCookie(res, user);
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/logout
 * Clears the httpOnly JWT session cookie.
 */
router.post('/logout', (_req, res) => {
  const { maxAge: _unused, ...clearOptions } = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
  return res.status(200).json({ message: 'Logged out' });
});

/**
 * GET /api/auth/me
 * Returns the authenticated user or 401.
 */
router.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({ user: req.user });
});

export default router;
