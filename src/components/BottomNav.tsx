import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageCircleHeart, Calendar, ClipboardList, User } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  labelKey: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { path: '/', labelKey: 'nav.home', icon: Home },
  { path: '/mimi', labelKey: 'nav.mimi', icon: MessageCircleHeart },
  { path: '/schedule', labelKey: 'nav.schedule', icon: Calendar },
  { path: '/logs', labelKey: 'nav.logs', icon: ClipboardList },
  { path: '/profile', labelKey: 'nav.profile', icon: User },
];

const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-border/50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ path, labelKey, icon: Icon }) => {
          const isActive = location.pathname === path;
          
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all duration-300",
                "focus:outline-none focus:ring-2 focus:ring-primary/30",
                isActive
                  ? "text-primary bg-primary/10 scale-105"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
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
                {t(labelKey)}
              </span>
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
