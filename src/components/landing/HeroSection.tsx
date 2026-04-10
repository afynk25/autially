import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles, GraduationCap, Search } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLandingLanguage();

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-5 pt-20 pb-16 overflow-hidden">
      {/* Soft gradient background */}
      <div className="absolute inset-0 bg-gradient-hero" />
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-pastel-mint/30 rounded-full blur-3xl animate-breathe" />
      <div className="absolute bottom-32 right-8 w-40 h-40 bg-pastel-lavender/25 rounded-full blur-3xl animate-float" />
      <div className="absolute top-40 right-16 w-24 h-24 bg-pastel-sky/30 rounded-full blur-2xl animate-pulse-gentle" />
      
      <div className="relative z-10 max-w-2xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft animate-fade-in">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-muted-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('hero.badge')}
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 leading-tight animate-fade-in" style={{ fontFamily: 'Lexend, sans-serif' }}>
          {t('hero.headline')}{' '}
          <span className="text-primary">{t('hero.headlineHighlight')}</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.1s', fontFamily: 'Lexend, sans-serif' }}>
          {t('hero.subheadline')}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <Button 
            size="lg" 
            className="w-full sm:w-auto gap-2 text-lg px-8 py-6 shadow-elevated hover:shadow-glow"
            style={{ fontFamily: 'Lexend, sans-serif' }}
            onClick={() => navigate('/screening')}
          >
            <Search className="w-5 h-5" />
            {t('hero.cta.primary')}
          </Button>
          <Button 
            variant="outline" 
            size="lg"
            className="w-full sm:w-auto gap-2 text-lg px-8 py-6"
            style={{ fontFamily: 'Lexend, sans-serif' }}
            onClick={() => navigate('/kindergarten-signup')}
          >
            <GraduationCap className="w-5 h-5" />
            {t('hero.cta.secondary')}
          </Button>
        </div>

        {/* Trust indicator */}
        <div className="mt-12 flex items-center justify-center gap-6 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '0.3s', fontFamily: 'Lexend, sans-serif' }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>{t('hero.trust.free')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span>{t('hero.trust.safe')}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
