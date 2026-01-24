import React from 'react';
import { Leaf, Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface VideoEndMessageProps {
  language: 'en' | 'bm';
  suggestedActivity?: string;
  onClose: () => void;
}

const VideoEndMessage: React.FC<VideoEndMessageProps> = ({
  language,
  suggestedActivity,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-pastel-mint/90 to-pastel-sky/90 backdrop-blur-lg flex items-center justify-center p-6 animate-fade-in">
      <Card className="max-w-sm w-full p-8 text-center space-y-6 bg-white/95 rounded-3xl border-0 shadow-elevated">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-pastel-mint to-pastel-sky flex items-center justify-center shadow-soft">
          <Leaf className="w-10 h-10 text-primary" />
        </div>
        
        {/* Message */}
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-foreground">
            {language === 'bm' ? 'Bagus! 🌟' : 'Good job! 🌟'}
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {language === 'bm' 
              ? 'Masa untuk berehat sebentar.'
              : 'Time for a short break.'}
          </p>
        </div>

        {/* Suggested activity */}
        {suggestedActivity ? (
          <div className="p-4 rounded-2xl bg-gradient-to-br from-pastel-lavender/30 to-pastel-peach/30 border border-pastel-lavender/50">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {language === 'bm' ? 'Cuba ini!' : 'Try this!'}
              </span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">{suggestedActivity}</p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-accent/30">
            <div className="flex items-center justify-center gap-2">
              <Heart className="w-4 h-4 text-destructive" />
              <span className="text-sm text-muted-foreground">
                {language === 'bm' 
                  ? 'Minum air atau gerakkan badan!'
                  : 'Have some water or stretch!'}
              </span>
            </div>
          </div>
        )}

        {/* Continue button */}
        <Button
          variant="mimi"
          size="lg"
          onClick={onClose}
          className="w-full rounded-2xl text-lg py-6"
        >
          {language === 'bm' ? 'Okay! 💕' : 'Okay! 💕'}
        </Button>
        
        {/* Gentle reminder */}
        <p className="text-xs text-muted-foreground">
          🌿 {language === 'bm' 
            ? 'Rehat baik untuk minda dan badan.'
            : 'Breaks are good for your mind and body.'}
        </p>
      </Card>
    </div>
  );
};

export default VideoEndMessage;
