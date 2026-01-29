import React from 'react';
import { Heart, HelpCircle, Clock, Users } from 'lucide-react';

const challenges = [
  {
    icon: HelpCircle,
    title: 'Tidak tahu di mana bermula',
    description: 'Maklumat tentang autisme tersebar dan mengelirukan.',
  },
  {
    icon: Heart,
    title: 'Rasa keseorangan',
    description: 'Tiada siapa yang benar-benar faham cabaran harian anda.',
  },
  {
    icon: Clock,
    title: 'Masa yang terhad',
    description: 'Sukar mencari masa untuk belajar dan memahami.',
  },
  {
    icon: Users,
    title: 'Kurang sokongan',
    description: 'Pakar dan terapis mahal dan sukar dicapai.',
  },
];

const ProblemSection: React.FC = () => {
  return (
    <section className="py-20 px-5 bg-card">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            Kami Faham
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            Menjadi ibu bapa anak autisme tidak mudah
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Setiap hari membawa cabaran baru, dan kadang-kadang perasaan 
            keliru atau tidak berdaya itu sangat nyata. Anda tidak bersendirian.
          </p>
        </div>

        {/* Challenge cards */}
        <div className="grid sm:grid-cols-2 gap-6">
          {challenges.map((challenge, index) => (
            <div 
              key={index}
              className="p-6 rounded-2xl bg-background border border-border/50 hover:shadow-card transition-shadow duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-pastel-peach/50 flex items-center justify-center mb-4">
                <challenge.icon className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {challenge.title}
              </h3>
              <p className="text-muted-foreground">
                {challenge.description}
              </p>
            </div>
          ))}
        </div>

        {/* Empathetic bridge */}
        <div className="mt-14 text-center">
          <p className="text-lg text-foreground font-medium">
            Tetapi ada cara yang lebih baik...
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
