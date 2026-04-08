import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, BarChart3, MessageCircle, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface BehaviorEntry {
  id: string;
  text: string;
  date: string;
  category: string;
}

const MOCK_SCREENING = {
  score: 5,
  risk: 'medium' as const,
  date: '2025-03-15',
  criticalFlags: ['eye_contact', 'response_to_name'],
};

const BEHAVIOR_CATEGORIES = [
  { id: 'tantrum', emoji: '😤', label: { en: 'Tantrum', bm: 'Tantrum' } },
  { id: 'stimming', emoji: '🔄', label: { en: 'Stimming', bm: 'Stimming' } },
  { id: 'meltdown', emoji: '😰', label: { en: 'Meltdown', bm: 'Meltdown' } },
  { id: 'positive', emoji: '⭐', label: { en: 'Positive', bm: 'Positif' } },
  { id: 'sleep', emoji: '😴', label: { en: 'Sleep Issue', bm: 'Masalah Tidur' } },
  { id: 'food', emoji: '🍽️', label: { en: 'Food Issue', bm: 'Masalah Makan' } },
];

const TherapistBuddy: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [behaviorLog, setBehaviorLog] = useState<BehaviorEntry[]>([]);
  const [activeTab, setActiveTab] = useState('chat');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = (en: string, bm: string) => (language === 'bm' ? bm : en);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getCategoryStats = () => {
    const stats: Record<string, number> = {};
    behaviorLog.forEach((entry) => {
      stats[entry.category] = (stats[entry.category] || 0) + 1;
    });
    return stats;
  };

  const detectCategory = (text: string): string => {
    const lower = text.toLowerCase();
    if (lower.includes('tantrum') || lower.includes('marah') || lower.includes('menjerit')) return 'tantrum';
    if (lower.includes('stimming') || lower.includes('goyang') || lower.includes('tepuk')) return 'stimming';
    if (lower.includes('meltdown') || lower.includes('menangis') || lower.includes('histeria')) return 'meltdown';
    if (lower.includes('tidur') || lower.includes('sleep') || lower.includes('bangun')) return 'sleep';
    if (lower.includes('makan') || lower.includes('food') || lower.includes('refuse')) return 'food';
    if (lower.includes('bagus') || lower.includes('good') || lower.includes('happy') || lower.includes('gembira')) return 'positive';
    return 'tantrum';
  };

  // Load saved behavior logs from database on mount
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const { data } = await supabase
          .from('behavior_logs')
          .select('*')
          .order('logged_at', { ascending: false })
          .limit(100);
        if (data) {
          setBehaviorLog(data.map((d: any) => ({
            id: d.id,
            text: d.description,
            date: d.logged_at,
            category: d.category,
          })));
        }
      } catch (e) {
        console.error('Failed to load behavior logs:', e);
      }
    };
    loadLogs();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput('');
    setIsLoading(true);

    // Log behavior
    const category = detectCategory(userMsg.content);
    const newEntry: BehaviorEntry = {
      id: crypto.randomUUID(),
      text: userMsg.content,
      date: new Date().toISOString(),
      category,
    };
    setBehaviorLog((prev) => [newEntry, ...prev]);

    // Persist to database
    try {
      await supabase.from('behavior_logs').insert({
        user_id: '', // Will be set by RLS context
        child_id: 'default',
        category,
        description: userMsg.content,
        severity: 3,
        logged_at: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Failed to save behavior log:', e);
    }

    // Stream from edge function
    let assistantContent = '';

    try {
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/therapist-buddy`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: allMessages,
            screening: MOCK_SCREENING,
            behaviorStats: getCategoryStats(),
            language,
          }),
        }
      );

      if (!resp.ok || !resp.body) {
        throw new Error(`Error ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIdx: number;
        while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIdx);
          buffer = buffer.slice(newlineIdx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === 'assistant') {
                  return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
                }
                return [...prev, { role: 'assistant', content: assistantContent }];
              });
            }
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }
    } catch (err) {
      console.error('Therapist buddy error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t(
            'Sorry, I had trouble connecting. Please try again.',
            'Maaf, saya menghadapi masalah sambungan. Sila cuba lagi.'
          ),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const stats = getCategoryStats();
  const maxStat = Math.max(...Object.values(stats), 1);

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: 'Lexend, Nunito, sans-serif' }}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/app')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧸</span>
          <div>
            <h1 className="text-base font-bold">Therapist Buddy</h1>
            <p className="text-xs text-muted-foreground">
              {t('Your supportive AI consultant', 'Perunding AI penyokong anda')}
            </p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-3 grid grid-cols-3">
          <TabsTrigger value="chat" className="gap-1.5 text-xs">
            <MessageCircle className="w-4 h-4" />
            {t('Chat', 'Sembang')}
          </TabsTrigger>
          <TabsTrigger value="log" className="gap-1.5 text-xs">
            <ClipboardList className="w-4 h-4" />
            {t('Log', 'Log')}
          </TabsTrigger>
          <TabsTrigger value="chart" className="gap-1.5 text-xs">
            <BarChart3 className="w-4 h-4" />
            {t('Chart', 'Carta')}
          </TabsTrigger>
        </TabsList>

        {/* Chat Tab */}
        <TabsContent value="chat" className="flex-1 flex flex-col mt-0 px-4 pb-4">
          <div className="flex-1 overflow-y-auto py-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-12 space-y-3">
                <span className="text-5xl">🧸</span>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  {t(
                    "Hi! I'm your Therapist Buddy. Tell me about your child's day, and I'll help with strategies.",
                    'Hai! Saya Therapist Buddy anda. Ceritakan tentang hari anak anda, saya akan bantu dengan strategi.'
                  )}
                </p>
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {[
                    t('My child had a tantrum today', 'Anak saya tantrum hari ini'),
                    t("Won't make eye contact", 'Tak mahu pandang mata'),
                    t('Good day at school!', 'Hari baik di sekolah!'),
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setInput(q);
                      }}
                      className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full hover:bg-primary/20 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-muted text-foreground rounded-bl-sm'
                  )}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-sm max-w-none [&>p]:m-0 [&>ul]:mt-1 [&>ol]:mt-1">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 pt-2 border-t border-border">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={t('Tell me about your child...', 'Ceritakan tentang anak anda...')}
              className="flex-1 rounded-full bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              disabled={isLoading}
            />
            <Button
              size="icon"
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="rounded-full shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </TabsContent>

        {/* Behavior Log Tab */}
        <TabsContent value="log" className="flex-1 overflow-y-auto px-4 pb-4 mt-0">
          <div className="py-4 space-y-3">
            {behaviorLog.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <ClipboardList className="w-10 h-10 text-muted-foreground/30 mx-auto" />
                <p className="text-sm text-muted-foreground">
                  {t('No entries yet. Chat with me to start logging!', 'Belum ada catatan. Sembang dengan saya untuk mula!')}
                </p>
              </div>
            ) : (
              behaviorLog.map((entry) => {
                const cat = BEHAVIOR_CATEGORIES.find((c) => c.id === entry.category);
                return (
                  <Card key={entry.id} variant="flat" className="border">
                    <CardContent className="p-3 flex items-start gap-3">
                      <span className="text-xl">{cat?.emoji || '📝'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{entry.text}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-muted px-2 py-0.5 rounded-full">
                            {language === 'bm' ? cat?.label.bm : cat?.label.en}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(entry.date).toLocaleString(language === 'bm' ? 'ms-MY' : 'en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* Chart Tab */}
        <TabsContent value="chart" className="flex-1 overflow-y-auto px-4 pb-4 mt-0">
          <div className="py-4 space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  {t('Behavior Frequency', 'Kekerapan Tingkah Laku')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.keys(stats).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    {t('Start chatting to see patterns here.', 'Mula sembang untuk lihat corak di sini.')}
                  </p>
                ) : (
                  BEHAVIOR_CATEGORIES.filter((c) => stats[c.id]).map((cat) => (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>
                          {cat.emoji} {language === 'bm' ? cat.label.bm : cat.label.en}
                        </span>
                        <span className="font-bold">{stats[cat.id]}</span>
                      </div>
                      <div className="h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${(stats[cat.id] / maxStat) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card variant="mimi">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📊</span>
                  <div>
                    <p className="text-sm font-bold">
                      {t('Screening Summary', 'Ringkasan Saringan')}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('M-CHAT-R Score', 'Skor M-CHAT-R')}: <strong>{MOCK_SCREENING.score}/20</strong> —{' '}
                      {MOCK_SCREENING.risk === 'medium'
                        ? t('Medium Risk', 'Risiko Sederhana')
                        : MOCK_SCREENING.risk === 'high'
                        ? t('High Risk', 'Risiko Tinggi')
                        : t('Low Risk', 'Risiko Rendah')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TherapistBuddy;
