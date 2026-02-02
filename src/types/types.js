// src/types/types.js

export const GRID_LAYOUTS = {
    '2x2': { rows: 2, cols: 2, label: '4 cards per page (2×2)' },
    '2x3': { rows: 2, cols: 3, label: '6 cards per page (2×3)' },
    '3x2': { rows: 3, cols: 2, label: '6 cards per page (3×2)' },
    '3x3': { rows: 3, cols: 3, label: '9 cards per page (3×3)' }
  };
  
  // Default PDF settings
  export const DEFAULT_PDF_SETTINGS = {
    pageSize: 'a4',
    orientation: 'portrait',
    margin: 6,
    displayMode: 'both',
    layoutMode: 'grid',
    gridLayout: '2x2',
    cardSize: null
  };
  
  // Valid values for validation
  export const VALID_GRID_LAYOUTS = ['2x2', '2x3', '3x2', '3x3'];
  export const VALID_PAGE_SIZES = ['a4', 'letter', 'legal'];
  export const VALID_ORIENTATIONS = ['portrait', 'landscape'];
  export const VALID_DISPLAY_MODES = ['both', 'text-only', 'image-only'];
  export const VALID_LAYOUT_MODES = ['grid', 'fixed-size'];