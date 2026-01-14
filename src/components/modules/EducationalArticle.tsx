import React, { useState } from 'react';
import { ChevronRight, Heart, AlertTriangle, CheckCircle, XCircle, BookOpen, Info, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

export interface EducationalContent {
  id: string;
  moduleId: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  educationLevel?: 'awareness' | 'daily-life' | 'emotional' | 'growth' | 'community';
  title: {
    bm: string;
    en: string;
  };
  summary: {
    bm: string;
    en: string;
  };
  gentleOpening: {
    bm: string;
    en: string;
  };
  coreExplanation: {
    bm: string;
    en: string;
  };
  realLifeExample: {
    bm: string;
    en: string;
    context: 'home' | 'public' | 'school';
  };
  whatParentsCanDo: {
    bm: string[];
    en: string[];
  };
  whatNotToDo: {
    bm: string[];
    en: string[];
  };
  emotionalValidation: {
    bm: string;
    en: string;
  };
  safetyDisclaimer: {
    bm: string;
    en: string;
  };
  suggestedFollowUp: {
    id: string;
    title: {
      bm: string;
      en: string;
    };
  }[];
}

interface EducationalArticleProps {
  content: EducationalContent;
  onBack?: () => void;
  onNavigateToModule?: (moduleId: string) => void;
}

const EducationalArticle: React.FC<EducationalArticleProps> = ({
  content,
  onBack,
  onNavigateToModule,
}) => {
  const { language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);

  const levelLabels = {
    beginner: { bm: 'Permulaan', en: 'Beginner' },
    intermediate: { bm: 'Pertengahan', en: 'Intermediate' },
    advanced: { bm: 'Lanjutan', en: 'Advanced' },
  };

  const levelColors = {
    beginner: 'bg-pastel-mint text-sage-dark',
    intermediate: 'bg-pastel-lavender text-calm-purple',
    advanced: 'bg-pastel-peach text-soft-coral',
  };

  const contextLabels = {
    home: { bm: '🏠 Di Rumah', en: '🏠 At Home' },
    public: { bm: '🏪 Di Tempat Awam', en: '🏪 In Public' },
    school: { bm: '🏫 Di Sekolah', en: '🏫 At School' },
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Back Button */}
      {onBack && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-2 -ml-2"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          {language === 'bm' ? 'Kembali' : 'Back'}
        </Button>
      )}

      {/* Article Header */}
      <Card className="border-none bg-gradient-to-br from-pastel-mint/30 to-pastel-lavender/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <span className={cn(
                "inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-2",
                levelColors[content.level]
              )}>
                {levelLabels[content.level][language]}
              </span>
              <CardTitle className="text-xl font-bold text-foreground leading-tight">
                {content.title[language]}
              </CardTitle>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {content.summary[language]}
          </p>
        </CardContent>
      </Card>

      {/* Gentle Opening - Emotional Reassurance */}
      <Card className="border-l-4 border-l-primary bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground leading-relaxed italic">
              {content.gentleOpening[language]}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Core Explanation */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Info className="w-4 h-4 text-muted-foreground" />
            {language === 'bm' ? 'Memahami Lebih Lanjut' : 'Understanding More'}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {content.coreExplanation[language]}
          </p>
        </CardContent>
      </Card>

      {/* Real-Life Example */}
      <Card className="bg-pastel-sky/20 border-pastel-sky/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            {contextLabels[content.realLifeExample.context][language]}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-foreground leading-relaxed">
            {content.realLifeExample[language]}
          </p>
        </CardContent>
      </Card>

      {/* What Parents Can Do */}
      <Card className="border-l-4 border-l-sage bg-pastel-mint/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-sage-dark">
            <CheckCircle className="w-4 h-4" />
            {language === 'bm' ? 'Apa yang Boleh Ibu Bapa Buat' : 'What Parents Can Do'}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ul className="space-y-2">
            {content.whatParentsCanDo[language].map((step, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-foreground">
                <span className="w-5 h-5 rounded-full bg-sage/20 text-sage-dark text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* What NOT to Do */}
      <Card className="border-l-4 border-l-muted bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2 text-muted-foreground">
            <XCircle className="w-4 h-4" />
            {language === 'bm' ? 'Cuba Elakkan' : 'Try to Avoid'}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ul className="space-y-2">
            {content.whatNotToDo[language].map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="text-muted-foreground/50 mt-0.5">•</span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Emotional Validation Closing */}
      <Card className="bg-gradient-to-r from-pastel-peach/30 to-pastel-lavender/30 border-none">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-soft-coral flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground leading-relaxed font-medium">
              {content.emotionalValidation[language]}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Safety Disclaimer */}
      <Card className="border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                {language === 'bm' ? 'Peringatan Penting' : 'Important Note'}
              </p>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 leading-relaxed">
                {content.safetyDisclaimer[language]}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suggested Follow-Up Modules */}
      {content.suggestedFollowUp.length > 0 && (
        <>
          <Separator className="my-4" />
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              {language === 'bm' ? 'Baca Seterusnya' : 'Read Next'}
            </h3>
            <div className="space-y-2">
              {content.suggestedFollowUp.map((suggestion) => (
                <Card
                  key={suggestion.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onNavigateToModule?.(suggestion.id)}
                >
                  <CardContent className="p-3 flex items-center justify-between">
                    <span className="text-sm text-foreground">
                      {suggestion.title[language]}
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Footer */}
      <p className="text-[10px] text-center text-muted-foreground pt-2">
        {language === 'bm' 
          ? '© AutiAlly — Kandungan pendidikan, bukan nasihat perubatan.'
          : '© AutiAlly — Educational content, not medical advice.'}
      </p>
    </div>
  );
};

export default EducationalArticle;
