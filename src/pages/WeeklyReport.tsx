import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Lock, AlertCircle, RefreshCw, Download, Copy, Baby, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import jsPDF from 'jspdf';
import { SUPPORT_EMAIL, getSupportCopy } from '@/config/support';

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

  // Get logs from last 7 days and calculate date range
  const getLast7DaysLogs = () => {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];
    
    return moodLogs.filter(log => log.date >= sevenDaysAgoStr);
  };

  const getDateRange = () => {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);
    
    const formatDate = (date: Date) => {
      return date.toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    };
    
    return `${formatDate(sevenDaysAgo)} – ${formatDate(today)}`;
  };

  const getGeneratedDate = () => {
    return new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const recentLogs = getLast7DaysLogs();
  const logsNeeded = Math.max(0, 5 - recentLogs.length);
  const isExpert = isUnlimitedPlan(profile.subscription);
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
      const footerLine = language === 'bm' 
        ? '\n\n— Dijana oleh AutiAlly'
        : '\n\n— Generated by AutiAlly';
      
      navigator.clipboard.writeText(report + footerLine);
      toast({
        title: language === 'bm' ? 'Disalin' : 'Copied',
        description: language === 'bm' 
          ? 'Laporan telah disalin ke papan keratan.' 
          : 'Report copied to clipboard.',
      });
    }
  };

  const downloadPDF = () => {
    if (!report || !childName) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    
    // Helper function to add watermark to each page
    const addWatermark = () => {
      doc.setTextColor(180, 180, 180);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.text('Generated by AutiAlly', pageWidth - margin, pageHeight - 15, { align: 'right' });
      doc.setTextColor(0, 0, 0);
    };
    
    // Helper function to add footer to each page
    const addFooter = (pageNum: number, totalPages: number) => {
      const footerY = pageHeight - 25;
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, footerY, pageWidth - margin, footerY);
      
      doc.setFontSize(8);
      doc.setTextColor(130, 130, 130);
      doc.setFont('helvetica', 'normal');
      
      const footerText1 = language === 'bm' 
        ? 'AutiAlly — Teman sokongan tenang untuk ibu bapa kanak-kanak neurodivergent'
        : 'AutiAlly — A calm support companion for parents of neurodivergent children';
      const footerText2 = language === 'bm'
        ? 'Laporan ini menyediakan pandangan sokongan, bukan diagnosis perubatan.'
        : 'This report provides supportive insights, not medical diagnosis.';
      
      const footerText3 = getSupportCopy(language).reportQuestions;
      
      doc.text(footerText1, pageWidth / 2, footerY + 5, { align: 'center' });
      doc.text(footerText2, pageWidth / 2, footerY + 9, { align: 'center' });
      doc.text(footerText3, pageWidth / 2, footerY + 13, { align: 'center' });
      doc.text(`${pageNum} / ${totalPages}`, pageWidth - margin, footerY + 13, { align: 'right' });
      
      doc.setTextColor(0, 0, 0);
    };
    
    // ===== HEADER SECTION =====
    // Soft header background
    doc.setFillColor(245, 250, 248);
    doc.rect(0, 0, pageWidth, 55, 'F');
    
    // Logo placeholder (text-based for now)
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(95, 158, 140);
    doc.text('AutiAlly', margin, 18);
    
    // Shield icon indicator (text representation)
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.setFont('helvetica', 'normal');
    const trustText = language === 'bm' ? 'Laporan Rasmi' : 'Official Report';
    doc.text(trustText, margin + 28, 18);
    
    // Main title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 60, 70);
    const title = language === 'bm' ? 'Laporan Sokongan Mingguan' : 'Weekly Support Report';
    doc.text(title, pageWidth / 2, 30, { align: 'center' });
    
    // Child name
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(70, 80, 90);
    doc.text(childName, pageWidth / 2, 38, { align: 'center' });
    
    // Date range
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 110, 120);
    doc.text(getDateRange(), pageWidth / 2, 44, { align: 'center' });
    
    // Generated date
    doc.setFontSize(8);
    doc.setTextColor(130, 140, 150);
    const generatedLabel = language === 'bm' ? 'Dijana pada: ' : 'Generated: ';
    doc.text(generatedLabel + getGeneratedDate(), pageWidth / 2, 50, { align: 'center' });
    
    // Subtitle
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(110, 120, 130);
    const subtitle = language === 'bm' 
      ? 'Ringkasan sokongan untuk membantu ibu bapa memahami corak dan kemajuan.'
      : 'A supportive summary to help parents understand patterns and progress.';
    doc.text(subtitle, pageWidth / 2, 60, { align: 'center' });
    
    // ===== REPORT CONTENT =====
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 55, 60);
    
    const lines = doc.splitTextToSize(report, maxWidth);
    let yPosition = 72;
    let currentPage = 1;
    
    lines.forEach((line: string, index: number) => {
      if (yPosition > pageHeight - 35) {
        // Add watermark and footer before new page
        addWatermark();
        doc.addPage();
        currentPage++;
        yPosition = margin;
      }
      doc.text(line, margin, yPosition);
      yPosition += 6;
    });
    
    // Calculate total pages for footer
    const totalPages = doc.getNumberOfPages();
    
    // Add watermark and footer to all pages
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      addWatermark();
      addFooter(i, totalPages);
    }
    
    // Generate filename
    const dateStr = new Date().toISOString().split('T')[0];
    const sanitizedChildName = childName.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `AutiAlly_Weekly_Report_${sanitizedChildName}_${dateStr}.pdf`;
    
    doc.save(fileName);
    
    toast({
      title: language === 'bm' ? 'PDF Dimuat Turun' : 'PDF Downloaded',
      description: language === 'bm' 
        ? 'Laporan telah dimuat turun sebagai PDF.' 
        : 'Report downloaded as PDF.',
    });
  };

  // Report Header Component for in-app display
  const ReportHeader = () => (
    <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-2xl p-6 mb-6 border border-primary/10">
      {/* Brand & Trust Indicator */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
            <span className="text-primary font-bold text-sm">A</span>
          </div>
          <span className="font-bold text-primary text-lg">AutiAlly</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full">
          <Shield className="w-3 h-3" />
          {language === 'bm' ? 'Laporan Rasmi' : 'Official Report'}
        </div>
      </div>
      
      {/* Title */}
      <h2 className="text-xl font-bold text-foreground text-center mb-2">
        {language === 'bm' ? 'Laporan Sokongan Mingguan' : 'Weekly Support Report'}
      </h2>
      
      {/* Child Name */}
      <p className="text-lg font-semibold text-center text-foreground/90 mb-1">
        {childName}
      </p>
      
      {/* Date Range */}
      <p className="text-sm text-center text-muted-foreground mb-2">
        {getDateRange()}
      </p>
      
      {/* Generated Date */}
      <p className="text-xs text-center text-muted-foreground/70">
        {language === 'bm' ? 'Dijana pada: ' : 'Generated: '}{getGeneratedDate()}
      </p>
      
      {/* Subtitle */}
      <p className="text-xs text-center text-muted-foreground italic mt-3 max-w-md mx-auto">
        {language === 'bm' 
          ? 'Ringkasan sokongan untuk membantu ibu bapa memahami corak dan kemajuan.'
          : 'A supportive summary to help parents understand patterns and progress.'}
      </p>
    </div>
  );

  // Report Footer Component for in-app display
  const ReportFooter = () => (
    <div className="mt-6 pt-4 border-t border-border/50">
      <p className="text-xs text-center text-muted-foreground mb-1">
        {language === 'bm' 
          ? 'AutiAlly — Teman sokongan tenang untuk ibu bapa kanak-kanak neurodivergent'
          : 'AutiAlly — A calm support companion for parents of neurodivergent children'}
      </p>
      <p className="text-xs text-center text-muted-foreground/70 italic mb-2">
        {language === 'bm'
          ? 'Laporan ini menyediakan pandangan sokongan, bukan diagnosis perubatan.'
          : 'This report provides supportive insights, not medical diagnosis.'}
      </p>
      <p className="text-xs text-center text-muted-foreground/60">
        {getSupportCopy(language).reportQuestions}
      </p>
    </div>
  );

  // Watermark Component
  const Watermark = () => (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      <div 
        className="absolute bottom-4 right-4 text-foreground/[0.06] text-sm font-medium select-none"
        style={{ transform: 'rotate(0deg)' }}
      >
        Generated by AutiAlly
      </div>
    </div>
  );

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

      {/* Report Display - Professional Design */}
      {report && (
        <Card variant="elevated" className="mb-6 relative overflow-hidden">
          <Watermark />
          
          <CardContent className="p-6">
            {/* Professional Header */}
            <ReportHeader />
            
            {/* Action Buttons */}
            <div className="flex gap-2 justify-end mb-6">
              <Button variant="outline" size="sm" onClick={copyReport} className="gap-1.5">
                <Copy className="w-4 h-4" />
                {language === 'bm' ? 'Salin' : 'Copy'}
              </Button>
              <Button variant="mimi" size="sm" onClick={downloadPDF} className="gap-1.5">
                <Download className="w-4 h-4" />
                {language === 'bm' ? 'Muat Turun PDF' : 'Download PDF'}
              </Button>
            </div>
            
            {/* Report Content - Clean Typography */}
            <div className="bg-card/50 rounded-xl p-5 border border-border/30">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed font-normal">
                  {report}
                </div>
              </div>
            </div>
            
            {/* Professional Footer */}
            <ReportFooter />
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
