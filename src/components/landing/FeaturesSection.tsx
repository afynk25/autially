import React from 'react';
import { Brain, GraduationCap, Award } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const FeaturesSection: React.FC = () => {
  const { t } = useLandingLanguage();

  const features = [
    {
      icon: Brain,
      titleKey: 'features.ai.title',
      descKey: 'features.ai.desc',
      color: 'bg-pastel-mint',
    },
    {
      icon: GraduationCap,
      titleKey: 'features.classroom.title',
      descKey: 'features.classroom.desc',
      color: 'bg-pastel-sky',
    },
    {
      icon: Award,
      titleKey: 'features.certification.title',
      descKey: 'features.certification.desc',
      color: 'bg-pastel-lavender',
    },
  ];

  return (
    <section id="features" className="py-20 px-5 bg-card">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('features.label')}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('features.headline')}
          </h2>
        </div>

        {/* Feature grid - 3 value proposition cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="p-6 rounded-2xl bg-background border border-border/50 hover:shadow-card transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-5`}>
                <feature.icon className="w-7 h-7 text-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'Lexend, sans-serif' }}>
                {t(feature.titleKey)}
              </h3>
              <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Lexend, sans-serif' }}>
                {t(feature.descKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
