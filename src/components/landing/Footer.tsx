import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useLandingLanguage } from '@/contexts/LandingLanguageContext';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLandingLanguage();

  return (
    <footer className="py-12 px-5 bg-muted/30 border-t border-border/50">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & tagline */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>Autially</span>
            </div>
            <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>
              {t('footer.tagline')}
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm" style={{ fontFamily: 'Lexend, sans-serif' }}>
            <Link 
              to="/privacy" 
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {t('footer.privacy')}
            </Link>
            <Link 
              to="/terms" 
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {t('footer.terms')}
            </Link>
            <Link 
              to="/auth" 
              className="text-primary font-medium hover:underline"
            >
              {t('footer.login')}
            </Link>
          </div>
        </div>

        {/* Social & Contact */}
        <div className="mt-6 flex items-center justify-center gap-4 text-sm text-muted-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>
          <a href="https://facebook.com/autially" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Facebook</a>
          <span className="text-border">•</span>
          <a href="https://instagram.com/autially" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Instagram</a>
          <span className="text-border">•</span>
          <a href="mailto:hello@autially.world" className="hover:text-foreground transition-colors">hello@autially.world</a>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-border/50 text-center">
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Lexend, sans-serif' }}>
            © {currentYear} Autially.world. {t('footer.copyright')}
          </p>
          <p className="text-xs text-muted-foreground/70 mt-2" style={{ fontFamily: 'Lexend, sans-serif' }}>
            {t('footer.madeWith')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
