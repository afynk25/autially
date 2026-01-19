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
  'sub.expertPlus': { bm: 'Pakar Plus', en: 'Expert Plus' },
  'sub.expertPlusName': { bm: 'Mimi Expert Plus', en: 'Mimi Expert Plus' },
  'sub.expertPlusDesc': { bm: 'Analisis visual & respons mendalam', en: 'Visual analysis & deeper responses' },
  'sub.expertPlusHelper': { bm: 'Sokongan lengkap dengan muat naik gambar dan video.', en: 'Complete support with image and video uploads.' },
  'sub.perMonth': { bm: '/ bulan', en: '/ month' },
  'sub.current': { bm: 'Pelan Semasa', en: 'Current Plan' },
  'sub.upgrade': { bm: 'Naik Taraf', en: 'Upgrade' },
  'sub.popular': { bm: 'PALING POPULAR', en: 'MOST POPULAR' },
  'sub.bestValue': { bm: 'NILAI TERBAIK', en: 'BEST VALUE' },
  'sub.tryFree': { bm: 'Cuba Percuma', en: 'Try Free' },
  'sub.upgradeBasic': { bm: 'Naik Taraf ke Mimi Basic', en: 'Upgrade to Mimi Basic' },
  'sub.unlockExpert': { bm: 'Buka Akses Mimi Expert', en: 'Unlock Mimi Expert' },
  'sub.unlockExpertPlus': { bm: 'Buka Akses Expert Plus', en: 'Unlock Expert Plus' },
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
  // Expert Plus plan features
  'sub.feature.expertPlusAll': { bm: 'Semua ciri Mimi Expert', en: 'All Mimi Expert features' },
  'sub.feature.imageUpload': { bm: 'Muat naik gambar situasi', en: 'Situation image upload' },
  'sub.feature.videoUpload': { bm: 'Muat naik video pendek', en: 'Short video upload' },
  'sub.feature.situationAnalysis': { bm: 'Analisis situasi mendalam', en: 'Situation-based analysis' },
  'sub.feature.structuredResponse': { bm: 'Respons berstruktur lengkap', en: 'Complete structured responses' },
  'sub.feature.longerResponses': { bm: 'Respons lebih panjang & empati', en: 'Longer & more empathetic responses' },
  // Safety disclaimer
  'sub.safety.title': { bm: 'Keselamatan Anak Adalah Keutamaan', en: 'Child Safety is Our Priority' },
  'sub.safety.desc': { bm: 'Mimi boleh membantu memberi panduan awal dan langkah segera. Untuk situasi seperti sawan, kecederaan serius, atau perubahan mendadak, sila dapatkan bantuan doktor atau hospital dengan segera.', en: 'Mimi can help provide early guidance and immediate steps. For situations like seizures, serious injuries, or sudden changes, please seek medical help immediately.' },

  // Fair Pricing - Gentle copy
  'sub.fairPricing.title': { bm: 'Harga Saksama', en: 'Fair Pricing' },
  'sub.fairPricing.adjusted': { bm: 'Harga diselaraskan untuk negara anda supaya AutiAlly kekal mudah diakses.', en: 'Price adjusted for your country to keep AutiAlly accessible.' },
  'sub.fairPricing.whyTitle': { bm: 'Harga Saksama', en: 'Fair Pricing' },
  'sub.fairPricing.whyDesc': { bm: 'AutiAlly menggunakan tahap pendapatan Bank Dunia untuk menyesuaikan harga secara adil di seluruh negara. Ini membantu semua keluarga mendapat sokongan tanpa menjejaskan kualiti.', en: 'AutiAlly uses World Bank income levels to adjust prices fairly across countries. This helps families everywhere access support without compromising quality.' },
  'sub.fairPricing.whyLink': { bm: 'Mengapa harga ini?', en: 'Why this price?' },
  'sub.fairPricing.countryUpdated': { bm: 'Harga dikemaskini untuk', en: 'Prices updated for' },
  'sub.fairPricing.qualityNote': { bm: 'Bahasa dan tetapan lokasi tidak menjejaskan kualiti sokongan.', en: 'Language and location settings never affect the quality of care.' },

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

  // Help & FAQ
  'help.title': { bm: 'Pusat Bantuan AutiAlly', en: 'AutiAlly Help Center' },
  'help.subtitle': { bm: 'Kami di sini untuk menyokong anda, satu langkah pada satu masa.', en: "We're here to support you, one step at a time." },
  'help.searchPlaceholder': { bm: 'Cari soalan...', en: 'Search questions...' },
  'help.wasHelpful': { bm: 'Adakah ini membantu?', en: 'Was this helpful?' },
  'help.noResults': { bm: 'Tiada hasil dijumpai. Cuba cari dengan kata kunci lain.', en: 'No results found. Try searching with different keywords.' },
  'help.needMoreHelp': { bm: 'Perlukan bantuan lanjut?', en: 'Need more help?' },
  'help.emailUs': { bm: 'Emel Kami', en: 'Email Us' },
  'help.notBothering': { bm: 'Kami akan cuba membantu secepat mungkin. Anda tidak menyusahkan kami.', en: "We'll try to help as soon as possible. You're not bothering us." },

  // Help Categories
  'help.category.gettingStarted': { bm: 'Bermula', en: 'Getting Started' },
  'help.category.usingMimi': { bm: 'Menggunakan Mimi', en: 'Using Mimi' },
  'help.category.modulesFeatures': { bm: 'Modul & Ciri', en: 'Modules & Features' },
  'help.category.subscriptionBilling': { bm: 'Langganan & Bil', en: 'Subscription & Billing' },
  'help.category.privacySafety': { bm: 'Privasi & Keselamatan', en: 'Privacy & Safety' },
  'help.category.technicalIssues': { bm: 'Isu Teknikal', en: 'Technical Issues' },
  'help.category.contactSupport': { bm: 'Hubungi Sokongan', en: 'Contact Support' },

  // FAQ - Getting Started
  'help.faq.whatIsAutiAlly.q': { bm: 'Apakah AutiAlly ini?', en: 'What is AutiAlly?' },
  'help.faq.whatIsAutiAlly.a': { bm: 'AutiAlly ialah teman sokongan harian untuk ibu bapa yang membesarkan anak dengan autisme, kelewatan pertuturan, cabaran sensori, atau ADHD. Ia membantu rutin harian di rumah dengan pendekatan yang tenang dan empati.', en: 'AutiAlly is a daily support companion for parents raising children with autism, speech delays, sensory challenges, or ADHD. It helps with home routines using a calm and empathetic approach.' },
  'help.faq.replaceDoctor.q': { bm: 'Adakah AutiAlly menggantikan doktor atau terapi?', en: 'Does AutiAlly replace doctors or therapy?' },
  'help.faq.replaceDoctor.a': { bm: 'Tidak. AutiAlly bukan alat perubatan dan tidak membuat diagnosis. Ia direka untuk menyokong ibu bapa di rumah, bukan menggantikan nasihat profesional.', en: 'No. AutiAlly is not a medical tool and does not make diagnoses. It is designed to support parents at home, not replace professional advice.' },

  // FAQ - Using Mimi
  'help.faq.whoIsMimi.q': { bm: 'Siapakah Mimi?', en: 'Who is Mimi?' },
  'help.faq.whoIsMimi.a': { bm: 'Mimi ialah pembantu sokongan dalam AutiAlly. Mimi memberi panduan lembut, idea rutin, dan sokongan emosi untuk ibu bapa — bukan untuk menilai atau menghakimi.', en: 'Mimi is the support assistant in AutiAlly. Mimi provides gentle guidance, routine ideas, and emotional support for parents — without judging or evaluating.' },
  'help.faq.mimiTalkChild.q': { bm: 'Adakah Mimi bercakap dengan anak saya?', en: 'Does Mimi talk to my child?' },
  'help.faq.mimiTalkChild.a': { bm: 'Tidak. Mimi direka untuk menyokong ibu bapa. Semua aktiviti bersama anak perlu dipantau dan dibimbing oleh ibu bapa.', en: 'No. Mimi is designed to support parents. All activities with children should be supervised and guided by parents.' },

  // FAQ - Modules & Features
  'help.faq.availableModules.q': { bm: 'Apakah modul yang tersedia?', en: 'What modules are available?' },
  'help.faq.availableModules.a': { bm: 'AutiAlly menawarkan modul seperti:\n• Pertuturan\n• Sensori\n• Fokus & ADHD\n\nSetiap modul direka dalam sesi pendek dan mudah diikuti.', en: 'AutiAlly offers modules such as:\n• Speech\n• Sensory\n• Focus & ADHD\n\nEach module is designed in short, easy-to-follow sessions.' },
  'help.faq.audioRequired.q': { bm: 'Adakah audio wajib dimainkan?', en: 'Is audio required?' },
  'help.faq.audioRequired.a': { bm: 'Tidak. Semua audio adalah pilihan. Anda boleh main, henti, atau senyapkan audio pada bila-bila masa.', en: 'No. All audio is optional. You can play, pause, or mute audio at any time.' },

  // FAQ - Subscription & Billing
  'help.faq.freeVsExpert.q': { bm: 'Apakah perbezaan akaun Free dan Mimi Expert?', en: 'What is the difference between Free and Mimi Expert accounts?' },
  'help.faq.freeVsExpert.a': { bm: 'Akaun Free menggunakan kredit harian.\nMimi Expert memberi Akses Tanpa Had kepada semua modul dan sokongan.', en: 'Free accounts use daily credits.\nMimi Expert provides Unlimited Access to all modules and support.' },
  'help.faq.autoRenew.q': { bm: 'Adakah langganan diperbaharui secara automatik?', en: 'Does the subscription auto-renew?' },
  'help.faq.autoRenew.a': { bm: 'Ya, melainkan anda membatalkannya. Anda akan menerima peringatan sebelum tamat tempoh.', en: 'Yes, unless you cancel it. You will receive a reminder before the expiry date.' },
  'help.faq.dataLost.q': { bm: 'Jika langganan tamat, adakah data saya hilang?', en: 'If my subscription expires, will I lose my data?' },
  'help.faq.dataLost.a': { bm: 'Tidak. Semua data anda disimpan dengan selamat walaupun akaun kembali ke versi Free.', en: 'No. All your data is safely stored even when your account reverts to the Free version.' },

  // FAQ - Privacy & Safety
  'help.faq.dataSecure.q': { bm: 'Adakah data anak saya selamat?', en: "Is my child's data secure?" },
  'help.faq.dataSecure.a': { bm: 'Ya. AutiAlly menghormati privasi keluarga dan tidak berkongsi data peribadi dengan pihak ketiga.', en: 'Yes. AutiAlly respects family privacy and does not share personal data with third parties.' },
  'help.faq.ethicsCompliant.q': { bm: 'Adakah AutiAlly patuh etika?', en: 'Is AutiAlly ethics compliant?' },
  'help.faq.ethicsCompliant.a': { bm: 'Ya. AutiAlly menghormati neurodiversiti, tidak menghakimi, dan mengutamakan keselamatan emosi keluarga.', en: 'Yes. AutiAlly respects neurodiversity, is non-judgmental, and prioritizes the emotional safety of families.' },

  // FAQ - Technical Issues
  'help.faq.audioNotWorking.q': { bm: 'Audio tidak berbunyi. Apa perlu saya buat?', en: "Audio isn't working. What should I do?" },
  'help.faq.audioNotWorking.a': { bm: 'Cuba:\n• Pastikan telefon tidak dalam mod senyap\n• Tingkatkan volume media\n• Tekan sekali lagi jika audio tidak bermula\n\nJika masalah berterusan, hubungi sokongan kami.', en: "Try:\n• Make sure your phone isn't on silent mode\n• Increase media volume\n• Tap again if audio doesn't start\n\nIf the problem persists, contact our support." },
  'help.faq.appNotUpdated.q': { bm: 'Aplikasi tidak dikemas kini.', en: 'The app is not updated.' },
  'help.faq.appNotUpdated.a': { bm: 'Log keluar dan masuk semula, atau pastikan anda menggunakan versi aplikasi terkini.', en: 'Log out and log back in, or make sure you are using the latest version of the app.' },

  // FAQ - Contact Support
  'help.faq.howToContact.q': { bm: 'Bagaimana saya boleh menghubungi sokongan?', en: 'How can I contact support?' },
  'help.faq.howToContact.a': { bm: 'Anda boleh menghubungi kami melalui emel di spport.autially@gmail.com. Kami akan cuba membalas secepat mungkin dengan penuh hormat dan empati.', en: 'You can reach us via email at spport.autially@gmail.com. We will try to respond as soon as possible with respect and empathy.' },

  // Guided Tour
  'profile.guidedTour': { bm: 'Panduan Ringkas AutiAlly', en: 'AutiAlly Quick Guide' },
  'profile.guidedTour.desc': { bm: 'Pelajari cara menggunakan AutiAlly', en: 'Learn how to use AutiAlly' },
  'help.howToUse': { bm: 'Cara Menggunakan AutiAlly', en: 'How to Use AutiAlly' },
  'help.startGuide': { bm: 'Mula Panduan', en: 'Start Guide' },
  'help.guideDesc': { bm: 'Panduan langkah demi langkah untuk memahami AutiAlly', en: 'Step-by-step guide to understanding AutiAlly' },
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
    // Default to English for all users (unless previously saved as BM)
    return (saved as Language) || 'en';
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasLoadedFromFirestore, setHasLoadedFromFirestore] = useState(false);

  // Load language preference from Firestore when user logs in
  // Auto-suggest BM for Malaysia users on first detection
  useEffect(() => {
    const loadLanguageFromFirestore = async () => {
      if (!authUser?.uid || hasLoadedFromFirestore) return;

      try {
        const docRef = doc(db, 'profiles', authUser.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          const firestoreLanguage = data.language as Language | undefined;
          const userCountry = data.country as string | undefined;
          
          if (firestoreLanguage && (firestoreLanguage === 'bm' || firestoreLanguage === 'en')) {
            // User has a saved language preference - respect it
            setLanguageState(firestoreLanguage);
            localStorage.setItem('autiAlly-language', firestoreLanguage);
          } else if (!firestoreLanguage && userCountry === 'MY') {
            // First time user from Malaysia - auto-set to BM
            setLanguageState('bm');
            localStorage.setItem('autiAlly-language', 'bm');
            // Save to Firestore
            await updateDoc(docRef, {
              language: 'bm',
              updatedAt: serverTimestamp(),
            });
          }
          // For non-MY users without language preference, keep English default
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
