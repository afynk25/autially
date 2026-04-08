import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, TrendingUp, MessageCircle, Award, Download, Plus, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';

interface Student {
  id: string;
  student_name: string;
  student_age: number | null;
  risk_level: string;
  screening_score: number | null;
  last_activity_at: string | null;
  sessions_completed: number;
  sessions_this_week: number;
  is_active: boolean;
}

interface Certification {
  id: string;
  kindergarten_name: string;
  certification_status: string;
  modules_completed: number;
  total_modules: number;
  certificate_issued_at: string | null;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const RISK_CONFIG: Record<string, { color: string; label: { en: string; bm: string } }> = {
  low: { color: 'bg-green-100 text-green-800', label: { en: 'Low Risk', bm: 'Risiko Rendah' } },
  medium: { color: 'bg-amber-100 text-amber-800', label: { en: 'Medium Risk', bm: 'Risiko Sederhana' } },
  high: { color: 'bg-red-100 text-red-800', label: { en: 'High Risk', bm: 'Risiko Tinggi' } },
  not_screened: { color: 'bg-muted text-muted-foreground', label: { en: 'Not Screened', bm: 'Belum Disaring' } },
};

const WEEKLY_TARGET = 5;

const KindergartenDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const t = (en: string, bm: string) => (language === 'bm' ? bm : en);

  const [students, setStudents] = useState<Student[]>([]);
  const [certification, setCertification] = useState<Certification | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      const [studentsRes, certRes] = await Promise.all([
        supabase.from('kindergarten_students').select('*').order('student_name'),
        supabase.from('kindergarten_certifications').select('*').limit(1).maybeSingle(),
      ]);
      if (studentsRes.data) setStudents(studentsRes.data as Student[]);
      if (certRes.data) setCertification(certRes.data as Certification);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const weeklyCompletion = students.length > 0
    ? Math.round((students.filter(s => s.sessions_this_week >= WEEKLY_TARGET).length / students.length) * 100)
    : 0;

  const sendClassroomChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg: ChatMessage = { role: 'user', content: chatInput.trim() };
    const allMessages = [...chatMessages, userMsg];
    setChatMessages(allMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/therapist-buddy`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: allMessages,
            screening: null,
            behaviorStats: {},
            language,
            context: 'classroom_assistant',
          }),
        }
      );
      if (!resp.ok || !resp.body) throw new Error('Error');

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assistantContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantContent += delta;
              setChatMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'assistant') {
                  return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
                }
                return [...prev, { role: 'assistant', content: assistantContent }];
              });
            }
          } catch { break; }
        }
      }
    } catch {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: t('Sorry, connection error. Please try again.', 'Maaf, ralat sambungan. Sila cuba lagi.'),
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const generateCertificatePDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF({ orientation: 'landscape' });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // Border
    doc.setDrawColor(120, 190, 160);
    doc.setLineWidth(3);
    doc.roundedRect(10, 10, w - 20, h - 20, 5, 5);
    doc.setLineWidth(1);
    doc.roundedRect(15, 15, w - 30, h - 30, 3, 3);

    // Header
    doc.setFontSize(14);
    doc.setTextColor(120, 190, 160);
    doc.text('AUTIALLY.WORLD', w / 2, 35, { align: 'center' });

    doc.setFontSize(28);
    doc.setTextColor(40, 40, 40);
    doc.text('Certificate of Inclusion', w / 2, 55, { align: 'center' });
    doc.text('Sijil Inklusif', w / 2, 68, { align: 'center' });

    doc.setFontSize(14);
    doc.setTextColor(80, 80, 80);
    doc.text(t('This certifies that', 'Ini mengesahkan bahawa'), w / 2, 90, { align: 'center' });

    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text(certification?.kindergarten_name || 'Tadika Inklusif', w / 2, 108, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    const certText = t(
      'has completed the Autially Inclusion Training Program\nand is recognized as an Autism-Friendly Kindergarten.',
      'telah menamatkan Program Latihan Inklusif Autially\ndan diiktiraf sebagai Tadika Mesra Autisme.'
    );
    doc.text(certText, w / 2, 125, { align: 'center' });

    doc.setFontSize(10);
    doc.text(`${t('Date', 'Tarikh')}: ${new Date().toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US')}`, w / 2, 155, { align: 'center' });
    doc.text('autially.world', w / 2, h - 25, { align: 'center' });

    doc.save('Certificate_of_Inclusion.pdf');
    toast({ title: t('Certificate Downloaded!', 'Sijil Dimuat Turun!') });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t('Loading...', 'Memuat...')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: 'Lexend, Nunito, sans-serif' }}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/app')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-base font-bold">{t('Kindergarten Dashboard', 'Papan Pemuka Tadika')}</h1>
          <p className="text-xs text-muted-foreground">{t('Tadika Inklusif Partner', 'Rakan Tadika Inklusif')}</p>
        </div>
      </header>

      <Tabs defaultValue="students" className="px-4 pt-4 pb-24">
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="students" className="text-xs gap-1">
            <Users className="w-3.5 h-3.5" />
            {t('Students', 'Pelajar')}
          </TabsTrigger>
          <TabsTrigger value="progress" className="text-xs gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            {t('Progress', 'Kemajuan')}
          </TabsTrigger>
          <TabsTrigger value="assistant" className="text-xs gap-1">
            <MessageCircle className="w-3.5 h-3.5" />
            AI
          </TabsTrigger>
          <TabsTrigger value="certification" className="text-xs gap-1">
            <Award className="w-3.5 h-3.5" />
            {t('Cert', 'Sijil')}
          </TabsTrigger>
        </TabsList>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4 mt-0">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-semibold">{t('Student Overview', 'Gambaran Pelajar')}</h2>
            <Button size="sm" variant="outline" className="text-xs gap-1">
              <Plus className="w-3 h-3" />
              {t('Add Student', 'Tambah Pelajar')}
            </Button>
          </div>

          {students.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  {t('No students added yet. Add your first student to get started.', 'Belum ada pelajar. Tambah pelajar pertama anda.')}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">{t('Name', 'Nama')}</TableHead>
                      <TableHead className="text-xs">{t('Risk', 'Risiko')}</TableHead>
                      <TableHead className="text-xs">{t('Last Active', 'Terakhir Aktif')}</TableHead>
                      <TableHead className="text-xs text-right">{t('Sessions', 'Sesi')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map(student => {
                      const risk = RISK_CONFIG[student.risk_level] || RISK_CONFIG.not_screened;
                      return (
                        <TableRow key={student.id}>
                          <TableCell className="text-xs font-medium">{student.student_name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={cn('text-[10px]', risk.color)}>
                              {language === 'bm' ? risk.label.bm : risk.label.en}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {student.last_activity_at
                              ? new Date(student.last_activity_at).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', { day: 'numeric', month: 'short' })
                              : '-'}
                          </TableCell>
                          <TableCell className="text-xs text-right font-medium">{student.sessions_completed}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-4 mt-0">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t('Weekly Inclusion Progress', 'Kemajuan Inklusif Mingguan')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <span className="text-4xl font-bold text-primary">{weeklyCompletion}%</span>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('of students completed weekly target', 'pelajar mencapai sasaran mingguan')}
                </p>
              </div>
              <Progress value={weeklyCompletion} className="h-3" />
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-lg font-bold text-foreground">{students.length}</p>
                  <p className="text-[10px] text-muted-foreground">{t('Total Students', 'Jumlah Pelajar')}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-lg font-bold text-primary">{students.filter(s => s.sessions_this_week >= WEEKLY_TARGET).length}</p>
                  <p className="text-[10px] text-muted-foreground">{t('On Track', 'Di Landasan')}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-lg font-bold text-amber-600">{students.filter(s => s.sessions_this_week < WEEKLY_TARGET).length}</p>
                  <p className="text-[10px] text-muted-foreground">{t('Need Attention', 'Perlu Perhatian')}</p>
                </div>
              </div>

              {/* Per-student bars */}
              <div className="space-y-2 mt-4">
                {students.map(student => (
                  <div key={student.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{student.student_name}</span>
                      <span className="text-muted-foreground">{student.sessions_this_week}/{WEEKLY_TARGET}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          student.sessions_this_week >= WEEKLY_TARGET ? 'bg-green-500' : 'bg-amber-400'
                        )}
                        style={{ width: `${Math.min((student.sessions_this_week / WEEKLY_TARGET) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Classroom Assistant Tab */}
        <TabsContent value="assistant" className="mt-0 flex flex-col" style={{ minHeight: '60vh' }}>
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                🤖 {t('AI Classroom Assistant', 'Pembantu AI Bilik Darjah')}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-3 mb-3" style={{ maxHeight: '45vh' }}>
                {chatMessages.length === 0 && (
                  <div className="text-center py-8 space-y-2">
                    <span className="text-4xl">🤖</span>
                    <p className="text-sm text-muted-foreground">
                      {t('Ask me anything about handling situations in class!', 'Tanya saya apa sahaja tentang situasi di kelas!')}
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[
                        t('How to handle a meltdown?', 'Cara tangani meltdown?'),
                        t('Sensory break activities', 'Aktiviti rehat sensori'),
                        t('Communication strategies', 'Strategi komunikasi'),
                      ].map(q => (
                        <button
                          key={q}
                          onClick={() => setChatInput(q)}
                          className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full hover:bg-primary/20 transition"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                    <div className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'
                    )}>
                      {msg.role === 'assistant' ? (
                        <div className="prose prose-sm max-w-none [&>p]:m-0 [&>ul]:mt-1">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && chatMessages[chatMessages.length - 1]?.role !== 'assistant' && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" />
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div className="flex gap-2 pt-2 border-t border-border">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendClassroomChat()}
                  placeholder={t('Ask a question...', 'Tanya soalan...')}
                  className="flex-1 rounded-full bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  disabled={chatLoading}
                />
                <Button size="icon" onClick={sendClassroomChat} disabled={!chatInput.trim() || chatLoading} className="rounded-full shrink-0">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Certification Tab */}
        <TabsContent value="certification" className="space-y-4 mt-0">
          {/* Certificate */}
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                🏆 {t('Certificate of Inclusion', 'Sijil Inklusif')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {certification ? (
                <>
                  <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-6 text-center border border-primary/20">
                    <Award className="w-12 h-12 text-primary mx-auto mb-3" />
                    <h3 className="font-bold text-foreground">{certification.kindergarten_name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('Modules Completed', 'Modul Diselesaikan')}: {certification.modules_completed}/{certification.total_modules}
                    </p>
                    <Progress
                      value={(certification.modules_completed / certification.total_modules) * 100}
                      className="h-2 mt-3"
                    />
                    {certification.certification_status === 'completed' && (
                      <Badge className="mt-3 bg-green-100 text-green-800">
                        ✅ {t('Certified', 'Disahkan')}
                      </Badge>
                    )}
                  </div>
                  <Button onClick={generateCertificatePDF} className="w-full gap-2">
                    <Download className="w-4 h-4" />
                    {t('Download Certificate PDF', 'Muat Turun Sijil PDF')}
                  </Button>
                </>
              ) : (
                <div className="text-center py-6">
                  <Award className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    {t('Complete the inclusion modules to earn your certificate.', 'Lengkapkan modul inklusif untuk mendapat sijil anda.')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Marketing Kit */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                🎨 {t('Marketing Kit', 'Kit Pemasaran')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {t(
                  'Download the "Autism Friendly - Powered by Autially" sticker for your kindergarten.',
                  'Muat turun pelekat "Mesra Autisme - Dikuasakan oleh Autially" untuk tadika anda.'
                )}
              </p>
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-6 text-center border border-border">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-primary/20 flex items-center justify-center mb-3">
                  <span className="text-3xl">🧩</span>
                </div>
                <p className="text-sm font-bold text-foreground">Autism Friendly</p>
                <p className="text-xs text-muted-foreground">Powered by Autially</p>
              </div>
              <Button variant="outline" className="w-full gap-2" onClick={() => {
                toast({ title: t('Coming Soon!', 'Akan Datang!'), description: t('Marketing kit will be available for download soon.', 'Kit pemasaran akan tersedia tidak lama lagi.') });
              }}>
                <Download className="w-4 h-4" />
                {t('Download Sticker Pack', 'Muat Turun Pek Pelekat')}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default KindergartenDashboard;
