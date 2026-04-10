import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Search, GraduationCap } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const CTASection: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLandingLanguage();

  return (
    <section className="py-20 px-5 bg-card">
      <div className="max-w-3xl mx-auto text-center">
        {/* Emotional headline */}
        <div className="mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('cta.headline1')} <br className="hidden sm:block" />
            <span className="text-primary">{t('cta.headline2')}</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('cta.subheadline')}
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            size="lg" 
            className="w-full sm:w-auto gap-2 text-lg px-10 py-7 shadow-elevated hover:shadow-glow"
            style={{ fontFamily: 'Lexend, sans-serif' }}
            onClick={() => navigate('/screening')}
          >
            <Search className="w-5 h-5" />
            {t('cta.button.screen')}
          </Button>
          <Button 
            variant="outline"
            size="lg" 
            className="w-full sm:w-auto gap-2 text-lg px-10 py-7"
            style={{ fontFamily: 'Lexend, sans-serif' }}
            onClick={() => navigate('/kindergarten-signup')}
          >
            <GraduationCap className="w-5 h-5" />
            {t('cta.button.register')}
          </Button>
        </div>

        {/* Reassurance */}
        <p className="mt-6 text-sm text-muted-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>
          {t('cta.reassurance')}
        </p>
      </div>
    </section>
  );
};

export default CTASection;
