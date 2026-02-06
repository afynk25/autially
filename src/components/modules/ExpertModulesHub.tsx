import React, { useState, forwardRef } from 'react';
import { MessageCircle, Brain, Ear, Volume2, ChevronRight, Lock, Sparkles, Shield, BookOpen, Gamepad2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

// Module components
import SpeechDelayModule from './SpeechDelayModule';
import SensoryRegulationModule from './SensoryRegulationModule';
import ADHDSupportModule from './ADHDSupportModule';
import EducationalModulesList from './EducationalModulesList';

interface ModuleItem {
  id: 'speech' | 'sensory' | 'adhd';
  title: {
    bm: string;
    en: string;
  };
  description: {
    bm: string;
    en: string;
  };
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

const modules: ModuleItem[] = [
  {
    id: 'speech',
    title: { bm: 'Modul Pertuturan', en: 'Speech Module' },
    description: { 
      bm: 'Latihan pertuturan harian dengan audio', 
      en: 'Daily speech practice with audio' 
    },
    icon: MessageCircle,
    color: 'text-sage-dark',
    bgColor: 'bg-pastel-mint/30',
  },
  {
    id: 'sensory',
    title: { bm: 'Modul Sensori', en: 'Sensory Module' },
    description: { 
      bm: 'Regulasi sensori & aktiviti tenang', 
      en: 'Sensory regulation & calming activities' 
    },
    icon: Ear,
    color: 'text-calm-purple',
    bgColor: 'bg-pastel-lavender/30',
  },
  {
    id: 'adhd',
    title: { bm: 'Modul Fokus ADHD', en: 'ADHD Focus Module' },
    description: { 
      bm: 'Rutin fokus & kawalan impuls', 
      en: 'Focus routines & impulse control' 
    },
    icon: Brain,
    color: 'text-soft-coral',
    bgColor: 'bg-pastel-peach/30',
  },
];

interface ExpertModulesHubProps {
  isExpert: boolean;
}

type ViewMode = 'list' | 'activity' | 'education';

const ExpertModulesHub = forwardRef<HTMLDivElement, ExpertModulesHubProps>(({ isExpert }, ref) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [activeModule, setActiveModule] = useState<'speech' | 'sensory' | 'adhd' | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  if (!isExpert) {
    return (
      <Card ref={ref} className="border-primary/20 bg-primary/5">
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {language === 'bm' ? 'Modul Pembangunan Khas' : 'Special Development Modules'}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {language === 'bm' 
              ? 'Akses modul pertuturan, sensori, dan fokus ADHD dengan Mimi Expert.'
              : 'Access speech, sensory, and ADHD focus modules with Mimi Expert.'}
          </p>
          <Button variant="mimi" onClick={() => navigate('/subscription')}>
            <Sparkles className="w-4 h-4 mr-2" />
            {language === 'bm' ? 'Naik Taraf ke Expert' : 'Upgrade to Expert'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Educational content view
  if (viewMode === 'education' && activeModule) {
    return (
      <EducationalModulesList
        moduleId={activeModule}
        onBack={() => {
          setViewMode('list');
          setActiveModule(null);
        }}
      />
    );
  }

  // Interactive activity module content view
  if (viewMode === 'activity' && activeModule) {
    const currentModule = modules.find(m => m.id === activeModule);
    
    return (
      <div ref={ref} className="space-y-4">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setViewMode('list');
            setActiveModule(null);
          }}
          className="gap-2"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          {language === 'bm' ? 'Kembali ke Modul' : 'Back to Modules'}
        </Button>

        {/* Module Header */}
        <Card className={cn("border-none", currentModule?.bgColor)}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              {currentModule && (
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", currentModule.bgColor)}>
                  <currentModule.icon className={cn("w-6 h-6", currentModule.color)} />
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {currentModule?.title[language]}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {currentModule?.description[language]}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Module Content */}
        {activeModule === 'speech' && <SpeechDelayModule />}
        {activeModule === 'sensory' && <SensoryRegulationModule />}
        {activeModule === 'adhd' && <ADHDSupportModule />}
      </div>
    );
  }

  // Module list view
  return (
    <div ref={ref} className="space-y-4">
      {/* Header */}
      <Card className="border-none bg-gradient-to-br from-pastel-mint/20 to-pastel-lavender/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {language === 'bm' ? 'Modul Pembangunan Khas' : 'Special Development Modules'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {language === 'bm' 
                  ? 'Sokongan harian untuk pertuturan, sensori & fokus'
                  : 'Daily support for speech, sensory & focus'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Module Cards */}
      <div className="space-y-3">
        {modules.map((module) => (
          <Card 
            key={module.id}
            className={cn(
              "overflow-hidden transition-all duration-300",
              "border-l-4",
              module.id === 'speech' && "border-l-sage",
              module.id === 'sensory' && "border-l-calm-purple",
              module.id === 'adhd' && "border-l-soft-coral"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4 mb-3">
                <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center", module.bgColor)}>
                  <module.icon className={cn("w-7 h-7", module.color)} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">
                    {module.title[language]}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {module.description[language]}
                  </p>
                </div>
              </div>
              
              {/* Two action buttons: Activities & Educational Articles */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-2"
                  onClick={() => {
                    setActiveModule(module.id);
                    setViewMode('activity');
                  }}
                >
                  <Gamepad2 className="w-4 h-4" />
                  {language === 'bm' ? 'Aktiviti' : 'Activities'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 gap-2"
                  onClick={() => {
                    setActiveModule(module.id);
                    setViewMode('education');
                  }}
                >
                  <BookOpen className="w-4 h-4" />
                  {language === 'bm' ? 'Artikel' : 'Articles'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ethical Notice */}
      <Card className="border-primary/10 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? 'Komitmen Etika Kami' : 'Our Ethical Commitment'}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === 'bm' 
                  ? 'AutiAlly menghormati kepelbagaian neuro, tidak menggantikan penjagaan profesional, melindungi privasi pengguna, dan menyokong ibu bapa tanpa penghakiman.'
                  : 'AutiAlly respects neurodiversity, never replaces professional care, protects user privacy, and supports parents without judgment.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

ExpertModulesHub.displayName = 'ExpertModulesHub';

export default ExpertModulesHub;
