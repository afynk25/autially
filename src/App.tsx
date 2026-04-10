import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AppProvider } from "@/contexts/AppContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ActiveChildProvider } from "@/contexts/ActiveChildContext";
import { CalmModeProvider } from "@/contexts/CalmModeContext";
import { SoundProvider } from "@/contexts/SoundContext";
import { GuidedTourProvider } from "@/contexts/GuidedTourContext";
import { GeolocationProvider } from "@/contexts/GeolocationContext";
import { PWAInstallProvider } from "@/contexts/PWAInstallContext";
import BottomNav from "@/components/BottomNav";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { PWAUpdatePrompt } from "@/components/PWAUpdatePrompt";
import { SplashScreen } from "@/components/SplashScreen";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import GuidedTourOverlay from "@/components/GuidedTourOverlay";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleGuard from "@/components/RoleGuard";
import RequireChildGuard from "@/components/RequireChildGuard";
import ErrorBoundary from "@/components/ErrorBoundary";
import { useCreatorStatus } from "@/hooks/useCreatorStatus";
import LandingPage from "./pages/LandingPage";
import KindergartenSignup from "./pages/KindergartenSignup";
import Home from "./pages/Home";
import Mimi from "./pages/Mimi";
import Schedule from "./pages/Schedule";
import Logs from "./pages/Logs";
import Profile from "./pages/Profile";
import Subscription from "./pages/Subscription";
import PaymentSuccess from "./pages/PaymentSuccess";
import WeeklyReport from "./pages/WeeklyReport";
import Games from "./pages/Games";
import Modules from "./pages/Modules";
import EducationHub from "./pages/EducationHub";
import Help from "./pages/Help";
import BreathingBubble from "./pages/games/BreathingBubble";
import CalmWaves from "./pages/games/CalmWaves";
import ColorMatch from "./pages/games/ColorMatch";
import LifeSkillsSequence from "./pages/games/LifeSkillsSequence";
import AnimalBreathing from "./pages/games/AnimalBreathing";
import GentleTouchAnimal from "./pages/games/GentleTouchAnimal";
import AnimalSoundMatch from "./pages/games/AnimalSoundMatch";
import Auth from "./pages/Auth";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Install from "./pages/Install";
import Reminders from "./pages/Reminders";
import NotFound from "./pages/NotFound";
import VideoRoom from "./pages/VideoRoom";
import Video from "./pages/Video";
import VideoRoomSettings from "./pages/VideoRoomSettings";
import AdminVideoManager from "./pages/AdminVideoManager";
import AdminDashboard from "./pages/AdminDashboard";
import CreatorDashboard from "./pages/CreatorDashboard";
import CreatorOnboarding from "./pages/CreatorOnboarding";
import CreatorApplication from "./pages/CreatorApplication";
import Screening from "./pages/Screening";
import StudentDashboard from "./pages/StudentDashboard";
import TherapistBuddy from "./pages/TherapistBuddy";
import KindergartenDashboard from "./pages/KindergartenDashboard";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

// Component to handle auth redirects
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }
  
  // If already logged in, redirect to app home
  if (user) {
    return <Navigate to="/app" replace />;
  }
  
  return <>{children}</>;
};

// Guard for creator routes using Firestore creators/{uid}.status
const CreatorRouteGuard: React.FC<{
  children: React.ReactNode;
  requireApproved?: boolean;
  blockIfApproved?: boolean;
}> = ({ children, requireApproved, blockIfApproved }) => {
  const { isApprovedCreator, loading } = useCreatorStatus();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // If route requires approved creator and user is not → redirect to onboarding
  if (requireApproved && !isApprovedCreator) {
    return <Navigate to="/creator/onboarding" replace />;
  }

  // If route should block approved creators → redirect to creator studio
  if (blockIfApproved && isApprovedCreator) {
    return <Navigate to="/creator" replace />;
  }

  return <>{children}</>;
};

const RoleBasedHome: React.FC = () => {
  const role = localStorage.getItem('autiAlly-user-role');
  if (role === 'kindergarten') {
    return <Navigate to="/kindergarten" replace />;
  }
  return <Home />;
};

const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      {/* PUBLIC LANDING PAGE - No auth required */}
      <Route path="/" element={<LandingPage />} />
      
      {/* Public auth route */}
      <Route 
        path="/auth" 
        element={
          <AuthRoute>
            <Auth />
          </AuthRoute>
        } 
      />
      
      {/* Public legal and utility pages */}
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/screening" element={<Screening />} />
      <Route path="/student" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <StudentDashboard />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/therapist" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <TherapistBuddy />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/install" element={<Install />} />
      
      {/* Kindergarten Signup - public onboarding */}
      <Route path="/kindergarten-signup" element={<KindergartenSignup />} />
      
      {/* PROTECTED APP ROUTES - Wrapped in container with bottom nav */}
      <Route path="/app" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RoleBasedHome />
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/mimi" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RequireChildGuard featureName="Mimi">
              <Mimi />
            </RequireChildGuard>
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/schedule" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RequireChildGuard featureName="Schedule">
              <Schedule />
            </RequireChildGuard>
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/logs" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RequireChildGuard featureName="Daily Logs">
              <Logs />
            </RequireChildGuard>
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Profile />
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/subscription" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Subscription />
            <BottomNav />
            <GuidedTourOverlay />
            <PWAInstallPrompt />
            <PWAUpdatePrompt />
            <OfflineIndicator />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/payment-success" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <PaymentSuccess />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/weekly-report" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RequireChildGuard featureName="Weekly Report">
              <WeeklyReport />
            </RequireChildGuard>
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/reminders" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Reminders />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Games />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/modules" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <RequireChildGuard featureName="Development Modules">
              <Modules />
            </RequireChildGuard>
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/education" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <EducationHub />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/help" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Help />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/breathing-bubble" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <BreathingBubble />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/calm-waves" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <CalmWaves />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/animal-breathing" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <AnimalBreathing />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/gentle-touch" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <GentleTouchAnimal />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/animal-sound-match" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <AnimalSoundMatch />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/color-match" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <ColorMatch />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/games/life-skills" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <LifeSkillsSequence />
          </div>
        </ProtectedRoute>
      } />
      
      {/* Video routes */}
      <Route path="/video" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <Video />
            <BottomNav />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/video-room" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <VideoRoom />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/video-room/settings" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <VideoRoomSettings />
          </div>
        </ProtectedRoute>
      } />
      <Route path="/admin/videos" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <AdminVideoManager />
          </div>
        </ProtectedRoute>
      } />
      
      {/* Admin Panel - admin role only */}
      <Route path="/admin" element={
        <RoleGuard allowedRoles={['admin']} redirectTo="/app">
          <div className="min-h-screen bg-background">
            <AdminDashboard />
          </div>
        </RoleGuard>
      } />
      
      {/* Creator routes - use Firestore creators/{uid}.status as source of truth */}
      <Route path="/creator" element={
        <ProtectedRoute>
          <CreatorRouteGuard requireApproved>
            <div className="min-h-screen bg-background">
              <CreatorDashboard />
            </div>
          </CreatorRouteGuard>
        </ProtectedRoute>
      } />
      <Route path="/creator/onboarding" element={
        <ProtectedRoute>
          <CreatorRouteGuard blockIfApproved>
            <div className="min-h-screen bg-background max-w-lg mx-auto relative">
              <CreatorOnboarding />
            </div>
          </CreatorRouteGuard>
        </ProtectedRoute>
      } />
      <Route path="/creator/apply" element={
        <ProtectedRoute>
          <CreatorRouteGuard blockIfApproved>
            <div className="min-h-screen bg-background max-w-lg mx-auto relative">
              <CreatorApplication />
            </div>
          </CreatorRouteGuard>
        </ProtectedRoute>
      } />
      
      {/* Kindergarten Partner Dashboard */}
      <Route path="/kindergarten" element={
        <ProtectedRoute>
          <div className="min-h-screen bg-background max-w-lg mx-auto relative">
            <KindergartenDashboard />
          </div>
        </ProtectedRoute>
      } />
      
      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};


const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <PWAInstallProvider>
        <CalmModeProvider>
          <SoundProvider>
            <AuthProvider>
              <GeolocationProvider>
                <LanguageProvider>
                  <ActiveChildProvider>
                    <AppProvider>
                      <TooltipProvider>
                        <Toaster />
                        <Sonner />
                        <SplashScreen />
                        <BrowserRouter>
                          <GuidedTourProvider>
                            <AppRoutes />
                          </GuidedTourProvider>
                        </BrowserRouter>
                      </TooltipProvider>
                    </AppProvider>
                  </ActiveChildProvider>
                </LanguageProvider>
              </GeolocationProvider>
            </AuthProvider>
          </SoundProvider>
        </CalmModeProvider>
      </PWAInstallProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;
