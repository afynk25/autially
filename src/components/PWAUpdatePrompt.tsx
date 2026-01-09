import { useState, useEffect, useCallback } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const PWAUpdatePrompt = () => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      // Check for updates periodically (every 30 minutes)
      if (registration) {
        setInterval(() => {
          registration.update();
        }, 30 * 60 * 1000);
      }
    },
    onRegisterError(error) {
      console.error("SW registration error:", error);
    },
  });

  // Check if user dismissed the update previously (remind on next app open)
  useEffect(() => {
    const dismissedAt = localStorage.getItem("pwa-update-dismissed");
    if (dismissedAt && needRefresh) {
      // If dismissed in current session, don't show again until next app open
      const sessionStart = sessionStorage.getItem("session-start");
      if (!sessionStart) {
        sessionStorage.setItem("session-start", Date.now().toString());
        // New session - show the update prompt
        setShowUpdateModal(true);
      } else if (parseInt(dismissedAt) < parseInt(sessionStart)) {
        // Dismissed in a previous session, show again
        setShowUpdateModal(true);
      }
    } else if (needRefresh) {
      setShowUpdateModal(true);
    }
  }, [needRefresh]);

  // Mark session start on mount
  useEffect(() => {
    if (!sessionStorage.getItem("session-start")) {
      sessionStorage.setItem("session-start", Date.now().toString());
    }
  }, []);

  const handleUpdate = useCallback(async () => {
    setIsUpdating(true);
    
    // Give audio a moment to stop gracefully
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Stop any speech synthesis that might be playing
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Clear the dismissed state
    localStorage.removeItem("pwa-update-dismissed");
    
    // Update the service worker and reload
    await updateServiceWorker(true);
  }, [updateServiceWorker]);

  const handleLater = useCallback(() => {
    setShowUpdateModal(false);
    setNeedRefresh(false);
    // Remember that user dismissed - will remind on next app open
    localStorage.setItem("pwa-update-dismissed", Date.now().toString());
  }, [setNeedRefresh]);

  if (!showUpdateModal) return null;

  return (
    <Dialog open={showUpdateModal} onOpenChange={setShowUpdateModal}>
      <DialogContent className="sm:max-w-md mx-4 rounded-2xl border-border/50 bg-card/95 backdrop-blur-sm">
        <DialogHeader className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <Sparkles className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="text-lg font-semibold text-foreground">
            A little update for you 🌱
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed px-2">
            We've made some gentle improvements to help you and your child's journey together. 
            Take your time — update whenever you're ready.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 mt-4">
          <Button
            onClick={handleUpdate}
            disabled={isUpdating}
            className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-5"
          >
            {isUpdating ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Updating...
              </span>
            ) : (
              "Update now"
            )}
          </Button>
          
          <Button
            variant="ghost"
            onClick={handleLater}
            disabled={isUpdating}
            className="w-full rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 font-medium"
          >
            Later
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground/70 mt-2">
          Don't worry — your progress is always saved 🤍
        </p>
      </DialogContent>
    </Dialog>
  );
};
