import React from 'react';
import { ChevronRight, BookOpen, Clock, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { type EducationalArticle as ArticleType, getText } from '@/data/educationalModules';

interface EducationalArticleProps {
  content: ArticleType;
  onBack?: () => void;
  onNavigateToModule?: (moduleId: string) => void;
}

// Simple markdown-to-JSX renderer for our content
const renderMarkdown = (content: string) => {
  if (!content) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p>This article is being prepared. Please check back shortly.</p>
      </div>
    );
  }

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inTable = false;
  let tableRows: string[][] = [];
  let tableHeaders: string[] = [];

  const processInlineMarkdown = (text: string): React.ReactNode => {
    // Handle bold text
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
      }
      // Handle italic
      if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  const flushTable = () => {
    if (tableHeaders.length > 0 || tableRows.length > 0) {
      elements.push(
        <div key={`table-${elements.length}`} className="overflow-x-auto my-4">
          <table className="w-full text-sm border-collapse">
            {tableHeaders.length > 0 && (
              <thead>
                <tr className="border-b border-border">
                  {tableHeaders.map((header, i) => (
                    <th key={i} className="text-left p-2 font-semibold bg-muted/50">
                      {header.trim()}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {tableRows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border/50">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="p-2">
                      {cell.trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    tableHeaders = [];
    tableRows = [];
    inTable = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Handle tables
    if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
      const cells = trimmedLine.slice(1, -1).split('|').map(c => c.trim());
      
      // Check if it's a separator row
      if (cells.every(c => /^[-:]+$/.test(c))) {
        continue; // Skip separator rows
      }

      if (!inTable) {
        inTable = true;
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Empty line
    if (trimmedLine === '') {
      elements.push(<div key={i} className="h-3" />);
      continue;
    }

    // Horizontal rule
    if (trimmedLine === '---') {
      elements.push(<hr key={i} className="my-6 border-border/50" />);
      continue;
    }

    // Headers
    if (trimmedLine.startsWith('## ')) {
      elements.push(
        <h2 key={i} className="text-lg font-bold text-foreground mt-6 mb-3">
          {trimmedLine.slice(3)}
        </h2>
      );
      continue;
    }

    if (trimmedLine.startsWith('### ')) {
      elements.push(
        <h3 key={i} className="text-base font-semibold text-foreground mt-4 mb-2">
          {trimmedLine.slice(4)}
        </h3>
      );
      continue;
    }

    // Blockquote
    if (trimmedLine.startsWith('> ')) {
      elements.push(
        <blockquote key={i} className="border-l-4 border-primary/50 pl-4 py-2 my-4 italic text-foreground bg-primary/5 rounded-r-lg">
          {processInlineMarkdown(trimmedLine.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Unordered list item
    if (trimmedLine.startsWith('- ')) {
      elements.push(
        <div key={i} className="flex items-start gap-2 ml-2 my-1">
          <span className="text-primary mt-1.5">•</span>
          <span className="text-sm text-muted-foreground leading-relaxed">
            {processInlineMarkdown(trimmedLine.slice(2))}
          </span>
        </div>
      );
      continue;
    }

    // Ordered list item
    const orderedMatch = trimmedLine.match(/^(\d+)\.\s(.+)$/);
    if (orderedMatch) {
      elements.push(
        <div key={i} className="flex items-start gap-2 ml-2 my-1">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
            {orderedMatch[1]}
          </span>
          <span className="text-sm text-muted-foreground leading-relaxed">
            {processInlineMarkdown(orderedMatch[2])}
          </span>
        </div>
      );
      continue;
    }

    // Checkbox items
    if (trimmedLine.startsWith('☐ ')) {
      elements.push(
        <div key={i} className="flex items-start gap-2 ml-2 my-1">
          <span className="text-muted-foreground">☐</span>
          <span className="text-sm text-muted-foreground leading-relaxed">
            {trimmedLine.slice(2)}
          </span>
        </div>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="text-sm text-muted-foreground leading-relaxed my-2">
        {processInlineMarkdown(trimmedLine)}
      </p>
    );
  }

  // Flush any remaining table
  if (inTable) {
    flushTable();
  }

  return <div className="space-y-1">{elements}</div>;
};

const EducationalArticle: React.FC<EducationalArticleProps> = ({
  content,
  onBack,
  onNavigateToModule,
}) => {
  const { language } = useLanguage();
  
  const levelLabels = {
    beginner: language === 'bm' ? 'Permulaan' : 'Beginner',
    intermediate: language === 'bm' ? 'Pertengahan' : 'Intermediate',
    advanced: language === 'bm' ? 'Lanjutan' : 'Advanced',
  };

  const levelColors = {
    beginner: 'bg-pastel-mint text-sage-dark',
    intermediate: 'bg-pastel-lavender text-calm-purple',
    advanced: 'bg-pastel-peach text-soft-coral',
  };

  // Get text based on current language
  const title = getText(content.title, language);
  const summary = getText(content.summary, language);
  const articleContent = getText(content.content, language);
  const disclaimer = getText(content.disclaimer, language);

  // Calculate read time
  const wordCount = articleContent?.split(/\s+/).length || 0;
  const readTime = content.readTimeMinutes || Math.max(2, Math.ceil(wordCount / 200));

  // Check for empty content
  const hasContent = articleContent && articleContent.trim().length > 0;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Back Button */}
      {onBack && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-2 -ml-2"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          {language === 'bm' ? 'Kembali' : 'Back'}
        </Button>
      )}

      {/* Article Header */}
      <Card className="border-none bg-gradient-to-br from-pastel-mint/30 to-pastel-lavender/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={cn(
                  "inline-block px-2 py-0.5 rounded-full text-xs font-medium",
                  levelColors[content.level]
                )}>
                  {levelLabels[content.level]}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {readTime} {language === 'bm' ? 'min baca' : 'min read'}
                </span>
              </div>
              <CardTitle className="text-xl font-bold text-foreground leading-tight">
                {title}
              </CardTitle>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {summary}
          </p>
        </CardContent>
      </Card>

      {/* Article Content */}
      <Card>
        <CardContent className="p-5">
          {hasContent ? (
            renderMarkdown(articleContent)
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              <p>{language === 'bm' 
                ? 'Artikel ini sedang disediakan. Sila semak semula tidak lama lagi.' 
                : 'This article is being prepared. Please check back shortly.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Safety Disclaimer */}
      <Card className="border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                {language === 'bm' ? 'Nota Penting' : 'Important Note'}
              </p>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 leading-relaxed">
                {disclaimer}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <p className="text-[10px] text-center text-muted-foreground pt-2">
        © AutiAlly — {language === 'bm' ? 'Kandungan pendidikan, bukan nasihat perubatan.' : 'Educational content, not medical advice.'}
      </p>
    </div>
  );
};

export default EducationalArticle;
