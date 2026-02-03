import { useState, useEffect } from "react";
import { ArrowLeft, Share, MoreVertical, Plus, Download, Smartphone, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { usePWAInstall } from "@/contexts/PWAInstallContext";

const Install = () => {
  const navigate = useNavigate();
  const { canInstall, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [isInstalling, setIsInstalling] = useState(false);
  const [defaultTab, setDefaultTab] = useState<"android" | "ios">("android");

  useEffect(() => {
    // Auto-detect platform for default tab
    if (isIOS) {
      setDefaultTab("ios");
    }
  }, [isIOS]);

  const handleInstall = async () => {
    setIsInstalling(true);
    await triggerInstall();
    setIsInstalling(false);
  };

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Already Installed!</h1>
          <p className="text-muted-foreground max-w-sm">
            Autially is already installed on your device. You can find it on your home screen.
          </p>
          <Button onClick={() => navigate("/app")} className="mt-4">
            Open App
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-foreground">Install Autially</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Hero Section */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center">
            <Smartphone className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Add to Home Screen</h2>
          <p className="text-muted-foreground text-sm">
            Install Autially for quick access and a better experience
          </p>
        </div>

        {/* Quick Install Button (if available) */}
        {canInstall && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="font-medium text-foreground">Quick Install</p>
                  <p className="text-sm text-muted-foreground">
                    Your browser supports direct installation
                  </p>
                </div>
                <Button onClick={handleInstall} disabled={isInstalling}>
                  <Download className="w-4 h-4 mr-2" />
                  {isInstalling ? "Installing..." : "Install"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Platform-specific Instructions */}
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="android">Android / Chrome</TabsTrigger>
            <TabsTrigger value="ios">iPhone / iPad</TabsTrigger>
          </TabsList>

          <TabsContent value="android" className="mt-4 space-y-4">
            <h3 className="font-semibold text-foreground">Chrome / Edge / Samsung Internet</h3>
            
            <div className="space-y-3">
              <StepCard
                step={1}
                icon={<MoreVertical className="w-5 h-5" />}
                title="Tap the menu button"
                description="Look for the three dots (⋮) in the top-right corner of your browser"
              />
              <StepCard
                step={2}
                icon={<Plus className="w-5 h-5" />}
                title='Select "Add to Home Screen"'
                description='Or "Install App" depending on your browser'
              />
              <StepCard
                step={3}
                icon={<Download className="w-5 h-5" />}
                title='Tap "Add" or "Install"'
                description="Confirm the installation when prompted"
              />
              <StepCard
                step={4}
                icon={<Smartphone className="w-5 h-5" />}
                title="Open from Home Screen"
                description="Find the Autially icon on your home screen and tap to open"
              />
            </div>

            {/* Visual Guide */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground text-center">
                  💡 <strong>Tip:</strong> If you don't see the option, try refreshing the page first
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ios" className="mt-4 space-y-4">
            <h3 className="font-semibold text-foreground">Safari on iPhone / iPad</h3>
            
            <div className="space-y-3">
              <StepCard
                step={1}
                icon={<Share className="w-5 h-5" />}
                title="Tap the Share button"
                description="Look for the share icon (⬆) at the bottom of Safari"
              />
              <StepCard
                step={2}
                icon={<span className="text-lg">📜</span>}
                title="Scroll down in the menu"
                description="Find the option in the share sheet that appears"
              />
              <StepCard
                step={3}
                icon={<Plus className="w-5 h-5" />}
                title='Tap "Add to Home Screen"'
                description="It has a plus (+) icon next to it"
              />
              <StepCard
                step={4}
                icon={<span className="text-lg">✓</span>}
                title='Tap "Add" in the top right'
                description="Confirm to add Autially to your home screen"
              />
            </div>

            {/* iOS-specific note */}
            <Card className="bg-accent/50 border-accent">
              <CardContent className="p-4">
                <p className="text-sm text-accent-foreground">
                  ⚠️ <strong>Important:</strong> You must use Safari on iOS. Chrome and other browsers on iPhone don't support app installation.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Benefits Section */}
        <div className="space-y-3 pt-4">
          <h3 className="font-semibold text-foreground text-center">Why Install?</h3>
          <div className="grid gap-3">
            <BenefitCard
              emoji="⚡"
              title="Faster Access"
              description="Open instantly from your home screen"
            />
            <BenefitCard
              emoji="📱"
              title="Full Screen Experience"
              description="No browser bars for a cleaner look"
            />
            <BenefitCard
              emoji="🔔"
              title="Push Notifications"
              description="Get reminders and updates"
            />
            <BenefitCard
              emoji="📶"
              title="Works Offline"
              description="Access basic features without internet"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

const StepCard = ({
  step,
  icon,
  title,
  description,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}) => (
  <Card>
    <CardContent className="p-4 flex items-start gap-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
          {step}
        </div>
        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </CardContent>
  </Card>
);

const BenefitCard = ({
  emoji,
  title,
  description,
}: {
  emoji: string;
  title: string;
  description: string;
}) => (
  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
    <span className="text-2xl">{emoji}</span>
    <div>
      <p className="font-medium text-foreground text-sm">{title}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  </div>
);

export default Install;
