import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Lock, AlertCircle, RefreshCw, Download, Copy, Baby } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import jsPDF from 'jspdf';

const WeeklyReport: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { moodLogs } = useApp();
  const { activeChild, hasActiveChild, isLoading: childLoading } = useActiveChild();
  const { profile } = useFirestoreProfile();
  const { toast } = useToast();
  
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<{ type: string; message: string } | null>(null);

  // Get child info from ActiveChild context (single source of truth)
  const childName = activeChild?.name || '';
  const childAge = activeChild?.age || 0;
  const hasChildProfile = hasActiveChild;

  // Get logs from last 7 days
  const getLast7DaysLogs = () => {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];
    
    return moodLogs.filter(log => log.date >= sevenDaysAgoStr);
  };

  const recentLogs = getLast7DaysLogs();
  const logsNeeded = Math.max(0, 5 - recentLogs.length);
  const isExpert = profile.subscription === 'expert';
  const hasEnoughLogs = recentLogs.length >= 5;

  const generateReport = async () => {
    if (!isExpert) {
      toast({
        title: language === 'bm' ? 'Naik Taraf Diperlukan' : 'Upgrade Required',
        description: language === 'bm' 
          ? 'Laporan Mingguan hanya untuk pengguna Mimi Expert.' 
          : 'Weekly Report is only for Mimi Expert users.',
        variant: 'destructive',
      });
      return;
    }

    // Block if no child profile exists
    if (!hasChildProfile) {
      toast({
        title: language === 'bm' ? 'Profil Anak Diperlukan' : 'Child Profile Required',
        description: language === 'bm' 
          ? 'Sila tambah profil anak sebelum menjana laporan.' 
          : 'Please add a child profile before generating a report.',
        variant: 'destructive',
      });
      return;
    }

    if (!hasEnoughLogs) {
      toast({
        title: language === 'bm' ? 'Data Tidak Mencukupi' : 'Insufficient Data',
        description: language === 'bm' 
          ? `Sila log ${logsNeeded} hari lagi untuk menjana laporan.` 
          : `Please log ${logsNeeded} more day(s) to generate a report.`,
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('weekly-report', {
        body: {
          moodLogs: recentLogs,
          userContext: {
            subscription: profile.subscription,
            childName: childName,
            childAge: childAge,
            language,
          },
        },
      });

      if (fnError) throw fnError;

      if (data.error) {
        setError({ type: data.error, message: data.message });
        return;
      }

      setReport(data.report);
      toast({
        title: language === 'bm' ? 'Laporan Dijana' : 'Report Generated',
        description: language === 'bm' 
          ? 'Laporan mingguan anda telah siap.' 
          : 'Your weekly report is ready.',
      });

    } catch (err) {
      console.error('Error generating report:', err);
      setError({
        type: 'error',
        message: language === 'bm' 
          ? 'Ralat menjana laporan. Sila cuba lagi.' 
          : 'Error generating report. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyReport = () => {
    if (report) {
      navigator.clipboard.writeText(report);
      toast({
        title: language === 'bm' ? 'Disalin' : 'Copied',
        description: language === 'bm' 
          ? 'Laporan telah disalin ke papan keratan.' 
          : 'Report copied to clipboard.',
      });
    }
  };

  const downloadPDF = () => {
    if (!report) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    
    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    const title = language === 'bm' ? 'Laporan Mingguan Mimi' : 'Mimi Weekly Report';
    doc.text(title, pageWidth / 2, margin, { align: 'center' });
    
    // Date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const dateStr = new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    doc.text(dateStr, pageWidth / 2, margin + 8, { align: 'center' });
    
    // Report content
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(report, maxWidth);
    let yPosition = margin + 20;
    
    lines.forEach((line: string) => {
      if (yPosition > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
      doc.text(line, margin, yPosition);
      yPosition += 6;
    });
    
    // Save
    const fileName = `mimi-weekly-report-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    toast({
      title: language === 'bm' ? 'PDF Dimuat Turun' : 'PDF Downloaded',
      description: language === 'bm' 
        ? 'Laporan telah dimuat turun sebagai PDF.' 
        : 'Report downloaded as PDF.',
    });
  };

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {language === 'bm' ? 'Laporan Mingguan AI' : 'Weekly AI Report'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Ringkasan kemajuan anak anda' : "Your child's progress summary"}
          </p>
        </div>
      </div>

      {/* Expert Lock Card - Show if not expert */}
      {!isExpert && !childLoading && (
        <Card variant="elevated" className="mb-6 border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Lock className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Ciri Eksklusif Expert' : 'Expert Exclusive Feature'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? 'Laporan Mingguan AI hanya tersedia untuk pengguna Mimi Expert. Naik taraf untuk mengakses laporan terperinci yang boleh dikongsi dengan terapis atau doktor.'
                : 'Weekly AI Report is only available for Mimi Expert users. Upgrade to access detailed reports you can share with therapists or doctors.'}
            </p>
            <Button variant="mimi" onClick={() => navigate('/subscription')}>
              {language === 'bm' ? 'Naik Taraf ke Expert' : 'Upgrade to Expert'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No Child Profile Card - Show if expert but no child profile */}
      {isExpert && !hasChildProfile && !childLoading && (
        <Card variant="elevated" className="mb-6 border-primary/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <Baby className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Profil Anak Diperlukan' : 'Child Profile Required'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? 'Sila tambah profil anak anda terlebih dahulu untuk menjana laporan mingguan yang tepat.'
                : 'Please add your child\'s profile first to generate an accurate weekly report.'}
            </p>
            <Button variant="mimi" onClick={() => navigate('/profile')}>
              {language === 'bm' ? 'Tambah Profil Anak' : 'Add Child Profile'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Insufficient Data Card - Show if expert with child profile but not enough logs */}
      {isExpert && hasChildProfile && !hasEnoughLogs && !childLoading && (
        <Card variant="elevated" className="mb-6 border-primary/30">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' ? 'Data Diperlukan' : 'More Data Needed'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? `Anda mempunyai ${recentLogs.length} log mood untuk ${childName} dalam 7 hari lepas. Sila log ${logsNeeded} hari lagi untuk menjana laporan mingguan.`
                : `You have ${recentLogs.length} mood log(s) for ${childName} in the last 7 days. Please log ${logsNeeded} more day(s) to generate a weekly report.`}
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => navigate('/logs')}>
                {language === 'bm' ? 'Log Mood Sekarang' : 'Log Mood Now'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ready to Generate Card */}
      {isExpert && hasChildProfile && hasEnoughLogs && !report && !childLoading && (
        <Card variant="mimi" className="mb-6">
          <CardContent className="p-6 text-center">
            <MimiAvatar size="lg" className="mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {language === 'bm' 
                ? `Sedia untuk Menjana Laporan ${childName}` 
                : `Ready to Generate ${childName}'s Report`}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === 'bm' 
                ? `Anda mempunyai ${recentLogs.length} log mood untuk ${childName} dalam 7 hari lepas. Mimi akan menganalisis data dan menjana laporan kemajuan mingguan.`
                : `You have ${recentLogs.length} mood logs for ${childName} in the last 7 days. Mimi will analyze the data and generate a weekly progress report.`}
            </p>
            <Button 
              variant="mimi" 
              onClick={generateReport} 
              disabled={isLoading}
              className="gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {language === 'bm' ? 'Menjana...' : 'Generating...'}
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  {language === 'bm' ? 'Jana Laporan' : 'Generate Report'}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {error && (
        <Card variant="elevated" className="mb-6 border-destructive/30">
          <CardContent className="p-4">
            <p className="text-sm text-destructive">{error.message}</p>
          </CardContent>
        </Card>
      )}

      {/* Report Display */}
      {report && (
        <Card variant="elevated" className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">
                  {language === 'bm' 
                    ? `Laporan Mingguan - ${childName}` 
                    : `Weekly Report - ${childName}`}
                </CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyReport}>
                  <Copy className="w-4 h-4 mr-1" />
                  {language === 'bm' ? 'Salin' : 'Copy'}
                </Button>
                <Button variant="mimi" size="sm" onClick={downloadPDF}>
                  <Download className="w-4 h-4 mr-1" />
                  {language === 'bm' ? 'Muat Turun PDF' : 'Download PDF'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                {report}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Regenerate Button */}
      {report && (
        <div className="text-center">
          <Button 
            variant="outline" 
            onClick={generateReport} 
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {language === 'bm' ? 'Jana Semula' : 'Regenerate'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default WeeklyReport;
