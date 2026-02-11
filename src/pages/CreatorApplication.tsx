import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  User, 
  Briefcase, 
  LinkIcon, 
  CheckCircle2,
  Loader2,
  Clock,
  XCircle,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useCreatorApplications, RoleType, ContentType } from '@/hooks/useCreatorApplications';
import { useCreatorStatus } from '@/hooks/useCreatorStatus';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, labelBm: 'Maklumat Peribadi', labelEn: 'Personal Info' },
  { id: 2, labelBm: 'Pengalaman', labelEn: 'Experience' },
  { id: 3, labelBm: 'Pautan & Persetujuan', labelEn: 'Links & Agreement' },
];

const ROLE_TYPES: { value: RoleType; labelBm: string; labelEn: string; icon: string }[] = [
  { value: 'parent', labelBm: 'Ibu Bapa', labelEn: 'Parent', icon: '👨‍👩‍👧' },
  { value: 'teacher', labelBm: 'Guru', labelEn: 'Teacher', icon: '👩‍🏫' },
  { value: 'therapist', labelBm: 'Terapis', labelEn: 'Therapist', icon: '🧑‍⚕️' },
  { value: 'school', labelBm: 'Sekolah', labelEn: 'School/Organization', icon: '🏫' },
];

const CONTENT_TYPES: { value: ContentType; labelBm: string; labelEn: string }[] = [
  { value: 'education', labelBm: 'Pendidikan', labelEn: 'Education' },
  { value: 'therapy', labelBm: 'Terapi', labelEn: 'Therapy' },
  { value: 'songs', labelBm: 'Lagu Kanak-Kanak', labelEn: 'Children Songs' },
  { value: 'routines', labelBm: 'Rutin Harian', labelEn: 'Daily Routines' },
  { value: 'sensory', labelBm: 'Aktiviti Sensori', labelEn: 'Sensory Activities' },
  { value: 'other', labelBm: 'Lain-lain', labelEn: 'Other' },
];

const CreatorApplication: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { profile } = useFirestoreProfile();
  const { myApplication, loading, canApply, submitApplication, isSubmitting } = useCreatorApplications();
  const { isApprovedCreator, loading: creatorStatusLoading } = useCreatorStatus();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    applicantName: profile.parent.name || user?.displayName || '',
    email: user?.email || profile.parent.email || '',
    roleType: '' as RoleType | '',
    organizationName: '',
    experienceDescription: '',
    contentTypes: [] as ContentType[],
    sampleLinks: [''],
    agreedToGuidelines: false,
  });

  // If creators/{uid}.status is approved, redirect to Creator Studio immediately
  // This overrides any stale data from creator_applications collection
  if (!creatorStatusLoading && isApprovedCreator) {
    navigate('/creator', { replace: true });
    return null;
  }

  // If user has existing application and is NOT approved, show status from application
  if (!loading && !creatorStatusLoading && myApplication) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
        <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Status Permohonan' : 'Application Status'}
            </h1>
          </div>
        </header>

        <main className="p-4">
          <Card className="rounded-2xl overflow-hidden">
            <CardContent className="p-6 text-center">
              {myApplication.status === 'pending' && (
                <>
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
                    <Clock className="w-10 h-10 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    {language === 'bm' ? 'Permohonan Sedang Disemak' : 'Application Under Review'}
                  </h2>
                  <p className="text-muted-foreground">
                    {language === 'bm' 
                      ? 'Permohonan anda sedang disemak oleh pasukan kami. Kami akan menghubungi anda selepas keputusan dibuat.' 
                      : 'Your application is being reviewed by our team. We will contact you once a decision is made.'}
                  </p>
                  <Badge className="mt-4 bg-amber-100 text-amber-700 rounded-full">
                    {language === 'bm' ? 'Menunggu' : 'Pending'}
                  </Badge>
                </>
              )}

              {myApplication.status === 'approved' && (
                <>
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    {language === 'bm' ? 'Permohonan Diluluskan!' : 'Application Approved!'}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {language === 'bm' 
                      ? 'Tahniah! Anda kini boleh mengakses Creator Studio.' 
                      : 'Congratulations! You can now access Creator Studio.'}
                  </p>
                  <Button onClick={() => navigate('/creator')} className="rounded-xl">
                    <Sparkles className="w-4 h-4 mr-2" />
                    {language === 'bm' ? 'Buka Creator Studio' : 'Open Creator Studio'}
                  </Button>
                </>
              )}

              {myApplication.status === 'rejected' && (
                <>
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                    <XCircle className="w-10 h-10 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    {language === 'bm' ? 'Permohonan Ditolak' : 'Application Rejected'}
                  </h2>
                  <p className="text-muted-foreground">
                    {language === 'bm' 
                      ? 'Maaf, permohonan anda tidak berjaya pada masa ini.' 
                      : 'Sorry, your application was not successful at this time.'}
                  </p>
                  {myApplication.adminNotes && (
                    <Card className="mt-4 p-4 rounded-xl bg-muted/50 text-left">
                      <p className="text-sm font-medium text-foreground mb-1">
                        {language === 'bm' ? 'Catatan Admin:' : 'Admin Notes:'}
                      </p>
                      <p className="text-sm text-muted-foreground">{myApplication.adminNotes}</p>
                    </Card>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleContentType = (type: ContentType) => {
    setFormData((prev) => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(type)
        ? prev.contentTypes.filter((t) => t !== type)
        : [...prev.contentTypes, type],
    }));
  };

  const addSampleLink = () => {
    if (formData.sampleLinks.length < 5) {
      setFormData((prev) => ({
        ...prev,
        sampleLinks: [...prev.sampleLinks, ''],
      }));
    }
  };

  const updateSampleLink = (index: number, value: string) => {
    const newLinks = [...formData.sampleLinks];
    newLinks[index] = value;
    setFormData((prev) => ({ ...prev, sampleLinks: newLinks }));
  };

  const removeSampleLink = (index: number) => {
    if (formData.sampleLinks.length > 1) {
      setFormData((prev) => ({
        ...prev,
        sampleLinks: prev.sampleLinks.filter((_, i) => i !== index),
      }));
    }
  };

  const canProceedStep1 = formData.applicantName && formData.email && formData.roleType;
  const canProceedStep2 = formData.experienceDescription && formData.contentTypes.length > 0;
  const canSubmit = formData.sampleLinks.some((l) => l.trim()) && formData.agreedToGuidelines;

  const handleSubmit = async () => {
    if (!canSubmit || isSubmitting || submitting) return;

    setSubmitting(true);
    try {
      const result = await submitApplication({
        applicantName: formData.applicantName,
        email: formData.email,
        roleType: formData.roleType as RoleType,
        organizationName: formData.organizationName || undefined,
        experienceDescription: formData.experienceDescription,
        contentType: formData.contentTypes,
        sampleLinks: formData.sampleLinks.filter((l) => l.trim()),
      });

      if (result.success) {
        toast({
          title: language === 'bm' ? 'Permohonan dihantar!' : 'Application submitted!',
          description: language === 'bm' 
            ? 'Permohonan anda sedang disemak.' 
            : 'Your application is being reviewed.',
        });
      } else {
        // Show specific error message (includes Firestore permission-denied handling)
        toast({
          title: language === 'bm' ? 'Ralat' : 'Error',
          description: result.error || (language === 'bm' ? 'Gagal menghantar permohonan' : 'Failed to submit application'),
          variant: 'destructive',
        });
      }
    } catch (err) {
      console.error('Unexpected error during submission:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: 'Permohonan tidak dapat dihantar. Sila cuba lagi atau hubungi sokongan.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || creatorStatusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} className="rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Mohon Jadi Pencipta' : 'Apply as Creator'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Langkah' : 'Step'} {currentStep} / 3
            </p>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                  currentStep >= step.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}>
                  {step.id}
                </div>
                <span className="text-xs text-muted-foreground mt-1 text-center max-w-[80px]">
                  {language === 'bm' ? step.labelBm : step.labelEn}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={cn(
                  "flex-1 h-1 mx-2 rounded-full",
                  currentStep > step.id ? "bg-primary" : "bg-muted"
                )} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <main className="p-4 space-y-4">
        {/* Step 1: Personal Info */}
        {currentStep === 1 && (
          <Card className="rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">
                  {language === 'bm' ? 'Maklumat Peribadi' : 'Personal Information'}
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <Label>{language === 'bm' ? 'Nama Penuh' : 'Full Name'}</Label>
                  <Input
                    value={formData.applicantName}
                    onChange={(e) => handleInputChange('applicantName', e.target.value)}
                    placeholder={language === 'bm' ? 'Nama anda' : 'Your name'}
                    className="rounded-xl mt-1"
                  />
                </div>

                <div>
                  <Label>{language === 'bm' ? 'Emel' : 'Email'}</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="email@example.com"
                    className="rounded-xl mt-1"
                  />
                </div>

                <div>
                  <Label>{language === 'bm' ? 'Anda adalah...' : 'You are a...'}</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {ROLE_TYPES.map((role) => (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => handleInputChange('roleType', role.value)}
                        className={cn(
                          "p-4 rounded-xl border-2 text-left transition-all",
                          formData.roleType === role.value
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        <span className="text-2xl">{role.icon}</span>
                        <p className="font-medium text-foreground mt-1 text-sm">
                          {language === 'bm' ? role.labelBm : role.labelEn}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {(formData.roleType === 'school' || formData.roleType === 'therapist') && (
                  <div>
                    <Label>
                      {language === 'bm' ? 'Nama Organisasi (pilihan)' : 'Organization Name (optional)'}
                    </Label>
                    <Input
                      value={formData.organizationName}
                      onChange={(e) => handleInputChange('organizationName', e.target.value)}
                      placeholder={language === 'bm' ? 'Nama sekolah/klinik' : 'School/clinic name'}
                      className="rounded-xl mt-1"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Experience */}
        {currentStep === 2 && (
          <Card className="rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">
                  {language === 'bm' ? 'Pengalaman & Kandungan' : 'Experience & Content'}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>{language === 'bm' ? 'Ceritakan pengalaman anda' : 'Tell us about your experience'}</Label>
                  <Textarea
                    value={formData.experienceDescription}
                    onChange={(e) => handleInputChange('experienceDescription', e.target.value)}
                    placeholder={language === 'bm' 
                      ? 'Contoh: Saya seorang guru pendidikan khas dengan 5 tahun pengalaman...' 
                      : 'Example: I am a special education teacher with 5 years of experience...'}
                    className="rounded-xl mt-1 min-h-[120px]"
                  />
                </div>

                <div>
                  <Label>{language === 'bm' ? 'Jenis kandungan yang ingin dihasilkan' : 'Type of content you want to create'}</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {CONTENT_TYPES.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => toggleContentType(type.value)}
                        className={cn(
                          "p-3 rounded-xl border-2 text-left transition-all text-sm",
                          formData.contentTypes.includes(type.value)
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        <span className="font-medium text-foreground">
                          {language === 'bm' ? type.labelBm : type.labelEn}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Links & Agreement */}
        {currentStep === 3 && (
          <Card className="rounded-2xl">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <LinkIcon className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-foreground">
                  {language === 'bm' ? 'Pautan Contoh' : 'Sample Links'}
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? 'Sila berikan pautan kepada contoh kandungan anda (YouTube, Google Drive, dll)' 
                    : 'Please provide links to samples of your content (YouTube, Google Drive, etc.)'}
                </p>

                <div className="space-y-2">
                  {formData.sampleLinks.map((link, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={link}
                        onChange={(e) => updateSampleLink(index, e.target.value)}
                        placeholder="https://..."
                        className="rounded-xl flex-1"
                      />
                      {formData.sampleLinks.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeSampleLink(index)}
                          className="rounded-xl"
                        >
                          ×
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {formData.sampleLinks.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSampleLink}
                    className="rounded-xl"
                  >
                    + {language === 'bm' ? 'Tambah Pautan' : 'Add Link'}
                  </Button>
                )}

                <div className="pt-4 border-t">
                  <Card className="p-4 rounded-xl bg-muted/50">
                    <h3 className="font-bold text-foreground mb-2 text-sm">
                      {language === 'bm' ? 'Garis Panduan Kandungan AutiAlly' : 'AutiAlly Content Guidelines'}
                    </h3>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• {language === 'bm' ? 'Kandungan mesti sesuai untuk kanak-kanak' : 'Content must be appropriate for children'}</li>
                      <li>• {language === 'bm' ? 'Tiada iklan atau kandungan komersial' : 'No advertisements or commercial content'}</li>
                      <li>• {language === 'bm' ? 'Fokus kepada pendidikan dan perkembangan' : 'Focus on education and development'}</li>
                      <li>• {language === 'bm' ? 'Hormati privasi dan keselamatan kanak-kanak' : 'Respect child privacy and safety'}</li>
                    </ul>
                  </Card>

                  <div className="flex items-start gap-3 mt-4">
                    <Checkbox
                      id="agreement"
                      checked={formData.agreedToGuidelines}
                      onCheckedChange={(checked) => handleInputChange('agreedToGuidelines', checked)}
                      className="mt-0.5"
                    />
                    <Label htmlFor="agreement" className="text-sm text-muted-foreground cursor-pointer">
                      {language === 'bm' 
                        ? 'Saya bersetuju untuk mematuhi garis panduan kandungan AutiAlly dan memahami bahawa kandungan saya akan disemak sebelum diterbitkan.' 
                        : 'I agree to follow AutiAlly content guidelines and understand that my content will be reviewed before publishing.'}
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 pt-4">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={() => setCurrentStep((prev) => prev - 1)}
              className="flex-1 rounded-xl"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'bm' ? 'Kembali' : 'Back'}
            </Button>
          )}

          {currentStep < 3 ? (
            <Button
              onClick={() => setCurrentStep((prev) => prev + 1)}
              disabled={currentStep === 1 ? !canProceedStep1 : !canProceedStep2}
              className="flex-1 rounded-xl"
            >
              {language === 'bm' ? 'Seterusnya' : 'Next'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit || submitting || isSubmitting}
              className="flex-1 rounded-xl"
            >
              {(submitting || isSubmitting) ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              )}
              {language === 'bm' ? 'Hantar Permohonan' : 'Submit Application'}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};

export default CreatorApplication;
