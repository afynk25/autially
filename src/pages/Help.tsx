import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp, Search, Mail, ThumbsUp, ThumbsDown, Sparkles, MessageCircle, Puzzle, CreditCard, Shield, Wrench, HelpCircle, BookOpen } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGuidedTour } from '@/contexts/GuidedTourContext';
import { SUPPORT_EMAIL, getSupportCopy } from '@/config/support';
import { cn } from '@/lib/utils';

interface FAQItem {
  questionKey: string;
  answerKey: string;
}

interface FAQCategory {
  id: string;
  icon: React.ElementType;
  titleKey: string;
  items: FAQItem[];
}

const Help: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { startTour } = useGuidedTour();
  const [expandedCategory, setExpandedCategory] = useState<string | null>('getting-started');
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<Record<string, 'helpful' | 'not-helpful' | null>>({});

  const faqCategories: FAQCategory[] = [
    {
      id: 'getting-started',
      icon: Sparkles,
      titleKey: 'help.category.gettingStarted',
      items: [
        { questionKey: 'help.faq.whatIsAutiAlly.q', answerKey: 'help.faq.whatIsAutiAlly.a' },
        { questionKey: 'help.faq.replaceDoctor.q', answerKey: 'help.faq.replaceDoctor.a' },
      ],
    },
    {
      id: 'using-mimi',
      icon: MessageCircle,
      titleKey: 'help.category.usingMimi',
      items: [
        { questionKey: 'help.faq.whoIsMimi.q', answerKey: 'help.faq.whoIsMimi.a' },
        { questionKey: 'help.faq.mimiTalkChild.q', answerKey: 'help.faq.mimiTalkChild.a' },
      ],
    },
    {
      id: 'modules-features',
      icon: Puzzle,
      titleKey: 'help.category.modulesFeatures',
      items: [
        { questionKey: 'help.faq.availableModules.q', answerKey: 'help.faq.availableModules.a' },
        { questionKey: 'help.faq.audioRequired.q', answerKey: 'help.faq.audioRequired.a' },
      ],
    },
    {
      id: 'subscription-billing',
      icon: CreditCard,
      titleKey: 'help.category.subscriptionBilling',
      items: [
        { questionKey: 'help.faq.freeVsExpert.q', answerKey: 'help.faq.freeVsExpert.a' },
        { questionKey: 'help.faq.autoRenew.q', answerKey: 'help.faq.autoRenew.a' },
        { questionKey: 'help.faq.dataLost.q', answerKey: 'help.faq.dataLost.a' },
      ],
    },
    {
      id: 'privacy-safety',
      icon: Shield,
      titleKey: 'help.category.privacySafety',
      items: [
        { questionKey: 'help.faq.dataSecure.q', answerKey: 'help.faq.dataSecure.a' },
        { questionKey: 'help.faq.ethicsCompliant.q', answerKey: 'help.faq.ethicsCompliant.a' },
      ],
    },
    {
      id: 'technical-issues',
      icon: Wrench,
      titleKey: 'help.category.technicalIssues',
      items: [
        { questionKey: 'help.faq.audioNotWorking.q', answerKey: 'help.faq.audioNotWorking.a' },
        { questionKey: 'help.faq.appNotUpdated.q', answerKey: 'help.faq.appNotUpdated.a' },
      ],
    },
    {
      id: 'contact-support',
      icon: HelpCircle,
      titleKey: 'help.category.contactSupport',
      items: [
        { questionKey: 'help.faq.howToContact.q', answerKey: 'help.faq.howToContact.a' },
      ],
    },
  ];

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
    setExpandedQuestion(null);
  };

  const toggleQuestion = (questionKey: string) => {
    setExpandedQuestion(expandedQuestion === questionKey ? null : questionKey);
  };

  const handleFeedback = (questionKey: string, type: 'helpful' | 'not-helpful') => {
    setFeedback(prev => ({
      ...prev,
      [questionKey]: prev[questionKey] === type ? null : type,
    }));
  };

  // Filter FAQs based on search query
  const filteredCategories = searchQuery.trim()
    ? faqCategories.map(category => ({
        ...category,
        items: category.items.filter(item => {
          const question = t(item.questionKey).toLowerCase();
          const answer = t(item.answerKey).toLowerCase();
          const query = searchQuery.toLowerCase();
          return question.includes(query) || answer.includes(query);
        }),
      })).filter(category => category.items.length > 0)
    : faqCategories;

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {t('help.title')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('help.subtitle')}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={t('help.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-muted/50 border-0"
        />
      </div>

      {/* How to Use AutiAlly - Quick Guide Card */}
      <Card 
        variant="elevated" 
        className="mb-6 border-primary/20 bg-gradient-to-br from-amber-50/50 via-orange-50/50 to-rose-50/50 dark:from-amber-950/30 dark:via-orange-950/30 dark:to-rose-950/30"
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{t('help.howToUse')}</p>
                <p className="text-xs text-muted-foreground">{t('help.guideDesc')}</p>
              </div>
            </div>
            <Button
              variant="mimi"
              size="sm"
              onClick={startTour}
            >
              {t('help.startGuide')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* FAQ Categories */}
      <div className="space-y-3">
        {filteredCategories.map((category, catIndex) => {
          const Icon = category.icon;
          const isExpanded = expandedCategory === category.id || searchQuery.trim() !== '';

          return (
            <Card
              key={category.id}
              variant="elevated"
              className={cn(
                "overflow-hidden animate-slide-up",
                isExpanded && "border-primary/20"
              )}
              style={{ animationDelay: `${catIndex * 50}ms` }}
            >
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full p-4 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    isExpanded ? "bg-primary/20" : "bg-muted"
                  )}>
                    <Icon className={cn(
                      "w-5 h-5",
                      isExpanded ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <span className="font-medium text-foreground">
                    {t(category.titleKey)}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-2">
                  {category.items.map((item) => {
                    const isQuestionExpanded = expandedQuestion === item.questionKey;
                    const questionFeedback = feedback[item.questionKey];

                    return (
                      <div
                        key={item.questionKey}
                        className={cn(
                          "rounded-xl overflow-hidden transition-colors",
                          isQuestionExpanded ? "bg-primary/5" : "bg-muted/50"
                        )}
                      >
                        <button
                          onClick={() => toggleQuestion(item.questionKey)}
                          className="w-full p-3 flex items-start justify-between text-left"
                        >
                          <span className="text-sm font-medium text-foreground pr-2">
                            {t(item.questionKey)}
                          </span>
                          {isQuestionExpanded ? (
                            <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                          )}
                        </button>

                        {isQuestionExpanded && (
                          <div className="px-3 pb-3">
                            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                              {t(item.answerKey)}
                            </p>

                            {/* Feedback */}
                            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/50">
                              <span className="text-xs text-muted-foreground">
                                {t('help.wasHelpful')}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  "h-7 px-2",
                                  questionFeedback === 'helpful' && "bg-green-500/10 text-green-600"
                                )}
                                onClick={() => handleFeedback(item.questionKey, 'helpful')}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  "h-7 px-2",
                                  questionFeedback === 'not-helpful' && "bg-red-500/10 text-red-600"
                                )}
                                onClick={() => handleFeedback(item.questionKey, 'not-helpful')}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* No results */}
      {searchQuery.trim() && filteredCategories.length === 0 && (
        <Card variant="elevated" className="mt-4">
          <CardContent className="p-6 text-center">
            <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-sm text-muted-foreground">
              {t('help.noResults')}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Contact Support Card */}
      <Card variant="mimi" className="mt-6">
        <CardContent className="p-5 text-center">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground mb-2">
            {t('help.needMoreHelp')}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {getSupportCopy(language).reachUs}
          </p>
          <Button
            variant="mimi"
            className="w-full"
            onClick={() => window.location.href = `mailto:${SUPPORT_EMAIL}`}
          >
            <Mail className="w-4 h-4 mr-2" />
            {t('help.emailUs')}
          </Button>
          <p className="text-xs text-muted-foreground mt-3 italic">
            {t('help.notBothering')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Help;
