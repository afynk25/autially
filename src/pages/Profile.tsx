import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Baby, Globe, CreditCard, Settings, LogOut, ChevronRight, Sparkles, Loader2, HelpCircle, Mail, BookOpen, Shield, Video, UserPlus, Home } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import MimiAvatar from '@/components/MimiAvatar';
import EditParentDialog from '@/components/profile/EditParentDialog';
import EditChildDialog from '@/components/profile/EditChildDialog';
import SettingsDialog from '@/components/profile/SettingsDialog';
import SubscriptionReminder from '@/components/SubscriptionReminder';
import OnboardingTooltip from '@/components/OnboardingTooltip';
import VideoWatchInsights from '@/components/profile/VideoWatchInsights';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useGuidedTour } from '@/contexts/GuidedTourContext';
import { useCreatorApplications } from '@/hooks/useCreatorApplications';
import { useCreatorStatus } from '@/hooks/useCreatorStatus';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { SUPPORT_EMAIL, getSupportCopy } from '@/config/support';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();
  const { user: authUser, logout } = useAuth();
  const { profile, loading, updateParentProfile, updateChildProfile, role, isAdmin, isCreator } = useFirestoreProfile();
  const { startTour } = useGuidedTour();
  const { toast } = useToast();
  const { hasApplication, applicationStatus } = useCreatorApplications();
  const { isApprovedCreator, isPendingCreator, hasCreatorDoc, loading: creatorStatusLoading } = useCreatorStatus();

  const [showParentDialog, setShowParentDialog] = useState(false);
  const [showChildDialog, setShowChildDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal log keluar' : 'Failed to log out',
        variant: 'destructive',
      });
    }
  };

  // Safe access to profile data with fallbacks
  const parentData = profile?.parent ?? { uid: '', name: '', email: '', phone: '', address: '', photoURL: '' };
  const childData = profile?.child ?? { name: '', age: 0, dateOfBirth: '', notes: '', sensoryPreferences: '', triggers: '', calmingStrategies: '', photoURL: '' };
  const subscription = profile?.subscription ?? 'free';
  const dailyCredits = profile?.dailyCredits ?? 0;
  const maxDailyCredits = profile?.maxDailyCredits ?? 3;

  // Use Firebase auth user data if available
  const displayName = parentData.name || authUser?.displayName || '';
  const displayEmail = authUser?.email || parentData.email || '';

  // Check if child profile exists
  const hasChildProfile = Boolean(childData.name && childData.name.trim() !== '');

  const subscriptionLabels: Record<string, { bm: string; en: string }> = {
    free: { bm: 'Percuma', en: 'Free' },
    expert: { bm: 'Mimi Expert', en: 'Mimi Expert' },
    expert_plus: { bm: 'Mimi Expert Plus', en: 'Mimi Expert Plus' },
  };

  // Build menu items dynamically based on role
  const menuItems = [
    // Admin Panel - only visible to admins
    ...(isAdmin ? [{
      icon: Shield,
      labelKey: 'profile.adminPanel',
      customLabel: language === 'bm' ? 'Panel Admin' : 'Admin Panel',
      description: language === 'bm' ? 'Pengurusan sistem' : 'System management',
      action: () => navigate('/admin'),
      highlight: true,
    }] : []),
    // Creator Studio - visible to approved creators (from Firestore creators collection) and admins
    ...(isApprovedCreator || isAdmin ? [{
      icon: Video,
      labelKey: 'profile.creatorStudio',
      customLabel: language === 'bm' ? 'Studio Pencipta' : 'Creator Studio',
      description: language === 'bm' ? 'Urus video anda' : 'Manage your videos',
      action: () => navigate('/creator'),
      highlight: true,
    }] : []),
    // Apply as Creator - only visible if NOT an approved creator and NOT admin
    ...(!isApprovedCreator && !isAdmin ? [{
      icon: UserPlus,
      labelKey: 'profile.applyCreator',
      customLabel: language === 'bm' ? 'Mohon Jadi Pencipta' : 'Apply as Creator',
      description: isPendingCreator
        ? (language === 'bm' ? 'Permohonan sedang disemak' : 'Application under review')
        : hasApplication 
          ? (applicationStatus === 'pending' 
              ? (language === 'bm' ? 'Permohonan sedang disemak' : 'Application under review')
              : applicationStatus === 'rejected'
                ? (language === 'bm' ? 'Permohonan ditolak' : 'Application rejected')
                : (language === 'bm' ? 'Kongsi kandungan pendidikan' : 'Share educational content'))
          : (language === 'bm' ? 'Kongsi kandungan pendidikan' : 'Share educational content'),
      action: () => navigate('/creator/apply'),
      highlight: !hasApplication && !isPendingCreator,
      badge: isPendingCreator ? 'pending' : (hasApplication ? applicationStatus : undefined),
    }] : []),
    {
      icon: User,
      labelKey: 'profile.parent',
      description: displayName || (language === 'bm' ? 'Kemaskini profil' : 'Update profile'),
      action: () => setShowParentDialog(true),
    },
    {
      icon: Baby,
      labelKey: 'profile.child',
      description: hasChildProfile 
        ? `${childData.name}, ${childData.age} ${language === 'bm' ? 'tahun' : 'years old'}`
        : (language === 'bm' ? 'Tambah profil anak' : 'Add child profile'),
      action: () => setShowChildDialog(true),
    },
    {
      icon: CreditCard,
      labelKey: 'profile.subscription',
      description: subscriptionLabels[subscription]?.[language] ?? subscriptionLabels.free[language],
      action: () => navigate('/subscription'),
      highlight: subscription === 'free',
    },
    {
      icon: Settings,
      labelKey: 'profile.settings',
      description: '',
      action: () => setShowSettingsDialog(true),
    },
    {
      icon: HelpCircle,
      labelKey: 'profile.help',
      description: language === 'bm' ? 'FAQ & sokongan' : 'FAQ & support',
      action: () => navigate('/help'),
    },
    {
      icon: BookOpen,
      labelKey: 'profile.guidedTour',
      description: language === 'bm' ? 'Pelajari cara menggunakan AutiAlly' : 'Learn how to use AutiAlly',
      action: startTour,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Empty state for new users without child profile
  if (!hasChildProfile) {
    return (
      <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">{t('profile.title')}</h1>
        </div>

        {/* User Card */}
        <Card variant="mimi" className="mb-6">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                {parentData.photoURL ? (
                  <img 
                    src={parentData.photoURL} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-primary" />
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground">
                  {displayName || (language === 'bm' ? 'Selamat Datang!' : 'Welcome!')}
                </h2>
                <p className="text-sm text-muted-foreground">{displayEmail}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Empty State - No Child Profile */}
        <Card variant="elevated" className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <Baby className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {language === 'bm' ? 'Profil Belum Dibuat' : 'Profile Not Created Yet'}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {language === 'bm' 
                ? 'Buat profil anak untuk pengalaman yang lebih sesuai'
                : 'Create a child profile for a more personalized experience'}
            </p>
            <div className="flex flex-col gap-3">
              <Button
                variant="mimi"
                size="lg"
                className="w-full"
                onClick={() => setShowChildDialog(true)}
              >
                <Baby className="w-4 h-4 mr-2" />
                {language === 'bm' ? 'Buat Profil Anak' : 'Create Child Profile'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => navigate('/home')}
              >
                <Home className="w-4 h-4 mr-2" />
                {language === 'bm' ? 'Kembali ke Laman Utama' : 'Back to Home'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Settings for New Users */}
        <Card variant="elevated" className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{t('profile.language')}</p>
                  <p className="text-xs text-muted-foreground">
                    {language === 'bm' ? 'Bahasa Melayu' : 'English'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-xs font-medium transition-colors",
                  language === 'bm' ? "text-primary" : "text-muted-foreground"
                )}>
                  BM
                </span>
                <Switch
                  checked={language === 'en'}
                  onCheckedChange={(checked) => setLanguage(checked ? 'en' : 'bm')}
                />
                <span className={cn(
                  "text-xs font-medium transition-colors",
                  language === 'en' ? "text-primary" : "text-muted-foreground"
                )}>
                  EN
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logout for new users */}
        <Button
          variant="ghost"
          className="w-full mt-6 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          {t('profile.logout')}
        </Button>

        {/* Version */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          AutiAlly v1.0.0
        </p>

        {/* Dialogs */}
        <EditParentDialog 
          open={showParentDialog} 
          onOpenChange={setShowParentDialog}
          parentProfile={parentData}
          onSave={updateParentProfile}
        />
        <EditChildDialog 
          open={showChildDialog} 
          onOpenChange={setShowChildDialog}
          childProfile={childData}
          onSave={updateChildProfile}
        />
        <SettingsDialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog} />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Onboarding Tooltip */}
      <OnboardingTooltip screen="profile" position="top" />
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">{t('profile.title')}</h1>
      </div>

      {/* Profile Card */}
      <Card variant="mimi" className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
              {parentData.photoURL ? (
                <img 
                  src={parentData.photoURL} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-primary" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">
                {displayName || (language === 'bm' ? 'Tetapkan nama' : 'Set your name')}
              </h2>
              <p className="text-sm text-muted-foreground">{displayEmail}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Credits Card */}
      <Card variant="elevated" className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MimiAvatar size="sm" />
              <div>
                <p className="text-sm font-medium text-foreground">{t('profile.credits')}</p>
                <p className="text-xs text-muted-foreground">
                  {subscription === 'free' 
                    ? `${dailyCredits}/${maxDailyCredits} ${t('mimi.credits')}`
                    : language === 'bm' ? 'Tanpa Had' : 'Unlimited'
                  }
                </p>
              </div>
            </div>
            {subscription === 'free' && (
              <Button
                variant="mimi"
                size="sm"
                onClick={() => navigate('/subscription')}
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {t('sub.upgrade')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subscription Expiry Reminder */}
      <SubscriptionReminder className="mb-4" />

      {/* Video Watch Insights - For Expert & Expert Plus */}
      {(subscription === 'expert' || subscription === 'expert_plus') && hasChildProfile && (
        <div className="mb-4">
          <VideoWatchInsights />
        </div>
      )}

      {/* Language Toggle */}
      <Card variant="elevated" className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{t('profile.language')}</p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' ? 'Bahasa Melayu' : 'English'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-xs font-medium transition-colors",
                language === 'bm' ? "text-primary" : "text-muted-foreground"
              )}>
                BM
              </span>
              <Switch
                checked={language === 'en'}
                onCheckedChange={(checked) => setLanguage(checked ? 'en' : 'bm')}
              />
              <span className={cn(
                "text-xs font-medium transition-colors",
                language === 'en' ? "text-primary" : "text-muted-foreground"
              )}>
                EN
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items */}
      <div className="space-y-2">
        {menuItems.map((menuItem, index) => {
          const { icon: Icon, labelKey, description, action, highlight, customLabel, badge } = menuItem as any;
          return (
            <Card
              key={labelKey}
              variant="interactive"
              className={cn(
                "animate-slide-up",
                highlight && "border-primary/30 bg-primary/5"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={action}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      highlight ? "bg-primary/20" : "bg-muted"
                    )}>
                      <Icon className={cn(
                        "w-5 h-5",
                        highlight ? "text-primary" : "text-muted-foreground"
                      )} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {customLabel || t(labelKey)}
                        </p>
                        {badge && (
                          <span className={cn(
                            "text-xs px-2 py-0.5 rounded-full",
                            badge === 'pending' && "bg-amber-100 text-amber-700",
                            badge === 'approved' && "bg-green-100 text-green-700",
                            badge === 'rejected' && "bg-red-100 text-red-700"
                          )}>
                            {badge === 'pending' 
                              ? (language === 'bm' ? 'Menunggu' : 'Pending')
                              : badge === 'approved'
                                ? (language === 'bm' ? 'Diluluskan' : 'Approved')
                                : (language === 'bm' ? 'Ditolak' : 'Rejected')}
                          </span>
                        )}
                      </div>
                      {description && (
                        <p className="text-xs text-muted-foreground">{description}</p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Logout */}
      <Button
        variant="ghost"
        className="w-full mt-6 text-destructive hover:text-destructive hover:bg-destructive/10"
        onClick={handleLogout}
      >
        <LogOut className="w-4 h-4 mr-2" />
        {t('profile.logout')}
      </Button>

      {/* Support Section */}
      <Card variant="elevated" className="mt-6 border-primary/20 bg-primary/5">
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Mail className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">
              {getSupportCopy(language).needHelp}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {getSupportCopy(language).reachUs}
          </p>
        </CardContent>
      </Card>

      {/* Version */}
      <p className="text-center text-xs text-muted-foreground mt-4">
        AutiAlly v1.0.0
      </p>

      {/* Dialogs */}
      <EditParentDialog 
        open={showParentDialog} 
        onOpenChange={setShowParentDialog}
        parentProfile={parentData}
        onSave={updateParentProfile}
      />
      <EditChildDialog 
        open={showChildDialog} 
        onOpenChange={setShowChildDialog}
        childProfile={childData}
        onSave={updateChildProfile}
      />
      <SettingsDialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog} />
    </div>
  );
};

export default Profile;
