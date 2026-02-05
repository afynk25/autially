 import React, { useEffect, useState } from 'react';
 import { User, Plus, Check } from 'lucide-react';
 import { cn } from '@/lib/utils';
 import { ChildProfile } from '@/hooks/useFirestoreProfile';
 
 interface ChildProfilePickerProps {
   children: ChildProfile[];
   lastUsedChildName: string | null;
   language: 'en' | 'bm';
   onSelectChild: (child: ChildProfile) => void;
   onAddNewChild?: () => void;
 }
 
 const ChildProfilePicker: React.FC<ChildProfilePickerProps> = ({
   children,
   lastUsedChildName,
   language,
   onSelectChild,
   onAddNewChild,
 }) => {
   const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null);
   const [isAnimating, setIsAnimating] = useState(false);
 
   // Auto-select last used child after animation
   useEffect(() => {
     if (lastUsedChildName && children.length > 0) {
       const lastUsed = children.find(c => c.name === lastUsedChildName);
       if (lastUsed) {
         // Short delay for visual effect
         const timer = setTimeout(() => {
           setSelectedChild(lastUsed);
           setIsAnimating(true);
           // Proceed after selection animation
           setTimeout(() => {
             onSelectChild(lastUsed);
           }, 600);
         }, 300);
         return () => clearTimeout(timer);
       }
     }
   }, [lastUsedChildName, children, onSelectChild]);
 
   const handleSelectChild = (child: ChildProfile) => {
     if (isAnimating) return;
     setSelectedChild(child);
     setIsAnimating(true);
     
     // Save to localStorage for next time
     localStorage.setItem('autially_last_video_child', child.name);
     
     // Brief animation before proceeding
     setTimeout(() => {
       onSelectChild(child);
     }, 400);
   };
 
   // Get initials from child name
   const getInitials = (name: string) => {
     return name
       .split(' ')
       .map(n => n[0])
       .join('')
       .toUpperCase()
       .slice(0, 2);
   };
 
   // Generate consistent color from name
   const getProfileColor = (name: string) => {
     const colors = [
       'from-pastel-lavender to-pastel-sky',
       'from-pastel-peach to-pastel-mint',
       'from-pastel-sky to-pastel-lavender',
       'from-pastel-mint to-pastel-peach',
     ];
     const index = name.charCodeAt(0) % colors.length;
     return colors[index];
   };
 
   return (
     <div className="fixed inset-0 z-[100] bg-gradient-to-b from-black via-black/95 to-black/90 flex flex-col items-center justify-center px-6 animate-fade-in">
       {/* Curved decoration at bottom - Netflix style */}
       <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/50 to-transparent" />
       <div className="absolute bottom-0 left-0 right-0">
         <svg viewBox="0 0 1440 120" className="w-full h-24 text-black/30">
           <path
             fill="currentColor"
             d="M0,64 C480,120 960,120 1440,64 L1440,120 L0,120 Z"
           />
         </svg>
       </div>
 
       {/* Title */}
       <h2 className="text-white/90 text-xl font-medium mb-10 tracking-wide">
         {language === 'bm' ? 'Pilih profil' : 'Choose your profile'}
       </h2>
 
       {/* Profile Grid */}
       <div className="grid grid-cols-3 gap-5 max-w-sm mx-auto">
         {children.map((child, index) => (
           <button
             key={child.name}
             onClick={() => handleSelectChild(child)}
             disabled={isAnimating}
             className={cn(
               "flex flex-col items-center gap-2 group transition-all duration-300",
               selectedChild?.name === child.name && "scale-110",
               isAnimating && selectedChild?.name !== child.name && "opacity-30 scale-90"
             )}
             style={{ animationDelay: `${index * 100}ms` }}
           >
             {/* Profile Avatar */}
             <div
               className={cn(
                 "relative w-20 h-20 rounded-xl overflow-hidden transition-all duration-300",
                 "ring-2 ring-transparent group-hover:ring-white/30",
                 selectedChild?.name === child.name && "ring-4 ring-primary"
               )}
             >
               {child.photoURL ? (
                 <img
                   src={child.photoURL}
                   alt={child.name}
                   className="w-full h-full object-cover"
                 />
               ) : (
                 <div className={cn(
                   "w-full h-full flex items-center justify-center bg-gradient-to-br",
                   getProfileColor(child.name)
                 )}>
                   <span className="text-2xl font-bold text-white/90">
                     {getInitials(child.name)}
                   </span>
                 </div>
               )}
               
               {/* Selection indicator */}
               {selectedChild?.name === child.name && (
                 <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                   <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center animate-scale-in">
                     <Check className="w-5 h-5 text-primary-foreground" />
                   </div>
                 </div>
               )}
             </div>
             
             {/* Name */}
             <span className={cn(
               "text-white/80 text-sm font-medium transition-colors",
               selectedChild?.name === child.name && "text-white"
             )}>
               {child.name}
             </span>
           </button>
         ))}
 
         {/* Add New Profile Button - Only show if onAddNewChild is provided */}
         {onAddNewChild && (
           <button
             onClick={onAddNewChild}
             disabled={isAnimating}
             className="flex flex-col items-center gap-2 group"
           >
             <div className="w-20 h-20 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center transition-all duration-200 group-hover:bg-white/20 group-hover:border-white/30">
               <Plus className="w-8 h-8 text-white/60 group-hover:text-white/80" />
             </div>
             <span className="text-white/60 text-sm font-medium group-hover:text-white/80">
               {language === 'bm' ? 'Tambah' : 'Add'}
             </span>
           </button>
         )}
       </div>
 
       {/* Subtle hint */}
       <p className="text-white/40 text-xs mt-8 text-center">
         {language === 'bm' 
           ? 'Video akan disesuaikan untuk pengalaman anak anda'
           : 'Videos will be personalized for your child\'s experience'}
       </p>
     </div>
   );
 };
 
 export default ChildProfilePicker;