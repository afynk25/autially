import React, { useState, useEffect } from 'react';
import { Quote, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

type TestimonialLang = 'en' | 'bm';

interface Testimonial {
  en: {
    quote: string;
    author: string;
  };
  bm: {
    quote: string;
    author: string;
  };
}

const testimonials: Testimonial[] = [
  {
    en: {
      quote: "I often felt overwhelmed when my child had emotional meltdowns. Mimi helped me understand what my child might be feeling, and that alone made me calmer as a parent.",
      author: "Mother of a 6-year-old (mild autism)",
    },
    bm: {
      quote: "Saya selalu rasa keliru bila anak saya mengalami emosi yang kuat. Mimi bantu saya faham apa yang mungkin anak saya rasa, dan itu buat saya lebih tenang sebagai ibu.",
      author: "Ibu kepada anak 6 tahun (Autisme ringan)",
    },
  },
  {
    en: {
      quote: "Not perfect answers, but thoughtful and empathetic ones. It feels like thinking together with someone who understands, not a machine.",
      author: "Father, Malaysia",
    },
    bm: {
      quote: "Bukan jawapan sempurna, tapi soalan saya dijawab dengan empati. Rasa seperti berbincang dengan rakan yang memahami, bukan robot.",
      author: "Ayah, Selangor",
    },
  },
  {
    en: {
      quote: "As parents still learning about autism, Autially helped us organize our thoughts and respond to our child with more patience and kindness.",
      author: "Mother, Malaysia",
    },
    bm: {
      quote: "Sebagai ibu ayah yang baru belajar tentang autisme, Autially bantu saya menyusun fikiran dan membuat keputusan yang lebih lembut untuk anak.",
      author: "Ibu, Johor",
    },
  },
];

const disclaimers = {
  en: "Autially provides guidance and understanding support, not a replacement for medical or professional therapy advice.",
  bm: "Autially menyediakan sokongan berbentuk panduan dan pemahaman, bukan pengganti nasihat perubatan atau terapi profesional.",
};

const sectionLabels = {
  en: {
    label: "What Parents Say",
    headline: "Real stories from real families",
    subheadline: "Hear from parents who use Autially to support their journey.",
  },
  bm: {
    label: "Apa Kata Ibu Bapa",
    headline: "Kisah sebenar daripada keluarga sebenar",
    subheadline: "Dengar daripada ibu bapa yang menggunakan Autially untuk menyokong perjalanan mereka.",
  },
};

const TestimonialSection: React.FC = () => {
  const [language, setLanguage] = useState<TestimonialLang>('en');

  // Detect Malaysia users and default to BM
  useEffect(() => {
    const detectLocation = async () => {
      try {
        // Check stored preference first
        const stored = localStorage.getItem('testimonial-language');
        if (stored === 'en' || stored === 'bm') {
          setLanguage(stored);
          return;
        }

        // Try to detect timezone for Malaysia
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (timezone === 'Asia/Kuala_Lumpur' || timezone === 'Asia/Singapore') {
          setLanguage('bm');
          return;
        }

        // Fallback: check navigator language
        const browserLang = navigator.language.toLowerCase();
        if (browserLang.startsWith('ms') || browserLang.includes('my')) {
          setLanguage('bm');
        }
      } catch {
        // Default to English on any error
        setLanguage('en');
      }
    };

    detectLocation();
  }, []);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'bm' : 'en';
    setLanguage(newLang);
    localStorage.setItem('testimonial-language', newLang);
  };

  // Safe accessor with English fallback
  const getTestimonial = (testimonial: Testimonial) => {
    return testimonial[language] ?? testimonial.en;
  };

  const labels = sectionLabels[language] ?? sectionLabels.en;
  const disclaimer = disclaimers[language] ?? disclaimers.en;

  return (
    <section className="py-20 px-5 bg-gradient-to-b from-pastel-lavender/10 to-background">
      <div className="max-w-5xl mx-auto">
        {/* Section header with language toggle */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <p className="text-sm font-medium text-primary uppercase tracking-wide">
              {labels.label}
            </p>
            
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/60 hover:bg-muted transition-colors text-xs font-medium border border-border/50"
              aria-label="Toggle testimonial language"
            >
              <Globe className="w-3.5 h-3.5 text-muted-foreground" />
              <span className={cn(
                "transition-colors",
                language === 'en' ? "text-primary font-semibold" : "text-muted-foreground"
              )}>
                EN
              </span>
              <span className="text-muted-foreground/50">|</span>
              <span className={cn(
                "transition-colors",
                language === 'bm' ? "text-primary font-semibold" : "text-muted-foreground"
              )}>
                BM
              </span>
            </button>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {labels.headline}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            {labels.subheadline}
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => {
            const content = getTestimonial(testimonial);
            return (
              <div
                key={index}
                className="relative p-6 rounded-2xl bg-card border border-border/50 shadow-soft hover:shadow-card transition-shadow duration-300"
              >
                {/* Quote icon */}
                <div className="absolute -top-3 left-6">
                  <div className="w-8 h-8 rounded-full bg-pastel-mint flex items-center justify-center">
                    <Quote className="w-4 h-4 text-primary" />
                  </div>
                </div>

                {/* Quote content */}
                <div className="pt-4">
                  <p className="text-foreground leading-relaxed mb-4 italic">
                    "{content.quote}"
                  </p>
                  <p className="text-sm text-muted-foreground font-medium">
                    — {content.author}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground/80 max-w-2xl mx-auto px-4 py-3 rounded-xl bg-muted/30 border border-border/30">
            {disclaimer}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
