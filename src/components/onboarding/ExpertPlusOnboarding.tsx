import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Image, 
  Video, 
  MessageSquare, 
  Heart, 
  Shield,
  ChevronRight,
  Camera,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { cn } from '@/lib/utils';

interface ExpertPlusOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6;

const ExpertPlusOnboarding: React.FC<ExpertPlusOnboardingProps> = ({ onComplete, onSkip }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile, updateChildProfile } = useFirestoreProfile();
  
  const [step, setStep] = useState<OnboardingStep>(1);
  const [childAge, setChildAge] = useState(profile.child.age?.toString() || '');
  const [challenges, setChallenges] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const challengeOptions = [
    { id: 'focus', label: { bm: 'Fokus', en: 'Focus' } },
    { id: 'emotion', label: { bm: 'Emosi', en: 'Emotions' } },
    { id: 'speech', label: { bm: 'Pertuturan', en: 'Speech' } },
    { id: 'sensory', label: { bm: 'Sensori', en: 'Sensory' } },
    { id: 'social', label: { bm: 'Sosial', en: 'Social' } },
    { id: 'routine', label: { bm: 'Rutin', en: 'Routine' } },
  ];

  const toggleChallenge = (id: string) => {
    setChallenges(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSaveChildInfo = async () => {
    setSaving(true);
    try {
      // Save age and store challenges in notes field as context for Mimi
      const challengeNotes = challenges.length > 0 
        ? `[Challenges: ${challenges.join(', ')}]` 
        : '';
      const existingNotes = profile.child.notes || '';
      const updatedNotes = challengeNotes 
        ? (existingNotes ? `${existingNotes}\n${challengeNotes}` : challengeNotes)
        : existingNotes;
      
      await updateChildProfile({
        age: childAge ? parseInt(childAge) : undefined,
        notes: updatedNotes || undefined,
      });
      setStep(4);
    } catch (error) {
      console.error('Failed to save child info:', error);
      setStep(4); // Continue anyway
    } finally {
      setSaving(false);
    }
  };

  const handleStartWithMimi = (mode: 'image' | 'text') => {
    onComplete();
    if (mode === 'image') {
      navigate('/mimi', { state: { uploadMode: true } });
    } else {
      navigate('/mimi');
    }
  };

  const nextStep = () => {
    if (step < 6) {
      setStep((step + 1) as OnboardingStep);
    }
  };

  // Step 1: Success Confirmation
  if (step === 1) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-8 text-center">
          {/* Celebration */}
          <div className="relative">
            <MimiAvatar size="xl" mood="happy" animated />
            <div className="absolute -top-2 -right-2 text-3xl animate-bounce">🎉</div>
          </div>

          {/* Title */}
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'bm' ? 'Langganan Berjaya' : 'Subscription Successful'} 🎉
            </h1>
            <p className="text-lg font-medium text-primary">
              {language === 'bm' ? 'Selamat datang ke Mimi Expert Plus' : 'Welcome to Mimi Expert Plus'}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {language === 'bm' 
                ? 'Anda kini mendapat sokongan lebih mendalam untuk memahami dan membantu anak anda, satu langkah demi satu langkah.'
                : 'You now have deeper support to understand and help your child, one step at a time.'}
            </p>
          </div>

          {/* CTA */}
          <div className="space-y-3 pt-4">
            <Button onClick={nextStep} className="w-full gap-2" size="lg">
              {language === 'bm' ? 'Teruskan Setup' : 'Continue Setup'}
              <ChevronRight className="w-4 h-4" />
            </Button>
            <button 
              onClick={onSkip}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {language === 'bm' ? 'Terokai kemudian' : 'Explore later'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: What You Unlocked
  if (step === 2) {
    const features = [
      {
        icon: Image,
        text: { bm: 'Analisis situasi berdasarkan gambar & video', en: 'Situation analysis based on images & videos' }
      },
      {
        icon: MessageSquare,
        text: { bm: 'Respons lebih panjang, terstruktur & empatik', en: 'Longer, structured & empathetic responses' }
      },
      {
        icon: Heart,
        text: { bm: 'Sokongan lebih mendalam untuk situasi mencabar', en: 'Deeper support for challenging situations' }
      },
      {
        icon: Shield,
        text: { bm: 'Panduan praktikal untuk ibu bapa, bukan diagnosis', en: 'Practical guidance for parents, not diagnosis' }
      },
    ];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <Badge variant="secondary" className="mb-2">Expert Plus</Badge>
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Apa yang anda dapat dengan Expert Plus' : 'What you get with Expert Plus'}
            </h1>
          </div>

          {/* Features Checklist */}
          <div className="space-y-3">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-sm text-foreground leading-relaxed pt-1">
                    {feature.text[language]}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Safety Note */}
          <Card className="bg-muted/50 border-0">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground leading-relaxed text-center">
                {language === 'bm' 
                  ? 'Mimi membantu memberi panduan awal dan sokongan emosi. Untuk kecemasan atau keadaan serius, sila dapatkan bantuan profesional.'
                  : 'Mimi helps provide early guidance and emotional support. For emergencies or serious situations, please seek professional help.'}
              </p>
            </CardContent>
          </Card>

          {/* CTA */}
          <Button onClick={nextStep} className="w-full gap-2">
            {language === 'bm' ? 'Seterusnya' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  // Step 3: Child Context Setup (Optional)
  if (step === 3) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Kenali anak anda' : 'Know your child'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? '(opsyenal)' : '(optional)'}
            </p>
          </div>

          {/* Age Input */}
          <div className="space-y-2">
            <Label htmlFor="childAge" className="text-sm font-medium">
              {language === 'bm' ? 'Umur anak' : 'Child\'s age'}
            </Label>
            <Input
              id="childAge"
              type="number"
              min="0"
              max="18"
              placeholder={language === 'bm' ? 'Contoh: 5' : 'Example: 5'}
              value={childAge}
              onChange={(e) => setChildAge(e.target.value)}
              className="h-12"
            />
          </div>

          {/* Challenges Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              {language === 'bm' ? 'Cabaran utama' : 'Main challenges'}
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {challengeOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => toggleChallenge(option.id)}
                  className={cn(
                    "px-4 py-3 rounded-lg border text-sm font-medium transition-all",
                    challenges.includes(option.id)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:border-primary/50"
                  )}
                >
                  {option.label[language]}
                </button>
              ))}
            </div>
          </div>

          {/* Helper Text */}
          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            {language === 'bm' 
              ? 'Maklumat ini membantu Mimi beri respons yang lebih relevan. Anda boleh ubah bila-bila masa.'
              : 'This information helps Mimi give more relevant responses. You can change this anytime.'}
          </p>

          {/* CTAs */}
          <div className="space-y-3">
            <Button 
              onClick={handleSaveChildInfo} 
              className="w-full gap-2"
              disabled={saving}
            >
              {saving 
                ? (language === 'bm' ? 'Menyimpan...' : 'Saving...')
                : (language === 'bm' ? 'Simpan & Teruskan' : 'Save & Continue')}
              <ChevronRight className="w-4 h-4" />
            </Button>
            <button 
              onClick={() => setStep(4)}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              {language === 'bm' ? 'Langkau' : 'Skip'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 4: How to Use Image & Video Safely
  if (step === 4) {
    const safetyTips = [
      { bm: 'Muat naik gambar/video ringkas situasi anak', en: 'Upload brief images/videos of child\'s situation' },
      { bm: 'Fokus pada konteks, bukan identiti', en: 'Focus on context, not identity' },
      { bm: 'Elakkan wajah jelas jika tidak perlu', en: 'Avoid clear faces if not necessary' },
      { bm: 'Video disyorkan < 30 saat', en: 'Videos recommended < 30 seconds' },
    ];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Camera className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Cara guna gambar & video dengan selamat' : 'How to use images & videos safely'}
            </h1>
          </div>

          {/* Safety Tips */}
          <div className="space-y-3">
            {safetyTips.map((tip, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 animate-slide-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                </div>
                <p className="text-sm text-foreground">{tip[language]}</p>
              </div>
            ))}
          </div>

          {/* Reassurance */}
          <Card className="bg-muted/50 border-0">
            <CardContent className="p-4 flex items-center gap-3">
              <Shield className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === 'bm' 
                  ? 'Data anda dihormati dan digunakan hanya untuk memberi sokongan.'
                  : 'Your data is respected and used only to provide support.'}
              </p>
            </CardContent>
          </Card>

          {/* CTA */}
          <Button onClick={nextStep} className="w-full gap-2">
            {language === 'bm' ? 'Saya Faham' : 'I Understand'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  // Step 5: First Action (Activation Moment)
  if (step === 5) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <Sparkles className="w-8 h-8 text-primary mx-auto mb-2" />
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Apa yang anda boleh buat sekarang' : 'What you can do now'}
            </h1>
          </div>

          {/* Action Cards */}
          <div className="space-y-3">
            {/* Primary: Image/Video */}
            <Card 
              className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-soft animate-slide-up"
              onClick={() => handleStartWithMimi('image')}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Camera className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">
                      📸 {language === 'bm' ? 'Tanya Mimi guna gambar atau video' : 'Ask Mimi using image or video'}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {language === 'bm' 
                        ? 'Sesuai untuk situasi sebenar yang anda hadapi hari ini.'
                        : 'Perfect for real situations you face today.'}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </CardContent>
            </Card>

            {/* Secondary: Text */}
            <Card 
              className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-soft animate-slide-up"
              style={{ animationDelay: '100ms' }}
              onClick={() => handleStartWithMimi('text')}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">
                      💬 {language === 'bm' ? 'Tanya tanpa gambar' : 'Ask without image'}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {language === 'bm' 
                        ? 'Terangkan situasi dengan teks sahaja.'
                        : 'Describe the situation with text only.'}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Primary CTA */}
          <Button onClick={nextStep} variant="outline" className="w-full">
            {language === 'bm' ? 'Seterusnya' : 'Continue'}
          </Button>
        </div>
      </div>
    );
  }

  // Step 6: Soft Emotional Close
  if (step === 6) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
        <div className="max-w-sm w-full space-y-8 text-center">
          {/* Mimi */}
          <div className="relative">
            <MimiAvatar size="xl" mood="calm" animated />
          </div>

          {/* Emotional Message */}
          <div className="space-y-4">
            <p className="text-lg text-foreground leading-relaxed">
              {language === 'bm' 
                ? 'Anda tidak keseorangan. Mimi ada untuk menyokong anda, tanpa menghakimi.'
                : 'You are not alone. Mimi is here to support you, without judgment.'}
            </p>
            
            {/* Badge */}
            <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-2">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              {language === 'bm' ? 'Mimi Expert Plus aktif' : 'Mimi Expert Plus active'}
            </Badge>
          </div>

          {/* Final CTA */}
          <Button 
            onClick={() => handleStartWithMimi('text')} 
            className="w-full gap-2" 
            size="lg"
          >
            {language === 'bm' ? 'Mulakan dengan Mimi' : 'Start with Mimi'}
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default ExpertPlusOnboarding;
