// src/utils/pdfGenerator.js
import { jsPDF } from 'jspdf';

// Page size constants
export const PAGE_SIZES = {
  'a4': { width: 210, height: 297 },
  'letter': { width: 215.9, height: 279.4 },
  'legal': { width: 215.9, height: 355.6 }
};

// Helper function to load image as base64
const loadImageAsBase64 = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        
        ctx.drawImage(img, 0, 0);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        resolve(base64);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
};

// Helper function to get grid layout dimensions
const getGridDimensions = (gridLayout) => {
  const layouts = {
    '1x1': { cols: 1, rows: 1 },
    '2x1': { cols: 2, rows: 1 },
    '1x2': { cols: 1, rows: 2 },
    '2x2': { cols: 2, rows: 2 },
    '3x2': { cols: 3, rows: 2 },
    '2x3': { cols: 2, rows: 3 },
    '3x3': { cols: 3, rows: 3 },
  };
  return layouts[gridLayout] || { cols: 2, rows: 2 };
};

// Helper function to get image URL
const getImageUrl = (url) => {
  if (!url) return '';
  
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'https://iate.ncahtnish.in';
  
  if (url.startsWith('/uploads/')) {
    return `${baseUrl}${url}`;
  } else if (url.startsWith('uploads/')) {
    return `${baseUrl}/${url}`;
  } else if (url.startsWith('/')) {
    return `${baseUrl}${url}`;
  } else {
    return `${baseUrl}/uploads/${url}`;
  }
};

// Generate enhanced cover page with branding
const generateCoverPage = async (pdf, pageWidth, pageHeight, margin, collectionTitle, collectionDescription, photosCount) => {
  // Draw solid border (darker - almost black)
  pdf.setDrawColor(60, 60, 60);
  pdf.setLineWidth(1.2);
  pdf.rect(margin, margin, pageWidth - (margin * 2), pageHeight - (margin * 2));

  try {
    // 1. NISH Logo at the top
    try {
      const nishLogo = await loadImageAsBase64('/images/nish-logo.png');
      const logoWidth = 35;
      const logoHeight = 35;
      const logoX = (pageWidth - logoWidth) / 2;
      pdf.addImage(nishLogo, 'PNG', logoX, 25, logoWidth, logoHeight);
    } catch (error) {
      console.warn('NISH logo not found, skipping:', error.message);
    }

    // 2. Main Title
    pdf.setFontSize(26);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(85, 60, 154); // Primary purple
    
    const titleY = 70;
    const maxTitleWidth = pageWidth - (margin * 4);
    const titleLines = pdf.splitTextToSize(collectionTitle || 'Flashcard Collection', maxTitleWidth);
    
    titleLines.forEach((line, index) => {
      const titleWidth = pdf.getTextWidth(line);
      const titleX = (pageWidth - titleWidth) / 2;
      pdf.text(line, titleX, titleY + (index * 10));
    });

    // 3. "OPEN CURRICULUM" subtitle
    const subtitleY = titleY + (titleLines.length * 10) + 12;
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(107, 70, 193); // Lighter purple
    
    const openCurriculumText = 'OPEN CURRICULUM';
    const openCurriculumWidth = pdf.getTextWidth(openCurriculumText);
    pdf.text(openCurriculumText, (pageWidth - openCurriculumWidth) / 2, subtitleY);

    // 4. "FLASHCARDS" subtitle
    const flashcardsY = subtitleY + 10;
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(107, 70, 193);
    
    const flashcardsText = 'FLASHCARDS';
    const flashcardsWidth = pdf.getTextWidth(flashcardsText);
    pdf.text(flashcardsText, (pageWidth - flashcardsWidth) / 2, flashcardsY);

    // 5. Description (smaller text)
    if (collectionDescription) {
      const descriptionY = flashcardsY + 20;
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(80, 80, 80);
      
      const maxDescWidth = pageWidth - (margin * 6);
      const descLines = pdf.splitTextToSize(collectionDescription, maxDescWidth);
      
      // Limit to 4 lines to prevent overflow
      const limitedDescLines = descLines.slice(0, 4);
      limitedDescLines.forEach((line, index) => {
        const lineWidth = pdf.getTextWidth(line);
        pdf.text(line, (pageWidth - lineWidth) / 2, descriptionY + (index * 4));
      });
    }

    // Bottom section
    const bottomSectionY = pageHeight - 50;
    const logoSize = 22;
    const logoBottomY = bottomSectionY;

    // 6. Left side - NCAHT Logo
    try {
      const ncahtLogo = await loadImageAsBase64('/images/ncaht-logo.png');
      pdf.addImage(ncahtLogo, 'PNG', margin + 10, logoBottomY, logoSize, logoSize);
    } catch (error) {
      console.warn('NCAHT logo not found:', error.message);
      // Draw placeholder
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.5);
      pdf.rect(margin + 10, logoBottomY, logoSize, logoSize);
    }

    // 7. Right side - "Funded by" text and ICMR Logo
    const rightLogoX = pageWidth - margin - 10 - logoSize;
    
    // "Funded by" text
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(80, 80, 80);
    const fundedByText = 'Funded by';
    const fundedByWidth = pdf.getTextWidth(fundedByText);
    pdf.text(fundedByText, rightLogoX + (logoSize - fundedByWidth) / 2, logoBottomY - 2);

    // ICMR Logo
    try {
      const icmrLogo = await loadImageAsBase64('/images/icmr-logo.png');
      pdf.addImage(icmrLogo, 'PNG', rightLogoX, logoBottomY, logoSize, logoSize);
    } catch (error) {
      console.warn('ICMR logo not found:', error.message);
      // Draw placeholder
      pdf.setDrawColor(200, 200, 200);
      pdf.setLineWidth(0.5);
      pdf.rect(rightLogoX, logoBottomY, logoSize, logoSize);
    }

    // 8. Website URL (centered, above date)
    const urlY = logoBottomY + logoSize + 8;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(107, 70, 193);
    
    const urlText = 'https://iate.ncahtnish.in';
    const urlWidth = pdf.getTextWidth(urlText);
    pdf.text(urlText, (pageWidth - urlWidth) / 2, urlY);

    // 9. Date (centered, at bottom)
    const dateY = urlY + 7;
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    
    const dateText = `Generated on ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}`;
    const dateWidth = pdf.getTextWidth(dateText);
    pdf.text(dateText, (pageWidth - dateWidth) / 2, dateY);

    // Photo count
    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);
    const countText = `Total Flashcards: ${photosCount}`;
    const countWidth = pdf.getTextWidth(countText);
    pdf.text(countText, (pageWidth - countWidth) / 2, dateY + 5);

  } catch (error) {
    console.error('Error generating cover page:', error);
    // Fallback: simple cover page
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(85, 60, 154);
    const fallbackText = collectionTitle || 'Flashcard Collection';
    const fallbackWidth = pdf.getTextWidth(fallbackText);
    pdf.text(fallbackText, (pageWidth - fallbackWidth) / 2, pageHeight / 2);
  }
};

// Main PDF generation function
const generateFlashcardsPDF = async (photos, settings, collectionTitle, collectionDescription) => {
  try {
    console.log('Starting PDF generation with settings:', settings);
    console.log('Photos to process:', photos.length);

    if (!photos || photos.length === 0) {
      throw new Error('No photos to generate PDF');
    }

    // Get page dimensions
    const pageSize = PAGE_SIZES[settings.pageSize] || PAGE_SIZES.a4;
    const orientation = settings.orientation || 'portrait';
    
    // Create PDF instance
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: settings.pageSize || 'a4'
    });

    // Page dimensions
    const pageWidth = orientation === 'portrait' ? pageSize.width : pageSize.height;
    const pageHeight = orientation === 'portrait' ? pageSize.height : pageSize.width;
    
    // Margins
    const margin = settings.margin || 6;
    const usableWidth = pageWidth - (margin * 2);
    const usableHeight = pageHeight - (margin * 2);

    // Generate enhanced cover page
    if (collectionTitle) {
      await generateCoverPage(pdf, pageWidth, pageHeight, margin, collectionTitle, collectionDescription, photos.length);
      pdf.addPage();
    }

    // Determine layout
    let cardWidth, cardHeight, cardsPerPage;
    
    if (settings.layoutMode === 'fixed-size' && settings.cardSize) {
      // Fixed size mode
      cardWidth = settings.cardSize.width;
      cardHeight = settings.cardSize.height;
      
      // Calculate how many cards fit per page
      const cardsPerRow = Math.floor(usableWidth / cardWidth);
      const cardsPerCol = Math.floor(usableHeight / cardHeight);
      cardsPerPage = cardsPerRow * cardsPerCol;
      
    } else {
      // Grid layout mode
      const gridDimensions = getGridDimensions(settings.gridLayout || '2x2');
      const { cols, rows } = gridDimensions;
      cardsPerPage = cols * rows;
      
      cardWidth = usableWidth / cols;
      cardHeight = usableHeight / rows;
    }

    const cardPadding = 2; // Internal padding for each card

    // Process photos in batches per page
    for (let pageIndex = 0; pageIndex < Math.ceil(photos.length / cardsPerPage); pageIndex++) {
      if (pageIndex > 0) {
        pdf.addPage();
      }

      const startIndex = pageIndex * cardsPerPage;
      const endIndex = Math.min(startIndex + cardsPerPage, photos.length);
      const pagePhotos = photos.slice(startIndex, endIndex);

      console.log(`Processing page ${pageIndex + 1}, photos ${startIndex + 1}-${endIndex}`);

      // Calculate grid dimensions for this layout
      const cardsPerRow = settings.layoutMode === 'fixed-size' 
        ? Math.floor(usableWidth / cardWidth)
        : getGridDimensions(settings.gridLayout || '2x2').cols;

      // Process each photo on current page
      for (let i = 0; i < pagePhotos.length; i++) {
        const photo = pagePhotos[i];
        const row = Math.floor(i / cardsPerRow);
        const col = i % cardsPerRow;

        // Calculate position
        const x = margin + (col * cardWidth);
        const y = margin + (row * cardHeight);

        try {
          console.log(`Processing photo: ${photo.title}`);
          
          // Get properly formatted image URL
          const imageUrl = getImageUrl(photo.url);
          
          // Handle different display modes
          if (settings.displayMode === 'text-only') {
            // Text only mode
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            
            const titleLines = pdf.splitTextToSize(photo.title, cardWidth - (cardPadding * 2));
            pdf.text(titleLines, x + cardPadding, y + cardPadding + 10);
            
            if (photo.description) {
              pdf.setFontSize(10);
              pdf.setFont('helvetica', 'normal');
              
              const descLines = pdf.splitTextToSize(photo.description, cardWidth - (cardPadding * 2));
              pdf.text(descLines, x + cardPadding, y + cardPadding + 20 + (titleLines.length * 4));
            }
            
          } else if (settings.displayMode === 'image-only') {
            // Image only mode
            const base64Image = await loadImageAsBase64(imageUrl);
            
            const maxImageWidth = cardWidth - (cardPadding * 2);
            const maxImageHeight = cardHeight - (cardPadding * 2);
            
            pdf.addImage(
              base64Image,
              'JPEG',
              x + cardPadding,
              y + cardPadding,
              maxImageWidth,
              maxImageHeight,
              undefined,
              'MEDIUM'
            );
            
          } else {
            // Both image and text (default)
            const base64Image = await loadImageAsBase64(imageUrl);
            
            const maxImageWidth = cardWidth - (cardPadding * 2);
            const maxImageHeight = (cardHeight * 0.7) - (cardPadding * 2); // Reserve space for text
            
            pdf.addImage(
              base64Image,
              'JPEG',
              x + cardPadding,
              y + cardPadding,
              maxImageWidth,
              maxImageHeight,
              undefined,
              'MEDIUM'
            );

            // Add title text
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            
            const textY = y + cardPadding + maxImageHeight + 5;
            const titleLines = pdf.splitTextToSize(photo.title, maxImageWidth);
            pdf.text(titleLines, x + cardPadding, textY);

            // Add description if available
            if (photo.description) {
              pdf.setFontSize(8);
              pdf.setFont('helvetica', 'normal');
              
              const descY = textY + (titleLines.length * 3) + 2;
              const descLines = pdf.splitTextToSize(photo.description, maxImageWidth);
              
              // Only show first 2 lines of description to prevent overflow
              const limitedDescLines = descLines.slice(0, 2);
              pdf.text(limitedDescLines, x + cardPadding, descY);
            }
          }

          // Draw border around card (darker)
          pdf.setDrawColor(80, 80, 80);
          pdf.setLineWidth(0.3);
          pdf.rect(x, y, cardWidth, cardHeight);

        } catch (imageError) {
          console.error(`Failed to process image for ${photo.title}:`, imageError);
          
          // Draw placeholder for failed image
          pdf.setFillColor(240, 240, 240);
          pdf.rect(x + cardPadding, y + cardPadding, cardWidth - (cardPadding * 2), cardHeight - (cardPadding * 2), 'F');
          
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(150, 150, 150);
          
          const errorText = 'Image not available';
          const errorX = x + (cardWidth / 2) - (pdf.getTextWidth(errorText) / 2);
          const errorY = y + (cardHeight / 2);
          pdf.text(errorText, errorX, errorY);
          
          // Reset text color
          pdf.setTextColor(0, 0, 0);
          
          // Still add title if available
          if (photo.title) {
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            const titleY = y + cardHeight - 15;
            const titleLines = pdf.splitTextToSize(photo.title, cardWidth - (cardPadding * 2));
            pdf.text(titleLines, x + cardPadding, titleY);
          }

          // Draw border around failed card (darker)
          pdf.setDrawColor(80, 80, 80);
          pdf.setLineWidth(0.3);
          pdf.rect(x, y, cardWidth, cardHeight);
        }
      }
    }

    // Add page numbers
    const pageCount = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      
      // Skip page number on cover page
      if (i === 1 && collectionTitle) continue;
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(150, 150, 150);
      
      const pageText = `Page ${collectionTitle ? i - 1 : i} of ${collectionTitle ? pageCount - 1 : pageCount}`;
      const pageTextWidth = pdf.getTextWidth(pageText);
      pdf.text(pageText, pageWidth - margin - pageTextWidth, pageHeight - 5);
    }

    console.log('PDF generation completed successfully');
    return pdf;

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error(`Failed to generate PDF: ${error.message}`);
  }
};

export default generateFlashcardsPDF;