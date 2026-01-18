// ============================================================
// EDUCATIONAL MODULES DATA - BILINGUAL SCHEMA (EN + BM)
// Supports language toggle without reloading
// ============================================================

export type EducationalLevel = 
  | 'awareness'     // 🟢 Start Here
  | 'daily-life'    // 🟡 Daily Life
  | 'emotional'     // 🟠 Emotional Regulation
  | 'growth'        // 🔵 Growth & Insight
  | 'community';    // 🟣 Community & Advocacy

export interface BilingualText {
  en: string;
  ms: string;
}

export interface EducationalArticle {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  content: BilingualText;
  level: 'beginner' | 'intermediate' | 'advanced';
  educationLevel: EducationalLevel;
  moduleId: string;
  disclaimer: BilingualText;
  readTimeMinutes?: number;
}

const DEFAULT_DISCLAIMER: BilingualText = {
  en: "This content is for educational and supportive purposes only, not medical advice. Please consult a professional if needed.",
  ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan nasihat perubatan. Sila rujuk profesional jika perlu."
};

// Helper to get text by language
export const getText = (text: BilingualText, language: 'en' | 'bm'): string => {
  return language === 'bm' ? text.ms : text.en;
};

export const educationalModules: EducationalArticle[] = [
  // ============================================================
  // SENSORY SECTION - 5 BILINGUAL ARTICLES
  // ============================================================
  
  // SENSORY ARTICLE 1
  {
    id: 'sensory-what-is-sensory-processing',
    title: {
      en: 'What Is Sensory Processing?',
      ms: 'Apakah Pemprosesan Sensori?'
    },
    summary: {
      en: 'Understanding how your child experiences the world through their senses.',
      ms: 'Memahami bagaimana anak anda mengalami dunia melalui deria mereka.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'sensory',
    disclaimer: DEFAULT_DISCLAIMER,
    readTimeMinutes: 3,
    content: {
      en: `## How Your Child Experiences the World

Every moment, your child's brain is receiving information from the world around them — sounds, lights, textures, smells, movements. This is called **sensory processing**.

For some children, this process works differently. Their brain may receive too much information (hypersensitive) or too little (hyposensitive). Neither is wrong — it's simply how their nervous system is wired.

---

## The Eight Senses

You probably learned about five senses in school. But there are actually eight that affect how children experience life:

1. **Sight** — brightness, colors, movement
2. **Sound** — volume, pitch, background noise
3. **Touch** — textures, pressure, temperature
4. **Smell** — strong scents, subtle odors
5. **Taste** — flavors, food textures
6. **Vestibular** — balance and movement
7. **Proprioception** — body awareness and position
8. **Interoception** — internal feelings like hunger or pain

---

## Why This Matters

When you understand sensory processing, you can see your child's behavior in a new light. A child who avoids hugs may not be rejecting you — they may find touch overwhelming. A child who spins constantly may be seeking movement their body craves.

---

## Signs of Sensory Differences

Some parents notice their child:
- Covers ears at everyday sounds
- Avoids certain clothing textures
- Seeks out deep pressure or crashes into things
- Has strong food preferences based on texture
- Gets overwhelmed in busy environments

---

## What You Can Do

1. **Observe without judgment** — notice patterns in their reactions
2. **Create safe spaces** — offer quiet corners and comfort items
3. **Respect their limits** — forcing exposure often backfires
4. **Learn their language** — their behavior is communication

---

> *"Your child isn't being difficult. They're experiencing the world differently."*
`,
      ms: `## Bagaimana Anak Anda Mengalami Dunia

Setiap saat, otak anak anda menerima maklumat dari dunia sekitar — bunyi, cahaya, tekstur, bau, pergerakan. Ini dipanggil **pemprosesan sensori**.

Bagi sesetengah kanak-kanak, proses ini berfungsi dengan cara yang berbeza. Otak mereka mungkin menerima terlalu banyak maklumat (hipersensitif) atau terlalu sedikit (hiposensitif). Kedua-duanya tidak salah — ia hanyalah cara sistem saraf mereka berfungsi.

---

## Lapan Deria

Anda mungkin belajar tentang lima deria di sekolah. Tetapi sebenarnya ada lapan yang mempengaruhi cara kanak-kanak mengalami kehidupan:

1. **Penglihatan** — kecerahan, warna, pergerakan
2. **Pendengaran** — kelantangan, nada, bunyi latar
3. **Sentuhan** — tekstur, tekanan, suhu
4. **Bau** — bau yang kuat, bau halus
5. **Rasa** — perisa, tekstur makanan
6. **Vestibular** — keseimbangan dan pergerakan
7. **Proprioception** — kesedaran badan dan posisi
8. **Interoception** — perasaan dalaman seperti lapar atau sakit

---

## Mengapa Ini Penting

Apabila anda memahami pemprosesan sensori, anda boleh melihat tingkah laku anak anda dengan perspektif baru. Kanak-kanak yang mengelak pelukan mungkin bukan menolak anda — mereka mungkin mendapati sentuhan terlalu membebankan. Kanak-kanak yang sentiasa berpusing mungkin mencari pergerakan yang diperlukan tubuh mereka.

---

## Tanda-tanda Perbezaan Sensori

Sesetengah ibu bapa perhatikan anak mereka:
- Menutup telinga pada bunyi biasa
- Mengelak tekstur pakaian tertentu
- Mencari tekanan dalam atau melanggar benda
- Mempunyai pilihan makanan yang kuat berdasarkan tekstur
- Menjadi terlalu tertekan di persekitaran yang sibuk

---

## Apa yang Anda Boleh Lakukan

1. **Perhatikan tanpa menghakimi** — perhatikan corak dalam reaksi mereka
2. **Cipta ruang selamat** — sediakan sudut tenang dan barang keselesaan
3. **Hormati had mereka** — memaksa pendedahan sering memburukkan keadaan
4. **Pelajari bahasa mereka** — tingkah laku mereka adalah komunikasi

---

> *"Anak anda bukan susah. Mereka mengalami dunia dengan cara yang berbeza."*
`
    }
  },

  // SENSORY ARTICLE 2
  {
    id: 'sensory-creating-calm-environment',
    title: {
      en: 'Creating a Calm Environment at Home',
      ms: 'Mencipta Persekitaran Tenang di Rumah'
    },
    summary: {
      en: 'Simple changes to make your home more comfortable for a sensory-sensitive child.',
      ms: 'Perubahan mudah untuk menjadikan rumah anda lebih selesa untuk anak yang sensitif sensori.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'sensory',
    disclaimer: DEFAULT_DISCLAIMER,
    readTimeMinutes: 3,
    content: {
      en: `## Your Home as a Safe Haven

For a child with sensory sensitivities, the world can feel overwhelming. Your home can be their place of refuge — a space where their nervous system can rest and recover.

This doesn't mean expensive renovations. Small, thoughtful changes can make a big difference.

---

## Lighting Matters

Harsh lighting can be distressing. Consider:
- Using warm, soft bulbs instead of fluorescent lights
- Adding dimmer switches for flexibility
- Creating cozy corners with gentle lamp light
- Using natural light when possible

---

## Managing Sound

Background noise that adults filter out can be overwhelming for sensitive children:
- Reduce TV background noise
- Use soft furnishings to absorb sound
- Create a quiet zone away from appliances
- Consider white noise machines for sleep

---

## Touch-Friendly Spaces

Think about textures your child encounters daily:
- Offer clothing without scratchy tags
- Use soft bedding they choose
- Have a variety of textures available for exploration
- Respect their texture preferences — don't force

---

## Creating a Calm Corner

Every home benefits from a dedicated calm space:
- A bean bag or soft cushions
- Dim lighting or fairy lights
- Noise-canceling headphones available
- Comfort objects within reach
- No demands — just rest

---

## The Power of Predictability

A calm home is also a predictable home:
- Keep belongings in consistent places
- Maintain visual order without being sterile
- Use visual schedules if helpful
- Announce changes before they happen

---

## Start Small

You don't need to change everything at once. Pick one area — perhaps your child's bedroom or a corner of the living room — and make it their sensory-safe space.

Watch how they respond. Let their reactions guide your next steps.

---

> *"A calm environment isn't about perfection. It's about understanding what your child needs to feel safe."*
`,
      ms: `## Rumah Anda sebagai Tempat Perlindungan

Bagi kanak-kanak dengan sensitiviti sensori, dunia boleh terasa membebankan. Rumah anda boleh menjadi tempat perlindungan mereka — ruang di mana sistem saraf mereka boleh berehat dan pulih.

Ini tidak bermaksud pengubahsuaian yang mahal. Perubahan kecil yang bertimbang rasa boleh membuat perbezaan besar.

---

## Pencahayaan Penting

Pencahayaan yang keras boleh menyusahkan. Pertimbangkan:
- Menggunakan mentol lembut dan hangat berbanding lampu fluoresen
- Menambah suis pemeredap untuk fleksibiliti
- Mencipta sudut selesa dengan cahaya lampu yang lembut
- Menggunakan cahaya semula jadi apabila boleh

---

## Mengurus Bunyi

Bunyi latar yang orang dewasa tapis boleh membebankan untuk kanak-kanak sensitif:
- Kurangkan bunyi TV latar belakang
- Gunakan perabot lembut untuk menyerap bunyi
- Cipta zon tenang jauh dari peralatan
- Pertimbangkan mesin bunyi putih untuk tidur

---

## Ruang Mesra Sentuhan

Fikirkan tentang tekstur yang anak anda temui setiap hari:
- Tawarkan pakaian tanpa tag yang gatal
- Gunakan cadar lembut yang mereka pilih
- Sediakan pelbagai tekstur untuk penerokaan
- Hormati pilihan tekstur mereka — jangan paksa

---

## Mencipta Sudut Tenang

Setiap rumah mendapat manfaat daripada ruang tenang khusus:
- Beg kacang atau kusyen lembut
- Pencahayaan malap atau lampu pari-pari
- Fon kepala penyekat bunyi tersedia
- Objek keselesaan dalam jangkauan
- Tiada tuntutan — hanya rehat

---

## Kuasa Kebolehramalan

Rumah yang tenang juga adalah rumah yang boleh diramal:
- Simpan barang-barang di tempat yang konsisten
- Kekalkan susunan visual tanpa menjadi steril
- Gunakan jadual visual jika membantu
- Umumkan perubahan sebelum ia berlaku

---

## Mulakan dengan Kecil

Anda tidak perlu mengubah segala-galanya sekaligus. Pilih satu kawasan — mungkin bilik tidur anak anda atau sudut ruang tamu — dan jadikannya ruang selamat sensori mereka.

Perhatikan bagaimana mereka bertindak balas. Biarkan reaksi mereka membimbing langkah seterusnya anda.

---

> *"Persekitaran yang tenang bukan tentang kesempurnaan. Ia tentang memahami apa yang anak anda perlukan untuk berasa selamat."*
`
    }
  },

  // SENSORY ARTICLE 3
  {
    id: 'sensory-understanding-sensory-seeking',
    title: {
      en: 'Understanding Sensory Seeking Behavior',
      ms: 'Memahami Tingkah Laku Mencari Sensori'
    },
    summary: {
      en: 'Why some children constantly seek intense sensory input and how to support them safely.',
      ms: 'Mengapa sesetengah kanak-kanak sentiasa mencari input sensori yang kuat dan cara menyokong mereka dengan selamat.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'sensory',
    disclaimer: DEFAULT_DISCLAIMER,
    readTimeMinutes: 3,
    content: {
      en: `## When Your Child Can't Sit Still

Does your child constantly jump, spin, crash into furniture, or seek out loud noises? This is called **sensory seeking** — and it's not misbehavior.

Sensory seekers need more input than typical children to feel regulated. Their nervous system is under-responsive, so they actively search for stimulation.

---

## Common Sensory Seeking Behaviors

Parents often notice their child:
- Jumping on beds or trampolines constantly
- Crashing into walls, furniture, or people
- Spinning without getting dizzy
- Chewing on objects or clothing
- Seeking loud music or making noise
- Touching everything and everyone
- Preferring spicy or crunchy foods

---

## Why They Seek Input

Imagine feeling like you're wrapped in bubble wrap, unable to fully sense the world. Sensory seekers are trying to feel present in their bodies. The intense input helps their brain organize and regulate.

This isn't about attention or defiance. It's neurology.

---

## The Challenge for Parents

Sensory seeking can be exhausting to manage:
- Constant supervision for safety
- Furniture and belongings getting damaged
- Social situations becoming difficult
- Worrying about their safety

---

## Safe Ways to Meet Their Needs

Instead of stopping the behavior, redirect it to safer outlets:

**For Movement:**
- Trampolines (indoor or outdoor)
- Swinging
- Swimming
- Climbing structures
- Obstacle courses at home

**For Deep Pressure:**
- Weighted blankets
- Tight hugs (with permission)
- Squishing between cushions
- Heavy work — carrying groceries, pushing carts

**For Oral Input:**
- Chewy tubes or necklaces
- Crunchy foods
- Thick smoothies through straws
- Safe chewing alternatives

---

## When to Seek Help

An occupational therapist (OT) can create a "sensory diet" — a personalized plan of activities to meet your child's needs throughout the day.

This isn't about stopping who they are. It's about giving them safe ways to be themselves.

---

> *"Your child isn't trying to cause chaos. They're trying to feel alive in their body."*
`,
      ms: `## Apabila Anak Anda Tidak Boleh Duduk Diam

Adakah anak anda sentiasa melompat, berpusing, melanggar perabot, atau mencari bunyi yang kuat? Ini dipanggil **mencari sensori** — dan ia bukan salah laku.

Pencari sensori memerlukan lebih banyak input daripada kanak-kanak biasa untuk berasa terkawal. Sistem saraf mereka kurang responsif, jadi mereka secara aktif mencari rangsangan.

---

## Tingkah Laku Mencari Sensori yang Biasa

Ibu bapa sering perhatikan anak mereka:
- Melompat di atas katil atau trampolin sentiasa
- Melanggar dinding, perabot, atau orang
- Berpusing tanpa pening
- Mengunyah objek atau pakaian
- Mencari muzik kuat atau membuat bunyi
- Menyentuh segalanya dan semua orang
- Lebih suka makanan pedas atau rangup

---

## Mengapa Mereka Mencari Input

Bayangkan berasa seperti dibungkus dalam plastik gelembung, tidak dapat merasai dunia sepenuhnya. Pencari sensori cuba berasa hadir dalam badan mereka. Input yang kuat membantu otak mereka mengatur dan mengawal.

Ini bukan tentang perhatian atau degil. Ia neurologi.

---

## Cabaran untuk Ibu Bapa

Mencari sensori boleh meletihkan untuk diurus:
- Pengawasan berterusan untuk keselamatan
- Perabot dan barang-barang rosak
- Situasi sosial menjadi sukar
- Bimbang tentang keselamatan mereka

---

## Cara Selamat untuk Memenuhi Keperluan Mereka

Daripada menghentikan tingkah laku, alihkan ia ke saluran yang lebih selamat:

**Untuk Pergerakan:**
- Trampolin (dalam atau luar rumah)
- Buaian
- Berenang
- Struktur memanjat
- Halangan rintangan di rumah

**Untuk Tekanan Dalam:**
- Selimut berat
- Pelukan kuat (dengan kebenaran)
- Menekan antara kusyen
- Kerja berat — membawa barang runcit, menolak troli

**Untuk Input Mulut:**
- Tiub atau rantai untuk dikunyah
- Makanan rangup
- Smoothie pekat melalui straw
- Alternatif mengunyah yang selamat

---

## Bila Perlu Mencari Bantuan

Ahli terapi pekerjaan (OT) boleh mencipta "diet sensori" — rancangan aktiviti yang diperibadikan untuk memenuhi keperluan anak anda sepanjang hari.

Ini bukan tentang menghentikan siapa mereka. Ia tentang memberi mereka cara selamat untuk menjadi diri sendiri.

---

> *"Anak anda bukan cuba menyebabkan kekacauan. Mereka cuba berasa hidup dalam badan mereka."*
`
    }
  },

  // SENSORY ARTICLE 4
  {
    id: 'sensory-helping-with-food-textures',
    title: {
      en: 'Helping Your Child with Food Textures',
      ms: 'Membantu Anak Anda dengan Tekstur Makanan'
    },
    summary: {
      en: 'Understanding why picky eating may be sensory-related and gentle strategies to expand their diet.',
      ms: 'Memahami mengapa memilih makanan mungkin berkaitan sensori dan strategi lembut untuk mengembangkan diet mereka.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'sensory',
    disclaimer: DEFAULT_DISCLAIMER,
    readTimeMinutes: 3,
    content: {
      en: `## When Eating Is Hard

If your child only eats five foods, gags at new textures, or melts down at mealtimes, you're not alone. Many children with sensory differences have intense reactions to food — not because they're stubborn, but because eating genuinely feels difficult.

---

## Why Textures Matter

For sensory-sensitive children, food isn't just about taste. It's about:
- **Texture** — smooth vs lumpy, crunchy vs mushy
- **Temperature** — some only eat room temperature foods
- **Smell** — strong odors can be overwhelming
- **Appearance** — mixed foods or "touching" foods on a plate
- **Mouth feel** — how food moves and feels when chewing

A food that seems simple to us can feel genuinely distressing to them.

---

## Common Signs of Sensory-Based Eating Challenges

- Only eating specific brands or preparations
- Gagging or vomiting with new textures
- Preferring only crunchy OR only smooth foods
- Refusing foods that "touch" on the plate
- Strong reactions to food smells
- Needing foods at specific temperatures

---

## What NOT to Do

- **Don't force them to eat** — this increases anxiety around food
- **Don't punish or bribe** — it creates negative associations
- **Don't compare** to siblings or other children
- **Don't assume** they'll "grow out of it"

---

## Gentle Strategies That Help

**Start with exposure, not eating:**
- Let them touch, smell, or play with food
- Put new foods on the plate with no expectation
- Model eating without commenting on their choices

**Build on safe foods:**
- If they eat chicken nuggets, try different shapes
- If they like smooth yogurt, add tiny textures gradually
- Change one element at a time (shape, brand, presentation)

**Reduce mealtime pressure:**
- Keep mealtimes calm and short
- Offer their safe foods alongside new ones
- Celebrate any interaction with new food

**Consider food chaining:**
- Connect new foods to accepted ones through small steps
- Example: French fries → sweet potato fries → roasted sweet potato

---

## When to Seek Support

If your child's diet is extremely limited, affecting growth, or causing significant family stress, consider consulting:
- A pediatric feeding therapist
- An occupational therapist (OT)
- A pediatric dietitian familiar with sensory issues

---

> *"Your child isn't rejecting your cooking. Their brain is protecting them from what feels dangerous."*
`,
      ms: `## Apabila Makan Adalah Sukar

Jika anak anda hanya makan lima jenis makanan, tersedak pada tekstur baru, atau mengalami krisis emosi semasa waktu makan, anda tidak bersendirian. Ramai kanak-kanak dengan perbezaan sensori mempunyai reaksi yang kuat terhadap makanan — bukan kerana mereka degil, tetapi kerana makan benar-benar terasa sukar.

---

## Mengapa Tekstur Penting

Bagi kanak-kanak yang sensitif sensori, makanan bukan hanya tentang rasa. Ia tentang:
- **Tekstur** — licin vs berketul, rangup vs lembik
- **Suhu** — ada yang hanya makan makanan suhu bilik
- **Bau** — bau yang kuat boleh membebankan
- **Rupa** — makanan bercampur atau makanan yang "menyentuh" pada pinggan
- **Rasa dalam mulut** — bagaimana makanan bergerak dan terasa semasa mengunyah

Makanan yang kelihatan mudah kepada kita boleh terasa benar-benar menyusahkan untuk mereka.

---

## Tanda-tanda Biasa Cabaran Makan Berkaitan Sensori

- Hanya makan jenama atau penyediaan tertentu
- Tersedak atau muntah dengan tekstur baru
- Hanya suka makanan rangup ATAU hanya makanan licin
- Menolak makanan yang "menyentuh" pada pinggan
- Reaksi kuat terhadap bau makanan
- Memerlukan makanan pada suhu tertentu

---

## Apa yang TIDAK Perlu Dilakukan

- **Jangan paksa mereka makan** — ini meningkatkan kebimbangan tentang makanan
- **Jangan hukum atau rasuah** — ia mencipta perkaitan negatif
- **Jangan bandingkan** dengan adik-beradik atau kanak-kanak lain
- **Jangan andaikan** mereka akan "membesar daripadanya"

---

## Strategi Lembut yang Membantu

**Mulakan dengan pendedahan, bukan makan:**
- Biar mereka menyentuh, menghidu, atau bermain dengan makanan
- Letakkan makanan baru di pinggan tanpa jangkaan
- Tunjukkan makan tanpa mengulas pilihan mereka

**Bina dari makanan selamat:**
- Jika mereka makan nugget ayam, cuba bentuk berbeza
- Jika mereka suka yogurt licin, tambah tekstur kecil secara beransur-ansur
- Tukar satu elemen pada satu masa (bentuk, jenama, persembahan)

**Kurangkan tekanan waktu makan:**
- Pastikan waktu makan tenang dan pendek
- Tawarkan makanan selamat mereka bersama yang baru
- Raikan sebarang interaksi dengan makanan baru

**Pertimbangkan food chaining:**
- Sambungkan makanan baru kepada yang diterima melalui langkah kecil
- Contoh: French fries → kentang manis goreng → kentang manis panggang

---

## Bila Perlu Mencari Sokongan

Jika diet anak anda sangat terhad, menjejaskan pertumbuhan, atau menyebabkan tekanan keluarga yang ketara, pertimbangkan untuk berunding dengan:
- Ahli terapi pemakanan pediatrik
- Ahli terapi pekerjaan (OT)
- Pakar diet pediatrik yang biasa dengan isu sensori

---

> *"Anak anda bukan menolak masakan anda. Otak mereka melindungi mereka daripada apa yang terasa berbahaya."*
`
    }
  },

  // SENSORY ARTICLE 5
  {
    id: 'sensory-preparing-for-outings',
    title: {
      en: 'Preparing for Outings with a Sensory-Sensitive Child',
      ms: 'Persediaan untuk Keluar dengan Anak yang Sensitif Sensori'
    },
    summary: {
      en: 'Practical tips for navigating public spaces with less stress and more success.',
      ms: 'Tips praktikal untuk menavigasi ruang awam dengan kurang tekanan dan lebih berjaya.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'sensory',
    disclaimer: DEFAULT_DISCLAIMER,
    readTimeMinutes: 3,
    content: {
      en: `## Leaving the House Doesn't Have to Be a Battle

For many families, simple outings — grocery shopping, family gatherings, doctor visits — become sources of dread. But with preparation and understanding, you can make these experiences more manageable for everyone.

---

## Why Outings Are Challenging

Public spaces assault all the senses at once:
- Unpredictable noises and crowds
- Bright, flickering lights
- Strong smells (food courts, cleaning products)
- Unexpected touches from strangers
- No escape routes visible

Your child isn't misbehaving — their nervous system is in survival mode.

---

## Before You Leave: Preparation

**Talk about where you're going:**
- Use simple, honest language
- Show pictures if possible
- Explain what will happen step by step

**Pack a sensory survival kit:**
- Noise-canceling headphones or ear plugs
- Sunglasses for bright lights
- A familiar comfort object
- Chewy snacks or a chewy toy
- A small fidget

**Time it right:**
- Visit during quieter hours
- Avoid going when your child is already tired or hungry
- Keep outings short initially

---

## During the Outing

**Watch for early warning signs:**
- Covering ears or squinting
- Increased stimming
- Becoming very quiet or very loud
- Asking to leave repeatedly

**Have an exit plan:**
- Know where quiet spaces are (car, bathroom, outside)
- Be ready to leave early if needed
- Communicate without judgment: "I can see this is hard"

**Reduce demands:**
- This isn't the time for lessons or corrections
- Let them hold their comfort object
- Allow movement if safe

---

## When Things Go Wrong

Sometimes meltdowns happen despite preparation. That's okay.

**In the moment:**
- Get to a safer, quieter space
- Lower your voice
- Don't try to reason — their thinking brain is offline
- Wait it out with calm presence

**After:**
- Don't punish — they didn't choose this
- Rest and recover together
- Reflect: what can be adjusted next time?

---

## Building Tolerance Gradually

Success comes from small exposures over time:
- Five minutes in a quiet store → 10 minutes → with headphones → busier times
- Each positive experience builds confidence
- Celebrate small wins

---

## Remember

You're not a bad parent if outings are hard. You're navigating a world that wasn't designed for your child's nervous system.

Every outing is practice. Every attempt is courage.

---

> *"You don't have to avoid the world. You just need to enter it with the right tools."*
`,
      ms: `## Keluar Rumah Tidak Perlu Jadi Pertempuran

Bagi banyak keluarga, keluar yang mudah — membeli-belah, perhimpunan keluarga, lawatan doktor — menjadi sumber ketakutan. Tetapi dengan persediaan dan pemahaman, anda boleh menjadikan pengalaman ini lebih terurus untuk semua orang.

---

## Mengapa Keluar Rumah Mencabar

Ruang awam menyerang semua deria sekaligus:
- Bunyi dan orang ramai yang tidak dapat diramal
- Lampu terang yang berkelip
- Bau yang kuat (kawasan makanan, produk pembersih)
- Sentuhan tidak dijangka daripada orang asing
- Tiada laluan keluar yang kelihatan

Anak anda bukan berkelakuan buruk — sistem saraf mereka dalam mod bertahan.

---

## Sebelum Anda Keluar: Persediaan

**Berbincang tentang ke mana anda pergi:**
- Gunakan bahasa yang mudah dan jujur
- Tunjukkan gambar jika boleh
- Terangkan apa yang akan berlaku langkah demi langkah

**Pek kit keselamatan sensori:**
- Fon kepala atau penyumbat telinga penyekat bunyi
- Cermin mata hitam untuk lampu terang
- Objek keselesaan yang biasa
- Snek rangup atau mainan untuk dikunyah
- Fidget kecil

**Pilih masa yang tepat:**
- Lawat pada waktu yang lebih tenang
- Elakkan pergi bila anak anda sudah penat atau lapar
- Pastikan keluar pendek pada mulanya

---

## Semasa Keluar

**Perhatikan tanda-tanda amaran awal:**
- Menutup telinga atau memicingkan mata
- Stimming yang meningkat
- Menjadi sangat senyap atau sangat kuat
- Meminta untuk pergi berulang kali

**Ada pelan keluar:**
- Tahu di mana ruang tenang berada (kereta, bilik air, luar)
- Bersedia untuk pergi awal jika perlu
- Berkomunikasi tanpa menghakimi: "Saya nampak ini susah"

**Kurangkan tuntutan:**
- Ini bukan masa untuk pelajaran atau pembetulan
- Biar mereka pegang objek keselesaan mereka
- Benarkan pergerakan jika selamat

---

## Bila Keadaan Menjadi Sukar

Kadang-kadang krisis emosi berlaku walaupun dengan persediaan. Tidak mengapa.

**Pada saat itu:**
- Pergi ke tempat yang lebih selamat dan tenang
- Rendahkan suara anda
- Jangan cuba berunding — otak berfikir mereka tidak berfungsi
- Tunggu dengan kehadiran yang tenang

**Selepas:**
- Jangan hukum — mereka tidak memilih ini
- Rehat dan pulih bersama
- Refleksi: apa yang boleh disesuaikan lain kali?

---

## Membina Toleransi Secara Beransur-ansur

Kejayaan datang dari pendedahan kecil dari masa ke masa:
- Lima minit di kedai yang tenang → 10 minit → dengan fon kepala → waktu lebih sibuk
- Setiap pengalaman positif membina keyakinan
- Raikan kemenangan kecil

---

## Ingat

Anda bukan ibu bapa yang buruk jika keluar rumah sukar. Anda menavigasi dunia yang tidak direka untuk sistem saraf anak anda.

Setiap keluar adalah latihan. Setiap percubaan adalah keberanian.

---

> *"Anda tidak perlu mengelak dunia. Anda hanya perlu memasukinya dengan alat yang betul."*
`
    }
  },

  // ============================================================
  // SPEECH SECTION - 5 BILINGUAL ARTICLES
  // ============================================================

  // SPEECH ARTICLE 1
  {
    id: 'speech-understanding-speech-development',
    title: {
      en: 'Understanding Speech Development in Young Children',
      ms: 'Memahami Perkembangan Pertuturan Kanak-kanak'
    },
    summary: {
      en: 'Learn what typical speech milestones look like and when some children may develop differently.',
      ms: 'Ketahui bagaimana pencapaian pertuturan biasa dan bila sesetengah kanak-kanak berkembang secara berbeza.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'speech',
    disclaimer: {
      en: "This content is for educational and supportive purposes only, not medical advice.",
      ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan diagnosis atau nasihat perubatan."
    },
    readTimeMinutes: 3,
    content: {
      en: `## Every Child Has Their Own Timeline

When it comes to speech, every child is unique. Some children start talking early and never stop. Others take their time, observing the world quietly before they share their voice.

As parents, we naturally compare — but speech development isn't a race. It's a journey.

---

## What Parents Often Notice

Some parents notice that their child:
- Uses fewer words than other children their age
- Prefers gestures or pointing over words
- Has clear thoughts but struggles to express them
- Understands everything but speaks very little

These observations don't mean something is "wrong." They simply mean your child may benefit from extra support and patience.

---

## General Speech Milestones

While every child is different, here are some general patterns:

| Age | What You Might See |
|-----|-------------------|
| 12 months | First words like "mama" or "dada" |
| 18 months | Around 10-20 words |
| 2 years | Simple two-word phrases |
| 3 years | Sentences and questions |

Remember: These are averages, not rules.

---

## When Children Develop Differently

Some children follow a different path:
- **Late talkers** may catch up on their own
- Some children have **speech sound differences** — they talk but are hard to understand
- Others may have **language differences** — understanding or using words is challenging

These differences are part of who they are, not a reflection of parenting.

---

## What You Can Do Today

1. **Talk to your child constantly** — narrate daily activities
2. **Read together** — even if they don't respond yet
3. **Pause and wait** — give them time to respond
4. **Celebrate all communication** — gestures, sounds, and attempts count

---

## A Gentle Reminder

Your child's voice will come. It may sound different from what you expected, but it will be theirs — and it will be beautiful.

---

> *"Speech is just one way to communicate. Connection comes first."*
`,
      ms: `## Setiap Kanak-kanak Ada Garis Masa Sendiri

Dalam hal pertuturan, setiap anak adalah unik. Ada yang mula bercakap awal dan tak pernah berhenti. Ada yang mengambil masa, memerhati dunia dengan senyap sebelum berkongsi suara mereka.

Sebagai ibu bapa, kita memang suka membanding — tapi perkembangan pertuturan bukan satu perlumbaan. Ia adalah satu perjalanan.

---

## Apa yang Ibu Bapa Biasa Perhatikan

Sesetengah ibu bapa perhatikan anak mereka:
- Menggunakan kurang perkataan berbanding kanak-kanak sebaya
- Lebih suka menggunakan isyarat atau menunding daripada berkata-kata
- Ada fikiran yang jelas tapi susah nak luahkan
- Faham semua tapi sangat sedikit bercakap

Pemerhatian ini bukan bermaksud ada yang "salah." Ia hanya bermakna anak anda mungkin perlukan sokongan dan kesabaran tambahan.

---

## Pencapaian Pertuturan Umum

Walaupun setiap anak berbeza, ini adalah corak umum:

| Umur | Apa yang Mungkin Anda Lihat |
|------|---------------------------|
| 12 bulan | Perkataan pertama seperti "mama" atau "ayah" |
| 18 bulan | Sekitar 10-20 perkataan |
| 2 tahun | Frasa dua perkataan yang mudah |
| 3 tahun | Ayat dan soalan |

Ingat: Ini adalah purata, bukan peraturan.

---

## Bila Kanak-kanak Berkembang Secara Berbeza

Sesetengah kanak-kanak mengikut laluan berbeza:
- **Bercakap lambat** mungkin akan mengejar kemudian
- Ada yang mempunyai **perbezaan bunyi pertuturan** — mereka bercakap tapi susah difahami
- Ada yang mempunyai **perbezaan bahasa** — memahami atau menggunakan perkataan adalah mencabar

Perbezaan ini adalah sebahagian daripada siapa mereka, bukan cerminan keibubapaan.

---

## Apa yang Boleh Anda Buat Hari Ini

1. **Bercakap dengan anak anda selalu** — ceritakan aktiviti harian
2. **Baca bersama** — walaupun mereka belum membalas
3. **Berhenti sebentar dan tunggu** — beri mereka masa untuk menjawab
4. **Raikan semua komunikasi** — isyarat, bunyi, dan percubaan dikira

---

## Peringatan Lembut

Suara anak anda akan datang. Ia mungkin berbunyi berbeza daripada apa yang anda jangkakan, tapi ia akan menjadi milik mereka — dan ia akan indah.

---

> *"Pertuturan hanyalah satu cara untuk berkomunikasi. Hubungan datang dahulu."*
`
    }
  },

  // SPEECH ARTICLE 2
  {
    id: 'speech-daily-activities-build-language',
    title: {
      en: 'How Daily Activities Build Language Skills',
      ms: 'Bagaimana Aktiviti Harian Membina Kemahiran Bahasa'
    },
    summary: {
      en: 'Simple everyday moments that naturally encourage speech and communication.',
      ms: 'Momen harian mudah yang secara semula jadi menggalakkan pertuturan dan komunikasi.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'speech',
    disclaimer: {
      en: "This content is for educational and supportive purposes only, not medical advice.",
      ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan diagnosis atau nasihat perubatan."
    },
    readTimeMinutes: 3,
    content: {
      en: `## Language Learning Happens All Day

You don't need flashcards or special programs to help your child's language grow. The most powerful speech therapy happens during ordinary moments — mealtime, bath time, and play.

Every interaction is an opportunity.

---

## Mealtime Language

The kitchen and dining table are rich learning environments:

**What you can do:**
- Name foods as you prepare them: "Apple. Red apple. We're cutting the apple."
- Offer choices: "Do you want rice or noodles?"
- Describe tastes and textures: "Crunchy! Hot! Yummy!"
- Wait before giving seconds to encourage requests

**Keep it natural** — don't turn meals into lessons. Just talk.

---

## Bath Time Words

Water play is calming and language-rich:

**Simple scripts:**
- "Water on! Water off!"
- "Splash, splash!"
- "Wash your tummy. Wash your feet."
- "The duck is swimming!"

**Add songs** — "Row, Row, Row Your Boat" or simple rhymes work wonderfully.

---

## Getting Dressed

This daily routine teaches body parts and clothing words:

**Try this:**
- "Arm in. Other arm in. Pull!"
- "Red shirt or blue shirt today?"
- "Shoes on. Let's go!"

**Use the same phrases daily** — repetition builds understanding.

---

## Going for Walks

The outside world is a vocabulary goldmine:

**Point and name:**
- "Look! A bird. The bird is flying."
- "Big truck! Loud!"
- "Tree. Leaves. Green leaves."

**Follow their interest** — if they stop to look at something, talk about it.

---

## The Power of Narration

Simply describing what you're doing helps your child connect words to actions:

- "I'm opening the door."
- "Now we're going upstairs."
- "I'm pouring water into your cup."

This is called **parallel talk** — and it's one of the simplest ways to build language.

---

## Remember

You are your child's first and best language teacher. You don't need special training. You just need to keep talking, keep connecting, and keep believing in their progress.

---

> *"Language isn't taught in lessons. It's caught in moments."*
`,
      ms: `## Pembelajaran Bahasa Berlaku Sepanjang Hari

Anda tidak perlukan kad imbasan atau program khas untuk membantu perkembangan bahasa anak anda. Terapi pertuturan paling berkesan berlaku semasa momen biasa — waktu makan, mandi, dan bermain.

Setiap interaksi adalah peluang.

---

## Bahasa Waktu Makan

Dapur dan meja makan adalah persekitaran pembelajaran yang kaya:

**Apa yang boleh anda buat:**
- Namakan makanan semasa menyediakan: "Epal. Epal merah. Kita potong epal."
- Tawarkan pilihan: "Nak nasi atau mee?"
- Terangkan rasa dan tekstur: "Rangup! Panas! Sedap!"
- Tunggu sebelum bagi tambahan untuk galakkan permintaan

**Biarkan ia natural** — jangan jadikan makan sebagai sesi belajar. Cuma bercakap.

---

## Perkataan Waktu Mandi

Main air menenangkan dan kaya dengan bahasa:

**Skrip mudah:**
- "Air buka! Air tutup!"
- "Splash, splash!"
- "Basuh perut. Basuh kaki."
- "Itik tengah berenang!"

**Tambah lagu** — "Row, Row, Row Your Boat" atau pantun mudah sangat berkesan.

---

## Berpakaian

Rutin harian ini mengajar nama anggota badan dan pakaian:

**Cuba ini:**
- "Tangan masuk. Tangan lagi satu. Tarik!"
- "Baju merah atau baju biru hari ini?"
- "Kasut pakai. Jom pergi!"

**Guna frasa sama setiap hari** — pengulangan membina kefahaman.

---

## Berjalan-jalan

Dunia luar adalah khazanah perbendaharaan kata:

**Tunjuk dan namakan:**
- "Tengok! Burung. Burung tengah terbang."
- "Lori besar! Bising!"
- "Pokok. Daun. Daun hijau."

**Ikut minat mereka** — kalau mereka berhenti tengok sesuatu, ceritakan tentangnya.

---

## Kuasa Penceritaan

Hanya menerangkan apa yang anda buat membantu anak anda menghubungkan perkataan dengan tindakan:

- "Mama buka pintu."
- "Sekarang kita naik tangga."
- "Mama tuang air dalam cawan awak."

Ini dipanggil **cakap selari** — dan ia adalah salah satu cara paling mudah untuk membina bahasa.

---

## Ingat

Anda adalah guru bahasa pertama dan terbaik untuk anak anda. Anda tidak perlu latihan khas. Anda hanya perlu terus bercakap, terus berhubung, dan terus percaya pada kemajuan mereka.

---

> *"Bahasa bukan diajar dalam pelajaran. Ia ditangkap dalam momen."*
`
    }
  },

  // SPEECH ARTICLE 3
  {
    id: 'speech-gestures-before-words',
    title: {
      en: 'Gestures Come Before Words',
      ms: 'Isyarat Datang Sebelum Perkataan'
    },
    summary: {
      en: 'Understanding why pointing, waving, and showing are important communication steps.',
      ms: 'Memahami mengapa menunding, melambai, dan menunjukkan adalah langkah komunikasi yang penting.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'speech',
    disclaimer: {
      en: "This content is for educational and supportive purposes only, not medical advice.",
      ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan diagnosis atau nasihat perubatan."
    },
    readTimeMinutes: 2,
    content: {
      en: `## Communication Starts Before Speech

Long before children say their first word, they're already communicating. Crying, reaching, pointing, waving — these are all forms of language.

If your child uses gestures instead of words, they're not "behind." They're building the foundation for speech.

---

## Why Gestures Matter

Gestures are the bridge between silence and speech:

- **Pointing** shows they understand that things have names
- **Waving** shows they understand social interaction
- **Reaching** shows they can express wants
- **Shaking head** shows they understand yes/no concepts

Each gesture is a communication success.

---

## Common Pre-Speech Gestures

Watch for these positive signs:

| Gesture | What It Means |
|---------|--------------|
| Pointing at objects | "I want that" or "Look at that" |
| Raising arms | "Pick me up" |
| Waving bye-bye | Understanding social routines |
| Clapping | Expressing joy |
| Giving objects | Sharing attention with you |

---

## How to Encourage Gestures

**Model gestures yourself:**
- Wave when you say goodbye
- Point to things as you name them
- Clap when celebrating

**Add words to their gestures:**
- When they point to a ball, say: "Ball! You want the ball!"
- When they reach up, say: "Up! You want up!"

This teaches them that gestures can become words.

---

## Don't Rush the Transition

Some parents worry that using gestures will delay speech. Research shows the opposite — **gestures support speech development**.

When children feel understood through gestures, they feel safe to try words.

---

## Signs of Growing Communication

Celebrate when your child:
- Uses gestures to get your attention
- Points to share experiences (not just to request)
- Combines gestures with sounds
- Looks at you while gesturing

These show **intentional communication** — the heart of language.

---

## A Reassuring Truth

Your child is communicating. Maybe not with words yet, but they're telling you what they need, what they see, and what they feel.

Listen with more than your ears.

---

> *"Before words, there is reaching. Before sentences, there is pointing. It all counts."*
`,
      ms: `## Komunikasi Bermula Sebelum Pertuturan

Lama sebelum kanak-kanak mengucapkan perkataan pertama, mereka sudah berkomunikasi. Menangis, meraih, menunding, melambai — semua ini adalah bentuk bahasa.

Jika anak anda menggunakan isyarat berbanding perkataan, mereka bukan "ketinggalan." Mereka sedang membina asas untuk pertuturan.

---

## Mengapa Isyarat Penting

Isyarat adalah jambatan antara senyap dan pertuturan:

- **Menunding** menunjukkan mereka faham bahawa benda ada nama
- **Melambai** menunjukkan mereka faham interaksi sosial
- **Meraih** menunjukkan mereka boleh luahkan kehendak
- **Geleng kepala** menunjukkan mereka faham konsep ya/tidak

Setiap isyarat adalah kejayaan komunikasi.

---

## Isyarat Pra-Pertuturan Biasa

Perhatikan tanda-tanda positif ini:

| Isyarat | Maksudnya |
|---------|----------|
| Menunding objek | "Saya nak itu" atau "Tengok tu" |
| Angkat tangan | "Dukung saya" |
| Lambaikan tangan | Memahami rutin sosial |
| Tepuk tangan | Meluahkan kegembiraan |
| Beri objek | Berkongsi perhatian dengan anda |

---

## Cara Galakkan Isyarat

**Tunjukkan isyarat sendiri:**
- Lambai bila ucap selamat tinggal
- Tunding ke benda bila namakan mereka
- Tepuk tangan bila meraikan

**Tambah perkataan pada isyarat mereka:**
- Bila mereka tunding ke bola, kata: "Bola! Nak bola!"
- Bila mereka raih ke atas, kata: "Dukung! Nak dukung!"

Ini mengajar mereka bahawa isyarat boleh jadi perkataan.

---

## Jangan Tergesa-gesa Peralihan

Sesetengah ibu bapa risau menggunakan isyarat akan melambatkan pertuturan. Kajian menunjukkan sebaliknya — **isyarat menyokong perkembangan pertuturan**.

Bila kanak-kanak rasa difahami melalui isyarat, mereka rasa selamat untuk cuba perkataan.

---

## Tanda-tanda Komunikasi Berkembang

Raikan bila anak anda:
- Guna isyarat untuk dapatkan perhatian anda
- Tunding untuk berkongsi pengalaman (bukan hanya untuk minta)
- Gabungkan isyarat dengan bunyi
- Pandang anda semasa berisyarat

Ini menunjukkan **komunikasi sengaja** — jantung bahasa.

---

## Kebenaran yang Menenangkan

Anak anda sedang berkomunikasi. Mungkin bukan dengan perkataan lagi, tapi mereka memberitahu anda apa yang mereka perlu, apa yang mereka lihat, dan apa yang mereka rasa.

Dengarlah dengan lebih daripada telinga anda.

---

> *"Sebelum perkataan, ada meraih. Sebelum ayat, ada menunding. Semuanya dikira."*
`
    }
  },

  // SPEECH ARTICLE 4
  {
    id: 'speech-screen-time-and-language',
    title: {
      en: 'Screen Time and Language Development',
      ms: 'Masa Skrin dan Perkembangan Bahasa'
    },
    summary: {
      en: 'A balanced look at how screens affect speech and how to use them wisely.',
      ms: 'Pandangan seimbang tentang bagaimana skrin mempengaruhi pertuturan dan cara menggunakannya dengan bijak.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'speech',
    disclaimer: {
      en: "This content is for educational and supportive purposes only, not medical advice.",
      ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan diagnosis atau nasihat perubatan."
    },
    readTimeMinutes: 3,
    content: {
      en: `## The Screen Question Every Parent Asks

"Is screen time hurting my child's speech?"

It's a question filled with worry — and often guilt. Let's look at this with balance, not judgment.

---

## What Research Tells Us

Studies suggest that **how** screens are used matters more than **how much**:

**Passive watching** (child watches alone, no interaction):
- Less opportunity for back-and-forth conversation
- May reduce time spent in real-world interaction

**Active co-viewing** (watching together, talking about it):
- Can support vocabulary learning
- Creates connection and shared experiences

---

## The Real Issue: Replacement

Screens don't directly cause speech delays. But they can replace:
- Conversations with caregivers
- Interactive play
- Real-world exploration
- The "serve and return" exchanges that build language

It's not about the screen itself — it's about what's not happening while the screen is on.

---

## Practical Tips for Parents

**You don't need to eliminate screens.** But you can use them wisely:

1. **Watch together when possible**
   - Ask questions: "What do you think will happen?"
   - Name things on screen: "Look, a red bus!"

2. **Choose quality content**
   - Slow-paced shows with clear speech
   - Programs that pause for responses

3. **Create screen-free moments**
   - Meals
   - Before bedtime
   - During car rides (talk instead!)

4. **Balance with real interaction**
   - For every 10 minutes of screen, try 10 minutes of talking or playing

---

## Let Go of Guilt

If your child has had a lot of screen time, you haven't failed them. You've survived. Parenting is hard, and screens are sometimes necessary.

What matters now is moving forward with intention — not looking back with regret.

---

## Signs to Watch For

Consider reducing screens if your child:
- Prefers screens over human interaction
- Gets very upset when screens are turned off
- Repeats phrases from videos but doesn't use language meaningfully
- Shows less interest in books or toys

These are signals, not sentences. Adjustment is always possible.

---

## A Gentle Approach

Start small:
- One meal without screens
- One walk with conversation
- One bedtime story

Every moment of real connection counts.

---

> *"Screens are tools. Connection is the goal."*
`,
      ms: `## Soalan Skrin yang Setiap Ibu Bapa Tanya

"Adakah masa skrin merosakkan pertuturan anak saya?"

Ia adalah soalan penuh dengan kerisauan — dan selalunya rasa bersalah. Mari kita lihat dengan seimbang, bukan menghakimi.

---

## Apa Kajian Beritahu Kita

Kajian menunjukkan bahawa **cara** skrin digunakan lebih penting daripada **berapa banyak**:

**Menonton pasif** (anak menonton sendirian, tiada interaksi):
- Kurang peluang untuk perbualan dua hala
- Mungkin mengurangkan masa interaksi dunia sebenar

**Menonton aktif bersama** (menonton bersama, bercakap tentangnya):
- Boleh menyokong pembelajaran perbendaharaan kata
- Mencipta hubungan dan pengalaman bersama

---

## Isu Sebenar: Penggantian

Skrin tidak menyebabkan kelewatan pertuturan secara langsung. Tapi ia boleh menggantikan:
- Perbualan dengan penjaga
- Main interaktif
- Penerokaan dunia sebenar
- Pertukaran "beri dan balas" yang membina bahasa

Ia bukan tentang skrin itu sendiri — ia tentang apa yang tidak berlaku semasa skrin terbuka.

---

## Tips Praktikal untuk Ibu Bapa

**Anda tidak perlu hapuskan skrin.** Tapi anda boleh gunakan dengan bijak:

1. **Tonton bersama bila boleh**
   - Tanya soalan: "Apa yang kamu fikir akan jadi?"
   - Namakan benda di skrin: "Tengok, bas merah!"

2. **Pilih kandungan berkualiti**
   - Rancangan perlahan dengan pertuturan jelas
   - Program yang berhenti untuk respons

3. **Cipta momen tanpa skrin**
   - Waktu makan
   - Sebelum tidur
   - Semasa dalam kereta (bercakap sahaja!)

4. **Seimbangkan dengan interaksi sebenar**
   - Untuk setiap 10 minit skrin, cuba 10 minit bercakap atau bermain

---

## Lepaskan Rasa Bersalah

Jika anak anda banyak tengok skrin, anda tidak gagalkan mereka. Anda telah bertahan. Menjadi ibu bapa itu susah, dan skrin kadang-kadang perlu.

Apa yang penting sekarang adalah bergerak ke hadapan dengan niat — bukan melihat ke belakang dengan penyesalan.

---

## Tanda-tanda untuk Diperhatikan

Pertimbangkan untuk kurangkan skrin jika anak anda:
- Lebih suka skrin daripada interaksi manusia
- Sangat sedih bila skrin ditutup
- Ulang frasa dari video tapi tidak guna bahasa dengan bermakna
- Kurang berminat dengan buku atau mainan

Ini adalah isyarat, bukan hukuman. Penyesuaian sentiasa boleh dilakukan.

---

## Pendekatan Lembut

Mulakan kecil:
- Satu kali makan tanpa skrin
- Satu jalan-jalan dengan perbualan
- Satu cerita sebelum tidur

Setiap momen hubungan sebenar dikira.

---

> *"Skrin adalah alat. Hubungan adalah matlamat."*
`
    }
  },

  // SPEECH ARTICLE 5
  {
    id: 'speech-supporting-late-talkers',
    title: {
      en: 'Supporting Late Talkers at Home',
      ms: 'Menyokong Anak Lambat Bercakap di Rumah'
    },
    summary: {
      en: 'Practical strategies parents can use every day to encourage speech in late-talking children.',
      ms: 'Strategi praktikal yang ibu bapa boleh gunakan setiap hari untuk menggalakkan pertuturan anak lambat bercakap.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'speech',
    disclaimer: {
      en: "This content is for educational and supportive purposes only, not medical advice.",
      ms: "Kandungan ini adalah untuk tujuan pendidikan dan sokongan, bukan diagnosis atau nasihat perubatan."
    },
    readTimeMinutes: 3,
    content: {
      en: `## You Are Your Child's Best Support

If your child is talking less than expected for their age, you might feel helpless. But here's the truth: **you have more power to help than you realize**.

The strategies below are used by speech therapists — and you can do them at home, every day, for free.

---

## Strategy 1: Get Face-to-Face

Children learn speech by watching faces. Get down to their eye level:
- Sit on the floor during play
- Kneel when talking to them
- Let them see your mouth move

This simple change increases attention and learning.

---

## Strategy 2: Follow Their Lead

Instead of directing play, **follow their interest**:
- If they pick up a car, talk about cars
- If they stare at a fan, say "Fan! Round and round!"
- Let them choose the activity

Children talk more about things they care about.

---

## Strategy 3: Use Simple Language

Match your language to just above their level:
- If they use single words, use two-word phrases
- If they're silent, use single words with lots of repetition

**Example:**
Instead of: "Do you want to go outside and play with the ball?"
Try: "Ball? Play ball? Let's go!"

---

## Strategy 4: Pause and Wait

After you speak, **wait 5-10 seconds** before saying more. This gives your child time to:
- Process what you said
- Formulate a response
- Feel less pressure

Silence is not awkward — it's an invitation.

---

## Strategy 5: Expand Their Words

When your child says something, add one word:
- Child: "Car"
- You: "Blue car!" or "Car go!"

This models the next step without correcting them.

---

## Strategy 6: Celebrate All Attempts

Every sound, every gesture, every attempt matters. Respond with enthusiasm:
- "Yes! You said 'ba'! Ball!"
- "You're pointing! You want up!"

Positive reactions encourage more trying.

---

## What to Avoid

- **Don't say "say this"** — it creates pressure
- **Don't correct pronunciation** — just model the right way
- **Don't test them** — questions like "What's this?" can feel like exams

---

## Create Opportunities

Set up situations where they need to communicate:
- Put favorite toys in sight but out of reach
- Offer choices: "Banana or apple?"
- Pause during familiar songs for them to fill in

These moments gently encourage speech.

---

## Remember

You are not a therapist — but you are with your child more than anyone else. Your patience, your voice, and your belief in them matters more than any technique.

---

> *"Every word you speak to your child plants a seed. Some bloom quickly. Some take time. Keep planting."*
`,
      ms: `## Anda Adalah Sokongan Terbaik Anak Anda

Jika anak anda bercakap kurang daripada yang dijangka untuk umur mereka, anda mungkin rasa tidak berdaya. Tapi ini kebenarannya: **anda ada lebih kuasa untuk membantu daripada yang anda sedar**.

Strategi di bawah digunakan oleh ahli terapi pertuturan — dan anda boleh lakukan di rumah, setiap hari, secara percuma.

---

## Strategi 1: Berada di Paras Mata

Kanak-kanak belajar pertuturan dengan melihat muka. Turun ke paras mata mereka:
- Duduk di lantai semasa bermain
- Berlutut bila bercakap dengan mereka
- Biar mereka lihat mulut anda bergerak

Perubahan mudah ini meningkatkan perhatian dan pembelajaran.

---

## Strategi 2: Ikut Minat Mereka

Daripada mengarahkan permainan, **ikut minat mereka**:
- Jika mereka ambil kereta, bercakap tentang kereta
- Jika mereka tengok kipas, kata "Kipas! Pusing pusing!"
- Biar mereka pilih aktiviti

Kanak-kanak lebih banyak bercakap tentang benda yang mereka minat.

---

## Strategi 3: Gunakan Bahasa Mudah

Padankan bahasa anda ke tahap sedikit lebih tinggi daripada mereka:
- Jika mereka guna satu perkataan, guna frasa dua perkataan
- Jika mereka senyap, guna satu perkataan dengan banyak pengulangan

**Contoh:**
Daripada: "Awak nak pergi luar main bola tak?"
Cuba: "Bola? Main bola? Jom!"

---

## Strategi 4: Berhenti dan Tunggu

Selepas anda bercakap, **tunggu 5-10 saat** sebelum cakap lagi. Ini beri anak anda masa untuk:
- Proses apa yang anda kata
- Bentuk respons
- Rasa kurang tekanan

Senyap bukan janggal — ia adalah undangan.

---

## Strategi 5: Kembangkan Perkataan Mereka

Bila anak anda kata sesuatu, tambah satu perkataan:
- Anak: "Kereta"
- Anda: "Kereta biru!" atau "Kereta jalan!"

Ini tunjuk langkah seterusnya tanpa betulkan mereka.

---

## Strategi 6: Raikan Semua Percubaan

Setiap bunyi, setiap isyarat, setiap percubaan penting. Respons dengan semangat:
- "Ya! Awak kata 'ba'! Bola!"
- "Awak tunding! Nak naik!"

Reaksi positif galakkan lebih banyak percubaan.

---

## Apa yang Perlu Dielak

- **Jangan kata "cakap ni"** — ia cipta tekanan
- **Jangan betulkan sebutan** — hanya tunjuk cara betul
- **Jangan uji mereka** — soalan macam "Apa ni?" boleh rasa macam peperiksaan

---

## Cipta Peluang

Wujudkan situasi di mana mereka perlu berkomunikasi:
- Letak mainan kegemaran di tempat nampak tapi tak sampai
- Tawar pilihan: "Pisang atau epal?"
- Berhenti semasa lagu biasa untuk mereka isi

Momen ini galakkan pertuturan dengan lembut.

---

## Ingat

Anda bukan ahli terapi — tapi anda bersama anak anda lebih daripada sesiapa pun. Kesabaran anda, suara anda, dan kepercayaan anda pada mereka lebih penting daripada apa-apa teknik.

---

> *"Setiap perkataan yang anda ucap kepada anak menanam benih. Ada yang berbunga cepat. Ada yang ambil masa. Terus menanam."*
`
    }
  },

  // ============================================================
  // GENERAL ARTICLES (kept for backwards compatibility)
  // ============================================================
  {
    id: 'autism-not-parenting-failure',
    title: {
      en: 'Autism Is Not a Parenting Failure',
      ms: 'Autisme Bukan Kegagalan Keibubapaan'
    },
    summary: {
      en: 'A gentle reminder that autism is neurological, not caused by parenting choices.',
      ms: 'Peringatan lembut bahawa autisme adalah neurologi, bukan disebabkan oleh pilihan keibubapaan.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'general',
    disclaimer: DEFAULT_DISCLAIMER,
    content: {
      en: `## You Are Not the Cause

If you've ever wondered whether something you did — or didn't do — caused your child's autism, you're not alone. Many parents carry this weight quietly. But here's the truth: **autism is not caused by parenting**.

Autism is a neurological difference. It develops before birth, shaped by genetics and brain development — not by how much screen time your child had, what you ate during pregnancy, or whether you bonded "enough."

---

## The Myth of the "Refrigerator Mother"

Decades ago, a harmful theory blamed cold, emotionally distant mothers for autism. This has been thoroughly debunked by science. Yet the emotional residue lingers — in whispered judgments, in unhelpful advice, and in parents' own doubts.

Let's be clear: **there is no parenting style that causes autism.**

---

## What the Science Actually Says

Research consistently shows that autism is:
- **Highly genetic** — it runs in families, even when traits appear different
- **Present from early brain development** — long before a child is born
- **Not linked to vaccines, diet, or discipline choices**

Your child's brain developed this way. It's part of who they are — and it's not a flaw.

---

## Why This Matters for You

Carrying guilt drains energy you need for what actually matters: showing up for your child. When you release the blame, you can focus on:
- Learning how your child experiences the world
- Advocating for their needs without shame
- Building connection, not correction

---

## A Gentle Truth

Your child didn't become autistic because of you.  
They became autistic *with* you — as their parent, their safe person, their advocate.

You are not the cause.  
You are part of the support.

---

## What You Can Do Today

1. **Notice self-blame thoughts** — and gently challenge them
2. **Seek out affirming communities** — other parents understand
3. **Focus on connection** — not on "fixing" your child
4. **Remember**: showing up imperfectly is still showing up

---

> *"You're doing better than you think. The fact that you're learning says everything."*
`,
      ms: `## Anda Bukan Punca

Jika anda pernah tertanya-tanya sama ada sesuatu yang anda lakukan — atau tidak lakukan — menyebabkan autisme anak anda, anda tidak bersendirian. Ramai ibu bapa menanggung beban ini secara senyap. Tetapi inilah kebenarannya: **autisme bukan disebabkan oleh keibubapaan**.

Autisme adalah perbezaan neurologi. Ia berkembang sebelum kelahiran, dibentuk oleh genetik dan perkembangan otak — bukan oleh berapa banyak masa skrin anak anda, apa yang anda makan semasa mengandung, atau sama ada anda "cukup" bonding.

---

## Mitos "Ibu Peti Sejuk"

Beberapa dekad lalu, satu teori yang berbahaya menyalahkan ibu yang dingin dan jauh secara emosi untuk autisme. Ini telah dibantah sepenuhnya oleh sains. Namun sisa emosi masih berlarutan — dalam pertimbangan berbisik, dalam nasihat yang tidak membantu, dan dalam keraguan ibu bapa sendiri.

Mari kita jelaskan: **tiada gaya keibubapaan yang menyebabkan autisme.**

---

## Apa yang Sains Sebenarnya Katakan

Penyelidikan secara konsisten menunjukkan autisme adalah:
- **Sangat genetik** — ia menurun dalam keluarga, walaupun ciri-ciri kelihatan berbeza
- **Hadir dari perkembangan otak awal** — jauh sebelum kanak-kanak dilahirkan
- **Tidak dikaitkan dengan vaksin, diet, atau pilihan disiplin**

Otak anak anda berkembang dengan cara ini. Ia adalah sebahagian daripada siapa mereka — dan ia bukan kecacatan.

---

## Mengapa Ini Penting untuk Anda

Menanggung rasa bersalah menguras tenaga yang anda perlukan untuk apa yang sebenarnya penting: hadir untuk anak anda. Apabila anda melepaskan kesalahan, anda boleh fokus pada:
- Belajar bagaimana anak anda mengalami dunia
- Memperjuangkan keperluan mereka tanpa malu
- Membina hubungan, bukan pembetulan

---

## Kebenaran yang Lembut

Anak anda tidak menjadi autistik kerana anda.  
Mereka menjadi autistik *bersama* anda — sebagai ibu bapa mereka, orang yang selamat, peguambela mereka.

Anda bukan punca.  
Anda adalah sebahagian daripada sokongan.

---

## Apa yang Anda Boleh Lakukan Hari Ini

1. **Perhatikan pemikiran menyalahkan diri** — dan cabar mereka dengan lembut
2. **Cari komuniti yang menyokong** — ibu bapa lain faham
3. **Fokus pada hubungan** — bukan "membaiki" anak anda
4. **Ingat**: hadir dengan tidak sempurna masih hadir

---

> *"Anda melakukan lebih baik daripada yang anda fikir. Hakikat bahawa anda belajar mengatakan segalanya."*
`
    }
  },

  {
    id: 'tantrum-vs-meltdown',
    title: {
      en: 'Tantrum vs Meltdown: What\'s the Difference?',
      ms: 'Tantrum vs Meltdown: Apa Bezanya?'
    },
    summary: {
      en: 'Learn to tell these apart so you can respond in the way your child actually needs.',
      ms: 'Belajar membezakan ini supaya anda boleh bertindak balas dengan cara yang anak anda perlukan.'
    },
    level: 'beginner',
    educationLevel: 'emotional',
    moduleId: 'general',
    disclaimer: DEFAULT_DISCLAIMER,
    content: {
      en: `## Why This Matters

When your child is crying, screaming, or throwing themselves on the floor, it's hard to think clearly. But understanding whether it's a **tantrum** or a **meltdown** changes everything — because they require completely different responses.

---

## What Is a Tantrum?

A tantrum is a **goal-driven behavior**. The child wants something — a toy, more screen time, to stay at the playground — and is using emotional intensity to get it.

### Signs of a Tantrum:
- The child is aware of their audience (looks at you while crying)
- The behavior stops if they get what they want
- They can be distracted or redirected
- They maintain some control over their actions
- It often happens when told "no"

---

## What Is a Meltdown?

A meltdown is a **neurological overload**. The child's nervous system has exceeded capacity, and they've lost the ability to regulate. They are not trying to get something — they're trying to survive.

### Signs of a Meltdown:
- No awareness of audience (doesn't care who's watching)
- Cannot be bribed, distracted, or reasoned with
- May include self-harm (head-banging, biting themselves)
- Physical signs: shaking, sweating, inability to make eye contact
- Takes a long time to recover, even after the trigger is removed

---

## The Key Differences

| Aspect | Tantrum | Meltdown |
|--------|---------|----------|
| Cause | Wants something | Sensory/emotional overload |
| Awareness | Watches your reaction | Unaware of surroundings |
| Control | Some control | No control |
| Can be stopped by | Getting what they want | Nothing — must run its course |
| After | Recovers quickly | Exhausted, needs rest |

---

## How to Respond to a Tantrum

1. Stay calm — don't match their intensity
2. Acknowledge the feeling: "I see you really want that"
3. Hold the boundary: "We're not buying it today"
4. Offer a choice: "Would you like to walk or be carried?"
5. Don't give in to avoid a scene — this reinforces the behavior

---

## How to Respond to a Meltdown

1. Stop all demands — their brain cannot process
2. Reduce sensory input — quiet voice, dim lights, move to a calm space
3. Stay nearby but don't force touch
4. Wait — meltdowns must be ridden out, not stopped
5. Offer comfort when they're ready: "I'm here"
6. Plan for rest afterward — they're neurologically exhausted

---

> *"Your child isn't giving you a hard time. They're having a hard time."*
`,
      ms: `## Mengapa Ini Penting

Apabila anak anda menangis, menjerit, atau melemparkan diri ke lantai, sukar untuk berfikir dengan jelas. Tetapi memahami sama ada ia **tantrum** atau **meltdown** mengubah segalanya — kerana ia memerlukan respons yang berbeza sepenuhnya.

---

## Apa Itu Tantrum?

Tantrum adalah **tingkah laku yang didorong oleh matlamat**. Kanak-kanak mahukan sesuatu — mainan, lebih banyak masa skrin, untuk kekal di taman permainan — dan menggunakan intensiti emosi untuk mendapatkannya.

### Tanda-tanda Tantrum:
- Kanak-kanak sedar akan penonton mereka (melihat anda semasa menangis)
- Tingkah laku berhenti jika mereka mendapat apa yang mereka mahu
- Mereka boleh dialih perhatian atau diarahkan semula
- Mereka mengekalkan beberapa kawalan terhadap tindakan mereka
- Ia sering berlaku apabila diberitahu "tidak"

---

## Apa Itu Meltdown?

Meltdown adalah **beban berlebihan neurologi**. Sistem saraf kanak-kanak telah melebihi kapasiti, dan mereka kehilangan keupayaan untuk mengawal. Mereka tidak cuba mendapatkan sesuatu — mereka cuba bertahan.

### Tanda-tanda Meltdown:
- Tiada kesedaran penonton (tidak peduli siapa yang melihat)
- Tidak boleh dirasuah, dialih perhatian, atau diajak berunding
- Mungkin termasuk mencederakan diri (membenturkan kepala, menggigit diri)
- Tanda-tanda fizikal: menggigil, berpeluh, tidak dapat membuat sentuhan mata
- Mengambil masa yang lama untuk pulih, walaupun selepas pencetus dikeluarkan

---

## Perbezaan Utama

| Aspek | Tantrum | Meltdown |
|--------|---------|----------|
| Punca | Mahukan sesuatu | Beban sensori/emosi berlebihan |
| Kesedaran | Memerhati reaksi anda | Tidak sedar persekitaran |
| Kawalan | Ada kawalan | Tiada kawalan |
| Boleh dihentikan oleh | Mendapat apa yang mereka mahu | Tiada — mesti berjalan dengan sendirinya |
| Selepas | Pulih dengan cepat | Keletihan, perlukan rehat |

---

## Cara Bertindak Balas terhadap Tantrum

1. Kekal tenang — jangan padankan intensiti mereka
2. Akui perasaan: "Saya nampak awak sangat mahukan itu"
3. Kekalkan sempadan: "Kita tidak beli hari ini"
4. Tawarkan pilihan: "Awak nak jalan atau didukung?"
5. Jangan mengalah untuk mengelak situasi — ini mengukuhkan tingkah laku

---

## Cara Bertindak Balas terhadap Meltdown

1. Hentikan semua tuntutan — otak mereka tidak dapat memproses
2. Kurangkan input sensori — suara yang tenang, lampu malap, pindah ke ruang yang tenang
3. Kekal berdekatan tetapi jangan paksa sentuhan
4. Tunggu — meltdown mesti dilalui, bukan dihentikan
5. Tawarkan keselesaan apabila mereka bersedia: "Saya di sini"
6. Rancang untuk berehat selepas itu — mereka keletihan secara neurologi

---

> *"Anak anda bukan memberi anda masa yang susah. Mereka sedang mengalami masa yang susah."*
`
    }
  },
  
  {
    id: 'routine-feels-like-safety',
    title: {
      en: 'Why Routine Feels Like Safety to an Autistic Child',
      ms: 'Mengapa Rutin Terasa Seperti Keselamatan untuk Anak Autistik'
    },
    summary: {
      en: 'Understanding why predictability matters so much — and how to support it.',
      ms: 'Memahami mengapa kebolehramalan sangat penting — dan cara menyokongnya.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'general',
    disclaimer: DEFAULT_DISCLAIMER,
    content: {
      en: `## The World Feels Unpredictable

For many autistic children, the world is a confusing, overwhelming place. Sounds come without warning. People's faces are hard to read. Rules seem to change without explanation.

In this environment, **routine is not rigidity — it's survival**.

---

## Why Routine Matters

When a child knows what's coming next, their brain can relax. They don't have to spend energy predicting, worrying, or preparing for the unknown. Routine provides:

- **Predictability**: "I know what happens next"
- **Control**: "I can prepare myself"
- **Safety**: "Nothing will surprise me"
- **Reduced anxiety**: "I don't have to be on high alert"

---

## What Happens When Routine Breaks

When something unexpected happens — a canceled outing, a different route to school, a new food on the plate — the child's nervous system can go into overdrive.

This isn't about being "inflexible" or "difficult."  
It's about feeling safe in a world that already feels chaotic.

---

## How to Support Routine Needs

### Build Predictable Structures
- Use visual schedules (pictures of each activity)
- Give warnings before transitions: "In 5 minutes, we will..."
- Keep morning and bedtime routines consistent

### Prepare for Changes
- Announce changes as early as possible
- Use social stories: "Sometimes the plan changes, and that's okay"
- Offer a replacement activity if something is canceled

### Create Flexibility Gradually
- Introduce small, safe variations over time
- Celebrate when your child handles a change well
- Don't force flexibility — it develops with trust

---

## Reframe: Routine Is a Strength

Many successful adults on the autism spectrum credit their routines for their productivity, reliability, and focus. What looks like inflexibility in childhood can become:

- Excellent time management
- Strong work ethic
- Dependability
- Deep expertise in areas of interest

---

> *"Routine isn't a cage. It's a scaffolding that helps your child build their world."*
`,
      ms: `## Dunia Terasa Tidak Dapat Diramal

Bagi banyak kanak-kanak autistik, dunia adalah tempat yang membingungkan dan membebankan. Bunyi datang tanpa amaran. Wajah orang sukar dibaca. Peraturan kelihatan berubah tanpa penjelasan.

Dalam persekitaran ini, **rutin bukan ketegaran — ia adalah kelangsungan hidup**.

---

## Mengapa Rutin Penting

Apabila kanak-kanak tahu apa yang akan datang seterusnya, otak mereka boleh berehat. Mereka tidak perlu menggunakan tenaga untuk meramal, bimbang, atau bersedia untuk yang tidak diketahui. Rutin menyediakan:

- **Kebolehramalan**: "Saya tahu apa yang berlaku seterusnya"
- **Kawalan**: "Saya boleh menyediakan diri"
- **Keselamatan**: "Tiada apa yang akan mengejutkan saya"
- **Mengurangkan kebimbangan**: "Saya tidak perlu berjaga-jaga tinggi"

---

## Apa Berlaku Apabila Rutin Rosak

Apabila sesuatu yang tidak dijangka berlaku — keluar yang dibatalkan, laluan berbeza ke sekolah, makanan baru di pinggan — sistem saraf kanak-kanak boleh menjadi terlalu aktif.

Ini bukan tentang "tidak fleksibel" atau "sukar."  
Ia tentang berasa selamat dalam dunia yang sudah terasa huru-hara.

---

## Cara Menyokong Keperluan Rutin

### Bina Struktur yang Boleh Diramal
- Gunakan jadual visual (gambar setiap aktiviti)
- Beri amaran sebelum peralihan: "Dalam 5 minit, kita akan..."
- Kekalkan rutin pagi dan waktu tidur yang konsisten

### Bersedia untuk Perubahan
- Umumkan perubahan seawal mungkin
- Gunakan cerita sosial: "Kadang-kadang rancangan berubah, dan itu okay"
- Tawarkan aktiviti gantian jika sesuatu dibatalkan

### Cipta Fleksibiliti Secara Beransur-ansur
- Perkenalkan variasi kecil yang selamat dari masa ke masa
- Raikan apabila anak anda mengendalikan perubahan dengan baik
- Jangan paksa fleksibiliti — ia berkembang dengan kepercayaan

---

## Rangka Semula: Rutin Adalah Kekuatan

Ramai orang dewasa yang berjaya dalam spektrum autisme mengkreditkan rutin mereka untuk produktiviti, kebolehpercayaan, dan fokus mereka. Apa yang kelihatan seperti ketidakfleksibelan pada zaman kanak-kanak boleh menjadi:

- Pengurusan masa yang cemerlang
- Etika kerja yang kuat
- Kebolehpercayaan
- Kepakaran mendalam dalam bidang minat

---

> *"Rutin bukan sangkar. Ia adalah perancah yang membantu anak anda membina dunia mereka."*
`
    }
  },

  {
    id: 'when-parents-feel-burnt-out',
    title: {
      en: 'When Parents Feel Burnt Out — And Why It\'s Okay',
      ms: 'Apabila Ibu Bapa Berasa Keletihan — Dan Mengapa Itu Okay'
    },
    summary: {
      en: 'Recognizing caregiver burnout and understanding that your needs matter too.',
      ms: 'Mengenali keletihan penjaga dan memahami bahawa keperluan anda juga penting.'
    },
    level: 'beginner',
    educationLevel: 'community',
    moduleId: 'general',
    disclaimer: DEFAULT_DISCLAIMER,
    content: {
      en: `## The Weight You Carry

Parenting any child is demanding. Parenting a child with additional needs — sensory sensitivities, meltdowns, communication differences, constant advocacy — is a marathon with no finish line in sight.

If you're exhausted, you're not weak. You're human.

---

## What Burnout Looks Like

Burnout doesn't always look like collapse. Sometimes it's:
- Feeling numb instead of stressed
- Dreading each day instead of looking forward
- Losing patience more easily than before
- Withdrawing from friends and support
- Neglecting your own health
- Feeling guilty for wanting a break

---

## Why It Happens

You're likely running on empty because:
- Your child's needs are constant and unpredictable
- You're navigating systems that weren't built for your family
- You're processing your own emotions about your child's journey
- You have little time for yourself
- Support is hard to find or accept

---

## Why Self-Care Isn't Selfish

When you're depleted, you can't show up the way you want to. Taking care of yourself isn't a luxury — it's a necessity for your child's wellbeing too.

You matter. Not just as a parent, but as a person.

---

## Small Steps That Help

You don't need a spa day (though you deserve one). Try:
- **5 minutes of silence** — even in the bathroom
- **One thing you enjoy** — a song, a coffee, a page of a book
- **Saying no** — to one extra demand this week
- **Asking for help** — from anyone, even imperfectly
- **Lowering the bar** — done is better than perfect

---

## You're Not Alone

Other parents feel this way too. Finding community — online or in person — can remind you that your struggles are valid and shared.

You're doing something incredibly hard, every single day.

---

> *"You deserve rest, grace, and support. You are enough — even when you feel empty."*
`,
      ms: `## Beban yang Anda Tanggung

Menjadi ibu bapa kepada mana-mana kanak-kanak adalah mencabar. Menjadi ibu bapa kepada kanak-kanak dengan keperluan tambahan — sensitiviti sensori, meltdown, perbezaan komunikasi, advokasi berterusan — adalah maraton tanpa garis penamat yang kelihatan.

Jika anda keletihan, anda bukan lemah. Anda manusia.

---

## Rupa Keletihan

Keletihan tidak selalu kelihatan seperti runtuh. Kadang-kadang ia adalah:
- Berasa kebas daripada tertekan
- Takut setiap hari daripada menanti dengan gembira
- Kehilangan kesabaran lebih mudah daripada sebelumnya
- Menarik diri dari kawan dan sokongan
- Mengabaikan kesihatan sendiri
- Berasa bersalah kerana mahukan rehat

---

## Mengapa Ia Berlaku

Anda mungkin berjalan dengan kosong kerana:
- Keperluan anak anda adalah berterusan dan tidak dapat diramal
- Anda menavigasi sistem yang tidak dibina untuk keluarga anda
- Anda memproses emosi anda sendiri tentang perjalanan anak anda
- Anda mempunyai sedikit masa untuk diri sendiri
- Sokongan sukar dicari atau diterima

---

## Mengapa Penjagaan Diri Bukan Mementingkan Diri

Apabila anda kehabisan tenaga, anda tidak boleh hadir seperti yang anda mahu. Menjaga diri bukan kemewahan — ia adalah keperluan untuk kesejahteraan anak anda juga.

Anda penting. Bukan hanya sebagai ibu bapa, tetapi sebagai seorang manusia.

---

## Langkah Kecil yang Membantu

Anda tidak perlu hari spa (walaupun anda layak). Cuba:
- **5 minit kesunyian** — walaupun di bilik air
- **Satu perkara yang anda nikmati** — lagu, kopi, satu halaman buku
- **Kata tidak** — kepada satu tuntutan tambahan minggu ini
- **Minta bantuan** — daripada sesiapa, walaupun tidak sempurna
- **Turunkan standard** — selesai lebih baik daripada sempurna

---

## Anda Tidak Bersendirian

Ibu bapa lain juga berasa seperti ini. Mencari komuniti — dalam talian atau secara peribadi — boleh mengingatkan anda bahawa perjuangan anda adalah sah dan dikongsi.

Anda melakukan sesuatu yang sangat susah, setiap hari.

---

> *"Anda layak mendapat rehat, kasih sayang, dan sokongan. Anda cukup — walaupun anda berasa kosong."*
`
    }
  },

  // ============================================================
  // FOCUS SECTION - 5 BILINGUAL ARTICLES
  // ============================================================

  // FOCUS ARTICLE 1
  {
    id: 'focus-why-child-cant-focus-long',
    title: {
      en: 'Why My Child Can\'t Focus for Long Periods',
      ms: 'Kenapa Anak Saya Sukar Fokus Lama'
    },
    summary: {
      en: 'Understanding why focus challenges are common in neurodivergent children and how to support them gently.',
      ms: 'Memahami kenapa masalah fokus biasa berlaku pada anak neurodivergen dan bagaimana menyokong mereka dengan lembut.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'focus',
    disclaimer: {
      en: "This content is for educational support only and does not replace professional medical or therapeutic advice.",
      ms: "Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional."
    },
    readTimeMinutes: 4,
    content: {
      en: `## Understanding Your Child's Focus

When your child struggles to pay attention, it can feel frustrating — for both of you. But before we think of it as a problem to fix, let's understand what's happening beneath the surface.

---

## Attention Works Differently in Every Brain

The brain is like a radio. Some children can easily tune into one station and stay there. Others have a radio that picks up many stations at once — which makes focusing on just one very hard.

This isn't laziness. This isn't defiance. It's simply how their brain is wired.

Neurodivergent children often experience:
- **Difficulty filtering distractions** — every sound, movement, or thought competes for attention
- **Interest-based focus** — they can focus deeply on things they love, but struggle with other tasks
- **Faster mental fatigue** — sustained attention uses more energy for them

---

## What Overstimulation Looks Like

Sometimes what looks like "not paying attention" is actually a brain that's overwhelmed:
- Staring blankly or zoning out
- Fidgeting or moving constantly
- Becoming irritable or emotional suddenly
- Asking to leave or take breaks

When the brain receives too much input, it shuts down to protect itself.

---

## Why It's Not Laziness

Lazy is a choice. Your child isn't choosing to struggle. They're doing their best with the brain they have.

Think of it like running a marathon with a heavier backpack than everyone else. They're not slower because they're not trying — they're slower because their load is heavier.

---

## Practical Tips You Can Try Today

1. **Shorten tasks** — Break activities into smaller chunks with breaks in between
2. **Reduce distractions** — Lower background noise, declutter the workspace
3. **Use timers** — Visual timers help children see how much time is left
4. **Allow movement** — Standing desks, wobble cushions, or stretch breaks help
5. **Connect before directing** — Get their attention gently before giving instructions

---

## Patience Is Your Greatest Tool

Your child isn't broken. They don't need to be "fixed." With patience, understanding, and small adjustments, you can help them thrive — in their own way, at their own pace.

You're doing better than you think.

---

> *"Focus isn't about willpower. It's about a brain that works differently."*

---

This content is for educational support only and does not replace professional medical or therapeutic advice.
`,
      ms: `## Memahami Fokus Anak Anda

Bila anak anda susah nak beri perhatian, ia boleh jadi mengecewakan — untuk anda berdua. Tapi sebelum kita anggap ia sebagai masalah yang perlu diperbaiki, mari kita fahami apa yang berlaku di sebalik tabir.

---

## Perhatian Berfungsi Berbeza dalam Setiap Otak

Otak ibarat radio. Sesetengah kanak-kanak boleh dengan mudah tune ke satu stesen dan kekal di situ. Yang lain pula ada radio yang menangkap banyak stesen serentak — yang menjadikan fokus pada satu sahaja sangat susah.

Ini bukan malas. Ini bukan degil. Ini hanyalah cara otak mereka berfungsi.

Kanak-kanak neurodivergen sering mengalami:
- **Kesukaran menapis gangguan** — setiap bunyi, pergerakan, atau fikiran berebut untuk perhatian
- **Fokus berdasarkan minat** — mereka boleh fokus mendalam pada perkara yang diminati, tapi bergelut dengan tugas lain
- **Keletihan mental lebih cepat** — perhatian berterusan menggunakan lebih banyak tenaga untuk mereka

---

## Rupa Rangsangan Berlebihan

Kadang-kadang apa yang kelihatan seperti "tidak memberi perhatian" sebenarnya adalah otak yang terlalu tertekan:
- Merenung kosong atau melamun
- Bergerak-gerak atau tidak duduk diam
- Tiba-tiba jadi marah atau emosional
- Minta keluar atau minta rehat

Bila otak menerima terlalu banyak input, ia akan tutup untuk melindungi diri.

---

## Kenapa Ia Bukan Malas

Malas adalah pilihan. Anak anda tidak memilih untuk bergelut. Mereka sedang buat yang terbaik dengan otak yang mereka ada.

Bayangkan seperti berlari maraton dengan beg yang lebih berat daripada semua orang. Mereka bukan lambat sebab tidak cuba — mereka lambat sebab beban mereka lebih berat.

---

## Tips Praktikal yang Boleh Cuba Hari Ini

1. **Pendekkan tugas** — Pecahkan aktiviti kepada bahagian kecil dengan rehat di antara
2. **Kurangkan gangguan** — Rendahkan bunyi latar, kemaskan ruang kerja
3. **Guna pemasa** — Pemasa visual bantu anak nampak berapa banyak masa yang tinggal
4. **Benarkan pergerakan** — Meja berdiri, kusyen goyang, atau rehat regangan membantu
5. **Berhubung sebelum mengarah** — Dapatkan perhatian mereka dengan lembut sebelum beri arahan

---

## Kesabaran Adalah Alat Terbaik Anda

Anak anda tidak rosak. Mereka tidak perlu "diperbaiki." Dengan kesabaran, kefahaman, dan penyesuaian kecil, anda boleh bantu mereka berkembang — dengan cara mereka sendiri, pada kadar mereka sendiri.

Anda sedang buat lebih baik daripada yang anda sangka.

---

> *"Fokus bukan tentang kekuatan tekad. Ia tentang otak yang berfungsi berbeza."*

---

Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional.
`
    }
  },

  // FOCUS ARTICLE 2
  {
    id: 'focus-attention-vs-sensory-overload',
    title: {
      en: 'Short Attention Span vs Sensory Overload',
      ms: 'Fokus Pendek atau Terlebih Rangsangan Sensori?'
    },
    summary: {
      en: 'Learning the difference between attention difficulties and sensory overload.',
      ms: 'Belajar membezakan antara masalah fokus dan terlebih rangsangan sensori.'
    },
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'focus',
    disclaimer: {
      en: "This content is for educational support only and does not replace professional medical or therapeutic advice.",
      ms: "Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional."
    },
    readTimeMinutes: 3,
    content: {
      en: `## Two Different Things That Look the Same

When a child loses focus, parents often wonder: Is this an attention problem? Or is something else going on?

Sometimes, what looks like a short attention span is actually sensory overload — and knowing the difference helps you support your child better.

---

## What Is Short Attention Span?

A short attention span means difficulty staying focused on a task, even in calm environments.

**Signs include:**
- Quickly moving from one activity to another
- Forgetting what they were doing
- Getting distracted by their own thoughts
- Difficulty finishing tasks, even fun ones

This is about how the brain manages focus.

---

## What Is Sensory Overload?

Sensory overload happens when the brain receives more information than it can process — too much sound, light, movement, or touch.

**Signs include:**
- Covering ears or eyes
- Becoming irritable or shutting down
- Trying to escape the situation
- Physical discomfort (headaches, stomach aches)

This is about how the brain handles input from the environment.

---

## How to Tell the Difference

Ask yourself these questions:

| Question | Attention Issue | Sensory Overload |
|----------|-----------------|------------------|
| Does it happen in calm, quiet spaces too? | Yes | Less often |
| Does my child seem overwhelmed or uncomfortable? | Not always | Usually |
| Does rest help them recover? | Sometimes | Yes |
| Are certain environments worse? | Not really | Yes, loud/busy places |

---

## Examples from Daily Life

**Attention difficulty:**
- Your child starts drawing but wanders off after 2 minutes in a quiet room

**Sensory overload:**
- Your child is fine at home but loses focus completely at the shopping mall

**Both:**
- Your child gets distracted AND becomes stressed in busy environments

---

## Why This Matters

If it's an attention issue, strategies like shorter tasks and timers help.

If it's sensory overload, reducing input (quieter spaces, sunglasses, headphones) makes a difference.

Sometimes it's both — and that's okay. Observe patterns over time without pressure.

---

## A Gentle Approach

You don't need to diagnose your child. You just need to notice what helps them and what doesn't.

Watch, learn, adjust. That's all you need to do.

---

> *"Understanding the why helps you find the how."*

---

This content is for educational support only and does not replace professional medical or therapeutic advice.
`,
      ms: `## Dua Perkara Berbeza yang Nampak Sama

Bila anak hilang fokus, ibu bapa sering tertanya: Ini masalah perhatian? Atau ada sesuatu yang lain?

Kadang-kadang, apa yang kelihatan seperti tumpuan pendek sebenarnya adalah rangsangan sensori berlebihan — dan tahu perbezaannya membantu anda menyokong anak dengan lebih baik.

---

## Apa Itu Tumpuan Pendek?

Tumpuan pendek bermaksud kesukaran kekal fokus pada tugas, walaupun dalam persekitaran tenang.

**Tanda-tanda termasuk:**
- Cepat berpindah dari satu aktiviti ke aktiviti lain
- Lupa apa yang sedang dibuat
- Terganggu oleh fikiran sendiri
- Susah habiskan tugas, walaupun yang menyeronokkan

Ini tentang bagaimana otak menguruskan fokus.

---

## Apa Itu Rangsangan Sensori Berlebihan?

Rangsangan sensori berlebihan berlaku bila otak menerima lebih banyak maklumat daripada yang boleh diproses — terlalu banyak bunyi, cahaya, pergerakan, atau sentuhan.

**Tanda-tanda termasuk:**
- Menutup telinga atau mata
- Menjadi marah atau menutup diri
- Cuba melarikan diri dari situasi
- Ketidakselesaan fizikal (sakit kepala, sakit perut)

Ini tentang bagaimana otak mengendalikan input dari persekitaran.

---

## Cara Bezakan

Tanya diri anda soalan ini:

| Soalan | Isu Perhatian | Rangsangan Berlebihan |
|--------|---------------|----------------------|
| Berlaku dalam ruang tenang juga? | Ya | Kurang kerap |
| Anak nampak tertekan atau tak selesa? | Tidak selalu | Biasanya |
| Rehat bantu mereka pulih? | Kadang-kadang | Ya |
| Persekitaran tertentu lebih teruk? | Tidak juga | Ya, tempat bising/sibuk |

---

## Contoh dari Kehidupan Harian

**Kesukaran perhatian:**
- Anak anda mula melukis tapi merayau pergi selepas 2 minit dalam bilik yang tenang

**Rangsangan sensori berlebihan:**
- Anak anda okay di rumah tapi hilang fokus sepenuhnya di pusat membeli-belah

**Kedua-dua:**
- Anak anda terganggu DAN menjadi tertekan dalam persekitaran sibuk

---

## Kenapa Ini Penting

Kalau isu perhatian, strategi seperti tugas pendek dan pemasa membantu.

Kalau rangsangan sensori berlebihan, kurangkan input (ruang lebih tenang, cermin mata hitam, fon kepala) buat perbezaan.

Kadang-kadang kedua-dua — dan itu okay. Perhatikan corak dari masa ke masa tanpa tekanan.

---

## Pendekatan Lembut

Anda tidak perlu diagnosa anak anda. Anda cuma perlu perhatikan apa yang membantu mereka dan apa yang tidak.

Perhatikan, belajar, sesuaikan. Itu sahaja yang anda perlu buat.

---

> *"Memahami kenapa membantu anda cari caranya."*

---

Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional.
`
    }
  },

  // FOCUS ARTICLE 3
  {
    id: 'focus-helping-without-pressure',
    title: {
      en: 'Helping Your Child Focus Without Pressure',
      ms: 'Membantu Anak Fokus Tanpa Tekanan'
    },
    summary: {
      en: 'How to support focus without forcing, scolding, or comparing.',
      ms: 'Cara menyokong fokus anak tanpa memaksa, memarahi, atau membandingkan.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'focus',
    disclaimer: {
      en: "This content is for educational support only and does not replace professional medical or therapeutic advice.",
      ms: "Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional."
    },
    readTimeMinutes: 4,
    content: {
      en: `## The Power of Gentle Support

When your child struggles to focus, your first instinct might be to push harder. To remind. To insist. To compare them to others.

But pressure rarely helps. In fact, it often makes focus harder.

What works better? Connection, patience, and small steps.

---

## Why Pressure Doesn't Work

When a child feels stressed or pressured, their brain goes into "survival mode." This makes it even harder to:
- Process information
- Stay calm
- Focus on tasks

Pressure creates anxiety. Anxiety blocks focus. It's a cycle that doesn't help anyone.

---

## What Helps Instead

### 1. Emotional Safety First

Before your child can focus, they need to feel safe. This means:
- Calm voice, not raised
- No threats or ultimatums
- Reassurance that mistakes are okay

When they feel safe, their brain can learn.

### 2. Build Trust

Children focus better when they trust you:
- Keep your promises
- Be consistent with routines
- Avoid sudden changes without warning

Trust creates stability. Stability supports focus.

### 3. Take Small Steps

Don't aim for 30 minutes of homework right away. Start with 5 minutes, then take a break. Slowly increase as your child builds tolerance.

Success breeds confidence. Confidence helps focus.

### 4. Realistic Expectations

Compare your child to themselves — not to siblings, classmates, or other children.

Ask: "What could they do last month? What can they do now?"

Progress is personal.

---

## Phrases That Help

Instead of this | Try this
---------------|----------
"Focus!" | "Let's take a breath first."
"Why can't you just pay attention?" | "This is hard. How can I help?"
"Your sister can do it, why can't you?" | "You're doing your best, and that's enough."
"Hurry up!" | "We have time. Let's take one step at a time."

---

## Creating a Focus-Friendly Environment

- **Minimize distractions** — Turn off the TV, put away phones
- **Use routines** — Predictable schedules help children feel prepared
- **Offer choices** — "Do you want to start with reading or math?"
- **Include movement** — Short movement breaks between tasks help

---

## Remember

Your child wants to do well. They're not being difficult on purpose. 

When you support without pressure, you give them space to grow at their own pace — and that's the best gift you can give.

---

> *"Gentle support builds strong focus over time."*

---

This content is for educational support only and does not replace professional medical or therapeutic advice.
`,
      ms: `## Kuasa Sokongan Lembut

Bila anak anda bergelut untuk fokus, naluri pertama anda mungkin untuk tekan lebih kuat. Untuk ingatkan. Untuk desak. Untuk bandingkan dengan orang lain.

Tapi tekanan jarang membantu. Malah, ia sering menjadikan fokus lebih susah.

Apa yang lebih berkesan? Hubungan, kesabaran, dan langkah kecil.

---

## Kenapa Tekanan Tidak Berkesan

Bila anak berasa tertekan, otak mereka masuk ke "mod kelangsungan." Ini menjadikan ia lebih susah untuk:
- Memproses maklumat
- Kekal tenang
- Fokus pada tugas

Tekanan mencipta kebimbangan. Kebimbangan menyekat fokus. Ia adalah kitaran yang tidak membantu sesiapa.

---

## Apa yang Membantu Sebaliknya

### 1. Keselamatan Emosi Dahulu

Sebelum anak anda boleh fokus, mereka perlu rasa selamat. Ini bermakna:
- Suara tenang, bukan tinggi
- Tiada ugutan atau ultimatum
- Jaminan bahawa kesilapan adalah okay

Bila mereka rasa selamat, otak mereka boleh belajar.

### 2. Bina Kepercayaan

Anak fokus lebih baik bila mereka percaya anda:
- Tunaikan janji anda
- Konsisten dengan rutin
- Elakkan perubahan tiba-tiba tanpa amaran

Kepercayaan mencipta kestabilan. Kestabilan menyokong fokus.

### 3. Ambil Langkah Kecil

Jangan sasarkan 30 minit kerja rumah terus. Mula dengan 5 minit, kemudian ambil rehat. Tingkatkan perlahan-lahan bila anak membina toleransi.

Kejayaan melahirkan keyakinan. Keyakinan membantu fokus.

### 4. Jangkaan Realistik

Bandingkan anak anda dengan diri mereka sendiri — bukan dengan adik-beradik, rakan sekelas, atau kanak-kanak lain.

Tanya: "Apa yang mereka boleh buat bulan lepas? Apa yang mereka boleh buat sekarang?"

Kemajuan adalah peribadi.

---

## Frasa yang Membantu

Daripada ini | Cuba ini
-------------|----------
"Fokus!" | "Jom tarik nafas dulu."
"Kenapa tak boleh beri perhatian?" | "Ini susah. Macam mana mama boleh bantu?"
"Kakak boleh buat, kenapa awak tak boleh?" | "Awak sedang buat yang terbaik, dan itu dah cukup."
"Cepat sikit!" | "Kita ada masa. Jom buat satu langkah pada satu masa."

---

## Mewujudkan Persekitaran Mesra Fokus

- **Kurangkan gangguan** — Tutup TV, simpan telefon
- **Guna rutin** — Jadual yang boleh dijangka bantu anak rasa bersedia
- **Tawarkan pilihan** — "Nak mula dengan bacaan atau matematik?"
- **Masukkan pergerakan** — Rehat pergerakan pendek antara tugas membantu

---

## Ingat

Anak anda mahu buat dengan baik. Mereka bukan sengaja menyusahkan.

Bila anda sokong tanpa tekanan, anda beri mereka ruang untuk berkembang pada kadar mereka sendiri — dan itu adalah hadiah terbaik yang boleh anda beri.

---

> *"Sokongan lembut membina fokus kukuh dari masa ke masa."*

---

Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional.
`
    }
  },

  // FOCUS ARTICLE 4
  {
    id: 'focus-screen-time-what-parents-should-know',
    title: {
      en: 'Screen Time and Focus: What Parents Should Know',
      ms: 'Skrin dan Fokus: Apa Ibu Bapa Perlu Tahu'
    },
    summary: {
      en: 'Understanding how screens affect focus and how to manage them gently.',
      ms: 'Memahami kesan skrin terhadap fokus dan cara menguruskannya dengan lembut.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'focus',
    disclaimer: {
      en: "This content is for educational support only and does not replace professional medical or therapeutic advice.",
      ms: "Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional."
    },
    readTimeMinutes: 4,
    content: {
      en: `## A Balanced View on Screens

Screens are often blamed for focus problems. And yes — too much screen time can affect attention. But screens aren't evil. They can also be tools for learning, calming, and connection.

The key is balance, not elimination.

---

## How Screens Affect the Brain

Screens provide fast-moving, high-stimulation content. This can make "slower" activities (like reading or homework) feel boring by comparison.

Over time, this can:
- Shorten attention for non-screen activities
- Make transitions away from screens harder
- Increase restlessness and irritability

But this isn't permanent. With gentle boundaries, the brain adjusts.

---

## Why Neurodivergent Children May Be More Affected

For some children, screens offer:
- Predictable, comforting content
- Stimulation that matches their brain's needs
- An escape from overwhelming environments

This isn't bad. But it can make it harder to transition to other activities. Understanding this helps you respond with compassion, not frustration.

---

## What Healthy Screen Use Looks Like

Instead of strict rules, aim for healthy habits:

| Guideline | Why It Helps |
|-----------|--------------|
| Set clear start and end times | Predictability reduces resistance |
| Use visual timers | Helps children prepare for transitions |
| Offer alternatives before taking screens away | Gives them something to look forward to |
| Watch or play together sometimes | Builds connection and lets you monitor content |

---

## Transitions: The Hard Part

Ending screen time is often the hardest moment. Children may:
- Become upset or refuse
- Have meltdowns
- Negotiate or bargain

**What helps:**
- Give warnings: "5 more minutes, then we stop."
- Stay calm. Don't match their big emotions with yours.
- Have a routine: After screens comes snack, or outdoor play, or quiet time.
- Acknowledge their feelings: "I know it's hard to stop. You really love this game."

---

## When Screens Are Helpful

Screens aren't always the enemy. They can:
- Calm an overwhelmed child
- Provide educational content
- Offer social connection with family or friends
- Be a tool for learning new skills

The goal isn't zero screen time. It's intentional screen time.

---

## Finding Your Family's Balance

Every family is different. What matters is that screens don't replace:
- Outdoor play
- Human connection
- Sleep
- Physical movement

Start small. Notice what works. Adjust as you go.

---

> *"Screens are a tool. Like any tool, it's about how you use them."*

---

This content is for educational support only and does not replace professional medical or therapeutic advice.
`,
      ms: `## Pandangan Seimbang tentang Skrin

Skrin sering dipersalahkan untuk masalah fokus. Dan ya — terlalu banyak masa skrin boleh menjejaskan perhatian. Tapi skrin bukan jahat. Ia juga boleh menjadi alat untuk belajar, menenangkan, dan berhubung.

Kuncinya adalah keseimbangan, bukan penghapusan.

---

## Bagaimana Skrin Mempengaruhi Otak

Skrin memberikan kandungan yang bergerak pantas dan rangsangan tinggi. Ini boleh jadikan aktiviti "lebih perlahan" (seperti membaca atau kerja rumah) terasa membosankan berbanding.

Dari masa ke masa, ini boleh:
- Memendekkan perhatian untuk aktiviti bukan skrin
- Menjadikan peralihan dari skrin lebih susah
- Meningkatkan kegelisahan dan kerengsaan

Tapi ini bukan kekal. Dengan had yang lembut, otak menyesuaikan diri.

---

## Kenapa Anak Neurodivergen Mungkin Lebih Terjejas

Bagi sesetengah kanak-kanak, skrin menawarkan:
- Kandungan yang boleh dijangka dan menenangkan
- Rangsangan yang sepadan dengan keperluan otak mereka
- Pelarian dari persekitaran yang membebankan

Ini bukan buruk. Tapi ia boleh jadikan peralihan ke aktiviti lain lebih susah. Memahami ini membantu anda bertindak balas dengan belas kasihan, bukan kekecewaan.

---

## Rupa Penggunaan Skrin yang Sihat

Daripada peraturan ketat, sasarkan tabiat sihat:

| Panduan | Kenapa Ia Membantu |
|---------|-------------------|
| Tetapkan masa mula dan tamat yang jelas | Kebolehramalan mengurangkan penentangan |
| Guna pemasa visual | Bantu anak bersedia untuk peralihan |
| Tawarkan alternatif sebelum ambil skrin | Beri mereka sesuatu untuk ditunggu |
| Tonton atau main bersama kadang-kadang | Bina hubungan dan biar anda pantau kandungan |

---

## Peralihan: Bahagian Susah

Mengakhiri masa skrin selalunya saat paling susah. Anak mungkin:
- Jadi marah atau menolak
- Mengamuk
- Berunding atau tawar-menawar

**Apa yang membantu:**
- Beri amaran: "5 minit lagi, lepas tu kita berhenti."
- Kekal tenang. Jangan padankan emosi besar mereka dengan emosi anda.
- Ada rutin: Selepas skrin adalah snek, atau main luar, atau masa tenang.
- Akui perasaan mereka: "Mama tahu susah nak berhenti. Awak memang suka game ni."

---

## Bila Skrin Membantu

Skrin tidak selalu musuh. Ia boleh:
- Menenangkan anak yang tertekan
- Menyediakan kandungan pendidikan
- Menawarkan hubungan sosial dengan keluarga atau kawan
- Menjadi alat untuk belajar kemahiran baru

Matlamatnya bukan sifar masa skrin. Ia adalah masa skrin yang disengajakan.

---

## Mencari Keseimbangan Keluarga Anda

Setiap keluarga berbeza. Yang penting adalah skrin tidak menggantikan:
- Main di luar
- Hubungan manusia
- Tidur
- Pergerakan fizikal

Mula kecil. Perhatikan apa yang berkesan. Sesuaikan sambil berjalan.

---

> *"Skrin adalah alat. Seperti mana-mana alat, ia tentang bagaimana anda menggunakannya."*

---

Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional.
`
    }
  },

  // FOCUS ARTICLE 5
  {
    id: 'focus-building-simple-routines',
    title: {
      en: 'Building Simple Focus Routines at Home',
      ms: 'Membina Rutin Fokus Ringkas di Rumah'
    },
    summary: {
      en: 'Simple routines that help children feel safe, structured, and focused.',
      ms: 'Rutin ringkas yang membantu anak rasa selamat, teratur, dan lebih fokus.'
    },
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'focus',
    disclaimer: {
      en: "This content is for educational support only and does not replace professional medical or therapeutic advice.",
      ms: "Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional."
    },
    readTimeMinutes: 4,
    content: {
      en: `## Why Routines Help Focus

When children know what to expect, their brains can relax. They spend less energy worrying about "what's next" and more energy focusing on "what's now."

Routines create predictability. Predictability builds security. Security supports focus.

---

## The Brain Loves Patterns

The brain is wired to look for patterns. When activities follow a predictable order, the brain can "automate" some of the thinking, freeing up space for focus.

This is especially helpful for neurodivergent children, who may find unexpected changes stressful.

---

## Starting Simple

You don't need a complicated schedule. Start with one or two routines:

**Morning routine example:**
1. Wake up
2. Use the bathroom
3. Get dressed
4. Eat breakfast
5. Brush teeth

**Homework routine example:**
1. Snack first
2. Set up workspace
3. Work for 10 minutes
4. Take a movement break
5. Continue or finish

---

## Making Routines Visual

Children (especially younger ones or those who struggle with language) benefit from seeing the routine, not just hearing it.

**Ideas:**
- Picture charts with simple images
- Checklists they can tick off
- A visual timer showing how much time each step takes

This gives them ownership and reduces the need for constant reminders.

---

## Being Flexible

Routines should help, not stress. If something isn't working, change it.

**Signs a routine needs adjusting:**
- Constant battles or resistance
- The child seems overwhelmed
- It takes too long and causes stress

Good routines feel natural over time, not forced.

---

## Sample Daily Routine

| Time | Activity |
|------|----------|
| 7:00 AM | Wake up, bathroom, get dressed |
| 7:30 AM | Breakfast |
| 8:00 AM | Calm activity (reading, drawing) |
| 12:00 PM | Lunch |
| 1:00 PM | Rest or quiet time |
| 3:00 PM | Homework (with breaks) |
| 5:00 PM | Outdoor play or movement |
| 6:00 PM | Dinner |
| 7:00 PM | Bath and wind-down |
| 8:00 PM | Bedtime routine |

Adjust to your family's schedule. Consistency matters more than exact timing.

---

## Transitions in Routines

Moving between activities can be hard. Help by:
- Giving warnings: "In 5 minutes, we'll stop playing."
- Using songs or sounds: A special tune that signals transition
- Keeping transitions calm: No rushing, no shouting

Smooth transitions = less stress = better focus.

---

## Celebrate Small Wins

When your child follows the routine, notice it.

- "You got dressed all by yourself today!"
- "You sat at the table for the whole meal — great job!"
- "Look how you finished your homework with only one break!"

Positive reinforcement builds motivation.

---

## Remember

Routines aren't about control. They're about creating safety and structure so your child's brain can do its best work.

Start small. Stay patient. Adjust as needed. You've got this.

---

> *"Routines are the invisible scaffolding that holds focus in place."*

---

This content is for educational support only and does not replace professional medical or therapeutic advice.
`,
      ms: `## Kenapa Rutin Membantu Fokus

Bila kanak-kanak tahu apa yang akan berlaku, otak mereka boleh berehat. Mereka guna kurang tenaga untuk risau tentang "apa seterusnya" dan lebih tenaga untuk fokus pada "apa sekarang."

Rutin mencipta kebolehramalan. Kebolehramalan membina keselamatan. Keselamatan menyokong fokus.

---

## Otak Suka Corak

Otak dicipta untuk mencari corak. Bila aktiviti mengikut susunan yang boleh dijangka, otak boleh "automatikkan" sebahagian pemikiran, membebaskan ruang untuk fokus.

Ini sangat membantu untuk kanak-kanak neurodivergen, yang mungkin mendapati perubahan mengejut memberi tekanan.

---

## Mula dengan Mudah

Anda tidak perlu jadual yang rumit. Mula dengan satu atau dua rutin:

**Contoh rutin pagi:**
1. Bangun tidur
2. Pergi tandas
3. Berpakaian
4. Makan sarapan
5. Gosok gigi

**Contoh rutin kerja rumah:**
1. Makan snek dulu
2. Sediakan ruang kerja
3. Kerja selama 10 minit
4. Ambil rehat pergerakan
5. Sambung atau habiskan

---

## Jadikan Rutin Visual

Kanak-kanak (terutama yang lebih muda atau yang bergelut dengan bahasa) mendapat manfaat dari melihat rutin, bukan hanya mendengar.

**Idea:**
- Carta gambar dengan imej mudah
- Senarai semak yang mereka boleh tanda
- Pemasa visual menunjukkan berapa lama setiap langkah ambil

Ini memberi mereka pemilikan dan mengurangkan keperluan untuk peringatan berterusan.

---

## Bersikap Fleksibel

Rutin harus membantu, bukan menekan. Kalau sesuatu tidak berkesan, ubah.

**Tanda rutin perlu disesuaikan:**
- Pertengkaran atau penentangan berterusan
- Anak nampak tertekan
- Ia ambil terlalu lama dan menyebabkan stres

Rutin yang baik terasa natural dari masa ke masa, bukan dipaksa.

---

## Contoh Rutin Harian

| Masa | Aktiviti |
|------|----------|
| 7:00 AM | Bangun, tandas, berpakaian |
| 7:30 AM | Sarapan |
| 8:00 AM | Aktiviti tenang (membaca, melukis) |
| 12:00 PM | Makan tengah hari |
| 1:00 PM | Rehat atau masa tenang |
| 3:00 PM | Kerja rumah (dengan rehat) |
| 5:00 PM | Main luar atau pergerakan |
| 6:00 PM | Makan malam |
| 7:00 PM | Mandi dan masa santai |
| 8:00 PM | Rutin tidur |

Sesuaikan dengan jadual keluarga anda. Konsistensi lebih penting daripada masa yang tepat.

---

## Peralihan dalam Rutin

Berpindah antara aktiviti boleh jadi susah. Bantu dengan:
- Beri amaran: "Dalam 5 minit, kita akan berhenti main."
- Guna lagu atau bunyi: Lagu khas yang menandakan peralihan
- Kekalkan peralihan tenang: Tiada tergesa-gesa, tiada menjerit

Peralihan lancar = kurang stres = fokus lebih baik.

---

## Raikan Kemenangan Kecil

Bila anak anda ikut rutin, perhatikan.

- "Awak pakai baju sendiri hari ni!"
- "Awak duduk di meja untuk seluruh waktu makan — bagus!"
- "Tengok macam mana awak habiskan kerja rumah dengan hanya satu rehat!"

Peneguhan positif membina motivasi.

---

## Ingat

Rutin bukan tentang kawalan. Ia tentang mencipta keselamatan dan struktur supaya otak anak anda boleh buat kerja terbaiknya.

Mula kecil. Kekal sabar. Sesuaikan bila perlu. Anda boleh buat ini.

---

> *"Rutin adalah perancah yang tidak kelihatan yang memegang fokus di tempat."*

---

Kandungan ini adalah untuk sokongan pendidikan sahaja dan tidak menggantikan nasihat perubatan atau terapi profesional.
`
    }
  }
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

export const getModulesByCategory = (moduleId: string): EducationalArticle[] => {
  return educationalModules.filter(m => m.moduleId === moduleId);
};

export const getModuleById = (id: string): EducationalArticle | undefined => {
  return educationalModules.find(m => m.id === id);
};

export const getBeginnerModules = (): EducationalArticle[] => {
  return educationalModules.filter(m => m.level === 'beginner');
};

export const getGeneralArticles = (): EducationalArticle[] => {
  return educationalModules.filter(m => m.moduleId === 'general');
};

export const getArticlesByEducationLevel = (level: EducationalLevel): EducationalArticle[] => {
  return educationalModules.filter(m => m.educationLevel === level);
};

export const searchArticles = (query: string, language: 'en' | 'bm' = 'en'): EducationalArticle[] => {
  const q = query.toLowerCase();
  return educationalModules.filter(m => {
    const title = language === 'bm' ? m.title.ms : m.title.en;
    const summary = language === 'bm' ? m.summary.ms : m.summary.en;
    return title.toLowerCase().includes(q) || summary.toLowerCase().includes(q);
  });
};
