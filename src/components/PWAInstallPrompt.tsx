import { useState, useEffect } from "react";
import { X, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isEnglish, setIsEnglish] = useState(false);

  useEffect(() => {
    // Detect language preference
    const lang = navigator.language || (navigator as any).userLanguage;
    setIsEnglish(lang.startsWith('en'));

    // Check if already installed
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    if (isStandalone) return;

    // Check if dismissed recently (don't show for 7 days after dismissal)
    const dismissedAt = localStorage.getItem("pwa-prompt-dismissed");
    if (dismissedAt) {
      const dismissedDate = new Date(dismissedAt);
      const daysSinceDismissed = (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) return;
    }

    // Detect iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);

    // For iOS, show prompt after a delay (no beforeinstallprompt event)
    if (isIOSDevice) {
      const timer = setTimeout(() => {
        // Only show if not in standalone mode
        if (!(navigator as any).standalone) {
          setShowPrompt(true);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }

    // For Android/Chrome - listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Show prompt after a short delay
      setTimeout(() => setShowPrompt(true), 5000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa-prompt-dismissed", new Date().toISOString());
  };

  if (!showPrompt) return null;

  const title = isEnglish 
    ? "Add AutiAlly to your home screen 🤍" 
    : "Tambah AutiAlly ke skrin utama 🤍";
  
  const subtitle = isEnglish
    ? "Calm daily support, just one tap away."
    : "Akses sokongan harian dengan lebih tenang, bila-bila masa.";
  
  const iosInstruction = isEnglish
    ? "Tap the share icon ⬆ and select 'Add to Home Screen'"
    : "Ketik ikon kongsi ⬆ dan pilih 'Add to Home Screen'";
  
  const installButton = isEnglish ? "Install Now" : "Pasang Sekarang";

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-fade-in md:left-auto md:right-4 md:max-w-sm">
      <div className="bg-card border border-border rounded-2xl p-4 shadow-lg backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Smartphone className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground mb-1">
              {title}
            </p>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              {isIOS ? iosInstruction : subtitle}
            </p>
            {!isIOS && deferredPrompt && (
              <Button
                size="sm"
                onClick={handleInstall}
                className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
              >
                {installButton}
              </Button>
            )}
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1.5 rounded-full hover:bg-muted transition-colors"
            aria-label="Tutup"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};
