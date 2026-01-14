import { EducationalContent } from '@/components/modules/EducationalArticle';

// ============================================================
// EDUCATIONAL MODULES DATA
// Following AutiAlly's content structure for parent education
// ============================================================

// Education Hub Level Types
export type EducationalLevel = 
  | 'awareness'     // 🟢 Start Here
  | 'daily-life'    // 🟡 Daily Life
  | 'emotional'     // 🟠 Emotional Regulation
  | 'growth'        // 🔵 Growth & Insight
  | 'community';    // 🟣 Community & Advocacy

export const educationalModules: EducationalContent[] = [
  // ============================================================
  // SPEECH & COMMUNICATION MODULES
  // ============================================================
  {
    id: 'understanding-speech-delays',
    moduleId: 'speech',
    level: 'beginner',
    educationLevel: 'awareness',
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
    educationLevel: 'awareness',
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
    educationLevel: 'awareness',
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

  // ============================================================
  // GENERAL PARENTING & UNDERSTANDING AUTISM
  // ============================================================
  {
    id: 'autism-not-parenting-failure',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'awareness',
    title: {
      bm: 'Autisme Bukan Kegagalan Keibubapaan',
      en: 'Autism Is Not a Parenting Failure',
    },
    summary: {
      bm: 'Memahami bahawa autisme adalah perbezaan neurologi, bukan hasil daripada apa yang anda lakukan atau tidak lakukan sebagai ibu bapa.',
      en: 'Understanding that autism is a neurological difference, not a result of what you did or didn\'t do as a parent.',
    },
    gentleOpening: {
      bm: 'Jika anda pernah bertanya kepada diri sendiri "Adakah ini salah saya?" — anda tidak bersendirian. Ramai ibu bapa mempunyai perasaan ini. Mari kita bercakap dengan jujur tentang apa yang sebenarnya menyebabkan autisme, dan mengapa ia tiada kaitan dengan cara anda membesarkan anak.',
      en: 'If you\'ve ever asked yourself "Is this my fault?" — you\'re not alone. Many parents have this feeling. Let\'s talk honestly about what actually causes autism, and why it has nothing to do with how you raised your child.',
    },
    coreExplanation: {
      bm: `Autisme adalah cara otak berkembang secara berbeza — ia berlaku sebelum bayi dilahirkan. Ini adalah fakta saintifik yang penting:

• Autisme adalah neurologi, bukan tingkah laku yang dipelajari
• Ia tidak disebabkan oleh vaksin, diet, atau gaya keibubapaan
• Tidak ada kaitan dengan kasih sayang yang "tidak cukup"
• Ia bukan akibat terlalu banyak skrin atau kurang disiplin

Penyelidikan selama beberapa dekad telah menunjukkan bahawa autisme mempunyai asas genetik dan perkembangan otak. Anda tidak boleh "menyebabkan" autisme melalui keibubapaan, sama seperti anda tidak boleh menyebabkan warna mata anak anda.

Masyarakat sering menyalahkan ibu bapa kerana salah faham. Tetapi anda perlu tahu: anak anda autistik bukan kerana apa yang anda lakukan. Mereka autistik kerana itulah cara otak mereka terbentuk.`,
      en: `Autism is the way a brain develops differently — it happens before a baby is born. Here are important scientific facts:

• Autism is neurological, not learned behavior
• It's not caused by vaccines, diet, or parenting style
• It has nothing to do with "not enough" love
• It's not the result of too much screen time or lack of discipline

Decades of research have shown that autism has genetic and brain development origins. You cannot "cause" autism through parenting, just as you cannot cause your child's eye color.

Society often blames parents due to misunderstanding. But you need to know: your child is autistic not because of what you did. They are autistic because that's how their brain was formed.`,
    },
    realLifeExample: {
      bm: 'Sarah berasa hancur apabila anaknya didiagnosis autistik. Ibu mertuanya berkata, "Mungkin kerana kamu bekerja sangat banyak." Suaminya bertanya, "Adakah kamu makan sesuatu yang salah semasa mengandung?" Sarah menanggung rasa bersalah ini selama berbulan-bulan. Tetapi selepas berbicara dengan pakar, dia faham bahawa autisme wujud dari awal perkembangan otak anaknya. Rasa bersalah itu perlahan-lahan digantikan dengan kefahaman — dan kasih sayang yang lebih mendalam.',
      en: 'Sarah felt devastated when her child was diagnosed autistic. Her mother-in-law said, "Maybe it\'s because you worked too much." Her husband asked, "Did you eat something wrong during pregnancy?" Sarah carried this guilt for months. But after speaking with specialists, she understood that autism existed from the beginning of her child\'s brain development. That guilt slowly transformed into understanding — and deeper love.',
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Lepaskan rasa bersalah — ia tidak membantu anda atau anak anda.',
        'Belajar tentang autisme dari sumber yang boleh dipercayai, bukan mitos.',
        'Fokus kepada kekuatan dan keperluan unik anak anda.',
        'Cari komuniti sokongan ibu bapa yang memahami.',
        'Praktikkan belas kasihan kepada diri sendiri — anda melakukan yang terbaik.',
      ],
      en: [
        'Release the guilt — it doesn\'t help you or your child.',
        'Learn about autism from reliable sources, not myths.',
        'Focus on your child\'s unique strengths and needs.',
        'Find parent support communities who understand.',
        'Practice self-compassion — you\'re doing your best.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan percaya sesiapa yang menyalahkan anda atas autisme anak anda.',
        'Elakkan mencari "punca" dalam tindakan anda — ini hanya menambah kesakitan.',
        'Jangan membandingkan keluarga anda dengan keluarga lain.',
        'Elakkan menyembunyikan perasaan — berbicaralah dengan seseorang yang memahami.',
      ],
      en: [
        'Don\'t believe anyone who blames you for your child\'s autism.',
        'Avoid searching for the "cause" in your actions — this only adds pain.',
        'Don\'t compare your family to other families.',
        'Avoid hiding your feelings — talk to someone who understands.',
      ],
    },
    emotionalValidation: {
      bm: 'Perasaan bersalah adalah tanda bahawa anda sangat menyayangi anak anda. Tetapi rasa bersalah itu tidak adil kepada anda. Anak anda memerlukan anda yang sihat, hadir, dan penuh kasih sayang — bukan anda yang dihancurkan oleh penyalahan diri sendiri. Anda adalah ibu bapa yang baik.',
      en: 'The feeling of guilt is a sign that you love your child deeply. But that guilt isn\'t fair to you. Your child needs you healthy, present, and loving — not you crushed by self-blame. You are a good parent.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika anda memerlukan sokongan emosi, sila hubungi kaunselor atau pakar kesihatan mental yang bertauliah.',
      en: 'This content is for educational purposes only and is not medical advice. If you need emotional support, please contact a qualified counselor or mental health professional.',
    },
    suggestedFollowUp: [
      {
        id: 'understanding-invisible-progress',
        title: {
          bm: 'Memahami Kemajuan Yang Tidak Kelihatan',
          en: 'Understanding Invisible Progress',
        },
      },
      {
        id: 'when-parents-feel-burnt-out',
        title: {
          bm: 'Bila Ibu Bapa Berasa Letih Melampau',
          en: 'When Parents Feel Burnt Out',
        },
      },
    ],
  },

  {
    id: 'why-child-melts-down-public',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'daily-life',
    title: {
      bm: 'Mengapa Anak Anda Meltdown di Tempat Awam',
      en: 'Why Your Child Melts Down in Public Places',
    },
    summary: {
      bm: 'Memahami punca sebenar meltdown di tempat awam dan bagaimana anda boleh menyokong anak anda dengan tenang.',
      en: 'Understanding the real causes of public meltdowns and how you can calmly support your child.',
    },
    gentleOpening: {
      bm: 'Tiada apa yang lebih mencabar daripada anak yang menangis di pusat membeli-belah sementara orang ramai melihat. Tetapi saya mahu anda tahu: ini bukan tentang tingkah laku buruk. Mari kita fahami apa yang sebenarnya berlaku.',
      en: 'Nothing is more challenging than a child crying in the shopping mall while strangers watch. But I want you to know: this isn\'t about bad behavior. Let\'s understand what\'s really happening.',
    },
    coreExplanation: {
      bm: `Tempat awam adalah cabaran besar untuk ramai kanak-kanak autistik kerana gabungan rangsangan sensori yang melampau:

• Bunyi yang tidak dapat diramal — pengumuman, muzik, perbualan
• Cahaya terang dan berkedip — lampu kedai, neon
• Bau yang kuat — makanan, parfum, bahan kimia
• Ramai orang — ruang peribadi dicerobohi
• Peraturan sosial yang tidak jelas — "berapa lama kena tunggu?"

Otak anak anda cuba memproses SEMUA ini sekaligus. Apabila ia menjadi terlalu banyak, sistem saraf mereka "overload" dan meltdown adalah cara badan mengatakan "Saya tidak boleh lagi."

Ini bukan memilih untuk berkelakuan buruk — ini adalah reaksi fisiologi yang tidak dapat dikawal.`,
      en: `Public places are a major challenge for many autistic children because of the combination of overwhelming sensory stimuli:

• Unpredictable sounds — announcements, music, conversations
• Bright and flickering lights — store lights, neon
• Strong smells — food, perfume, chemicals
• Many people — personal space invaded
• Unclear social rules — "how long do we wait?"

Your child's brain is trying to process ALL of this at once. When it becomes too much, their nervous system "overloads" and meltdown is the body's way of saying "I can't anymore."

This isn't choosing to behave badly — this is an uncontrollable physiological reaction.`,
    },
    realLifeExample: {
      bm: 'Di pasar raya, Irfan, 6 tahun, tiba-tiba jatuh ke lantai dan menangis. Ibunya berasa malu apabila orang mula melihat dan berbisik. Seorang wanita tua berkata, "Kanak-kanak sekarang tidak tahu disiplin." Tetapi ibunya tahu lebih baik. Dia dengan tenang duduk di sebelah Irfan, menunggu dengan sabar, dan kemudian membawanya ke tempat yang lebih sunyi. Irfan memerlukan 15 minit untuk tenang, tetapi ibunya tidak menjerit — kerana dia faham bahawa Irfan tidak memilih ini.',
      en: 'At the supermarket, Irfan, age 6, suddenly fell to the floor and cried. His mother felt embarrassed when people started looking and whispering. An elderly woman said, "Children nowadays have no discipline." But his mother knew better. She calmly sat beside Irfan, waited patiently, and then took him to a quieter place. Irfan needed 15 minutes to calm down, but his mother didn\'t yell — because she understood that Irfan didn\'t choose this.',
      context: 'public',
    },
    whatParentsCanDo: {
      bm: [
        'Sediakan anak sebelum keluar — terangkan apa yang akan berlaku.',
        'Bawa alat bantu sensori — fon telinga, mainan tenang, makanan ringan.',
        'Kenalpasti "tempat tenang" di setiap lokasi untuk berehat jika perlu.',
        'Semasa meltdown: kekal tenang, kurangkan percakapan, lindungi keselamatan.',
        'Selepas meltdown: beri ruang dan masa untuk pulih, tanpa kuliah.',
      ],
      en: [
        'Prepare your child before going out — explain what will happen.',
        'Bring sensory tools — headphones, calm toys, snacks.',
        'Identify "quiet spots" at each location to rest if needed.',
        'During meltdown: stay calm, reduce talking, protect safety.',
        'After meltdown: give space and time to recover, without lecturing.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan menjerit atau menghukum semasa meltdown — ia memburukkan keadaan.',
        'Elakkan berasa malu tentang pendapat orang lain — fokus kepada anak anda.',
        'Jangan memaksa anak "tenang sekarang!" — ia tidak berfungsi begitu.',
        'Elakkan menarik atau menyeret anak — ini menambah tekanan sensori.',
      ],
      en: [
        'Don\'t yell or punish during meltdown — it makes things worse.',
        'Avoid feeling ashamed about others\' opinions — focus on your child.',
        'Don\'t force your child to "calm down now!" — it doesn\'t work that way.',
        'Avoid pulling or dragging your child — this adds sensory stress.',
      ],
    },
    emotionalValidation: {
      bm: 'Pandangan orang asing boleh terasa sangat menyakitkan. Tetapi ingatlah: anda yang paling mengenali anak anda. Anda tidak membesarkan anak untuk penonton — anda membesarkan anak untuk kehidupan yang bahagia. Abaikan mata mereka, dan fokus kepada hati anak anda.',
      en: 'The stares of strangers can feel very painful. But remember: you know your child best. You\'re not raising your child for an audience — you\'re raising them for a happy life. Ignore their eyes, and focus on your child\'s heart.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika meltdown anak anda menyebabkan kecederaan atau berlaku sangat kerap, sila rujuk kepada pakar perkembangan kanak-kanak.',
      en: 'This content is for educational purposes only and is not medical advice. If your child\'s meltdowns cause injury or happen very frequently, please consult a child development specialist.',
    },
    suggestedFollowUp: [
      {
        id: 'tantrum-vs-meltdown',
        title: {
          bm: 'Tantrum vs Meltdown: Apa Bezanya?',
          en: 'Tantrum vs Meltdown: What\'s the Difference?',
        },
      },
      {
        id: 'sensory-overload-explained',
        title: {
          bm: 'Sensory Overload Dijelaskan Dengan Mudah',
          en: 'Sensory Overload Explained Simply',
        },
      },
    ],
  },

  {
    id: 'tantrum-vs-meltdown',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'emotional',
    title: {
      bm: 'Tantrum vs Meltdown: Apa Bezanya?',
      en: 'Tantrum vs Meltdown: What\'s the Difference?',
    },
    summary: {
      bm: 'Belajar membezakan antara tantrum dan meltdown supaya anda boleh bertindak balas dengan cara yang paling membantu.',
      en: 'Learn to distinguish between tantrums and meltdowns so you can respond in the most helpful way.',
    },
    gentleOpening: {
      bm: 'Apabila anak menangis dengan kuat, mudah untuk menganggap semua ledakan emosi adalah sama. Tetapi tantrum dan meltdown adalah dua perkara yang sangat berbeza — dan memahami perbezaan ini akan mengubah cara anda bertindak balas.',
      en: 'When a child cries loudly, it\'s easy to assume all emotional outbursts are the same. But tantrums and meltdowns are two very different things — and understanding this difference will change how you respond.',
    },
    coreExplanation: {
      bm: `**TANTRUM:**
• Ada matlamat — anak mahu sesuatu
• Anak masih sedar terhadap penonton
• Boleh berhenti jika permintaan dipenuhi
• Tingkah laku adalah "komunikasi" — "Saya mahu!"
• Biasanya berlaku dengan mata melihat reaksi anda

**MELTDOWN:**
• Tiada matlamat — anak sudah kehilangan kawalan
• Anak tidak sedar terhadap penonton
• Tidak berhenti walaupun permintaan dipenuhi
• Reaksi adalah "kelebihan beban" — "Saya tidak tahan!"
• Mata mungkin tertutup, tiada hubungan mata

Cara mudah untuk membezakan:
Jika anda tawarkan apa yang "diminta" dan anak terus menangis → kemungkinan besar meltdown.
Jika anak melihat anda dan menunggu reaksi → kemungkinan besar tantrum.

Kedua-duanya adalah normal dan memerlukan respons yang berbeza.`,
      en: `**TANTRUM:**
• Has a goal — the child wants something
• Child is still aware of the audience
• Can stop if the request is met
• Behavior is "communication" — "I want!"
• Usually happens with eyes watching your reaction

**MELTDOWN:**
• No goal — the child has lost control
• Child is unaware of the audience
• Doesn't stop even if the request is met
• Reaction is "overload" — "I can't handle it!"
• Eyes may be closed, no eye contact

Simple way to differentiate:
If you offer what was "requested" and the child keeps crying → most likely a meltdown.
If the child looks at you and waits for a reaction → most likely a tantrum.

Both are normal and require different responses.`,
    },
    realLifeExample: {
      bm: `Di kedai mainan, Aiman, 5 tahun, menangis kerana mahu robot. Ibunya berkata "Tidak hari ini." Aiman terus menangis, tetapi matanya sentiasa memerhatikan ibu. Apabila ibunya mula berjalan pergi, Aiman berhenti dan mengikut. Ini adalah tantrum — Aiman "berunding."

Seminggu kemudian, di majlis keluarga yang bising, Aiman tiba-tiba menjerit dan menutup telinga. Walaupun ibunya tawarkan robot kegemarannya, dia tidak berhenti. Dia tidak melihat sesiapa, badannya bergetar. Ini adalah meltdown — sistemnya overload.`,
      en: `At the toy store, Aiman, age 5, cried because he wanted a robot. His mother said "Not today." Aiman kept crying, but his eyes were always watching his mother. When his mother started walking away, Aiman stopped and followed. This was a tantrum — Aiman was "negotiating."

A week later, at a noisy family gathering, Aiman suddenly screamed and covered his ears. Even when his mother offered his favorite robot, he didn't stop. He wasn't looking at anyone, his body was shaking. This was a meltdown — his system was overloaded.`,
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Untuk tantrum: Kekal tenang, jangan beri "ganjaran" tingkah laku, validasi perasaan tanpa menyerah.',
        'Untuk meltdown: Kurangkan rangsangan, bawa ke tempat tenang, kurangkan percakapan.',
        'Selepas kedua-duanya: Jangan mengajar semasa emosi masih tinggi — tunggu ketenangan.',
        'Belajar mengenali "tanda amaran" sebelum meltdown — anak mungkin lebih senyap atau gelisah.',
        'Buat "pelan kecemasan" untuk tempat awam — siapa bawa anak keluar, di mana tempat tenang.',
      ],
      en: [
        'For tantrums: Stay calm, don\'t "reward" the behavior, validate feelings without giving in.',
        'For meltdowns: Reduce stimulation, move to a quiet place, reduce talking.',
        'After both: Don\'t teach while emotions are still high — wait for calm.',
        'Learn to recognize "warning signs" before meltdown — child may be quieter or restless.',
        'Create an "emergency plan" for public places — who takes child out, where\'s the quiet spot.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan menghukum meltdown seperti tantrum — ia tidak berkesan dan menyakitkan.',
        'Elakkan mengatakan "Berhenti menangis!" — anak dalam meltdown tidak boleh kawal.',
        'Jangan abaikan tantrum dengan cara yang tidak selamat — sentiasa pastikan keselamatan.',
        'Elakkan merasa malu — kedua-duanya adalah bahagian normal perkembangan.',
      ],
      en: [
        'Don\'t punish meltdowns like tantrums — it\'s ineffective and harmful.',
        'Avoid saying "Stop crying!" — a child in meltdown can\'t control it.',
        'Don\'t ignore tantrums in unsafe ways — always ensure safety.',
        'Avoid feeling ashamed — both are normal parts of development.',
      ],
    },
    emotionalValidation: {
      bm: 'Membezakan antara tantrum dan meltdown memerlukan masa dan pengalaman. Jangan terlalu keras pada diri sendiri jika anda tersalah menilai. Setiap kali anda belajar sesuatu yang baru tentang anak anda, anda menjadi ibu bapa yang lebih baik.',
      en: 'Distinguishing between tantrums and meltdowns takes time and experience. Don\'t be too hard on yourself if you misjudge. Every time you learn something new about your child, you become a better parent.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika anda tidak pasti tentang tingkah laku anak anda, sila rujuk kepada pakar perkembangan kanak-kanak.',
      en: 'This content is for educational purposes only and is not medical advice. If you\'re unsure about your child\'s behavior, please consult a child development specialist.',
    },
    suggestedFollowUp: [
      {
        id: 'why-punishment-doesnt-work',
        title: {
          bm: 'Mengapa Hukuman Tidak Berkesan untuk Meltdown',
          en: 'Why Punishment Doesn\'t Work for Meltdowns',
        },
      },
      {
        id: 'sensory-overload-explained',
        title: {
          bm: 'Sensory Overload Dijelaskan Dengan Mudah',
          en: 'Sensory Overload Explained Simply',
        },
      },
    ],
  },

  {
    id: 'why-routine-feels-like-safety',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'daily-life',
    title: {
      bm: 'Mengapa Rutin Terasa Seperti Keselamatan untuk Anak Autistik',
      en: 'Why Routine Feels Like Safety to an Autistic Child',
    },
    summary: {
      bm: 'Memahami mengapa anak anda memerlukan kebolehramalan, dan bagaimana rutin membantu mereka merasa selamat di dunia yang tidak menentu.',
      en: 'Understanding why your child needs predictability, and how routine helps them feel safe in an uncertain world.',
    },
    gentleOpening: {
      bm: 'Jika anak anda menjadi kecewa apabila jadual berubah, atau mahu makan makanan yang sama setiap hari, ia bukan "memilih" atau "degil." Rutin adalah cara anak autistik mencipta keamanan dalam dunia yang sering terasa kacau.',
      en: 'If your child gets upset when schedules change, or wants to eat the same food every day, it\'s not being "picky" or "stubborn." Routine is how autistic children create peace in a world that often feels chaotic.',
    },
    coreExplanation: {
      bm: `Bayangkan anda bangun setiap hari di negara asing di mana anda tidak faham bahasa, peraturan, atau apa yang akan berlaku seterusnya. Ini adalah bagaimana dunia kadang-kadang terasa untuk anak autistik.

Rutin membantu dengan cara:

• **Mengurangkan ketidakpastian** — Anak tahu apa yang akan berlaku seterusnya
• **Menjimatkan tenaga mental** — Tidak perlu memikirkan setiap keputusan
• **Memberi rasa kawalan** — Dalam dunia yang sering tidak boleh dikawal
• **Mengurangkan kebimbangan** — Kejutan adalah stres untuk sistem saraf

Apabila rutin terganggu, anak mungkin bertindak balas dengan:
- Meltdown atau tantrum
- Menarik diri atau senyap
- Menolak perubahan dengan keras
- Bertanya soalan yang sama berulang kali

Ini bukan tingkah laku bermasalah — ini adalah cara anak cuba mendapatkan kembali rasa selamat.`,
      en: `Imagine waking up every day in a foreign country where you don't understand the language, the rules, or what will happen next. This is how the world sometimes feels for an autistic child.

Routine helps by:

• **Reducing uncertainty** — Child knows what will happen next
• **Saving mental energy** — No need to think through every decision
• **Giving a sense of control** — In a world that often can't be controlled
• **Reducing anxiety** — Surprises are stress for the nervous system

When routine is disrupted, children may respond with:
- Meltdowns or tantrums
- Withdrawal or silence
- Strong resistance to change
- Asking the same questions repeatedly

This isn't problematic behavior — it's the child's way of trying to regain a sense of safety.`,
    },
    realLifeExample: {
      bm: 'Setiap petang, Danial, 7 tahun, makan roti dengan kaya sebelum mengaji. Satu hari, kaya habis. Ibunya tawarkan jem strawberi. Danial menolak, menangis, dan tidak mahu makan apa-apa. Pada awalnya, ibunya berasa kecewa. "Ia hanya jem!" Tetapi kemudian dia faham — bagi Danial, perubahan kecil ini merusakkan keseluruhan "jangkaan" petangnya. Ibunya belajar untuk memberi amaran awal: "Esok mungkin tiada kaya. Kita boleh cuba selai." Perubahan kecil ini membantu Danial menyesuaikan diri.',
      en: 'Every afternoon, Danial, age 7, ate bread with kaya spread before Quran class. One day, the kaya ran out. His mother offered strawberry jam. Danial refused, cried, and wouldn\'t eat anything. At first, his mother was frustrated. "It\'s just jam!" But then she understood — for Danial, this small change disrupted his entire afternoon "expectation." His mother learned to give early warning: "Tomorrow there might be no kaya. We can try jam." This small change helped Danial adjust.',
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Cipta rutin harian yang konsisten — waktu bangun, makan, tidur.',
        'Gunakan jadual visual supaya anak boleh "melihat" apa yang akan berlaku.',
        'Beri amaran sebelum peralihan: "5 minit lagi kita akan berhenti bermain."',
        'Apabila perubahan tidak dapat dielakkan, jelaskan dengan tenang dan lebih awal.',
        'Sediakan "plan B" yang anak tahu — "Jika hujan, kita akan buat ini."',
      ],
      en: [
        'Create consistent daily routines — wake time, meals, bedtime.',
        'Use visual schedules so your child can "see" what will happen.',
        'Give warnings before transitions: "In 5 minutes, we will stop playing."',
        'When change is unavoidable, explain calmly and early.',
        'Prepare a "plan B" that your child knows — "If it rains, we will do this."',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan membuat kejutan yang tidak perlu — walaupun niat baik.',
        'Elakkan memaksa fleksibiliti secara tiba-tiba — ia mengambil masa.',
        'Jangan menghukum reaksi kepada perubahan — ia adalah respons tekanan.',
        'Elakkan mengatakan "Jangan jadi rigid" — ia tidak membantu.',
      ],
      en: [
        'Don\'t create unnecessary surprises — even with good intentions.',
        'Avoid forcing flexibility suddenly — it takes time.',
        'Don\'t punish reactions to change — it\'s a stress response.',
        'Avoid saying "Don\'t be so rigid" — it doesn\'t help.',
      ],
    },
    emotionalValidation: {
      bm: 'Menguruskan keperluan rutin anak boleh terasa memenatkan. Kadang-kadang anda mungkin rindu untuk spontan. Perasaan itu valid. Tetapi ingatlah: dengan memberi anak anda kebolehramalan, anda memberi mereka hadiah ketenangan. Dan itu adalah kasih sayang dalam bentuk yang paling praktikal.',
      en: 'Managing your child\'s routine needs can feel exhausting. Sometimes you might miss being spontaneous. That feeling is valid. But remember: by giving your child predictability, you\'re giving them the gift of calm. And that\'s love in its most practical form.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika keperluan rutin anak anda menyebabkan tekanan yang besar kepada keluarga, sila rujuk kepada pakar tingkah laku atau psikologi kanak-kanak.',
      en: 'This content is for educational purposes only and is not medical advice. If your child\'s routine needs are causing significant stress to the family, please consult a behavior specialist or child psychologist.',
    },
    suggestedFollowUp: [
      {
        id: 'how-to-prepare-before-leaving',
        title: {
          bm: 'Cara Menyediakan Sebelum Keluar Rumah',
          en: 'How to Prepare Before Leaving the House',
        },
      },
      {
        id: 'understanding-invisible-progress',
        title: {
          bm: 'Memahami Kemajuan Yang Tidak Kelihatan',
          en: 'Understanding Invisible Progress',
        },
      },
    ],
  },

  {
    id: 'sensory-overload-explained',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'awareness',
    title: {
      bm: 'Sensory Overload Dijelaskan Dengan Mudah',
      en: 'Sensory Overload Explained Simply',
    },
    summary: {
      bm: 'Memahami apa yang berlaku dalam otak dan badan anak apabila rangsangan sensori menjadi terlalu banyak.',
      en: 'Understanding what happens in a child\'s brain and body when sensory input becomes too much.',
    },
    gentleOpening: {
      bm: 'Pernahkah anda berasa penat selepas berada di tempat yang sangat bising atau terang untuk masa yang lama? Sekarang bayangkan perasaan itu, tetapi 10 kali lebih kuat, dan hampir setiap hari. Inilah yang mungkin dialami anak autistik dengan sensory overload.',
      en: 'Have you ever felt exhausted after being in a very noisy or bright place for a long time? Now imagine that feeling, but 10 times stronger, and almost every day. This is what an autistic child may experience with sensory overload.',
    },
    coreExplanation: {
      bm: `**Apa itu Sensory Overload?**

Sensory overload berlaku apabila otak menerima lebih banyak maklumat sensori daripada yang boleh diproses. Bayangkan 10 radio dipasang serentak pada volume maksimum — otak cuba "mendengar" semuanya tetapi tidak dapat menapis.

**Sumber sensory overload:**
• **Bunyi** — kipas, pengumuman, berbual ramai orang
• **Cahaya** — lampu neon, cahaya matahari terik
• **Sentuhan** — tag baju, tekstur makanan, pelukan
• **Bau** — parfum, makanan, bahan kimia
• **Pergerakan** — orang berjalan lalu-lalang, escalator

**Tanda-tanda sensory overload:**
- Menutup telinga atau mata
- Menarik diri atau bersembunyi
- Menjadi sangat senyap atau sebaliknya — menjerit
- Badan menjadi tegang atau menggeletar
- Meltdown yang kelihatan "tanpa sebab"

**Mengapa ini berlaku?**
Otak autistik mungkin tidak menapis maklumat sensori dengan cara yang sama. Apa yang "biasa" bagi anda mungkin "melampau" bagi anak anda.`,
      en: `**What is Sensory Overload?**

Sensory overload happens when the brain receives more sensory information than it can process. Imagine 10 radios playing simultaneously at maximum volume — the brain tries to "hear" everything but can't filter.

**Sources of sensory overload:**
• **Sound** — fans, announcements, many people talking
• **Light** — fluorescent lights, bright sunlight
• **Touch** — clothing tags, food textures, hugs
• **Smell** — perfume, food, chemicals
• **Movement** — people walking by, escalators

**Signs of sensory overload:**
- Covering ears or eyes
- Withdrawing or hiding
- Becoming very quiet or the opposite — screaming
- Body becoming tense or shaking
- Meltdowns that seem "without reason"

**Why does this happen?**
The autistic brain may not filter sensory information the same way. What's "normal" to you may be "overwhelming" to your child.`,
    },
    realLifeExample: {
      bm: 'Di restoran keluarga, Hana, 4 tahun, kelihatan baik pada awalnya. Tetapi selepas 20 minit, dia mula tutup telinga dan menolak makanan. Ibunya berfikir Hana "memilih." Kemudian Hana mula menangis dan tidak dapat dihentikan. Selepas pulang ke rumah yang sunyi, Hana tenang dalam 10 minit. Ibunya menyedari: bunyi restoran, bau makanan, dan lampu terang semuanya bergabung menjadi terlalu banyak untuk Hana.',
      en: 'At a family restaurant, Hana, age 4, seemed fine at first. But after 20 minutes, she started covering her ears and rejecting food. Her mother thought Hana was being "picky." Then Hana started crying and couldn\'t stop. After returning to the quiet home, Hana calmed down in 10 minutes. Her mother realized: the restaurant sounds, food smells, and bright lights all combined to become too much for Hana.',
      context: 'public',
    },
    whatParentsCanDo: {
      bm: [
        'Kenalpasti pencetus sensori anak anda — buat senarai.',
        'Sediakan alat bantu: fon telinga, cermin mata gelap, mainan sensori.',
        'Beri rehat sensori secara berkala — tempat tenang untuk "reset."',
        'Perkenalkan persekitaran baru secara perlahan-lahan.',
        'Validasi pengalaman mereka: "Saya tahu bunyi itu terlalu kuat untuk kamu."',
      ],
      en: [
        'Identify your child\'s sensory triggers — make a list.',
        'Prepare tools: headphones, sunglasses, sensory toys.',
        'Give sensory breaks regularly — quiet place to "reset."',
        'Introduce new environments gradually.',
        'Validate their experience: "I know that sound is too loud for you."',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan memaksa anak kekal dalam situasi yang membebankan.',
        'Elakkan mengatakan "Jangan jadi penakut" atau "Semua orang okay."',
        'Jangan menghukum tindak balas sensori — ia bukan pilihan.',
        'Elakkan menyembunyikan keperluan sensori kerana malu.',
      ],
      en: [
        'Don\'t force your child to stay in overwhelming situations.',
        'Avoid saying "Don\'t be scared" or "Everyone else is fine."',
        'Don\'t punish sensory reactions — it\'s not a choice.',
        'Avoid hiding sensory needs out of embarrassment.',
      ],
    },
    emotionalValidation: {
      bm: 'Melihat anak anda bergelut dengan sesuatu yang tidak kelihatan kepada orang lain boleh terasa sangat mengasingkan. Tetapi anda tidak bersendirian, dan anda tidak salah memahami anak anda. Kepekaan sensori adalah nyata, dan dengan kesabaran, anda boleh membantu anak anda melaluinya.',
      en: 'Seeing your child struggle with something invisible to others can feel very isolating. But you\'re not alone, and you\'re not misunderstanding your child. Sensory sensitivity is real, and with patience, you can help your child through it.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika isu sensori anak anda menjejaskan kehidupan harian dengan ketara, sila rujuk kepada terapis pekerjaan (OT) yang bertauliah.',
      en: 'This content is for educational purposes only and is not medical advice. If your child\'s sensory issues significantly affect daily life, please consult a qualified occupational therapist (OT).',
    },
    suggestedFollowUp: [
      {
        id: 'why-child-melts-down-public',
        title: {
          bm: 'Mengapa Anak Anda Meltdown di Tempat Awam',
          en: 'Why Your Child Melts Down in Public Places',
        },
      },
      {
        id: 'how-to-prepare-before-leaving',
        title: {
          bm: 'Cara Menyediakan Sebelum Keluar Rumah',
          en: 'How to Prepare Before Leaving the House',
        },
      },
    ],
  },

  {
    id: 'why-punishment-doesnt-work',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'emotional',
    title: {
      bm: 'Mengapa Hukuman Tidak Berkesan untuk Meltdown',
      en: 'Why Punishment Doesn\'t Work for Meltdowns',
    },
    summary: {
      bm: 'Memahami mengapa pendekatan disiplin tradisional tidak berkesan untuk meltdown, dan apa yang sebenarnya membantu.',
      en: 'Understanding why traditional discipline approaches don\'t work for meltdowns, and what actually helps.',
    },
    gentleOpening: {
      bm: 'Jika anda pernah mencuba menghukum meltdown dan ia tidak berhasil, anda bukan ibu bapa yang gagal. Anda hanya menggunakan alat yang salah untuk situasi yang berbeza. Mari kita fahami mengapa — dan apa yang boleh dilakukan.',
      en: 'If you\'ve ever tried punishing a meltdown and it didn\'t work, you\'re not a failed parent. You were just using the wrong tool for a different situation. Let\'s understand why — and what can be done.',
    },
    coreExplanation: {
      bm: `**Mengapa hukuman tidak berkesan untuk meltdown:**

1. **Meltdown bukan pilihan**
   Anak dalam meltdown tidak memilih tingkah laku ini. Sistem saraf mereka telah "overload" dan mereka kehilangan kawalan. Menghukum sesuatu yang tidak dapat dikawal adalah tidak adil dan tidak berkesan.

2. **Hukuman menambah tekanan**
   Meltdown berlaku kerana tekanan yang melampau. Hukuman menambah lagi tekanan, menjadikan meltdown lebih teruk dan lebih lama.

3. **Otak tidak dalam "mod belajar"**
   Semasa meltdown, bahagian otak yang bertanggungjawab untuk penaakulan dan pembelajaran tidak berfungsi dengan baik. Anak tidak dapat "belajar dari pengalaman" dalam keadaan ini.

4. **Merosakkan kepercayaan**
   Anak memerlukan ibu bapa sebagai "tempat selamat." Jika mereka dihukum semasa saat yang paling mencabar, kepercayaan ini terhakis.

**Apa yang sebenarnya membantu:**
- Kehadiran yang tenang
- Mengurangkan rangsangan sensori
- Kesabaran dan masa
- Sokongan tanpa kuliah`,
      en: `**Why punishment doesn't work for meltdowns:**

1. **Meltdowns are not a choice**
   A child in meltdown is not choosing this behavior. Their nervous system has "overloaded" and they've lost control. Punishing something uncontrollable is unfair and ineffective.

2. **Punishment adds stress**
   Meltdowns happen because of overwhelming stress. Punishment adds more stress, making the meltdown worse and longer.

3. **Brain is not in "learning mode"**
   During meltdown, the part of the brain responsible for reasoning and learning doesn't function well. The child cannot "learn from experience" in this state.

4. **Damages trust**
   Children need parents as a "safe place." If they're punished during their most challenging moments, this trust erodes.

**What actually helps:**
- Calm presence
- Reducing sensory input
- Patience and time
- Support without lecturing`,
    },
    realLifeExample: {
      bm: 'Adam, 6 tahun, meltdown kerana lampu kedai terlalu terang. Bapanya, yang keletihan, menjerit "Berhenti sekarang atau tak dapat main game!" Adam menjadi lebih teruk, menangis lebih kuat dan memukul dirinya sendiri. Bapanya menyeret Adam keluar, berasa marah dan malu. Malam itu, bapanya membaca tentang meltdown. Minggu berikutnya, apabila Adam mula menunjukkan tanda overload, bapanya dengan tenang membawa Adam ke tempat yang lebih sunyi. Adam tenang dalam beberapa minit. Tiada hukuman, tetapi hasilnya jauh lebih baik.',
      en: 'Adam, age 6, had a meltdown because the store lights were too bright. His father, who was exhausted, yelled "Stop now or no games!" Adam got worse, crying louder and hitting himself. His father dragged Adam out, feeling angry and ashamed. That night, his father read about meltdowns. The following week, when Adam started showing signs of overload, his father calmly took Adam to a quieter place. Adam calmed down in minutes. No punishment, but the result was much better.',
      context: 'public',
    },
    whatParentsCanDo: {
      bm: [
        'Semasa meltdown: Fokus kepada keselamatan, bukan pengajaran.',
        'Kekal tenang (atau cuba kekal tenang) — nada anda mempengaruhi anak.',
        'Kurangkan percakapan — arahan pendek sahaja jika perlu.',
        'Selepas tenang: Berbincang dengan lembut tentang apa yang berlaku.',
        'Fokus kepada pencegahan — kenalpasti pencetus dan rancang ke hadapan.',
      ],
      en: [
        'During meltdown: Focus on safety, not teaching.',
        'Stay calm (or try to) — your tone affects your child.',
        'Reduce talking — short instructions only if needed.',
        'After calm: Discuss gently about what happened.',
        'Focus on prevention — identify triggers and plan ahead.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan menjerit atau menghukum semasa meltdown.',
        'Elakkan ugutan — ia tidak berkesan dan merosakkan hubungan.',
        'Jangan mengharapkan anak "belajar" dari hukuman semasa meltdown.',
        'Elakkan rasa bersalah yang berlebihan jika anda pernah menghukum — anda sedang belajar.',
      ],
      en: [
        'Don\'t yell or punish during meltdown.',
        'Avoid threats — they\'re ineffective and damage the relationship.',
        'Don\'t expect your child to "learn" from punishment during meltdown.',
        'Avoid excessive guilt if you\'ve punished before — you\'re learning.',
      ],
    },
    emotionalValidation: {
      bm: 'Melepaskan pendekatan hukuman boleh terasa seperti "menyerah" atau "manja." Tetapi sebenarnya, ia adalah langkah yang berani dan bijak. Anda tidak lemah — anda menyesuaikan pendekatan untuk keperluan sebenar anak anda. Itu adalah kekuatan.',
      en: 'Letting go of the punishment approach can feel like "giving in" or "spoiling." But actually, it\'s a brave and wise step. You\'re not weak — you\'re adapting your approach to your child\'s real needs. That\'s strength.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika anda memerlukan sokongan dalam menguruskan tingkah laku anak anda, sila rujuk kepada pakar tingkah laku yang bertauliah.',
      en: 'This content is for educational purposes only and is not medical advice. If you need support in managing your child\'s behavior, please consult a qualified behavior specialist.',
    },
    suggestedFollowUp: [
      {
        id: 'tantrum-vs-meltdown',
        title: {
          bm: 'Tantrum vs Meltdown: Apa Bezanya?',
          en: 'Tantrum vs Meltdown: What\'s the Difference?',
        },
      },
      {
        id: 'when-parents-feel-burnt-out',
        title: {
          bm: 'Bila Ibu Bapa Berasa Letih Melampau',
          en: 'When Parents Feel Burnt Out',
        },
      },
    ],
  },

  {
    id: 'how-to-prepare-before-leaving',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'daily-life',
    title: {
      bm: 'Cara Menyediakan Sebelum Keluar Rumah',
      en: 'How to Prepare Before Leaving the House',
    },
    summary: {
      bm: 'Strategi praktikal untuk menyediakan anak anda sebelum pergi ke mana-mana, mengurangkan kebimbangan dan meltdown.',
      en: 'Practical strategies to prepare your child before going anywhere, reducing anxiety and meltdowns.',
    },
    gentleOpening: {
      bm: 'Keluar rumah dengan anak autistik boleh terasa seperti misi yang memerlukan perancangan rapi. Dan sebenarnya, memang begitu — tetapi dengan cara yang baik. Persediaan yang betul boleh mengubah pengalaman yang stres menjadi pengalaman yang lebih lancar.',
      en: 'Leaving the house with an autistic child can feel like a mission requiring careful planning. And actually, it is — but in a good way. Proper preparation can transform a stressful experience into a smoother one.',
    },
    coreExplanation: {
      bm: `**Mengapa persediaan penting:**

Anak autistik sering bergantung kepada kebolehramalan. Apabila mereka tidak tahu apa yang akan berlaku, sistem saraf mereka menjadi waspada dan cemas. Persediaan membantu mereka:

• Mengurangkan ketidakpastian
• Membina jangkaan yang realistik
• Berasa mempunyai kawalan
• Menyediakan diri untuk cabaran sensori

**Komponen persediaan yang berkesan:**

1. **Terangkan ke mana, apa, dan berapa lama**
   "Kita akan pergi ke klinik. Doktor akan periksa telinga. Kita akan berada di sana kira-kira 30 minit."

2. **Gunakan alat visual**
   Gambar, jadual, cerita sosial, atau video lokasi.

3. **Sediakan alat bantu sensori**
   Fon telinga, mainan tenang, makanan ringan kegemaran.

4. **Rancang "jalan keluar"**
   "Jika kamu perlukan rehat, kita boleh keluar ke kereta."

5. **Beri masa peralihan**
   Jangan tergesa-gesa. Beri amaran 15, 10, 5 minit sebelum keluar.`,
      en: `**Why preparation matters:**

Autistic children often rely on predictability. When they don't know what will happen, their nervous system becomes alert and anxious. Preparation helps them:

• Reduce uncertainty
• Build realistic expectations
• Feel in control
• Prepare for sensory challenges

**Components of effective preparation:**

1. **Explain where, what, and how long**
   "We're going to the clinic. The doctor will check your ears. We'll be there for about 30 minutes."

2. **Use visual tools**
   Pictures, schedules, social stories, or videos of the location.

3. **Prepare sensory tools**
   Headphones, calming toys, favorite snacks.

4. **Plan an "exit strategy"**
   "If you need a break, we can go to the car."

5. **Give transition time**
   Don't rush. Give warnings 15, 10, 5 minutes before leaving.`,
    },
    realLifeExample: {
      bm: 'Keluarga Mei perlu pergi ke majlis perkahwinan. Sebelum ini, setiap majlis berakhir dengan meltdown. Kali ini, mereka mencuba pendekatan baru: 3 hari sebelum majlis, mereka menunjukkan gambar dewan. 1 hari sebelum, mereka berlatih memakai baju kemas. Pada hari majlis, mereka tiba 10 minit lebih awal untuk "meneroka" sebelum orang ramai datang. Mereka membawa fon telinga dan mainan fidget. Apabila Mei mula kelihatan gelisah, mereka keluar sebentar. Majlis itu bukan sempurna, tetapi tiada meltdown besar.',
      en: 'Mei\'s family had to attend a wedding. Previously, every event ended in meltdowns. This time, they tried a new approach: 3 days before, they showed pictures of the hall. 1 day before, they practiced wearing formal clothes. On the day, they arrived 10 minutes early to "explore" before crowds arrived. They brought headphones and fidget toys. When Mei started looking restless, they stepped out briefly. The event wasn\'t perfect, but there was no major meltdown.',
      context: 'public',
    },
    whatParentsCanDo: {
      bm: [
        'Buat rutin persediaan yang konsisten setiap kali keluar rumah.',
        'Gunakan cerita sosial untuk situasi yang baru atau mencabar.',
        'Kemas "beg sensori" yang sentiasa sedia — fon telinga, mainan, makanan.',
        'Berlatih situasi baru terlebih dahulu jika boleh.',
        'Beri pilihan kepada anak: "Mahu bawa mainan dinosaur atau kereta?"',
      ],
      en: [
        'Create a consistent preparation routine every time you leave the house.',
        'Use social stories for new or challenging situations.',
        'Pack a "sensory bag" that\'s always ready — headphones, toys, snacks.',
        'Practice new situations beforehand if possible.',
        'Give your child choices: "Want to bring dinosaur toy or car?"',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan memberitahu anak tentang rancangan pada saat akhir.',
        'Elakkan membuat kejutan, walaupun niat baik.',
        'Jangan tergesa-gesa peralihan — ia menyebabkan tekanan.',
        'Elakkan meninggalkan alat bantu sensori di rumah kerana "malu."',
      ],
      en: [
        'Don\'t tell your child about plans at the last minute.',
        'Avoid surprises, even with good intentions.',
        'Don\'t rush transitions — it causes stress.',
        'Avoid leaving sensory tools at home because of embarrassment.',
      ],
    },
    emotionalValidation: {
      bm: 'Persediaan yang teliti memerlukan masa dan tenaga. Kadang-kadang anda mungkin berasa penat memikirkan setiap butiran. Itu normal. Tetapi setiap perjalanan yang lancar adalah bukti usaha anda. Anda sedang membina keyakinan anak anda terhadap dunia luar.',
      en: 'Careful preparation requires time and energy. Sometimes you might feel tired thinking about every detail. That\'s normal. But every smooth outing is proof of your effort. You\'re building your child\'s confidence in the outside world.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Setiap anak adalah unik. Sesuaikan strategi ini untuk keperluan khusus anak anda.',
      en: 'This content is for educational purposes only and is not medical advice. Every child is unique. Adapt these strategies to your child\'s specific needs.',
    },
    suggestedFollowUp: [
      {
        id: 'why-routine-feels-like-safety',
        title: {
          bm: 'Mengapa Rutin Terasa Seperti Keselamatan',
          en: 'Why Routine Feels Like Safety',
        },
      },
      {
        id: 'sensory-overload-explained',
        title: {
          bm: 'Sensory Overload Dijelaskan Dengan Mudah',
          en: 'Sensory Overload Explained Simply',
        },
      },
    ],
  },

  {
    id: 'understanding-invisible-progress',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'growth',
    title: {
      bm: 'Memahami Kemajuan Yang Tidak Kelihatan',
      en: 'Understanding Invisible Progress',
    },
    summary: {
      bm: 'Belajar mengenali dan menghargai kemajuan anak anda yang mungkin tidak kelihatan kepada orang lain.',
      en: 'Learn to recognize and appreciate your child\'s progress that may not be visible to others.',
    },
    gentleOpening: {
      bm: 'Apabila orang bertanya "Adakah dia sudah bercakap?" atau "Adakah dia sudah makan makanan baru?", ia boleh terasa sangat memenatkan. Tetapi kemajuan sebenar sering berlaku dalam cara yang tidak kelihatan kepada dunia luar. Dan anda — anda melihatnya.',
      en: 'When people ask "Is he talking yet?" or "Is she eating new foods?", it can feel very exhausting. But real progress often happens in ways invisible to the outside world. And you — you see it.',
    },
    coreExplanation: {
      bm: `**Apa itu kemajuan yang tidak kelihatan?**

Kemajuan tidak selalu bermaksud pencapaian yang "besar" atau "normal." Untuk anak autistik, kemajuan mungkin kelihatan seperti:

• **Regulasi emosi** — Meltdown yang lebih pendek, atau anak yang memberitahu mereka perlukan rehat
• **Toleransi sensori** — Berdiri di kedai selama 5 minit tanpa menutup telinga (dulu hanya 30 saat)
• **Fleksibiliti** — Menerima perubahan kecil tanpa tekanan yang besar
• **Kepercayaan** — Datang kepada anda apabila mereka berasa overwhelmed
• **Kesedaran diri** — "Mama, telinga saya pening" (mengenali keperluan mereka)

**Mengapa ini penting:**
Apabila kita hanya mengukur kemajuan berdasarkan "milestone" konvensional, kita terlepas banyak kemenangan. Dan kemenangan kecil ini adalah asas kepada kemenangan besar.

**Orang lain mungkin tidak nampak:**
- Bahawa anak anda dulu tidak boleh masuk kedai langsung
- Bahawa dulu meltdown berlangsung 45 minit, sekarang 15 minit
- Bahawa anak anda sekarang bertanya soalan, dulu hanya senyap

Tetapi anda nampak. Dan itu yang paling penting.`,
      en: `**What is invisible progress?**

Progress doesn't always mean "big" or "normal" achievements. For an autistic child, progress might look like:

• **Emotional regulation** — Shorter meltdowns, or a child who tells you they need a break
• **Sensory tolerance** — Standing in a store for 5 minutes without covering ears (used to be only 30 seconds)
• **Flexibility** — Accepting small changes without major stress
• **Trust** — Coming to you when they feel overwhelmed
• **Self-awareness** — "Mama, my ears are buzzing" (recognizing their needs)

**Why this matters:**
When we only measure progress by conventional "milestones," we miss many victories. And these small wins are the foundation for bigger ones.

**Others may not see:**
- That your child used to not be able to enter stores at all
- That meltdowns used to last 45 minutes, now 15 minutes
- That your child now asks questions, used to just be silent

But you see it. And that's what matters most.`,
    },
    realLifeExample: {
      bm: 'Nenek Rahim bertanya, "Bila dia nak bercakap macam budak lain?" Ibunya berasa sakit hati. Tetapi dia tahu apa yang nenek tidak nampak: bulan lepas, Rahim tidak boleh duduk di meja makan bersama keluarga. Sekarang dia boleh duduk selama 10 minit. Dulu dia menangis apabila melihat makanan baru. Sekarang dia menyentuh dan menciumnya. Ini adalah kemajuan yang BESAR — hanya tidak kelihatan kepada orang yang tidak mengenali perjalanan mereka.',
      en: 'Rahim\'s grandmother asked, "When will he talk like other kids?" His mother felt hurt. But she knew what grandmother didn\'t see: last month, Rahim couldn\'t sit at the dinner table with family. Now he can sit for 10 minutes. He used to cry when seeing new food. Now he touches and smells it. These are HUGE wins — just not visible to those who don\'t know their journey.',
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Catat kemajuan kecil dalam jurnal — anda akan terkejut melihat perubahan dari masa ke masa.',
        'Ubah cara anda mengukur kejayaan — fokus kepada pertumbuhan individu, bukan perbandingan.',
        'Kongsi kemenangan dengan orang yang memahami — komuniti sokongan.',
        'Raikan kemajuan dengan anak anda: "Hari ini kamu tunggu dengan sabar. Hebat!"',
        'Ingatkan diri sendiri: Kemajuan adalah spiral, bukan garis lurus.',
      ],
      en: [
        'Record small progress in a journal — you\'ll be surprised by changes over time.',
        'Change how you measure success — focus on individual growth, not comparison.',
        'Share wins with people who understand — support communities.',
        'Celebrate progress with your child: "Today you waited patiently. Amazing!"',
        'Remind yourself: Progress is a spiral, not a straight line.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan membandingkan anak anda dengan kanak-kanak lain atau "milestone" standard.',
        'Elakkan meremehkan kemenangan kecil — ia adalah asas.',
        'Jangan biarkan komen orang lain membuatkan anda lupa apa yang anda tahu.',
        'Elakkan tekanan untuk menunjukkan "bukti" kemajuan kepada semua orang.',
      ],
      en: [
        'Don\'t compare your child to other children or "standard" milestones.',
        'Avoid dismissing small wins — they are the foundation.',
        'Don\'t let others\' comments make you forget what you know.',
        'Avoid pressure to show "proof" of progress to everyone.',
      ],
    },
    emotionalValidation: {
      bm: 'Anda melihat perkara yang orang lain tidak nampak. Anda meraikan kemenangan yang dunia tidak mengiktiraf. Itu bukan delusi — itu adalah cinta yang mendalam dan pemahaman yang sebenar. Anda adalah pakar dalam anak anda sendiri.',
      en: 'You see things others don\'t see. You celebrate victories the world doesn\'t recognize. That\'s not delusion — it\'s deep love and real understanding. You are the expert on your own child.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Untuk penilaian perkembangan yang komprehensif, sila rujuk kepada pakar pediatrik perkembangan.',
      en: 'This content is for educational purposes only and is not medical advice. For comprehensive developmental assessment, please consult a developmental pediatrician.',
    },
    suggestedFollowUp: [
      {
        id: 'why-comparing-children-hurts',
        title: {
          bm: 'Mengapa Membandingkan Anak Menyakiti Semua Orang',
          en: 'Why Comparing Children Hurts Everyone',
        },
      },
      {
        id: 'autism-not-parenting-failure',
        title: {
          bm: 'Autisme Bukan Kegagalan Keibubapaan',
          en: 'Autism Is Not a Parenting Failure',
        },
      },
    ],
  },

  {
    id: 'why-comparing-children-hurts',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'growth',
    title: {
      bm: 'Mengapa Membandingkan Anak Menyakiti Semua Orang',
      en: 'Why Comparing Children Hurts Everyone',
    },
    summary: {
      bm: 'Memahami kesan perbandingan dan bagaimana melepaskannya untuk kebaikan anak dan diri anda.',
      en: 'Understanding the impact of comparison and how to let it go for your child\'s and your own wellbeing.',
    },
    gentleOpening: {
      bm: '"Anak jiran dah pandai baca. Anak kawan dah boleh makan sendiri. Kenapa anak saya..." Jika fikiran seperti ini pernah menghantui anda, anda tidak bersendirian. Perbandingan adalah perkara semula jadi, tetapi ia juga boleh menjadi racun yang perlahan.',
      en: '"The neighbor\'s child can already read. My friend\'s child can already eat alone. Why can\'t my child..." If thoughts like these have haunted you, you\'re not alone. Comparison is natural, but it can also be a slow poison.',
    },
    coreExplanation: {
      bm: `**Mengapa kita membandingkan:**
Otak manusia secara semula jadi mencari corak dan perbandingan. Ia adalah cara kita memahami dunia. Tetapi apabila melibatkan anak-anak, perbandingan boleh menjadi berbahaya.

**Bagaimana perbandingan menyakiti ANAK:**
• Anak merasakan kekecewaan anda, walaupun anda tidak cakap
• Mereka mungkin mula berasa "rosak" atau "tidak cukup baik"
• Tekanan untuk mencapai boleh menyebabkan kebimbangan
• Mereka mungkin menolak untuk mencuba kerana takut gagal

**Bagaimana perbandingan menyakiti ANDA:**
• Rasa bersalah dan kegagalan yang berterusan
• Tidak dapat menikmati kemajuan sebenar anak anda
• Hubungan yang tegang dengan keluarga dan kawan yang "berjaya"
• Burnout kerana sentiasa mengejar standard orang lain

**Kebenaran yang sukar:**
Membandingkan anak autistik dengan anak neurotipical adalah seperti membandingkan ikan dengan burung — mereka cemerlang dalam dunia yang berbeza.

**Perbandingan yang lebih sihat:**
- Anak anda hari ini vs anak anda 3 bulan lalu
- Kekuatan unik anak anda (bukan kelemahan berbanding orang lain)`,
      en: `**Why we compare:**
The human brain naturally looks for patterns and comparisons. It's how we understand the world. But when it comes to children, comparison can become harmful.

**How comparison hurts the CHILD:**
• Children sense your disappointment, even if you don't say it
• They may start feeling "broken" or "not good enough"
• Pressure to achieve can cause anxiety
• They may refuse to try because they fear failure

**How comparison hurts YOU:**
• Continuous guilt and sense of failure
• Unable to enjoy your child's real progress
• Strained relationships with "successful" family and friends
• Burnout from constantly chasing others' standards

**The hard truth:**
Comparing an autistic child to a neurotypical child is like comparing a fish to a bird — they excel in different worlds.

**Healthier comparisons:**
- Your child today vs your child 3 months ago
- Your child's unique strengths (not weaknesses compared to others)`,
    },
    realLifeExample: {
      bm: 'Setiap kali Zurina pergi ke rumah abangnya, dia melihat anak saudara sebaya dengan anaknya yang sudah boleh baca, tulis, dan bermain sukan. Anaknya, Imran, masih bergelut dengan pertuturan. Zurina pulang dengan perasaan berat. Satu hari, suaminya berkata, "Cuba ingat — Imran bulan lepas tidak boleh tahan berada di sini selama 10 minit. Hari ini dia bermain dengan tenang selama satu jam." Zurina mula melihat dengan mata yang berbeza. Perbandingan dengan anak saudara tidak hilang sepenuhnya, tetapi ia mula digantikan dengan penghargaan terhadap perjalanan Imran sendiri.',
      en: 'Every time Zurina visited her brother\'s house, she saw her nephew — the same age as her son — already reading, writing, and playing sports. Her son, Imran, still struggled with speech. Zurina would return home feeling heavy. One day, her husband said, "Remember — last month Imran couldn\'t handle being here for 10 minutes. Today he played calmly for an hour." Zurina started seeing with different eyes. The comparison with her nephew didn\'t completely disappear, but it began to be replaced with appreciation for Imran\'s own journey.',
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Sedar apabila anda sedang membandingkan — ia langkah pertama.',
        'Gantikan "Kenapa dia tidak boleh..." dengan "Apa yang dia boleh sekarang?"',
        'Hadkan masa di media sosial yang menunjukkan "pencapaian" anak orang lain.',
        'Cari komuniti ibu bapa yang memahami — perbandingan berkurang di situ.',
        'Ingatkan diri: Setiap anak ada timeline sendiri.',
      ],
      en: [
        'Notice when you\'re comparing — it\'s the first step.',
        'Replace "Why can\'t he..." with "What can he do now?"',
        'Limit time on social media showing others\' children\'s "achievements."',
        'Find parent communities who understand — comparison reduces there.',
        'Remind yourself: Every child has their own timeline.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan membandingkan anak anda dengan adik-beradik di hadapan mereka.',
        'Elakkan bertanya soalan perbandingan kepada pakar: "Adakah dia normal?"',
        'Jangan memaksa anak mencapai milestone hanya untuk "catch up."',
        'Elakkan menyalahkan diri jika anda terperangkap dalam perbandingan — ia normal.',
      ],
      en: [
        'Don\'t compare your child with siblings in front of them.',
        'Avoid asking comparison questions to specialists: "Is he normal?"',
        'Don\'t push your child to reach milestones just to "catch up."',
        'Avoid blaming yourself if you get trapped in comparison — it\'s normal.',
      ],
    },
    emotionalValidation: {
      bm: 'Perbandingan datang dari cinta — anda mahu yang terbaik untuk anak anda. Tetapi cinta yang sama boleh membantu anda melepaskannya. Anak anda tidak perlu menjadi seperti orang lain. Mereka hanya perlu menjadi versi terbaik diri mereka sendiri — dan anda sudah membantu mereka ke sana.',
      en: 'Comparison comes from love — you want the best for your child. But that same love can help you let it go. Your child doesn\'t need to be like anyone else. They just need to become the best version of themselves — and you\'re already helping them get there.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika perasaan perbandingan menyebabkan tekanan yang berat, sila pertimbangkan untuk berbincang dengan kaunselor.',
      en: 'This content is for educational purposes only and is not medical advice. If comparison feelings are causing heavy stress, please consider speaking with a counselor.',
    },
    suggestedFollowUp: [
      {
        id: 'understanding-invisible-progress',
        title: {
          bm: 'Memahami Kemajuan Yang Tidak Kelihatan',
          en: 'Understanding Invisible Progress',
        },
      },
      {
        id: 'when-parents-feel-burnt-out',
        title: {
          bm: 'Bila Ibu Bapa Berasa Letih Melampau',
          en: 'When Parents Feel Burnt Out',
        },
      },
    ],
  },

  {
    id: 'when-parents-feel-burnt-out',
    moduleId: 'general',
    level: 'beginner',
    educationLevel: 'community',
    title: {
      bm: 'Bila Ibu Bapa Berasa Letih Melampau — Dan Mengapa Ia Okay',
      en: 'When Parents Feel Burnt Out — And Why It\'s Okay',
    },
    summary: {
      bm: 'Mengakui keletihan ibu bapa dan belajar cara menjaga diri sendiri tanpa rasa bersalah.',
      en: 'Acknowledging parental burnout and learning how to take care of yourself without guilt.',
    },
    gentleOpening: {
      bm: 'Jika anda membaca ini dengan mata yang penat, dengan hati yang berat, atau dengan perasaan "Saya tidak tahu berapa lama lagi saya boleh bertahan" — saya mahu anda tahu: anda tidak bersendirian. Dan perasaan ini tidak bermakna anda ibu bapa yang buruk.',
      en: 'If you\'re reading this with tired eyes, a heavy heart, or a feeling of "I don\'t know how much longer I can hold on" — I want you to know: you\'re not alone. And this feeling doesn\'t mean you\'re a bad parent.',
    },
    coreExplanation: {
      bm: `**Apa itu burnout ibu bapa?**

Burnout bukan sekadar penat biasa. Ia adalah keletihan fizikal, emosi, dan mental yang berlaku apabila tekanan berterusan melebihi kemampuan anda untuk pulih.

**Tanda-tanda burnout:**
• Keletihan yang tidak hilang walaupun tidur
• Perasaan "kosong" atau terputus dari emosi
• Cepat marah atau menangis tanpa sebab jelas
• Rasa bersalah yang berterusan
• Kehilangan keseronokan dalam aktiviti yang dulu disukai
• Berfikir "Saya tidak cukup baik" berulang kali
• Kesan fizikal: sakit kepala, masalah tidur, perubahan selera

**Mengapa ibu bapa anak autistik berisiko tinggi:**
• Keperluan yang berterusan dan tidak menentu
• Kurang tidur kerana anak yang sukar tidur
• Tekanan kewangan dari terapi dan rawatan
• Perasaan terasing dari keluarga dan kawan
• Kurang masa untuk diri sendiri — sentiasa "on duty"
• Berdepan dengan stigma dan salah faham masyarakat

**Kebenaran penting:**
Burnout BUKAN kelemahan. Ia adalah tanda bahawa anda telah memberi terlalu banyak tanpa menerima cukup. Ia adalah loceng penggera, bukan kegagalan.`,
      en: `**What is parental burnout?**

Burnout isn't just regular tiredness. It's physical, emotional, and mental exhaustion that happens when continuous stress exceeds your ability to recover.

**Signs of burnout:**
• Tiredness that doesn't go away even with sleep
• Feeling "empty" or disconnected from emotions
• Quick to anger or cry without clear reason
• Continuous feelings of guilt
• Loss of enjoyment in activities once loved
• Thinking "I'm not good enough" repeatedly
• Physical effects: headaches, sleep problems, appetite changes

**Why parents of autistic children are high risk:**
• Continuous and unpredictable needs
• Sleep deprivation from children who struggle with sleep
• Financial stress from therapy and treatments
• Feeling isolated from family and friends
• No time for yourself — always "on duty"
• Facing stigma and society's misunderstanding

**Important truth:**
Burnout is NOT weakness. It's a sign that you've given too much without receiving enough. It's an alarm bell, not failure.`,
    },
    realLifeExample: {
      bm: 'Siti tidak ingat bila terakhir dia tidur lebih dari 4 jam berturut-turut. Anaknya, Rayyan, 6 tahun, bangun setiap malam. Siang hari, Siti menguruskan terapi, sekolah, dan meltdown. Suaminya bekerja jauh. Satu hari, semasa memandu, Siti mula menangis tanpa henti. Dia berhenti di tepi jalan dan berfikir, "Saya tidak boleh lagi." Itu adalah hari dia menyedari dia memerlukan bantuan. Dia menghubungi kaunselor, mula meminta bantuan dari jiran, dan belajar bahawa menjaga diri sendiri bukan pengkhianatan kepada Rayyan — ia adalah cara untuk terus mampu menjaganya.',
      en: 'Siti couldn\'t remember when she last slept more than 4 hours straight. Her son, Rayyan, age 6, woke up every night. Daytime, Siti managed therapy, school, and meltdowns. Her husband worked far away. One day, while driving, Siti started crying uncontrollably. She pulled over and thought, "I can\'t anymore." That was the day she realized she needed help. She contacted a counselor, started asking neighbors for help, and learned that taking care of herself wasn\'t betraying Rayyan — it was how to continue being able to care for him.',
      context: 'home',
    },
    whatParentsCanDo: {
      bm: [
        'Akui perasaan anda — burnout adalah nyata dan valid.',
        'Minta bantuan — ini bukan kelemahan, ini keperluan.',
        'Jadualkan masa untuk diri sendiri, walaupun hanya 15 minit sehari.',
        'Hubungi komuniti sokongan — ibu bapa lain yang memahami.',
        'Pertimbangkan sokongan profesional — kaunseling membantu.',
        'Turunkan standard — rumah tidak perlu sempurna.',
      ],
      en: [
        'Acknowledge your feelings — burnout is real and valid.',
        'Ask for help — this isn\'t weakness, it\'s necessity.',
        'Schedule time for yourself, even just 15 minutes a day.',
        'Connect with support communities — other parents who understand.',
        'Consider professional support — counseling helps.',
        'Lower standards — the house doesn\'t need to be perfect.',
      ],
    },
    whatNotToDo: {
      bm: [
        'Jangan abaikan tanda-tanda amaran badan dan minda anda.',
        'Elakkan berfikir anda perlu "kuat" sepanjang masa.',
        'Jangan bandingkan diri dengan ibu bapa lain yang kelihatan "okay."',
        'Elakkan rasa bersalah kerana memerlukan rehat — anda bukan mesin.',
      ],
      en: [
        'Don\'t ignore warning signs from your body and mind.',
        'Avoid thinking you need to be "strong" all the time.',
        'Don\'t compare yourself to other parents who seem "okay."',
        'Avoid guilt for needing rest — you\'re not a machine.',
      ],
    },
    emotionalValidation: {
      bm: 'Anda telah memberikan segalanya. Setiap hari, anda bangkit walaupun penat. Anda mencari jawapan, anda belajar, anda mencuba. Keletihan yang anda rasa adalah bukti cinta anda. Tetapi cinta juga bermaksud menjaga diri sendiri supaya anda dapat terus mencintai. Anda layak untuk berehat. Anda layak untuk disokong. Anda cukup baik — sekarang, dan sentiasa.',
      en: 'You\'ve given everything. Every day, you rise even when exhausted. You search for answers, you learn, you try. The exhaustion you feel is proof of your love. But love also means taking care of yourself so you can continue to love. You deserve to rest. You deserve to be supported. You are good enough — now, and always.',
    },
    safetyDisclaimer: {
      bm: 'Kandungan ini adalah untuk pendidikan sahaja dan bukan nasihat perubatan. Jika anda mengalami fikiran untuk menyakiti diri sendiri atau berasa sangat tertekan, sila hubungi talian bantuan kesihatan mental atau pergi ke hospital terdekat. Anda penting.',
      en: 'This content is for educational purposes only and is not medical advice. If you\'re experiencing thoughts of self-harm or feeling severely distressed, please contact a mental health helpline or go to the nearest hospital. You matter.',
    },
    suggestedFollowUp: [
      {
        id: 'autism-not-parenting-failure',
        title: {
          bm: 'Autisme Bukan Kegagalan Keibubapaan',
          en: 'Autism Is Not a Parenting Failure',
        },
      },
      {
        id: 'why-comparing-children-hurts',
        title: {
          bm: 'Mengapa Membandingkan Anak Menyakiti Semua Orang',
          en: 'Why Comparing Children Hurts Everyone',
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

// Helper function to get general parenting articles
export const getGeneralArticles = (): EducationalContent[] => {
  return educationalModules.filter(m => m.moduleId === 'general');
};

// Helper function to get articles by education level
export const getArticlesByEducationLevel = (level: EducationalLevel): EducationalContent[] => {
  return educationalModules.filter(m => m.educationLevel === level);
};

// Helper function to search articles
export const searchArticles = (query: string, language: 'en' | 'bm'): EducationalContent[] => {
  const lowerQuery = query.toLowerCase();
  return educationalModules.filter(m => 
    m.title[language].toLowerCase().includes(lowerQuery) ||
    m.summary[language].toLowerCase().includes(lowerQuery)
  );
};
