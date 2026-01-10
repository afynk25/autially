import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, TrendingUp, Save, Check, FileText, Crown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MoodSelector from '@/components/MoodSelector';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const behaviorOptions = {
  bm: ['Tantrum', 'Masalah Makan', 'Masalah Tidur', 'Isu Sensori', 'Keadaan Baik', 'Kemajuan'],
  en: ['Tantrum', 'Feeding Issue', 'Sleep Issue', 'Sensory Issue', 'Good Day', 'Progress'],
};

const Logs: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { addMoodLog, moodLogs, getTodayMood } = useApp();
  const { profile } = useFirestoreProfile();
  const { toast } = useToast();
  
  // Use Firestore profile as single source of truth for subscription
  const isExpertUser = isUnlimitedPlan(profile.subscription);

  const todayMood = getTodayMood();
  const [selectedMood, setSelectedMood] = useState<number | null>(todayMood?.mood || null);
  const [notes, setNotes] = useState(todayMood?.notes || '');
  const [selectedBehaviors, setSelectedBehaviors] = useState<string[]>(todayMood?.behaviors || []);
  const [saved, setSaved] = useState(false);

  const toggleBehavior = (behavior: string) => {
    setSelectedBehaviors(prev =>
      prev.includes(behavior)
        ? prev.filter(b => b !== behavior)
        : [...prev, behavior]
    );
    setSaved(false);
  };

  const handleSave = () => {
    if (selectedMood) {
      addMoodLog({
        date: new Date().toISOString().split('T')[0],
        mood: selectedMood as 1 | 2 | 3 | 4 | 5,
        notes,
        behaviors: selectedBehaviors,
      });
      setSaved(true);
      toast({
        title: t('logs.saved'),
        description: language === 'bm' ? 'Log hari ini telah disimpan.' : "Today's log has been saved.",
      });
    }
  };

  // Get last 7 days for weekly view
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const weeklyMoods = last7Days.map(date => {
    const log = moodLogs.find(l => l.date === date);
    return { date, mood: log?.mood };
  });

  const moodEmojis = ['😢', '😔', '😐', '🙂', '😊'];

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">{t('logs.title')}</h1>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {t('logs.daily')}
          </TabsTrigger>
          <TabsTrigger value="weekly" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            {t('logs.weekly')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-5">
          {/* Mood Selection */}
          <Card variant="mimi">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t('logs.mood')}</CardTitle>
            </CardHeader>
            <CardContent>
              <MoodSelector
                value={selectedMood}
                onChange={(v) => { setSelectedMood(v); setSaved(false); }}
                size="lg"
              />
            </CardContent>
          </Card>

          {/* Behavior Tags */}
          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t('logs.behavior')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {behaviorOptions[language].map((behavior) => (
                  <Button
                    key={behavior}
                    variant={selectedBehaviors.includes(behavior) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleBehavior(behavior)}
                    className={cn(
                      "rounded-full text-xs transition-all duration-300",
                      selectedBehaviors.includes(behavior) && "ring-2 ring-primary/30"
                    )}
                  >
                    {behavior}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card variant="elevated">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t('logs.notes')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={notes}
                onChange={(e) => { setNotes(e.target.value); setSaved(false); }}
                placeholder={t('logs.addNote')}
                className="min-h-[120px] resize-none bg-card border-border/50"
              />
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            variant="mimi"
            size="lg"
            className="w-full"
            onClick={handleSave}
            disabled={!selectedMood}
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                {t('logs.saved')}
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {t('logs.save')}
              </>
            )}
          </Button>
        </TabsContent>

        <TabsContent value="weekly" className="space-y-5">
          {/* Weekly Summary Card */}
          <Card variant="mimi">
            <CardHeader>
              <CardTitle className="text-base">{t('logs.weekly')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between gap-2 h-32">
                {weeklyMoods.map(({ date, mood }, index) => {
                  const dayName = new Date(date).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
                    weekday: 'short',
                  });
                  const isToday = date === new Date().toISOString().split('T')[0];
                  
                  return (
                    <div key={date} className="flex flex-col items-center gap-2 flex-1">
                      {/* Mood bar */}
                      <div className="flex-1 w-full flex flex-col justify-end items-center">
                        {mood ? (
                          <>
                            <span className="text-lg mb-1">{moodEmojis[mood - 1]}</span>
                            <div
                              className={cn(
                                "w-full rounded-t-lg transition-all duration-500",
                                isToday ? "bg-primary" : "bg-primary/40"
                              )}
                              style={{ height: `${mood * 20}%` }}
                            />
                          </>
                        ) : (
                          <div className="w-full h-4 bg-muted/50 rounded-lg" />
                        )}
                      </div>
                      {/* Day label */}
                      <span className={cn(
                        "text-[10px] font-medium",
                        isToday ? "text-primary" : "text-muted-foreground"
                      )}>
                        {dayName}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Weekly AI Report CTA */}
          <Card 
            variant={isExpertUser ? 'mimi' : 'elevated'} 
            className={cn(
              "cursor-pointer transition-all hover:scale-[1.01]",
              !isExpertUser && "border-amber-500/30"
            )}
            onClick={() => navigate('/weekly-report')}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                isExpertUser ? "bg-primary/20" : "bg-amber-500/20"
              )}>
                {isExpertUser ? (
                  <FileText className="w-6 h-6 text-primary" />
                ) : (
                  <Crown className="w-6 h-6 text-amber-600" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-foreground">
                  {language === 'bm' ? 'Laporan Mingguan AI' : 'Weekly AI Report'}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {isExpertUser 
                    ? (language === 'bm' ? 'Jana laporan kemajuan mingguan' : 'Generate weekly progress report')
                    : (language === 'bm' ? 'Eksklusif untuk Mimi Expert' : 'Exclusive for Mimi Expert')
                  }
                </p>
              </div>
              <Button 
                variant={isExpertUser ? 'mimi' : 'outline'} 
                size="sm"
              >
                {isExpertUser 
                  ? (language === 'bm' ? 'Jana' : 'Generate')
                  : (language === 'bm' ? 'Naik Taraf' : 'Upgrade')
                }
              </Button>
            </CardContent>
          </Card>

          {/* Recent Logs */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              {language === 'bm' ? 'Log Terkini' : 'Recent Logs'}
            </h3>
            {moodLogs.slice(-5).reverse().map((log, index) => (
              <Card
                key={log.id}
                variant="elevated"
                className="animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">
                      {new Date(log.date).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                    <span className="text-2xl">{moodEmojis[log.mood - 1]}</span>
                  </div>
                  {log.behaviors.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {log.behaviors.map((b) => (
                        <span
                          key={b}
                          className="text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}
                  {log.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {log.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Logs;
