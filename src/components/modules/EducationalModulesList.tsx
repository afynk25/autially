import React, { useState } from 'react';
import { BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import EducationalArticle, { EducationalContent } from './EducationalArticle';
import { getModulesByCategory } from '@/data/educationalModules';

interface EducationalModulesListProps {
  moduleId: 'speech' | 'sensory' | 'adhd';
  onBack?: () => void;
}

const EducationalModulesList: React.FC<EducationalModulesListProps> = ({
  moduleId,
  onBack,
}) => {
  const { language } = useLanguage();
  const [selectedArticle, setSelectedArticle] = useState<EducationalContent | null>(null);

  const modules = getModulesByCategory(moduleId);

  const levelLabels = {
    beginner: { bm: 'Permulaan', en: 'Beginner' },
    intermediate: { bm: 'Pertengahan', en: 'Intermediate' },
    advanced: { bm: 'Lanjutan', en: 'Advanced' },
  };

  const levelColors = {
    beginner: 'bg-pastel-mint/50 text-sage-dark border-sage/30',
    intermediate: 'bg-pastel-lavender/50 text-calm-purple border-calm-purple/30',
    advanced: 'bg-pastel-peach/50 text-soft-coral border-soft-coral/30',
  };

  const moduleLabels = {
    speech: { bm: 'Artikel Pertuturan', en: 'Speech Articles' },
    sensory: { bm: 'Artikel Sensori', en: 'Sensory Articles' },
    adhd: { bm: 'Artikel Fokus', en: 'Focus Articles' },
  };

  // View article detail
  if (selectedArticle) {
    return (
      <EducationalArticle
        content={selectedArticle}
        onBack={() => setSelectedArticle(null)}
        onNavigateToModule={(id) => {
          const article = modules.find(m => m.id === id);
          if (article) setSelectedArticle(article);
        }}
      />
    );
  }

  // List view
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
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
      </div>

      <Card className="border-none bg-gradient-to-br from-primary/10 to-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {moduleLabels[moduleId][language]}
              </h2>
              <p className="text-sm text-muted-foreground">
                {language === 'bm' 
                  ? `${modules.length} artikel tersedia`
                  : `${modules.length} articles available`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Articles List */}
      {modules.length > 0 ? (
        <div className="space-y-3">
          {modules.map((article) => (
            <Card
              key={article.id}
              className="cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-soft active:scale-[0.99]"
              onClick={() => setSelectedArticle(article)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border",
                        levelColors[article.level]
                      )}>
                        {levelLabels[article.level][language]}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground text-sm mb-1">
                      {article.title[language]}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {article.summary[language]}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <Sparkles className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Artikel akan datang tidak lama lagi!'
                : 'Articles coming soon!'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Educational Disclaimer */}
      <p className="text-[10px] text-center text-muted-foreground pt-4">
        {language === 'bm' 
          ? 'Kandungan pendidikan, bukan nasihat perubatan. Rujuk profesional untuk keperluan khusus.'
          : 'Educational content, not medical advice. Consult professionals for specific needs.'}
      </p>
    </div>
  );
};

export default EducationalModulesList;
