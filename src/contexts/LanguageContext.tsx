import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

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
  'nav.games': { bm: 'Permainan', en: 'Games' },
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
  'mimi.subtitle': { bm: 'Rakan sokongan anda yang memahami', en: 'Your supportive companion' },
  'mimi.placeholder': { bm: 'Kongsi apa yang berlaku...', en: 'Share what\'s on your mind...' },
  'mimi.send': { bm: 'Hantar', en: 'Send' },
  'mimi.quickActions': { bm: 'Pilih untuk bermula', en: 'Choose to start' },
  'mimi.tantrum': { bm: 'Anak sedang tantrum', en: 'Tantrum happening' },
  'mimi.feeding': { bm: 'Isu makan', en: 'Eating challenges' },
  'mimi.sleep': { bm: 'Sukar tidur', en: 'Sleep challenges' },
  'mimi.sensory': { bm: 'Keperluan sensori', en: 'Sensory needs' },
  'mimi.credits': { bm: 'kredit hari ini', en: 'credits today' },
  'mimi.noCredits': { bm: 'Kredit habis untuk hari ini', en: 'Credits used for today' },
  'mimi.upgrade': { bm: 'Naik taraf untuk sokongan lanjut', en: 'Upgrade for continued support' },
  'mimi.greeting': { bm: 'Hai! Saya Mimi, rakan sokongan anda. Saya di sini untuk membantu. Apa yang sedang berlaku hari ini?', en: "Hi! I'm Mimi, your support companion. I'm here to help. What's happening today?" },
  'mimi.typing': { bm: 'Mimi sedang menaip...', en: 'Mimi is thinking...' },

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
  'profile.help': { bm: 'Bantuan & Sokongan', en: 'Help & Support' },
  'profile.logout': { bm: 'Log Keluar', en: 'Log Out' },
  'profile.credits': { bm: 'Kredit Mimi', en: 'Mimi Credits' },

  // Subscription
  'sub.title': { bm: 'Pilih Pelan Anda', en: 'Choose Your Plan' },
  'sub.subtitle': { bm: 'Sokongan tenang untuk perjalanan keibubapaan anda', en: 'Calm support for your parenting journey' },
  'sub.free': { bm: 'Percuma', en: 'Free' },
  'sub.freeName': { bm: 'Kenal Mimi', en: 'Meet Mimi' },
  'sub.freeDesc': { bm: 'Untuk ibu bapa yang baru bermula', en: 'For first-time parents' },
  'sub.freeHelper': { bm: 'Sesuai untuk mula memahami keperluan anak anda.', en: 'Perfect to start understanding your child\'s needs.' },
  'sub.basic': { bm: 'Asas', en: 'Basic' },
  'sub.basicName': { bm: 'Mimi Basic', en: 'Mimi Basic' },
  'sub.basicDesc': { bm: 'Panduan harian & sokongan rutin', en: 'Daily guidance & routine support' },
  'sub.basicHelper': { bm: 'Sokongan harian yang seimbang dan mampu milik.', en: 'Balanced and affordable daily support.' },
  'sub.expert': { bm: 'Pakar', en: 'Expert' },
  'sub.expertName': { bm: 'Mimi Expert', en: 'Mimi Expert' },
  'sub.expertDesc': { bm: 'Pandangan mendalam untuk ibu bapa', en: 'Deeper insights for parents' },
  'sub.expertHelper': { bm: 'Digunakan sebagai sokongan, bukan pengganti doktor atau terapis.', en: 'Used as support, not a replacement for doctors or therapists.' },
  'sub.perMonth': { bm: '/ bulan', en: '/ month' },
  'sub.current': { bm: 'Pelan Semasa', en: 'Current Plan' },
  'sub.upgrade': { bm: 'Naik Taraf', en: 'Upgrade' },
  'sub.popular': { bm: 'PALING POPULAR', en: 'MOST POPULAR' },
  'sub.bestValue': { bm: 'NILAI TERBAIK', en: 'BEST VALUE' },
  'sub.tryFree': { bm: 'Cuba Percuma', en: 'Try Free' },
  'sub.upgradeBasic': { bm: 'Naik Taraf ke Mimi Basic', en: 'Upgrade to Mimi Basic' },
  'sub.unlockExpert': { bm: 'Buka Akses Mimi Expert', en: 'Unlock Mimi Expert' },
  // Free plan features
  'sub.feature.credits3': { bm: '3 kredit AI sehari', en: '3 AI credits per day' },
  'sub.feature.basicTips': { bm: 'Tips tingkah laku & pendidikan asas', en: 'Basic behaviour & education tips' },
  'sub.feature.games': { bm: 'Permainan autism-friendly dengan bunyi', en: 'Autism-friendly games with sound' },
  'sub.feature.emergencyGuide': { bm: 'Panduan kecemasan awal', en: 'Early emergency guidance' },
  'sub.feature.noReports': { bm: 'Tiada laporan atau sejarah', en: 'No reports or history' },
  // Basic plan features
  'sub.feature.credits20': { bm: '20 kredit AI sehari', en: '20 AI credits per day' },
  'sub.feature.dailyGuidance': { bm: 'Tips tingkah laku, rutin & sensori', en: 'Behaviour, routine & sensory tips' },
  'sub.feature.weeklySummary': { bm: 'Ringkasan mingguan ringkas', en: 'Weekly short summaries' },
  'sub.feature.bilingualAI': { bm: 'AI dwibahasa (BM 🇲🇾 & EN 🇬🇧)', en: 'Bilingual AI (BM 🇲🇾 & EN 🇬🇧)' },
  'sub.feature.safeDiscussion': { bm: 'Perbincangan perubatan selamat', en: 'Safe medical discussion' },
  // Expert plan features
  'sub.feature.chatUnlimited': { bm: 'Perbualan AI tanpa had', en: 'Unlimited AI conversations' },
  'sub.feature.pdfReports': { bm: 'Laporan PDF mingguan & bulanan', en: 'Weekly & monthly PDF reports' },
  'sub.feature.patternInsights': { bm: 'Pandangan corak tingkah laku', en: 'Behaviour pattern insights' },
  'sub.feature.therapyAligned': { bm: 'Cadangan sejajar terapi', en: 'Therapy-aligned suggestions' },
  'sub.feature.cloudSync': { bm: 'Sejarah penuh & sinkronisasi awan', en: 'Full history & cloud sync' },
  'sub.feature.priority': { bm: 'Respons AI keutamaan', en: 'Priority AI responses' },
  // Safety disclaimer
  'sub.safety.title': { bm: 'Keselamatan Anak Adalah Keutamaan', en: 'Child Safety is Our Priority' },
  'sub.safety.desc': { bm: 'Mimi boleh membantu memberi panduan awal dan langkah segera. Untuk situasi seperti sawan, kecederaan serius, atau perubahan mendadak, sila dapatkan bantuan doktor atau hospital dengan segera.', en: 'Mimi can help provide early guidance and immediate steps. For situations like seizures, serious injuries, or sudden changes, please seek medical help immediately.' },

  // Testimonials - Investor Ready
  'testimonial.title': { bm: 'Apa Kata Ibu Bapa', en: 'What Parents Say' },
  'testimonial.subtitle': { bm: 'Pengalaman sebenar daripada keluarga Malaysia', en: 'Real experiences from Malaysian families' },
  // Testimonial 1 - Working mother
  'testimonial.persona1': { bm: 'Ibu bekerja, Selangor', en: 'Working mother, Selangor' },
  'testimonial.problem1': { bm: 'Sebelum ini saya keliru bila anak tantrum.', en: 'Before this, I felt lost when my child had tantrums.' },
  'testimonial.outcome1': { bm: 'AutiAlly bantu saya faham punca dan bertindak lebih tenang. Saya sanggup bayar kerana ia jimat masa dan emosi.', en: 'AutiAlly helps me understand the triggers and respond calmly. I\'m willing to pay because it saves time and emotional energy.' },
  // Testimonial 2 - Father
  'testimonial.persona2': { bm: 'Ayah kepada anak autistik (6 tahun), KL', en: 'Father of autistic child (6 y/o), KL' },
  'testimonial.problem2': { bm: 'Sukar cari maklumat yang boleh dipercayai dalam Bahasa Melayu.', en: 'Hard to find reliable information in Bahasa Melayu.' },
  'testimonial.outcome2': { bm: 'AutiAlly beri panduan berstruktur ketika situasi tertekan. Bukan sekadar nasihat — ia sokongan keputusan. Sebab itu saya naik taraf.', en: 'AutiAlly gives structured guidance during stressful moments. It\'s not just advice — it\'s decision support. That\'s why I upgraded.' },
  // Testimonial 3 - Caregiver
  'testimonial.persona3': { bm: 'Pengasuh, Johor', en: 'Caregiver, Johor' },
  'testimonial.problem3': { bm: 'Burnout menjaga anak istimewa tanpa bantuan.', en: 'Burnout from caring for a special needs child alone.' },
  'testimonial.outcome3': { bm: 'Laporan mingguan bantu saya pantau kemajuan dan rasa lebih yakin dalam keputusan harian.', en: 'Weekly reports help me track progress and feel more confident in daily decisions.' },
  // Subscription tags
  'testimonial.tag.basic': { bm: 'Naik taraf ke Mimi Basic', en: 'Upgraded to Mimi Basic' },
  'testimonial.tag.expert': { bm: 'Guna Mimi Expert untuk laporan', en: 'Using Mimi Expert for reports' },
  'testimonial.tag.ongoing': { bm: 'Melanggan untuk sokongan berterusan', en: 'Subscribed for ongoing support' },
  // Micro-metric
  'testimonial.metric': { bm: 'Ibu bapa melaporkan keyakinan lebih tinggi dalam keputusan harian.', en: 'Parents report higher confidence in daily decision-making.' },

  // Legacy keys for compatibility
  'sub.feature.introSupport': { bm: 'Sokongan pengenalan', en: 'Introductory support' },
  'sub.feature.gentleResponses': { bm: 'Respons ringkas & lembut', en: 'Short, gentle responses' },
  'sub.feature.practicalSupportive': { bm: 'Respons praktikal & menyokong', en: 'Practical & supportive responses' },
  'sub.feature.weeklyReport': { bm: 'Laporan AI mingguan', en: 'Weekly AI report' },
  'sub.feature.pdfExport': { bm: 'Eksport PDF', en: 'PDF export' },
  'sub.feature.deeperExplanations': { bm: 'Penjelasan mendalam', en: 'Deeper explanations' },
  'sub.feature.professionalInsights': { bm: 'Pandangan profesional', en: 'Professional insights' },
  'sub.feature.basicGuidance': { bm: 'Panduan asas', en: 'Basic guidance' },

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
  isSyncing: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user: authUser } = useAuth();
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('autiAlly-language');
    return (saved as Language) || 'bm';
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasLoadedFromFirestore, setHasLoadedFromFirestore] = useState(false);

  // Load language preference from Firestore when user logs in
  useEffect(() => {
    const loadLanguageFromFirestore = async () => {
      if (!authUser?.uid || hasLoadedFromFirestore) return;

      try {
        const docRef = doc(db, 'profiles', authUser.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          const firestoreLanguage = data.language as Language | undefined;
          
          if (firestoreLanguage && (firestoreLanguage === 'bm' || firestoreLanguage === 'en')) {
            setLanguageState(firestoreLanguage);
            localStorage.setItem('autiAlly-language', firestoreLanguage);
          }
        }
        setHasLoadedFromFirestore(true);
      } catch (err) {
        console.error('Error loading language from Firestore:', err);
        setHasLoadedFromFirestore(true);
      }
    };

    loadLanguageFromFirestore();
  }, [authUser?.uid, hasLoadedFromFirestore]);

  // Reset load state when user logs out
  useEffect(() => {
    if (!authUser) {
      setHasLoadedFromFirestore(false);
    }
  }, [authUser]);

  // Sync language to Firestore
  const syncLanguageToFirestore = useCallback(async (lang: Language) => {
    if (!authUser?.uid) return;

    try {
      setIsSyncing(true);
      const docRef = doc(db, 'profiles', authUser.uid);
      await updateDoc(docRef, {
        language: lang,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error syncing language to Firestore:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [authUser?.uid]);

  // Set language both locally and in Firestore
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('autiAlly-language', lang);
    
    // Sync to Firestore if logged in
    if (authUser?.uid) {
      syncLanguageToFirestore(lang);
    }
  }, [authUser?.uid, syncLanguageToFirestore]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isSyncing }}>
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
