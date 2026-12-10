import React from 'react';
import { DollarSign, TrendingUp, Users, Star, CheckCircle, AlertCircle, BookOpen, ExternalLink } from 'lucide-react';
import { Career, UserProfile } from '../../types';
import SlideUpCard from '../SlideUpCard';

interface CareerModalProps {
  isOpen: boolean;
  career: Career | null;
  userProfile: UserProfile;
  onClose: () => void;
}

const CareerModal: React.FC<CareerModalProps> = ({ isOpen, career, userProfile, onClose }) => {
  if (!career) return null;

  const matchedSkills = career.requiredSkills.filter(skill =>
    userProfile.skills.includes(skill)
  );
  const missingSkills = career.requiredSkills.filter(skill =>
    !userProfile.skills.includes(skill)
  );

  const careerDetails = {
    responsibilities: [
      'Design and develop user-facing features',
      'Collaborate with design and backend teams',
      'Optimize applications for maximum speed and scalability',
      'Ensure cross-browser compatibility',
      'Participate in code reviews and team meetings'
    ],
    requirements: [
      'Bachelor\'s degree in Computer Science or related field',
      '2+ years of experience in web development',
      'Strong problem-solving skills',
      'Excellent communication abilities',
      'Ability to work in a fast-paced environment'
    ],
    benefits: [
      'Competitive salary and equity package',
      'Health, dental, and vision insurance',
      'Flexible work arrangements',
      'Professional development budget',
      'Unlimited PTO policy'
    ],
    companies: [
      { name: 'Google', badge: 'G', openings: 45 },
      { name: 'Microsoft', badge: 'M', openings: 32 },
      { name: 'Meta', badge: 'Me', openings: 28 },
      { name: 'Amazon', badge: 'A', openings: 67 },
      { name: 'Apple', badge: 'Ap', openings: 23 }
    ]
  };

  const titleId = `career-modal-title-${career.id}`;

  const header = (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <h2 id={titleId} className="text-2xl font-serif font-bold text-ink">
          {career.title}
        </h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${
            career.matchPercentage >= 85
              ? 'bg-brand-600 text-white border-brand-600'
              : career.matchPercentage >= 70
              ? 'bg-brand-50 text-brand-700 border-brand-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {career.matchPercentage}% Match
        </span>
      </div>
      <p className="text-slate-600 text-sm sm:text-base mb-4">{career.description}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center space-x-2.5 bg-brand-50/70 border border-brand-100 rounded-xl px-3 py-2">
          <DollarSign className="w-4 h-4 text-brand-600 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-600">Salary Range</p>
            <p className="text-sm font-semibold text-ink truncate">{career.averageSalary}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2.5 bg-brand-50/70 border border-brand-100 rounded-xl px-3 py-2">
          <TrendingUp className="w-4 h-4 text-brand-600 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-600">Growth Rate</p>
            <p className="text-sm font-semibold text-ink">{career.growthRate}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2.5 bg-brand-50/70 border border-brand-100 rounded-xl px-3 py-2">
          <Users className="w-4 h-4 text-brand-600 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-600">Industry</p>
            <p className="text-sm font-semibold text-ink">{career.industry}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <SlideUpCard isOpen={isOpen} onClose={onClose} titleId={titleId} header={header}>
      <div className="space-y-6">
        {/* Skills Analysis */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80">
          <h3 className="text-lg font-serif font-bold text-ink mb-4">Skills Analysis</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-brand-700 mb-3 flex items-center text-sm">
                <CheckCircle className="w-4 h-4 mr-2" />
                Skills You Have ({matchedSkills.length})
              </h4>
              <div className="space-y-2">
                {matchedSkills.map((skill) => (
                  <div key={skill} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-brand-600 rounded-full"></div>
                    <span className="text-sm text-slate-700">{skill}</span>
                  </div>
                ))}
                {matchedSkills.length === 0 && (
                  <p className="text-sm text-slate-500">Add skills in your profile to see matches.</p>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-ink mb-3 flex items-center text-sm">
                <AlertCircle className="w-4 h-4 mr-2 text-slate-600" />
                Skills to Develop ({missingSkills.length})
              </h4>
              <div className="space-y-2">
                {missingSkills.map((skill) => (
                  <div key={skill} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                      <span className="text-sm text-slate-700">{skill}</span>
                    </div>
                    <button type="button" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                      Learn
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Job Responsibilities */}
        <div>
          <h3 className="text-lg font-serif font-bold text-ink mb-3">Key Responsibilities</h3>
          <ul className="space-y-2">
            {careerDetails.responsibilities.map((responsibility, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-brand-600 rounded-full mt-2 shrink-0"></div>
                <span className="text-sm text-slate-700">{responsibility}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Requirements */}
        <div>
          <h3 className="text-lg font-serif font-bold text-ink mb-3">Requirements</h3>
          <ul className="space-y-2">
            {careerDetails.requirements.map((requirement, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-brand-500 rounded-full mt-2 shrink-0"></div>
                <span className="text-sm text-slate-700">{requirement}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Benefits */}
        <div>
          <h3 className="text-lg font-serif font-bold text-ink mb-3">Benefits & Perks</h3>
          <ul className="space-y-2">
            {careerDetails.benefits.map((benefit, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-brand-200 rounded-full mt-2 shrink-0"></div>
                <span className="text-sm text-slate-700">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Companies & Career Outlook */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <h4 className="font-serif font-bold text-ink mb-3">Top Hiring Companies</h4>
            <div className="space-y-2.5">
              {careerDetails.companies.map((company, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold flex items-center justify-center">
                      {company.badge}
                    </span>
                    <span className="font-medium text-ink">{company.name}</span>
                  </div>
                  <span className="text-slate-600">{company.openings} jobs</span>
                </div>
              ))}
            </div>
            <button type="button" className="w-full mt-4 text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center justify-center space-x-1">
              <span>View All Jobs</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-brand-50 border border-brand-100 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <h4 className="font-serif font-bold text-ink mb-3">Career Outlook</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Job Satisfaction</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-brand-600" fill="currentColor" />
                    <span className="font-medium text-ink">4.2/5</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Work-Life Balance</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-brand-600" fill="currentColor" />
                    <span className="font-medium text-ink">3.8/5</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Remote Friendly</span>
                  <span className="font-medium text-brand-700">85%</span>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <button type="button" className="btn-primary w-full py-2.5 text-sm">
                Save Career
              </button>
              <button type="button" className="btn-secondary w-full py-2.5 text-sm">
                <BookOpen className="w-4 h-4" />
                <span>Find Learning Path</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </SlideUpCard>
  );
};

export default CareerModal;
