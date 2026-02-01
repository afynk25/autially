import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Baby, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface RequireChildGuardProps {
  children: React.ReactNode;
  featureName?: string;
}

/**
 * Guard component that blocks access to features requiring an active child profile.
 * Shows a friendly prompt to add a child profile if none exists.
 * Handles loading and error states gracefully.
 */
const RequireChildGuard: React.FC<RequireChildGuardProps> = ({ 
  children, 
  featureName 
}) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { hasActiveChild, isLoading, error, refreshChild } = useActiveChild();

  // Show loading state while checking
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Memuatkan profil...' : 'Loading profile...'}
          </p>
        </div>
      </div>
    );
  }

  // Show error state with retry option
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card variant="elevated" className="max-w-md w-full border-destructive/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Ralat Memuatkan Profil' : 'Error Loading Profile'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? 'Tidak dapat memuatkan profil anak. Sila cuba lagi.'
                : 'Could not load child profile. Please try again.'}
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => refreshChild()}>
                <RefreshCw className="w-4 h-4 mr-2" />
                {language === 'bm' ? 'Cuba Lagi' : 'Try Again'}
              </Button>
              <Button variant="mimi" onClick={() => navigate('/profile')}>
                {language === 'bm' ? 'Pergi ke Profil' : 'Go to Profile'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show prompt if no active child
  if (!hasActiveChild) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card variant="elevated" className="max-w-md w-full border-primary/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <Baby className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Profil Anak Diperlukan' : 'Child Profile Required'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? `Sila tambah profil anak anda terlebih dahulu untuk menggunakan ${featureName || 'ciri ini'}.`
                : `Please add your child's profile first to use ${featureName || 'this feature'}.`}
            </p>
            <Button variant="mimi" onClick={() => navigate('/profile')}>
              {language === 'bm' ? 'Tambah Profil Anak' : 'Add Child Profile'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

export default RequireChildGuard;
