// src/theme/theme.js
import { createTheme } from '@mui/material/styles';

// Create a theme instance
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#4791db',
      dark: '#115293',
      contrastText: '#fff',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
      contrastText: '#fff',
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
      contrastText: '#fff',
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
      contrastText: '#fff',
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
      contrastText: '#fff',
    },
    info: {
      main: '#0288d1',
      light: '#03a9f4',
      dark: '#01579b',
      contrastText: '#fff',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
    // Adding custom palette colors for solution types
    jugaad: { main: '#6fca44', contrastText: '#fff' },
    budget: { main: '#ffc107', contrastText: '#000' },
    sophisticated: { main: '#8e44ad', contrastText: '#fff' },
    engineering: { main: '#e74c3c', contrastText: '#fff' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 500,
    },
    h2: {
      fontWeight: 500,
    },
    h3: {
      fontWeight: 500,
    },
    h4: {
      fontWeight: 500,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
      // Fix for card titles
      fontSize: '1.1rem',
      lineHeight: 1.3,
    },
    body2: {
      // For card descriptions
      lineHeight: 1.5,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          // Fix for card layout
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          overflow: 'hidden',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          // Fix for card content
          flexGrow: 1,
          padding: '16px',
          '&:last-child': {
            paddingBottom: '16px',
          },
        },
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: {
          padding: '8px 16px 16px',
        },
      },
    },
    MuiCardMedia: {
      styleOverrides: {
        root: {
          // Fix for image consistency
          objectFit: 'cover',
        },
      },
    },
    MuiGrid: {
      styleOverrides: {
        // Fix for grid layout
        container: {
          width: '100%',
          margin: '0 auto',
        },
        item: {
          display: 'flex',
          padding: '12px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        // Fix for solution type chips
        root: {
          fontWeight: 500,
          fontSize: '0.75rem',
          height: '24px',
        },
        label: {
          padding: '0 8px',
        },
        icon: {
          fontSize: '0.875rem',
          marginLeft: '6px',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        // Fix for tab scrolling
        root: {
          minHeight: '48px',
        },
        scrollButtons: {
          color: 'rgba(0, 0, 0, 0.54)',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        // Fix for tabs
        root: {
          minHeight: '48px',
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 4px -1px rgba(0,0,0,0.1)',
        },
      },
    },
    // Fix for dividers
    MuiDivider: {
      styleOverrides: {
        root: {
          margin: '16px 0',
        },
      },
    },
    // Dropdown standardization
    MuiSelect: {
      styleOverrides: {
        root: {
          minWidth: 250,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-root': {
            minWidth: 250,
          },
        },
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: {
          minWidth: 250,
        },
      },
    },
  },
});

export default theme;