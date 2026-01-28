import React, { useState, useEffect } from 'react';
import {
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  User,
  Mail,
  Briefcase,
  LinkIcon,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCreatorApplications, CreatorApplication, ApplicationStatus } from '@/hooks/useCreatorApplications';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ROLE_TYPE_LABELS: Record<string, { bm: string; en: string }> = {
  parent: { bm: 'Ibu Bapa', en: 'Parent' },
  teacher: { bm: 'Guru', en: 'Teacher' },
  therapist: { bm: 'Terapis', en: 'Therapist' },
  school: { bm: 'Sekolah', en: 'School' },
};

const CONTENT_TYPE_LABELS: Record<string, { bm: string; en: string }> = {
  education: { bm: 'Pendidikan', en: 'Education' },
  therapy: { bm: 'Terapi', en: 'Therapy' },
  songs: { bm: 'Lagu', en: 'Songs' },
  routines: { bm: 'Rutin', en: 'Routines' },
  sensory: { bm: 'Sensori', en: 'Sensory' },
  other: { bm: 'Lain-lain', en: 'Other' },
};

const STATUS_BADGES: Record<ApplicationStatus, { color: string; labelBm: string; labelEn: string }> = {
  pending: { color: 'bg-amber-100 text-amber-700', labelBm: 'Menunggu', labelEn: 'Pending' },
  approved: { color: 'bg-green-100 text-green-700', labelBm: 'Diluluskan', labelEn: 'Approved' },
  rejected: { color: 'bg-red-100 text-red-700', labelBm: 'Ditolak', labelEn: 'Rejected' },
};

const CreatorApplicationsManager: React.FC = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { allApplications, loading, loadAllApplications, approveApplication, rejectApplication } = useCreatorApplications();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [selectedApp, setSelectedApp] = useState<CreatorApplication | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadAllApplications();
  }, [loadAllApplications]);

  const filteredApplications = allApplications.filter((app) => {
    const matchesSearch = 
      app.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = allApplications.filter((a) => a.status === 'pending').length;

  const handleApprove = async (app: CreatorApplication) => {
    if (!app.id || !user?.uid) return;

    setProcessing(true);
    try {
      const success = await approveApplication(app.id, user.uid);
      if (success) {
        toast({
          title: language === 'bm' ? 'Permohonan diluluskan' : 'Application approved',
          description: `${app.applicantName} ${language === 'bm' ? 'kini adalah pencipta' : 'is now a creator'}`,
        });
        setSelectedApp(null);
      } else {
        throw new Error('Failed to approve');
      }
    } catch (err) {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal meluluskan permohonan' : 'Failed to approve application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (app: CreatorApplication) => {
    if (!app.id || !user?.uid) return;

    setProcessing(true);
    try {
      const success = await rejectApplication(app.id, user.uid, rejectionNotes);
      if (success) {
        toast({
          title: language === 'bm' ? 'Permohonan ditolak' : 'Application rejected',
        });
        setSelectedApp(null);
        setRejectionNotes('');
      } else {
        throw new Error('Failed to reject');
      }
    } catch (err) {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal menolak permohonan' : 'Failed to reject application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Pending Alert */}
      {pendingCount > 0 && (
        <Card className="p-4 rounded-2xl bg-amber-50 border-amber-200">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600" />
            <div>
              <p className="font-semibold text-amber-800">
                {pendingCount} {language === 'bm' ? 'permohonan menunggu semakan' : 'applications pending review'}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'bm' ? 'Cari nama atau emel...' : 'Search name or email...'}
            className="pl-10 rounded-xl"
          />
        </div>
        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as any)}>
          <SelectTrigger className="w-[140px] rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-background z-50">
            <SelectItem value="all">{language === 'bm' ? 'Semua' : 'All'}</SelectItem>
            <SelectItem value="pending">{language === 'bm' ? 'Menunggu' : 'Pending'}</SelectItem>
            <SelectItem value="approved">{language === 'bm' ? 'Diluluskan' : 'Approved'}</SelectItem>
            <SelectItem value="rejected">{language === 'bm' ? 'Ditolak' : 'Rejected'}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <Card className="p-8 rounded-2xl text-center">
          <User className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">
            {language === 'bm' ? 'Tiada permohonan ditemui' : 'No applications found'}
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredApplications.map((app) => (
            <Card
              key={app.id}
              className="p-4 rounded-2xl cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => setSelectedApp(app)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{app.applicantName}</p>
                    <p className="text-xs text-muted-foreground">
                      {ROLE_TYPE_LABELS[app.roleType]?.[language] || app.roleType} • {formatDate(app.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={cn('rounded-full', STATUS_BADGES[app.status].color)}>
                    {language === 'bm' 
                      ? STATUS_BADGES[app.status].labelBm 
                      : STATUS_BADGES[app.status].labelEn}
                  </Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Application Detail Dialog */}
      <Dialog open={!!selectedApp} onOpenChange={(open) => !open && setSelectedApp(null)}>
        <DialogContent className="max-w-lg rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              {language === 'bm' ? 'Butiran Permohonan' : 'Application Details'}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedApp(null)}
                className="rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>

          {selectedApp && (
            <div className="space-y-4">
              {/* Status Badge */}
              <div className="flex justify-center">
                <Badge className={cn('rounded-full px-4 py-1', STATUS_BADGES[selectedApp.status].color)}>
                  {language === 'bm' 
                    ? STATUS_BADGES[selectedApp.status].labelBm 
                    : STATUS_BADGES[selectedApp.status].labelEn}
                </Badge>
              </div>

              {/* Personal Info */}
              <Card className="p-4 rounded-xl bg-muted/30">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {language === 'bm' ? 'Maklumat Pemohon' : 'Applicant Info'}
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{language === 'bm' ? 'Nama' : 'Name'}</span>
                    <span className="font-medium text-foreground">{selectedApp.applicantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{language === 'bm' ? 'Emel' : 'Email'}</span>
                    <span className="font-medium text-foreground">{selectedApp.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{language === 'bm' ? 'Jenis' : 'Type'}</span>
                    <span className="font-medium text-foreground">
                      {ROLE_TYPE_LABELS[selectedApp.roleType]?.[language] || selectedApp.roleType}
                    </span>
                  </div>
                  {selectedApp.organizationName && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{language === 'bm' ? 'Organisasi' : 'Organization'}</span>
                      <span className="font-medium text-foreground">{selectedApp.organizationName}</span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Experience */}
              <Card className="p-4 rounded-xl bg-muted/30">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  {language === 'bm' ? 'Pengalaman' : 'Experience'}
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {selectedApp.experienceDescription}
                </p>
                <div className="flex flex-wrap gap-1 mt-3">
                  {selectedApp.contentType.map((type) => (
                    <Badge key={type} variant="outline" className="rounded-full text-xs">
                      {CONTENT_TYPE_LABELS[type]?.[language] || type}
                    </Badge>
                  ))}
                </div>
              </Card>

              {/* Sample Links */}
              <Card className="p-4 rounded-xl bg-muted/30">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  {language === 'bm' ? 'Pautan Contoh' : 'Sample Links'}
                </h4>
                <div className="space-y-2">
                  {selectedApp.sampleLinks.map((link, index) => (
                    <a
                      key={index}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline break-all block"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </Card>

              {/* Admin Actions */}
              {selectedApp.status === 'pending' && (
                <Card className="p-4 rounded-xl border-primary/20">
                  <h4 className="font-semibold text-foreground mb-3">
                    {language === 'bm' ? 'Tindakan Admin' : 'Admin Actions'}
                  </h4>
                  
                  <Textarea
                    value={rejectionNotes}
                    onChange={(e) => setRejectionNotes(e.target.value)}
                    placeholder={language === 'bm' 
                      ? 'Catatan (wajib untuk penolakan)...' 
                      : 'Notes (required for rejection)...'}
                    className="rounded-xl mb-3"
                  />

                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleApprove(selectedApp)}
                      disabled={processing}
                      className="flex-1 rounded-xl bg-green-600 hover:bg-green-700"
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                      )}
                      {language === 'bm' ? 'Luluskan' : 'Approve'}
                    </Button>
                    <Button
                      onClick={() => handleReject(selectedApp)}
                      disabled={processing || !rejectionNotes.trim()}
                      variant="destructive"
                      className="flex-1 rounded-xl"
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      {language === 'bm' ? 'Tolak' : 'Reject'}
                    </Button>
                  </div>
                </Card>
              )}

              {/* Admin Notes (for rejected) */}
              {selectedApp.status === 'rejected' && selectedApp.adminNotes && (
                <Card className="p-4 rounded-xl bg-red-50 border-red-200">
                  <h4 className="font-semibold text-red-800 mb-2">
                    {language === 'bm' ? 'Catatan Penolakan' : 'Rejection Notes'}
                  </h4>
                  <p className="text-sm text-red-700">{selectedApp.adminNotes}</p>
                </Card>
              )}

              {/* Submitted Date */}
              <p className="text-xs text-muted-foreground text-center">
                {language === 'bm' ? 'Dihantar pada' : 'Submitted on'} {formatDate(selectedApp.createdAt)}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreatorApplicationsManager;
