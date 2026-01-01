import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import ProfileImageUpload from './ProfileImageUpload';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { ParentProfile } from '@/hooks/useFirestoreProfile';

const parentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().max(20).optional(),
  address: z.string().max(200).optional(),
});

type ParentFormData = z.infer<typeof parentSchema>;

interface EditParentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentProfile: ParentProfile;
  onSave: (data: Partial<ParentProfile>) => Promise<boolean>;
}

const EditParentDialog: React.FC<EditParentDialogProps> = ({ 
  open, 
  onOpenChange, 
  parentProfile,
  onSave 
}) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const [photoURL, setPhotoURL] = useState(parentProfile.photoURL || '');

  const form = useForm<ParentFormData>({
    resolver: zodResolver(parentSchema),
    defaultValues: {
      name: parentProfile.name || '',
      phone: parentProfile.phone || '',
      address: parentProfile.address || '',
    },
  });

  // Reset form when dialog opens with current data
  useEffect(() => {
    if (open) {
      form.reset({
        name: parentProfile.name || '',
        phone: parentProfile.phone || '',
        address: parentProfile.address || '',
      });
      setPhotoURL(parentProfile.photoURL || '');
    }
  }, [open, parentProfile, form]);

  const handleImageUploaded = async (url: string) => {
    setPhotoURL(url);
    // Save immediately when image is uploaded
    await onSave({ photoURL: url });
  };

  const onSubmit = async (data: ParentFormData) => {
    const success = await onSave({
      name: data.name,
      phone: data.phone || '',
      address: data.address || '',
      photoURL,
    });

    if (success) {
      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm' ? 'Profil dikemaskini' : 'Profile updated',
      });
      onOpenChange(false);
    } else {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal mengemaskini profil' : 'Failed to update profile',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {language === 'bm' ? 'Kemaskini Profil Ibu/Ayah' : 'Update Parent Profile'}
          </DialogTitle>
        </DialogHeader>
        
        {/* Profile Image Upload */}
        <div className="flex justify-center py-4">
          <ProfileImageUpload
            currentImageUrl={photoURL}
            userId={authUser?.uid || ''}
            type="parent"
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
                  <FormLabel>{language === 'bm' ? 'Nama' : 'Name'}</FormLabel>
                  <FormControl>
                    <Input placeholder={language === 'bm' ? 'Nama penuh' : 'Full name'} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Telefon' : 'Phone'}</FormLabel>
                  <FormControl>
                    <Input placeholder="012-345-6789" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{language === 'bm' ? 'Alamat' : 'Address'}</FormLabel>
                  <FormControl>
                    <Input placeholder={language === 'bm' ? 'Alamat rumah' : 'Home address'} {...field} />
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
  );
};

export default EditParentDialog;
