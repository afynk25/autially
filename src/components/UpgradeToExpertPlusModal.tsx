import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Image, Video, Sparkles, ArrowRight, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface UpgradeToExpertPlusModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerType?: 'image' | 'video' | 'analysis';
}

const UpgradeToExpertPlusModal: React.FC<UpgradeToExpertPlusModalProps> = ({
  open,
  onOpenChange,
  triggerType = 'analysis',
}) => {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const handleUpgrade = () => {
    onOpenChange(false);
    navigate('/subscription');
  };

  const getTriggerIcon = () => {
    switch (triggerType) {
      case 'image':
        return <Image className="w-6 h-6" />;
      case 'video':
        return <Video className="w-6 h-6" />;
      default:
        return <Sparkles className="w-6 h-6" />;
    }
  };

  const getTriggerText = () => {
    if (language === 'bm') {
      switch (triggerType) {
        case 'image':
          return 'Muat naik gambar';
        case 'video':
          return 'Muat naik video';
        default:
          return 'Analisis mendalam';
      }
    }
    switch (triggerType) {
      case 'image':
        return 'Image upload';
      case 'video':
        return 'Video upload';
      default:
        return 'Deep analysis';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center space-y-4">
          {/* Icon */}
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <Crown className="w-8 h-8" />
          </div>

          <DialogTitle className="text-xl font-bold text-center">
            {language === 'bm' 
              ? 'Naik Taraf ke Mimi Expert Plus' 
              : 'Upgrade to Mimi Expert Plus'}
          </DialogTitle>

          <DialogDescription className="text-center text-muted-foreground">
            {language === 'bm'
              ? 'Fungsi ini memerlukan analisis lebih mendalam.'
              : 'This feature requires deeper analysis capabilities.'}
          </DialogDescription>
        </DialogHeader>

        {/* Feature that triggered */}
        <div className="my-4 p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-3 text-purple-700 dark:text-purple-300">
            {getTriggerIcon()}
            <div>
              <p className="font-medium">{getTriggerText()}</p>
              <p className="text-sm text-purple-600/70 dark:text-purple-400/70">
                {language === 'bm'
                  ? 'Tersedia dalam Mimi Expert Plus'
                  : 'Available in Mimi Expert Plus'}
              </p>
            </div>
          </div>
        </div>

        {/* Features list */}
        <div className="space-y-3 mb-6">
          <h4 className="font-medium text-sm text-muted-foreground">
            {language === 'bm' ? 'Dengan Expert Plus, anda boleh:' : 'With Expert Plus, you can:'}
          </h4>
          <ul className="space-y-2">
            {[
              {
                icon: <Image className="w-4 h-4" />,
                bm: 'Muat naik gambar situasi',
                en: 'Upload situation images',
              },
              {
                icon: <Video className="w-4 h-4" />,
                bm: 'Muat naik video pendek',
                en: 'Upload short videos',
              },
              {
                icon: <Sparkles className="w-4 h-4" />,
                bm: 'Analisis situasi mendalam',
                en: 'Deep situation analysis',
              },
            ].map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <span className="text-purple-500">{feature.icon}</span>
                <span>{language === 'bm' ? feature.bm : feature.en}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Price */}
        <div className="text-center mb-4">
          <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">RM69</span>
          <span className="text-muted-foreground">
            {language === 'bm' ? ' / bulan' : ' / month'}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Button
            onClick={handleUpgrade}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2"
          >
            {language === 'bm' ? 'Upgrade Sekarang' : 'Upgrade Now'}
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="w-full text-muted-foreground"
          >
            {language === 'bm' ? 'Tidak, terima kasih' : 'No, thanks'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpgradeToExpertPlusModal;
