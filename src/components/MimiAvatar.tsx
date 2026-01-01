import React from 'react';
import { cn } from '@/lib/utils';

interface MimiAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isTyping?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const MimiAvatar: React.FC<MimiAvatarProps> = ({ 
  size = 'md', 
  isTyping = false,
  className 
}) => {
  return (
    <div 
      className={cn(
        "relative rounded-full bg-gradient-to-br from-primary via-sage-light to-accent flex items-center justify-center",
        sizeClasses[size],
        isTyping && "animate-pulse-gentle",
        className
      )}
    >
      {/* Inner glow */}
      <div className="absolute inset-1 rounded-full bg-cream-light/90 flex items-center justify-center">
        {/* Mimi face - simple, friendly illustration */}
        <svg 
          viewBox="0 0 100 100" 
          className={cn(
            "w-3/4 h-3/4",
            isTyping && "animate-breathe"
          )}
        >
          {/* Face */}
          <circle cx="50" cy="50" r="40" fill="hsl(52 23% 55%)" opacity="0.3" />
          
          {/* Eyes */}
          <ellipse cx="35" cy="45" rx="6" ry="7" fill="hsl(45 15% 25%)" />
          <ellipse cx="65" cy="45" rx="6" ry="7" fill="hsl(45 15% 25%)" />
          
          {/* Eye shine */}
          <circle cx="33" cy="43" r="2" fill="white" opacity="0.8" />
          <circle cx="63" cy="43" r="2" fill="white" opacity="0.8" />
          
          {/* Gentle smile */}
          <path 
            d="M 35 60 Q 50 75 65 60" 
            stroke="hsl(45 15% 25%)" 
            strokeWidth="3" 
            fill="none" 
            strokeLinecap="round"
          />
          
          {/* Rosy cheeks */}
          <circle cx="25" cy="55" r="5" fill="hsl(15 60% 70%)" opacity="0.4" />
          <circle cx="75" cy="55" r="5" fill="hsl(15 60% 70%)" opacity="0.4" />
        </svg>
      </div>
      
      {/* Typing indicator dots */}
      {isTyping && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '200ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-typing" style={{ animationDelay: '400ms' }} />
        </div>
      )}
    </div>
  );
};

export default MimiAvatar;
