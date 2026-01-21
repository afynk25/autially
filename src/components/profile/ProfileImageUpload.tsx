import React, { useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Camera, Loader2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

interface ProfileImageUploadProps {
  currentImageUrl?: string;
  userId: string;
  type: 'parent' | 'child';
  onImageUploaded: (url: string) => void;
  size?: 'sm' | 'md' | 'lg';
}

// Compress image before upload
const compressImage = (file: File, maxWidth = 400, quality = 0.8): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Scale down if larger than maxWidth
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Could not compress image'));
              return;
            }
            resolve(blob);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => reject(new Error('Could not load image'));
    };
    reader.onerror = () => reject(new Error('Could not read file'));
  });
};

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  currentImageUrl,
  userId,
  type,
  onImageUploaded,
  size = 'md',
}) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { language } = useLanguage();
  const { user } = useAuth();

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24',
  };

  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Sila pilih fail imej' : 'Please select an image file',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Saiz fail mesti kurang dari 5MB' : 'File size must be less than 5MB',
        variant: 'destructive',
      });
      return;
    }

    try {
      setUploading(true);

      // Get Firebase ID token for authentication
      const idToken = await user?.getIdToken();
      if (!idToken) {
        throw new Error('Not authenticated');
      }

      // Compress image before upload
      const compressedBlob = await compressImage(file, 400, 0.8);
      console.log(`Compressed: ${file.size} -> ${compressedBlob.size} bytes`);

      // Create form data for the edge function
      const formData = new FormData();
      formData.append('file', compressedBlob, `${type}_${Date.now()}.jpg`);
      formData.append('type', type);

      // Upload via secure edge function
      const response = await supabase.functions.invoke('profile-image-upload', {
        body: formData,
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (response.error) {
        throw new Error(response.error.message || 'Upload failed');
      }

      const data = response.data;
      if (!data?.publicUrl) {
        throw new Error('No public URL returned');
      }

      onImageUploaded(data.publicUrl);
      
      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm' ? 'Gambar dimuat naik' : 'Image uploaded',
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal memuat naik gambar' : 'Failed to upload image',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      // Reset input
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className={cn(
          "relative rounded-full overflow-hidden bg-primary/20 flex items-center justify-center transition-all",
          "hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          sizeClasses[size]
        )}
      >
        {uploading ? (
          <Loader2 className={cn("animate-spin text-primary", iconSizes[size])} />
        ) : currentImageUrl ? (
          <img
            src={currentImageUrl}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <User className={cn("text-primary", iconSizes[size])} />
        )}
        
        {/* Camera overlay */}
        <div className={cn(
          "absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity",
          uploading && "opacity-0"
        )}>
          <Camera className="w-5 h-5 text-white" />
        </div>
      </button>
      
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      
      {/* Camera badge */}
      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center border-2 border-background">
        <Camera className="w-3 h-3 text-primary-foreground" />
      </div>
    </div>
  );
};

export default ProfileImageUpload;
