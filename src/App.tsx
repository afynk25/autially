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
import BottomNav from "@/components/BottomNav";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { PWAUpdatePrompt } from "@/components/PWAUpdatePrompt";
import { SplashScreen } from "@/components/SplashScreen";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import GuidedTourOverlay from "@/components/GuidedTourOverlay";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleGuard from "@/components/RoleGuard";
import RequireChildGuard from "@/components/RequireChildGuard";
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
  
  // If already logged in, redirect to home
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto relative">
      <Routes>
        {/* Public auth route */}
        <Route 
          path="/auth" 
          element={
            <AuthRoute>
              <Auth />
            </AuthRoute>
          } 
        />
        
        {/* Public legal pages */}
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/mimi" element={
          <ProtectedRoute>
            <RequireChildGuard featureName="Mimi">
              <Mimi />
            </RequireChildGuard>
          </ProtectedRoute>
        } />
        <Route path="/schedule" element={
          <ProtectedRoute>
            <RequireChildGuard featureName="Schedule">
              <Schedule />
            </RequireChildGuard>
          </ProtectedRoute>
        } />
        <Route path="/logs" element={
          <ProtectedRoute>
            <RequireChildGuard featureName="Daily Logs">
              <Logs />
            </RequireChildGuard>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/subscription" element={
          <ProtectedRoute>
            <Subscription />
          </ProtectedRoute>
        } />
        <Route path="/payment-success" element={
          <ProtectedRoute>
            <PaymentSuccess />
          </ProtectedRoute>
        } />
        <Route path="/weekly-report" element={
          <ProtectedRoute>
            <RequireChildGuard featureName="Weekly Report">
              <WeeklyReport />
            </RequireChildGuard>
          </ProtectedRoute>
        } />
        <Route path="/reminders" element={
          <ProtectedRoute>
            <Reminders />
          </ProtectedRoute>
        } />
        <Route path="/games" element={
          <ProtectedRoute>
            <Games />
          </ProtectedRoute>
        } />
        <Route path="/modules" element={
          <ProtectedRoute>
            <RequireChildGuard featureName="Development Modules">
              <Modules />
            </RequireChildGuard>
          </ProtectedRoute>
        } />
        <Route path="/education" element={
          <ProtectedRoute>
            <EducationHub />
          </ProtectedRoute>
        } />
        <Route path="/help" element={
          <ProtectedRoute>
            <Help />
          </ProtectedRoute>
        } />
        <Route path="/games/breathing-bubble" element={
          <ProtectedRoute>
            <BreathingBubble />
          </ProtectedRoute>
        } />
        <Route path="/games/calm-waves" element={
          <ProtectedRoute>
            <CalmWaves />
          </ProtectedRoute>
        } />
        <Route path="/games/animal-breathing" element={
          <ProtectedRoute>
            <AnimalBreathing />
          </ProtectedRoute>
        } />
        <Route path="/games/gentle-touch" element={
          <ProtectedRoute>
            <GentleTouchAnimal />
          </ProtectedRoute>
        } />
        <Route path="/games/animal-sound-match" element={
          <ProtectedRoute>
            <AnimalSoundMatch />
          </ProtectedRoute>
        } />
        <Route path="/games/color-match" element={
          <ProtectedRoute>
            <ColorMatch />
          </ProtectedRoute>
        } />
        <Route path="/games/life-skills" element={
          <ProtectedRoute>
            <LifeSkillsSequence />
          </ProtectedRoute>
        } />
        
        {/* Video routes */}
        <Route path="/video" element={
          <ProtectedRoute>
            <Video />
          </ProtectedRoute>
        } />
        <Route path="/video-room" element={
          <ProtectedRoute>
            <VideoRoom />
          </ProtectedRoute>
        } />
        <Route path="/video-room/settings" element={
          <ProtectedRoute>
            <VideoRoomSettings />
          </ProtectedRoute>
        } />
        <Route path="/admin/videos" element={
          <ProtectedRoute>
            <AdminVideoManager />
          </ProtectedRoute>
        } />
        
        {/* Admin Panel - admin role only */}
        <Route path="/admin" element={
          <RoleGuard allowedRoles={['admin']} redirectTo="/">
            <AdminDashboard />
          </RoleGuard>
        } />
        
        {/* Creator routes - creator and admin roles */}
        <Route path="/creator" element={
          <RoleGuard allowedRoles={['creator', 'admin']} redirectTo="/creator/onboarding">
            <CreatorDashboard />
          </RoleGuard>
        } />
        <Route path="/creator/onboarding" element={
          <ProtectedRoute>
            <CreatorOnboarding />
          </ProtectedRoute>
        } />
        <Route path="/creator/apply" element={
          <ProtectedRoute>
            <CreatorApplication />
          </ProtectedRoute>
        } />
        
        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      
      {/* Only show bottom nav on protected routes when user is logged in */}
      <AuthenticatedNav />
      
      {/* Guided Tour Overlay */}
      <GuidedTourOverlay />
      
      {/* PWA Components */}
      <PWAInstallPrompt />
      <PWAUpdatePrompt />
      <OfflineIndicator />
    </div>
  );
};

// Separate component to conditionally render BottomNav
const AuthenticatedNav = () => {
  const { user } = useAuth();
  return user ? <BottomNav /> : null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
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
  </QueryClientProvider>
);

export default App;
