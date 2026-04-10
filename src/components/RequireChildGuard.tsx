import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Baby, Loader2, AlertTriangle, RefreshCw, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useToast } from '@/hooks/use-toast';

interface RequireChildGuardProps {
  children: React.ReactNode;
  featureName?: string;
}

const RequireChildGuard: React.FC<RequireChildGuardProps> = ({ 
  children, 
  featureName 
}) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { hasActiveChild, isLoading, error, refreshChild } = useActiveChild();
  const { updateProfile } = useFirestoreProfile();
  const { toast } = useToast();
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('');
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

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

  if (!hasActiveChild) {
    const handleQuickSetup = async () => {
      if (!childName.trim()) return;
      setSaving(true);
      try {
        await updateProfile({
          child: {
            name: childName.trim(),
            age: childAge ? parseInt(childAge) : undefined,
          }
        });
        refreshChild();
        toast({
          title: language === 'bm' ? 'Profil berjaya dicipta! 🎉' : 'Profile created! 🎉',
        });
      } catch {
        toast({
          title: language === 'bm' ? 'Ralat menyimpan profil' : 'Error saving profile',
          variant: 'destructive',
        });
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card variant="elevated" className="max-w-md w-full border-primary/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <Baby className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Setup Pantas Profil Anak' : 'Quick Child Profile Setup'}
            </h3>
            <p className="text-sm text-muted-foreground mb-5">
              {language === 'bm' 
                ? `Masukkan nama anak anda untuk mula menggunakan ${featureName || 'ciri ini'}.`
                : `Enter your child's name to start using ${featureName || 'this feature'}.`}
            </p>

            {!showForm ? (
              <div className="space-y-3">
                <Button variant="mimi" className="w-full gap-2" onClick={() => setShowForm(true)}>
                  <Sparkles className="w-4 h-4" />
                  {language === 'bm' ? 'Setup Pantas (30 saat)' : 'Quick Setup (30 seconds)'}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/profile')}>
                  {language === 'bm' ? 'Pergi ke Profil Penuh' : 'Go to Full Profile'}
                </Button>
              </div>
            ) : (
              <div className="space-y-4 text-left">
                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Nama Anak' : "Child's Name"}</Label>
                  <Input
                    value={childName}
                    onChange={e => setChildName(e.target.value)}
                    placeholder={language === 'bm' ? 'cth. Ahmad' : 'e.g. Ahmad'}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Umur (pilihan)' : 'Age (optional)'}</Label>
                  <Input
                    type="number"
                    min="1"
                    max="18"
                    value={childAge}
                    onChange={e => setChildAge(e.target.value)}
                    placeholder={language === 'bm' ? 'cth. 4' : 'e.g. 4'}
                  />
                </div>
                <Button
                  variant="mimi"
                  className="w-full"
                  onClick={handleQuickSetup}
                  disabled={saving || !childName.trim()}
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (language === 'bm' ? 'Simpan & Teruskan' : 'Save & Continue')}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

export default RequireChildGuard;
