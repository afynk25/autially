import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, Zap, Utensils, Moon, Sparkles, AlertCircle, Gamepad2, Phone, Building2, ShieldAlert, Image, Video, Loader2, UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MimiAvatar from '@/components/MimiAvatar';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import UpgradeToExpertPlusModal from '@/components/UpgradeToExpertPlusModal';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useGeolocation } from '@/contexts/GeolocationContext';
import { useMimiChat } from '@/hooks/useMimiChat';
import { useMimiAccess } from '@/hooks/useMimiAccess';
import { isUnlimitedPlan, shouldShowCredits, getUnlimitedLabel, getPlanCapabilities } from '@/lib/subscription';
import { getEmergencyInfo } from '@/lib/emergency';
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
  const { country } = useGeolocation();
  const { sendMessage, isLoading, profile, hasCredits } = useMimiChat();
  
  // Database-first access check - bypasses local state/cache
  const { 
    isLoading: accessLoading, 
    hasChildProfile, 
    canAccessMimi,
    error: accessError 
  } = useMimiAccess();
  
  // Get emergency info based on user's country
  const emergencyInfo = useMemo(() => getEmergencyInfo(country), [country]);
  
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
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeModalTrigger, setUpgradeModalTrigger] = useState<'image' | 'video' | 'analysis'>('analysis');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get plan capabilities
  const planCapabilities = useMemo(() => getPlanCapabilities(profile.subscription), [profile.subscription]);
  const isExpertPlan = profile.subscription === 'expert';
  const canUploadImage = planCapabilities.imageUpload;
  const canUploadVideo = planCapabilities.videoUpload;

  // Deep analysis keywords that trigger upgrade modal for Expert users
  const DEEP_ANALYSIS_KEYWORDS = [
    'analisis', 'analyze', 'analysis', 'mendalam', 'deep', 'detailed',
    'kenapa', 'why does', 'sebab apa', 'punca', 'cause',
    'diagnose', 'diagnosis', 'pattern', 'corak tingkah laku',
    'assessment', 'penilaian', 'evaluate', 'nilai'
  ];

  // Check if message requests deep analysis
  const requestsDeepAnalysis = (content: string): boolean => {
    if (!isExpertPlan) return false;
    const lowerContent = content.toLowerCase();
    return DEEP_ANALYSIS_KEYWORDS.some(keyword => lowerContent.includes(keyword.toLowerCase()));
  };

  // Handle media upload attempt
  const handleImageUpload = () => {
    if (!canUploadImage) {
      setUpgradeModalTrigger('image');
      setShowUpgradeModal(true);
      return;
    }
    // TODO: Implement actual image upload for Expert Plus
  };

  const handleVideoUpload = () => {
    if (!canUploadVideo) {
      setUpgradeModalTrigger('video');
      setShowUpgradeModal(true);
      return;
    }
    // TODO: Implement actual video upload for Expert Plus
  };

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

    // Check if Expert user is requesting deep analysis
    if (requestsDeepAnalysis(userInput)) {
      setUpgradeModalTrigger('analysis');
      setShowUpgradeModal(true);
      return;
    }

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

  // Loading state while checking database access
  if (accessLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pastel-mint/20 via-background to-background pb-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground text-sm">
          {language === 'bm' ? 'Menyemak akses...' : 'Checking access...'}
        </p>
      </div>
    );
  }

  // Access blocked - no child profile found in database
  if (!canAccessMimi) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pastel-mint/20 via-background to-background pb-20 px-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
            <UserPlus className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            {language === 'bm' ? 'Profil Anak Diperlukan' : 'Child Profile Required'}
          </h2>
          <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
            {language === 'bm' 
              ? 'Sila lengkapkan profil anak anda untuk mengakses Mimi AI. Ini membantu Mimi memberikan sokongan yang lebih bermakna.'
              : 'Please complete your child\'s profile to access Mimi AI. This helps Mimi provide more meaningful support.'}
          </p>
          <Button onClick={() => navigate('/profile')} className="rounded-xl gap-2">
            <UserPlus className="w-4 h-4" />
            {language === 'bm' ? 'Lengkapkan Profil' : 'Complete Profile'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 animate-fade-in bg-gradient-to-b from-pastel-mint/20 via-background to-background">
      {/* Onboarding Tooltip */}
      <OnboardingTooltip screen="mimi" position="top" />
      {/* Trust Banner */}
      <div className="bg-pastel-mint/30 border-b border-pastel-mint/40 px-4 py-2">
        <div className="flex items-center justify-center gap-2 text-xs text-sage-dark">
          <span className="text-sm">🛡️</span>
          <span className="font-medium">
            {language === 'bm' ? 'Keselamatan Anak Diutamakan' : 'Child Safety First'}
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <MimiAvatar size="md" isTyping={isLoading} />
          <div>
            <h1 className="font-bold text-lg text-foreground">{t('mimi.title')}</h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Rakan sokongan anda yang memahami' : 'Your supportive companion'}
            </p>
          </div>
          {/* Subscription status indicator - Credits for limited plans, badge for unlimited */}
          {isUnlimitedPlan(profile.subscription) ? (
            <div className="ml-auto flex items-center gap-1 bg-pastel-mint/50 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3 h-3 text-sage-dark" />
              <span className="text-xs font-medium text-sage-dark">
                {getUnlimitedLabel(language).primary}
              </span>
            </div>
          ) : shouldShowCredits(profile.subscription) && (
            <div className="ml-auto flex items-center gap-1 bg-pastel-mint/40 px-2.5 py-1 rounded-full">
              <span className="text-xs font-medium text-sage-dark">
                {profile.dailyCredits}/{profile.maxDailyCredits}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Safety Banner - Gentle, reassuring tone with dynamic emergency number */}
      {hasEmergencyKeyword && (
        <div className="mx-4 mt-3 animate-fade-in">
          <Card className="border-orange-200/60 bg-gradient-to-br from-orange-50/95 to-amber-50/90 dark:from-orange-950/40 dark:to-amber-950/30 dark:border-orange-500/30 shadow-sm rounded-2xl">
            <CardContent className="p-4 space-y-4">
              {/* Reassuring Header */}
              <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold text-sm">
                    {language === 'bm' ? 'Langkah Keselamatan' : 'Safety Steps'}
                  </span>
                  <p className="text-xs text-orange-600 dark:text-orange-500">
                    {language === 'bm' ? 'Anda bertindak pantas — itu bagus.' : "You're acting quickly — that's good."}
                  </p>
                </div>
              </div>
              
              {/* Primary Emergency Call Button - Prominent but calm */}
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full bg-orange-500/90 hover:bg-orange-600 text-white border-none font-semibold rounded-xl py-6 text-base shadow-md"
                onClick={() => window.open(emergencyInfo.telLink)}
              >
                <Phone className="w-5 h-5 mr-2" />
                {language === 'bm' ? `📞 Hubungi Kecemasan Sekarang (${emergencyInfo.number})` : `📞 Call Emergency Now (${emergencyInfo.number})`}
              </Button>
              
              {/* Reassurance text below button */}
              <p className="text-center text-xs text-orange-600 dark:text-orange-400">
                {language === 'bm' 
                  ? 'Mimi akan bantu sementara bantuan dalam perjalanan.' 
                  : 'Mimi will guide you safely while help is on the way.'}
              </p>
              
              {/* Disclaimer - Friendly */}
              <div className="bg-white/60 dark:bg-orange-900/20 rounded-xl p-3 border border-orange-200/40 dark:border-orange-700/30">
                <p className="text-sm text-orange-800 dark:text-orange-300 leading-relaxed">
                  {language === 'bm' 
                    ? 'Mimi ialah rakan sokongan, bukan pengganti doktor. Sila ikut arahan daripada profesional kecemasan di telefon.' 
                    : 'Mimi is a support companion, not a replacement for a doctor. Please follow instructions from emergency professionals on the phone.'}
                </p>
              </div>
              
              {/* Action Steps - Calm */}
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 text-foreground">
                  <div className="w-7 h-7 rounded-full bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <p className="text-sm leading-relaxed">
                    {language === 'bm' 
                      ? `Hubungi ${emergencyInfo.number} dan nyatakan kecemasan melibatkan kanak-kanak.` 
                      : `Call ${emergencyInfo.number} and state that the emergency involves a child.`}
                  </p>
                </div>
                
                <div className="flex items-start gap-3 text-foreground">
                  <div className="w-7 h-7 rounded-full bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Building2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {language === 'bm' 
                      ? 'Bantuan profesional adalah langkah seterusnya yang paling selamat.' 
                      : 'Professional help is the safest next step.'}
                  </p>
                </div>
              </div>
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
        <div className="flex gap-2 items-center">
          {/* Media upload buttons */}
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleImageUpload}
              disabled={!hasCredits || isLoading}
              className={cn(
                "h-9 w-9",
                !canUploadImage && "opacity-60"
              )}
              title={language === 'bm' ? 'Muat naik gambar' : 'Upload image'}
            >
              <Image className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleVideoUpload}
              disabled={!hasCredits || isLoading}
              className={cn(
                "h-9 w-9",
                !canUploadVideo && "opacity-60"
              )}
              title={language === 'bm' ? 'Muat naik video' : 'Upload video'}
            >
              <Video className="w-4 h-4" />
            </Button>
          </div>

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

      {/* Upgrade Modal */}
      <UpgradeToExpertPlusModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
        triggerType={upgradeModalTrigger}
      />
    </div>
  );
};

export default Mimi;
