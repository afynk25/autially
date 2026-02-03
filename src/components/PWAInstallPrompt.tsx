import { useState, useEffect } from "react";
import { X, Smartphone, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePWAInstall } from "@/contexts/PWAInstallContext";

export const PWAInstallPrompt = () => {
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [showPrompt, setShowPrompt] = useState(false);
  const [isEnglish, setIsEnglish] = useState(false);

  useEffect(() => {
    // Detect language preference
    const lang = navigator.language || (navigator as any).userLanguage;
    setIsEnglish(lang.startsWith("en"));

    // Don't show if already installed
    if (isInstalled) return;

    // Check if dismissed recently (don't show for 7 days after dismissal)
    const dismissedAt = localStorage.getItem("pwa-prompt-dismissed");
    if (dismissedAt) {
      const dismissedDate = new Date(dismissedAt);
      const daysSinceDismissed = (Date.now() - dismissedDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) return;
    }

    // Show prompt after a delay if can install or is iOS
    if (canInstall || isIOS) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [canInstall, isInstalled, isIOS]);

  const handleInstall = async () => {
    const success = await triggerInstall();
    if (success) {
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa-prompt-dismissed", new Date().toISOString());
  };

  if (!showPrompt || isInstalled) return null;

  const title = isEnglish
    ? "Add Autially to your home screen 🤍"
    : "Tambah Autially ke skrin utama 🤍";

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
            <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              {isIOS ? iosInstruction : subtitle}
            </p>
            {!isIOS && canInstall && (
              <Button
                size="sm"
                onClick={handleInstall}
                className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
              >
                <Download className="w-4 h-4 mr-2" />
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

// Manual install button component for settings/profile pages
export const InstallAppButton = () => {
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [isInstalling, setIsInstalling] = useState(false);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Smartphone className="w-4 h-4" />
        <span>App is installed</span>
      </div>
    );
  }

  if (isIOS) {
    return (
      <div className="text-sm text-muted-foreground">
        <p className="flex items-center gap-2 mb-1">
          <Smartphone className="w-4 h-4" />
          <span>Install on iOS</span>
        </p>
        <p className="text-xs">
          Tap the share icon ⬆ and select "Add to Home Screen"
        </p>
      </div>
    );
  }

  if (!canInstall) {
    return null;
  }

  const handleClick = async () => {
    setIsInstalling(true);
    await triggerInstall();
    setIsInstalling(false);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={isInstalling}
      className="rounded-full"
    >
      <Download className="w-4 h-4 mr-2" />
      {isInstalling ? "Installing..." : "Install App"}
    </Button>
  );
};
