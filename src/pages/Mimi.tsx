import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, Zap, Utensils, Moon, Sparkles, AlertCircle, Gamepad2, Phone, Building2, ShieldAlert } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useMimiChat } from '@/hooks/useMimiChat';
import { cn } from '@/lib/utils';

// Emergency keywords that trigger safety banner
const EMERGENCY_KEYWORDS = [
  'sawan', 'seizure', 'seizures',
  'tidak bernafas', 'not breathing', 'cannot breathe', 'tak boleh nafas',
  'self-harm', 'self harm', 'mencederakan diri', 'bunuh diri', 'suicide',
  'demam tinggi', 'high fever',
  'suhu tinggi', 'high temperature',
  'sejuk menggigil', 'cold shivering', 'menggigil', 'shivering',
  'lemas', 'drowning', 'tenggelam',
  'tercekik', 'choking', 'tersedak',
  'keracunan', 'poisoning', 'makan racun', 'telan racun'
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const Mimi: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { chatHistory } = useApp();
  const { sendMessage, isLoading, profile, hasCredits } = useMimiChat();
  
  const [messages, setMessages] = useState<Message[]>(() => {
    if (chatHistory.length === 0) {
      return [{
        id: 'greeting',
        role: 'assistant' as const,
        content: t('mimi.greeting'),
      }];
    }
    return chatHistory.map(m => ({
      id: m.id,
      role: m.role,
      content: m.content,
    }));
  });
  
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Detect if any message contains emergency keywords
  const hasEmergencyKeyword = useMemo(() => {
    const allContent = messages.map(m => m.content.toLowerCase()).join(' ');
    return EMERGENCY_KEYWORDS.some(keyword => allContent.includes(keyword.toLowerCase()));
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (content: string) => {
    if (!content.trim() || !hasCredits || isLoading) return;

    const userInput = content.trim();
    setInputValue('');

    // Add user message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userInput,
    };
    setMessages(prev => [...prev, userMessage]);

    // Create placeholder for assistant message
    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
    }]);

    // Stream the response
    await sendMessage(
      userInput,
      messages,
      // onDelta - update the assistant message with each chunk
      (delta) => {
        setMessages(prev => 
          prev.map(m => 
            m.id === assistantId 
              ? { ...m, content: m.content + delta }
              : m
          )
        );
      },
      // onComplete
      () => {
        // Response is complete, nothing extra needed
      }
    );
  };

  // Function to render message content with clickable game links
  const renderMessageWithGameLinks = (content: string) => {
    const gamePatterns = [
      { pattern: /Breathing Bubble|Gelembung Pernafasan/gi, path: '/games/breathing-bubble', label: 'Breathing Bubble' },
      { pattern: /Calm Waves|Ombak Tenang/gi, path: '/games/calm-waves', label: 'Calm Waves' },
      { pattern: /Color Match|Padanan Warna/gi, path: '/games/color-match', label: 'Color Match' },
    ];

    let result: (string | JSX.Element)[] = [content];

    gamePatterns.forEach(({ pattern, path, label }) => {
      result = result.flatMap((part, partIndex) => {
        if (typeof part !== 'string') return [part];
        
        const segments: (string | JSX.Element)[] = [];
        let lastIndex = 0;
        let match;
        
        const regex = new RegExp(pattern.source, pattern.flags);
        while ((match = regex.exec(part)) !== null) {
          if (match.index > lastIndex) {
            segments.push(part.slice(lastIndex, match.index));
          }
          segments.push(
            <Link
              key={`${partIndex}-${match.index}`}
              to={path}
              className="inline-flex items-center gap-1 text-primary font-medium hover:underline bg-primary/10 px-2 py-0.5 rounded-full"
            >
              <Gamepad2 className="w-3 h-3" />
              {match[0]}
            </Link>
          );
          lastIndex = regex.lastIndex;
        }
        
        if (lastIndex < part.length) {
          segments.push(part.slice(lastIndex));
        }
        
        return segments.length > 0 ? segments : [part];
      });
    });

    return <>{result}</>;
  };

  const quickActions = [
    { labelKey: 'mimi.tantrum', icon: '😭', action: () => handleSend(t('mimi.tantrum')) },
    { labelKey: 'mimi.feeding', icon: '🍽️', action: () => handleSend(t('mimi.feeding')) },
    { labelKey: 'mimi.sleep', icon: '😴', action: () => handleSend(t('mimi.sleep')) },
    { labelKey: 'mimi.sensory', icon: '⚠️', action: () => handleSend(t('mimi.sensory')) },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20 animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <MimiAvatar size="md" isTyping={isLoading} />
          <div>
            <h1 className="font-bold text-lg text-foreground">{t('mimi.title')}</h1>
            <p className="text-xs text-muted-foreground">{t('mimi.subtitle')}</p>
          </div>
          {profile.subscription === 'free' && (
            <div className="ml-auto flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-full">
              <span className="text-xs font-medium text-primary">
                {profile.dailyCredits}/{profile.maxDailyCredits}
              </span>
            </div>
          )}
          {profile.subscription === 'basic' && (
            <div className="ml-auto flex items-center gap-1 bg-secondary/50 px-2 py-1 rounded-full">
              <span className="text-xs font-medium text-secondary-foreground">
                {profile.dailyCredits}/{profile.maxDailyCredits}
              </span>
            </div>
          )}
          {profile.subscription === 'expert' && (
            <div className="ml-auto flex items-center gap-1 bg-primary/20 px-2 py-1 rounded-full">
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="text-xs font-medium text-primary">
                {language === 'bm' ? 'Tanpa Had' : 'Unlimited'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Safety Banner - Autism-friendly soft colors */}
      {hasEmergencyKeyword && (
        <div className="mx-4 mt-2 animate-fade-in">
          <Card className="border-amber-400/60 bg-amber-50/90 dark:bg-amber-950/30 dark:border-amber-500/40 shadow-md">
            <CardContent className="p-4 space-y-4">
              {/* Section 1: Safety Warning Header */}
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-base">
                <ShieldAlert className="w-5 h-5" />
                <span>🚨 {language === 'bm' ? 'PERINGATAN KESELAMATAN' : 'SAFETY WARNING'}</span>
              </div>
              
              {/* Section 2: Disclaimer */}
              <div className="bg-amber-100/50 dark:bg-amber-900/20 rounded-lg p-3 border border-amber-200/50 dark:border-amber-700/30">
                <p className="text-sm text-amber-800 dark:text-amber-300 font-medium leading-relaxed">
                  {language === 'bm' 
                    ? 'Mimi bukan pengganti doktor dan tidak memberikan diagnosis perubatan.' 
                    : 'Mimi is not a replacement for a doctor and does not provide medical diagnosis.'}
                </p>
              </div>
              
              {/* Section 3: Immediate Action */}
              <div className="space-y-2">
                <div className="flex items-start gap-3 text-foreground">
                  <Phone className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold leading-relaxed">
                    {language === 'bm' 
                      ? 'Dalam kecemasan, hubungi 999 SEKARANG atau bawa anak ke hospital/klinik terdekat.' 
                      : 'In emergency, call 999 NOW or take your child to the nearest hospital/clinic.'}
                  </p>
                </div>
                
                <div className="flex items-start gap-3 text-foreground">
                  <Building2 className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed">
                    {language === 'bm' 
                      ? 'Bawa ke klinik atau hospital berdekatan sekarang.' 
                      : 'Take to the nearest clinic or hospital now.'}
                  </p>
                </div>
              </div>

              {/* Call Button - Softer styling */}
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full bg-amber-500 hover:bg-amber-600 text-white border-amber-500 hover:border-amber-600 font-semibold"
                onClick={() => window.open('tel:999')}
              >
                <Phone className="w-4 h-4 mr-2" />
                {language === 'bm' ? 'Hubungi 999' : 'Call 999'}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={cn(
              "flex gap-2 animate-slide-up",
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {message.role === 'assistant' && (
              <MimiAvatar size="sm" className="flex-shrink-0 mt-1" />
            )}
            <Card
              variant={message.role === 'user' ? 'default' : 'mimi'}
              className={cn(
                "max-w-[85%]",
                message.role === 'user' && "bg-primary text-primary-foreground"
              )}
            >
              <CardContent className="p-3">
                {message.content ? (
                  <div className="text-sm whitespace-pre-wrap leading-relaxed">
                    {renderMessageWithGameLinks(message.content)}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('mimi.typing')}</p>
                )}
              </CardContent>
            </Card>
          </div>
        ))}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length <= 2 && hasCredits && !isLoading && (
        <div className="px-4 pb-3">
          <p className="text-xs text-muted-foreground mb-2">{t('mimi.quickActions')}</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(({ labelKey, icon, action }) => (
              <Button
                key={labelKey}
                variant="emoji"
                size="lg"
                className="text-base gap-3 justify-start px-5"
                onClick={action}
              >
                <span className="text-xl">{icon}</span>
                {t(labelKey)}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* No Credits Warning */}
      {!hasCredits && (
        <Card variant="outline" className="mx-4 mb-3 border-destructive/30 bg-destructive/5">
          <CardContent className="p-3 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-destructive">{t('mimi.noCredits')}</p>
              <p className="text-xs text-muted-foreground">{t('mimi.upgrade')}</p>
            </div>
            <Button variant="mimi" size="sm" onClick={() => navigate('/subscription')}>
              {t('sub.upgrade')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Input */}
      <div className="sticky bottom-16 px-4 pb-4 pt-2 glass border-t border-border/50">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t('mimi.placeholder')}
            disabled={!hasCredits || isLoading}
            className="flex-1 bg-card/80 border-border/50"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(inputValue);
              }
            }}
          />
          <Button
            variant="mimi"
            size="icon"
            onClick={() => handleSend(inputValue)}
            disabled={!inputValue.trim() || !hasCredits || isLoading}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Mimi;
