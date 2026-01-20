import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Sparkles, 
  Bookmark, 
  BookmarkCheck,
  Clock,
  ChevronRight,
  Leaf,
  Sun,
  Heart,
  TrendingUp,
  Users,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { 
  educationalModules, 
  getModuleById,
  searchArticles,
  getText,
  type EducationalLevel,
  type EducationalArticle as ArticleType
} from '@/data/educationalModules';
import EducationalArticle from '@/components/modules/EducationalArticle';
import MeltdownGuidePDF from '@/components/modules/MeltdownGuidePDF';

// Education level configuration
const EDUCATION_LEVELS: {
  id: EducationalLevel;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  title: { bm: string; en: string };
  description: { bm: string; en: string };
  encouragement: { bm: string; en: string };
}[] = [
  {
    id: 'awareness',
    icon: <Leaf className="w-5 h-5" />,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    title: { bm: '🟢 Mula Di Sini', en: '🟢 Start Here' },
    description: { bm: 'Asas kesedaran autisme', en: 'Autism awareness basics' },
    encouragement: { bm: 'Langkah pertama adalah yang paling berani', en: 'The first step is the bravest' },
  },
  {
    id: 'daily-life',
    icon: <Sun className="w-5 h-5" />,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    title: { bm: '🟡 Kehidupan Harian', en: '🟡 Daily Life' },
    description: { bm: 'Strategi praktikal setiap hari', en: 'Practical everyday strategies' },
    encouragement: { bm: 'Langkah kecil membawa perubahan besar', en: 'Small steps bring big changes' },
  },
  {
    id: 'emotional',
    icon: <Heart className="w-5 h-5" />,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    title: { bm: '🟠 Regulasi Emosi', en: '🟠 Emotional Regulation' },
    description: { bm: 'Memahami dan menyokong emosi', en: 'Understanding and supporting emotions' },
    encouragement: { bm: 'Setiap emosi adalah valid', en: 'Every emotion is valid' },
  },
  {
    id: 'growth',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    title: { bm: '🔵 Pertumbuhan & Insight', en: '🔵 Growth & Insight' },
    description: { bm: 'Perkembangan jangka panjang', en: 'Long-term development' },
    encouragement: { bm: 'Kemajuan tidak selalu kelihatan', en: 'Progress isn\'t always visible' },
  },
  {
    id: 'community',
    icon: <Users className="w-5 h-5" />,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    title: { bm: '🟣 Komuniti & Advokasi', en: '🟣 Community & Advocacy' },
    description: { bm: 'Membina rangkaian sokongan', en: 'Building support networks' },
    encouragement: { bm: 'Anda tidak bersendirian', en: 'You are not alone' },
  },
];

const EducationHub: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedLevel, setSelectedLevel] = useState<EducationalLevel | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);
  const [savedArticles, setSavedArticles] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSaved, setShowSaved] = useState(false);

  // Load saved articles from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('autially_saved_articles');
    if (saved) {
      setSavedArticles(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage when savedArticles changes
  useEffect(() => {
    localStorage.setItem('autially_saved_articles', JSON.stringify(savedArticles));
  }, [savedArticles]);

  const toggleSaveArticle = (articleId: string) => {
    setSavedArticles(prev => 
      prev.includes(articleId) 
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId]
    );
  };

  // Get articles by level
  const getArticlesByLevel = (level: EducationalLevel): ArticleType[] => {
    return educationalModules.filter(m => m.educationLevel === level);
  };

  // Get recommended articles
  const getRecommendedArticles = (): ArticleType[] => {
    // Prioritize beginner/awareness articles
    const beginnerArticles = educationalModules.filter(
      m => m.educationLevel === 'awareness' || m.level === 'beginner'
    );
    return beginnerArticles.slice(0, 3);
  };

  // Filter articles by search
  const getFilteredArticles = (): ArticleType[] => {
    if (!searchQuery.trim()) return [];
    return searchArticles(searchQuery, language);
  };

  // Get saved articles list
  const getSavedArticlesList = (): ArticleType[] => {
    return educationalModules.filter(m => savedArticles.includes(m.id));
  };

  // Calculate read time
  const getReadTime = (article: ArticleType): number => {
    const contentText = getText(article.content, language);
    const wordCount = contentText?.split(/\s+/).length || 0;
    return article.readTimeMinutes || Math.max(2, Math.ceil(wordCount / 200));
  };

  // If viewing an article
  if (selectedArticle) {
    const article = getModuleById(selectedArticle);
    if (article) {
      return (
        <div className="min-h-screen pb-24 pt-6 bg-gradient-sky-mint animate-fade-in">
          <div className="px-5">
            <EducationalArticle 
              content={article}
              onBack={() => setSelectedArticle(null)}
              onNavigateToModule={(id) => setSelectedArticle(id)}
            />
          </div>
        </div>
      );
    }
  }

  // If viewing a level
  if (selectedLevel) {
    const level = EDUCATION_LEVELS.find(l => l.id === selectedLevel);
    const articles = getArticlesByLevel(selectedLevel);
    
    return (
      <div className="min-h-screen pb-24 pt-6 bg-gradient-sky-mint animate-fade-in">
        <div className="px-5">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedLevel(null)}
              className="rounded-full"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-foreground">
                {level?.title[language]}
              </h1>
              <p className="text-sm text-muted-foreground">
                {level?.description[language]}
              </p>
            </div>
          </div>

          {/* Encouragement Banner */}
          <Card className={cn("mb-6 border", level?.borderColor, level?.bgColor)}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", level?.bgColor)}>
                {level?.icon}
              </div>
              <p className="text-sm text-foreground italic">
                "{level?.encouragement[language]}"
              </p>
            </CardContent>
          </Card>

          {/* Articles List */}
          <div className="space-y-3">
            {articles.length > 0 ? (
              articles.map((article) => {
                const title = getText(article.title, language);
                const summary = getText(article.summary, language);
                
                return (
                  <Card 
                    key={article.id}
                    className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedArticle(article.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground mb-1 leading-tight">
                            {title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {summary}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {getReadTime(article)} min
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveArticle(article.id);
                            }}
                          >
                            {savedArticles.includes(article.id) ? (
                              <BookmarkCheck className="w-4 h-4 text-primary" />
                            ) : (
                              <Bookmark className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card className="p-6 text-center">
                <p className="text-muted-foreground">
                  {language === 'bm' 
                    ? 'Artikel akan datang tidak lama lagi...'
                    : 'Articles coming soon...'}
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main Hub View
  return (
    <div className="min-h-screen pb-24 pt-6 bg-gradient-sky-mint animate-fade-in">
      <div className="px-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            className="rounded-full"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Pusat Pendidikan' : 'Education Hub'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Ikut rentak anda sendiri'
                : 'Take this at your pace'}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={language === 'bm' ? 'Cari artikel...' : 'Search articles...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card"
          />
        </div>

        {/* Search Results */}
        {searchQuery.trim() && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">
              {language === 'bm' ? 'Hasil Carian' : 'Search Results'}
            </h2>
            <div className="space-y-2">
              {getFilteredArticles().length > 0 ? (
                getFilteredArticles().map((article) => {
                  const title = getText(article.title, language);
                  return (
                    <Card 
                      key={article.id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => setSelectedArticle(article.id)}
                    >
                      <CardContent className="p-3 flex items-center justify-between">
                        <span className="text-sm font-medium">{title}</span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {language === 'bm' ? 'Tiada hasil dijumpai' : 'No results found'}
                </p>
              )}
            </div>
          </div>
        )}

        {!searchQuery.trim() && (
          <>
            {/* Encouragement Banner */}
            <Card className="mb-6 bg-gradient-to-r from-pastel-mint/50 to-pastel-lavender/50 border-none">
              <CardContent className="p-4 text-center">
                <p className="text-sm text-foreground font-medium mb-1">
                  {language === 'bm' ? 'Anda tidak ketinggalan' : "You're not behind"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === 'bm' 
                    ? 'Langkah kecil membawa makna besar'
                    : 'Small steps matter'}
                </p>
              </CardContent>
            </Card>

            {/* Printable Meltdown Guide */}
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                📄 {language === 'bm' ? 'Panduan Boleh Cetak' : 'Printable Guides'}
              </h2>
              <MeltdownGuidePDF />
            </div>

            {/* Recommended Section */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  {language === 'bm' ? 'Disyorkan Untuk Anda' : 'Recommended for You'}
                </h2>
              </div>
              <div className="space-y-2">
                {getRecommendedArticles().map((article) => {
                  const title = getText(article.title, language);
                  return (
                    <Card 
                      key={article.id}
                      className="cursor-pointer hover:shadow-md transition-all border-primary/20 bg-primary/5"
                      onClick={() => setSelectedArticle(article.id)}
                    >
                      <CardContent className="p-3 flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {title}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {getReadTime(article)} min
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-primary flex-shrink-0" />
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Saved Articles */}
            {savedArticles.length > 0 && (
              <div className="mb-6">
                <Button
                  variant="ghost"
                  className="w-full justify-between mb-2 px-0 hover:bg-transparent"
                  onClick={() => setShowSaved(!showSaved)}
                >
                  <div className="flex items-center gap-2">
                    <BookmarkCheck className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      {language === 'bm' ? 'Disimpan' : 'Saved'} ({savedArticles.length})
                    </span>
                  </div>
                  <ChevronRight className={cn(
                    "w-4 h-4 text-muted-foreground transition-transform",
                    showSaved && "rotate-90"
                  )} />
                </Button>
                {showSaved && (
                  <div className="space-y-2">
                    {getSavedArticlesList().map((article) => {
                      const title = getText(article.title, language);
                      return (
                        <Card 
                          key={article.id}
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setSelectedArticle(article.id)}
                        >
                          <CardContent className="p-3 flex items-center justify-between">
                            <span className="text-sm">{title}</span>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveArticle(article.id);
                                }}
                              >
                                <BookmarkCheck className="w-3 h-3 text-primary" />
                              </Button>
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Learning Levels */}
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-foreground mb-3">
                {language === 'bm' ? 'Tahap Pembelajaran' : 'Learning Levels'}
              </h2>
              <div className="space-y-3">
                {EDUCATION_LEVELS.map((level) => {
                  const articleCount = getArticlesByLevel(level.id).length;
                  return (
                    <Card 
                      key={level.id}
                      className={cn(
                        "cursor-pointer hover:shadow-md transition-all border",
                        level.borderColor
                      )}
                      onClick={() => setSelectedLevel(level.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            level.bgColor,
                            level.color
                          )}>
                            {level.icon}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">
                              {level.title[language]}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {level.description[language]} • {articleCount} {language === 'bm' ? 'artikel' : 'articles'}
                            </p>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EducationHub;
