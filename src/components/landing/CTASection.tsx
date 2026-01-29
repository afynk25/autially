import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, ArrowRight } from 'lucide-react';

const CTASection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 px-5 bg-card">
      <div className="max-w-3xl mx-auto text-center">
        {/* Emotional headline */}
        <div className="mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            Anda sudah buat yang terbaik. <br className="hidden sm:block" />
            <span className="text-primary">Biar kami membantu.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Langkah pertama tidak perlu besar. Cuba Autially hari ini dan 
            lihat bagaimana kami boleh menyokong perjalanan anda.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            size="lg" 
            className="w-full sm:w-auto gap-2 text-lg px-10 py-7 shadow-elevated hover:shadow-glow"
            onClick={() => navigate('/auth')}
          >
            <Heart className="w-5 h-5" />
            Mula Percuma Sekarang
          </Button>
        </div>

        {/* Reassurance */}
        <p className="mt-6 text-sm text-muted-foreground">
          Tiada kad kredit diperlukan • Batalkan bila-bila masa
        </p>
      </div>
    </section>
  );
};

export default CTASection;
