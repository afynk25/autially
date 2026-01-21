import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface SplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

export const SplashScreen = ({ onComplete, duration = 2000 }: SplashScreenProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const [showTagline, setShowTagline] = useState(false);

  useEffect(() => {
    // Only show splash on PWA standalone mode
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches 
      || (navigator as any).standalone;
    
    if (!isStandalone) {
      setIsVisible(false);
      onComplete?.();
      return;
    }

    // Check if already shown this session
    const hasShownSplash = sessionStorage.getItem("splash-shown");
    if (hasShownSplash) {
      setIsVisible(false);
      onComplete?.();
      return;
    }

    // Show tagline after a short delay
    const taglineTimer = setTimeout(() => {
      setShowTagline(true);
    }, 600);

    // Start fade out after duration
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, duration);

    // Complete after fade animation
    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem("splash-shown", "true");
      onComplete?.();
    }, duration + 400);

    return () => {
      clearTimeout(taglineTimer);
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-400",
        "bg-gradient-to-b from-background via-background to-pastel-mint/20",
        isFading && "opacity-0"
      )}
    >
      {/* Logo Container with gentle breathing animation */}
      <div className="flex flex-col items-center gap-8">
        {/* Logo - Soft, friendly, rounded shape */}
        <div className="relative animate-fade-in">
          <div 
            className={cn(
              "w-28 h-28 rounded-[2rem] flex items-center justify-center",
              "bg-gradient-to-br from-pastel-mint via-pastel-sky to-pastel-lavender",
              "shadow-elevated",
              !isFading && "animate-breathe"
            )}
          >
            <svg 
              viewBox="0 0 100 100" 
              className="w-16 h-16"
              fill="none"
            >
              {/* Gentle heart-leaf shape */}
              <path
                d="M50 18C38 18 28 30 28 45C28 65 42 80 50 85C58 80 72 65 72 45C72 30 62 18 50 18Z"
                fill="hsl(162 40% 45%)"
                opacity="0.95"
              />
              {/* Inner soft glow */}
              <path
                d="M50 28C42 28 35 37 35 48C35 62 45 72 50 75C55 72 65 62 65 48C65 37 58 28 50 28Z"
                fill="white"
                opacity="0.25"
              />
              {/* Heart accent */}
              <path
                d="M50 42C47.5 39 44 39 42 42C40 45 40 49 42 52L50 62L58 52C60 49 60 45 58 42C56 39 52.5 39 50 42Z"
                fill="hsl(20 70% 88%)"
              />
            </svg>
          </div>
          
          {/* Subtle pulse ring */}
          <div 
            className={cn(
              "absolute inset-0 rounded-[2rem]",
              "bg-gradient-to-br from-pastel-mint/30 to-pastel-lavender/30",
              !isFading && "animate-pulse-gentle"
            )} 
          />
        </div>

        {/* App Name */}
        <div className="text-center animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
            AutiAlly
          </h1>
          
          {/* Tagline with fade-in */}
          <p 
            className={cn(
              "text-base text-muted-foreground transition-all duration-500",
              showTagline ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            )}
          >
            You're not alone.
          </p>
        </div>
      </div>

      {/* Gentle loading dots */}
      <div className="absolute bottom-20 flex gap-2">
        <div 
          className="w-2 h-2 rounded-full bg-primary/40" 
          style={{ animation: 'typing 1.4s ease-in-out infinite', animationDelay: '0ms' }} 
        />
        <div 
          className="w-2 h-2 rounded-full bg-primary/40" 
          style={{ animation: 'typing 1.4s ease-in-out infinite', animationDelay: '200ms' }} 
        />
        <div 
          className="w-2 h-2 rounded-full bg-primary/40" 
          style={{ animation: 'typing 1.4s ease-in-out infinite', animationDelay: '400ms' }} 
        />
      </div>
    </div>
  );
};
