import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

// Validation schemas
const emailSchema = z.string().trim().email();
const passwordSchema = z.string().min(6);
const nameSchema = z.string().trim().min(2).max(50);

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user, signInWithEmail, signUpWithEmail, signInWithGoogle, error, clearError } = useAuth();
  const { toast } = useToast();

  // Redirect when user becomes authenticated
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const translations = {
    title: {
      login: { bm: 'Log Masuk', en: 'Sign In' },
      signup: { bm: 'Daftar Akaun', en: 'Create Account' },
      forgot: { bm: 'Lupa Kata Laluan', en: 'Forgot Password' },
    },
    subtitle: {
      login: { bm: 'Selamat kembali ke AutiAlly', en: 'Welcome back to AutiAlly' },
      signup: { bm: 'Mulakan perjalanan anda bersama Mimi', en: 'Start your journey with Mimi' },
      forgot: { bm: 'Kami akan hantar pautan reset', en: "We'll send you a reset link" },
    },
    name: { bm: 'Nama', en: 'Name' },
    email: { bm: 'E-mel', en: 'Email' },
    password: { bm: 'Kata Laluan', en: 'Password' },
    login: { bm: 'Log Masuk', en: 'Sign In' },
    signup: { bm: 'Daftar', en: 'Sign Up' },
    forgotPassword: { bm: 'Lupa kata laluan?', en: 'Forgot password?' },
    noAccount: { bm: 'Tiada akaun?', en: "Don't have an account?" },
    hasAccount: { bm: 'Sudah ada akaun?', en: 'Already have an account?' },
    orContinue: { bm: 'Atau teruskan dengan', en: 'Or continue with' },
    google: { bm: 'Google', en: 'Google' },
    sendReset: { bm: 'Hantar Pautan Reset', en: 'Send Reset Link' },
    backToLogin: { bm: 'Kembali ke log masuk', en: 'Back to login' },
    resetSent: { bm: 'Pautan reset telah dihantar!', en: 'Reset link sent!' },
    checkEmail: { bm: 'Sila semak e-mel anda', en: 'Please check your email' },
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    try {
      emailSchema.parse(email);
    } catch {
      errors.email = language === 'bm' ? 'E-mel tidak sah' : 'Invalid email';
    }

    if (mode !== 'forgot') {
      try {
        passwordSchema.parse(password);
      } catch {
        errors.password = language === 'bm' ? 'Minimum 6 aksara' : 'Minimum 6 characters';
      }
    }

    if (mode === 'signup') {
      try {
        nameSchema.parse(name);
      } catch {
        errors.name = language === 'bm' ? 'Nama diperlukan (2-50 aksara)' : 'Name required (2-50 characters)';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
        // Navigation handled by useEffect when user state updates
      } else if (mode === 'signup') {
        await signUpWithEmail(email, password, name);
        // Navigation handled by useEffect when user state updates
      }
    } catch {
      // Error is handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearError();
    setLoading(true);

    try {
      await signInWithGoogle();
      // Navigation handled by useEffect when user state updates
    } catch {
      // Error is handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 animate-fade-in">
      {/* Back button */}
      {mode === 'forgot' && (
        <Button
          variant="ghost"
          className="absolute top-4 left-4"
          onClick={() => setMode('login')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {translations.backToLogin[language]}
        </Button>
      )}

      {/* Logo & Avatar */}
      <div className="text-center mb-6">
        <MimiAvatar size="xl" className="mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-1">AutiAlly</h1>
        <p className="text-sm text-muted-foreground">
          {language === 'bm' ? 'Rakan Sokongan Autisme Anda' : 'Your Autism Support Companion'}
        </p>
      </div>

      <Card variant="elevated" className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <CardTitle>{translations.title[mode][language]}</CardTitle>
          <CardDescription>{translations.subtitle[mode][language]}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name field (signup only) */}
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="name">{translations.name[language]}</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={language === 'bm' ? 'Nama anda' : 'Your name'}
                    className={cn("pl-10", validationErrors.name && "border-destructive")}
                  />
                </div>
                {validationErrors.name && (
                  <p className="text-xs text-destructive">{validationErrors.name}</p>
                )}
              </div>
            )}

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email">{translations.email[language]}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={language === 'bm' ? 'E-mel anda' : 'Your email'}
                  className={cn("pl-10", validationErrors.email && "border-destructive")}
                />
              </div>
              {validationErrors.email && (
                <p className="text-xs text-destructive">{validationErrors.email}</p>
              )}
            </div>

            {/* Password field (not for forgot mode) */}
            {mode !== 'forgot' && (
              <div className="space-y-2">
                <Label htmlFor="password">{translations.password[language]}</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={cn("pl-10 pr-10", validationErrors.password && "border-destructive")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {validationErrors.password && (
                  <p className="text-xs text-destructive">{validationErrors.password}</p>
                )}
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Forgot password link */}
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-sm text-primary hover:underline"
              >
                {translations.forgotPassword[language]}
              </button>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              variant="mimi"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <span className="animate-pulse">...</span>
              ) : mode === 'login' ? (
                translations.login[language]
              ) : mode === 'signup' ? (
                translations.signup[language]
              ) : (
                translations.sendReset[language]
              )}
            </Button>
          </form>

          {/* Divider */}
          {mode !== 'forgot' && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-card text-muted-foreground">
                    {translations.orContinue[language]}
                  </span>
                </div>
              </div>

              {/* Google Sign In */}
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {translations.google[language]}
              </Button>

              {/* Toggle mode */}
              <p className="text-center text-sm text-muted-foreground mt-6">
                {mode === 'login' ? translations.noAccount[language] : translations.hasAccount[language]}{' '}
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setMode(mode === 'login' ? 'signup' : 'login');
                  }}
                  className="text-primary font-medium hover:underline"
                >
                  {mode === 'login' ? translations.signup[language] : translations.login[language]}
                </button>
              </p>
            </>
          )}

          {/* Legal links */}
          <div className="text-center text-xs text-muted-foreground mt-6 pt-4 border-t border-border">
            <p className="mb-2">
              {language === 'bm' 
                ? 'Dengan meneruskan, anda bersetuju dengan' 
                : 'By continuing, you agree to our'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Link to="/terms" className="text-primary hover:underline">
                {language === 'bm' ? 'Terma Perkhidmatan' : 'Terms of Service'}
              </Link>
              <span>&</span>
              <Link to="/privacy" className="text-primary hover:underline">
                {language === 'bm' ? 'Dasar Privasi' : 'Privacy Policy'}
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
