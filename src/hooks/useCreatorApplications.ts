import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc,
  setDoc,
  deleteDoc,
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export type RoleType = 'parent' | 'teacher' | 'therapist' | 'school';
export type ContentType = 'education' | 'therapy' | 'songs' | 'routines' | 'sensory' | 'other';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface CreatorApplication {
  id?: string;
  userId: string;
  applicantName: string;
  email: string;
  roleType: RoleType;
  organizationName?: string;
  experienceDescription: string;
  contentType: ContentType[];
  sampleLinks: string[];
  exampleLinks?: string[];
  agreedToGuidelines?: boolean;
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt?: Timestamp;
  reviewedAt?: Timestamp;
  reviewedBy?: string;
}

export const useCreatorApplications = () => {
  const { user } = useAuth();
  const [myApplication, setMyApplication] = useState<CreatorApplication | null>(null);
  const [allApplications, setAllApplications] = useState<CreatorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  // Load user's own application
  const loadMyApplication = useCallback(async () => {
    if (!user?.uid) {
      setMyApplication(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const applicationsRef = collection(db, 'creator_applications');
      const q = query(applicationsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const docSnap = snapshot.docs[0];
        setMyApplication({
          id: docSnap.id,
          ...docSnap.data(),
        } as CreatorApplication);
      } else {
        setMyApplication(null);
      }
    } catch (err) {
      console.error('Error loading application:', err);
      setError('Failed to load application');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  // Load all applications (admin only)
  const loadAllApplications = useCallback(async () => {
    try {
      setLoading(true);
      const applicationsRef = collection(db, 'creator_applications');
      const q = query(applicationsRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);

      const apps: CreatorApplication[] = [];
      snapshot.forEach((docSnap) => {
        apps.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as CreatorApplication);
      });

      setAllApplications(apps);
    } catch (err) {
      console.error('Error loading applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyApplication();
  }, [loadMyApplication]);

  // Submit new application with exact schema required
  const submitApplication = async (
    applicationData: Omit<CreatorApplication, 'id' | 'userId' | 'status' | 'createdAt' | 'exampleLinks' | 'agreedToGuidelines'>
  ): Promise<{ success: boolean; error?: string }> => {
    // Prevent duplicate submissions
    if (submittingRef.current || isSubmitting) {
      return { success: false, error: 'Submission in progress' };
    }

    if (!user?.uid) {
      return { success: false, error: 'User not authenticated' };
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // CRITICAL: Check creators/{uid}.status before allowing submission
      // If already approved, block the write entirely
      const creatorRef = doc(db, 'creators', user.uid);
      const creatorSnap = await getDoc(creatorRef);
      if (creatorSnap.exists() && creatorSnap.data()?.status === 'approved') {
        return { 
          success: false, 
          error: 'You are already an approved creator.' 
        };
      }

      // Check if user already has a pending application
      const applicationsRef = collection(db, 'creator_applications');
      const existingQuery = query(
        applicationsRef,
        where('userId', '==', user.uid),
        where('status', '==', 'pending')
      );
      const existingSnapshot = await getDocs(existingQuery);

      if (!existingSnapshot.empty) {
        return { 
          success: false, 
          error: 'Permohonan tidak dapat dihantar. Sila cuba lagi atau hubungi sokongan.' 
        };
      }

      // Submit with exact schema as specified
      const newApplication = {
        userId: user.uid,
        exampleLinks: applicationData.sampleLinks.filter((l) => l.trim()),
        agreedToGuidelines: true,
        status: 'pending' as ApplicationStatus,
        createdAt: serverTimestamp(),
        // Also store additional fields for admin review
        applicantName: applicationData.applicantName,
        email: applicationData.email,
        roleType: applicationData.roleType,
        organizationName: applicationData.organizationName || null,
        experienceDescription: applicationData.experienceDescription,
        contentType: applicationData.contentType,
        sampleLinks: applicationData.sampleLinks.filter((l) => l.trim()),
      };

      const docRef = await addDoc(applicationsRef, newApplication);
      
      setMyApplication({
        id: docRef.id,
        ...newApplication,
        userId: user.uid,
        status: 'pending',
      } as CreatorApplication);

      return { success: true };
    } catch (err: any) {
      // Log full error for debugging
      console.error('Full error submitting application:', err);
      console.error('Error code:', err?.code);
      console.error('Error message:', err?.message);

      // Handle Firestore permission-denied error
      if (err?.code === 'permission-denied') {
        return { 
          success: false, 
          error: 'Permohonan tidak dapat dihantar. Sila cuba lagi atau hubungi sokongan.' 
        };
      }

      // Generic error fallback
      return { 
        success: false, 
        error: 'Permohonan tidak dapat dihantar. Sila cuba lagi atau hubungi sokongan.' 
      };
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Approve application (admin only)
  const approveApplication = async (applicationId: string, adminUid: string): Promise<boolean> => {
    try {
      // Update application status
      const appRef = doc(db, 'creator_applications', applicationId);
      const appSnap = await getDoc(appRef);
      
      if (!appSnap.exists()) {
        throw new Error('Application not found');
      }

      const appData = appSnap.data() as CreatorApplication;

      // Archive the application: mark as approved + read-only flag
      await updateDoc(appRef, {
        status: 'approved',
        archived: true,
        reviewedAt: serverTimestamp(),
        reviewedBy: adminUid,
      });

      // Update creators/{userId}.status to 'approved' (single source of truth)
      const creatorRef = doc(db, 'creators', appData.userId);
      const creatorSnap = await getDoc(creatorRef);
      if (creatorSnap.exists()) {
        await updateDoc(creatorRef, {
          status: 'approved',
          approvedAt: serverTimestamp(),
          approvedBy: adminUid,
          // Clear any onboarding-related fields
          onboardingStep: null,
          onboardingComplete: null,
        });
      } else {
        // Create the creators doc if it doesn't exist yet
        await setDoc(creatorRef, {
          userId: appData.userId,
          role: 'creator',
          status: 'approved',
          agreedToEthics: true,
          createdAt: serverTimestamp(),
          approvedAt: serverTimestamp(),
          approvedBy: adminUid,
        });
      }

      // Clear any onboarding_steps doc for this user (if it exists)
      try {
        const onboardingRef = doc(db, 'onboarding_steps', appData.userId);
        await deleteDoc(onboardingRef);
      } catch {
        // Silently ignore — doc may not exist
      }

      // Also update user's role in profiles collection
      const profileRef = doc(db, 'profiles', appData.userId);
      await updateDoc(profileRef, {
        role: 'creator',
        updatedAt: serverTimestamp(),
      });

      // Update local state
      setAllApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: 'approved' } : app
        )
      );

      return true;
    } catch (err) {
      console.error('Error approving application:', err);
      return false;
    }
  };

  // Reject application (admin only)
  const rejectApplication = async (
    applicationId: string, 
    adminUid: string, 
    notes?: string
  ): Promise<boolean> => {
    try {
      const appRef = doc(db, 'creator_applications', applicationId);

      await updateDoc(appRef, {
        status: 'rejected',
        adminNotes: notes || '',
        reviewedAt: serverTimestamp(),
        reviewedBy: adminUid,
      });

      // Update local state
      setAllApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: 'rejected', adminNotes: notes } : app
        )
      );

      return true;
    } catch (err) {
      console.error('Error rejecting application:', err);
      return false;
    }
  };

  // Check if user has pending or approved application
  const hasApplication = myApplication !== null;
  const applicationStatus = myApplication?.status || null;
  const canApply = !hasApplication;

  return {
    myApplication,
    allApplications,
    loading,
    error,
    isSubmitting,
    hasApplication,
    applicationStatus,
    canApply,
    submitApplication,
    approveApplication,
    rejectApplication,
    loadAllApplications,
    reloadMyApplication: loadMyApplication,
  };
};
