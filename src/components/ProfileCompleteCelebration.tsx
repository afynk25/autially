import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Heart, Star, PartyPopper } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface ProfileCompleteCelebrationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childName: string;
}

// Confetti particle component
const ConfettiParticle: React.FC<{ delay: number; color: string; left: number }> = ({ delay, color, left }) => (
  <div
    className="absolute w-3 h-3 rounded-full animate-confetti-fall"
    style={{
      left: `${left}%`,
      backgroundColor: color,
      animationDelay: `${delay}ms`,
      top: '-10px',
    }}
  />
);

// Floating icon component
const FloatingIcon: React.FC<{ icon: React.ReactNode; delay: number; left: number }> = ({ icon, delay, left }) => (
  <div
    className="absolute text-2xl animate-float-up opacity-0"
    style={{
      left: `${left}%`,
      animationDelay: `${delay}ms`,
      bottom: '20%',
    }}
  >
    {icon}
  </div>
);

const ProfileCompleteCelebration: React.FC<ProfileCompleteCelebrationProps> = ({
  open,
  onOpenChange,
  childName,
}) => {
  const { language } = useLanguage();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (open) {
      // Delay content appearance for dramatic effect
      const timer = setTimeout(() => setShowContent(true), 300);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [open]);

  const confettiColors = [
    'hsl(var(--primary))',
    'hsl(var(--pastel-mint))',
    'hsl(var(--pastel-peach))',
    'hsl(var(--pastel-sky))',
    'hsl(var(--pastel-lavender))',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm border-none bg-gradient-to-b from-pastel-mint/95 to-background overflow-hidden">
        {/* Confetti particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <ConfettiParticle
              key={i}
              delay={i * 100}
              color={confettiColors[i % confettiColors.length]}
              left={Math.random() * 100}
            />
          ))}
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingIcon icon="🎉" delay={200} left={15} />
          <FloatingIcon icon="⭐" delay={400} left={35} />
          <FloatingIcon icon="💚" delay={600} left={55} />
          <FloatingIcon icon="✨" delay={800} left={75} />
          <FloatingIcon icon="🌟" delay={1000} left={85} />
        </div>

        {/* Main content */}
        <div className={cn(
          "relative z-10 text-center py-6 transition-all duration-500",
          showContent ? "opacity-100 scale-100" : "opacity-0 scale-90"
        )}>
          {/* Celebration icon */}
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse" />
            <div className="absolute inset-2 bg-primary/30 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <PartyPopper className="w-12 h-12 text-primary animate-bounce" />
            </div>
            {/* Sparkle decorations */}
            <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-amber-400 animate-pulse" />
            <Star className="absolute -bottom-1 -left-1 w-4 h-4 text-amber-400 animate-pulse" style={{ animationDelay: '300ms' }} />
            <Heart className="absolute top-0 -left-2 w-4 h-4 text-rose-400 animate-pulse" style={{ animationDelay: '500ms' }} />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {language === 'bm' ? 'Tahniah! 🎊' : 'Congratulations! 🎊'}
          </h2>

          {/* Personalized message */}
          <p className="text-muted-foreground mb-4 text-sm leading-relaxed px-4">
            {language === 'bm' 
              ? `Profil ${childName || 'anak'} telah lengkap! Kini anda boleh mengakses semua ciri Autially.`
              : `${childName || 'Your child'}'s profile is complete! You can now access all Autially features.`}
          </p>

          {/* Feature unlock badges */}
          <div className="flex flex-wrap justify-center gap-2 mb-6 px-4">
            <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full text-xs font-medium text-primary">
              <Sparkles className="w-3 h-3" />
              {language === 'bm' ? 'Mimi AI' : 'Mimi AI'}
            </div>
            <div className="flex items-center gap-1.5 bg-pastel-sky/30 px-3 py-1.5 rounded-full text-xs font-medium text-sky-700 dark:text-sky-300">
              <Star className="w-3 h-3" />
              {language === 'bm' ? 'Video Terpilih' : 'Curated Videos'}
            </div>
            <div className="flex items-center gap-1.5 bg-pastel-peach/30 px-3 py-1.5 rounded-full text-xs font-medium text-orange-700 dark:text-orange-300">
              <Heart className="w-3 h-3" />
              {language === 'bm' ? 'Sokongan Peribadi' : 'Personalized Support'}
            </div>
          </div>

          {/* CTA Button */}
          <Button
            onClick={() => onOpenChange(false)}
            variant="mimi"
            size="lg"
            className="w-full max-w-[200px] rounded-xl font-semibold"
          >
            {language === 'bm' ? 'Mula Sekarang!' : 'Get Started!'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileCompleteCelebration;
