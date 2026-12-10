import { Router } from 'express';
import {
  createSkillForUser,
  deleteSkillForUser,
  listSkillsByUserId,
  updateSkillForUser,
} from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

function parseLevel(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 10) {
    return null;
  }
  return num;
}

/**
 * GET /api/skills
 * Lists all tracked skills for the authenticated user.
 */
router.get('/', (req, res) => {
  const skills = listSkillsByUserId(req.user.id);
  return res.json({ skills });
});

/**
 * POST /api/skills
 * Adds a tracked skill for the authenticated user.
 */
router.post('/', (req, res) => {
  const { skill, currentLevel, targetLevel } = req.body ?? {};
  const trimmedSkill = typeof skill === 'string' ? skill.trim() : '';
  const parsedCurrent = parseLevel(currentLevel);
  const parsedTarget = parseLevel(targetLevel);

  if (!trimmedSkill) {
    return res.status(400).json({ error: 'Skill name is required' });
  }
  if (parsedCurrent === null || parsedTarget === null) {
    return res.status(400).json({ error: 'Levels must be integers between 1 and 10' });
  }

  const created = createSkillForUser(req.user.id, {
    skill: trimmedSkill,
    currentLevel: parsedCurrent,
    targetLevel: parsedTarget,
  });

  return res.status(201).json({ skill: created });
});

/**
 * PUT /api/skills/:id
 * Updates a tracked skill owned by the authenticated user.
 */
router.put('/:id', (req, res) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: 'Invalid skill id' });
  }

  const { skill, currentLevel, targetLevel } = req.body ?? {};
  const updates = {};

  if (skill !== undefined) {
    const trimmed = typeof skill === 'string' ? skill.trim() : '';
    if (!trimmed) {
      return res.status(400).json({ error: 'Skill name cannot be empty' });
    }
    updates.skill = trimmed;
  }

  if (currentLevel !== undefined) {
    const parsed = parseLevel(currentLevel);
    if (parsed === null) {
      return res.status(400).json({ error: 'Current level must be an integer between 1 and 10' });
    }
    updates.currentLevel = parsed;
  }

  if (targetLevel !== undefined) {
    const parsed = parseLevel(targetLevel);
    if (parsed === null) {
      return res.status(400).json({ error: 'Target level must be an integer between 1 and 10' });
    }
    updates.targetLevel = parsed;
  }

  const updated = updateSkillForUser(req.user.id, skillId, updates);
  if (!updated) {
    return res.status(404).json({ error: 'Skill not found' });
  }

  return res.json({ skill: updated });
});

/**
 * DELETE /api/skills/:id
 * Deletes a tracked skill owned by the authenticated user.
 */
router.delete('/:id', (req, res) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: 'Invalid skill id' });
  }

  const deleted = deleteSkillForUser(req.user.id, skillId);
  if (!deleted) {
    return res.status(404).json({ error: 'Skill not found' });
  }

  return res.json({ message: 'Skill removed' });
});

export default router;
