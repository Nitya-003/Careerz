import { Router } from 'express';
import { getProfileByUserId, updateProfileByUserId } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const result = [];
  for (const item of value) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        result.push(trimmed);
      }
    }
  }
  return result;
}

/**
 * GET /api/profile
 * Returns the authenticated user's profile.
 */
router.get('/', (req, res) => {
  const profile = getProfileByUserId(req.user.id);
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  return res.json({ profile });
});

/**
 * PUT /api/profile
 * Updates the authenticated user's profile (always scoped to req.user.id).
 */
router.put('/', (req, res) => {
  const body = req.body ?? {};
  const existing = getProfileByUserId(req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  const name =
    typeof body.name === 'string' && body.name.trim().length > 0
      ? body.name.trim()
      : existing.name;
  const experience =
    typeof body.experience === 'string' ? body.experience.trim() : existing.experience;
  const education =
    typeof body.education === 'string' ? body.education.trim() : existing.education;
  const skills =
    body.skills !== undefined ? normalizeStringArray(body.skills) : existing.skills;
  const interests =
    body.interests !== undefined ? normalizeStringArray(body.interests) : existing.interests;

  const profile = updateProfileByUserId(req.user.id, {
    name,
    experience,
    education,
    skills,
    interests,
  });

  return res.json({ profile });
});

export default router;
