import { useState, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mimi-chat`;

export const useMimiChat = () => {
  const { user, useCredit, hasCredits, addMessage } = useApp();
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (
    userInput: string,
    messages: Message[],
    onDelta: (delta: string) => void,
    onComplete: (fullResponse: string) => void
  ) => {
    if (!userInput.trim() || !hasCredits) return;

    // Use credit
    useCredit();
    setIsLoading(true);

    // Prepare messages for API (only role and content)
    const apiMessages = messages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // Add the new user message
    apiMessages.push({ role: 'user', content: userInput.trim() });

    let assistantResponse = '';

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ 
          messages: apiMessages,
          subscription: user.subscription 
        }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        
        if (resp.status === 429) {
          toast.error('Rate limit exceeded. Please wait a moment and try again.');
        } else if (resp.status === 402) {
          toast.error('AI credits depleted. Please contact support.');
        } else {
          toast.error(errorData.error || 'Failed to get response from Mimi');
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

      // Save to chat history
      addMessage({ role: 'user', content: userInput.trim() });
      addMessage({ role: 'assistant', content: assistantResponse });
      
      onComplete(assistantResponse);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error('Failed to connect to Mimi. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [hasCredits, useCredit, user.subscription, addMessage]);

  return { sendMessage, isLoading };
};
