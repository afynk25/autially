import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageCircleHeart, GraduationCap, Calendar, User, BookOpen, Play } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  labelKey: string;
  label?: { bm: string; en: string };
  icon: React.ElementType;
  expertOnly?: boolean;
}

const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { profile } = useFirestoreProfile();

  const isExpert = isUnlimitedPlan(profile.subscription);

  // Build nav items dynamically based on subscription
  // Expert users get: Home, Mimi, Video, Schedule, Profile
  // Free users get: Home, Mimi, Games, Schedule, Profile
  const navItems: NavItem[] = [
    { path: '/app', labelKey: 'nav.home', icon: Home },
    { path: '/mimi', labelKey: 'nav.mimi', icon: MessageCircleHeart },
    isExpert 
      ? { path: '/video', label: { bm: 'Video', en: 'Video' }, labelKey: '', icon: Play, expertOnly: true }
      : { path: '/student', label: { bm: 'Kelas', en: 'Class' }, labelKey: '', icon: GraduationCap },
    { path: '/schedule', labelKey: 'nav.schedule', icon: Calendar },
    { path: '/profile', labelKey: 'nav.profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border/40 shadow-soft">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ path, labelKey, label, icon: Icon, expertOnly }) => {
          const isActive = location.pathname === path || 
            (path === '/video' && location.pathname.startsWith('/video')) ||
            (path === '/app' && location.pathname === '/app');
          const displayLabel = label ? label[language] : t(labelKey);
          
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-4 rounded-xl transition-all duration-200",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                "active:scale-95",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200",
                isActive && "bg-primary/10"
              )}>
                <Icon
                  className={cn(
                    "w-5 h-5 transition-all duration-200",
                    isActive && "scale-105"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className={cn(
                "text-[11px] font-medium transition-all duration-200",
                isActive && "font-semibold"
              )}>
                {displayLabel}
              </span>
              
              {/* Expert badge - subtle indicator */}
              {expertOnly && isActive && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-premium-gold" />
              )}
            </button>
          );
        })}
      </div>
      
      {/* Safe area for mobile */}
      <div className="h-safe-area-inset-bottom bg-transparent" />
    </nav>
  );
};

export default BottomNav;
