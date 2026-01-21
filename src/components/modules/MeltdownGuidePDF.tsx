import React, { useState } from 'react';
import { Download, FileText, Globe, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { 
  addHeaderBranding, 
  addDiagonalWatermark, 
  addCornerWatermark, 
  addBrandedFooter,
  BRAND_COLORS 
} from '@/lib/pdfBranding';

interface MeltdownGuidePDFProps {
  className?: string;
}

// Guide content in both languages
const guideContent = {
  bm: {
    title: 'Meltdown Bukan Salah Anak',
    subtitle: 'Panduan Ringkas untuk Ibu Bapa & Pendidik',
    intro: 'Anak anda bukan sengaja memberi anda masa yang susah. Mereka sedang mengalami masa yang susah.',
    sections: [
      {
        heading: 'Apa Itu Meltdown?',
        points: [
          'Meltdown adalah tindak balas sistem saraf yang kewalahan — bukan tingkah laku yang dipilih.',
          'Ia berlaku apabila anak menerima terlalu banyak rangsangan (bunyi, cahaya, emosi, tuntutan).',
          'Anak tidak dapat mengawal reaksi mereka semasa meltdown.',
        ],
      },
      {
        heading: 'Apa Yang Perlu Difahami',
        points: [
          'Meltdown BUKAN tantrum. Tantrum adalah tingkah laku untuk mendapat sesuatu. Meltdown adalah kehilangan kawalan.',
          'Anak tidak cuba menguji anda atau memanipulasi keadaan.',
          'Mereka telah kehilangan keupayaan untuk mengawal — sama seperti orang dewasa yang menangis ketika terlalu tertekan.',
          'Hukuman tidak membantu. Ia hanya menambah tekanan kepada sistem yang sudah tepu.',
        ],
      },
      {
        heading: 'Bagaimana Membantu Semasa Meltdown',
        points: [
          'Kekalkan ketenangan anda — anak akan merasai emosi anda.',
          'Kurangkan rangsangan: matikan bunyi kuat, redupkan cahaya, bawa ke tempat sunyi.',
          'Jangan paksa sentuhan fizikal jika anak tidak mahu.',
          'Berikan ruang yang selamat dan masa untuk pulih.',
          'Gunakan suara lembut dan perlahan. Elakkan soalan atau arahan.',
          'Selepas meltdown, anak mungkin sangat penat — biarkan mereka rehat.',
        ],
      },
      {
        heading: 'Pencegahan & Kesedaran',
        points: [
          'Perhatikan tanda-tanda awal: keresahan, menutup telinga, mengelak pandangan mata.',
          'Sediakan rutin harian yang boleh dijangka.',
          'Beri amaran awal sebelum peralihan aktiviti.',
          'Sediakan "tempat selamat" di rumah atau sekolah.',
          'Ajar anak menggunakan isyarat apabila mereka rasa tertekan.',
        ],
      },
      {
        heading: 'Pesanan untuk Pendidik',
        points: [
          'Meltdown bukan masalah disiplin — ia adalah keperluan sokongan.',
          'Elakkan mendenda atau mempermalukan anak di hadapan rakan.',
          'Bekerjasama dengan ibu bapa untuk memahami pencetus.',
          'Sediakan pelan sokongan individu jika perlu.',
        ],
      },
    ],
    remember: 'Anda melakukan yang terbaik. Sokongan dan kasih sayang anda sudah cukup bermakna.',
    disclaimer: 'Panduan ini bertujuan untuk memberi kesedaran dan sokongan umum. Ia bukan pengganti nasihat perubatan profesional. Jika anak anda memerlukan sokongan khusus, sila dapatkan bantuan daripada pakar yang bertauliah.',
    footer: 'AutiAlly — Teman sokongan tenang untuk ibu bapa kanak-kanak neurodivergent',
    downloadBtn: 'Muat Turun PDF',
    toggleLang: 'English Version',
  },
  en: {
    title: "A Meltdown Is Not Your Child's Fault",
    subtitle: 'A Quick Guide for Parents & Educators',
    intro: "Your child isn't giving you a hard time. They're having a hard time.",
    sections: [
      {
        heading: 'What Is a Meltdown?',
        points: [
          'A meltdown is a nervous system response to overwhelm — not a chosen behavior.',
          'It happens when a child receives too much input (sounds, lights, emotions, demands).',
          'The child cannot control their reaction during a meltdown.',
        ],
      },
      {
        heading: 'What You Need to Understand',
        points: [
          'A meltdown is NOT a tantrum. Tantrums are goal-driven behavior. Meltdowns are loss of control.',
          'Your child is not trying to test you or manipulate the situation.',
          'They have lost the ability to regulate — just like an adult who cries when deeply stressed.',
          'Punishment does not help. It only adds more pressure to an already overloaded system.',
        ],
      },
      {
        heading: 'How to Help During a Meltdown',
        points: [
          'Stay calm yourself — your child will sense your emotions.',
          'Reduce stimulation: turn off loud sounds, dim lights, move to a quiet space.',
          "Don't force physical contact if the child doesn't want it.",
          'Provide a safe space and time to recover.',
          'Use a soft, slow voice. Avoid questions or commands.',
          'After a meltdown, your child may be exhausted — let them rest.',
        ],
      },
      {
        heading: 'Prevention & Awareness',
        points: [
          'Watch for early signs: restlessness, covering ears, avoiding eye contact.',
          'Create predictable daily routines.',
          'Give advance warnings before activity transitions.',
          'Set up a "safe space" at home or school.',
          'Teach your child to use signals when they feel overwhelmed.',
        ],
      },
      {
        heading: 'A Note for Educators',
        points: [
          'A meltdown is not a discipline issue — it is a support need.',
          'Avoid punishing or embarrassing the child in front of peers.',
          'Work with parents to understand triggers.',
          'Create an individual support plan if needed.',
        ],
      },
    ],
    remember: "You're doing your best. Your support and love already mean so much.",
    disclaimer: 'This guide is intended for awareness and general support. It is not a substitute for professional medical advice. If your child needs specific support, please seek help from a qualified professional.',
    footer: 'AutiAlly — A calm support companion for parents of neurodivergent children',
    downloadBtn: 'Download PDF',
    toggleLang: 'Versi Bahasa Malaysia',
  },
};

const MeltdownGuidePDF: React.FC<MeltdownGuidePDFProps> = ({ className }) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [pdfLanguage, setPdfLanguage] = useState<'bm' | 'en'>(language);
  const [isGenerating, setIsGenerating] = useState(false);

  const content = guideContent[pdfLanguage];

  const generatePDF = async () => {
    setIsGenerating(true);

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const maxWidth = pageWidth - margin * 2;
      let yPosition = margin;

      // Helper: Add new page if needed
      const checkPageBreak = (heightNeeded: number) => {
        if (yPosition + heightNeeded > pageHeight - 35) {
          addFooter();
          doc.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // Helper: Add footer to current page
      const addFooter = () => {
        const footerY = pageHeight - 20;
        
        // Footer line
        doc.setDrawColor(220, 220, 220);
        doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
        
        // AutiAlly branding
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);
        doc.setFont('helvetica', 'normal');
        doc.text(content.footer, pageWidth / 2, footerY, { align: 'center' });
        
        // Watermark
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(8);
        doc.text('autially.world', pageWidth - margin, footerY, { align: 'right' });
      };

      // ===== COVER PAGE =====
      // Soft header background
      doc.setFillColor(245, 250, 248);
      doc.rect(0, 0, pageWidth, 80, 'F');

      // Logo text
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(95, 158, 140);
      doc.text('AutiAlly', margin, 25);

      // Tagline
      doc.setFontSize(8);
      doc.setTextColor(130, 130, 130);
      doc.setFont('helvetica', 'italic');
      doc.text(content.footer, margin, 32);

      // Main title
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(50, 60, 70);
      const titleLines = doc.splitTextToSize(content.title, maxWidth);
      doc.text(titleLines, pageWidth / 2, 50, { align: 'center' });

      // Subtitle
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 110, 120);
      doc.text(content.subtitle, pageWidth / 2, 62, { align: 'center' });

      // Decorative line
      doc.setDrawColor(95, 158, 140);
      doc.setLineWidth(0.5);
      doc.line(pageWidth / 2 - 30, 70, pageWidth / 2 + 30, 70);

      yPosition = 90;

      // Intro quote
      doc.setFillColor(255, 248, 240);
      doc.roundedRect(margin, yPosition, maxWidth, 20, 3, 3, 'F');
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bolditalic');
      doc.setTextColor(70, 80, 90);
      const introLines = doc.splitTextToSize(`"${content.intro}"`, maxWidth - 16);
      doc.text(introLines, margin + 8, yPosition + 10);
      
      yPosition += 30;

      // ===== CONTENT SECTIONS =====
      content.sections.forEach((section, sectionIndex) => {
        checkPageBreak(40);

        // Section heading
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(50, 60, 70);
        doc.text(section.heading, margin, yPosition);
        yPosition += 8;

        // Section points
        section.points.forEach((point) => {
          const pointLines = doc.splitTextToSize(`• ${point}`, maxWidth - 8);
          const lineHeight = 5.5;
          const blockHeight = pointLines.length * lineHeight + 2;

          checkPageBreak(blockHeight);

          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(60, 70, 80);
          
          pointLines.forEach((line: string, lineIndex: number) => {
            doc.text(line, margin + 4, yPosition);
            yPosition += lineHeight;
          });
          yPosition += 1;
        });

        yPosition += 6;
      });

      // ===== REMEMBER MESSAGE =====
      checkPageBreak(30);
      
      doc.setFillColor(240, 248, 255);
      doc.roundedRect(margin, yPosition, maxWidth, 18, 3, 3, 'F');
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(70, 100, 130);
      doc.text(`💛 ${content.remember}`, margin + 8, yPosition + 11);
      
      yPosition += 28;

      // ===== DISCLAIMER =====
      checkPageBreak(35);

      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 8;

      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(120, 120, 120);
      const disclaimerLines = doc.splitTextToSize(content.disclaimer, maxWidth);
      disclaimerLines.forEach((line: string) => {
        checkPageBreak(6);
        doc.text(line, margin, yPosition);
        yPosition += 5;
      });

      // Add branding to all pages (async for QR code)
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        // Add diagonal watermark pattern (subtle but visible)
        addDiagonalWatermark(doc);
        
        // Add corner badge watermark with QR code
        await addCornerWatermark(doc);
        
        // Add branded footer
        await addBrandedFooter(doc, {
          pageNum: i,
          totalPages,
          language: pdfLanguage,
          disclaimerText: content.disclaimer,
        });
      }

      // Generate filename
      const dateStr = new Date().toISOString().split('T')[0];
      const langSuffix = pdfLanguage === 'bm' ? 'BM' : 'EN';
      const fileName = `AutiAlly_Meltdown_Guide_${langSuffix}_${dateStr}.pdf`;

      doc.save(fileName);

      toast({
        title: pdfLanguage === 'bm' ? 'PDF Berjaya Dimuat Turun' : 'PDF Downloaded Successfully',
        description: pdfLanguage === 'bm'
          ? 'Panduan boleh dicetak dan dikongsi.'
          : 'Guide is ready to print and share.',
      });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: pdfLanguage === 'bm' ? 'Ralat' : 'Error',
        description: pdfLanguage === 'bm'
          ? 'Gagal menjana PDF. Sila cuba lagi.'
          : 'Failed to generate PDF. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-pastel-peach/50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-calm-coral" />
            </div>
            <div>
              <CardTitle className="text-base">
                {pdfLanguage === 'bm' ? 'Panduan Meltdown' : 'Meltdown Guide'}
              </CardTitle>
              <CardDescription className="text-xs">
                {pdfLanguage === 'bm' 
                  ? 'Untuk ibu bapa & pendidik'
                  : 'For parents & educators'}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPdfLanguage(prev => prev === 'bm' ? 'en' : 'bm')}
            className="text-xs text-muted-foreground gap-1.5"
          >
            <Globe className="w-3.5 h-3.5" />
            {content.toggleLang}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-4">
          {pdfLanguage === 'bm'
            ? 'Muat turun panduan ringkas tentang meltdown. Sesuai untuk dicetak dan dikongsi dengan sekolah atau penjaga.'
            : 'Download a quick guide about meltdowns. Suitable for printing and sharing with schools or caregivers.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button 
            onClick={generatePDF} 
            disabled={isGenerating}
            className="flex-1 gap-2"
            variant="mimi"
          >
            <Download className="w-4 h-4" />
            {isGenerating 
              ? (pdfLanguage === 'bm' ? 'Menjana...' : 'Generating...')
              : content.downloadBtn}
          </Button>
          <Button 
            variant="outline" 
            onClick={generatePDF}
            disabled={isGenerating}
            className="gap-2"
          >
            <Printer className="w-4 h-4" />
            {pdfLanguage === 'bm' ? 'Cetak' : 'Print'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MeltdownGuidePDF;
