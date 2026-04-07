import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type LandingLanguage = 'en' | 'bm';

interface LandingTranslations {
  [key: string]: {
    en: string;
    bm: string;
  };
}

// Landing page translations
export const landingTranslations: LandingTranslations = {
  // Navbar
  'nav.features': { en: 'Features', bm: 'Ciri-Ciri' },
  'nav.about': { en: 'About Us', bm: 'Tentang Kami' },
  'nav.login': { en: 'Log In', bm: 'Log Masuk' },
  'nav.tryFree': { en: 'Try Free', bm: 'Cuba Percuma' },

  // Hero Section
  'hero.badge': { en: 'Digital School & AI Support for Autism', bm: 'Sekolah Digital & Sokongan AI untuk Autisme' },
  'hero.headline': { en: 'Digital School & AI Support for', bm: 'Sekolah Digital & Sokongan AI untuk' },
  'hero.headlineHighlight': { en: 'Children of Heaven', bm: 'Anak Syurga' },
  'hero.subheadline': { en: 'Helping kindergartens & parents with early screening, AI therapy, and inclusive digital classes.', bm: 'Membantu Tadika & Ibu Bapa dengan saringan awal, terapi AI, dan kelas digital inklusif.' },
  'hero.cta.primary': { en: 'Screen My Child (Free)', bm: 'Saring Anak Saya (Percuma)' },
  'hero.cta.secondary': { en: 'Register Inclusive Kindergarten', bm: 'Daftar Tadika Inklusif' },
  'hero.trust.free': { en: 'Free screening', bm: 'Saringan percuma' },
  'hero.trust.safe': { en: 'Safe & private', bm: 'Selamat & peribadi' },

  // Problem Section
  'problem.label': { en: 'We Understand', bm: 'Kami Faham' },
  'problem.headline': { en: "Being a parent of an autistic child isn't easy", bm: 'Menjadi ibu bapa anak autisme tidak mudah' },
  'problem.subheadline': { en: "Every day brings new challenges, and sometimes that feeling of confusion or helplessness is very real. You're not alone.", bm: 'Setiap hari membawa cabaran baru, dan kadang-kadang perasaan keliru atau tidak berdaya itu sangat nyata. Anda tidak bersendirian.' },
  'problem.challenge1.title': { en: "Don't know where to start", bm: 'Tidak tahu di mana bermula' },
  'problem.challenge1.desc': { en: 'Information about autism is scattered and confusing.', bm: 'Maklumat tentang autisme tersebar dan mengelirukan.' },
  'problem.challenge2.title': { en: 'Feeling alone', bm: 'Rasa keseorangan' },
  'problem.challenge2.desc': { en: 'No one truly understands your daily challenges.', bm: 'Tiada siapa yang benar-benar faham cabaran harian anda.' },
  'problem.challenge3.title': { en: 'Limited time', bm: 'Masa yang terhad' },
  'problem.challenge3.desc': { en: 'Hard to find time to learn and understand.', bm: 'Sukar mencari masa untuk belajar dan memahami.' },
  'problem.challenge4.title': { en: 'Lack of support', bm: 'Kurang sokongan' },
  'problem.challenge4.desc': { en: 'Experts and therapists are expensive and hard to access.', bm: 'Pakar dan terapis mahal dan sukar dicapai.' },
  'problem.bridge': { en: 'But there is a better way...', bm: 'Tetapi ada cara yang lebih baik...' },

  // Solution Section
  'solution.label': { en: 'How Autially Helps', bm: 'Bagaimana Autially Membantu' },
  'solution.headline': { en: 'The guidance you need, anytime', bm: 'Bimbingan yang anda perlukan, bila-bila masa' },
  'solution.subheadline': { en: 'Autially combines AI technology with a compassionate approach to help you understand and support your child.', bm: 'Autially menggabungkan teknologi AI dengan pendekatan penuh kasih sayang untuk membantu anda memahami dan menyokong anak anda.' },
  'solution.step1.title': { en: 'Ask Mimi', bm: 'Tanya Mimi' },
  'solution.step1.desc': { en: 'A friendly AI companion that answers your autism questions with easy explanations and empathy.', bm: 'AI pendamping mesra yang menjawab soalan anda tentang autism dengan penjelasan mudah dan penuh empati.' },
  'solution.step2.title': { en: 'Learn Step by Step', bm: 'Belajar Langkah Demi Langkah' },
  'solution.step2.desc': { en: 'Educational modules designed specifically for parents. Learn at your own pace.', bm: 'Modul pendidikan yang direka khas untuk ibu bapa. Belajar pada kadar anda sendiri.' },
  'solution.step3.title': { en: 'Manage Daily Schedule', bm: 'Urus Jadual Harian' },
  'solution.step3.desc': { en: 'Create visual routines for your child. Track progress and celebrate every small achievement.', bm: 'Cipta rutin visual untuk anak anda. Jejak kemajuan dan rayakan setiap pencapaian kecil.' },
  'solution.step4.title': { en: 'Track Progress', bm: 'Pantau Perkembangan' },
  'solution.step4.desc': { en: 'See mood and behavior patterns. Weekly reports help you understand your child better.', bm: 'Lihat corak mood dan tingkah laku. Laporan mingguan membantu anda memahami anak dengan lebih baik.' },

  // Features Section — 3 Value Proposition Cards
  'features.label': { en: 'What We Offer', bm: 'Apa Yang Kami Tawarkan' },
  'features.headline': { en: 'Built for inclusive education', bm: 'Dibina untuk pendidikan inklusif' },
  'features.ai.title': { en: 'AI Therapist Buddy', bm: 'AI Therapist Buddy' },
  'features.ai.desc': { en: 'Gemini-powered analysis that helps parents understand their child\'s behavior with compassionate AI guidance.', bm: 'Analisis berkuasa Gemini yang membantu ibu bapa memahami tingkah laku anak dengan panduan AI penuh kasih sayang.' },
  'features.classroom.title': { en: 'Digital Classroom', bm: 'Kelas Digital' },
  'features.classroom.desc': { en: 'Interactive learning with fun skins designed for autistic children — engaging, safe, and sensory-friendly.', bm: 'Pembelajaran interaktif dengan skin yang menyeronokkan direka untuk anak autisme — menarik, selamat, dan mesra sensori.' },
  'features.certification.title': { en: 'Inclusion Certification', bm: 'Pensijilan Inklusi' },
  'features.certification.desc': { en: 'Empowering kindergartens to accept and support special needs students with structured training and tools.', bm: 'Memperkasakan tadika untuk menerima dan menyokong pelajar berkeperluan khas dengan latihan dan alat berstruktur.' },

  // Trust Section
  'trust.label': { en: 'Why Trust Autially?', bm: 'Kenapa Percaya Autially?' },
  'trust.headline': { en: 'Built with heart, for families like yours', bm: 'Dibina dengan hati, untuk keluarga seperti anda' },
  'trust.subheadline': { en: "We don't make empty promises. Autially is a support tool designed to help you on your unique journey.", bm: 'Kami tidak membuat janji-janji kosong. Autially adalah alat sokongan yang direka untuk membantu anda dalam perjalanan unik anda.' },
  'trust.love.title': { en: 'Built With Love', bm: 'Dibina Dengan Kasih Sayang' },
  'trust.love.desc': { en: 'Created by a team that understands the challenges of parenting autistic children.', bm: 'Dicipta oleh pasukan yang memahami cabaran ibu bapa anak autisme.' },
  'trust.parents.title': { en: 'Real Parent Insights', bm: 'Pandangan Ibu Bapa Sebenar' },
  'trust.parents.desc': { en: 'Every feature is tested and reviewed by parents in our community.', bm: 'Setiap ciri diuji dan disemak oleh ibu bapa dalam komuniti kami.' },
  'trust.research.title': { en: 'Research-Based', bm: 'Berasaskan Kajian' },
  'trust.research.desc': { en: 'Our content is backed by the latest autism research.', bm: 'Kandungan kami disokong oleh penyelidikan autism terkini.' },
  'trust.medical.title': { en: 'Not Medical Advice', bm: 'Bukan Nasihat Perubatan' },
  'trust.medical.desc': { en: 'Autially is an educational support tool, not a replacement for professionals.', bm: 'Autially adalah alat sokongan pendidikan, bukan pengganti pakar.' },
  'trust.disclaimer': { en: 'Important Note: Autially is an educational support platform and not a replacement for professional diagnosis or treatment. Always consult specialists for medical advice.', bm: 'Nota Penting: Autially adalah platform sokongan pendidikan dan bukan pengganti diagnosis atau rawatan profesional. Sentiasa rujuk pakar untuk nasihat perubatan.' },

  // CTA Section
  'cta.headline1': { en: "Your child deserves the best start.", bm: 'Anak anda berhak mendapat permulaan terbaik.' },
  'cta.headline2': { en: 'Let us help.', bm: 'Biar kami membantu.' },
  'cta.subheadline': { en: "Start with a free screening or register your kindergarten for inclusive education today.", bm: 'Mulakan dengan saringan percuma atau daftarkan tadika anda untuk pendidikan inklusif hari ini.' },
  'cta.button.screen': { en: 'Screen My Child (Free)', bm: 'Saring Anak Saya (Percuma)' },
  'cta.button.register': { en: 'Register Inclusive Kindergarten', bm: 'Daftar Tadika Inklusif' },
  'cta.reassurance': { en: 'No credit card required • Cancel anytime', bm: 'Tiada kad kredit diperlukan • Batalkan bila-bila masa' },

  // Footer
  'footer.tagline': { en: 'Digital School & AI Support for Autism', bm: 'Sekolah Digital & Sokongan AI untuk Autisme' },
  'footer.privacy': { en: 'Privacy Policy', bm: 'Polisi Privasi' },
  'footer.terms': { en: 'Terms of Service', bm: 'Terma Perkhidmatan' },
  'footer.login': { en: 'Log In', bm: 'Log Masuk' },
  'footer.copyright': { en: 'All rights reserved.', bm: 'Hak cipta terpelihara.' },
  'footer.madeWith': { en: 'Made with 💚 for Malaysian & Southeast Asian families', bm: 'Dibuat dengan 💚 untuk keluarga Malaysia & Asia Tenggara' },
};

interface LandingLanguageContextType {
  language: LandingLanguage;
  setLanguage: (lang: LandingLanguage) => void;
  t: (key: string) => string;
}

const LandingLanguageContext = createContext<LandingLanguageContextType | undefined>(undefined);

export const LandingLanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LandingLanguage>(() => {
    // Check localStorage first, default to 'en' (English)
    const stored = localStorage.getItem('landing-language');
    return (stored === 'bm' || stored === 'en') ? stored : 'en';
  });

  useEffect(() => {
    localStorage.setItem('landing-language', language);
  }, [language]);

  const setLanguage = (lang: LandingLanguage) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    const translation = landingTranslations[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  return (
    <LandingLanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LandingLanguageContext.Provider>
  );
};

export const useLandingLanguage = () => {
  const context = useContext(LandingLanguageContext);
  if (!context) {
    throw new Error('useLandingLanguage must be used within a LandingLanguageProvider');
  }
  return context;
};
