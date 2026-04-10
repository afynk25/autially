import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, GraduationCap, MapPin, Building2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import MimiAvatar from '@/components/MimiAvatar';

const KindergartenSignup: React.FC = () => {
  const navigate = useNavigate();
  const { user, signUpWithEmail, signInWithGoogle } = useAuth();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [step, setStep] = useState<'info' | 'auth'>(user ? 'info' : 'auth');
  const [kindergartenName, setKindergartenName] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const t = {
    title: language === 'bm' ? 'Daftar Tadika Inklusif' : 'Register Inclusive Kindergarten',
    subtitle: language === 'bm' 
      ? 'Jadikan tadika anda mesra autisme dengan Autially' 
      : 'Make your kindergarten autism-friendly with Autially',
    kindergartenName: language === 'bm' ? 'Nama Tadika' : 'Kindergarten Name',
    kindergartenPlaceholder: language === 'bm' ? 'cth. Tadika Ceria Bestari' : 'e.g. Happy Kids Academy',
    location: language === 'bm' ? 'Lokasi' : 'Location',
    locationPlaceholder: language === 'bm' ? 'cth. Kuala Lumpur, Selangor' : 'e.g. Kuala Lumpur, Selangor',
    next: language === 'bm' ? 'Seterusnya' : 'Next',
    register: language === 'bm' ? 'Daftar & Mula' : 'Register & Start',
    yourName: language === 'bm' ? 'Nama Anda' : 'Your Name',
    email: language === 'bm' ? 'E-mel' : 'Email',
    password: language === 'bm' ? 'Kata Laluan' : 'Password',
    orGoogle: language === 'bm' ? 'Atau daftar dengan Google' : 'Or sign up with Google',
    back: language === 'bm' ? 'Kembali' : 'Back',
    alreadyLoggedIn: language === 'bm' ? 'Anda sudah log masuk' : 'You are already logged in',
    completeInfo: language === 'bm' ? 'Lengkapkan maklumat tadika anda' : 'Complete your kindergarten info',
  };

  const handleInfoSubmit = () => {
    if (!kindergartenName.trim() || !location.trim()) {
      toast({
        title: language === 'bm' ? 'Sila lengkapkan semua medan' : 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }
    if (user) {
      // Already logged in — save info and redirect
      localStorage.setItem('autiAlly-kindergarten-name', kindergartenName);
      localStorage.setItem('autiAlly-kindergarten-location', location);
      localStorage.setItem('autiAlly-user-role', 'kindergarten');
      navigate('/kindergarten', { replace: true });
    } else {
      setStep('auth');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;
    setLoading(true);
    try {
      localStorage.setItem('autiAlly-kindergarten-name', kindergartenName);
      localStorage.setItem('autiAlly-kindergarten-location', location);
      localStorage.setItem('autiAlly-user-role', 'kindergarten');
      await signUpWithEmail(email, password, name);
      navigate('/kindergarten', { replace: true });
    } catch {
      // handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    try {
      localStorage.setItem('autiAlly-kindergarten-name', kindergartenName);
      localStorage.setItem('autiAlly-kindergarten-location', location);
      localStorage.setItem('autiAlly-user-role', 'kindergarten');
      await signInWithGoogle();
      navigate('/kindergarten', { replace: true });
    } catch {
      // handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-gradient-hero animate-fade-in">
      <Button
        variant="ghost"
        className="absolute top-4 left-4"
        onClick={() => navigate('/')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t.back}
      </Button>

      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <GraduationCap className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <Card variant="elevated" className="w-full max-w-md">
        <CardContent className="p-6 space-y-5">
          {/* Kindergarten Info — always shown */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kgName">{t.kindergartenName}</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="kgName"
                  value={kindergartenName}
                  onChange={e => setKindergartenName(e.target.value)}
                  placeholder={t.kindergartenPlaceholder}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="kgLocation">{t.location}</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="kgLocation"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder={t.locationPlaceholder}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {step === 'info' || user ? (
            <Button variant="mimi" size="lg" className="w-full" onClick={handleInfoSubmit}>
              {user ? t.register : t.next}
            </Button>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-card text-muted-foreground">
                    {language === 'bm' ? 'Buat akaun untuk meneruskan' : 'Create an account to continue'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t.yourName}</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder={language === 'bm' ? 'Nama anda' : 'Your name'} />
              </div>
              <div className="space-y-2">
                <Label>{t.email}</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" />
              </div>
              <div className="space-y-2">
                <Label>{t.password}</Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
              </div>

              <Button type="submit" variant="mimi" size="lg" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.register}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-card text-muted-foreground">{t.orGoogle}</span>
                </div>
              </div>

              <Button type="button" variant="outline" size="lg" className="w-full" onClick={handleGoogleSignup} disabled={loading}>
                Google
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default KindergartenSignup;
