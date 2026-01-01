import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'bm' | 'en';

interface Translations {
  [key: string]: {
    bm: string;
    en: string;
  };
}

// All app translations
export const translations: Translations = {
  // Navigation
  'nav.home': { bm: 'Laman Utama', en: 'Home' },
  'nav.mimi': { bm: 'Mimi', en: 'Mimi' },
  'nav.schedule': { bm: 'Jadual', en: 'Schedule' },
  'nav.logs': { bm: 'Log', en: 'Logs' },
  'nav.profile': { bm: 'Profil', en: 'Profile' },

  // Home
  'home.welcome': { bm: 'Ibu Ayah Hebat', en: 'Amazing Parent' },
  'home.encouragement': { bm: 'Anda sedang buat yang terbaik hari ini.', en: "You're doing your best today." },
  'home.tip.title': { bm: 'Tip Hari Ini daripada Mimi', en: "Mimi's Tip of the Day" },
  'home.mood.title': { bm: 'Mood Hari Ini', en: "Today's Mood" },
  'home.mood.none': { bm: 'Belum direkod', en: 'Not recorded yet' },
  'home.quickActions': { bm: 'Tindakan Pantas', en: 'Quick Actions' },
  'home.askMimi': { bm: 'Tanya Mimi', en: 'Ask Mimi' },
  'home.logMood': { bm: 'Log Mood', en: 'Log Mood' },
  'home.viewSchedule': { bm: 'Lihat Jadual', en: 'View Schedule' },

  // Mimi Chat
  'mimi.title': { bm: 'Berbual dengan Mimi', en: 'Chat with Mimi' },
  'mimi.subtitle': { bm: 'Rakan sokongan autisme anda', en: 'Your autism support companion' },
  'mimi.placeholder': { bm: 'Kongsi apa yang berlaku...', en: 'Share what\'s happening...' },
  'mimi.send': { bm: 'Hantar', en: 'Send' },
  'mimi.quickActions': { bm: 'Tindakan Pantas', en: 'Quick Actions' },
  'mimi.tantrum': { bm: 'Tantrum sekarang', en: 'Tantrum happening now' },
  'mimi.feeding': { bm: 'Masalah makan', en: 'Feeding issue' },
  'mimi.sleep': { bm: 'Masalah tidur', en: 'Sleep difficulty' },
  'mimi.sensory': { bm: 'Isu sensori', en: 'Sensory issue' },
  'mimi.credits': { bm: 'kredit hari ini', en: 'credits today' },
  'mimi.noCredits': { bm: 'Kredit habis untuk hari ini', en: 'No credits left today' },
  'mimi.upgrade': { bm: 'Naik Taraf untuk terus berbual', en: 'Upgrade to keep chatting' },
  'mimi.greeting': { bm: 'Hai! Saya Mimi, rakan sokongan anda. Bagaimana saya boleh bantu hari ini?', en: "Hi! I'm Mimi, your support companion. How can I help you today?" },
  'mimi.typing': { bm: 'Mimi sedang menaip...', en: 'Mimi is typing...' },

  // Schedule
  'schedule.title': { bm: 'Jadual Harian', en: 'Daily Schedule' },
  'schedule.today': { bm: 'Hari Ini', en: 'Today' },
  'schedule.addTask': { bm: 'Tambah Aktiviti', en: 'Add Activity' },
  'schedule.completed': { bm: 'Selesai', en: 'Completed' },
  'schedule.pending': { bm: 'Belum Selesai', en: 'Pending' },
  'schedule.noTasks': { bm: 'Tiada aktiviti untuk hari ini', en: 'No activities for today' },
  'schedule.school': { bm: 'Sekolah', en: 'School' },
  'schedule.therapy': { bm: 'Terapi', en: 'Therapy' },
  'schedule.meal': { bm: 'Makan', en: 'Meal' },
  'schedule.bath': { bm: 'Mandi', en: 'Bath' },
  'schedule.sleep': { bm: 'Tidur', en: 'Sleep' },
  'schedule.play': { bm: 'Bermain', en: 'Play' },

  // Logs
  'logs.title': { bm: 'Log Harian', en: 'Daily Logs' },
  'logs.mood': { bm: 'Mood', en: 'Mood' },
  'logs.behavior': { bm: 'Tingkah Laku', en: 'Behavior' },
  'logs.notes': { bm: 'Catatan', en: 'Notes' },
  'logs.addNote': { bm: 'Tambah catatan...', en: 'Add a note...' },
  'logs.save': { bm: 'Simpan', en: 'Save' },
  'logs.saved': { bm: 'Disimpan!', en: 'Saved!' },
  'logs.weekly': { bm: 'Ringkasan Mingguan', en: 'Weekly Summary' },
  'logs.daily': { bm: 'Log Harian', en: 'Daily Log' },
  'logs.excellent': { bm: 'Cemerlang', en: 'Excellent' },
  'logs.good': { bm: 'Baik', en: 'Good' },
  'logs.okay': { bm: 'Okay', en: 'Okay' },
  'logs.difficult': { bm: 'Sukar', en: 'Difficult' },
  'logs.veryDifficult': { bm: 'Sangat Sukar', en: 'Very Difficult' },

  // Profile
  'profile.title': { bm: 'Profil', en: 'Profile' },
  'profile.parent': { bm: 'Profil Ibu/Ayah', en: 'Parent Profile' },
  'profile.child': { bm: 'Profil Anak', en: 'Child Profile' },
  'profile.language': { bm: 'Bahasa', en: 'Language' },
  'profile.subscription': { bm: 'Langganan', en: 'Subscription' },
  'profile.settings': { bm: 'Tetapan', en: 'Settings' },
  'profile.logout': { bm: 'Log Keluar', en: 'Log Out' },
  'profile.credits': { bm: 'Kredit Mimi', en: 'Mimi Credits' },

  // Subscription
  'sub.title': { bm: 'Pilih Pelan Anda', en: 'Choose Your Plan' },
  'sub.subtitle': { bm: 'Sokongan yang anda perlukan, bila anda perlukan', en: 'Support when you need it, how you need it' },
  'sub.free': { bm: 'Percuma', en: 'Free' },
  'sub.freeName': { bm: 'Kenal Mimi', en: 'Meet Mimi' },
  'sub.freeDesc': { bm: 'Cuba ciri-ciri asas', en: 'Try basic features' },
  'sub.basic': { bm: 'Asas', en: 'Basic' },
  'sub.basicName': { bm: 'Mimi Basic', en: 'Mimi Basic' },
  'sub.basicDesc': { bm: 'Untuk kegunaan harian', en: 'For daily support' },
  'sub.expert': { bm: 'Pakar', en: 'Expert' },
  'sub.expertName': { bm: 'Mimi Expert', en: 'Mimi Expert' },
  'sub.expertDesc': { bm: 'Sokongan penuh profesional', en: 'Full professional support' },
  'sub.perMonth': { bm: '/ bulan', en: '/ month' },
  'sub.current': { bm: 'Pelan Semasa', en: 'Current Plan' },
  'sub.upgrade': { bm: 'Naik Taraf', en: 'Upgrade' },
  'sub.feature.credits3': { bm: '3 kredit Mimi sehari', en: '3 Mimi credits per day' },
  'sub.feature.scheduleBasic': { bm: 'Jadual asas (reset 24 jam)', en: 'Basic schedule (24h reset)' },
  'sub.feature.moodBasic': { bm: 'Log mood asas', en: 'Basic mood log' },
  'sub.feature.unlimited': { bm: 'Kredit Mimi tanpa had', en: 'Unlimited Mimi credits' },
  'sub.feature.scheduleSaved': { bm: 'Jadual disimpan', en: 'Saved schedules' },
  'sub.feature.fullLogs': { bm: 'Log penuh', en: 'Full logs' },
  'sub.feature.weeklySummary': { bm: 'Ringkasan mingguan AI', en: 'Weekly AI summary' },
  'sub.feature.sync': { bm: 'Segerak awan', en: 'Cloud sync' },
  'sub.feature.report': { bm: 'Laporan kemajuan AI (PDF)', en: 'AI progress report (PDF)' },
  'sub.feature.patterns': { bm: 'Corak tingkah laku', en: 'Behavioral patterns' },
  'sub.feature.priority': { bm: 'Respons AI keutamaan', en: 'Priority AI responses' },
  'sub.feature.community': { bm: 'Komuniti ibu bapa', en: 'Parent community' },

  // Common
  'common.loading': { bm: 'Memuatkan...', en: 'Loading...' },
  'common.error': { bm: 'Ralat berlaku', en: 'An error occurred' },
  'common.cancel': { bm: 'Batal', en: 'Cancel' },
  'common.confirm': { bm: 'Sahkan', en: 'Confirm' },
  'common.back': { bm: 'Kembali', en: 'Back' },
  'common.next': { bm: 'Seterusnya', en: 'Next' },
  'common.done': { bm: 'Selesai', en: 'Done' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('autiAlly-language');
    return (saved as Language) || 'bm';
  });

  useEffect(() => {
    localStorage.setItem('autiAlly-language', language);
  }, [language]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
