// ============================================================
// EDUCATIONAL MODULES DATA - FLAT MARKDOWN SCHEMA
// English as source of truth, auto-translation ready
// ============================================================

export type EducationalLevel = 
  | 'awareness'     // 🟢 Start Here
  | 'daily-life'    // 🟡 Daily Life
  | 'emotional'     // 🟠 Emotional Regulation
  | 'growth'        // 🔵 Growth & Insight
  | 'community';    // 🟣 Community & Advocacy

export interface EducationalArticle {
  id: string;
  title: string;
  summary: string;
  content: string; // Full markdown content
  level: 'beginner' | 'intermediate' | 'advanced';
  educationLevel: EducationalLevel;
  moduleId: string;
  language: string;
  disclaimer: string;
  readTimeMinutes?: number;
}

const DEFAULT_DISCLAIMER = `This content is for educational purposes only and is not medical advice. If you have concerns about your child's development, please consult a qualified healthcare professional.`;

export const educationalModules: EducationalArticle[] = [
  // ============================================================
  // ARTICLE 1: Autism Is Not a Parenting Failure
  // ============================================================
  {
    id: 'autism-not-parenting-failure',
    title: 'Autism Is Not a Parenting Failure',
    summary: 'A gentle reminder that autism is neurological, not caused by parenting choices.',
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## You Are Not the Cause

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
  },

  // ============================================================
  // ARTICLE 2: Why Your Child Melts Down in Public Places
  // ============================================================
  {
    id: 'meltdowns-in-public-places',
    title: 'Why Your Child Melts Down in Public Places',
    summary: 'Understanding why unfamiliar environments can overwhelm your child — and how to help.',
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'sensory',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## It's Not About Behavior

When your child melts down in a supermarket, mall, or family gathering, it can feel embarrassing and exhausting. But here's what's really happening: **their nervous system is overwhelmed**.

Public spaces are sensory battlegrounds:
- Fluorescent lights flickering
- Unexpected loud noises (announcements, crowds)
- Unpredictable movements from strangers
- Strong smells from food courts or cleaning products
- Temperature changes between outside and air-conditioning

For a child with sensory sensitivities, this isn't uncomfortable — it's *painful*.

---

## What's Happening Inside Their Body

When sensory input exceeds what the brain can process, the nervous system goes into survival mode. This triggers a fight-or-flight response:

- **Fight**: Hitting, screaming, throwing
- **Flight**: Running away, hiding
- **Freeze**: Going silent, not responding

This isn't defiance. It's a neurological emergency.

---

## Why It Happens More in Public

At home, your child has some control. They know the sounds, the smells, the layout. In public, everything is:
- Unpredictable
- Uncontrollable
- Inescapable

Their brain is working overtime to process information — and eventually, it crashes.

---

## Real-Life Example

Aisyah, 5, seemed fine in the mall until she suddenly screamed and dropped to the floor. Her mother used to think she was misbehaving. Now she understands: the combination of crowds, music, and bright lights had exceeded Aisyah's capacity to cope.

By recognizing the early signs — Aisyah covering her ears, asking to leave — her mother can now intervene before the crash.

---

## What You Can Do

### Before Going Out
- Visit during quieter times (early morning, weekdays)
- Prepare your child with a visual schedule: "First shop, then car, then home"
- Bring sensory tools: noise-canceling headphones, fidget toys, sunglasses

### During the Outing
- Watch for early warning signs (covering ears, stimming more, going quiet)
- Have a "safe spot" planned — a quiet corner or the car
- Keep outings short and build up gradually

### During a Meltdown
- Stay calm (your energy affects theirs)
- Reduce sensory input — dim lights, lower your voice
- Don't try to reason — their thinking brain is offline
- Protect them from stares by creating a physical shield if needed

### After
- Don't punish — they didn't choose this
- Rest and recover together
- Reflect: what triggered it? What can you adjust next time?

---

## What NOT to Do

- Say "calm down" or "stop it" — they can't
- Threaten consequences — it adds more stress
- Force them to stay and "push through"
- Feel ashamed — this is biology, not bad parenting

---

> *"You're not failing when your child melts down. You're learning their language."*
`,
  },

  // ============================================================
  // ARTICLE 3: Tantrum vs Meltdown — What's the Difference?
  // ============================================================
  {
    id: 'tantrum-vs-meltdown',
    title: 'Tantrum vs Meltdown: What\'s the Difference?',
    summary: 'Learn to tell these apart so you can respond in the way your child actually needs.',
    level: 'beginner',
    educationLevel: 'emotional',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## Why This Matters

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

### Real-Life Example:
At the toy store, Aiman, 5, cries because he wants a robot. His mother says "Not today." He keeps crying but watches her reaction. When she starts walking away, he stops and follows. This is a tantrum — he was negotiating.

---

## What Is a Meltdown?

A meltdown is a **neurological overload**. The child's nervous system has exceeded capacity, and they've lost the ability to regulate. They are not trying to get something — they're trying to survive.

### Signs of a Meltdown:
- No awareness of audience (doesn't care who's watching)
- Cannot be bribed, distracted, or reasoned with
- May include self-harm (head-banging, biting themselves)
- Physical signs: shaking, sweating, inability to make eye contact
- Takes a long time to recover, even after the trigger is removed

### Real-Life Example:
A week later, at a noisy family gathering, Aiman suddenly screams and covers his ears. His mother offers his favorite robot — he doesn't respond. He's not looking at anyone. His body is shaking. This is a meltdown — his system was overloaded.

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

## What NOT to Do for Either

- Yell or threaten punishment
- Say "You're embarrassing me"
- Physically restrain (unless for safety)
- Expect them to "snap out of it"

---

## Why This Reframe Helps

When you see a tantrum, you can respond with boundaries.  
When you see a meltdown, you can respond with safety.

Neither requires shame. Both require presence.

---

> *"Your child isn't giving you a hard time. They're having a hard time."*
`,
  },

  // ============================================================
  // ARTICLE 4: Why Routine Feels Like Safety to an Autistic Child
  // ============================================================
  {
    id: 'routine-feels-like-safety',
    title: 'Why Routine Feels Like Safety to an Autistic Child',
    summary: 'Understanding why predictability matters so much — and how to support it.',
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## The World Feels Unpredictable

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

### Signs of Routine Disruption Distress:
- Increased stimming or repetitive behaviors
- Crying or shutting down
- Asking the same question repeatedly
- Refusing to continue until the "right" thing happens
- Physical symptoms: stomach aches, headaches

---

## Real-Life Example

Every morning, Danial, 6, follows the same routine: wake up, drink milk, brush teeth, put on school uniform. One day, his mother is in a rush and tries to skip the milk. Danial freezes and starts crying. She doesn't understand — it's just milk.

But for Danial, skipping that step means the whole sequence is broken. His brain can't move forward because the pattern is incomplete.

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

## What NOT to Do

- Surprise them with changes "for their own good"
- Say "Just go with the flow" — their brain doesn't work that way
- Punish rigidity — it's a coping mechanism, not defiance
- Dismiss their distress as overreacting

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
  },

  // ============================================================
  // ARTICLE 5: Sensory Overload Explained Simply
  // ============================================================
  {
    id: 'sensory-overload-explained',
    title: 'Sensory Overload Explained Simply',
    summary: 'What sensory overload feels like, why it happens, and how to help.',
    level: 'beginner',
    educationLevel: 'awareness',
    moduleId: 'sensory',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## What Is Sensory Overload?

Imagine you're in a room where:
- 10 radios are playing different stations
- The lights are flickering
- Someone is spraying perfume
- The chair you're sitting on feels like sandpaper
- Everyone expects you to have a normal conversation

For most people, this would be unbearable. For a child with sensory processing differences, **ordinary environments can feel exactly like this**.

Sensory overload happens when the brain receives more sensory input than it can process. The system gets flooded — and crashes.

---

## The Senses Involved

It's not just the five senses you learned in school. Sensory processing includes:

1. **Sight** — bright lights, moving objects, visual clutter
2. **Sound** — background noise, sudden sounds, multiple voices
3. **Touch** — clothing textures, unexpected contact, temperature
4. **Smell** — strong scents, food smells, cleaning products
5. **Taste** — food textures and flavors
6. **Vestibular** (balance) — movement, spinning, car rides
7. **Proprioception** (body awareness) — knowing where your body is in space
8. **Interoception** (internal signals) — hunger, pain, needing the bathroom

A child can be:
- **Hypersensitive** (over-responsive) — sounds feel too loud, tags feel unbearable
- **Hyposensitive** (under-responsive) — seeks pressure, doesn't notice pain
- Or a mix of both, depending on the sense

---

## What Overload Looks Like

### Early Warning Signs:
- Covering ears or squinting
- Increased movement or stimming
- Asking to leave
- Becoming unusually quiet
- Complaining of headaches or "feeling weird"

### Full Overload:
- Screaming, crying, or shutting down completely
- Running away or hiding
- Aggressive behavior (hitting, biting)
- Inability to respond to words or instructions
- Physical symptoms: sweating, shaking, rapid breathing

---

## Real-Life Example

At the supermarket, Mei Ling, 4, starts happily but gradually becomes agitated. She pulls at her shirt, covers her ears, and asks to go home. Her father says, "Just 5 more minutes." Two minutes later, she's on the floor screaming.

Her father learns that for Mei Ling, the combination of fluorescent lights, cold air, and the beeping checkout sounds was too much. Now he shops during quiet hours and brings her noise-canceling headphones.

---

## How to Help

### Prevention
- Learn your child's sensory triggers
- Prepare before outings: "It might be loud. Let's bring your headphones."
- Choose sensory-friendly times and places
- Create a calm, predictable home environment

### During Overload
- Remove or reduce the trigger if possible
- Move to a quiet, dim space
- Lower your voice and reduce demands
- Offer sensory tools: weighted blanket, fidget, chewy
- Wait it out — don't try to reason or rush

### After
- Allow recovery time — overload is exhausting
- Don't lecture or punish
- Reflect together (later): "That was hard. What can we do differently next time?"

---

## What NOT to Do

- Force them to "get used to it"
- Say "It's not that loud" — to them, it is
- Punish meltdowns caused by overload
- Ignore early warning signs

---

## Creating a Sensory-Friendly World

Every child's sensory profile is unique. Learning your child's specific needs takes time, but it's worth it. Small accommodations — sunglasses, seamless socks, a quiet corner — can make a massive difference.

---

> *"Their senses aren't broken. They're just tuned differently."*
`,
  },

  // ============================================================
  // ARTICLE 6: Why Punishment Doesn't Work for Meltdowns
  // ============================================================
  {
    id: 'punishment-doesnt-work-meltdowns',
    title: 'Why Punishment Doesn\'t Work for Meltdowns',
    summary: 'Understanding why traditional discipline fails — and what to do instead.',
    level: 'intermediate',
    educationLevel: 'emotional',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## The Instinct to Punish

When a child is screaming, hitting, or throwing things, the natural response is often: "They need to learn this isn't okay." And so we threaten, take away privileges, or use time-outs.

But for meltdowns — especially in autistic children — **punishment doesn't work**. Here's why.

---

## Meltdowns Are Not Choices

A meltdown is a neurological event. The child's prefrontal cortex (the thinking, planning, and reasoning part of the brain) has gone offline. What's left is the survival brain — fight, flight, or freeze.

You cannot punish someone into regaining brain function.

It's like punishing someone for fainting or having a seizure. The body has taken over.

---

## Why Punishment Fails

### 1. They Can't Learn During Overload
Learning requires the thinking brain. During a meltdown, it's not available. Any lesson you try to teach will not be processed.

### 2. It Adds More Stress
Punishment increases fear and anxiety. Since meltdowns are often caused by stress, adding more stress makes future meltdowns *more* likely, not less.

### 3. It Damages Trust
When a child is at their most vulnerable and you respond with punishment, they learn: "When I struggle, I'm not safe with you." This erodes the relationship you need to help them.

### 4. It Doesn't Address the Cause
Meltdowns have triggers: sensory overload, unmet needs, transitions, communication frustration. Punishment ignores these causes. The behavior will keep happening because nothing has changed.

---

## What Works Instead

### During the Meltdown
- **Stay calm** — your regulation helps them regulate
- **Reduce demands** — stop talking, stop asking questions
- **Create safety** — move them somewhere quiet, dim the lights
- **Wait it out** — meltdowns run their course
- **Protect without restraining** — unless safety requires it

### After the Meltdown
- **Allow rest** — their nervous system is exhausted
- **Reconnect gently** — "I'm here. That was hard."
- **Don't lecture** — they already feel bad
- **Reflect together** (later, when calm): "What happened? What can we do next time?"

### Preventing Future Meltdowns
- **Learn the triggers** — sensory? transitions? hunger? fatigue?
- **Build regulation skills** — during calm times, not during crises
- **Create predictability** — routines reduce anxiety
- **Teach coping tools** — deep breathing, sensory breaks, safe words

---

## Real-Life Example

Hafiz, 7, had a meltdown after his tablet died unexpectedly. He threw it across the room. His father's instinct was to yell and take away screen time for a week.

But Hafiz's mother intervened. She dimmed the lights, sat quietly nearby, and waited. When Hafiz was calm, she said, "That was really hard. Your brain needed a break." Later, they practiced what to do when the tablet dies: take three breaths, ask for help, find something else to do.

The meltdowns around the tablet decreased — not because of punishment, but because Hafiz had a plan.

---

## But What About Consequences?

Consequences can work for *choices* — behavior a child can control. If your child deliberately breaks a rule while calm and regulated, natural consequences are appropriate.

But meltdowns are not choices. They're neurological events.

Ask yourself: **Was my child in control?**  
If the answer is no, punishment is the wrong tool.

---

## What NOT to Do

- Threaten punishment during a meltdown (they can't process it)
- Remove comfort items as punishment
- Isolate them in anger ("Go to your room until you calm down!")
- Shame them afterward ("Look what you did")

---

> *"Your child doesn't need consequences for their pain. They need support to get through it."*
`,
  },

  // ============================================================
  // ARTICLE 7: How to Prepare Before Leaving the House
  // ============================================================
  {
    id: 'prepare-before-leaving-house',
    title: 'How to Prepare Before Leaving the House',
    summary: 'Practical strategies to reduce anxiety and prevent meltdowns during outings.',
    level: 'beginner',
    educationLevel: 'daily-life',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## Why Preparation Matters

For autistic children, transitions are hard. Leaving the house means:
- Ending a current activity
- Facing an unpredictable environment
- Managing sensory input
- Following a new set of expectations

Without preparation, this can trigger anxiety, resistance, or meltdowns. But with the right approach, outings can become manageable — even enjoyable.

---

## The Night Before

### 1. Discuss What's Happening
Give your child information about tomorrow:
- Where you're going
- Why you're going
- How long it will take
- What will happen there

Use visuals if helpful — photos of the place, a simple schedule.

### 2. Prepare the Sensory Kit
Pack items that help your child regulate:
- Noise-canceling headphones
- Sunglasses (for bright lights)
- Fidget toys
- A comfort item
- Snacks (hunger makes everything worse)
- A water bottle

### 3. Choose Clothing
Select sensory-friendly clothes the night before:
- Remove tags
- Choose soft fabrics
- Avoid new or unfamiliar items
- Let your child have input

---

## The Morning Of

### 1. Keep the Routine
As much as possible, follow the normal morning routine. Disruptions add stress before you've even left.

### 2. Give Time Warnings
- "In 30 minutes, we're leaving for the doctor."
- "In 10 minutes, we need to put on shoes."
- "In 2 minutes, we're walking out the door."

Use visual timers if your child responds well to them.

### 3. Preview the Outing
Right before leaving, do a quick review:
- "First we'll drive. Then we'll go inside. We'll wait, then see the doctor, then go home."
- "If it gets too loud, you can tell me and we'll find a quiet spot."

### 4. Offer Control
Give choices where possible:
- "Do you want to bring Bear or Bunny?"
- "Should we listen to music in the car or have quiet time?"

Control reduces anxiety.

---

## During the Outing

### Stay Connected
- Check in: "How are you feeling?"
- Watch for early warning signs (stimming, covering ears, asking to leave)
- Have an exit plan if needed

### Validate
- "I know this is loud. You're doing great."
- "We'll be done soon. You're handling this so well."

### Take Breaks
If possible, build in breaks:
- Step outside for fresh air
- Find a quiet corner
- Sit in the car for a few minutes

---

## After the Outing

### Decompress
Your child's nervous system has been working hard. Allow time to:
- Rest in a quiet space
- Engage in a calming activity
- Avoid additional demands

### Celebrate
Acknowledge their effort:
- "You did it! That was hard and you managed."
- Focus on what went well, not what went wrong.

### Reflect
Later, when calm:
- "What was the hardest part?"
- "What helped?"
- "What should we do differently next time?"

This builds their self-awareness and your shared toolkit.

---

## Sample Preparation Checklist

☐ Explain where we're going and why  
☐ Show pictures or video of the location  
☐ Pack sensory kit (headphones, fidgets, snacks)  
☐ Choose comfortable clothing  
☐ Give time warnings before leaving  
☐ Review the schedule one more time  
☐ Offer choices for the journey  
☐ Plan an exit strategy if needed  

---

> *"Preparation isn't about controlling every moment. It's about giving your child the tools to feel safe."*
`,
  },

  // ============================================================
  // ARTICLE 8: Understanding Invisible Progress
  // ============================================================
  {
    id: 'understanding-invisible-progress',
    title: 'Understanding Invisible Progress',
    summary: 'Why your child is growing even when you can\'t see it — and how to recognize subtle wins.',
    level: 'intermediate',
    educationLevel: 'growth',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## When Progress Feels Invisible

You've been working on the same skills for months — maybe years. Other children seem to leap forward while yours takes tiny steps, or sometimes steps backward. It's exhausting. Disheartening. You wonder: "Is anything working?"

Here's what you need to hear: **Progress is happening. You just can't always see it.**

---

## Why Progress Is Hard to See

### 1. Development Isn't Linear
Growth happens in spirals, not straight lines. A child might regress before a leap forward. They might seem stuck for months, then suddenly demonstrate a skill you didn't know they had.

### 2. Internal Changes Come First
Before a child speaks a new word, they're processing language internally. Before they tolerate a new food, they're building tolerance through exposure. The visible change is the last step, not the first.

### 3. We Adjust Our Baseline
When improvement happens gradually, we forget where we started. The child who now tolerates haircuts once screamed through them. The child who greets visitors once hid. We normalize the progress and forget to celebrate it.

---

## Types of Invisible Progress

### Regulation
- Fewer meltdowns (not zero — fewer)
- Shorter recovery time after dysregulation
- Accepting comfort more readily
- Recognizing their own warning signs

### Communication
- Pointing or gesturing instead of crying
- Following more complex instructions
- Initiating interaction, even briefly
- Using learned phrases in new contexts

### Sensory Tolerance
- Tolerating an environment for 5 minutes longer
- Trying a new food, even just touching it
- Accepting transitions with less distress
- Using coping tools independently

### Social Awareness
- Noticing other children
- Responding to their name more often
- Sharing interests, even one-sided
- Showing empathy in small ways

---

## How to Recognize Invisible Progress

### Keep a Journal
Write down small moments weekly:
- "Tolerated the grocery store without headphones for 10 minutes"
- "Asked for help instead of throwing"
- "Tried a lick of new food"

Over time, patterns emerge.

### Compare to a Year Ago
Not to other children — to your child a year ago. List three things they can do now that they couldn't then.

### Ask Therapists and Teachers
They see your child with fresh eyes and may notice progress you've become blind to.

### Video Documentation
Review old videos. You'll be shocked at how far you've come.

---

## Real-Life Example

Sarah's son, Adam, 6, still wasn't speaking in sentences. She felt like a failure. But when she looked at her journal, she realized:

- A year ago, Adam had no words. Now he has 50.
- A year ago, he screamed during haircuts. Now he tolerates them with headphones.
- A year ago, he never looked at her during play. Now he glances up and smiles.

None of these felt like "progress" in the moment. But together, they told a story of enormous growth.

---

## Why This Matters for You

When you only see what's missing, you lose energy. When you see what's growing — even slowly — you find fuel to keep going.

You are not failing.  
Your child is not stuck.  
The seeds you're planting are taking root, even when you can't see them yet.

---

## What You Can Do

1. **Celebrate micro-wins** — out loud, to your child and yourself
2. **Keep records** — so you can look back and see the journey
3. **Adjust expectations** — progress isn't about speed, it's about direction
4. **Trust the process** — even when it feels unbearably slow
5. **Take care of yourself** — you can't pour from an empty cup

---

> *"You may not see the growth today. But one day, you'll look back and realize how far you've both come."*
`,
  },

  // ============================================================
  // ARTICLE 9: Why Comparing Children Hurts Everyone
  // ============================================================
  {
    id: 'comparing-children-hurts-everyone',
    title: 'Why Comparing Children Hurts Everyone',
    summary: 'How comparison creates pain — and how to break free from it.',
    level: 'intermediate',
    educationLevel: 'growth',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## The Comparison Trap

It starts innocently. A cousin says their child is reading. A neighbor mentions their 2-year-old speaks in sentences. A Facebook post shows a birthday party your child could never handle.

And suddenly, you're spiraling.

"Why can't my child do that?"  
"What am I doing wrong?"  
"Will they ever catch up?"

This is the comparison trap — and it hurts everyone involved.

---

## Why We Compare

Comparison is natural. Our brains look for patterns, benchmarks, and reassurance. We compare to:
- Understand where our child stands
- Find motivation
- Seek validation that we're doing okay

But when the comparison is between a neurotypical child and an autistic one, the benchmarks don't apply.

---

## How Comparison Hurts

### It Hurts You
Comparison creates:
- Shame ("I'm not doing enough")
- Grief ("This isn't what I expected")
- Exhaustion (chasing impossible standards)

You end up parenting from a place of fear instead of connection.

### It Hurts Your Child
Children feel the weight of unspoken disappointment. When we focus on what they *can't* do, we miss what they *can* do. They sense when they're being measured against a standard they'll never meet.

### It Hurts Your Relationships
When you compare your child to their siblings or cousins, it creates tension. Siblings may feel guilty for their abilities. The compared child feels like a burden.

---

## The Flawed Logic of Comparison

When we compare, we assume:
- Development is a race (it's not)
- All children follow the same path (they don't)
- Earlier is better (not for everything)
- Milestones = worth (they absolutely don't)

An autistic child's development is different, not deficient. They are on their own timeline, learning in their own way.

---

## Real-Life Example

Mei's daughter, Lin, is 4 and nonverbal. At a family dinner, her sister-in-law mentioned that her 2-year-old was already counting to 20. Mei felt her chest tighten.

Later, she sat with Lin, who was arranging blocks in a perfect pattern she'd never been taught. Lin looked up and smiled — a connection they'd been working on for a year.

Mei realized: her sister-in-law's child was hitting milestones. But so was Lin — just different ones.

---

## How to Break the Cycle

### 1. Notice the Trigger
When you feel the spiral starting, pause. Ask: "Am I comparing right now? Is it helpful?"

### 2. Reframe
Instead of "Why can't my child do that?", ask:
- "What *can* my child do?"
- "What progress have *we* made?"
- "What does my child need from me right now?"

### 3. Curate Your Environment
Unfollow accounts that trigger comparison. Seek out neurodiversity-affirming communities where progress looks different — and that's celebrated.

### 4. Compare to the Past, Not to Others
The only fair comparison is your child to their previous self. Last year. Last month. Even yesterday.

### 5. Celebrate Different
Your child may not speak, but they communicate. They may not play "normally," but they explore deeply. They may not hit milestones "on time," but they hit *their* milestones.

---

## What to Say to Yourself

- "My child is on their own path, and that's okay."
- "I am not a failure because my child is different."
- "Progress looks different for us, and that's still progress."
- "I choose connection over comparison."

---

## What to Say to Others

When someone compares:
- "Every child develops differently. We're proud of [child's name]'s progress."
- "We focus on their journey, not on milestones."
- "They're doing great in their own way."

You don't owe anyone an explanation. And you don't have to defend your child.

---

> *"Comparison steals your joy and your child's dignity. Choose presence instead."*
`,
  },

  // ============================================================
  // ARTICLE 10: When Parents Feel Burnt Out — And Why It's Okay
  // ============================================================
  {
    id: 'parent-burnout-its-okay',
    title: 'When Parents Feel Burnt Out — And Why It\'s Okay',
    summary: 'Acknowledging the exhaustion of caregiving, and why self-compassion is essential.',
    level: 'intermediate',
    educationLevel: 'community',
    moduleId: 'general',
    language: 'en',
    disclaimer: DEFAULT_DISCLAIMER,
    content: `## The Weight No One Talks About

You love your child fiercely. You would do anything for them. And yet — you're exhausted. Deeply, bone-weary exhausted.

You've thought things you feel guilty for:
- "I can't do this anymore"
- "I wish I could just have a break"
- "Sometimes I resent my own child"

These thoughts don't make you a bad parent. They make you a human being under extraordinary pressure.

---

## What Is Caregiver Burnout?

Burnout is not about laziness or lack of love. It's a state of chronic stress that leads to:
- **Physical exhaustion** — fatigue that sleep doesn't fix
- **Emotional exhaustion** — feeling numb, irritable, or hopeless
- **Reduced effectiveness** — struggling to cope with things you used to handle
- **Detachment** — going through the motions without connection

Burnout is what happens when you give more than you have, for too long, without refilling.

---

## Why Autism Parents Are at Higher Risk

Parenting any child is demanding. Parenting an autistic child adds layers:

- **Constant vigilance** — sensory needs, safety concerns, meltdown prevention
- **Emotional labor** — managing your child's regulation and your own
- **Advocacy burden** — fighting for services, education, and understanding
- **Social isolation** — fewer playdates, canceled plans, judgment from others
- **Lack of respite** — caregivers for autistic children are hard to find and expensive
- **Grief cycles** — mourning the life you imagined while loving the life you have

This isn't weakness. This is reality.

---

## Signs You're Burning Out

- Feeling dread about the day ahead
- Snapping at your child (and then feeling guilty)
- Losing interest in things you used to enjoy
- Crying without warning
- Physical symptoms: headaches, stomach issues, back pain
- Thinking "I just want to run away"
- Numbness where there used to be joy

If you recognize yourself here, you're not alone — and you're not failing.

---

## Why It's Okay to Feel This Way

### Your Feelings Are Valid
You can love your child completely and still feel overwhelmed. These are not contradictions.

### Burnout Is Not a Character Flaw
You're not burnt out because you're weak. You're burnt out because the demands are extraordinary and the support is often inadequate.

### Acknowledging Exhaustion Is the First Step
Pretending you're fine doesn't help anyone. Admitting you're struggling is the beginning of getting help.

---

## What You Can Do

### 1. Accept That You Need Support
You cannot pour from an empty cup. Asking for help is not failure — it's wisdom.

### 2. Find Your People
Seek out other autism parents — online or in person. No one understands like someone living it. They won't judge you for the thoughts you're afraid to say out loud.

### 3. Take Micro-Breaks
You may not be able to take a vacation. But can you:
- Sit in the car alone for 10 minutes?
- Take a shower without rushing?
- Watch one episode of something mindless?

Small moments of rest add up.

### 4. Lower the Bar
Not every day has to be therapeutic. Sometimes survival is enough. Frozen dinners, extra screen time, skipping the activity — these are not failures.

### 5. Seek Professional Support
A therapist who understands caregiver burnout can help. You are not being selfish by prioritizing your mental health.

### 6. Let Go of Guilt
Guilt is a constant companion for autism parents. But guilt doesn't help your child — it just drains you. Forgive yourself, daily if necessary.

---

## A Message to You

You are not a bad parent.  
You are a tired parent, carrying a heavy load, often alone.

Your child needs you — but they need you whole. Taking care of yourself is not selfish. It's necessary.

---

## What NOT to Do

- Ignore the signs until you crash
- Compare yourself to parents with more resources
- Believe you should be able to "handle it all"
- Feel guilty for being human

---

> *"You are doing something incredibly hard, every single day. You deserve rest, grace, and support. You are enough — even when you feel empty."*
`,
  },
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

export const searchArticles = (query: string): EducationalArticle[] => {
  const q = query.toLowerCase();
  return educationalModules.filter(m => 
    m.title.toLowerCase().includes(q) || 
    m.summary.toLowerCase().includes(q)
  );
};
