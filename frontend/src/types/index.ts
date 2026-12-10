export interface UserProfile {
  name: string;
  skills: string[];
  interests: string[];
  experience: string;
  education: string;
}

export interface Career {
  id: string;
  title: string;
  description: string;
  matchPercentage: number;
  requiredSkills: string[];
  averageSalary: string;
  growthRate: string;
  industry: string;
}

export interface SkillProgress {
  id: number;
  skill: string;
  currentLevel: number;
  targetLevel: number;
  progress: number;
}
