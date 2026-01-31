import React from 'react';
import { Heart, HelpCircle, Clock, Users } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const ProblemSection: React.FC = () => {
  const { t } = useLandingLanguage();

  const challenges = [
    {
      icon: HelpCircle,
      titleKey: 'problem.challenge1.title',
      descKey: 'problem.challenge1.desc',
    },
    {
      icon: Heart,
      titleKey: 'problem.challenge2.title',
      descKey: 'problem.challenge2.desc',
    },
    {
      icon: Clock,
      titleKey: 'problem.challenge3.title',
      descKey: 'problem.challenge3.desc',
    },
    {
      icon: Users,
      titleKey: 'problem.challenge4.title',
      descKey: 'problem.challenge4.desc',
    },
  ];

  return (
    <section className="py-20 px-5 bg-card">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            {t('problem.label')}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            {t('problem.headline')}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {t('problem.subheadline')}
          </p>
        </div>

        {/* Challenge cards */}
        <div className="grid sm:grid-cols-2 gap-6">
          {challenges.map((challenge, index) => (
            <div 
              key={index}
              className="p-6 rounded-2xl bg-background border border-border/50 hover:shadow-card transition-shadow duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-pastel-peach/50 flex items-center justify-center mb-4">
                <challenge.icon className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(challenge.titleKey)}
              </h3>
              <p className="text-muted-foreground">
                {t(challenge.descKey)}
              </p>
            </div>
          ))}
        </div>

        {/* Empathetic bridge */}
        <div className="mt-14 text-center">
          <p className="text-lg text-foreground font-medium">
            {t('problem.bridge')}
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
