import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { useCalmMode } from '@/contexts/CalmModeContext';

interface MimiAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isTyping?: boolean;
  mood?: 'happy' | 'thinking' | 'calm' | 'excited' | 'waving';
  className?: string;
  animated?: boolean;
}

const sizeClasses = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

const MimiAvatar = forwardRef<HTMLDivElement, MimiAvatarProps>(({ 
  size = 'md', 
  isTyping = false,
  mood = 'happy',
  className,
  animated = false
}, ref) => {
  const { isCalmMode } = useCalmMode();
  
  // Mimi's expressions based on mood
  const getSmilePath = () => {
    switch (mood) {
      case 'thinking':
        return "M 35 62 Q 50 60 65 62"; // Slight neutral
      case 'excited':
      case 'waving':
        return "M 32 58 Q 50 78 68 58"; // Big smile
      case 'calm':
        return "M 38 60 Q 50 68 62 60"; // Gentle smile
      default:
        return "M 35 58 Q 50 72 65 58"; // Happy smile
    }
  };

  const shouldAnimate = !isCalmMode && (animated || isTyping);

  return (
    <div 
      ref={ref}
      className={cn(
        "relative rounded-full flex items-center justify-center",
        sizeClasses[size],
        !isCalmMode && "animate-float",
        shouldAnimate && "animate-wiggle",
        className
      )}
    >
      {/* Outer glow ring with enhanced animation */}
      <div className={cn(
        "absolute inset-0 rounded-full bg-gradient-to-br from-pastel-mint via-pastel-blue to-pastel-lavender",
        "transition-all duration-500",
        shouldAnimate && "animate-pulse-gentle"
      )} />
      
      {/* Sparkle effects for animated state */}
      {shouldAnimate && (
        <>
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-pastel-peach animate-ping opacity-75" 
               style={{ animationDuration: '2s' }} />
          <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-pastel-lavender animate-ping opacity-60" 
               style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
        </>
      )}
      
      {/* Inner white circle */}
      <div className={cn(
        "absolute inset-[3px] rounded-full bg-white/95 flex items-center justify-center shadow-inner",
        "transition-transform duration-500",
        shouldAnimate && "animate-breathe"
      )}>
        {/* Mimi face - friendly, soft character */}
        <svg 
          viewBox="0 0 100 100" 
          className={cn(
            "w-4/5 h-4/5 transition-transform duration-300",
            shouldAnimate && mood === 'waving' && "animate-wiggle"
          )}
        >
          {/* Face background - soft pastel */}
          <circle cx="50" cy="50" r="42" fill="hsl(158 40% 92%)" />
          
          {/* Blush cheeks - soft peach - enhanced when animated */}
          <ellipse 
            cx="25" cy="54" rx="8" ry="6" 
            fill="hsl(25 65% 85%)" 
            opacity={shouldAnimate ? "0.8" : "0.6"}
            className="transition-opacity duration-300"
          />
          <ellipse 
            cx="75" cy="54" rx="8" ry="6" 
            fill="hsl(25 65% 85%)" 
            opacity={shouldAnimate ? "0.8" : "0.6"}
            className="transition-opacity duration-300"
          />
          
          {/* Eyes - friendly, round - with blink effect when animated */}
          <ellipse 
            cx="35" cy="42" 
            rx="7" 
            ry={shouldAnimate ? "8" : "8"} 
            fill="hsl(220 20% 25%)"
            className="transition-all duration-300"
          />
          <ellipse 
            cx="65" cy="42" 
            rx="7" 
            ry={shouldAnimate ? "8" : "8"} 
            fill="hsl(220 20% 25%)"
            className="transition-all duration-300"
          />
          
          {/* Eye sparkles - brighter when animated */}
          <circle cx="33" cy="40" r={shouldAnimate ? "3" : "2.5"} fill="white" opacity="0.9" 
                  className="transition-all duration-300" />
          <circle cx="63" cy="40" r={shouldAnimate ? "3" : "2.5"} fill="white" opacity="0.9"
                  className="transition-all duration-300" />
          <circle cx="37" cy="44" r="1.5" fill="white" opacity={shouldAnimate ? "0.7" : "0.5"} />
          <circle cx="67" cy="44" r="1.5" fill="white" opacity={shouldAnimate ? "0.7" : "0.5"} />
          
          {/* Gentle smile */}
          <path 
            d={getSmilePath()}
            stroke="hsl(220 20% 25%)" 
            strokeWidth="3.5" 
            fill="none" 
            strokeLinecap="round"
            className="transition-all duration-300"
          />
          
          {/* Optional: small nose */}
          <ellipse cx="50" cy="52" rx="2" ry="1.5" fill="hsl(25 30% 75%)" opacity="0.5" />
          
          {/* Waving hand for waving mood */}
          {mood === 'waving' && (
            <g className="origin-bottom animate-wave">
              {/* Small waving hand */}
              <ellipse cx="82" cy="65" rx="6" ry="8" fill="hsl(25 50% 85%)" />
              <ellipse cx="82" cy="58" rx="2" ry="3" fill="hsl(25 50% 85%)" />
              <ellipse cx="85" cy="60" rx="1.5" ry="2.5" fill="hsl(25 50% 85%)" />
              <ellipse cx="79" cy="60" rx="1.5" ry="2.5" fill="hsl(25 50% 85%)" />
            </g>
          )}
        </svg>
      </div>
      
      {/* Typing indicator dots */}
      {isTyping && (
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white/90 px-2 py-1 rounded-full shadow-soft">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '250ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '500ms' }} />
        </div>
      )}
    </div>
  );
});

MimiAvatar.displayName = 'MimiAvatar';

export default MimiAvatar;
