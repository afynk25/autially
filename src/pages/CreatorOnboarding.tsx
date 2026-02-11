import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, BookOpen, Shield, Users, GraduationCap, Heart, Music, MessageCircle, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCreatorStatus } from '@/hooks/useCreatorStatus';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const CATEGORY_CONFIG = {
  speech: { 
    icon: MessageCircle, 
    en: 'Speech & Language', 
    bm: 'Pertuturan & Bahasa',
    color: 'bg-pastel-mint'
  },
  sensory: { 
    icon: Sparkles, 
    en: 'Sensory & Calm', 
    bm: 'Deria & Tenang',
    color: 'bg-pastel-lavender'
  },
  school: { 
    icon: GraduationCap, 
    en: 'School & Academics', 
    bm: 'Sekolah & Akademik',
    color: 'bg-pastel-sky'
  },
  music: { 
    icon: Music, 
    en: 'Music & Movement', 
    bm: 'Muzik & Pergerakan',
    color: 'bg-pastel-peach'
  },
  social: { 
    icon: Users, 
    en: 'Social Skills', 
    bm: 'Kemahiran Sosial',
    color: 'bg-primary/20'
  },
  daily_skills: { 
    icon: Heart, 
    en: 'Daily Living Skills', 
    bm: 'Kemahiran Harian',
    color: 'bg-amber-100'
  },
};

const STEPS = ['type', 'info', 'categories', 'guidelines', 'complete'] as const;
type Step = typeof STEPS[number];

const CreatorOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user, loading } = useAuth();
  const { isApprovedCreator, loading: creatorStatusLoading } = useCreatorStatus();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState<Step>('type');
  const [isSchool, setIsSchool] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const stepIndex = STEPS.indexOf(currentStep);

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 'type':
        return true;
      case 'info':
        return displayName.trim().length >= 2 && (!isSchool || schoolName.trim().length >= 2);
      case 'categories':
        return selectedCategories.length > 0;
      case 'guidelines':
        return guidelinesAccepted;
      default:
        return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 'guidelines') {
      // Submit the profile to Firestore
      if (!user?.uid) {
        toast({
          title: language === 'bm' ? 'Ralat' : 'Error',
          description: language === 'bm' 
            ? 'Sila log masuk semula.'
            : 'Please log in again.',
          variant: 'destructive',
        });
        return;
      }

      setSubmitting(true);
      try {
        // CRITICAL: Check creators/{uid}.status before writing
        // Prevent overwriting an already-approved status
        const creatorProfileRef = doc(db, 'creators', user.uid);
        const existingDoc = await getDoc(creatorProfileRef);
        
        if (existingDoc.exists() && existingDoc.data()?.status === 'approved') {
          // Already approved — do NOT overwrite, redirect to studio
          console.warn('Creator already approved, blocking onboarding write');
          navigate('/creator', { replace: true });
          return;
        }

        // Only create if no doc exists or status is not approved
        await setDoc(creatorProfileRef, {
          userId: user.uid,
          role: 'creator',
          status: 'pending',
          agreedToEthics: true,
          createdAt: serverTimestamp(),
        }, { merge: false });

        console.log('Creator profile created successfully in Firestore:', user.uid);
        setCurrentStep('complete');
      } catch (error: any) {
        // Log full error for debugging
        console.error(error.code, error.message);

        const errorMessage = language === 'bm' 
          ? 'Profil tidak dapat dicipta. Sila cuba lagi atau hubungi sokongan.'
          : 'Profile could not be created. Please try again or contact support.';

        toast({
          title: language === 'bm' ? 'Ralat' : 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
        // Do NOT continue onboarding if profile creation fails
        return;
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const nextIndex = stepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex]);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setCurrentStep(STEPS[stepIndex - 1]);
    } else {
      navigate(-1);
    }
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) 
        ? prev.filter(c => c !== cat)
        : [...prev, cat]
    );
  };

  if (loading || creatorStatusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // If already approved, redirect immediately — never show onboarding
  if (isApprovedCreator) {
    navigate('/creator', { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-8">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
        <div className="flex items-center gap-3">
          {currentStep !== 'complete' && (
            <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Jadi Pencipta' : 'Become a Creator'}
            </h1>
            {currentStep !== 'complete' && (
              <p className="text-sm text-muted-foreground">
                {language === 'bm' ? `Langkah ${stepIndex + 1} dari 4` : `Step ${stepIndex + 1} of 4`}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Step 1: Account Type */}
        {currentStep === 'type' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-primary/20 to-pastel-mint flex items-center justify-center">
                <BookOpen className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {language === 'bm' ? 'Jenis Akaun' : 'Account Type'}
              </h2>
              <p className="text-muted-foreground">
                {language === 'bm' 
                  ? 'Pilih jenis akaun pencipta anda'
                  : 'Choose your creator account type'}
              </p>
            </div>

            <div className="space-y-4">
              <Card
                variant="interactive"
                className={cn(
                  "p-5 rounded-3xl cursor-pointer transition-all",
                  !isSchool && "ring-2 ring-primary bg-primary/5"
                )}
                onClick={() => setIsSchool(false)}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center",
                    !isSchool ? "bg-primary text-white" : "bg-muted"
                  )}>
                    <Users className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-foreground text-lg">
                      {language === 'bm' ? 'Pencipta Individu' : 'Individual Creator'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'bm' 
                        ? 'Guru, terapis, ibu bapa yang berkongsi kandungan pendidikan'
                        : 'Teachers, therapists, parents sharing educational content'}
                    </p>
                  </div>
                  {!isSchool && <Check className="w-6 h-6 text-primary" />}
                </div>
              </Card>

              <Card
                variant="interactive"
                className={cn(
                  "p-5 rounded-3xl cursor-pointer transition-all",
                  isSchool && "ring-2 ring-primary bg-primary/5"
                )}
                onClick={() => setIsSchool(true)}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center",
                    isSchool ? "bg-primary text-white" : "bg-muted"
                  )}>
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-foreground text-lg">
                      {language === 'bm' ? 'Akaun Sekolah' : 'School Account'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'bm' 
                        ? 'Sekolah atau pusat pendidikan dengan pustaka kandungan bersama'
                        : 'Schools or learning centers with shared content libraries'}
                    </p>
                  </div>
                  {isSchool && <Check className="w-6 h-6 text-primary" />}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Step 2: Profile Info */}
        {currentStep === 'info' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {language === 'bm' ? 'Maklumat Profil' : 'Profile Information'}
              </h2>
              <p className="text-muted-foreground">
                {language === 'bm' 
                  ? 'Beritahu kami tentang diri anda'
                  : 'Tell us about yourself'}
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {language === 'bm' ? 'Nama Paparan *' : 'Display Name *'}
                </label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={language === 'bm' ? 'Cth: Cikgu Sarah' : 'e.g. Teacher Sarah'}
                  className="rounded-2xl h-12"
                  maxLength={50}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {language === 'bm' 
                    ? 'Nama ini akan dipaparkan kepada ibu bapa (bukan kanak-kanak)'
                    : 'This name will be shown to parents (not children)'}
                </p>
              </div>

              {isSchool && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {language === 'bm' ? 'Nama Sekolah *' : 'School Name *'}
                  </label>
                  <Input
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder={language === 'bm' ? 'Cth: Tadika ABC' : 'e.g. ABC Kindergarten'}
                    className="rounded-2xl h-12"
                    maxLength={100}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {language === 'bm' ? 'Bio (Pilihan)' : 'Bio (Optional)'}
                </label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={language === 'bm' 
                    ? 'Pengalaman anda dalam pendidikan khas...'
                    : 'Your experience in special education...'}
                  className="rounded-2xl min-h-[100px]"
                  maxLength={300}
                />
                <p className="text-xs text-muted-foreground mt-1 text-right">
                  {bio.length}/300
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Categories */}
        {currentStep === 'categories' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {language === 'bm' ? 'Kategori Kandungan' : 'Content Categories'}
              </h2>
              <p className="text-muted-foreground">
                {language === 'bm' 
                  ? 'Pilih kategori video yang akan anda cipta'
                  : 'Choose the video categories you will create'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => {
                const Icon = config.icon;
                const isSelected = selectedCategories.includes(key);
                return (
                  <Card
                    key={key}
                    variant="interactive"
                    className={cn(
                      "p-4 rounded-2xl cursor-pointer transition-all",
                      isSelected && "ring-2 ring-primary"
                    )}
                    onClick={() => toggleCategory(key)}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl mb-3 flex items-center justify-center",
                      isSelected ? "bg-primary text-white" : config.color
                    )}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-foreground text-sm">
                      {language === 'bm' ? config.bm : config.en}
                    </p>
                    {isSelected && (
                      <Check className="absolute top-3 right-3 w-5 h-5 text-primary" />
                    )}
                  </Card>
                );
              })}
            </div>

            <p className="text-xs text-muted-foreground text-center">
              {language === 'bm' 
                ? 'Anda boleh menukar ini kemudian'
                : 'You can change this later'}
            </p>
          </div>
        )}

        {/* Step 4: Guidelines */}
        {currentStep === 'guidelines' && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {language === 'bm' ? 'Garis Panduan Etika' : 'Ethical Guidelines'}
              </h2>
            </div>

            <Card className="p-5 rounded-2xl bg-pastel-cream/50">
              <div className="space-y-4 text-sm text-foreground">
                <div className="flex gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <p>
                    {language === 'bm' 
                      ? 'Semua kandungan mestilah sesuai untuk kanak-kanak autisme'
                      : 'All content must be appropriate for autistic children'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <p>
                    {language === 'bm' 
                      ? 'Tiada iklan, tiada autoplay, tiada cadangan luar'
                      : 'No ads, no autoplay, no external recommendations'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <p>
                    {language === 'bm' 
                      ? 'Kandungan akan disemak sebelum diterbitkan'
                      : 'Content will be reviewed before publishing'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <p>
                    {language === 'bm' 
                      ? 'Monetisasi berdasarkan impak, bukan penglibatan'
                      : 'Monetization is based on impact, not engagement'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    {language === 'bm' 
                      ? 'AutiAlly berhak menolak atau mengalih keluar kandungan yang tidak sesuai'
                      : 'AutiAlly reserves the right to reject or remove inappropriate content'}
                  </p>
                </div>
              </div>
            </Card>

            <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-2xl">
              <Checkbox
                id="guidelines"
                checked={guidelinesAccepted}
                onCheckedChange={(checked) => setGuidelinesAccepted(checked === true)}
                className="mt-0.5"
              />
              <label htmlFor="guidelines" className="text-sm text-foreground cursor-pointer">
                {language === 'bm' 
                  ? 'Saya bersetuju dengan garis panduan etika AutiAlly dan akan mematuhinya dalam semua kandungan saya'
                  : 'I agree to AutiAlly\'s ethical guidelines and will follow them in all my content'}
              </label>
            </div>
          </div>
        )}

        {/* Step 5: Complete */}
        {currentStep === 'complete' && (
          <div className="space-y-6 animate-fade-in text-center py-8">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              {language === 'bm' ? 'Permohonan Dihantar!' : 'Application Submitted!'}
            </h2>
            <p className="text-muted-foreground max-w-sm mx-auto">
              {language === 'bm' 
                ? 'Terima kasih kerana ingin berkongsi dengan komuniti AutiAlly. Pasukan kami akan menyemak permohonan anda.'
                : 'Thank you for wanting to share with the AutiAlly community. Our team will review your application.'}
            </p>
            
            <Card className="p-5 rounded-2xl bg-pastel-sky/30 text-left max-w-sm mx-auto">
              <p className="text-sm font-medium text-foreground mb-2">
                {language === 'bm' ? 'Apa seterusnya?' : 'What\'s next?'}
              </p>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• {language === 'bm' ? 'Semakan dalam 2-3 hari bekerja' : 'Review within 2-3 business days'}</li>
                <li>• {language === 'bm' ? 'E-mel pengesahan akan dihantar' : 'Confirmation email will be sent'}</li>
                <li>• {language === 'bm' ? 'Mula tambah video selepas diluluskan' : 'Start adding videos after approval'}</li>
              </ul>
            </Card>

            <Button 
              onClick={() => navigate('/profile')}
              className="rounded-2xl px-8"
            >
              {language === 'bm' ? 'Kembali ke Profil' : 'Back to Profile'}
            </Button>
          </div>
        )}

        {/* Navigation Button */}
        {currentStep !== 'complete' && (
          <Button
            onClick={handleNext}
            disabled={!canProceed() || submitting}
            className="w-full h-14 rounded-2xl text-lg font-semibold"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : currentStep === 'guidelines' ? (
              language === 'bm' ? 'Hantar Permohonan' : 'Submit Application'
            ) : (
              language === 'bm' ? 'Seterusnya' : 'Continue'
            )}
          </Button>
        )}
      </main>
    </div>
  );
};

export default CreatorOnboarding;