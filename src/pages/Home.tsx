import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircleHeart, ClipboardList, Calendar, Sparkles, Star, Sun, FileText, Moon, Eye, Gamepad2, Crown, Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import MoodSelector from '@/components/MoodSelector';
import SubscriptionReminder from '@/components/SubscriptionReminder';
import ExpertModulesHub from '@/components/modules/ExpertModulesHub';
import WelcomeOnboarding from '@/components/WelcomeOnboarding';
import GentleProgress from '@/components/GentleProgress';
import ParentMiniGuidance from '@/components/ParentMiniGuidance';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import { UpcomingRemindersWidget } from '@/components/reminders/UpcomingRemindersWidget';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useCalmMode } from '@/contexts/CalmModeContext';
import { isUnlimitedPlan, shouldShowCredits, getUnlimitedLabel } from '@/lib/subscription';
import { cn } from '@/lib/utils';

const dailyTips = {
  bm: [
    "Gunakan rutin visual untuk membantu anak anda memahami apa yang akan berlaku seterusnya.",
    "Pastikan masa rehat untuk diri sendiri. Anda tidak boleh menuang dari cawan kosong.",
    "Rayakan kejayaan kecil. Setiap langkah ke hadapan adalah kemajuan.",
    "Cuba gunakan penanda waktu (timer) untuk peralihan antara aktiviti.",
    "Kekalkan persekitaran yang tenang dan kurangkan rangsangan berlebihan.",
    "Berikan pilihan yang jelas dan terhad untuk mengurangkan kekeliruan.",
    "Gunakan nada suara yang lembut dan tenang ketika berkomunikasi.",
  ],
  en: [
    "Use visual schedules to help your child understand what comes next.",
    "Make sure to take breaks for yourself. You can't pour from an empty cup.",
    "Celebrate small wins. Every step forward is progress.",
    "Try using timers to help with transitions between activities.",
    "Keep the environment calm and reduce sensory overload.",
    "Give clear and limited choices to reduce confusion.",
    "Use a soft and calm tone of voice when communicating.",
  ],
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { getTodayMood, addMoodLog, schedule } = useApp();
  const { profile, loading: profileLoading } = useFirestoreProfile();
  const { isCalmMode, toggleCalmMode } = useCalmMode();
  const [selectedMood, setSelectedMood] = React.useState<number | null>(getTodayMood()?.mood || null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [primaryChallenge, setPrimaryChallenge] = useState<string | null>(null);

  // Check for first visit
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('autiAlly-onboarding-complete');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
    const savedChallenge = localStorage.getItem('autiAlly-primary-challenge');
    if (savedChallenge) {
      setPrimaryChallenge(savedChallenge);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('autiAlly-onboarding-complete', 'true');
    setShowOnboarding(false);
  };

  const handleChallengeSelect = (challenge: string) => {
    localStorage.setItem('autiAlly-primary-challenge', challenge);
    setPrimaryChallenge(challenge);
  };

  const randomTip = React.useMemo(() => {
    const tips = dailyTips[language];
    return tips[Math.floor(Math.random() * tips.length)];
  }, [language]);

  const completedTasks = schedule.filter(t => t.completed).length;
  const totalTasks = schedule.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleMoodSelect = (mood: number) => {
    setSelectedMood(mood);
    addMoodLog({
      date: new Date().toISOString().split('T')[0],
      mood: mood as 1 | 2 | 3 | 4 | 5,
      notes: '',
      behaviors: [],
    });
  };

  // Generate stars for visual progress
  const totalStars = 5;
  const filledStars = Math.round((completedTasks / totalTasks) * totalStars);

  return (
    <>
      {/* Day 1 Onboarding */}
      {showOnboarding && (
        <WelcomeOnboarding 
          isFirstVisit={true}
          onComplete={handleOnboardingComplete}
          onChallengeSelect={handleChallengeSelect}
        />
      )}
      
      <div className={cn(
        "min-h-screen pb-24 pt-6 animate-fade-in",
        "bg-gradient-sky-mint"
      )}>
        {/* Onboarding Tooltip */}
        <OnboardingTooltip screen="home" position="top" />
        
        <div className="px-5">
        {/* Header with Mimi and Date */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <MimiAvatar size="lg" mood="happy" />
            <div>
              <p className="text-muted-foreground text-sm">
                {new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </p>
              <h1 className="text-xl font-bold text-foreground">
                {profile.child.name 
                  ? `${language === 'bm' ? 'Hai' : 'Hi'}, ${profile.child.name}!` 
                  : t('home.welcome')
                }
              </h1>
            </div>
          </div>
          
          {/* Calm Mode Toggle */}
          <Button
            variant={isCalmMode ? "default" : "ghost"}
            size="icon"
            onClick={toggleCalmMode}
            className="rounded-full"
            title={isCalmMode ? 'Normal Mode' : 'Calm Mode'}
          >
            {isCalmMode ? <Moon className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </Button>
        </div>

        {/* Subscription Expiry Reminder */}
        <SubscriptionReminder className="mb-5" />

        {/* Welcome Card with Child Photo */}
        <Card variant="mimi" className="mb-5 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-5">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-pastel-mint/50 flex items-center justify-center overflow-hidden border-2 border-white/50">
                  {profile.child.photoURL ? (
                    <img 
                      src={profile.child.photoURL} 
                      alt={profile.child.name || 'Child'} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Star className="w-8 h-8 text-primary" />
                  )}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-foreground leading-relaxed">
                  {t('home.encouragement')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mimi's Daily Tip */}
        <Card variant="pastel" className="mb-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pastel-lavender/50 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-calm-purple" />
              </div>
              <span>{language === 'bm' ? 'Tip dari Mimi' : 'Tip from Mimi'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed text-base">
              "{randomTip}"
            </p>
          </CardContent>
        </Card>

        {/* Parent Mini Guidance - Meltdown Support */}
        <ParentMiniGuidance className="mb-5" />

        {/* Today's Mood */}
        <Card variant="warm" className="mb-5" onClick={() => navigate('/logs')}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pastel-peach/50 flex items-center justify-center">
                <Sun className="w-5 h-5 text-accent-foreground" />
              </div>
              <span>{t('home.mood.title')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MoodSelector 
              value={selectedMood} 
              onChange={handleMoodSelect}
              size="lg"
            />
          </CardContent>
        </Card>

        {/* Visual Progress - Stars */}
        <Card variant="default" className="mb-5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold">{t('schedule.today')}</span>
              <span className="text-sm text-muted-foreground">
                {completedTasks}/{totalTasks}
              </span>
            </div>
            
            {/* Star Progress */}
            <div className="flex items-center justify-center gap-3 mb-4">
              {Array.from({ length: totalStars }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-10 h-10 transition-all duration-500",
                    i < filledStars 
                      ? "text-yellow-400 fill-yellow-400 scale-110" 
                      : "text-muted/50"
                  )}
                  style={{ animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
            
            {/* Progress bar - soft */}
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-pastel-mint to-pastel-blue rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              {progressPercent}% {language === 'bm' ? 'selesai' : 'complete'}
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions - Large, pill-shaped buttons */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {t('home.quickActions')}
          </h2>
          <div className="grid grid-cols-1 gap-3">
            <Button
              variant="mimi"
              size="lg"
              className="justify-start gap-4 h-16"
              onClick={() => navigate('/mimi')}
            >
              <MessageCircleHeart className="w-7 h-7" />
              <span className="text-lg">{t('home.askMimi')}</span>
            </Button>
            <Button
              variant="soft"
              size="lg"
              className="justify-start gap-4 h-16"
              onClick={() => navigate('/logs')}
            >
              <ClipboardList className="w-7 h-7" />
              <span className="text-lg">{t('home.logMood')}</span>
            </Button>
            <Button
              variant="soft"
              size="lg"
              className="justify-start gap-4 h-16"
              onClick={() => navigate('/schedule')}
            >
              <Calendar className="w-7 h-7" />
              <span className="text-lg">{t('home.viewSchedule')}</span>
            </Button>
            <Button
              variant="pastel"
              size="lg"
              className="justify-start gap-4 h-16"
              onClick={() => navigate('/games')}
            >
              <Gamepad2 className="w-7 h-7" />
              <span className="text-lg">{language === 'bm' ? 'Permainan Tenang' : 'Calm Games'}</span>
            </Button>
          </div>
        </div>

        {/* Upcoming Reminders Widget */}
        <UpcomingRemindersWidget className="mb-5" />

        {/* Gentle Progress Signal */}
        {primaryChallenge && (
          <GentleProgress 
            type={primaryChallenge === 'speech' ? 'speech' : 
                  primaryChallenge === 'sensory' ? 'calm' : 
                  primaryChallenge === 'focus' ? 'focus' : 'general'} 
            className="mb-5"
          />
        )}

        {/* Expert Modules Hub */}
        {isUnlimitedPlan(profile.subscription) && (
          <div className="mb-5">
            <ExpertModulesHub isExpert={true} />
          </div>
        )}

        {/* Weekly Report Button - Expert Only */}
        {isUnlimitedPlan(profile.subscription) && (
          <Card variant="mimi" className="mb-5">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-base font-semibold text-foreground">
                    {language === 'bm' ? 'Laporan Mingguan AI' : 'Weekly AI Report'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'bm' ? 'Lihat ringkasan kemajuan' : 'View progress summary'}
                  </p>
                </div>
              </div>
              <Button variant="default" size="default" onClick={() => navigate('/weekly-report')}>
                {language === 'bm' ? 'Jana' : 'Generate'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Subscription Status Indicator */}
        {!profileLoading && (
          <>
            {/* Expert users - Show unlimited access badge */}
            {isUnlimitedPlan(profile.subscription) ? (
              <Card variant="mimi" className="border-primary/30">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Crown className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {getUnlimitedLabel(language).primary}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {getUnlimitedLabel(language).secondary}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Free/Basic users - Show credits */
              shouldShowCredits(profile.subscription) && (
                <Card variant="outline" className="border-primary/20">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <MimiAvatar size="sm" mood="calm" />
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {profile.dailyCredits} / {profile.maxDailyCredits} {t('mimi.credits')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {language === 'bm' ? 'Kredit harian' : 'Daily credits'}
                        </p>
                      </div>
                    </div>
                    <Button variant="mimi" size="default" onClick={() => navigate('/subscription')}>
                      {t('sub.upgrade')}
                    </Button>
                  </CardContent>
                </Card>
              )
            )}
          </>
        )}
      </div>
    </div>
    </>
  );
};

export default Home;
