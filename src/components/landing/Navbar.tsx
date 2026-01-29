import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled 
          ? "bg-card/90 backdrop-blur-lg shadow-soft border-b border-border/50" 
          : "bg-transparent"
      )}
    >
      <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">Autially</span>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <button 
            onClick={() => scrollToSection('features')}
            className="text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            Ciri-Ciri
          </button>
          <button 
            onClick={() => scrollToSection('about')}
            className="text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            Tentang Kami
          </button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/auth')}
          >
            Log Masuk
          </Button>
          <Button 
            size="sm"
            onClick={() => navigate('/auth')}
          >
            Cuba Percuma
          </Button>
        </div>

        {/* Mobile menu button */}
        <button 
          className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-card border-b border-border/50 animate-fade-in">
          <div className="px-5 py-4 flex flex-col gap-3">
            <button 
              onClick={() => scrollToSection('features')}
              className="py-3 text-left text-foreground font-medium border-b border-border/30"
            >
              Ciri-Ciri
            </button>
            <button 
              onClick={() => scrollToSection('about')}
              className="py-3 text-left text-foreground font-medium border-b border-border/30"
            >
              Tentang Kami
            </button>
            <div className="flex flex-col gap-2 pt-2">
              <Button 
                variant="outline"
                onClick={() => { navigate('/auth'); setIsMobileMenuOpen(false); }}
              >
                Log Masuk
              </Button>
              <Button 
                onClick={() => { navigate('/auth'); setIsMobileMenuOpen(false); }}
              >
                Cuba Percuma
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
