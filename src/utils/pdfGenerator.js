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
        
        // Fill with white background for PNG transparency support
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.drawImage(img, 0, 0);
        
        // Use PNG format for better quality with logos
        const isPNG = url.toLowerCase().includes('.png');
        const base64 = isPNG 
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.8);
        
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

// Draw cover card (single card size)
const drawCoverCard = async (pdf, x, y, cardWidth, cardHeight, collectionTitle, collectionDescription, photosCount) => {
  const padding = 3;
  
  // Draw solid border (darker)
  pdf.setDrawColor(60, 60, 60);
  pdf.setLineWidth(0.5);
  pdf.setLineDash([], 0); // Solid line
  pdf.rect(x, y, cardWidth, cardHeight);

  try {
    const contentX = x + padding;
    const contentY = y + padding;
    const contentWidth = cardWidth - (padding * 2);
    const contentHeight = cardHeight - (padding * 2);

    // Calculate vertical spacing - start more centered
    let currentY = contentY + (contentHeight * 0.15); // Start at 15% down the card

    // 1. NISH Logo at top (much larger)
    try {
      const nishLogo = await loadImageAsBase64('/images/nish-logo.png');
      const logoWidth = Math.min(contentWidth * 0.6, 35);
      const logoHeight = Math.min(contentWidth * 0.4, 25);
      const logoX = x + (cardWidth - logoWidth) / 2;
      pdf.addImage(nishLogo, 'PNG', logoX, currentY, logoWidth, logoHeight);
      currentY += logoHeight + 4;
    } catch (error) {
      console.warn('NISH logo not found');
      currentY += 4;
    }

    // 2. Title
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(85, 60, 154);
    const titleLines = pdf.splitTextToSize(collectionTitle || 'Flashcards', contentWidth);
    titleLines.slice(0, 2).forEach((line) => {
      const lineWidth = pdf.getTextWidth(line);
      pdf.text(line, x + (cardWidth - lineWidth) / 2, currentY);
      currentY += 5;
    });

    // 3. "OPEN CURRICULUM"
    currentY += 2;
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(107, 70, 193);
    const openCurrText = 'OPEN CURRICULUM';
    const openCurrWidth = pdf.getTextWidth(openCurrText);
    pdf.text(openCurrText, x + (cardWidth - openCurrWidth) / 2, currentY);
    currentY += 4;

    // 4. "FLASHCARDS"
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    const flashText = 'FLASHCARDS';
    const flashWidth = pdf.getTextWidth(flashText);
    pdf.text(flashText, x + (cardWidth - flashWidth) / 2, currentY);
    currentY += 3;

    // 5. Description - Skip to avoid watermark effect
    // Description removed to keep cover clean

    // Bottom section (much larger logos)
    const bottomY = y + cardHeight - padding - 22;
    const ncahtLogoWidth = 24;
    const ncahtLogoHeight = 18;
    const icmrLogoWidth = 24;
    const icmrLogoHeight = 15;

    // 6. NCAHT Logo (left) - much larger
    try {
      const ncahtLogo = await loadImageAsBase64('/images/ncaht-logo.png');
      pdf.addImage(ncahtLogo, 'PNG', contentX, bottomY, ncahtLogoWidth, ncahtLogoHeight);
    } catch (error) {
      console.warn('NCAHT logo not found');
    }

    // 7. ICMR Logo (right) with "Funded by"
    const rightLogoX = x + cardWidth - padding - icmrLogoWidth;
    pdf.setFontSize(6);
    pdf.setTextColor(80, 80, 80);
    const fundedText = 'Funded by';
    const fundedWidth = pdf.getTextWidth(fundedText);
    pdf.text(fundedText, rightLogoX + (icmrLogoWidth - fundedWidth) / 2, bottomY - 2);

    try {
      const icmrLogo = await loadImageAsBase64('/images/icmr-logo.png');
      pdf.addImage(icmrLogo, 'PNG', rightLogoX, bottomY, icmrLogoWidth, icmrLogoHeight);
    } catch (error) {
      console.warn('ICMR logo not found');
    }

    // 8. Website URL
    const urlY = bottomY + Math.max(ncahtLogoHeight, icmrLogoHeight) + 3;
    pdf.setFontSize(7);
    pdf.setTextColor(107, 70, 193);
    const urlText = 'https://iate.ncahtnish.in';
    const urlWidth = pdf.getTextWidth(urlText);
    pdf.text(urlText, x + (cardWidth - urlWidth) / 2, urlY);

    // 9. Date
    pdf.setFontSize(6);
    pdf.setTextColor(100, 100, 100);
    const dateText = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const dateWidth = pdf.getTextWidth(dateText);
    pdf.text(dateText, x + (cardWidth - dateWidth) / 2, urlY + 3);

  } catch (error) {
    console.error('Error drawing cover card:', error);
    // Fallback
    pdf.setFontSize(8);
    pdf.setTextColor(85, 60, 154);
    pdf.setFont('helvetica', 'bold');
    const fallbackText = collectionTitle || 'Flashcards';
    const fallbackWidth = pdf.getTextWidth(fallbackText);
    pdf.text(fallbackText, x + (cardWidth - fallbackWidth) / 2, y + cardHeight / 2);
  }

  // Reset state
  pdf.setLineDash([], 0);
  pdf.setTextColor(0, 0, 0);
  pdf.setDrawColor(0, 0, 0);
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

    // Determine layout
    let cardWidth, cardHeight, cardsPerPage, cardsPerRow;
    
    if (settings.layoutMode === 'fixed-size' && settings.cardSize) {
      // Fixed size mode
      cardWidth = settings.cardSize.width;
      cardHeight = settings.cardSize.height;
      
      cardsPerRow = Math.floor(usableWidth / cardWidth);
      const cardsPerCol = Math.floor(usableHeight / cardHeight);
      cardsPerPage = cardsPerRow * cardsPerCol;
      
    } else {
      // Grid layout mode
      const gridDimensions = getGridDimensions(settings.gridLayout || '2x2');
      const { cols, rows } = gridDimensions;
      cardsPerPage = cols * rows;
      cardsPerRow = cols;
      
      cardWidth = usableWidth / cols;
      cardHeight = usableHeight / rows;
    }

    const cardPadding = 2;

    // Create array with cover card + photos
    const allCards = ['COVER', ...photos];
    let isFirstPage = true;

    // Process all cards (cover + photos) in batches per page
    for (let pageIndex = 0; pageIndex < Math.ceil(allCards.length / cardsPerPage); pageIndex++) {
      if (!isFirstPage) {
        pdf.addPage();
      }
      isFirstPage = false;

      const startIndex = pageIndex * cardsPerPage;
      const endIndex = Math.min(startIndex + cardsPerPage, allCards.length);
      const pageCards = allCards.slice(startIndex, endIndex);

      console.log(`Processing page ${pageIndex + 1}, cards ${startIndex + 1}-${endIndex}`);

      // Process each card on current page
      for (let i = 0; i < pageCards.length; i++) {
        const card = pageCards[i];
        const row = Math.floor(i / cardsPerRow);
        const col = i % cardsPerRow;

        // Calculate position
        const x = margin + (col * cardWidth);
        const y = margin + (row * cardHeight);

        // Draw cover card or photo card
        if (card === 'COVER') {
          await drawCoverCard(pdf, x, y, cardWidth, cardHeight, collectionTitle, collectionDescription, photos.length);
        } else {
          // Draw photo card
          const photo = card;
          
          try {
            console.log(`Processing photo: ${photo.title}`);
            
            const imageUrl = getImageUrl(photo.url);
            
            // Handle different display modes
            if (settings.displayMode === 'text-only') {
              // Text only
              pdf.setFontSize(14);
              pdf.setFont('helvetica', 'bold');
              pdf.setTextColor(0, 0, 0);
              
              const titleLines = pdf.splitTextToSize(photo.title, cardWidth - (cardPadding * 4));
              // Position at top-left with padding
              pdf.text(titleLines, x + cardPadding + 2, y + cardPadding + 6);
              
              if (photo.description) {
                pdf.setFontSize(11);
                pdf.setFont('helvetica', 'normal');
                
                const descLines = pdf.splitTextToSize(photo.description, cardWidth - (cardPadding * 4));
                pdf.text(descLines, x + cardPadding + 2, y + cardPadding + 12 + (titleLines.length * 5));
              }
              
            } else if (settings.displayMode === 'image-only') {
              // Image only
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
              // Both image and text - Title on top, image below
              
              // Add title at top-left corner first
              pdf.setFontSize(11);
              pdf.setFont('helvetica', 'bold');
              pdf.setTextColor(0, 0, 0);
              
              const titleY = y + cardPadding + 6;
              const maxTextWidth = cardWidth - (cardPadding * 4);
              const titleLines = pdf.splitTextToSize(photo.title, maxTextWidth);
              pdf.text(titleLines, x + cardPadding + 2, titleY);
              
              const titleHeight = titleLines.length * 4;
              
              // Calculate image position below title
              const imageStartY = titleY + titleHeight + 2;
              const availableImageHeight = cardHeight - (imageStartY - y) - cardPadding - 10; // Reserve space for footer
              
              const base64Image = await loadImageAsBase64(imageUrl);
              
              const maxImageWidth = cardWidth - (cardPadding * 2);
              
              pdf.addImage(
                base64Image,
                'JPEG',
                x + cardPadding,
                imageStartY,
                maxImageWidth,
                availableImageHeight,
                undefined,
                'MEDIUM'
              );

              // Add description below image if space available
              if (photo.description) {
                pdf.setFontSize(9);
                pdf.setFont('helvetica', 'normal');
                
                const descY = imageStartY + availableImageHeight + 2;
                const descLines = pdf.splitTextToSize(photo.description, maxTextWidth);
                
                const limitedDescLines = descLines.slice(0, 1);
                pdf.text(limitedDescLines, x + cardPadding + 2, descY);
              }
            }

            // Draw dotted border
            pdf.setDrawColor(80, 80, 80);
            pdf.setLineWidth(0.3);
            pdf.setLineDash([1, 1], 0);
            pdf.rect(x, y, cardWidth, cardHeight);
            pdf.setLineDash([], 0);

            // Add footer with NISH logo and text (for all cards except cover)
            const footerY = y + cardHeight - 6;
            const footerLogoWidth = 12;
            const footerLogoHeight = 8;
            
            // NISH logo on bottom left (wider)
            try {
              const nishLogo = await loadImageAsBase64('/images/nish-logo.png');
              pdf.addImage(nishLogo, 'PNG', x + cardPadding + 1, footerY - footerLogoHeight, footerLogoWidth, footerLogoHeight);
            } catch (error) {
              console.warn('NISH logo not found for footer');
            }
            
            // Text on bottom right
            pdf.setFontSize(5);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(100, 100, 100);
            const footerText = 'get yours from "https://iate.ncahtnish.in"';
            const footerTextWidth = pdf.getTextWidth(footerText);
            pdf.text(footerText, x + cardWidth - cardPadding - footerTextWidth - 1, footerY - 2);
            
            // Reset text color
            pdf.setTextColor(0, 0, 0);

          } catch (imageError) {
            console.error(`Failed to process image for ${photo.title}:`, imageError);
            
            // Draw placeholder
            pdf.setFillColor(240, 240, 240);
            pdf.rect(x + cardPadding, y + cardPadding, cardWidth - (cardPadding * 2), cardHeight - (cardPadding * 2), 'F');
            
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(150, 150, 150);
            
            const errorText = 'Image not available';
            const errorX = x + (cardWidth / 2) - (pdf.getTextWidth(errorText) / 2);
            const errorY = y + (cardHeight / 2);
            pdf.text(errorText, errorX, errorY);
            
            pdf.setTextColor(0, 0, 0);
            
            if (photo.title) {
              pdf.setFontSize(11);
              pdf.setFont('helvetica', 'bold');
              // Position title at top-left with padding
              const titleY = y + cardPadding + 6;
              const titleLines = pdf.splitTextToSize(photo.title, cardWidth - (cardPadding * 4));
              pdf.text(titleLines, x + cardPadding + 2, titleY);
            }

            // Draw dotted border
            pdf.setDrawColor(80, 80, 80);
            pdf.setLineWidth(0.3);
            pdf.setLineDash([1, 1], 0);
            pdf.rect(x, y, cardWidth, cardHeight);
            pdf.setLineDash([], 0);

            // Add footer with NISH logo and text (for error cards too)
            const footerY = y + cardHeight - 6;
            const footerLogoWidth = 12;
            const footerLogoHeight = 8;
            
            // NISH logo on bottom left (wider)
            try {
              const nishLogo = await loadImageAsBase64('/images/nish-logo.png');
              pdf.addImage(nishLogo, 'PNG', x + cardPadding + 1, footerY - footerLogoHeight, footerLogoWidth, footerLogoHeight);
            } catch (error) {
              console.warn('NISH logo not found for footer');
            }
            
            // Text on bottom right
            pdf.setFontSize(5);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(100, 100, 100);
            const footerText = 'get yours from "https://iate.ncahtnish.in"';
            const footerTextWidth = pdf.getTextWidth(footerText);
            pdf.text(footerText, x + cardWidth - cardPadding - footerTextWidth - 1, footerY - 2);
            
            // Reset text color
            pdf.setTextColor(0, 0, 0);
          }
        }
      }
    }

    // Add page numbers
    const pageCount = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(150, 150, 150);
      
      const pageText = `Page ${i} of ${pageCount}`;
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