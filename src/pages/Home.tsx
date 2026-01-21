import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircleHeart, Calendar, Sparkles, Star, FileText, Moon, Eye, Gamepad2, Crown, Plus, Phone, Heart, Play } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import { NotificationPermissionPrompt } from '@/components/notifications/NotificationPermissionPrompt';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useCalmMode } from '@/contexts/CalmModeContext';
import { useGeolocation } from '@/contexts/GeolocationContext';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useVideoRoom } from '@/hooks/useVideoRoom';
import { getEmergencyInfo } from '@/lib/emergency';
import { isUnlimitedPlan, shouldShowCredits, getUnlimitedLabel } from '@/lib/subscription';
import { cn } from '@/lib/utils';

const dailyTips = {
  bm: [
    "Gunakan rutin visual untuk membantu anak anda memahami apa yang akan berlaku seterusnya.",
    "Pastikan masa rehat untuk diri sendiri. Anda tidak boleh menuang dari cawan kosong.",
    "Rayakan kejayaan kecil. Setiap langkah ke hadapan adalah kemajuan.",
    "Cuba gunakan penanda waktu (timer) untuk peralihan antara aktiviti.",
    "Kekalkan persekitaran yang tenang dan kurangkan rangsangan berlebihan.",
  ],
  en: [
    "Use visual schedules to help your child understand what comes next.",
    "Make sure to take breaks for yourself. You can't pour from an empty cup.",
    "Celebrate small wins. Every step forward is progress.",
    "Try using timers to help with transitions between activities.",
    "Keep the environment calm and reduce sensory overload.",
  ],
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { getTodayMood, addMoodLog, schedule } = useApp();
  const { profile, loading: profileLoading } = useFirestoreProfile();
  const { isCalmMode, toggleCalmMode } = useCalmMode();
  const { country } = useGeolocation();
  const { shouldShowPrompt, dismissPrompt, isSupported } = useNotificationPermission();
  const { settings: videoRoomSettings, hasVideoRoomAccess } = useVideoRoom();
  const [selectedMood, setSelectedMood] = React.useState<number | null>(getTodayMood()?.mood || null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showFirstVisitNotificationPrompt, setShowFirstVisitNotificationPrompt] = useState(false);
  const [primaryChallenge, setPrimaryChallenge] = useState<string | null>(null);

  const emergencyInfo = getEmergencyInfo(country);
  const showVideoRoomCard = hasVideoRoomAccess && videoRoomSettings.is_enabled;

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('autiAlly-onboarding-complete');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    } else {
      // Show notification prompt on first visit after onboarding (if not already asked)
      const hasSeenNotificationPrompt = localStorage.getItem('autiAlly-notification-prompt-shown');
      if (!hasSeenNotificationPrompt && isSupported && shouldShowPrompt) {
        setShowFirstVisitNotificationPrompt(true);
        localStorage.setItem('autiAlly-notification-prompt-shown', 'true');
      }
    }
    const savedChallenge = localStorage.getItem('autiAlly-primary-challenge');
    if (savedChallenge) {
      setPrimaryChallenge(savedChallenge);
    }
  }, [isSupported, shouldShowPrompt]);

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

  const totalStars = 5;
  const filledStars = Math.round((completedTasks / Math.max(totalTasks, 1)) * totalStars);

  const isExpert = isUnlimitedPlan(profile.subscription);

  return (
    <>
      {showOnboarding && (
        <WelcomeOnboarding 
          isFirstVisit={true}
          onComplete={handleOnboardingComplete}
          onChallengeSelect={handleChallengeSelect}
        />
      )}
      
      <div className={cn(
        "min-h-screen pb-24 animate-fade-in",
        "bg-gradient-hero"
      )}>
        <OnboardingTooltip screen="home" position="top" />
        
        {/* First Visit Notification Prompt */}
        {showFirstVisitNotificationPrompt && (
          <div className="px-5 pt-4">
            <NotificationPermissionPrompt 
              variant="banner"
              childName={profile.child.name || undefined}
              onDismiss={() => {
                setShowFirstVisitNotificationPrompt(false);
                dismissPrompt();
              }}
              onPermissionChange={() => {
                setShowFirstVisitNotificationPrompt(false);
              }}
            />
          </div>
        )}
        
        <div className="px-5 pt-6">
          {/* Header - Clean & Simple */}
          <header className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <MimiAvatar size="md" mood="happy" />
              <div>
                <p className="text-sm text-muted-foreground">
                  {new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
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
            
            <Button
              variant={isCalmMode ? "default" : "ghost"}
              size="icon"
              onClick={toggleCalmMode}
              className="rounded-full h-10 w-10"
              title={isCalmMode ? 'Normal Mode' : 'Calm Mode'}
            >
              {isCalmMode ? <Moon className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </Button>
          </header>

          <SubscriptionReminder className="mb-5" />

          {/* Greeting Card - Emotional Anchor */}
          <Card className="mb-5 border-0 shadow-card bg-card overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pastel-mint to-pastel-sky flex items-center justify-center overflow-hidden">
                    {profile.child.photoURL ? (
                      <img 
                        src={profile.child.photoURL} 
                        alt={profile.child.name || 'Child'} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Heart className="w-7 h-7 text-primary" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-foreground font-medium leading-relaxed">
                    {language === 'bm' 
                      ? 'Hari ini kita buat yang terbaik. 💪' 
                      : "Today, we do our best. 💪"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isExpert 
                      ? (language === 'bm' ? 'Akses penuh tersedia' : 'Full access available')
                      : (language === 'bm' ? 'Sokongan sentiasa bersama anda' : 'Support is always with you')
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions - Primary Focus */}
          <section className="mb-6">
            <div className="grid grid-cols-3 gap-3">
              {/* Talk to Mimi - Primary */}
              <button
                onClick={() => navigate('/mimi')}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card shadow-card hover:shadow-elevated transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pastel-mint to-pastel-blue flex items-center justify-center">
                  <MessageCircleHeart className="w-6 h-6 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Tanya Mimi' : 'Ask Mimi'}
                </span>
              </button>

              {/* Add Reminder */}
              <button
                onClick={() => navigate('/schedule')}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card shadow-card hover:shadow-elevated transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pastel-lavender to-pastel-blue flex items-center justify-center">
                  <Plus className="w-6 h-6 text-calm-purple" />
                </div>
                <span className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Peringatan' : 'Reminder'}
                </span>
              </button>

              {/* Emergency Help */}
              <button
                onClick={() => window.open(emergencyInfo.telLink)}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card shadow-card hover:shadow-elevated transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pastel-peach to-pastel-yellow flex items-center justify-center">
                  <Phone className="w-6 h-6 text-destructive" />
                </div>
                <span className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Kecemasan' : 'Emergency'}
                </span>
              </button>
            </div>
          </section>

          {/* Today's Schedule Preview */}
          <section className="mb-5">
            <Card className="border-0 shadow-card bg-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-pastel-sky flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-foreground">{t('schedule.today')}</h2>
                      <p className="text-sm text-muted-foreground">
                        {completedTasks}/{totalTasks} {language === 'bm' ? 'selesai' : 'done'}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => navigate('/schedule')}
                    className="text-primary"
                  >
                    {language === 'bm' ? 'Lihat' : 'View'}
                  </Button>
                </div>
                
                {/* Star Progress - Visual & Encouraging */}
                <div className="flex items-center justify-center gap-2 mb-3">
                  {Array.from({ length: totalStars }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "w-8 h-8 transition-all duration-300",
                        i < filledStars 
                          ? "text-yellow-400 fill-yellow-400" 
                          : "text-muted"
                      )}
                    />
                  ))}
                </div>
                
                {/* Progress bar */}
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Mood Check-in */}
          <section className="mb-5">
            <Card className="border-0 shadow-card bg-card" onClick={() => navigate('/logs')}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-pastel-peach flex items-center justify-center">
                    <span className="text-xl">😊</span>
                  </div>
                  <h2 className="font-semibold text-foreground">{t('home.mood.title')}</h2>
                </div>
                <MoodSelector 
                  value={selectedMood} 
                  onChange={handleMoodSelect}
                  size="lg"
                />
              </CardContent>
            </Card>
          </section>

          {/* Mimi's Daily Tip */}
          <section className="mb-5">
            <Card className="border-0 shadow-card bg-gradient-to-br from-pastel-mint/30 to-pastel-sky/30">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">
                      {language === 'bm' ? 'Tip dari Mimi' : 'Tip from Mimi'}
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      "{randomTip}"
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Parent Mini Guidance */}
          <ParentMiniGuidance className="mb-5" />

          {/* Upcoming Reminders */}
          <UpcomingRemindersWidget className="mb-5" />

          {/* Calm Games - Quick Access */}
          <section className="mb-5">
            <Card 
              className="border-0 shadow-card bg-card cursor-pointer hover:shadow-elevated transition-shadow"
              onClick={() => navigate('/games')}
            >
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-pastel-lavender flex items-center justify-center">
                  <Gamepad2 className="w-6 h-6 text-calm-purple" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">
                    {language === 'bm' ? 'Permainan Tenang' : 'Calm Games'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'bm' ? 'Aktiviti menenangkan' : 'Calming activities'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Video Room - Safe Videos for Expert Users */}
          {showVideoRoomCard && (
            <section className="mb-5">
              <Card 
                className="border-0 shadow-card bg-gradient-to-r from-pastel-sky/40 to-pastel-mint/40 cursor-pointer hover:shadow-elevated transition-shadow"
                onClick={() => navigate('/video-room')}
              >
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-pastel-sky flex items-center justify-center">
                    <Play className="w-6 h-6 text-secondary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">
                      {language === 'bm' ? 'Bilik Video Selamat' : 'Safe Video Room'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'bm' ? 'Video pendidikan yang selamat' : 'Safe educational videos'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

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
          {isExpert && (
            <section className="mb-5">
              <ExpertModulesHub isExpert={true} />
            </section>
          )}

          {/* Weekly Report - Expert Only */}
          {isExpert && (
            <section className="mb-5">
              <Card className="border-0 shadow-card bg-gradient-to-r from-pastel-mint/40 to-pastel-lavender/40">
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">
                        {language === 'bm' ? 'Laporan Mingguan' : 'Weekly Report'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === 'bm' ? 'Ringkasan AI' : 'AI Summary'}
                      </p>
                    </div>
                  </div>
                  <Button variant="default" size="sm" onClick={() => navigate('/weekly-report')}>
                    {language === 'bm' ? 'Jana' : 'Generate'}
                  </Button>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Subscription Status */}
          {!profileLoading && (
            <section className="mb-5">
              {isExpert ? (
                <Card className="border-0 shadow-card bg-gradient-to-r from-premium-gold-light/50 to-pastel-cream">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-premium-gold/20 flex items-center justify-center">
                      <Crown className="w-5 h-5 text-premium-gold" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">
                        {getUnlimitedLabel(language).primary}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {getUnlimitedLabel(language).secondary}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                shouldShowCredits(profile.subscription) && (
                  <Card className="border-0 shadow-card bg-card">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MimiAvatar size="sm" mood="calm" />
                        <div>
                          <p className="font-medium text-foreground">
                            {profile.dailyCredits} / {profile.maxDailyCredits} {t('mimi.credits')}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {language === 'bm' ? 'Kredit harian' : 'Daily credits'}
                          </p>
                        </div>
                      </div>
                      <Button variant="default" size="sm" onClick={() => navigate('/subscription')}>
                        {t('sub.upgrade')}
                      </Button>
                    </CardContent>
                  </Card>
                )
              )}
            </section>
          )}

          {/* Gentle Encouragement Footer */}
          <footer className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Ibu ayah tak keseorangan. 💚' : "You're not alone. 💚"}
            </p>
          </footer>
        </div>
      </div>
    </>
  );
};

export default Home;
