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
