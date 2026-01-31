import React from 'react';
import { Heart, Users, BookOpen, Shield } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const TrustSection: React.FC = () => {
  const { t } = useLandingLanguage();

  const trustPoints = [
    {
      icon: Heart,
      titleKey: 'trust.love.title',
      descKey: 'trust.love.desc',
    },
    {
      icon: Users,
      titleKey: 'trust.parents.title',
      descKey: 'trust.parents.desc',
    },
    {
      icon: BookOpen,
      titleKey: 'trust.research.title',
      descKey: 'trust.research.desc',
    },
    {
      icon: Shield,
      titleKey: 'trust.medical.title',
      descKey: 'trust.medical.desc',
    },
  ];

  return (
    <section className="py-20 px-5 bg-gradient-to-b from-background to-pastel-mint/20">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main trust message */}
        <div className="mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            {t('trust.label')}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            {t('trust.headline')}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {t('trust.subheadline')}
          </p>
        </div>

        {/* Trust points grid */}
        <div className="grid sm:grid-cols-2 gap-6 text-left">
          {trustPoints.map((point, index) => (
            <div 
              key={index}
              className="flex items-start gap-4 p-5 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <point.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  {t(point.titleKey)}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(point.descKey)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 p-4 rounded-xl bg-muted/50 text-sm text-muted-foreground">
          <p>
            <strong>{t('trust.disclaimer').split(':')[0]}:</strong>{t('trust.disclaimer').split(':').slice(1).join(':')}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
