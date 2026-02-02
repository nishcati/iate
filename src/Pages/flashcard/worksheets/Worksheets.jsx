// src/Pages/flashcard/worksheets/Worksheets.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
} from '@mui/material';
import {
  QuestionMark as QuestionMarkIcon,
  InsertLink as InsertLinkIcon,
  ArrowForward as ArrowForwardIcon,
  Search as SearchIcon,
  Calculate as CalculateIcon,
  Sort as SortIcon,
} from '@mui/icons-material';

// Fixed colors for flashcard section (no dark mode)
const colors = {
  primary: '#6B46C1',
  primaryDark: '#553C9A',
  primaryLight: '#8B5CF6',
  background: '#FFFFFF',
  lightBg: '#F7FAFC',
  text: '#2D3748',
  textSecondary: '#718096',
  error: '#E53E3E',
  success: '#38A169',
  warning: '#D69E2E',
};

const Worksheets = () => {
  const navigate = useNavigate();

  const worksheetTypes = [
    {
      id: 'odd-one-out',
      title: 'Odd One Out',
      description: 'Create worksheets where students identify the item that doesn\'t belong in a group.',
      icon: <QuestionMarkIcon sx={{ fontSize: 32 }} />,
      route: '/flashcard/worksheets/odd-one-out',
      color: colors.primary,
      backgroundGradient: `linear-gradient(135deg, ${colors.primary}15, ${colors.primaryLight}25)`
    },
    {
      id: 'match-following',
      title: 'Match the Following',
      description: 'Design matching exercises where students connect related items with text-to-text, text-to-image, and image combinations.',
      icon: <InsertLinkIcon sx={{ fontSize: 32 }} />,
      route: '/flashcard/worksheets/match-the-following',
      color: colors.secondary || '#9c27b0',
      backgroundGradient: `linear-gradient(135deg, #9c27b015, #9c27b025)`
    },
    {
      id: 'find-differences',
      title: 'Find the Differences',
      description: 'Upload two similar images and create spot-the-difference activities for visual discrimination practice.',
      icon: <SearchIcon sx={{ fontSize: 32 }} />,
      route: '/flashcard/worksheets/find-differences',
      color: '#f57c00',
      backgroundGradient: `linear-gradient(135deg, #f57c0015, #ff980025)`
    },
    {
      id: 'counting',
      title: 'Counting Worksheet',
      description: 'Create count-and-write or count-and-match exercises with images for number recognition and counting skills.',
      icon: <CalculateIcon sx={{ fontSize: 32 }} />,
      route: '/flashcard/worksheets/counting',
      color: '#0288d1',
      backgroundGradient: `linear-gradient(135deg, #0288d115, #03a9f425)`
    },
    {
      id: 'sequence',
      title: 'Sequence & Ordering',
      description: 'Design story sequencing, size ordering, or process step activities to develop logical thinking and sequencing skills.',
      icon: <SortIcon sx={{ fontSize: 32 }} />,
      route: '/flashcard/worksheets/sequence',
      color: '#388e3c',
      backgroundGradient: `linear-gradient(135deg, #388e3c15, #66bb6a25)`
    },
  ];

  const steps = [
    { number: '1', text: 'Choose worksheet type' },
    { number: '2', text: 'Add your content' },
    { number: '3', text: 'Download PDF' }
  ];

  const handleCardClick = (worksheetType) => {
    if (!worksheetType.disabled) {
      navigate(worksheetType.route);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: colors.background,
      p: { xs: 2, sm: 3 },
      overflow: 'auto'
    }}>
      {/* Decorative background elements */}
      <Box
        sx={{
          position: 'fixed',
          top: -150,
          left: -150,
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: `linear-gradient(45deg, ${colors.primary} 30%, ${colors.primaryLight} 90%)`,
          opacity: 0.03,
          zIndex: 0,
        }}
      />

      {/* Main content */}
      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 1400, mx: 'auto' }}>

        {/* Compact Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            sx={{
              color: colors.primaryDark,
              fontWeight: 700,
              mb: 1,
              fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
            }}
          >
            Worksheet Generator
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: colors.primary,
              fontWeight: 400,
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
          >
            Create engaging educational worksheets with our interactive tools
          </Typography>
        </Box>

        {/* Worksheet Cards - Compact Grid */}
        <Grid container spacing={{ xs: 2, sm: 2, md: 3 }} sx={{ mb: 3 }}>
          {worksheetTypes.map((worksheetType) => (
            <Grid item xs={12} sm={6} md={4} lg={2.4} key={worksheetType.id}>
              <Card
                elevation={2}
                sx={{
                  height: '100%',
                  minHeight: { xs: '140px', sm: '160px' },
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2,
                  border: `2px solid ${worksheetType.color}20`,
                  background: worksheetType.backgroundGradient,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 6px 20px ${worksheetType.color}30`,
                    borderColor: `${worksheetType.color}50`,
                  },
                }}
                onClick={() => handleCardClick(worksheetType)}
              >
                <CardContent sx={{
                  flexGrow: 1,
                  p: { xs: 1.5, sm: 2 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  '&:last-child': { pb: 1.5 }
                }}>
                  {/* Icon */}
                  <Box
                    sx={{
                      p: { xs: 1, sm: 1.5 },
                      borderRadius: '50%',
                      bgcolor: `${worksheetType.color}20`,
                      color: worksheetType.color,
                      mb: 1.5,
                    }}
                  >
                    {React.cloneElement(worksheetType.icon, {
                      sx: { fontSize: { xs: 24, sm: 28 } }
                    })}
                  </Box>

                  {/* Title */}
                  <Typography
                    variant="h6"
                    sx={{
                      color: colors.primaryDark,
                      fontWeight: 600,
                      mb: 0.5,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      lineHeight: 1.2,
                    }}
                  >
                    {worksheetType.title}
                  </Typography>

                  {/* Description - hidden on xs, shown on sm+ */}
                  <Typography
                    variant="body2"
                    sx={{
                      color: colors.primary,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      lineHeight: 1.3,
                      display: { xs: 'none', sm: 'block' },
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {worksheetType.description}
                  </Typography>
                </CardContent>

                <CardActions sx={{ p: { xs: 1, sm: 1.5 }, pt: 0, justifyContent: 'center' }}>
                  <Button
                    variant="contained"
                    size="small"
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                    sx={{
                      bgcolor: worksheetType.color,
                      '&:hover': {
                        bgcolor: worksheetType.color,
                        filter: 'brightness(0.85)',
                      },
                      borderRadius: 1.5,
                      py: 0.5,
                      px: 2,
                      fontWeight: 600,
                      textTransform: 'none',
                      fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                    }}
                  >
                    Start
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* How It Works Section - Below cards */}
        <Box
          sx={{
            mt: 4,
            bgcolor: `${colors.lightBg}50`,
            borderRadius: 2,
            p: { xs: 2, sm: 3 },
            border: `1px solid ${colors.lightBg}`,
            background: `linear-gradient(135deg, ${colors.lightBg}80, ${colors.background})`
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: colors.primaryDark,
              fontWeight: 600,
              mb: 3,
              textAlign: 'center',
              fontSize: { xs: '1rem', sm: '1.25rem' }
            }}
          >
            How It Works
          </Typography>

          <Grid container spacing={2} justifyContent="center">
            {steps.map((step) => (
              <Grid item xs={12} sm={4} key={step.number}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    justifyContent: { xs: 'flex-start', sm: 'center' }
                  }}
                >
                  <Chip
                    label={step.number}
                    size="small"
                    sx={{
                      bgcolor: colors.primary,
                      color: 'white',
                      fontWeight: 700,
                      minWidth: '32px',
                      height: '32px',
                      fontSize: '1rem'
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      color: colors.primaryDark,
                      fontWeight: 500,
                      fontSize: { xs: '0.875rem', sm: '0.9375rem' }
                    }}
                  >
                    {step.text}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography
              variant="caption"
              sx={{
                color: colors.primary,
                fontStyle: 'italic',
                fontSize: { xs: '0.75rem', sm: '0.8125rem' }
              }}
            >
              Professional PDF worksheets ready for classroom use
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Worksheets;