import path from 'node:path';
import Database from 'better-sqlite3';

/**
 * Single SQLite data-access module for Careerz.
 * All SQL statements and schema definitions live here so the storage layer
 * can be swapped for PostgreSQL later without touching route handlers.
 */

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || 'careerz.db');
const db = new Database(dbPath);

// Enforce relational integrity and use WAL mode for safer concurrent reads/writes.
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Initialize schema on first run.
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY,
    experience TEXT NOT NULL DEFAULT '',
    education TEXT NOT NULL DEFAULT '',
    skills TEXT NOT NULL DEFAULT '[]',
    interests TEXT NOT NULL DEFAULT '[]',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS skill_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    skill TEXT NOT NULL,
    current_level INTEGER NOT NULL,
    target_level INTEGER NOT NULL,
    progress REAL NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saved_careers (
    user_id INTEGER NOT NULL,
    career_id TEXT NOT NULL,
    PRIMARY KEY(user_id, career_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// --- Users ---
const insertUserStmt = db.prepare(`
  INSERT INTO users (name, email, password_hash)
  VALUES (?, ?, ?)
`);

const insertEmptyProfileStmt = db.prepare(`
  INSERT INTO profiles (user_id, experience, education, skills, interests)
  VALUES (?, '', '', '[]', '[]')
`);

const findUserByEmailStmt = db.prepare(`
  SELECT id, name, email, password_hash, created_at
  FROM users
  WHERE email = ?
`);

const findUserByIdStmt = db.prepare(`
  SELECT id, name, email, created_at
  FROM users
  WHERE id = ?
`);

const updateUserNameStmt = db.prepare(`
  UPDATE users
  SET name = ?
  WHERE id = ?
`);

// --- Profiles ---
const getProfileStmt = db.prepare(`
  SELECT u.name, p.experience, p.education, p.skills, p.interests
  FROM users u
  LEFT JOIN profiles p ON p.user_id = u.id
  WHERE u.id = ?
`);

const upsertProfileStmt = db.prepare(`
  INSERT INTO profiles (user_id, experience, education, skills, interests)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET
    experience = excluded.experience,
    education = excluded.education,
    skills = excluded.skills,
    interests = excluded.interests
`);

// --- Skill Progress ---
const listSkillsStmt = db.prepare(`
  SELECT id, skill, current_level, target_level, progress
  FROM skill_progress
  WHERE user_id = ?
  ORDER BY id ASC
`);

const getSkillByIdAndUserStmt = db.prepare(`
  SELECT id, skill, current_level, target_level, progress
  FROM skill_progress
  WHERE id = ? AND user_id = ?
`);

const insertSkillStmt = db.prepare(`
  INSERT INTO skill_progress (user_id, skill, current_level, target_level, progress)
  VALUES (?, ?, ?, ?, ?)
`);

const updateSkillStmt = db.prepare(`
  UPDATE skill_progress
  SET skill = ?, current_level = ?, target_level = ?, progress = ?
  WHERE id = ? AND user_id = ?
`);

const deleteSkillStmt = db.prepare(`
  DELETE FROM skill_progress
  WHERE id = ? AND user_id = ?
`);

// --- Saved Careers ---
const listSavedCareersStmt = db.prepare(`
  SELECT career_id
  FROM saved_careers
  WHERE user_id = ?
  ORDER BY career_id ASC
`);

const insertSavedCareerStmt = db.prepare(`
  INSERT OR IGNORE INTO saved_careers (user_id, career_id)
  VALUES (?, ?)
`);

const deleteSavedCareerStmt = db.prepare(`
  DELETE FROM saved_careers
  WHERE user_id = ? AND career_id = ?
`);

const createUserWithProfileTx = db.transaction(({ name, email, passwordHash }) => {
  const info = insertUserStmt.run(name, email, passwordHash);
  const userId = Number(info.lastInsertRowid);
  insertEmptyProfileStmt.run(userId);
  return findUserByIdStmt.get(userId);
});

const updateProfileTx = db.transaction((userId, { name, experience, education, skills, interests }) => {
  if (name) {
    updateUserNameStmt.run(name, userId);
  }
  upsertProfileStmt.run(
    userId,
    experience,
    education,
    JSON.stringify(skills),
    JSON.stringify(interests)
  );
  return getProfileByUserId(userId);
});

function parseJsonArray(raw) {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function mapSkillRow(row) {
  return {
    id: row.id,
    skill: row.skill,
    currentLevel: row.current_level,
    targetLevel: row.target_level,
    progress: row.progress,
  };
}

/**
 * Creates a user and an empty profile atomically.
 * Never returns password_hash.
 */
export function createUserWithProfile({ name, email, passwordHash }) {
  return createUserWithProfileTx({ name, email, passwordHash });
}

/**
 * Finds a user by email (case-insensitive via COLLATE NOCASE), including password_hash for login verification.
 */
export function findUserByEmail(email) {
  return findUserByEmailStmt.get(email);
}

/**
 * Finds a public user record by ID. Never returns password_hash.
 */
export function findUserById(id) {
  return findUserByIdStmt.get(id);
}

/**
 * Gets the authenticated user's profile.
 */
export function getProfileByUserId(userId) {
  const row = getProfileStmt.get(userId);
  if (!row) return null;
  return {
    name: row.name ?? '',
    experience: row.experience ?? '',
    education: row.education ?? '',
    skills: parseJsonArray(row.skills),
    interests: parseJsonArray(row.interests),
  };
}

/**
 * Updates the authenticated user's profile.
 */
export function updateProfileByUserId(userId, profileData) {
  return updateProfileTx(userId, profileData);
}

/**
 * Lists all tracked skills for a user.
 */
export function listSkillsByUserId(userId) {
  return listSkillsStmt.all(userId).map(mapSkillRow);
}

/**
 * Creates a tracked skill row for a user.
 */
export function createSkillForUser(userId, { skill, currentLevel, targetLevel }) {
  const progress = Math.min(100, (currentLevel / targetLevel) * 100);
  const info = insertSkillStmt.run(userId, skill, currentLevel, targetLevel, progress);
  const created = getSkillByIdAndUserStmt.get(Number(info.lastInsertRowid), userId);
  return mapSkillRow(created);
}

/**
 * Updates a tracked skill row owned by userId. Returns null if not found.
 */
export function updateSkillForUser(userId, skillId, updates) {
  const existing = getSkillByIdAndUserStmt.get(skillId, userId);
  if (!existing) return null;

  const skill = updates.skill ?? existing.skill;
  const currentLevel = updates.currentLevel ?? existing.current_level;
  const targetLevel = updates.targetLevel ?? existing.target_level;
  const progress = Math.min(100, (currentLevel / targetLevel) * 100);

  updateSkillStmt.run(skill, currentLevel, targetLevel, progress, skillId, userId);
  const updated = getSkillByIdAndUserStmt.get(skillId, userId);
  return mapSkillRow(updated);
}

/**
 * Deletes a tracked skill row owned by userId. Returns true if a row was deleted.
 */
export function deleteSkillForUser(userId, skillId) {
  const info = deleteSkillStmt.run(skillId, userId);
  return info.changes > 0;
}

/**
 * Lists all saved career IDs for a user.
 */
export function listSavedCareersByUserId(userId) {
  return listSavedCareersStmt.all(userId).map((row) => row.career_id);
}

/**
 * Saves a career ID for a user and returns the updated list.
 */
export function saveCareerForUser(userId, careerId) {
  insertSavedCareerStmt.run(userId, careerId);
  return listSavedCareersByUserId(userId);
}

/**
 * Removes a saved career ID for a user and returns the updated list.
 */
export function removeSavedCareerForUser(userId, careerId) {
  deleteSavedCareerStmt.run(userId, careerId);
  return listSavedCareersByUserId(userId);
}

export default db;
