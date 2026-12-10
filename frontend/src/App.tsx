import { useEffect, useState } from 'react';
import Login from './components/auth/Login';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import CareerExplorer from './components/CareerExplorer';
import SkillTracker from './components/SkillTracker';
import ResourceModal from './components/modals/ResourceModal';
import CareerModal from './components/modals/CareerModal';
import { User, Briefcase, TrendingUp, Settings, LogOut, Loader2 } from 'lucide-react';
import { Career, SkillProgress, UserProfile } from './types';
import { mockCareers } from './data/mockData';
import { useAuth } from './auth/useAuth';
import { apiFetch } from './api';

export type { Career, SkillProgress, UserProfile };

const emptyProfile: UserProfile = {
  name: '',
  skills: [],
  interests: [],
  experience: '',
  education: ''
};

function App() {
  const { user, loading, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [showCareerModal, setShowCareerModal] = useState(false);
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [userProfile, setUserProfile] = useState<UserProfile>(emptyProfile);
  const [skillProgress, setSkillProgress] = useState<SkillProgress[]>([]);
  const [savedCareers, setSavedCareers] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setUserProfile(emptyProfile);
      setSkillProgress([]);
      setSavedCareers([]);
      setActiveTab('dashboard');
      setShowCareerModal(false);
      setShowResourceModal(false);
      setSelectedCareer(null);
      setSelectedSkill('');
      setDataLoading(false);
      return;
    }

    let active = true;
    setDataLoading(true);

    async function loadUserData() {
      try {
        const [profileRes, skillsRes, savedRes] = await Promise.all([
          apiFetch<{ profile: UserProfile }>('/api/profile'),
          apiFetch<{ skills: SkillProgress[] }>('/api/skills'),
          apiFetch<{ savedCareers: string[] }>('/api/saved-careers'),
        ]);
        if (!active) return;
        setUserProfile({
          ...profileRes.profile,
          name: profileRes.profile.name || user!.name,
        });
        setSkillProgress(skillsRes.skills);
        setSavedCareers(savedRes.savedCareers);
      } catch {
        if (!active) return;
        setUserProfile({ ...emptyProfile, name: user!.name });
        setSkillProgress([]);
        setSavedCareers([]);
      } finally {
        if (active) {
          setDataLoading(false);
        }
      }
    }

    loadUserData();
    return () => {
      active = false;
    };
  }, [user]);

  const handleToggleSavedCareer = async (careerId: string) => {
    const isSaved = savedCareers.includes(careerId);
    if (isSaved) {
      const res = await apiFetch<{ savedCareers: string[] }>(
        `/api/saved-careers/${encodeURIComponent(careerId)}`,
        { method: 'DELETE' }
      );
      setSavedCareers(res.savedCareers);
    } else {
      const res = await apiFetch<{ savedCareers: string[] }>('/api/saved-careers', {
        method: 'POST',
        body: JSON.stringify({ careerId }),
      });
      setSavedCareers(res.savedCareers);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: User },
    { id: 'profile', label: 'Profile', icon: Settings },
    { id: 'careers', label: 'Career Explorer', icon: Briefcase },
    { id: 'skills', label: 'Skill Tracker', icon: TrendingUp },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          userProfile={userProfile} 
          careers={mockCareers} 
          skillProgress={skillProgress}
          loading={dataLoading}
          onNavigate={setActiveTab}
          onShowCareerModal={(career) => {
            setSelectedCareer(career);
            setShowCareerModal(true);
          }}
        />;
      case 'profile':
        return <Profile userProfile={userProfile} setUserProfile={setUserProfile} />;
      case 'careers':
        return <CareerExplorer 
          careers={mockCareers} 
          userProfile={userProfile}
          savedCareers={savedCareers}
          loading={dataLoading}
          onToggleSaved={handleToggleSavedCareer}
          onShowCareerModal={(career) => {
            setSelectedCareer(career);
            setShowCareerModal(true);
          }}
        />;
      case 'skills':
        return <SkillTracker 
          skillProgress={skillProgress} 
          setSkillProgress={setSkillProgress}
          onShowResourceModal={(skill) => {
            setSelectedSkill(skill);
            setShowResourceModal(true);
          }}
        />;
      default:
        return <Dashboard 
          userProfile={userProfile} 
          careers={mockCareers} 
          skillProgress={skillProgress}
          loading={dataLoading}
          onNavigate={setActiveTab}
          onShowCareerModal={(career) => {
            setSelectedCareer(career);
            setShowCareerModal(true);
          }}
        />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
        <div className="card px-8 py-6 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
          <span className="text-ink font-medium">Opening your workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-ink flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-sm">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-serif font-bold text-ink">
                  Careerz
                </h1>
                <p className="text-sm text-slate-600">Recognize Your Flair</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-ink">
                <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center font-semibold border border-brand-200">
                  {(userProfile.name || user.name).charAt(0).toUpperCase()}
                </div>
                <span className="font-medium hidden sm:inline">{userProfile.name || user.name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn-secondary py-1.5 px-3.5 text-sm disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-4 sm:space-x-8 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-brand-600 text-brand-700'
                      : 'border-transparent text-slate-600 hover:text-ink hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1">
        <div key={activeTab} className="animate-tab-enter motion-reduce:animate-none">
          {renderContent()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-600">
          <div>
            <p className="font-serif font-semibold text-ink">Careerz</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Role suggestions use straightforward skill and industry matching rules.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="text-slate-600 hover:text-brand-700 transition-colors duration-200"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ResourceModal
        isOpen={showResourceModal}
        skill={selectedSkill}
        onClose={() => setShowResourceModal(false)}
      />

      <CareerModal
        isOpen={showCareerModal && Boolean(selectedCareer)}
        career={selectedCareer}
        userProfile={userProfile}
        onClose={() => setShowCareerModal(false)}
      />
    </div>
  );
}

export default App;
