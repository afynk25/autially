import { EducationalContent } from '@/components/modules/EducationalArticle';

// ============================================================
// EDUCATIONAL MODULES DATA
// Following AutiAlly's content structure for parent education
// ============================================================

export const educationalModules: EducationalContent[] = [
  // ============================================================
  // SPEECH & COMMUNICATION MODULES
  // ============================================================
  {
    id: 'understanding-speech-delays',
    moduleId: 'speech',
    level: 'beginner',
    title: {
      bm: 'Memahami Kelewatan Pertuturan',
      en: 'Understanding Speech Delays',
    },
    summary: {
      bm: 'Panduan lembut untuk memahami mengapa sesetengah kanak-kanak memerlukan masa lebih lama untuk bercakap, dan bagaimana anda boleh menyokong mereka.',
      en: 'A gentle guide to understanding why some children take longer to speak, and how you can support them.',
    },
    gentleOpening: {
      bm: 'Setiap kanak-kanak berkembang dengan caranya sendiri. Jika anak anda belum bercakap seperti rakan sebayanya, ia tidak bermakna ada yang salah. Anda melakukan yang terbaik dengan hadir untuk mereka setiap hari.',
      en: "Every child develops in their own way. If your child isn't speaking like their peers yet, it doesn't mean something is wrong. You're doing your best by being present for them every day.",
    },
    coreExplanation: {
      bm: `Kelewatan pertuturan berlaku apabila kanak-kanak memerlukan masa lebih lama untuk mula bercakap atau membina ayat berbanding dengan kanak-kanak seusia mereka.

Ini adalah perkara biasa dan boleh disebabkan oleh pelbagai faktor:
• Perbezaan perkembangan semula jadi
• Pendedahan kepada pelbagai bahasa di rumah
• Fokus kepada kemahiran lain terlebih dahulu (seperti berjalan)
• Keperluan sokongan tambahan dalam pemprosesan bahasa

Ramai kanak-kanak yang lambat bercakap akhirnya berkomunikasi dengan baik. Proses ini memerlukan kesabaran dan sokongan yang berterusan.`,
      en: `Speech delay happens when a child takes longer to start talking or form sentences compared to children of the same age.

This is common and can be caused by various factors:
• Natural developmental differences
• Exposure to multiple languages at home
• Focus on other skills first (like walking)
• Need for additional support in language processing

Many late talkers eventually communicate well. This process requires patience and consistent support.`,
    },
    realLifeExample: {
      bm: 'Ahmad, 3 tahun, masih belum menggunakan ayat penuh. Ibunya berasa risau apabila melihat anak jiran yang sebaya sudah bercakap dengan lancar. Namun, selepas memahami bahawa Ahmad berkomunikasi dengan baik melalui isyarat dan sentiasa faham arahan, ibunya mula fokus kepada kekuatannya. Dengan latihan harian yang santai, Ahmad mula menggunakan lebih banyak perkataan dalam keadaan yang selesa.',
      en: "Ahmad, age 3, wasn't using full sentences yet. His mother felt worried when she saw the neighbor's child of the same age speaking fluently. However, after understanding that Ahmad communicated well through gestures and always understood instructions, his mother started focusing on his strengths. With relaxed daily practice, Ahmad began using more words in comfortable situations.",
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Bercakap dengan anak anda dengan kerap menggunakan ayat pendek dan jelas.',
        'Narasikan aktiviti harian: "Mama sedang basuh pinggan. Air basah!"',
        'Beri masa untuk anak menjawab — jangan tergesa-gesa.',
        'Puji setiap usaha komunikasi, walaupun hanya bunyi atau isyarat.',
        'Baca buku bersama setiap hari, walaupun hanya 5 minit.',
      ],
      en: [
        'Talk to your child frequently using short, clear sentences.',
        'Narrate daily activities: "Mama is washing dishes. Water is wet!"',
        'Give your child time to respond — don\'t rush.',
        'Praise every communication attempt, even just sounds or gestures.',
        'Read books together daily, even if just for 5 minutes.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Memaksa anak bercakap dengan arahan "Cakap!" berulang kali.',
        'Membandingkan anak dengan adik-beradik atau kanak-kanak lain di hadapan mereka.',
        'Mengabaikan percubaan komunikasi bukan-verbal mereka.',
        'Berasa bersalah — kelewatan pertuturan bukan kesalahan sesiapa.',
      ],
      en: [
        'Forcing your child to speak with repeated "Say it!" commands.',
        'Comparing your child with siblings or other children in front of them.',
        'Ignoring their non-verbal communication attempts.',
        'Feeling guilty — speech delay is not anyone\'s fault.',
      ],
    },
    emotionalValidation: {
      bm: 'Menjadi ibu bapa kepada anak dengan keperluan unik memerlukan kekuatan yang luar biasa. Anda tidak bersendirian dalam perjalanan ini. Setiap langkah kecil yang anda ambil adalah bermakna.',
      en: "Being a parent to a child with unique needs requires extraordinary strength. You're not alone in this journey. Every small step you take is meaningful.",
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika anda mempunyai kebimbangan tentang perkembangan anak anda, sila rujuk kepada pakar pediatrik atau ahli terapi pertuturan yang bertauliah.',
      en: 'This content is for educational purposes only and is not medical advice. If you have concerns about your child\'s development, please consult a qualified pediatrician or speech therapist.',
    },
    suggestedFollowUp: [
      {
        id: 'daily-speech-activities',
        title: {
          bm: 'Aktiviti Pertuturan Harian di Rumah',
          en: 'Daily Speech Activities at Home',
        },
      },
      {
        id: 'communication-beyond-words',
        title: {
          bm: 'Komunikasi Tanpa Kata-kata',
          en: 'Communication Beyond Words',
        },
      },
      {
        id: 'when-to-seek-help',
        title: {
          bm: 'Bila Perlu Mendapatkan Bantuan Profesional',
          en: 'When to Seek Professional Help',
        },
      },
    ],
  },

  // ============================================================
  // SENSORY REGULATION MODULES
  // ============================================================
  {
    id: 'understanding-sensory-needs',
    moduleId: 'sensory',
    level: 'beginner',
    title: {
      bm: 'Memahami Keperluan Sensori Anak',
      en: 'Understanding Your Child\'s Sensory Needs',
    },
    summary: {
      bm: 'Pelajari bagaimana kanak-kanak mengalami dunia melalui deria mereka, dan cara menyokong mereka apabila sesuatu terasa terlalu banyak — atau terlalu sedikit.',
      en: 'Learn how children experience the world through their senses, and how to support them when things feel too much — or too little.',
    },
    gentleOpening: {
      bm: 'Apabila anak anda menutup telinga di tempat bising atau enggan memakai baju tertentu, mereka memberitahu anda sesuatu yang penting. Anda sudah melakukan perkara yang betul dengan cuba memahami.',
      en: "When your child covers their ears in noisy places or refuses to wear certain clothes, they're telling you something important. You're already doing the right thing by trying to understand.",
    },
    coreExplanation: {
      bm: `Setiap orang memproses maklumat sensori dengan cara yang berbeza. Sesetengah kanak-kanak mungkin lebih sensitif (hypersensitive) atau kurang sensitif (hyposensitive) kepada:

• Bunyi — muzik kuat, kipas, bunyi blender
• Sentuhan — tekstur pakaian, pelukan, tag baju
• Cahaya — lampu terang, matahari
• Pergerakan — hayunan, pusingan
• Bau dan rasa — makanan tertentu, produk pembersih

Ini bukan tingkah laku "memilih" atau "degil" — ini adalah cara sistem saraf mereka berfungsi. Dengan memahami corak sensori anak anda, anda boleh mewujudkan persekitaran yang lebih selesa untuk mereka.`,
      en: `Everyone processes sensory information differently. Some children may be more sensitive (hypersensitive) or less sensitive (hyposensitive) to:

• Sounds — loud music, fans, blender noise
• Touch — clothing textures, hugs, clothing tags
• Light — bright lights, sunlight
• Movement — swinging, spinning
• Smell and taste — certain foods, cleaning products

This isn't "picky" or "stubborn" behavior — it's how their nervous system works. By understanding your child's sensory patterns, you can create a more comfortable environment for them.`,
    },
    realLifeExample: {
      bm: 'Di pasar raya, Aisyah, 5 tahun, tiba-tiba menangis dan menutup telinganya. Sebelum ini, ibunya fikir Aisyah sedang tantrum. Selepas memahami keperluan sensori, ibunya sedar bahawa gabungan bunyi pengumuman, cahaya terang, dan ramai orang adalah terlalu banyak untuk Aisyah. Sekarang, mereka berbelanja pada waktu yang lebih sunyi, dan Aisyah memakai fon telinga peredam bunyi. Pengalaman membeli-belah menjadi lebih tenang untuk semua.',
      en: "In the supermarket, Aisyah, age 5, suddenly cried and covered her ears. Before, her mother thought Aisyah was having a tantrum. After understanding sensory needs, her mother realized that the combination of announcement sounds, bright lights, and many people was too much for Aisyah. Now, they shop during quieter times, and Aisyah wears noise-canceling headphones. Shopping has become calmer for everyone.",
      context: 'public',
    },
    whatParentsCanDo: {
      bm: [
        'Perhatikan corak — bila dan di mana anak anda kelihatan tidak selesa?',
        'Sediakan ruang tenang di rumah untuk anak berehat.',
        'Beri amaran sebelum peralihan: "5 minit lagi kita akan keluar."',
        'Sediakan alat bantu seperti fon telinga peredam bunyi atau mainan fidget.',
        'Hormati sempadan sensori mereka — jika mereka tidak suka dipeluk, cari cara lain untuk menunjukkan kasih sayang.',
      ],
      en: [
        'Notice patterns — when and where does your child seem uncomfortable?',
        'Create a quiet space at home for your child to rest.',
        'Give warnings before transitions: "In 5 minutes, we will leave."',
        'Provide tools like noise-canceling headphones or fidget toys.',
        'Respect their sensory boundaries — if they don\'t like hugs, find other ways to show affection.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Memaksa anak menghadapi situasi yang membebankan mereka secara tiba-tiba.',
        'Mengatakan "Jangan jadi penakut" atau "Semua orang okay, kenapa kamu tak boleh?"',
        'Mengabaikan isyarat tekanan sensori mereka.',
        'Merasa malu dengan reaksi mereka di tempat awam — fokus kepada keperluan anak.',
      ],
      en: [
        'Forcing your child to face overwhelming situations suddenly.',
        'Saying "Don\'t be scared" or "Everyone else is fine, why can\'t you be?"',
        'Ignoring their sensory distress signals.',
        'Feeling embarrassed by their reactions in public — focus on your child\'s needs.',
      ],
    },
    emotionalValidation: {
      bm: 'Menyesuaikan kehidupan harian untuk keperluan sensori anak memerlukan usaha yang besar. Anda tidak manja — anda responsif. Itu adalah hadiah terbesar yang boleh anda berikan kepada anak anda.',
      en: "Adjusting daily life for your child's sensory needs takes significant effort. You're not spoiling them — you're being responsive. That's the greatest gift you can give your child.",
    },
    safetyDisclaimer: {
      bm: 'Maklumat ini adalah untuk pendidikan sahaja. Jika keperluan sensori anak anda menjejaskan kehidupan harian dengan ketara, sila rujuk kepada terapis pekerjaan (OT) yang bertauliah untuk penilaian profesional.',
      en: 'This information is for educational purposes only. If your child\'s sensory needs significantly affect daily life, please consult a qualified occupational therapist (OT) for professional assessment.',
    },
    suggestedFollowUp: [
      {
        id: 'sensory-calming-techniques',
        title: {
          bm: 'Teknik Menenangkan Sensori',
          en: 'Sensory Calming Techniques',
        },
      },
      {
        id: 'sensory-friendly-home',
        title: {
          bm: 'Mewujudkan Rumah Mesra Sensori',
          en: 'Creating a Sensory-Friendly Home',
        },
      },
    ],
  },

  // ============================================================
  // ADHD & FOCUS MODULES
  // ============================================================
  {
    id: 'understanding-focus-challenges',
    moduleId: 'adhd',
    level: 'beginner',
    title: {
      bm: 'Memahami Cabaran Fokus & Perhatian',
      en: 'Understanding Focus & Attention Challenges',
    },
    summary: {
      bm: 'Panduan empati untuk memahami mengapa sesetengah kanak-kanak menghadapi kesukaran untuk memberi tumpuan, dan cara praktikal untuk membantu mereka berjaya.',
      en: 'An empathetic guide to understanding why some children struggle with focus, and practical ways to help them thrive.',
    },
    gentleOpening: {
      bm: 'Apabila anak anda kelihatan tidak boleh duduk diam atau melupakan arahan yang baru diberikan, ia boleh terasa sangat mencabar. Ketahuilah bahawa ini bukan kerana mereka tidak mahu dengar — otak mereka berfungsi dengan cara yang berbeza, dan itu tidak salah.',
      en: "When your child can't seem to sit still or forgets instructions just given, it can feel very challenging. Know that this isn't because they don't want to listen — their brain works differently, and that's not wrong.",
    },
    coreExplanation: {
      bm: `Cabaran fokus dan perhatian boleh muncul dalam pelbagai bentuk:

• Kesukaran memberi tumpuan kepada tugas yang "membosankan"
• Mudah terganggu oleh bunyi atau pergerakan
• Bergerak dengan banyak (hyperactive) atau kelihatan "melamun"
• Kesukaran mengikut arahan berbilang langkah
• Impulsif — bertindak sebelum berfikir

Ini bukan malas atau sengaja degil. Otak mereka mencari rangsangan dan mungkin memerlukan pendekatan berbeza untuk belajar dan berfungsi dengan baik.

Berita baik: Dengan sokongan yang betul, kanak-kanak ini boleh berjaya dan menggunakan tenaga mereka sebagai kekuatan.`,
      en: `Focus and attention challenges can appear in many forms:

• Difficulty focusing on "boring" tasks
• Easily distracted by sounds or movement
• Moving a lot (hyperactive) or appearing to "daydream"
• Difficulty following multi-step instructions
• Impulsivity — acting before thinking

This isn't laziness or deliberate stubbornness. Their brain seeks stimulation and may need different approaches to learn and function well.

Good news: With the right support, these children can thrive and use their energy as a strength.`,
    },
    realLifeExample: {
      bm: 'Hafiz, 7 tahun, sering dimarahi kerana tidak dapat duduk diam semasa membuat kerja rumah. Gurunya mengadu dia tidak fokus. Selepas ibunya memahami keperluan Hafiz, mereka menukar rutin: kerja rumah dipecahkan kepada bahagian 10 minit dengan rehat bergerak di antara. Hafiz juga dibenarkan berdiri atau duduk di bola yoga semasa belajar. Produktivitinya meningkat, dan dia berasa lebih gembira.',
      en: "Hafiz, age 7, was often scolded for not sitting still during homework. His teacher complained he couldn't focus. After his mother understood Hafiz's needs, they changed routines: homework was broken into 10-minute chunks with movement breaks in between. Hafiz was also allowed to stand or sit on a yoga ball while studying. His productivity increased, and he felt happier.",
      context: 'school',
    },
    whatParentsCanDo: {
      bm: [
        'Pecahkan tugasan besar kepada langkah-langkah kecil yang jelas.',
        'Gunakan pemasa visual untuk membantu anak melihat masa yang tinggal.',
        'Sediakan rehat bergerak setiap 15-20 minit — lompat, regangan, dll.',
        'Buat rutin harian yang konsisten dengan jadual visual.',
        'Puji usaha, bukan hanya hasil — "Kamu cuba sangat kuat tadi!"',
      ],
      en: [
        'Break large tasks into small, clear steps.',
        'Use visual timers to help your child see remaining time.',
        'Provide movement breaks every 15-20 minutes — jumping, stretching, etc.',
        'Create consistent daily routines with visual schedules.',
        'Praise effort, not just results — "You tried so hard!"',
      ],
    },
    whatNotToDo: {
      bm: [
        'Menjerit atau menghukum kerana tidak fokus — ia menambah tekanan.',
        'Mengharapkan anak duduk diam untuk jangka masa panjang tanpa rehat.',
        'Membandingkan dengan adik-beradik atau rakan yang "lebih baik".',
        'Melabel anak sebagai "nakal" atau "degil" — mereka mendengar dan mengingati.',
      ],
      en: [
        'Yelling or punishing for lack of focus — it adds stress.',
        'Expecting your child to sit still for long periods without breaks.',
        'Comparing with siblings or friends who are "better".',
        'Labeling your child as "naughty" or "stubborn" — they hear and remember.',
      ],
    },
    emotionalValidation: {
      bm: 'Membesarkan anak yang bertenaga tinggi atau sukar fokus boleh meletihkan. Anda bukan ibu bapa yang gagal. Dengan kesabaran dan strategi yang betul, anak anda boleh berkembang dengan hebat. Percayalah pada mereka — dan pada diri anda.',
      en: "Raising a high-energy or easily distracted child can be exhausting. You're not a failed parent. With patience and the right strategies, your child can thrive wonderfully. Believe in them — and in yourself.",
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini bertujuan untuk pendidikan dan bukan diagnosis perubatan. Jika anda mengesyaki anak anda mempunyai ADHD atau cabaran perhatian yang serius, sila rujuk kepada pakar pediatrik perkembangan atau psikologi kanak-kanak untuk penilaian menyeluruh.',
      en: 'This content is intended for education and is not a medical diagnosis. If you suspect your child has ADHD or serious attention challenges, please consult a developmental pediatrician or child psychologist for comprehensive assessment.',
    },
    suggestedFollowUp: [
      {
        id: 'focus-routines-home',
        title: {
          bm: 'Rutin Fokus untuk Rumah',
          en: 'Focus Routines for Home',
        },
      },
      {
        id: 'managing-impulsivity',
        title: {
          bm: 'Menguruskan Impulsiviti dengan Lembut',
          en: 'Managing Impulsivity Gently',
        },
      },
      {
        id: 'school-communication',
        title: {
          bm: 'Berkomunikasi dengan Guru',
          en: 'Communicating with Teachers',
        },
      },
    ],
  },
];

// Helper function to get modules by category
export const getModulesByCategory = (moduleId: string): EducationalContent[] => {
  return educationalModules.filter(m => m.moduleId === moduleId);
};

// Helper function to get a specific module by ID
export const getModuleById = (id: string): EducationalContent | undefined => {
  return educationalModules.find(m => m.id === id);
};

// Helper function to get beginner modules
export const getBeginnerModules = (): EducationalContent[] => {
  return educationalModules.filter(m => m.level === 'beginner');
};
