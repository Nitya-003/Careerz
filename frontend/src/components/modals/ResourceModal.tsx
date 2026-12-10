import React from 'react';
import { BookOpen, Video, FileText, ExternalLink, Star, Clock, Users } from 'lucide-react';
import SlideUpCard from '../SlideUpCard';
import Carousel from '../Carousel';

interface ResourceModalProps {
  isOpen: boolean;
  skill: string;
  onClose: () => void;
}

const ResourceModal: React.FC<ResourceModalProps> = ({ isOpen, skill, onClose }) => {
  const resources = [
    {
      id: 1,
      title: `Complete ${skill} Bootcamp`,
      type: 'Course',
      provider: 'TechAcademy',
      duration: '12 weeks',
      rating: 4.8,
      students: '45,230',
      price: '$199',
      description: `Master ${skill} from beginner to advanced level with hands-on projects and real-world applications.`,
      icon: BookOpen,
      color: 'bg-brand-50 text-brand-700'
    },
    {
      id: 2,
      title: `${skill} Fundamentals`,
      type: 'Video Series',
      provider: 'CodeTube',
      duration: '8 hours',
      rating: 4.6,
      students: '23,450',
      price: 'Free',
      description: `Learn the core concepts of ${skill} through interactive video tutorials and coding exercises.`,
      icon: Video,
      color: 'bg-brand-100 text-brand-700'
    },
    {
      id: 3,
      title: `${skill} Best Practices Guide`,
      type: 'Documentation',
      provider: 'DevDocs',
      duration: '2 hours read',
      rating: 4.7,
      students: '12,890',
      price: 'Free',
      description: `Comprehensive guide covering industry best practices and advanced techniques in ${skill}.`,
      icon: FileText,
      color: 'bg-brand-50 text-brand-700'
    },
    {
      id: 4,
      title: `Advanced ${skill} Masterclass`,
      type: 'Workshop',
      provider: 'SkillForge',
      duration: '3 days',
      rating: 4.9,
      students: '8,750',
      price: '$299',
      description: `Intensive workshop focusing on advanced ${skill} concepts with expert mentorship and project work.`,
      icon: Users,
      color: 'bg-brand-100 text-brand-700'
    }
  ];

  const titleId = 'resource-modal-title';

  const header = (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center shrink-0 mt-0.5">
        <BookOpen className="w-5 h-5" />
      </div>
      <div>
        <h2 id={titleId} className="text-2xl font-serif font-bold text-ink mb-1">
          Learning Resources for {skill}
        </h2>
        <p className="text-slate-600 text-sm">
          Curated courses, videos, and guides to help you practice {skill}.
        </p>
      </div>
    </div>
  );

  return (
    <SlideUpCard isOpen={isOpen} onClose={onClose} titleId={titleId} header={header}>
      <Carousel label={`Learning resources for ${skill}`}>
        {resources.map((resource) => {
          const Icon = resource.icon;
          return (
            <div
              key={resource.id}
              className="card p-5 hover:border-brand-500 transition-colors duration-200 h-full flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 ${resource.color} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={
                      resource.price === 'Free'
                        ? 'chip'
                        : 'px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-ink border border-slate-200'
                    }
                  >
                    {resource.price}
                  </span>
                </div>

                <h3 className="text-lg font-serif font-bold text-ink mb-2">{resource.title}</h3>
                <p className="text-slate-600 text-sm mb-4">{resource.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Provider:</span>
                    <span className="font-medium text-ink">{resource.provider}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Duration:</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-ink">{resource.duration}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Students:</span>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-ink">{resource.students}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Rating:</span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-brand-600" fill="currentColor" />
                      <span className="font-medium text-ink">{resource.rating}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button type="button" className="btn-primary w-full">
                <span>Access Resource</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </Carousel>

      {/* Learning Path */}
      <div className="mt-6 bg-brand-50 border border-brand-100 rounded-2xl p-6">
        <h3 className="text-lg font-serif font-bold text-ink mb-4">Recommended Learning Path</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</div>
            <span className="text-sm text-slate-700">Start with fundamentals and basic concepts</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</div>
            <span className="text-sm text-slate-700">Practice with hands-on projects and exercises</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</div>
            <span className="text-sm text-slate-700">Take advanced courses and workshops</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">4</div>
            <span className="text-sm text-slate-700">Build real-world projects and portfolio</span>
          </div>
        </div>
      </div>
    </SlideUpCard>
  );
};

export default ResourceModal;
