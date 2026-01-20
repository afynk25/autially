import React, { useState } from 'react';
import { Heart, Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface ParentMiniGuidanceProps {
  className?: string;
}

const guidanceContent = {
  bm: {
    title: 'Meltdown Bukan Salah Anak Anda',
    intro: 'Anak anda bukan sengaja memberi anda masa yang susah. Mereka sedang mengalami masa yang susah.',
    points: [
      'Meltdown adalah tindak balas sistem saraf yang kewalahan — bukan tingkah laku yang dipilih.',
      'Anak anda tidak cuba menguji anda atau memanipulasi keadaan.',
      'Mereka telah kehilangan keupayaan untuk mengawal — sama seperti orang dewasa yang menangis ketika terlalu tertekan.',
      'Hukuman tidak membantu. Ia hanya menambah tekanan kepada sistem yang sudah tepu.',
      'Yang mereka perlukan adalah ruang yang selamat, kehadiran yang tenang, dan masa untuk pulih.',
    ],
    remember: 'Anda melakukan yang terbaik. Sokongan dan kasih sayang anda sudah cukup bermakna.',
    toggleLabel: 'English',
  },
  en: {
    title: "A Meltdown Is Not Your Child's Fault",
    intro: "Your child isn't giving you a hard time. They're having a hard time.",
    points: [
      "A meltdown is a nervous system response to overwhelm — not a chosen behavior.",
      "Your child is not trying to test you or manipulate the situation.",
      "They have lost the ability to regulate — just like an adult who cries when deeply stressed.",
      "Punishment does not help. It only adds more pressure to an already overloaded system.",
      "What they need is a safe space, calm presence, and time to recover.",
    ],
    remember: "You're doing your best. Your support and love already mean so much.",
    toggleLabel: 'Bahasa Malaysia',
  },
};

const ParentMiniGuidance: React.FC<ParentMiniGuidanceProps> = ({ className }) => {
  const { language } = useLanguage();
  const [displayLanguage, setDisplayLanguage] = useState<'bm' | 'en'>(language);
  const [isExpanded, setIsExpanded] = useState(false);

  const content = guidanceContent[displayLanguage];

  const toggleLanguage = () => {
    setDisplayLanguage(prev => prev === 'bm' ? 'en' : 'bm');
  };

  return (
    <Card 
      variant="warm" 
      className={cn(
        "overflow-hidden transition-all duration-300",
        className
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pastel-peach/50 flex items-center justify-center">
              <Heart className="w-5 h-5 text-calm-coral" />
            </div>
            <span className="text-foreground">{content.title}</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
          >
            <Globe className="w-3.5 h-3.5" />
            {content.toggleLabel}
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {/* Intro Quote */}
        <p className="text-base text-foreground font-medium mb-4 italic border-l-4 border-pastel-peach pl-4">
          "{content.intro}"
        </p>

        {/* Expandable Points */}
        <div className={cn(
          "space-y-3 overflow-hidden transition-all duration-300",
          isExpanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}>
          {content.points.map((point, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-pastel-peach mt-2 flex-shrink-0" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                {point}
              </p>
            </div>
          ))}
          
          {/* Remember Message */}
          <div className="mt-4 p-3 bg-pastel-peach/20 rounded-xl">
            <p className="text-sm text-foreground font-medium text-center">
              💛 {content.remember}
            </p>
          </div>
        </div>

        {/* Expand/Collapse Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-3 text-muted-foreground hover:text-foreground"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4 mr-2" />
              {displayLanguage === 'bm' ? 'Tutup' : 'Show less'}
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 mr-2" />
              {displayLanguage === 'bm' ? 'Baca lebih lanjut' : 'Read more'}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ParentMiniGuidance;
