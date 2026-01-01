import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';

const childSchema = z.object({
  childName: z.string().min(1, 'Name is required').max(100),
  childAge: z.coerce.number().min(0).max(25),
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
}

const EditChildDialog: React.FC<EditChildDialogProps> = ({ open, onOpenChange }) => {
  const { language } = useLanguage();
  const { user, setUser } = useApp();
  const { toast } = useToast();

  const form = useForm<ChildFormData>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      childName: user.childName || '',
      childAge: user.childAge || 0,
      dateOfBirth: user.childDateOfBirth || '',
      notes: user.childNotes || '',
      sensoryPreferences: user.sensoryPreferences || '',
      triggers: user.triggers || '',
      calmingStrategies: user.calmingStrategies || '',
    },
  });

  const onSubmit = async (data: ChildFormData) => {
    try {
      setUser(prev => ({
        ...prev,
        childName: data.childName,
        childAge: data.childAge,
        childDateOfBirth: data.dateOfBirth || '',
        childNotes: data.notes || '',
        sensoryPreferences: data.sensoryPreferences || '',
        triggers: data.triggers || '',
        calmingStrategies: data.calmingStrategies || '',
      }));

      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm' ? 'Profil anak dikemaskini' : 'Child profile updated',
      });

      onOpenChange(false);
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal mengemaskini profil' : 'Failed to update profile',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'bm' ? 'Kemaskini Profil Anak' : 'Update Child Profile'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="childName"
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
                name="childAge"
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
              <Button type="submit" variant="mimi" className="flex-1">
                {language === 'bm' ? 'Simpan' : 'Save'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditChildDialog;
