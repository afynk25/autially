import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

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
              <span className="text-xl font-bold text-foreground">Autially</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Menyokong keluarga autism dengan kasih sayang
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm">
            <Link 
              to="/privacy" 
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Polisi Privasi
            </Link>
            <Link 
              to="/terms" 
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Terma Perkhidmatan
            </Link>
            <Link 
              to="/auth" 
              className="text-primary font-medium hover:underline"
            >
              Log Masuk
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-border/50 text-center">
          <p className="text-sm text-muted-foreground">
            © {currentYear} Autially. Hak cipta terpelihara.
          </p>
          <p className="text-xs text-muted-foreground/70 mt-2">
            Dibuat dengan 💚 untuk keluarga Malaysia & Asia Tenggara
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
