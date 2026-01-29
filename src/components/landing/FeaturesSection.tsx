import React from 'react';
import { Brain, Shield, BookHeart, Gamepad2, Bell, FileText } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Pendamping Mesra',
    description: 'Mimi menjawab soalan anda dengan bahasa mudah difahami, tanpa istilah klinikal yang menakutkan.',
    color: 'bg-pastel-mint',
  },
  {
    icon: BookHeart,
    title: 'Penjelasan Untuk Ibu Bapa',
    description: 'Setiap panduan ditulis khusus untuk ibu bapa, bukan pakar perubatan.',
    color: 'bg-pastel-sky',
  },
  {
    icon: Gamepad2,
    title: 'Aktiviti Menenangkan',
    description: 'Permainan pernafasan dan sensori yang membantu anak anda bertenang.',
    color: 'bg-pastel-lavender',
  },
  {
    icon: Bell,
    title: 'Peringatan Pintar',
    description: 'Terima notifikasi untuk temu janji, ubat, dan rutin penting.',
    color: 'bg-pastel-peach',
  },
  {
    icon: FileText,
    title: 'Laporan Perkembangan',
    description: 'Ringkasan AI mingguan yang membantu anda berkongsi dengan ahli terapi.',
    color: 'bg-pastel-cream',
  },
  {
    icon: Shield,
    title: 'Selamat & Peribadi',
    description: 'Data anda adalah milik anda. Tiada iklan, tiada perkongsian dengan pihak ketiga.',
    color: 'bg-pastel-yellow',
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-20 px-5 bg-card">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            Ciri-Ciri Utama
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            Semua yang anda perlukan, dalam satu tempat
          </h2>
        </div>

        {/* Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="p-6 rounded-2xl bg-background border border-border/50 hover:shadow-card transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-5`}>
                <feature.icon className="w-7 h-7 text-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
