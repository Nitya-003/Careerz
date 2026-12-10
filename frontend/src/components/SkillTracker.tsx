import React, { useState } from 'react';
import { Plus, Target, TrendingUp, BookOpen, Award, CheckCircle, AlertCircle } from 'lucide-react';
import { SkillProgress } from '../types';
import { apiFetch, ApiError } from '../api';
import Carousel from './Carousel';

interface SkillTrackerProps {
  skillProgress: SkillProgress[];
  setSkillProgress: (skills: SkillProgress[]) => void;
  onShowResourceModal: (skill: string) => void;
}

const SkillTracker: React.FC<SkillTrackerProps> = ({ skillProgress, setSkillProgress, onShowResourceModal }) => {
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCurrent, setNewSkillCurrent] = useState(1);
  const [newSkillTarget, setNewSkillTarget] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clampLevel = (val: number, fallback: number) => {
    if (!Number.isFinite(val)) return fallback;
    return Math.min(10, Math.max(1, Math.round(val)));
  };

  const addSkill = async () => {
    if (submitting) return;
    const trimmed = newSkillName.trim();
    if (!trimmed) {
      setError('Please enter a skill name.');
      return;
    }

    const currentLevel = clampLevel(newSkillCurrent, 1);
    const targetLevel = clampLevel(newSkillTarget, 5);

    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ skill: SkillProgress }>('/api/skills', {
        method: 'POST',
        body: JSON.stringify({ skill: trimmed, currentLevel, targetLevel }),
      });
      setSkillProgress([...skillProgress, res.skill]);
      setNewSkillName('');
      setNewSkillCurrent(1);
      setNewSkillTarget(5);
      setShowAddSkill(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to add skill.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateSkillProgress = async (skillItem: SkillProgress, currentLevel: number) => {
    setError(null);
    try {
      const res = await apiFetch<{ skill: SkillProgress }>(`/api/skills/${skillItem.id}`, {
        method: 'PUT',
        body: JSON.stringify({ currentLevel }),
      });
      setSkillProgress(
        skillProgress.map((item) => (item.id === skillItem.id ? res.skill : item))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update skill.');
    }
  };

  const removeSkill = async (skillItem: SkillProgress) => {
    setError(null);
    try {
      await apiFetch<{ message: string }>(`/api/skills/${skillItem.id}`, {
        method: 'DELETE',
      });
      setSkillProgress(skillProgress.filter((item) => item.id !== skillItem.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to remove skill.');
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-brand-700';
    if (progress >= 60) return 'bg-brand-600';
    if (progress >= 40) return 'bg-brand-500';
    return 'bg-slate-400';
  };

  const getProgressTextColor = (progress: number) => {
    if (progress >= 80) return 'text-brand-700';
    if (progress >= 60) return 'text-brand-600';
    if (progress >= 40) return 'text-brand-500';
    return 'text-slate-600';
  };

  const overallProgress =
    skillProgress.length > 0
      ? skillProgress.reduce((acc, skill) => acc + skill.progress, 0) / skillProgress.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-brand-700 rounded-2xl p-8 text-white border border-brand-600">
        <h1 className="text-3xl font-serif font-bold mb-2">Skill Tracker</h1>
        <p className="text-brand-50 text-lg mb-6 max-w-2xl">
          Keep track of the skills you are practicing and set steady goals for where you want to go next.
        </p>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Award className="w-6 h-6 text-brand-100" />
            <div>
              <p className="text-sm text-brand-50">Overall Progress</p>
              <p className="text-2xl font-bold text-white">{Math.round(overallProgress)}%</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Target className="w-6 h-6 text-brand-100" />
            <div>
              <p className="text-sm text-brand-50">Active Skills</p>
              <p className="text-2xl font-bold text-white">{skillProgress.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Skill Section */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-ink">Your Skills</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Click any level number to log your latest progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowAddSkill(!showAddSkill);
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {showAddSkill && (
          <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <h3 className="font-serif font-medium text-ink mb-3">Add New Skill</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="new-skill-name" className="block text-sm font-medium text-slate-700 mb-1">Skill Name</label>
                <input
                  id="new-skill-name"
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g., React, Python, Design"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
              <div>
                <label htmlFor="new-skill-current" className="block text-sm font-medium text-slate-700 mb-1">Current Level</label>
                <input
                  id="new-skill-current"
                  type="number"
                  min="1"
                  max="10"
                  value={newSkillCurrent}
                  onChange={(e) => setNewSkillCurrent(clampLevel(parseInt(e.target.value, 10), 1))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
              <div>
                <label htmlFor="new-skill-target" className="block text-sm font-medium text-slate-700 mb-1">Target Level</label>
                <input
                  id="new-skill-target"
                  type="number"
                  min="1"
                  max="10"
                  value={newSkillTarget}
                  onChange={(e) => setNewSkillTarget(clampLevel(parseInt(e.target.value, 10), 5))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
              <div className="flex items-end space-x-2">
                <button
                  type="button"
                  onClick={addSkill}
                  disabled={submitting}
                  className="btn-primary disabled:opacity-60"
                >
                  {submitting ? 'Adding...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddSkill(false)}
                  disabled={submitting}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Skills List */}
        <div className="space-y-4">
          {skillProgress.map((skill) => (
            <div
              key={skill.id}
              className="p-6 border border-slate-200 rounded-2xl card-hover bg-white"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-serif font-semibold text-ink">{skill.skill}</h3>
                    <p className="text-sm text-slate-600">
                      Level {skill.currentLevel} of {skill.targetLevel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-lg font-bold ${getProgressTextColor(skill.progress)}`}>
                    {Math.round(skill.progress)}%
                  </span>
                  {skill.progress >= 100 && (
                    <CheckCircle className="w-5 h-5 text-brand-600" />
                  )}
                </div>
              </div>

              <div className="mb-4">
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${getProgressColor(skill.progress)} transition-all duration-500`}
                    style={{ width: `${Math.min(skill.progress, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">Update Current Level</label>
                    <div className="flex items-center space-x-2">
                      {[...Array(skill.targetLevel)].map((_, i) => (
                        <button
                          type="button"
                          key={i}
                          onClick={() => updateSkillProgress(skill, i + 1)}
                          className={`w-8 h-8 rounded-full text-sm font-medium transition-colors duration-200 ${
                            i + 1 <= skill.currentLevel
                              ? 'bg-brand-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    type="button"
                    onClick={() => onShowResourceModal(skill.skill)}
                    className="text-brand-600 hover:text-brand-700 px-3 py-1 text-sm font-medium"
                  >
                    Find Resources
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-red-600 hover:text-red-700 px-3 py-1 text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {skillProgress.length === 0 && (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl px-6">
            <div className="w-16 h-16 bg-brand-50 border border-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-serif font-medium text-ink mb-2">No skills tracked yet</h3>
            <p className="text-slate-600 text-sm mb-4">Add your first skill to start tracking your progress over time.</p>
            <button
              type="button"
              onClick={() => setShowAddSkill(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Skill</span>
            </button>
          </div>
        )}
      </div>

      {/* Learning Resources */}
      <div className="card p-6 min-w-0">
        <div className="mb-4">
          <h2 className="text-xl font-serif font-bold text-ink">Ways to Keep Learning</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Practical formats you can pair with any skill above.
          </p>
        </div>
        <Carousel label="Recommended learning resources">
          <div className="p-5 border border-slate-200 rounded-2xl bg-white card-hover hover:bg-brand-50/40 h-full">
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Guided Courses</h3>
            <p className="text-slate-600 text-sm">Follow structured lessons from intro fundamentals to advanced topics.</p>
          </div>
          <div className="p-5 border border-slate-200 rounded-2xl bg-white card-hover hover:bg-brand-50/40 h-full">
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <Target className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Hands-on Projects</h3>
            <p className="text-slate-600 text-sm">Build small real-world projects to turn theory into muscle memory.</p>
          </div>
          <div className="p-5 border border-slate-200 rounded-2xl bg-white card-hover hover:bg-brand-50/40 h-full">
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <Award className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Certifications</h3>
            <p className="text-slate-600 text-sm">Earn recognized credentials when you are ready to validate your work.</p>
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default SkillTracker;
