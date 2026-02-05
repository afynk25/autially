 import React, { useEffect, useState } from 'react';
 import { cn } from '@/lib/utils';
 
 interface VideoLaunchSplashProps {
   onComplete: () => void;
   duration?: number;
 }
 
 const VideoLaunchSplash: React.FC<VideoLaunchSplashProps> = ({
   onComplete,
   duration = 1500,
 }) => {
   const [isVisible, setIsVisible] = useState(true);
   const [isFadingOut, setIsFadingOut] = useState(false);
 
   useEffect(() => {
     // Start fade out after duration minus fade time
     const fadeTimer = setTimeout(() => {
       setIsFadingOut(true);
     }, duration - 300);
 
     // Complete and call callback
     const completeTimer = setTimeout(() => {
       setIsVisible(false);
       onComplete();
     }, duration);
 
     return () => {
       clearTimeout(fadeTimer);
       clearTimeout(completeTimer);
     };
   }, [duration, onComplete]);
 
   if (!isVisible) return null;
 
   return (
     <div
       className={cn(
         "fixed inset-0 z-[100] bg-black flex items-center justify-center transition-opacity duration-300",
         isFadingOut ? "opacity-0" : "opacity-100"
       )}
     >
       {/* Autially Logo */}
       <div className="flex flex-col items-center gap-4 animate-scale-in">
         {/* Logo Mark - Stylized "A" with heart */}
         <div className="relative">
           <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center shadow-2xl">
             <span className="text-5xl font-black text-primary-foreground tracking-tighter">
               A
             </span>
           </div>
           {/* Subtle glow effect */}
           <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/30 via-accent/30 to-primary/30 blur-xl -z-10 animate-pulse" />
         </div>
         
         {/* Brand Name */}
         <div className="flex items-center gap-1">
           <span className="text-3xl font-bold text-white tracking-wide">
             Auti
           </span>
           <span className="text-3xl font-bold text-primary tracking-wide">
             Ally
           </span>
         </div>
         
         {/* Tagline */}
         <p className="text-white/60 text-sm font-medium tracking-wider uppercase">
           Video Room
         </p>
       </div>
     </div>
   );
 };
 
 export default VideoLaunchSplash;