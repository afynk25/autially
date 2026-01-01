import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Zap, Utensils, Moon, Sparkles, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

// Simulated AI responses (placeholder for real AI integration)
const getAIResponse = (message: string, language: 'bm' | 'en'): string => {
  const responses = {
    tantrum: {
      bm: `Saya faham betapa susahnya ini. 💚 Cuba langkah-langkah ini:

1. **Pastikan keselamatan** - Pastikan anak anda selamat dan tiada objek berbahaya berdekatan.

2. **Kekalkan ketenangan** - Tarik nafas dalam. Ketenangan anda akan membantu menenangkan mereka.

3. **Kurangkan rangsangan** - Redupkan lampu, matikan bunyi bising jika boleh.

Ingat: Tantrum akan berlalu. Anda sedang melakukan yang terbaik. 🌿`,
      en: `I understand how difficult this is. 💚 Try these steps:

1. **Ensure safety** - Make sure your child is safe and there are no dangerous objects nearby.

2. **Stay calm** - Take deep breaths. Your calm will help them calm down.

3. **Reduce stimulation** - Dim lights, turn off loud noises if possible.

Remember: The tantrum will pass. You're doing your best. 🌿`
    },
    feeding: {
      bm: `Masalah makan memang mencabar. Mari kita hadapi bersama. 💚

1. **Jangan paksa** - Tekanan boleh meningkatkan keengganan.

2. **Persekitaran tenang** - Kurangkan gangguan semasa makan.

3. **Pilihan terhad** - Tawarkan 2-3 pilihan sahaja, bukan terlalu banyak.

4. **Tekstur & suhu** - Perhatikan keutamaan sensori anak anda.

Setiap langkah kecil adalah kemajuan. 🌿`,
      en: `Feeding issues are challenging. Let's work through this together. 💚

1. **Don't force** - Pressure can increase food refusal.

2. **Calm environment** - Reduce distractions during meals.

3. **Limited choices** - Offer 2-3 options only, not too many.

4. **Texture & temperature** - Notice your child's sensory preferences.

Every small step is progress. 🌿`
    },
    sleep: {
      bm: `Masalah tidur boleh meletihkan semua orang. Saya di sini untuk anda. 💚

1. **Rutin konsisten** - Aktiviti sama setiap malam membantu memberi isyarat tidur.

2. **Persekitaran tidur** - Bilik gelap, suhu selesa, bunyi putih jika perlu.

3. **Had skrin** - Tiada skrin 1-2 jam sebelum tidur.

4. **Aktiviti menenangkan** - Buku, muzik lembut, atau urutan ringan.

Jaga diri anda juga - rehat anda penting. 🌿`,
      en: `Sleep issues can exhaust everyone. I'm here for you. 💚

1. **Consistent routine** - Same activities each night help signal sleep time.

2. **Sleep environment** - Dark room, comfortable temperature, white noise if needed.

3. **Screen limits** - No screens 1-2 hours before bed.

4. **Calming activities** - Books, soft music, or gentle massage.

Take care of yourself too - your rest matters. 🌿`
    },
    sensory: {
      bm: `Isu sensori boleh mempengaruhi hari dengan cara yang berbeza. 💚

1. **Kenalpasti pencetus** - Perhatikan apa yang mencetuskan reaksi.

2. **Sediakan alat bantu** - Fon penyekat bunyi, mainan tekanan, dsb.

3. **Ruang selamat** - Sediakan tempat tenang untuk menenangkan diri.

4. **Pendekatan perlahan** - Perkenalkan perkara baru secara beransur-ansur.

Anda mengenali anak anda dengan baik. Percaya naluri anda. 🌿`,
      en: `Sensory issues can affect the day in different ways. 💚

1. **Identify triggers** - Notice what causes reactions.

2. **Provide tools** - Noise-canceling headphones, stress toys, etc.

3. **Safe space** - Create a quiet place to self-regulate.

4. **Gradual approach** - Introduce new things slowly.

You know your child best. Trust your instincts. 🌿`
    },
    default: {
      bm: `Terima kasih kerana berkongsi dengan saya. 💚 Saya di sini untuk mendengar dan menyokong anda.

Boleh anda ceritakan lebih lanjut tentang apa yang berlaku? Saya akan cuba memberikan panduan yang berguna.

Ingat: Anda tidak bersendirian dalam perjalanan ini. 🌿`,
      en: `Thank you for sharing with me. 💚 I'm here to listen and support you.

Could you tell me more about what's happening? I'll try to provide helpful guidance.

Remember: You're not alone in this journey. 🌿`
    }
  };

  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('tantrum') || lowerMessage.includes('marah') || lowerMessage.includes('menangis')) {
    return responses.tantrum[language];
  } else if (lowerMessage.includes('makan') || lowerMessage.includes('food') || lowerMessage.includes('eat') || lowerMessage.includes('feeding')) {
    return responses.feeding[language];
  } else if (lowerMessage.includes('tidur') || lowerMessage.includes('sleep') || lowerMessage.includes('night') || lowerMessage.includes('malam')) {
    return responses.sleep[language];
  } else if (lowerMessage.includes('sensori') || lowerMessage.includes('sensory') || lowerMessage.includes('bunyi') || lowerMessage.includes('noise') || lowerMessage.includes('sentuh')) {
    return responses.sensory[language];
  }
  
  return responses.default[language];
};

const Mimi: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, chatHistory, addMessage, useCredit, hasCredits } = useApp();
  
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
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (content: string) => {
    if (!content.trim() || !hasCredits) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
    };
    setMessages(prev => [...prev, userMessage]);
    addMessage({ role: 'user', content: content.trim() });
    setInputValue('');
    
    // Use credit
    useCredit();
    
    // Show typing indicator
    setIsTyping(true);
    
    // Simulate AI response delay
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
    
    // Get AI response
    const aiResponse = getAIResponse(content, language);
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: aiResponse,
    };
    
    setIsTyping(false);
    setMessages(prev => [...prev, assistantMessage]);
    addMessage({ role: 'assistant', content: aiResponse });
  };

  const quickActions = [
    { labelKey: 'mimi.tantrum', icon: Zap, action: () => handleSend(t('mimi.tantrum')) },
    { labelKey: 'mimi.feeding', icon: Utensils, action: () => handleSend(t('mimi.feeding')) },
    { labelKey: 'mimi.sleep', icon: Moon, action: () => handleSend(t('mimi.sleep')) },
    { labelKey: 'mimi.sensory', icon: Sparkles, action: () => handleSend(t('mimi.sensory')) },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20 animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <MimiAvatar size="md" isTyping={isTyping} />
          <div>
            <h1 className="font-bold text-lg text-foreground">{t('mimi.title')}</h1>
            <p className="text-xs text-muted-foreground">{t('mimi.subtitle')}</p>
          </div>
          {user.subscription === 'free' && (
            <div className="ml-auto flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-full">
              <span className="text-xs font-medium text-primary">
                {user.dailyCredits}/{user.maxDailyCredits}
              </span>
            </div>
          )}
        </div>
      </div>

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
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {message.content}
                </p>
              </CardContent>
            </Card>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-2 animate-fade-in">
            <MimiAvatar size="sm" isTyping className="flex-shrink-0 mt-1" />
            <Card variant="glass" className="max-w-[85%]">
              <CardContent className="p-3">
                <p className="text-sm text-muted-foreground">{t('mimi.typing')}</p>
              </CardContent>
            </Card>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      {messages.length <= 2 && hasCredits && (
        <div className="px-4 pb-3">
          <p className="text-xs text-muted-foreground mb-2">{t('mimi.quickActions')}</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(({ labelKey, icon: Icon, action }) => (
              <Button
                key={labelKey}
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={action}
              >
                <Icon className="w-3 h-3 mr-1" />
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
            disabled={!hasCredits}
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
            disabled={!inputValue.trim() || !hasCredits}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Mimi;
