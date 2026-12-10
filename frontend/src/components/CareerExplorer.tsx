import React, { useState } from 'react';
import { Search, Filter, TrendingUp, DollarSign, Users, ExternalLink, Heart, Star } from 'lucide-react';
import { Career, UserProfile } from '../types';
import Carousel from './Carousel';

interface CareerExplorerProps {
  careers: Career[];
  userProfile: UserProfile;
  savedCareers: string[];
  loading?: boolean;
  onToggleSaved: (careerId: string) => void | Promise<void>;
  onShowCareerModal: (career: Career) => void;
}

const CareerExplorer: React.FC<CareerExplorerProps> = ({
  careers,
  userProfile,
  savedCareers,
  loading = false,
  onToggleSaved,
  onShowCareerModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [sortBy, setSortBy] = useState('match');

  const industries = ['All', 'Technology', 'Healthcare', 'Finance', 'Design', 'Marketing', 'Business', 'Education'];

  const parseMaxSalary = (range: string) => {
    const parts = range.split('-');
    const target = parts[parts.length - 1] || range;
    return parseInt(target.replace(/[^0-9]/g, ''), 10) || 0;
  };

  const filteredCareers = careers
    .filter(career => 
      career.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      career.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(career => selectedIndustry === 'All' || career.industry === selectedIndustry)
    .sort((a, b) => {
      if (sortBy === 'match') return b.matchPercentage - a.matchPercentage;
      if (sortBy === 'salary') return parseMaxSalary(b.averageSalary) - parseMaxSalary(a.averageSalary);
      if (sortBy === 'growth') return parseFloat(b.growthRate) - parseFloat(a.growthRate);
      return 0;
    });

  const featuredCareers = [...careers]
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 5);

  const toggleSaved = (careerId: string) => {
    void onToggleSaved(careerId);
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 85) return 'text-brand-700';
    if (percentage >= 70) return 'text-brand-600';
    return 'text-slate-600';
  };

  const getMatchBg = (percentage: number) => {
    if (percentage >= 85) return 'bg-brand-700';
    if (percentage >= 70) return 'bg-brand-500';
    return 'bg-slate-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-brand-700 rounded-2xl p-8 text-white border border-brand-600">
        <h1 className="text-3xl font-serif font-bold mb-2">Career Explorer</h1>
        <p className="text-brand-50 text-lg max-w-2xl">
          Browse roles that align with your background, compare pay ranges and growth, and see how your current skills match up.
        </p>
      </div>

      {/* Filters and Search */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search careers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              {industries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="match">Sort by Match</option>
              <option value="salary">Sort by Salary</option>
              <option value="growth">Sort by Growth</option>
            </select>
          </div>
          <div className="flex items-center justify-end">
            <span className="text-sm text-slate-600">
              {filteredCareers.length} career{filteredCareers.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>
      </div>

      {/* Featured for you */}
      <div className="card p-6 min-w-0">
        <div className="mb-3">
          <h2 className="text-xl font-serif font-bold text-ink">Featured for you</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Top matches based on our skill and role matching rules.
          </p>
        </div>
        <Carousel label="Featured for you" loading={loading}>
          {featuredCareers.map((career) => (
            <div
              key={career.id}
              className="p-5 border border-slate-200 rounded-2xl bg-white card-hover h-full flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="chip">{career.industry}</span>
                  <span className={`text-sm font-bold ${getMatchColor(career.matchPercentage)}`}>
                    {career.matchPercentage}% Match
                  </span>
                </div>
                <h3 className="text-lg font-serif font-bold text-ink mb-1">{career.title}</h3>
                <p className="text-sm text-slate-600 mb-4">{career.description}</p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{career.averageSalary}</span>
                  <span className="font-medium text-brand-700">{career.growthRate} growth</span>
                </div>
                <button
                  type="button"
                  onClick={() => onShowCareerModal(career)}
                  className="btn-primary w-full py-2 text-sm"
                >
                  <span>View Details</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </Carousel>
      </div>

      {/* Career Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCareers.map((career) => (
          <div
            key={career.id}
            className="card card-hover p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-serif font-bold text-ink">{career.title}</h3>
                  <button
                    onClick={() => toggleSaved(career.id)}
                    className={`p-1 rounded-full transition-colors duration-200 ${
                      savedCareers.includes(career.id)
                        ? 'text-brand-600 hover:text-brand-700'
                        : 'text-slate-400 hover:text-brand-600'
                    }`}
                  >
                    <Heart className="w-5 h-5" fill={savedCareers.includes(career.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <p className="text-slate-600 mb-4">{career.description}</p>
                
                {/* Match Percentage */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">Career Match</span>
                    <span className={`text-sm font-bold ${getMatchColor(career.matchPercentage)}`}>
                      {career.matchPercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getMatchBg(career.matchPercentage)}`}
                      style={{ width: `${career.matchPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Career Stats */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-slate-50 rounded-xl">
                    <DollarSign className="w-5 h-5 text-brand-600 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 mb-1">Salary Range</p>
                    <p className="text-sm font-semibold text-ink">{career.averageSalary}</p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-brand-600 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 mb-1">Growth Rate</p>
                    <p className="text-sm font-semibold text-ink">{career.growthRate}</p>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-xl">
                    <Users className="w-5 h-5 text-brand-600 mx-auto mb-1" />
                    <p className="text-xs text-slate-600 mb-1">Industry</p>
                    <p className="text-sm font-semibold text-ink">{career.industry}</p>
                  </div>
                </div>

                {/* Required Skills */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-slate-700 mb-2">Required Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {career.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className={
                          userProfile.skills.includes(skill)
                            ? 'chip'
                            : 'px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700'
                        }
                      >
                        {skill}
                        {userProfile.skills.includes(skill) && (
                          <Star className="w-3 h-3 inline" fill="currentColor" />
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button 
                    onClick={() => onShowCareerModal(career)}
                    className="btn-primary flex-1"
                  >
                    <span>Learn More</span>
                    <ExternalLink className="w-4 h-4" />
                  </button>
                  <button className="btn-secondary">
                    Compare
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCareers.length === 0 && (
        <div className="card text-center py-12 px-6">
          <div className="w-16 h-16 bg-brand-50 border border-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-brand-600" />
          </div>
          <h3 className="text-lg font-serif font-medium text-ink mb-2">No roles matched those filters</h3>
          <p className="text-slate-600 text-sm">Try clearing your search term or selecting a different industry.</p>
        </div>
      )}
    </div>
  );
};

export default CareerExplorer;
