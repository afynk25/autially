/**
 * AutiAlly Support Configuration
 * Single source of truth for customer support contact information
 */

export const SUPPORT_EMAIL = "spport.autially@gmail.com";

export const SUPPORT_COPY = {
  en: {
    needHelp: "Need help or something doesn't feel right?",
    reachUs: `Reach us at ${SUPPORT_EMAIL} — we're here to support you.`,
    contactUs: `Contact ${SUPPORT_EMAIL}`,
    persistentIssue: `If the problem persists, please contact ${SUPPORT_EMAIL}`,
    reportQuestions: `Questions about this report? Contact ${SUPPORT_EMAIL}`,
  },
  bm: {
    needHelp: "Perlukan bantuan atau ada perkara yang mengelirukan?",
    reachUs: `Hubungi kami di ${SUPPORT_EMAIL} — kami sedia membantu.`,
    contactUs: `Hubungi ${SUPPORT_EMAIL}`,
    persistentIssue: `Jika masalah berterusan, sila hubungi ${SUPPORT_EMAIL}`,
    reportQuestions: `Soalan tentang laporan ini? Hubungi ${SUPPORT_EMAIL}`,
  },
};

export const getSupportCopy = (language: 'en' | 'bm') => SUPPORT_COPY[language];
