import jwt from 'jsonwebtoken';
import { findUserById } from '../db.js';

export const AUTH_COOKIE_NAME = 'careerz_token';

/**
 * Reads and validates the configured JWT signing secret.
 * @returns {string}
 */
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length === 0) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  return secret;
}

/**
 * Express middleware that verifies the httpOnly JWT cookie and attaches req.user.
 */
export function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId)) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = findUserById(userId);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: 'Authentication required' });
  }
}
