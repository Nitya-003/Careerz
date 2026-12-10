import React from 'react';
import { TrendingUp, Target, Users, Award, ArrowRight } from 'lucide-react';
import { UserProfile, Career, SkillProgress } from '../types';
import Carousel from './Carousel';

interface DashboardProps {
  userProfile: UserProfile;
  careers: Career[];
  skillProgress: SkillProgress[];
  loading?: boolean;
  onNavigate?: (tab: string) => void;
  onShowCareerModal: (career: Career) => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const Dashboard: React.FC<DashboardProps> = ({
  userProfile,
  careers,
  skillProgress,
  loading = false,
  onNavigate,
  onShowCareerModal,
}) => {
  const firstName = (userProfile.name || '').trim().split(/\s+/)[0];
  const topCareerMatches = [...careers]
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 5);
  const averageSkillProgress =
    skillProgress.length > 0
      ? skillProgress.reduce((acc, skill) => acc + skill.progress, 0) / skillProgress.length
      : 0;

  const stats = [
    {
      title: 'Roles Cataloged',
      value: careers.length,
      icon: Target,
      bgColor: 'bg-brand-50',
      textColor: 'text-brand-600'
    },
    {
      title: 'Average Progress',
      value: `${Math.round(averageSkillProgress)}%`,
      icon: TrendingUp,
      bgColor: 'bg-brand-50',
      textColor: 'text-brand-600'
    },
    {
      title: 'Skills Tracked',
      value: skillProgress.length,
      icon: Award,
      bgColor: 'bg-brand-50',
      textColor: 'text-brand-700'
    },
    {
      title: 'Saved Interests',
      value: userProfile.interests.length,
      icon: Users,
      bgColor: 'bg-brand-50',
      textColor: 'text-brand-600'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-brand-700 rounded-2xl p-8 text-white border border-brand-600">
        <h1 className="text-3xl font-serif font-bold mb-2">
          {getTimeGreeting()}{firstName ? `, ${firstName}` : ''}
        </h1>
        <p className="text-brand-50 text-lg mb-6 max-w-2xl">
          Here is a calm overview of where your skills stand today and which roles align best with your profile.
        </p>
        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onNavigate?.('profile')}
            className="bg-white text-brand-700 px-6 py-3 rounded-xl font-semibold hover:bg-brand-50 transition-colors duration-200"
          >
            Update Profile
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('careers')}
            className="border border-white/80 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white hover:text-brand-700 transition-colors duration-200"
          >
            Explore Roles
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="card card-hover p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center border border-brand-100`}>
                  <Icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
                <span className="text-2xl font-bold text-ink">{stat.value}</span>
              </div>
              <p className="text-slate-600 font-medium">{stat.title}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Career Matches */}
        <div className="card p-6 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-ink">Top Career Matches</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Roles ranked by how closely they fit your profile rules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('careers')}
              className="text-brand-600 hover:text-brand-700 font-medium flex items-center space-x-1 shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <Carousel label="Top career matches" loading={loading}>
            {topCareerMatches.map((career) => (
              <button
                type="button"
                key={career.id}
                onClick={() => onShowCareerModal(career)}
                className="w-full h-full text-left p-5 border border-slate-200 rounded-2xl bg-white card-hover hover:bg-brand-50/30 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="chip">{career.industry}</span>
                    <span className="text-sm font-bold text-brand-700">
                      {career.matchPercentage}%
                    </span>
                  </div>
                  <h3 className="font-serif font-semibold text-ink text-lg mb-1">{career.title}</h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">{career.description}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-600 mb-2 font-medium">{career.averageSalary}</p>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-brand-600 h-2 rounded-full"
                      style={{ width: `${career.matchPercentage}%` }}
                    ></div>
                  </div>
                </div>
              </button>
            ))}
          </Carousel>
        </div>

        {/* Skill Progress Overview */}
        <div className="card p-6 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-serif font-bold text-ink">Skill Progress</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                A quick snapshot of the skills you are practicing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('skills')}
              className="text-brand-600 hover:text-brand-700 font-medium flex items-center space-x-1 shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {skillProgress.slice(0, 5).map((skill) => (
              <div key={skill.id ?? skill.skill} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-ink">{skill.skill}</span>
                  <span className="text-sm text-slate-600">
                    Level {skill.currentLevel} of {skill.targetLevel}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-brand-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${skill.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
            {skillProgress.length === 0 && (
              <div className="py-8 text-center border border-dashed border-slate-200 rounded-2xl px-4">
                <p className="text-sm font-medium text-ink mb-1">No skills tracked yet</p>
                <p className="text-sm text-slate-600 mb-3">
                  Add your first skill in Skill Tracker to see your progress here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate?.('skills')}
                  className="btn-secondary text-sm py-2 px-4"
                >
                  Open Skill Tracker
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <div className="mb-6">
          <h2 className="text-xl font-serif font-bold text-ink">Next Steps</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Jump straight to the part of your plan you want to work on.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate?.('skills')}
            className="p-5 border border-slate-200 rounded-2xl card-hover hover:bg-brand-50/40 text-left"
          >
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <Target className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Set Skill Targets</h3>
            <p className="text-slate-600 text-sm">Choose where you are now and where you want to reach</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('profile')}
            className="p-5 border border-slate-200 rounded-2xl card-hover hover:bg-brand-50/40 text-left"
          >
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Update Your Background</h3>
            <p className="text-slate-600 text-sm">Keep your experience, skills, and interests current</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('careers')}
            className="p-5 border border-slate-200 rounded-2xl card-hover hover:bg-brand-50/40 text-left"
          >
            <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center mb-3">
              <Award className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="font-serif font-semibold text-ink mb-1">Compare Roles</h3>
            <p className="text-slate-600 text-sm">See required skills, pay ranges, and outlook</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
