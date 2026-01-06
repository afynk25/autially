import { useState, useEffect } from "react";
import { WifiOff, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export const OfflineIndicator = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);
  const [isEnglish, setIsEnglish] = useState(false);

  useEffect(() => {
    // Detect language preference
    const lang = navigator.language || (navigator as any).userLanguage;
    setIsEnglish(lang.startsWith('en'));

    const handleOnline = () => {
      setIsOffline(false);
      // Keep showing briefly to confirm reconnection
      setTimeout(() => setShowIndicator(false), 2000);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (!navigator.onLine) {
      setShowIndicator(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showIndicator) return null;

  const offlineTitle = isEnglish 
    ? "You're currently offline 🌱" 
    : "Anda sedang luar talian 🌱";
  
  const offlineMessage = isEnglish
    ? "AutiAlly will reconnect when ready."
    : "AutiAlly akan bersambung semula bila sedia.";
  
  const onlineTitle = isEnglish 
    ? "Connected again 🤍" 
    : "Disambung semula 🤍";

  return (
    <div 
      className={cn(
        "fixed top-4 left-4 right-4 z-50 animate-fade-in md:left-auto md:right-4 md:max-w-sm",
        "transition-all duration-300"
      )}
    >
      <div className={cn(
        "rounded-2xl p-4 shadow-lg backdrop-blur-sm border",
        isOffline 
          ? "bg-muted/95 border-muted-foreground/20" 
          : "bg-primary/10 border-primary/20"
      )}>
        <div className="flex items-center gap-3">
          <div className={cn(
            "flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center",
            isOffline ? "bg-muted-foreground/10" : "bg-primary/20"
          )}>
            {isOffline ? (
              <WifiOff className="w-5 h-5 text-muted-foreground" />
            ) : (
              <Leaf className="w-5 h-5 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">
              {isOffline ? offlineTitle : onlineTitle}
            </p>
            {isOffline && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {offlineMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
