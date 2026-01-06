import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface SplashScreenProps {
  onComplete?: () => void;
  duration?: number;
}

export const SplashScreen = ({ onComplete, duration = 1500 }: SplashScreenProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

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

    // Start fade out after duration
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, duration);

    // Complete after fade animation
    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem("splash-shown", "true");
      onComplete?.();
    }, duration + 300);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-300",
        isFading && "opacity-0"
      )}
    >
      {/* Logo Container */}
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        {/* App Logo - Simple leaf/heart shape */}
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/30 flex items-center justify-center shadow-lg">
            <svg 
              viewBox="0 0 100 100" 
              className="w-16 h-16"
              fill="none"
            >
              {/* Gentle leaf/heart shape */}
              <path
                d="M50 20C35 20 25 35 25 50C25 70 40 85 50 85C60 85 75 70 75 50C75 35 65 20 50 20Z"
                className="fill-primary"
                opacity="0.9"
              />
              {/* Inner soft shape */}
              <path
                d="M50 30C40 30 33 40 33 50C33 63 43 73 50 73C57 73 67 63 67 50C67 40 60 30 50 30Z"
                className="fill-primary-foreground"
                opacity="0.3"
              />
              {/* Small heart accent */}
              <path
                d="M50 45C47 42 43 42 41 45C39 48 39 52 41 55L50 65L59 55C61 52 61 48 59 45C57 42 53 42 50 45Z"
                className="fill-accent"
              />
            </svg>
          </div>
          
          {/* Gentle pulse ring */}
          <div className="absolute inset-0 rounded-3xl bg-primary/10 animate-pulse-gentle" />
        </div>

        {/* App Name */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            AutiAlly
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Rakan Sokongan Anda
          </p>
        </div>
      </div>

      {/* Subtle loading indicator */}
      <div className="absolute bottom-16 flex gap-1.5">
        <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: '200ms' }} />
        <div className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: '400ms' }} />
      </div>
    </div>
  );
};
