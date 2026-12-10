import React, { useEffect, useState } from 'react';
import { Plus, X, Save, User, BookOpen, Briefcase, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { UserProfile } from '../types';
import { apiFetch, ApiError } from '../api';

interface ProfileProps {
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
}

const Profile: React.FC<ProfileProps> = ({ userProfile, setUserProfile }) => {
  const [draft, setDraft] = useState<UserProfile>(userProfile);
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(userProfile);
    }
  }, [userProfile, isEditing]);

  const addSkill = () => {
    if (newSkill.trim() && !draft.skills.includes(newSkill.trim())) {
      setDraft({
        ...draft,
        skills: [...draft.skills, newSkill.trim()]
      });
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setDraft({
      ...draft,
      skills: draft.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const addInterest = () => {
    if (newInterest.trim() && !draft.interests.includes(newInterest.trim())) {
      setDraft({
        ...draft,
        interests: [...draft.interests, newInterest.trim()]
      });
      setNewInterest('');
    }
  };

  const removeInterest = (interestToRemove: string) => {
    setDraft({
      ...draft,
      interests: draft.interests.filter(interest => interest !== interestToRemove)
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    setSaveMessage(null);
    try {
      const res = await apiFetch<{ profile: UserProfile }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      setUserProfile(res.profile);
      setDraft(res.profile);
      setIsEditing(false);
      setSaveMessage('Profile saved!');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(userProfile);
    setNewSkill('');
    setNewInterest('');
    setError(null);
    setIsEditing(false);
  };

  const popularSkills = [
    'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git', 'AWS', 'Docker',
    'Machine Learning', 'Data Analysis', 'UI/UX Design', 'Project Management'
  ];

  const popularInterests = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Marketing', 'Design',
    'Artificial Intelligence', 'Cybersecurity', 'Entrepreneurship', 'Sustainability'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="card p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-brand-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-ink">Your Profile</h1>
              <p className="text-slate-600 text-sm mt-0.5">Share your background so role matches stay relevant to you.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isEditing && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="btn-secondary"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={() => (isEditing ? handleSave() : (setSaveMessage(null), setError(null), setIsEditing(true)))}
              disabled={saving}
              className="btn-primary disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : isEditing ? 'Save Profile' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="mb-6 p-3.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              disabled={!isEditing || saving}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-500"
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label htmlFor="profile-experience" className="block text-sm font-medium text-slate-700 mb-2">Experience Level</label>
            <select
              id="profile-experience"
              value={draft.experience}
              onChange={(e) => setDraft({ ...draft, experience: e.target.value })}
              disabled={!isEditing || saving}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-500"
            >
              <option value="">Select experience level</option>
              <option value="Entry Level">Entry Level (0-2 years)</option>
              <option value="Mid Level">Mid Level (2-5 years)</option>
              <option value="Senior Level">Senior Level (5-10 years)</option>
              <option value="Executive">Executive (10+ years)</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="profile-education" className="block text-sm font-medium text-slate-700 mb-2">Education</label>
          <input
            id="profile-education"
            type="text"
            value={draft.education}
            onChange={(e) => setDraft({ ...draft, education: e.target.value })}
            disabled={!isEditing || saving}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-500"
            placeholder="e.g., Bachelor's in Computer Science"
          />
        </div>
      </div>

      {/* Skills Section */}
      <div className="card p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-ink">Skills</h2>
            <p className="text-sm text-slate-600">Skills listed here are highlighted across every career card.</p>
          </div>
        </div>

        {isEditing && (
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a new skill"
                aria-label="Add a new skill"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              />
              <button
                type="button"
                onClick={addSkill}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-3">Popular skills:</p>
              <div className="flex flex-wrap gap-2">
                {popularSkills.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => {
                      if (!draft.skills.includes(skill)) {
                        setDraft({
                          ...draft,
                          skills: [...draft.skills, skill]
                        });
                      }
                    }}
                    className="px-3 py-1 text-sm border border-slate-300 rounded-full hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 transition-colors duration-200"
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {draft.skills.map((skill) => (
            <span
              key={skill}
              className="chip"
            >
              {skill}
              {isEditing && (
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="ml-1 hover:text-brand-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </span>
          ))}
          {draft.skills.length === 0 && (
            <p className="text-slate-500 text-sm">
              No skills added yet. Click Edit Profile to pick from common skills or add your own.
            </p>
          )}
        </div>
      </div>

      {/* Interests Section */}
      <div className="card p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold text-ink">Interests</h2>
            <p className="text-sm text-slate-600">Industries and topics you enjoy exploring.</p>
          </div>
        </div>

        {isEditing && (
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                placeholder="Add a new interest"
                aria-label="Add a new interest"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
              />
              <button
                type="button"
                onClick={addInterest}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-3">Popular interests:</p>
              <div className="flex flex-wrap gap-2">
                {popularInterests.map((interest) => (
                  <button
                    type="button"
                    key={interest}
                    onClick={() => {
                      if (!draft.interests.includes(interest)) {
                        setDraft({
                          ...draft,
                          interests: [...draft.interests, interest]
                        });
                      }
                    }}
                    className="px-3 py-1 text-sm border border-slate-300 rounded-full hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 transition-colors duration-200"
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {draft.interests.map((interest) => (
            <span
              key={interest}
              className="chip"
            >
              {interest}
              {isEditing && (
                <button
                  type="button"
                  onClick={() => removeInterest(interest)}
                  aria-label={`Remove ${interest}`}
                  className="ml-1 hover:text-brand-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </span>
          ))}
          {draft.interests.length === 0 && (
            <p className="text-slate-500 text-sm">
              No interests added yet. Click Edit Profile to add a few areas you care about.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
