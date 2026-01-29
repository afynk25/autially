import React from 'react';
import { MessageCircleHeart, BookOpen, Calendar, TrendingUp } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: MessageCircleHeart,
    title: 'Tanya Mimi',
    description: 'AI pendamping mesra yang menjawab soalan anda tentang autism dengan penjelasan mudah dan penuh empati.',
    color: 'bg-pastel-mint',
  },
  {
    number: '02',
    icon: BookOpen,
    title: 'Belajar Langkah Demi Langkah',
    description: 'Modul pendidikan yang direka khas untuk ibu bapa. Belajar pada kadar anda sendiri.',
    color: 'bg-pastel-sky',
  },
  {
    number: '03',
    icon: Calendar,
    title: 'Urus Jadual Harian',
    description: 'Cipta rutin visual untuk anak anda. Jejak kemajuan dan rayakan setiap pencapaian kecil.',
    color: 'bg-pastel-lavender',
  },
  {
    number: '04',
    icon: TrendingUp,
    title: 'Pantau Perkembangan',
    description: 'Lihat corak mood dan tingkah laku. Laporan mingguan membantu anda memahami anak dengan lebih baik.',
    color: 'bg-pastel-peach',
  },
];

const SolutionSection: React.FC = () => {
  return (
    <section id="features" className="py-20 px-5 bg-gradient-hero">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            Bagaimana Autially Membantu
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            Bimbingan yang anda perlukan, bila-bila masa
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Autially menggabungkan teknologi AI dengan pendekatan penuh kasih sayang 
            untuk membantu anda memahami dan menyokong anak anda.
          </p>
        </div>

        {/* Solution steps */}
        <div className="space-y-8">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="flex flex-col md:flex-row items-start gap-6 p-6 md:p-8 rounded-3xl bg-card shadow-card hover:shadow-elevated transition-shadow duration-300"
            >
              {/* Step number & icon */}
              <div className="flex-shrink-0">
                <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center`}>
                  <step.icon className="w-8 h-8 text-foreground" />
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-bold text-primary">{step.number}</span>
                  <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                </div>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
