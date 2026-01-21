import { useState, useCallback } from 'react';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useGeolocation } from '@/contexts/GeolocationContext';
import { getEmergencyNumber } from '@/lib/emergency';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mimi-chat`;

export const useMimiChat = () => {
  const { profile, hasCredits, useCredit } = useFirestoreProfile();
  const { activeChild, hasActiveChild } = useActiveChild();
  const { addMessage } = useApp();
  const { language } = useLanguage();
  const { user: authUser } = useAuth();
  const { country } = useGeolocation();
  const [isLoading, setIsLoading] = useState(false);

  // Check if credit reminder was shown today
  const getCreditReminderShownToday = (): boolean => {
    const stored = localStorage.getItem('mimi-credit-reminder-date');
    const today = new Date().toDateString();
    return stored === today;
  };

  // Mark credit reminder as shown today
  const setCreditReminderShownToday = () => {
    localStorage.setItem('mimi-credit-reminder-date', new Date().toDateString());
  };

  const sendMessage = useCallback(async (
    userInput: string,
    messages: Message[],
    onDelta: (delta: string) => void,
    onComplete: (fullResponse: string) => void
  ) => {
    if (!userInput.trim()) return;

    // Expert users bypass credit checks entirely
    const isExpert = profile.subscription === 'expert';

    // Check credits on frontend first (skip for Expert)
    if (!isExpert && !hasCredits) {
      const noCreditsMsg = language === 'bm'
        ? 'Kredit harian anda telah habis. Sila naik taraf untuk terus bersembang.'
        : 'Your daily credits have run out. Please upgrade to continue chatting.';
      toast.error(noCreditsMsg);
      return;
    }

    // Use credit from Firestore (skip for Expert)
    if (!isExpert) {
      const creditUsed = await useCredit();
      if (!creditUsed) {
        toast.error(language === 'bm'
          ? 'Gagal menggunakan kredit. Sila cuba lagi.'
          : 'Failed to use credit. Please try again.');
        return;
      }
    }
    setIsLoading(true);

    // Check if we should show credit reminder (only once per day, not for Expert)
    const creditReminderShownToday = isExpert ? true : getCreditReminderShownToday();
    const shouldTrackReminder = !isExpert && profile.dailyCredits <= 3 && !creditReminderShownToday;

    // Prepare messages for API (only role and content)
    const apiMessages = messages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Add the new user message
    apiMessages.push({ role: 'user', content: userInput.trim() });

    // Build user context from ActiveChild context (single source of truth)
    // Include country for emergency number mapping (does NOT affect billing)
    const emergencyNumber = getEmergencyNumber(country);
    const userContext = {
      subscription: profile.subscription,
      credits: profile.dailyCredits,
      childName: activeChild?.name || '',
      childAge: activeChild?.age || 0,
      sensoryPreferences: activeChild?.sensoryPreferences || '',
      triggers: activeChild?.triggers || '',
      calmingStrategies: activeChild?.calmingStrategies || '',
      mainConcern: undefined, // Can be added to user profile later
      language: language,
      creditReminderShownToday: creditReminderShownToday,
      hasActiveChild: hasActiveChild,
      // Emergency context (separate from billing/pricing)
      countryCode: country || 'MY',
      emergencyNumber: emergencyNumber,
    };

    let assistantResponse = '';

    try {
      // Get Firebase ID token for server-side authentication
      const idToken = authUser ? await authUser.getIdToken() : null;
      
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: idToken ? `Bearer ${idToken}` : `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ 
          messages: apiMessages,
          userContext
        }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        
        if (resp.status === 429) {
          toast.error(language === 'bm' 
            ? 'Terlalu banyak permintaan. Sila tunggu sebentar.' 
            : 'Rate limit exceeded. Please wait a moment and try again.');
        } else if (resp.status === 402) {
          // Handle no credits response from backend
          toast.error(errorData.message || (language === 'bm'
            ? 'Kredit habis. Sila naik taraf.'
            : 'Credits depleted. Please upgrade.'));
        } else {
          toast.error(errorData.error || (language === 'bm'
            ? 'Gagal mendapat respons dari Mimi'
            : 'Failed to get response from Mimi'));
        }
        
        setIsLoading(false);
        return;
      }

      if (!resp.body) {
        throw new Error("No response body");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        
        textBuffer += decoder.decode(value, { stream: true });

        // Process line-by-line as data arrives
        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantResponse += content;
              onDelta(content);
            }
          } catch {
            // Incomplete JSON, put it back and wait for more data
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Final flush
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantResponse += content;
              onDelta(content);
            }
          } catch { /* ignore */ }
        }
      }

      // Mark credit reminder as shown if applicable
      if (shouldTrackReminder) {
        setCreditReminderShownToday();
      }

      // Save to chat history
      addMessage({ role: 'user', content: userInput.trim() });
      addMessage({ role: 'assistant', content: assistantResponse });
      
      onComplete(assistantResponse);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error(language === 'bm'
        ? 'Gagal berhubung dengan Mimi. Sila cuba lagi.'
        : 'Failed to connect to Mimi. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [hasCredits, useCredit, profile, language, addMessage, activeChild, hasActiveChild, authUser, country]);

  return { sendMessage, isLoading, profile, hasCredits };
};
