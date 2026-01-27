import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { Loader2, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export type AppRole = 'free' | 'expert' | 'expert_plus' | 'creator' | 'admin';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: AppRole[];
  redirectTo?: string;
}

/**
 * RoleGuard component protects routes based on user roles stored in Firestore.
 * - If not logged in → redirects to /auth
 * - If role doesn't match → shows access denied or redirects
 */
const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  allowedRoles, 
  redirectTo 
}) => {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, role } = useFirestoreProfile();
  const { language } = useLanguage();

  // Show loading state while auth or profile is loading
  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-muted-foreground text-sm">
            {language === 'bm' ? 'Memuat...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  // Not logged in → redirect to auth
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Check if user's role is in allowed roles
  const userRole = role || 'free';
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    // If redirectTo is specified, redirect there
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    // Otherwise show access denied screen
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldX className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            {language === 'bm' ? 'Akses Ditolak' : 'Access Denied'}
          </h2>
          <p className="text-muted-foreground mb-6">
            {language === 'bm' 
              ? 'Anda tidak mempunyai kebenaran untuk mengakses halaman ini.'
              : 'You do not have permission to access this page.'}
          </p>
          <Button onClick={() => window.history.back()} className="rounded-xl">
            {language === 'bm' ? 'Kembali' : 'Go Back'}
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleGuard;
