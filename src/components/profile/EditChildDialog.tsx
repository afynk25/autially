import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import ProfileImageUpload from './ProfileImageUpload';
import ProfileCompleteCelebration from '@/components/ProfileCompleteCelebration';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { ChildProfile } from '@/hooks/useFirestoreProfile';

const childSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  age: z.coerce.number().min(0).max(25),
  dateOfBirth: z.string().optional(),
  notes: z.string().max(500).optional(),
  sensoryPreferences: z.string().max(300).optional(),
  triggers: z.string().max(300).optional(),
  calmingStrategies: z.string().max(300).optional(),
});

type ChildFormData = z.infer<typeof childSchema>;

interface EditChildDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childProfile: ChildProfile;
  onSave: (data: Partial<ChildProfile>) => Promise<boolean>;
}

// Key for tracking if celebration was shown
const CELEBRATION_SHOWN_KEY = 'autially-profile-celebration-shown';

const EditChildDialog: React.FC<EditChildDialogProps> = ({ 
  open, 
  onOpenChange,
  childProfile,
  onSave 
}) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const { refreshChild, hasActiveChild } = useActiveChild();
  const [photoURL, setPhotoURL] = useState(childProfile.photoURL || '');
  const [showCelebration, setShowCelebration] = useState(false);
  const [savedChildName, setSavedChildName] = useState('');

  // Check if this is a first-time profile (no name yet)
  const isFirstTimeProfile = !childProfile.name?.trim();

  const form = useForm<ChildFormData>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      name: childProfile.name || '',
      age: childProfile.age || 0,
      dateOfBirth: childProfile.dateOfBirth || '',
      notes: childProfile.notes || '',
      sensoryPreferences: childProfile.sensoryPreferences || '',
      triggers: childProfile.triggers || '',
      calmingStrategies: childProfile.calmingStrategies || '',
    },
  });

  // Reset form when dialog opens with current data
  useEffect(() => {
    if (open) {
      form.reset({
        name: childProfile.name || '',
        age: childProfile.age || 0,
        dateOfBirth: childProfile.dateOfBirth || '',
        notes: childProfile.notes || '',
        sensoryPreferences: childProfile.sensoryPreferences || '',
        triggers: childProfile.triggers || '',
        calmingStrategies: childProfile.calmingStrategies || '',
      });
      setPhotoURL(childProfile.photoURL || '');
    }
  }, [open, childProfile, form]);

  const handleImageUploaded = async (url: string) => {
    setPhotoURL(url);
    // Save immediately when image is uploaded
    await onSave({ photoURL: url });
  };

  // Check if celebration was already shown for this user
  const wasCelebrationShown = (): boolean => {
    if (!authUser?.uid) return true;
    const shown = localStorage.getItem(`${CELEBRATION_SHOWN_KEY}-${authUser.uid}`);
    return shown === 'true';
  };

  // Mark celebration as shown
  const markCelebrationShown = () => {
    if (authUser?.uid) {
      localStorage.setItem(`${CELEBRATION_SHOWN_KEY}-${authUser.uid}`, 'true');
    }
  };

  const onSubmit = async (data: ChildFormData) => {
    const success = await onSave({
      name: data.name,
      age: data.age,
      dateOfBirth: data.dateOfBirth || '',
      notes: data.notes || '',
      sensoryPreferences: data.sensoryPreferences || '',
      triggers: data.triggers || '',
      calmingStrategies: data.calmingStrategies || '',
      photoURL,
    });

    if (success) {
      // CRITICAL: Immediately refresh the global child state after save
      // This ensures hasActiveChild updates across all features (Mimi, Modules, etc.)
      refreshChild();
      
      // Check if this is first-time completion (was empty before, now has name)
      const isFirstCompletion = isFirstTimeProfile && data.name.trim() && !wasCelebrationShown();
      
      if (isFirstCompletion) {
        // Show celebration for first-time profile completion
        setSavedChildName(data.name);
        markCelebrationShown();
        onOpenChange(false);
        // Slight delay to let dialog close before celebration opens
        setTimeout(() => setShowCelebration(true), 300);
      } else {
        // Regular update - just show toast
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm' ? 'Profil anak dikemaskini' : 'Child profile updated',
        });
        onOpenChange(false);
      }
    } else {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal mengemaskini profil' : 'Failed to update profile',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'bm' ? 'Kemaskini Profil Anak' : 'Update Child Profile'}
          </DialogTitle>
        </DialogHeader>

        {/* Profile Image Upload */}
        <div className="flex justify-center py-4">
          <ProfileImageUpload
            currentImageUrl={photoURL}
            userId={authUser?.uid || ''}
            type="child"
            onImageUploaded={handleImageUploaded}
            size="lg"
          />
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Nama Anak' : 'Child Name'}</FormLabel>
                  <FormControl>
                    <Input placeholder={language === 'bm' ? 'Nama anak' : 'Child name'} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === 'bm' ? 'Umur' : 'Age'}</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={25} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === 'bm' ? 'Tarikh Lahir' : 'Date of Birth'}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="sensoryPreferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Keutamaan Sensori' : 'Sensory Preferences'}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={language === 'bm' ? 'Contoh: Suka tekstur lembut, tidak suka bunyi kuat' : 'E.g: Likes soft textures, dislikes loud sounds'} 
                      className="resize-none"
                      rows={2}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="triggers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Pencetus' : 'Triggers'}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={language === 'bm' ? 'Contoh: Perubahan rutin, tempat sesak' : 'E.g: Change in routine, crowded places'} 
                      className="resize-none"
                      rows={2}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="calmingStrategies"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Strategi Menenangkan' : 'Calming Strategies'}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={language === 'bm' ? 'Contoh: Pelukan, muzik lembut' : 'E.g: Hugging, soft music'} 
                      className="resize-none"
                      rows={2}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Nota Tambahan' : 'Additional Notes'}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={language === 'bm' ? 'Maklumat tambahan...' : 'Additional information...'} 
                      className="resize-none"
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                {language === 'bm' ? 'Batal' : 'Cancel'}
              </Button>
              <Button 
                type="submit" 
                variant="mimi" 
                className="flex-1"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {language === 'bm' ? 'Simpan' : 'Save'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>

    {/* First-time profile completion celebration */}
    <ProfileCompleteCelebration
      open={showCelebration}
      onOpenChange={setShowCelebration}
      childName={savedChildName}
    />
    </>
  );
};

export default EditChildDialog;
