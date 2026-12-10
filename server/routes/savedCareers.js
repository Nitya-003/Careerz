import { Router } from 'express';
import {
  listSavedCareersByUserId,
  removeSavedCareerForUser,
  saveCareerForUser,
} from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

/**
 * GET /api/saved-careers
 * Lists saved career IDs for the authenticated user.
 */
router.get('/', (req, res) => {
  const savedCareers = listSavedCareersByUserId(req.user.id);
  return res.json({ savedCareers });
});

/**
 * POST /api/saved-careers
 * Saves a career ID for the authenticated user.
 */
router.post('/', (req, res) => {
  const { careerId } = req.body ?? {};
  const trimmedId = typeof careerId === 'string' ? careerId.trim() : '';
  if (!trimmedId) {
    return res.status(400).json({ error: 'careerId is required' });
  }

  const savedCareers = saveCareerForUser(req.user.id, trimmedId);
  return res.status(201).json({ savedCareers });
});

/**
 * DELETE /api/saved-careers/:careerId
 * Removes a saved career ID for the authenticated user.
 */
router.delete('/:careerId', (req, res) => {
  const trimmedId = typeof req.params.careerId === 'string' ? req.params.careerId.trim() : '';
  if (!trimmedId) {
    return res.status(400).json({ error: 'careerId is required' });
  }

  const savedCareers = removeSavedCareerForUser(req.user.id, trimmedId);
  return res.json({ savedCareers });
});

export default router;
