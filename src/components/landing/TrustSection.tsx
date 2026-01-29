import React from 'react';
import { Heart, Users, BookOpen, Shield } from 'lucide-react';

const trustPoints = [
  {
    icon: Heart,
    title: 'Dibina Dengan Kasih Sayang',
    description: 'Dicipta oleh pasukan yang memahami cabaran ibu bapa anak autisme.',
  },
  {
    icon: Users,
    title: 'Pandangan Ibu Bapa Sebenar',
    description: 'Setiap ciri diuji dan disemak oleh ibu bapa dalam komuniti kami.',
  },
  {
    icon: BookOpen,
    title: 'Berasaskan Kajian',
    description: 'Kandungan kami disokong oleh penyelidikan autism terkini.',
  },
  {
    icon: Shield,
    title: 'Bukan Nasihat Perubatan',
    description: 'Autially adalah alat sokongan pendidikan, bukan pengganti pakar.',
  },
];

const TrustSection: React.FC = () => {
  return (
    <section className="py-20 px-5 bg-gradient-to-b from-background to-pastel-mint/20">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main trust message */}
        <div className="mb-14">
          <p className="text-sm font-medium text-primary mb-3 uppercase tracking-wide">
            Kenapa Percaya Autially?
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-5">
            Dibina dengan hati, untuk keluarga seperti anda
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Kami tidak membuat janji-janji kosong. Autially adalah alat sokongan 
            yang direka untuk membantu anda dalam perjalanan unik anda.
          </p>
        </div>

        {/* Trust points grid */}
        <div className="grid sm:grid-cols-2 gap-6 text-left">
          {trustPoints.map((point, index) => (
            <div 
              key={index}
              className="flex items-start gap-4 p-5 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <point.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  {point.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {point.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 p-4 rounded-xl bg-muted/50 text-sm text-muted-foreground">
          <p>
            <strong>Nota Penting:</strong> Autially adalah platform sokongan pendidikan dan 
            bukan pengganti diagnosis atau rawatan profesional. Sentiasa rujuk pakar untuk 
            nasihat perubatan.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
