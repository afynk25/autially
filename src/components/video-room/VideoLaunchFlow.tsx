 import React, { useState, useCallback, useEffect } from 'react';
 import { ChildProfile } from '@/hooks/useFirestoreProfile';
 import VideoLaunchSplash from './VideoLaunchSplash';
 import ChildProfilePicker from './ChildProfilePicker';
 import NoProfileModal from './NoProfileModal';
 
 export type LaunchFlowStep = 'splash' | 'profile-picker' | 'no-profile' | 'ready';
 
 interface VideoLaunchFlowProps {
   isOpen: boolean;
   childProfile: ChildProfile | null;
   language: 'en' | 'bm';
   isFreeUser: boolean;
   onComplete: (selectedChild: ChildProfile | null, isGeneral: boolean) => void;
   onCancel: () => void;
 }
 
 const VideoLaunchFlow: React.FC<VideoLaunchFlowProps> = ({
   isOpen,
   childProfile,
   language,
   isFreeUser,
   onComplete,
   onCancel,
 }) => {
   const [currentStep, setCurrentStep] = useState<LaunchFlowStep>('splash');
   const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null);
 
   // Get last used child from localStorage
   const getLastUsedChild = useCallback(() => {
     return localStorage.getItem('autially_last_video_child');
   }, []);
 
   // Reset flow when opened
   useEffect(() => {
     if (isOpen) {
       setCurrentStep('splash');
       setSelectedChild(null);
     }
   }, [isOpen]);
 
   // Handle splash complete
   const handleSplashComplete = useCallback(() => {
     // Check if child profile exists
     if (childProfile?.name) {
       // Show profile picker (even for single child for consistent UX)
       setCurrentStep('profile-picker');
     } else {
       // No child profile - show create profile modal
       setCurrentStep('no-profile');
     }
   }, [childProfile]);
 
   // Handle child selection from picker
   const handleSelectChild = useCallback((child: ChildProfile) => {
     setSelectedChild(child);
     // Save to localStorage
     localStorage.setItem('autially_last_video_child', child.name);
     // Proceed to video
     onComplete(child, false);
   }, [onComplete]);
 
   // Handle "Watch General" for free users
   const handleWatchGeneral = useCallback(() => {
     onComplete(null, true);
   }, [onComplete]);
 
   // Handle create profile navigation
   const handleCreateProfile = useCallback(() => {
     onCancel();
   }, [onCancel]);
 
   if (!isOpen) return null;
 
   // Render current step
   switch (currentStep) {
     case 'splash':
       return (
         <VideoLaunchSplash
           onComplete={handleSplashComplete}
           duration={1500}
         />
       );
 
     case 'profile-picker':
       // For now, we only support single child profile
       // Wrap the single child in an array for the picker
       const childrenArray = childProfile?.name ? [childProfile] : [];
       const lastUsedName = getLastUsedChild();
       
       return (
         <ChildProfilePicker
           children={childrenArray}
           lastUsedChildName={lastUsedName}
           language={language}
           onSelectChild={handleSelectChild}
         />
       );
 
     case 'no-profile':
       return (
         <NoProfileModal
           language={language}
           isFreeUser={isFreeUser}
           onCreateProfile={handleCreateProfile}
           onWatchGeneral={isFreeUser ? handleWatchGeneral : undefined}
           onClose={onCancel}
         />
       );
 
     default:
       return null;
   }
 };
 
 export default VideoLaunchFlow;