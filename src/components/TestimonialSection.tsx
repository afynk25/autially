import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { TrendingUp, Shield, Crown, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Testimonial {
  id: string;
  personaKey: string;
  problemKey: string;
  outcomeKey: string;
  subscriptionTag?: 'expert' | 'expert_plus' | 'ongoing';
}

const testimonials: Testimonial[] = [
  {
    id: '1',
    personaKey: 'testimonial.persona1',
    problemKey: 'testimonial.problem1',
    outcomeKey: 'testimonial.outcome1',
    subscriptionTag: 'expert',
  },
  {
    id: '2',
    personaKey: 'testimonial.persona2',
    problemKey: 'testimonial.problem2',
    outcomeKey: 'testimonial.outcome2',
    subscriptionTag: 'expert_plus',
  },
  {
    id: '3',
    personaKey: 'testimonial.persona3',
    problemKey: 'testimonial.problem3',
    outcomeKey: 'testimonial.outcome3',
    subscriptionTag: 'ongoing',
  },
];

const subscriptionTagConfig = {
  expert: {
    icon: TrendingUp,
    labelKey: 'testimonial.tag.expert',
    className: 'bg-primary/10 text-primary',
  },
  expert_plus: {
    icon: Crown,
    labelKey: 'testimonial.tag.expert_plus',
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  ongoing: {
    icon: Shield,
    labelKey: 'testimonial.tag.ongoing',
    className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
};

const TestimonialSection: React.FC = () => {
  const { t, language } = useLanguage();

  return (
    <section className="mt-8 mb-6">
      {/* Section Header */}
      <div className="text-center mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-1">
          {t('testimonial.title')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('testimonial.subtitle')}
        </p>
      </div>

      {/* Testimonial Cards */}
      <div className="space-y-4">
        {testimonials.map((testimonial, index) => {
          const tagConfig = testimonial.subscriptionTag 
            ? subscriptionTagConfig[testimonial.subscriptionTag] 
            : null;
          const TagIcon = tagConfig?.icon;

          return (
            <Card
              key={testimonial.id}
              variant="elevated"
              className={cn(
                "relative overflow-hidden animate-fade-in",
                "transition-all duration-300 hover:shadow-soft",
                "bg-gradient-to-br from-background to-muted/20"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="pt-5 pb-4">
                {/* Quote Icon */}
                <Quote className="w-5 h-5 text-primary/30 mb-3" />

                {/* Testimonial Content */}
                <blockquote className="text-sm text-foreground leading-relaxed mb-3">
                  <span className="text-muted-foreground italic">
                    {t(testimonial.problemKey)}
                  </span>
                  {' '}
                  <span className="font-medium">
                    {t(testimonial.outcomeKey)}
                  </span>
                </blockquote>

                {/* Attribution */}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    — {t(testimonial.personaKey)}
                  </p>

                  {/* Subscription Tag */}
                  {tagConfig && TagIcon && (
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium",
                      tagConfig.className
                    )}>
                      <TagIcon className="w-3 h-3" />
                      {t(tagConfig.labelKey)}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Micro-metric Line */}
      <div className="mt-5 text-center">
        <p className="text-xs text-muted-foreground italic flex items-center justify-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-primary/50" />
          {t('testimonial.metric')}
        </p>
      </div>
    </section>
  );
};

export default TestimonialSection;
