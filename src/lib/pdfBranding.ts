import jsPDF from 'jspdf';

/**
 * AutiAlly PDF Branding Utilities
 * Consistent branding across all downloadable PDFs
 */

// Brand colors
export const BRAND_COLORS = {
  primary: { r: 95, g: 158, b: 140 },      // Teal green
  secondary: { r: 255, g: 182, b: 147 },   // Peach
  text: { r: 50, g: 60, b: 70 },           // Dark gray
  muted: { r: 130, g: 140, b: 150 },       // Light gray
  background: { r: 245, g: 250, b: 248 },  // Soft mint
};

/**
 * Add diagonal watermark pattern across the page
 * Subtle but visible when shared
 */
export const addDiagonalWatermark = (doc: jsPDF) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  doc.setTextColor(230, 235, 232);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  
  // Create diagonal pattern
  const text = 'AutiAlly';
  const spacing = 80;
  
  doc.saveGraphicsState();
  
  for (let y = -50; y < pageHeight + 100; y += spacing) {
    for (let x = -50; x < pageWidth + 100; x += spacing * 1.5) {
      // Rotate and place text
      const xPos = x + (y % 2 === 0 ? spacing / 2 : 0);
      doc.text(text, xPos, y, { 
        angle: -35,
        align: 'center'
      });
    }
  }
  
  doc.restoreGraphicsState();
};

/**
 * Add corner watermark with logo and URL
 * More prominent but still professional
 */
export const addCornerWatermark = (doc: jsPDF) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Bottom right corner badge
  const badgeWidth = 55;
  const badgeHeight = 18;
  const badgeX = pageWidth - badgeWidth - 10;
  const badgeY = pageHeight - badgeHeight - 8;
  
  // Rounded rectangle background
  doc.setFillColor(245, 250, 248);
  doc.setDrawColor(95, 158, 140);
  doc.setLineWidth(0.3);
  doc.roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 3, 3, 'FD');
  
  // Logo circle
  doc.setFillColor(95, 158, 140);
  doc.circle(badgeX + 8, badgeY + badgeHeight / 2, 5, 'F');
  
  // "A" letter in circle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('A', badgeX + 8, badgeY + badgeHeight / 2 + 1, { align: 'center' });
  
  // Brand name
  doc.setTextColor(95, 158, 140);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('AutiAlly', badgeX + 17, badgeY + 8);
  
  // URL
  doc.setTextColor(130, 140, 150);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('autially.lovable.app', badgeX + 17, badgeY + 13);
};

/**
 * Add header branding bar
 */
export const addHeaderBranding = (
  doc: jsPDF, 
  options?: { 
    showTagline?: boolean;
    tagline?: string;
  }
) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  
  // Header background
  doc.setFillColor(BRAND_COLORS.background.r, BRAND_COLORS.background.g, BRAND_COLORS.background.b);
  doc.rect(0, 0, pageWidth, 55, 'F');
  
  // Logo circle
  doc.setFillColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b);
  doc.circle(margin + 8, 18, 8, 'F');
  
  // "A" in logo
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('A', margin + 8, 20, { align: 'center' });
  
  // Brand name
  doc.setTextColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('AutiAlly', margin + 20, 20);
  
  // Official badge
  doc.setFillColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b, 0.1);
  doc.setTextColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  
  const badgeText = '✓ Official Document';
  const badgeX = pageWidth - margin - 35;
  doc.roundedRect(badgeX, 13, 35, 10, 2, 2, 'F');
  doc.text(badgeText, badgeX + 17.5, 19, { align: 'center' });
  
  // Tagline if provided
  if (options?.showTagline && options?.tagline) {
    doc.setTextColor(BRAND_COLORS.muted.r, BRAND_COLORS.muted.g, BRAND_COLORS.muted.b);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text(options.tagline, margin + 20, 27);
  }
  
  return 55; // Return header height for content positioning
};

/**
 * Add comprehensive footer with branding
 */
export const addBrandedFooter = (
  doc: jsPDF, 
  options: {
    pageNum: number;
    totalPages: number;
    language: 'bm' | 'en';
    disclaimerText?: string;
  }
) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const footerY = pageHeight - 28;
  
  // Separator line
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  
  // Brand tagline
  const tagline = options.language === 'bm'
    ? 'AutiAlly — Teman sokongan tenang untuk ibu bapa kanak-kanak neurodivergent'
    : 'AutiAlly — A calm support companion for parents of neurodivergent children';
  
  doc.setFontSize(7);
  doc.setTextColor(BRAND_COLORS.muted.r, BRAND_COLORS.muted.g, BRAND_COLORS.muted.b);
  doc.setFont('helvetica', 'normal');
  doc.text(tagline, pageWidth / 2, footerY + 5, { align: 'center' });
  
  // Disclaimer
  const disclaimer = options.disclaimerText || (options.language === 'bm'
    ? 'Dokumen ini menyediakan pandangan sokongan, bukan diagnosis perubatan.'
    : 'This document provides supportive insights, not medical diagnosis.');
  
  doc.setFontSize(6);
  doc.setFont('helvetica', 'italic');
  doc.text(disclaimer, pageWidth / 2, footerY + 9, { align: 'center' });
  
  // Website
  doc.setTextColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b);
  doc.setFont('helvetica', 'normal');
  doc.text('autially.lovable.app', margin, footerY + 14);
  
  // Page number
  doc.setTextColor(BRAND_COLORS.muted.r, BRAND_COLORS.muted.g, BRAND_COLORS.muted.b);
  doc.text(`${options.pageNum} / ${options.totalPages}`, pageWidth - margin, footerY + 14, { align: 'right' });
};

/**
 * Add full watermark treatment to all pages
 * Call this after all content is added
 */
export const applyFullBranding = (
  doc: jsPDF,
  options: {
    language: 'bm' | 'en';
    includeWatermark?: boolean;
    disclaimerText?: string;
  }
) => {
  const totalPages = doc.getNumberOfPages();
  
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Add subtle diagonal watermark (optional, default true)
    if (options.includeWatermark !== false) {
      addDiagonalWatermark(doc);
    }
    
    // Add corner badge
    addCornerWatermark(doc);
    
    // Add footer
    addBrandedFooter(doc, {
      pageNum: i,
      totalPages,
      language: options.language,
      disclaimerText: options.disclaimerText,
    });
  }
};

/**
 * Create branded title section
 */
export const addBrandedTitle = (
  doc: jsPDF,
  options: {
    title: string;
    subtitle?: string;
    date?: string;
    childName?: string;
  }
) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  
  // Start after header
  let yPos = 35;
  
  // Main title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(BRAND_COLORS.text.r, BRAND_COLORS.text.g, BRAND_COLORS.text.b);
  
  const titleLines = doc.splitTextToSize(options.title, pageWidth - margin * 2);
  doc.text(titleLines, pageWidth / 2, yPos, { align: 'center' });
  yPos += titleLines.length * 8 + 4;
  
  // Subtitle
  if (options.subtitle) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(BRAND_COLORS.muted.r, BRAND_COLORS.muted.g, BRAND_COLORS.muted.b);
    doc.text(options.subtitle, pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;
  }
  
  // Child name
  if (options.childName) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(BRAND_COLORS.text.r, BRAND_COLORS.text.g, BRAND_COLORS.text.b);
    doc.text(options.childName, pageWidth / 2, yPos, { align: 'center' });
    yPos += 6;
  }
  
  // Date
  if (options.date) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(BRAND_COLORS.muted.r, BRAND_COLORS.muted.g, BRAND_COLORS.muted.b);
    doc.text(options.date, pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;
  }
  
  // Decorative line
  doc.setDrawColor(BRAND_COLORS.primary.r, BRAND_COLORS.primary.g, BRAND_COLORS.primary.b);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 25, yPos, pageWidth / 2 + 25, yPos);
  
  return yPos + 10; // Return y position for next content
};
