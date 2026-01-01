import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircleHeart, ClipboardList, Calendar, Sparkles, Heart, Sun, FileText, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import MoodSelector from '@/components/MoodSelector';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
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
  const { user, getTodayMood, addMoodLog, schedule } = useApp();
  const { profile } = useFirestoreProfile();
  const [selectedMood, setSelectedMood] = React.useState<number | null>(getTodayMood()?.mood || null);

  const randomTip = React.useMemo(() => {
    const tips = dailyTips[language];
    return tips[Math.floor(Math.random() * tips.length)];
  }, [language]);

  const completedTasks = schedule.filter(t => t.completed).length;
  const totalTasks = schedule.length;

  const handleMoodSelect = (mood: number) => {
    setSelectedMood(mood);
    addMoodLog({
      date: new Date().toISOString().split('T')[0],
      mood: mood as 1 | 2 | 3 | 4 | 5,
      notes: '',
      behaviors: [],
    });
  };

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-muted-foreground text-sm">
            {new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        <MimiAvatar size="sm" />
      </div>

      {/* Welcome Card */}
      <Card variant="mimi" className="mb-5 overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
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
              <h1 className="text-xl font-bold text-foreground mb-1">
                {profile.child.name ? `${t('home.welcome')}, ${profile.child.name}!` : `${t('home.welcome')} 💚`}
              </h1>
              <p className="text-muted-foreground text-sm">
                {t('home.encouragement')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Tip */}
      <Card variant="glass" className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            {t('home.tip.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {randomTip}
          </p>
        </CardContent>
      </Card>

      {/* Today's Mood */}
      <Card variant="interactive" className="mb-5" onClick={() => navigate('/logs')}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sun className="w-4 h-4 text-primary" />
            {t('home.mood.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MoodSelector 
            value={selectedMood} 
            onChange={handleMoodSelect}
            size="md"
          />
        </CardContent>
      </Card>

      {/* Schedule Progress */}
      <Card variant="elevated" className="mb-5">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">{t('schedule.today')}</span>
            <span className="text-xs text-muted-foreground">
              {completedTasks}/{totalTasks} {t('schedule.completed').toLowerCase()}
            </span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-sage-light rounded-full transition-all duration-500"
              style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-foreground mb-3">
          {t('home.quickActions')}
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <Button
            variant="soft"
            className="flex-col h-auto py-4 gap-2"
            onClick={() => navigate('/mimi')}
          >
            <MessageCircleHeart className="w-6 h-6" />
            <span className="text-xs">{t('home.askMimi')}</span>
          </Button>
          <Button
            variant="soft"
            className="flex-col h-auto py-4 gap-2"
            onClick={() => navigate('/logs')}
          >
            <ClipboardList className="w-6 h-6" />
            <span className="text-xs">{t('home.logMood')}</span>
          </Button>
          <Button
            variant="soft"
            className="flex-col h-auto py-4 gap-2"
            onClick={() => navigate('/schedule')}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs">{t('home.viewSchedule')}</span>
          </Button>
        </div>
      </div>

      {/* Weekly Report Button - Expert Only */}
      {user.subscription === 'expert' && (
        <Card variant="mimi" className="mb-5">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Laporan Mingguan AI' : 'Weekly AI Report'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' ? 'Lihat ringkasan kemajuan' : 'View progress summary'}
                </p>
              </div>
            </div>
            <Button variant="mimi" size="sm" onClick={() => navigate('/weekly-report')}>
              {language === 'bm' ? 'Jana Laporan' : 'Generate Report'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Credits Indicator */}
      {user.subscription === 'free' && (
        <Card variant="outline" className="border-primary/30">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MimiAvatar size="sm" />
              <div>
                <p className="text-xs font-medium text-foreground">
                  {user.dailyCredits} / {user.maxDailyCredits} {t('mimi.credits')}
                </p>
              </div>
            </div>
            <Button variant="mimi" size="sm" onClick={() => navigate('/subscription')}>
              {t('sub.upgrade')}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;
