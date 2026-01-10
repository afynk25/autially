import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageCircleHeart, Gamepad2, Calendar, User, BookOpen } from 'lucide-react';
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
  const navItems: NavItem[] = [
    { path: '/', labelKey: 'nav.home', icon: Home },
    { path: '/mimi', labelKey: 'nav.mimi', icon: MessageCircleHeart },
    // Show Modules for Expert users, Games for others
    isExpert 
      ? { path: '/modules', label: { bm: 'Modul', en: 'Modules' }, labelKey: '', icon: BookOpen, expertOnly: true }
      : { path: '/games', labelKey: 'nav.games', icon: Gamepad2 },
    { path: '/schedule', labelKey: 'nav.schedule', icon: Calendar },
    { path: '/profile', labelKey: 'nav.profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-border/50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ path, labelKey, label, icon: Icon, expertOnly }) => {
          const isActive = location.pathname === path;
          const displayLabel = label ? label[language] : t(labelKey);
          
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all duration-300",
                "focus:outline-none focus:ring-2 focus:ring-primary/30",
                isActive
                  ? "text-primary bg-primary/10 scale-105"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                expertOnly && "relative"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-transform duration-300",
                  isActive && "animate-scale-in"
                )}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={cn(
                "text-[10px] font-medium transition-all duration-300",
                isActive && "font-semibold"
              )}>
                {displayLabel}
              </span>
              {/* Expert badge indicator */}
              {expertOnly && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary" />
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
