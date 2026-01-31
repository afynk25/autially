import React from 'react';
import { MessageCircleHeart, BookOpen, Calendar, TrendingUp } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const SolutionSection: React.FC = () => {
  const { t } = useLandingLanguage();

  const steps = [
    {
      number: '01',
      icon: MessageCircleHeart,
      titleKey: 'solution.step1.title',
      descKey: 'solution.step1.desc',
      color: 'bg-pastel-mint',
    },
    {
      number: '02',
      icon: BookOpen,
      titleKey: 'solution.step2.title',
      descKey: 'solution.step2.desc',
      color: 'bg-pastel-sky',
    },
    {
      number: '03',
      icon: Calendar,
      titleKey: 'solution.step3.title',
      descKey: 'solution.step3.desc',
      color: 'bg-pastel-lavender',
    },
    {
      number: '04',
      icon: TrendingUp,
      titleKey: 'solution.step4.title',
      descKey: 'solution.step4.desc',
      color: 'bg-pastel-peach',
    },
  ];

  return (
    <section id="features" className="py-20 px-5 bg-gradient-hero">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            {t('solution.label')}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            {t('solution.headline')}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {t('solution.subheadline')}
          </p>
        </div>

        {/* Solution steps */}
        <div className="space-y-8">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="flex flex-col md:flex-row items-start gap-6 p-6 md:p-8 rounded-3xl bg-card shadow-card hover:shadow-elevated transition-shadow duration-300"
            >
              {/* Step number & icon */}
              <div className="flex-shrink-0">
                <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center`}>
                  <step.icon className="w-8 h-8 text-foreground" />
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-bold text-primary">{step.number}</span>
                  <h3 className="text-xl font-bold text-foreground">{t(step.titleKey)}</h3>
                </div>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {t(step.descKey)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
