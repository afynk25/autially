 import React from 'react';
 import { useNavigate } from 'react-router-dom';
 import { User, Sparkles, Play, X } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { cn } from '@/lib/utils';
 
 interface NoProfileModalProps {
   language: 'en' | 'bm';
   isFreeUser: boolean;
   onCreateProfile: () => void;
   onWatchGeneral?: () => void;
   onClose: () => void;
 }
 
 const NoProfileModal: React.FC<NoProfileModalProps> = ({
   language,
   isFreeUser,
   onCreateProfile,
   onWatchGeneral,
   onClose,
 }) => {
   const navigate = useNavigate();
 
   const handleCreateProfile = () => {
     // Navigate to profile page to create child profile
     navigate('/profile', { state: { openChildEditor: true } });
     onCreateProfile();
   };
 
   return (
     <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center px-6 animate-fade-in">
       {/* Close button */}
       <button
         onClick={onClose}
         className="absolute top-4 right-4 p-2 text-white/60 hover:text-white transition-colors"
         aria-label={language === 'bm' ? 'Tutup' : 'Close'}
       >
         <X className="w-6 h-6" />
       </button>
 
       <div className="max-w-sm w-full text-center">
         {/* Icon */}
         <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-pastel-lavender to-pastel-sky flex items-center justify-center">
           <User className="w-10 h-10 text-white" />
         </div>
 
         {/* Title */}
         <h2 className="text-2xl font-bold text-white mb-3">
           {language === 'bm' 
             ? 'Tambah Profil Anak'
             : 'Add Your Child\'s Profile'}
         </h2>
 
         {/* Description */}
         <p className="text-white/70 text-sm leading-relaxed mb-8">
           {language === 'bm'
             ? 'Dengan profil anak, video akan disesuaikan berdasarkan keperluan dan minat mereka untuk pengalaman yang lebih bermakna.'
             : 'With a child profile, videos will be personalized based on their needs and interests for a more meaningful experience.'}
         </p>
 
         {/* Benefits list */}
         <div className="space-y-3 mb-8">
           {[
             language === 'bm' ? '✨ Video disesuaikan dengan keperluan anak' : '✨ Videos tailored to your child\'s needs',
             language === 'bm' ? '🎯 Cadangan aktiviti yang bersesuaian' : '🎯 Personalized activity suggestions',
             language === 'bm' ? '📊 Jejak kemajuan pembelajaran' : '📊 Track learning progress',
           ].map((benefit, index) => (
             <div
               key={index}
               className="text-sm text-white/80 text-left px-4 py-2 rounded-lg bg-white/5"
             >
               {benefit}
             </div>
           ))}
         </div>
 
         {/* Actions */}
         <div className="space-y-3">
           <Button
             onClick={handleCreateProfile}
             className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold"
           >
             <Sparkles className="w-5 h-5 mr-2" />
             {language === 'bm' ? 'Buat Profil Anak' : 'Create Child Profile'}
           </Button>
 
           {/* Watch General option for free users */}
           {isFreeUser && onWatchGeneral && (
             <Button
               onClick={onWatchGeneral}
               variant="ghost"
               className="w-full h-12 rounded-xl text-white/70 hover:text-white hover:bg-white/10"
             >
               <Play className="w-5 h-5 mr-2" />
               {language === 'bm' ? 'Tonton Versi Umum' : 'Watch General Version'}
             </Button>
           )}
         </div>
 
         {/* Note for free users */}
         {isFreeUser && (
           <p className="text-white/40 text-xs mt-6">
             {language === 'bm'
               ? 'Versi umum tidak dipersonalisasi'
               : 'General version is not personalized'}
           </p>
         )}
       </div>
     </div>
   );
 };
 
 export default NoProfileModal;