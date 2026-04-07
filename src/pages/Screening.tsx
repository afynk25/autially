import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Download,
  MessageCircle,
  Heart,
  ShieldCheck,
  Sparkles,
  Baby,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import jsPDF from 'jspdf';

// ─── M-CHAT-R/F 20 questions (official) ────────────────────────
const QUESTIONS: { en: string; bm: string; critical: boolean }[] = [
  { en: 'If you point at something across the room, does your child look at it?', bm: 'Jika anda menunjuk sesuatu di seberang bilik, adakah anak anda melihatnya?', critical: true },
  { en: 'Have you ever wondered if your child might be deaf?', bm: 'Pernahkah anda terfikir sama ada anak anda mungkin pekak?', critical: false },
  { en: 'Does your child play pretend or make-believe?', bm: 'Adakah anak anda bermain berpura-pura atau olok-olok?', critical: false },
  { en: 'Does your child like climbing on things?', bm: 'Adakah anak anda suka memanjat benda?', critical: false },
  { en: 'Does your child make unusual finger movements near their eyes?', bm: 'Adakah anak anda membuat pergerakan jari yang luar biasa berhampiran matanya?', critical: false },
  { en: 'Does your child point with one finger to ask for something or to get help?', bm: 'Adakah anak anda menunjuk dengan satu jari untuk meminta sesuatu atau mendapatkan bantuan?', critical: true },
  { en: 'Does your child point with one finger to show you something interesting?', bm: 'Adakah anak anda menunjuk dengan satu jari untuk menunjukkan sesuatu yang menarik kepada anda?', critical: true },
  { en: 'Is your child interested in other children?', bm: 'Adakah anak anda berminat dengan kanak-kanak lain?', critical: true },
  { en: 'Does your child show you things by bringing them to you or holding them up for you to see?', bm: 'Adakah anak anda menunjukkan benda kepada anda dengan membawanya atau mengangkatnya untuk anda lihat?', critical: true },
  { en: 'Does your child respond when you call their name?', bm: 'Adakah anak anda bertindak balas apabila anda memanggil namanya?', critical: true },
  { en: 'When you smile at your child, does your child smile back at you?', bm: 'Apabila anda tersenyum kepada anak anda, adakah anak anda membalas senyuman?', critical: false },
  { en: 'Does your child get upset by everyday sounds?', bm: 'Adakah anak anda terganggu oleh bunyi harian?', critical: false },
  { en: 'Does your child walk?', bm: 'Adakah anak anda berjalan?', critical: false },
  { en: 'Does your child look you in the eye when you are talking to them, playing with them, or dressing them?', bm: 'Adakah anak anda melihat mata anda semasa anda bercakap, bermain, atau memakaikan pakaiannya?', critical: true },
  { en: 'Does your child try to copy what you do?', bm: 'Adakah anak anda cuba meniru apa yang anda lakukan?', critical: false },
  { en: 'If you turn your head to look at something, does your child look around to see what you are looking at?', bm: 'Jika anda menoleh untuk melihat sesuatu, adakah anak anda turut melihat apa yang anda lihat?', critical: true },
  { en: 'Does your child try to get you to watch them?', bm: 'Adakah anak anda cuba mendapatkan perhatian anda supaya anda melihatnya?', critical: false },
  { en: 'Does your child understand when you tell them to do something?', bm: 'Adakah anak anda faham apabila anda menyuruhnya melakukan sesuatu?', critical: false },
  { en: "If something new happens, does your child look at your face to see how you feel about it?", bm: 'Jika sesuatu yang baru berlaku, adakah anak anda melihat wajah anda untuk mengetahui perasaan anda?', critical: true },
  { en: 'Does your child like movement activities?', bm: 'Adakah anak anda suka aktiviti pergerakan?', critical: false },
];

// Reverse-scored items (where "Yes" = pass, except these where "Yes" = fail)
const REVERSE_SCORED = [1, 4, 11]; // 0-indexed: Q2, Q5, Q12

type RiskLevel = 'low' | 'medium' | 'high';

function calculateRisk(answers: (boolean | null)[]): { score: number; risk: RiskLevel; criticalFails: number } {
  let score = 0;
  let criticalFails = 0;
  answers.forEach((ans, i) => {
    if (ans === null) return;
    const isReverse = REVERSE_SCORED.includes(i);
    // For most questions: "No" = fail. For reverse: "Yes" = fail.
    const isFail = isReverse ? ans === true : ans === false;
    if (isFail) {
      score++;
      if (QUESTIONS[i].critical) criticalFails++;
    }
  });
  let risk: RiskLevel = 'low';
  if (score >= 8) risk = 'high';
  else if (score >= 3) risk = 'medium';
  return { score, risk, criticalFails };
}

type Lang = 'en' | 'bm';

const t = (lang: Lang, en: string, bm: string) => (lang === 'bm' ? bm : en);

// ─── Main component ────────────────────────────────────────────
const Screening: React.FC = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState<Lang>('bm');
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(boolean | null)[]>(Array(20).fill(null));
  const [showResult, setShowResult] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const progress = ((currentQ + 1) / QUESTIONS.length) * 100;

  const answer = (val: boolean) => {
    const updated = [...answers];
    updated[currentQ] = val;
    setAnswers(updated);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setShowResult(true);
    }
  };

  const goBack = () => {
    if (currentQ > 0) setCurrentQ(currentQ - 1);
  };

  const restart = () => {
    setAnswers(Array(20).fill(null));
    setCurrentQ(0);
    setShowResult(false);
    setStarted(false);
  };

  const { score, risk, criticalFails } = calculateRisk(answers);

  // ─── PDF generation ──────────────────────
  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFontSize(18);
    doc.setTextColor(40, 120, 100);
    doc.text('Autially.world', pageW / 2, y, { align: 'center' });
    y += 10;
    doc.setFontSize(14);
    doc.setTextColor(50, 50, 50);
    doc.text('M-CHAT-R/F Screening Report', pageW / 2, y, { align: 'center' });
    y += 8;
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageW / 2, y, { align: 'center' });
    y += 12;

    // Summary box
    doc.setDrawColor(200);
    doc.setFillColor(245, 250, 248);
    doc.roundedRect(14, y, pageW - 28, 28, 3, 3, 'FD');
    y += 8;
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text(`Total Score: ${score} / 20`, 20, y);
    y += 7;
    const riskLabel = risk === 'high' ? 'HIGH RISK' : risk === 'medium' ? 'MEDIUM RISK' : 'LOW RISK';
    doc.text(`Risk Level: ${riskLabel}`, 20, y);
    y += 7;
    doc.text(`Critical Item Fails: ${criticalFails}`, 20, y);
    y += 14;

    // Questions & answers
    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    QUESTIONS.forEach((q, i) => {
      if (y > 270) { doc.addPage(); y = 20; }
      const ans = answers[i];
      const isReverse = REVERSE_SCORED.includes(i);
      const isFail = ans !== null && (isReverse ? ans === true : ans === false);
      const ansText = ans === null ? '—' : ans ? 'Yes' : 'No';
      const line = `Q${i + 1}. ${q.en}`;
      const wrapped = doc.splitTextToSize(line, pageW - 50);
      doc.text(wrapped, 20, y);
      const statusText = `${ansText}${isFail ? ' ⚠' : ''}`;
      doc.text(statusText, pageW - 25, y, { align: 'right' });
      y += wrapped.length * 6 + 3;
    });

    // Disclaimer
    if (y > 250) { doc.addPage(); y = 20; }
    y += 6;
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    const disclaimer = 'This report is generated for informational purposes only and is NOT a medical diagnosis. Please consult a qualified healthcare professional for a comprehensive evaluation.';
    const dLines = doc.splitTextToSize(disclaimer, pageW - 40);
    doc.text(dLines, 20, y);

    doc.save('MCHAT-R_Screening_Report.pdf');
  };

  // ─── Intro screen ────────────────────────
  if (!started) {
    return (
      <div className="min-h-screen bg-background px-5 py-8 max-w-lg mx-auto" style={{ fontFamily: 'Lexend, sans-serif' }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-muted-foreground mb-6 hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t(lang, 'Back', 'Kembali')}
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-pastel-mint flex items-center justify-center mx-auto mb-4">
            <Baby className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {t(lang, 'Digital Screening', 'Saringan Digital')}
          </h1>
          <p className="text-muted-foreground">
            {t(lang, 'M-CHAT-R/F — Modified Checklist for Autism in Toddlers', 'M-CHAT-R/F — Senarai Semak Autisme untuk Kanak-Kanak')}
          </p>
        </div>

        {/* Language toggle */}
        <div className="flex justify-center gap-2 mb-8">
          <Button variant={lang === 'bm' ? 'default' : 'outline'} size="sm" onClick={() => setLang('bm')}>BM</Button>
          <Button variant={lang === 'en' ? 'default' : 'outline'} size="sm" onClick={() => setLang('en')}>EN</Button>
        </div>

        <Card className="p-6 mb-6 border-border/50">
          <div className="flex items-start gap-3 mb-4">
            <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              {t(lang,
                'This screening is for children aged 16-30 months. It is NOT a diagnosis — only a professional can diagnose autism.',
                'Saringan ini untuk kanak-kanak berusia 16-30 bulan. Ini BUKAN diagnosis — hanya pakar boleh mendiagnosis autisme.'
              )}
            </p>
          </div>
          <div className="flex items-start gap-3 mb-4">
            <Heart className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              {t(lang,
                "Take your time. There are no wrong answers. You know your child best.",
                'Ambil masa anda. Tiada jawapan yang salah. Anda paling mengenali anak anda.'
              )}
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              {t(lang,
                'Your answers will be scored and you can download a PDF report to share with your doctor.',
                'Jawapan anda akan dinilai dan anda boleh memuat turun laporan PDF untuk dikongsi dengan doktor anda.'
              )}
            </p>
          </div>
        </Card>

        <Button className="w-full gap-2 py-6 text-lg shadow-elevated" onClick={() => setStarted(true)}>
          {t(lang, 'Start Screening', 'Mula Saringan')}
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  // ─── Results screen ──────────────────────
  if (showResult) {
    const riskColors = {
      low: 'bg-pastel-mint text-foreground',
      medium: 'bg-pastel-yellow text-foreground',
      high: 'bg-accent text-accent-foreground',
    };
    const riskLabels = {
      low: { en: 'Low Risk', bm: 'Risiko Rendah' },
      medium: { en: 'Medium Risk', bm: 'Risiko Sederhana' },
      high: { en: 'High Risk', bm: 'Risiko Tinggi' },
    };
    const riskMessages = {
      low: {
        en: "Your child's score suggests low risk. Continue monitoring their development and consult your pediatrician at regular check-ups.",
        bm: 'Skor anak anda menunjukkan risiko rendah. Teruskan memantau perkembangan mereka dan berjumpa doktor pada pemeriksaan berkala.',
      },
      medium: {
        en: 'Your child scored in the medium risk range. We recommend follow-up with a developmental specialist for a more detailed evaluation.',
        bm: 'Anak anda mendapat skor dalam julat risiko sederhana. Kami mengesyorkan susulan dengan pakar perkembangan untuk penilaian lebih terperinci.',
      },
      high: {
        en: 'Your child scored in the high risk range. Please schedule an appointment with a developmental specialist as soon as possible for a comprehensive evaluation.',
        bm: 'Anak anda mendapat skor dalam julat risiko tinggi. Sila buat temujanji dengan pakar perkembangan secepat mungkin untuk penilaian menyeluruh.',
      },
    };

    return (
      <div className="min-h-screen bg-background px-5 py-8 max-w-lg mx-auto" style={{ fontFamily: 'Lexend, sans-serif' }}>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {t(lang, 'Screening Results', 'Keputusan Saringan')}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t(lang, 'M-CHAT-R/F Assessment', 'Penilaian M-CHAT-R/F')}
          </p>
        </div>

        {/* Score card */}
        <Card className="p-6 mb-6 text-center border-border/50">
          <div className={cn('inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold mb-4', riskColors[risk])}>
            {risk === 'low' ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            {t(lang, riskLabels[risk].en, riskLabels[risk].bm)}
          </div>
          <p className="text-4xl font-bold text-foreground mb-1">{score} / 20</p>
          <p className="text-sm text-muted-foreground mb-4">
            {t(lang, `Critical item fails: ${criticalFails}`, `Kegagalan item kritikal: ${criticalFails}`)}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t(lang, riskMessages[risk].en, riskMessages[risk].bm)}
          </p>
        </Card>

        {/* Encouragement */}
        <Card className="p-5 mb-6 bg-pastel-mint/30 border-border/50">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-foreground">
              {t(lang,
                "Remember: You are doing a wonderful job by caring enough to screen. Early awareness leads to early support.",
                'Ingat: Anda melakukan kerja yang hebat dengan mengambil berat untuk melakukan saringan. Kesedaran awal membawa kepada sokongan awal.'
              )}
            </p>
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-3 mb-6">
          <Button className="w-full gap-2 py-6 text-base shadow-elevated" onClick={downloadPDF}>
            <Download className="w-5 h-5" />
            {t(lang, 'Download PDF Report for Doctor', 'Muat Turun Laporan PDF untuk Doktor')}
          </Button>
          <Button
            variant="outline"
            className="w-full gap-2 py-6 text-base"
            onClick={() => navigate('/mimi')}
          >
            <MessageCircle className="w-5 h-5" />
            {t(lang, 'Chat with AI Therapist for Next Steps', 'Berbual dengan AI Terapis untuk Langkah Seterusnya')}
          </Button>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center mb-6">
          {t(lang,
            'This tool is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.',
            'Alat ini hanya untuk tujuan maklumat. Ia bukan pengganti nasihat perubatan, diagnosis, atau rawatan profesional.'
          )}
        </p>

        <Button variant="ghost" className="w-full" onClick={restart}>
          {t(lang, 'Start Over', 'Mula Semula')}
        </Button>
      </div>
    );
  }

  // ─── Question screen ─────────────────────
  const q = QUESTIONS[currentQ];

  return (
    <div ref={topRef} className="min-h-screen bg-background px-5 py-6 max-w-lg mx-auto flex flex-col" style={{ fontFamily: 'Lexend, sans-serif' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={goBack} disabled={currentQ === 0} className={cn('p-2 rounded-lg transition-colors', currentQ === 0 ? 'text-muted-foreground/30' : 'text-muted-foreground hover:bg-muted')}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm text-muted-foreground font-medium">
          {currentQ + 1} / {QUESTIONS.length}
        </span>
        <div className="flex gap-1">
          <Button variant={lang === 'bm' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setLang('bm')}>BM</Button>
          <Button variant={lang === 'en' ? 'default' : 'ghost'} size="sm" className="h-7 px-2 text-xs" onClick={() => setLang('en')}>EN</Button>
        </div>
      </div>

      {/* Progress */}
      <Progress value={progress} className="h-2 mb-8" />

      {/* Question */}
      <div className="flex-1 flex flex-col justify-center">
        <Card className="p-6 mb-8 border-border/50">
          <p className="text-sm text-primary font-medium mb-2">
            {t(lang, `Question ${currentQ + 1}`, `Soalan ${currentQ + 1}`)}
            {q.critical && <span className="ml-2 text-xs text-muted-foreground">★</span>}
          </p>
          <p className="text-lg font-semibold text-foreground leading-relaxed">
            {lang === 'bm' ? q.bm : q.en}
          </p>
        </Card>

        {/* Yes / No buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => answer(true)}
            className={cn(
              'flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-200',
              'hover:shadow-card hover:-translate-y-0.5',
              answers[currentQ] === true
                ? 'border-primary bg-primary/5'
                : 'border-border/50 bg-card'
            )}
          >
            <div className="w-14 h-14 rounded-full bg-pastel-mint flex items-center justify-center">
              <Check className="w-7 h-7 text-primary" />
            </div>
            <span className="text-base font-semibold text-foreground">
              {t(lang, 'Yes', 'Ya')}
            </span>
          </button>

          <button
            onClick={() => answer(false)}
            className={cn(
              'flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all duration-200',
              'hover:shadow-card hover:-translate-y-0.5',
              answers[currentQ] === false
                ? 'border-destructive bg-destructive/5'
                : 'border-border/50 bg-card'
            )}
          >
            <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
              <X className="w-7 h-7 text-destructive" />
            </div>
            <span className="text-base font-semibold text-foreground">
              {t(lang, 'No', 'Tidak')}
            </span>
          </button>
        </div>
      </div>

      {/* Encouragement */}
      <p className="text-center text-xs text-muted-foreground mt-8">
        {t(lang,
          "Take your time. There's no rush. 💚",
          'Ambil masa anda. Tiada ketergesaan. 💚'
        )}
      </p>
    </div>
  );
};

export default Screening;
