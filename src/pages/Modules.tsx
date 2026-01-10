import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ExpertModulesHub from '@/components/modules/ExpertModulesHub';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';

const Modules: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile, loading } = useFirestoreProfile();

  const isExpert = isUnlimitedPlan(profile.subscription);

  if (loading) {
    return (
      <div className="min-h-screen pb-24 pt-6 bg-gradient-sky-mint flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">
          {language === 'bm' ? 'Memuatkan...' : 'Loading...'}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen pb-24 pt-6 animate-fade-in",
      "bg-gradient-sky-mint"
    )}>
      {/* Onboarding Tooltip */}
      <OnboardingTooltip screen="modules" position="top" />
      
      <div className="px-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            className="rounded-full"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Modul Pembangunan' : 'Development Modules'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Sokongan khas untuk perkembangan anak'
                : 'Special support for child development'}
            </p>
          </div>
        </div>

        {/* Expert check */}
        {!isExpert ? (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {language === 'bm' ? 'Eksklusif Mimi Expert' : 'Mimi Expert Exclusive'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {language === 'bm' 
                  ? 'Modul Pembangunan Khas termasuk sokongan untuk pertuturan, sensori, dan fokus ADHD. Naik taraf untuk mengakses semua modul.'
                  : 'Special Development Modules include support for speech, sensory, and ADHD focus. Upgrade to access all modules.'}
              </p>
              <Button variant="mimi" onClick={() => navigate('/subscription')}>
                <Sparkles className="w-4 h-4 mr-2" />
                {language === 'bm' ? 'Naik Taraf ke Expert' : 'Upgrade to Expert'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ExpertModulesHub isExpert={true} />
        )}
      </div>
    </div>
  );
};

export default Modules;
