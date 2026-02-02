import React, { useState, useEffect } from 'react';
import {
  Container, Box, Typography, Grid, Card, CardContent,
  Button, Chip, IconButton, Fade, Grow, Paper, useTheme,
  List, ListItem, ListItemIcon, ListItemText, Avatar, 
  Rating, useMediaQuery, Breadcrumbs, Modal, Dialog, 
  DialogTitle, DialogContent, DialogActions, Tabs, Tab
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PsychologyIcon from '@mui/icons-material/Psychology';

import HeadphonesIcon from '@mui/icons-material/Headphones';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DownloadIcon from '@mui/icons-material/Download';
import GroupIcon from '@mui/icons-material/Group';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import BuildIcon from '@mui/icons-material/Build';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import InfoIcon from '@mui/icons-material/Info';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import SchoolIcon from '@mui/icons-material/School';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import AccessibilityIcon from '@mui/icons-material/Accessibility';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const TactileLearningKits = () => {
  const theme = useTheme();
  const [animateIn, setAnimateIn] = useState(false);
  const [openKitModal, setOpenKitModal] = useState(null);
  const [openProductModal, setOpenProductModal] = useState(null);
  const [modalTab, setModalTab] = useState(0);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Colors
  const primaryColor = '#3a86ff';
  const secondaryColor = '#ff006e';
  const productColor = '#ec4176';

  useEffect(() => {
    setAnimateIn(true);
    window.scrollTo(0, 0);
  }, []);

  const kitVariants = [
    {
      id: 1,
      title: "Geometry Essentials Kit",
      description: "Explore basic geometric shapes and spatial relationships through tactile models.",
      price: "$149.99",
      ageRange: "6-9 years",
      subjects: ["Math", "Geometry"],
      detailed: {
        overview: "A comprehensive introduction to geometric concepts through hands-on exploration. Students learn to identify shapes, understand spatial relationships, and develop mathematical reasoning skills through tactile manipulation.",
        contents: [
          "15 raised geometric shapes (circles, squares, triangles, etc.)",
          "3D models of common solids (cube, sphere, pyramid, cylinder)",
          "Tactile measurement tools and rulers",
          "Braille-labeled shape identification cards",
          "High-contrast geometric pattern boards",
          "Teacher's guide with 20+ lesson plans",
          "Audio instructions and shape descriptions",
          "Storage container with Braille labels"
        ],
        learningObjectives: [
          "Identify and classify 2D and 3D geometric shapes",
          "Understand concepts of perimeter, area, and volume",
          "Develop spatial reasoning and visualization skills",
          "Learn mathematical vocabulary through tactile exploration",
          "Practice measurement and comparison skills"
        ],
        specifications: {
          dimensions: "16\" x 12\" x 4\" storage case",
          materials: "Non-toxic ABS plastic, textured foam, metal rulers",
          weight: "3.2 lbs",
          durability: "Classroom-tested for 500+ hours of use"
        },
        curriculum: [
          "Common Core Mathematics Standards K-2",
          "NCTM Geometry Standards",
          "State mathematics frameworks",
          "IEP-compatible activities"
        ]
      }
    },
    {
      id: 2,
      title: "Science Discovery Kit",
      description: "Learn scientific concepts with tactile models of cells, atoms, and natural elements.",
      price: "$179.99",
      ageRange: "8-12 years",
      subjects: ["Science", "Biology", "Chemistry"],
      detailed: {
        overview: "Bring abstract scientific concepts to life through detailed tactile models and hands-on experiments. Perfect for introducing students to biology, chemistry, and earth science fundamentals.",
        contents: [
          "3D cell model with removable organelles",
          "Atomic structure models (10 elements)",
          "Rock and mineral samples with texture guides",
          "Weather instruments and measurement tools",
          "Ecosystem diorama with tactile elements",
          "Laboratory safety equipment (adapted)",
          "Braille periodic table excerpt",
          "Digital microscope with audio descriptions",
          "Experiment worksheets in multiple formats"
        ],
        learningObjectives: [
          "Understand cell structure and function",
          "Explore atomic theory and chemical bonds",
          "Identify rocks, minerals, and fossils",
          "Learn scientific method and observation skills",
          "Develop hypothesis formation abilities"
        ],
        specifications: {
          dimensions: "18\" x 14\" x 6\" modular case",
          materials: "Medical-grade plastics, real mineral samples",
          weight: "5.1 lbs",
          durability: "Lab-quality construction, spill-resistant"
        },
        curriculum: [
          "Next Generation Science Standards (NGSS)",
          "State science frameworks grades 3-6",
          "Hands-on inquiry-based learning",
          "STEM integration activities"
        ]
      }
    },
    {
      id: 3,
      title: "World Geography Kit",
      description: "Explore continents, countries, and geographical features through raised-texture maps.",
      price: "$199.99",
      ageRange: "9-14 years",
      subjects: ["Geography", "Social Studies"],
      detailed: {
        overview: "Journey around the world through detailed raised-relief maps and cultural artifacts. Students develop global awareness and understanding of physical and human geography.",
        contents: [
          "7 continent maps with raised topography",
          "World political map with country boundaries",
          "Climate zone overlays with texture patterns",
          "Cultural artifact replicas from each continent",
          "Population density maps with tactile indicators",
          "Time zone wheel with Braille markings",
          "Compass and navigation tools",
          "Audio country profiles and cultural information",
          "Multilingual place name pronunciation guide"
        ],
        learningObjectives: [
          "Identify continents, countries, and major cities",
          "Understand topographical features and climate",
          "Explore cultural diversity and human geography",
          "Develop map reading and navigation skills",
          "Learn about global interconnections"
        ],
        specifications: {
          dimensions: "20\" x 16\" x 3\" portfolio case",
          materials: "Thermoformed plastic maps, fabric textures",
          weight: "4.8 lbs",
          durability: "Weather-resistant, flexible construction"
        },
        curriculum: [
          "National Geography Standards",
          "Social Studies state frameworks",
          "UNESCO Global Citizenship Education",
          "Cross-cultural competency development"
        ]
      }
    },
    {
      id: 4,
      title: "Language Arts Kit",
      description: "Develop reading and writing skills with braille and tactile letter recognition tools.",
      price: "$129.99",
      ageRange: "5-8 years",
      subjects: ["Language Arts", "Reading"],
      detailed: {
        overview: "Build foundational literacy skills through multi-sensory approaches to reading and writing. Combines traditional and innovative methods for comprehensive language development.",
        contents: [
          "Braille alphabet learning board",
          "Raised letter tracing cards (uppercase/lowercase)",
          "Phonics sound buttons with audio feedback",
          "Tactile story books with textures",
          "Word building tiles and magnetic letters",
          "Writing practice slates and stylus",
          "High-contrast sight word cards",
          "Audio story collection with follow-along texts",
          "Progressive reading level assessments"
        ],
        learningObjectives: [
          "Master braille alphabet and contractions",
          "Develop phonemic awareness and decoding skills",
          "Build sight word vocabulary",
          "Practice writing and spelling techniques",
          "Enhance reading comprehension"
        ],
        specifications: {
          dimensions: "14\" x 10\" x 5\" organized case",
          materials: "Durable cardstock, magnetic backing, audio chips",
          weight: "2.9 lbs",
          durability: "Child-safe materials, reinforced construction"
        },
        curriculum: [
          "Common Core ELA Standards K-2",
          "Reading First initiative guidelines",
          "Orton-Gillingham methodology",
          "Balanced literacy approach"
        ]
      }
    }
  ];

  const relatedProducts = [
    {
      id: 1,
      title: "Visual Contrast Reader",
      description: "Digital reader with adjustable contrast, text size, and spacing for those with visual processing challenges.",
      icon: <VisibilityIcon />,
      color: '#186bcc',
      detailed: {
        overview: "Advanced digital reading platform designed specifically for users with visual processing difficulties, low vision, and reading challenges. Features cutting-edge accessibility technology.",
        features: [
          "Variable contrast adjustment (2:1 to 21:1 ratios)",
          "Font scaling from 12pt to 72pt",
          "Custom color filters and overlays",
          "Line spacing and character spacing controls",
          "Text-to-speech with natural voices",
          "Reading tracking and progress analytics",
          "Integration with popular e-book formats",
          "Cloud synchronization across devices"
        ],
        benefits: [
          "Reduces eye strain and fatigue",
          "Improves reading comprehension",
          "Customizable for individual needs",
          "Supports independent learning",
          "Compatible with screen readers"
        ],
        pricing: {
          individual: "$89.99/year",
          school: "$299.99/year (up to 50 users)",
          district: "Custom pricing available"
        },
        compatibility: [
          "Windows 10/11, macOS 10.15+",
          "iOS 14+, Android 9+",
          "Web browsers (Chrome, Firefox, Safari, Edge)",
          "Works with most assistive technologies"
        ]
      }
    },
    {
      id: 2,
      title: "Memory Skill Builder",
      description: "Adaptive games and exercises that build working memory and cognitive skills.",
      icon: <PsychologyIcon />,
      color: '#2d4a8a',
      detailed: {
        overview: "Evidence-based cognitive training platform that strengthens working memory, attention, and executive function skills through engaging, adaptive exercises.",
        features: [
          "15+ scientifically-designed games",
          "Adaptive difficulty adjustment",
          "Progress tracking and analytics",
          "Visual and auditory exercise modes",
          "Customizable training schedules",
          "Multi-user family/classroom accounts",
          "Achievement system and rewards",
          "Professional reporting tools"
        ],
        benefits: [
          "Improves working memory capacity",
          "Enhances attention and focus",
          "Builds executive function skills",
          "Supports academic performance",
          "Increases confidence and self-efficacy"
        ],
        pricing: {
          individual: "$12.99/month",
          family: "$19.99/month (up to 6 users)",
          school: "$4.99/user/month (minimum 20 users)"
        },
        ageGroups: [
          "Elementary (6-11 years): Foundational skills",
          "Middle School (12-14 years): Advanced training",
          "High School (15-18 years): Academic preparation",
          "Adult: Professional and personal development"
        ]
      }
    },
    {
      id: 3,
      title: "Audio Learning Station",
      description: "Audio-based learning platform with text-to-speech and variable speed playback.",
      icon: <HeadphonesIcon />,
      color: '#63a4ff',
      detailed: {
        overview: "Comprehensive audio learning environment that transforms text-based educational content into accessible, engaging audio experiences for all types of learners.",
        features: [
          "High-quality text-to-speech (20+ voices)",
          "Variable speed playback (0.5x to 3x)",
          "Smart pause and bookmark system",
          "Audio note-taking capabilities",
          "Content library with 10,000+ titles",
          "Offline download and syncing",
          "Multiple format support (PDF, EPUB, DOCX)",
          "Interactive quizzes and assessments"
        ],
        benefits: [
          "Improves listening comprehension",
          "Supports auditory learning preferences",
          "Enhances multitasking abilities",
          "Reduces reading fatigue",
          "Increases content accessibility"
        ],
        pricing: {
          basic: "$9.99/month",
          premium: "$19.99/month",
          education: "$6.99/user/month (minimum 10 users)",
          enterprise: "Custom pricing"
        },
        contentLibrary: [
          "K-12 textbooks and curricula",
          "Higher education materials",
          "Professional development content",
          "Literature and reference materials",
          "STEM resources and documentation"
        ]
      }
    }
  ];

  const keyFeatures = [
    {
      title: "Multi-Sensory Learning",
      description: "Combines tactile elements with audio descriptions and high-contrast visual cues",
      icon: <FingerprintIcon />
    },
    {
      title: "Universal Design",
      description: "Created with principles of accessibility for all learners regardless of ability",
      icon: <AccessibilityIcon />
    },
    {
      title: "Curriculum Aligned",
      description: "Maps to standard educational frameworks and learning objectives",
      icon: <SchoolIcon />
    },
    {
      title: "Durable Materials",
      description: "Constructed with high-quality, safe materials designed for frequent handling",
      icon: <CheckCircleOutlineIcon />
    }
  ];

  const testimonials = [
    {
      quote: "These kits have transformed how our students with visual impairments engage with science concepts. The tactile models make abstract ideas concrete and accessible.",
      author: "Maria J.",
      role: "Special Education Teacher",
      rating: 5
    },
    {
      quote: "As a parent of a child with low vision, I've seen a remarkable improvement in my daughter's understanding of math concepts since using these tactile learning materials.",
      author: "David T.",
      role: "Parent",
      rating: 5
    },
    {
      quote: "The quality and thoughtfulness of these materials is exceptional. They've become an essential resource in our inclusive classroom.",
      author: "Susan M.",
      role: "Elementary School Principal",
      rating: 4
    }
  ];

  const faqItems = [
    {
      question: "How are these kits different from regular learning materials?",
      answer: "Our Tactile Learning Kits are specifically designed with raised textures, Braille labels, and multi-sensory elements to make concepts accessible through touch. They feature high contrast colors, varied textures, and accompanying audio descriptions to support learners with visual impairments."
    },
    {
      question: "Are these kits only for students with visual impairments?",
      answer: "While designed with visual impairments in mind, our kits follow universal design principles and benefit all learners. They're particularly helpful for tactile learners, students with learning differences, and create opportunities for multi-sensory engagement in any classroom."
    },
    {
      question: "Do the kits align with educational standards?",
      answer: "Yes, all our Tactile Learning Kits are developed in consultation with educators and align with national curriculum standards. Each kit includes a guide showing how the materials support specific learning objectives and standards."
    },
    {
      question: "What age ranges are appropriate for these materials?",
      answer: "We offer kits for various age ranges from kindergarten through high school. Each kit is clearly labeled with the recommended age range and skill level. Custom kits can be created for specific educational needs."
    }
  ];

  const KitDetailModal = ({ kit, open, onClose, color }) => {
    if (!kit) return null;

    const tabNames = ['Overview', 'Contents', 'Curriculum', 'Specifications'];

    return (
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: alpha(color, 0.05),
            borderBottom: `3px solid ${color}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 2
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={600} sx={{ color: alpha(color, 0.9) }}>
              {kit.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {kit.price} • Ages {kit.ageRange}
            </Typography>
          </Box>
          <IconButton onClick={onClose} sx={{ color }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={modalTab} 
            onChange={(e, newValue) => setModalTab(newValue)}
            sx={{
              '& .MuiTab-root': { textTransform: 'none' },
              '& .Mui-selected': { color }
            }}
          >
            {tabNames.map((tab, index) => (
              <Tab key={index} label={tab} />
            ))}
          </Tabs>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {modalTab === 0 && (
            <Box>
              <Typography variant="body1" paragraph>
                {kit.detailed.overview}
              </Typography>
              <Typography variant="h6" gutterBottom sx={{ mt: 3, color: alpha(color, 0.9) }}>
                Learning Objectives
              </Typography>
              <List dense>
                {kit.detailed.learningObjectives.map((objective, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <StarIcon sx={{ fontSize: '1rem', color }} />
                    </ListItemIcon>
                    <ListItemText primary={objective} />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {modalTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(color, 0.9) }}>
                Kit Contents
              </Typography>
              <Grid container spacing={1}>
                {kit.detailed.contents.map((item, index) => (
                  <Grid item xs={12} sm={6} key={index}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        border: `1px solid ${alpha(color, 0.2)}`,
                        borderRadius: 1,
                        bgcolor: alpha(color, 0.03)
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                        <CheckCircleOutlineIcon 
                          sx={{ 
                            fontSize: '1rem', 
                            color, 
                            mt: 0.25, 
                            mr: 1,
                            flexShrink: 0
                          }} 
                        />
                        <Typography variant="body2">{item}</Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {modalTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(color, 0.9) }}>
                Curriculum Alignment
              </Typography>
              <List>
                {kit.detailed.curriculum.map((standard, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <MenuBookIcon sx={{ color }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={standard}
                      secondary="Fully aligned with lesson plans and assessments included"
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {modalTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(color, 0.9) }}>
                Product Specifications
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(kit.detailed.specifications).map(([key, value]) => (
                  <Grid item xs={12} sm={6} key={key}>
                    <Card elevation={0} sx={{ border: `1px solid ${alpha(color, 0.2)}` }}>
                      <CardContent sx={{ p: 2 }}>
                        <Typography variant="subtitle2" sx={{ color, textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {value}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{ 
              color, 
              borderColor: color,
              '&:hover': { borderColor: color, bgcolor: alpha(color, 0.05) }
            }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            sx={{
              bgcolor: color,
              '&:hover': { bgcolor: alpha(color, 0.8) }
            }}
          >
            Request Sample
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  // Modal component for related product details
  const ProductDetailModal = ({ product, open, onClose }) => {
    if (!product) return null;

    const tabNames = ['Overview', 'Features', 'Pricing', 'Details'];

    return (
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: alpha(product.color, 0.05),
            borderBottom: `3px solid ${product.color}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ bgcolor: alpha(product.color, 0.1), color: product.color, mr: 2 }}>
              {product.icon}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600} sx={{ color: alpha(product.color, 0.9) }}>
                {product.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Digital Learning Solution
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: product.color }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={modalTab} 
            onChange={(e, newValue) => setModalTab(newValue)}
            sx={{
              '& .MuiTab-root': { textTransform: 'none' },
              '& .Mui-selected': { color: product.color }
            }}
          >
            {tabNames.map((tab, index) => (
              <Tab key={index} label={tab} />
            ))}
          </Tabs>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {modalTab === 0 && (
            <Box>
              <Typography variant="body1" paragraph>
                {product.detailed.overview}
              </Typography>
              <Typography variant="h6" gutterBottom sx={{ mt: 3, color: alpha(product.color, 0.9) }}>
                Key Benefits
              </Typography>
              <List dense>
                {product.detailed.benefits.map((benefit, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <StarIcon sx={{ fontSize: '1rem', color: product.color }} />
                    </ListItemIcon>
                    <ListItemText primary={benefit} />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {modalTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(product.color, 0.9) }}>
                Product Features
              </Typography>
              <Grid container spacing={1}>
                {product.detailed.features.map((feature, index) => (
                  <Grid item xs={12} key={index}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        border: `1px solid ${alpha(product.color, 0.2)}`,
                        borderRadius: 1,
                        bgcolor: alpha(product.color, 0.03),
                        mb: 1
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                        <BuildIcon 
                          sx={{ 
                            fontSize: '1rem', 
                            color: product.color, 
                            mt: 0.25, 
                            mr: 1,
                            flexShrink: 0
                          }} 
                        />
                        <Typography variant="body2">{feature}</Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {modalTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(product.color, 0.9) }}>
                Pricing Plans
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(product.detailed.pricing).map(([plan, price]) => (
                  <Grid item xs={12} sm={6} key={plan}>
                    <Card 
                      elevation={0} 
                      sx={{ 
                        border: `2px solid ${alpha(product.color, 0.2)}`,
                        borderRadius: 2,
                        bgcolor: alpha(product.color, 0.02)
                      }}
                    >
                      <CardContent sx={{ p: 2, textAlign: 'center' }}>
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            color: product.color, 
                            textTransform: 'capitalize',
                            mb: 1
                          }}
                        >
                          {plan}
                        </Typography>
                        <Typography variant="h4" sx={{ color: alpha(product.color, 0.9), mb: 1 }}>
                          {price.split(' ')[0]}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {price.split(' ').slice(1).join(' ')}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {modalTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ color: alpha(product.color, 0.9) }}>
                Additional Information
              </Typography>
              {product.detailed.compatibility && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>System Compatibility</Typography>
                  <List dense>
                    {product.detailed.compatibility.map((item, index) => (
                      <ListItem key={index} sx={{ py: 0.25 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircleOutlineIcon sx={{ fontSize: '1rem', color: product.color }} />
                        </ListItemIcon>
                        <ListItemText primary={item} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
              {product.detailed.ageGroups && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>Age Group Recommendations</Typography>
                  <List dense>
                    {product.detailed.ageGroups.map((group, index) => (
                      <ListItem key={index} sx={{ py: 0.25 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <GroupIcon sx={{ fontSize: '1rem', color: product.color }} />
                        </ListItemIcon>
                        <ListItemText primary={group} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
              {product.detailed.contentLibrary && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>Content Library</Typography>
                  <List dense>
                    {product.detailed.contentLibrary.map((content, index) => (
                      <ListItem key={index} sx={{ py: 0.25 }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <MenuBookIcon sx={{ fontSize: '1rem', color: product.color }} />
                        </ListItemIcon>
                        <ListItemText primary={content} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{ 
              color: product.color, 
              borderColor: product.color,
              '&:hover': { borderColor: product.color, bgcolor: alpha(product.color, 0.05) }
            }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            sx={{
              bgcolor: product.color,
              '&:hover': { bgcolor: alpha(product.color, 0.8) }
            }}
          >
            Start Free Trial
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumb Navigation */}
      <Fade in={animateIn} timeout={600}>
        <Box sx={{ mb: 2 }}>
          <Breadcrumbs 
            separator={<NavigateNextIcon fontSize="small" />}
            aria-label="breadcrumb"
          >
            <Button
              size="small"
              startIcon={<ArrowBackIcon />}
              sx={{ textTransform: 'none' }}
            >
              Home
            </Button>
            <Button
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Explore Solutions
            </Button>
            <Typography color="text.primary">Tactile Learning Kits</Typography>
          </Breadcrumbs>
        </Box>
      </Fade>

      {/* Hero Section */}
      <Fade in={animateIn} timeout={800}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            mb: 4,
            borderRadius: 2,
            backgroundColor: alpha(productColor, 0.05),
            backgroundImage: 'url("/api/placeholder/800/400")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundBlendMode: 'soft-light',
            position: 'relative',
            overflow: 'hidden',
            border: `1px solid ${alpha(productColor, 0.2)}`
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography 
                    variant="overline" 
                    sx={{ 
                      color: productColor,
                      fontWeight: 600,
                      letterSpacing: 1,
                      fontSize: '0.7rem'
                    }}
                  >
                    Visual Impairment Solutions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {['Tactile', 'Educational', 'Sensory'].map((tag, idx) => (
                      <Chip
                        key={idx}
                        label={tag}
                        size="small"
                        sx={{
                          backgroundColor: alpha(productColor, 0.1),
                          color: productColor,
                          fontWeight: 500,
                          height: 20,
                          '& .MuiChip-label': { px: 1 }
                        }}
                      />
                    ))}
                  </Box>
                </Box>
                
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    lineHeight: 1.2
                  }}
                >
                  Tactile Learning Kits
                </Typography>
                
                <Typography variant="body1" color="text.secondary">
                  Hands-on learning materials designed for students with visual impairments to explore concepts through touch.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
                  <Button
                    variant="contained"
                    size="medium"
                    sx={{
                      bgcolor: productColor,
                      '&:hover': { bgcolor: alpha(productColor, 0.8) },
                      borderRadius: '20px',
                      px: 2
                    }}
                  >
                    Request Information
                  </Button>
                  <Button
                    variant="outlined"
                    size="medium"
                    sx={{
                      color: productColor,
                      borderColor: productColor,
                      '&:hover': {
                        borderColor: productColor,
                        backgroundColor: alpha(productColor, 0.05)
                      },
                      borderRadius: '20px',
                      px: 2
                    }}
                  >
                    View Demo
                  </Button>
                </Box>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Avatar
                sx={{
                  width: { xs: 120, md: 160 },
                  height: { xs: 120, md: 160 },
                  backgroundColor: alpha(productColor, 0.1),
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                  border: `3px solid ${alpha(productColor, 0.2)}`,
                  '& svg': {
                    fontSize: { xs: 60, md: 80 },
                    color: productColor
                  }
                }}
              >
                <TouchAppIcon />
              </Avatar>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Key Benefits */}
      <Grow in={animateIn} timeout={1000}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            Key Benefits
          </Typography>
          <Grid container spacing={2}>
            {keyFeatures.map((feature, index) => {
              const colors = [productColor, '#4a6fa1', '#67a3d9', '#9c5d8d'];
              const cardColor = colors[index % colors.length];
              
              return (
                <Grid item xs={12} sm={6} key={index}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      border: `1px solid ${alpha(cardColor, 0.3)}`,
                      borderLeft: `4px solid ${cardColor}`,
                      borderRadius: 2,
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      backgroundColor: alpha(cardColor, 0.03),
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 6px 16px ${alpha(cardColor, 0.2)}`
                      }
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Avatar
                          sx={{
                            bgcolor: alpha(cardColor, 0.15),
                            color: cardColor,
                            width: 36,
                            height: 36,
                            mr: 1.5,
                            '& .MuiSvgIcon-root': {
                              fontSize: '1.2rem'
                            }
                          }}
                        >
                          {feature.icon}
                        </Avatar>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ color: alpha(cardColor, 0.9) }}>
                          {feature.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Grow>

      {/* Available Kits Section */}
      <Fade in={animateIn} timeout={1200}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Available Kits
          </Typography>
          <Grid container spacing={2}>
            {kitVariants.map((kit, index) => {
              const kitColors = [productColor, '#3a86ff', '#4361ee', '#7209b7'];
              const kitColor = kitColors[index % kitColors.length];
              
              return (
                <Grid item xs={12} sm={6} key={kit.id}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: `1px solid ${alpha(kitColor, 0.2)}`,
                      borderLeft: `4px solid ${kitColor}`,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 6px 16px ${alpha(kitColor, 0.15)}`
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', p: 2, borderBottom: `1px solid ${alpha(kitColor, 0.1)}` }}>
                      <Avatar
                        sx={{
                          bgcolor: alpha(kitColor, 0.1),
                          color: kitColor,
                          mr: 2
                        }}
                      >
                        {index % 2 === 0 ? <TouchAppIcon /> : <SchoolIcon />}
                      </Avatar>
                      <Typography variant="h6" fontWeight={600} sx={{ color: alpha(kitColor, 0.9) }}>
                        {kit.title}
                      </Typography>
                    </Box>
                    
                    <CardContent sx={{ flexGrow: 1, p: 2, pt: 1.5, bgcolor: alpha(kitColor, 0.02) }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        {kit.description}
                      </Typography>
                      
                      <Grid container spacing={1} sx={{ mb: 1 }}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Age Range
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {kit.ageRange}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sx={{ textAlign: 'right' }}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            Price
                          </Typography>
                          <Typography variant="body2" fontWeight={600} sx={{ color: kitColor }}>
                            {kit.price}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {kit.subjects.map((subject, idx) => (
                          <Chip
                            key={idx}
                            label={subject}
                            size="small"
                            sx={{ 
                              height: 20,
                              '& .MuiChip-label': { px: 1, py: 0, fontSize: '0.7rem' },
                              borderRadius: '10px',
                              color: kitColor,
                              bgcolor: alpha(kitColor, 0.05)
                            }}
                          />
                        ))}
                      </Box>
                    </CardContent>
                    
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'flex-end', 
                      p: 1.5, 
                      pt: 1,
                      bgcolor: alpha(kitColor, 0.02),
                      borderTop: `1px solid ${alpha(kitColor, 0.1)}`
                    }}>
                      <Button
                        variant="text"
                        size="small"
                        endIcon={<NavigateNextIcon />}
                        onClick={() => {
                          setOpenKitModal(kit);
                          setModalTab(0);
                        }}
                        sx={{
                          color: kitColor,
                          '&:hover': { bgcolor: alpha(kitColor, 0.05) }
                        }}
                      >
                        View Details
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Fade>

      {/* Features Section */}
      <Grow in={animateIn} timeout={1400}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`,
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(to right, ${alpha(productColor, 0.03)} 0%, ${alpha('#f8f9fa', 0.8)} 100%)`
          }}
        >
          <Box 
            sx={{ 
              position: 'absolute', 
              left: 0,
              top: 0,
              bottom: 0,
              width: '4px', 
              background: `linear-gradient(to bottom, ${productColor} 0%, #4361ee 50%, #7209b7 100%)` 
            }} 
          />
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
            <VisibilityIcon sx={{ color: productColor, mr: 1.5, fontSize: '1.5rem' }} />
            <Typography variant="h6" fontWeight={600}>
              Designed for Inclusive Learning
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ mb: 2, ml: 0.5 }}>
            Our kits are created with input from specialists in visual impairment education, making abstract concepts tangible and accessible for all learners.
          </Typography>
          
          <Grid container spacing={1}>
            <Grid item xs={12} md={7}>
              <Grid container spacing={1}>
                {[
                  { text: "Raised-texture diagrams and 3D models", color: productColor },
                  { text: "Braille and large-print labels", color: '#4361ee' },
                  { text: "High-contrast color schemes for low vision", color: '#3a86ff' },
                  { text: "Audio-compatible reference guides", color: '#7209b7' },
                  { text: "Curriculum-aligned lesson plans", color: '#4a6fa1' },
                  { text: "Comprehensive teacher resources", color: '#67a3d9' }
                ].map((item, index) => (
                  <Grid item xs={12} sm={6} key={index}>
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'flex-start', 
                        p: 1,
                        borderRadius: 1,
                        bgcolor: alpha(item.color, 0.05),
                        '&:hover': { bgcolor: alpha(item.color, 0.08) }
                      }}
                    >
                      <CheckCircleOutlineIcon 
                        sx={{ 
                          color: item.color, 
                          fontSize: '1rem', 
                          mt: 0.25,
                          mr: 1 
                        }} 
                      />
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 500,
                          color: alpha(item.color, 0.9)
                        }}
                      >
                        {item.text}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>
            
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                sx={{
                  height: '100%',
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${alpha(productColor, 0.05)} 0%, ${alpha('#4361ee', 0.1)} 100%)`,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  border: `1px solid ${alpha(productColor, 0.1)}`
                }}
              >
                <VisibilityIcon sx={{ fontSize: 40, color: alpha(productColor, 0.4) }} />
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Grow>

      {/* Testimonials */}
      <Fade in={animateIn} timeout={1600}>
        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            What Educators Say
          </Typography>
          <Grid container spacing={2}>
            {testimonials.map((testimonial, index) => {
              const testimonialColors = [productColor, '#4361ee', '#3a86ff'];
              const testimonialColor = testimonialColors[index % testimonialColors.length];

              return (
                <Grid item xs={12} sm={4} key={index}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      position: 'relative',
                      borderRadius: 2,
                      border: `1px solid ${alpha(testimonialColor, 0.2)}`,
                      borderTop: `3px solid ${testimonialColor}`,
                      p: 3,
                      background: `linear-gradient(180deg, ${alpha(testimonialColor, 0.02)} 0%, ${alpha(testimonialColor, 0.05)} 100%)`,
                      transition: 'transform 0.2s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 24px ${alpha(testimonialColor, 0.15)}`
                      }
                    }}
                  >
                    <Box sx={{ position: 'absolute', top: 20, right: 20 }}>
                      <FormatQuoteIcon sx={{ fontSize: 40, color: alpha(testimonialColor, 0.2) }} />
                    </Box>
                    <Rating
                      value={testimonial.rating}
                      readOnly
                      size="small"
                      sx={{
                        mb: 2,
                        '& .MuiRating-iconFilled': { color: testimonialColor }
                      }}
                    />
                    <Typography variant="body1" paragraph sx={{ mb: 3, zIndex: 1, position: 'relative' }}>
                      "{testimonial.quote}"
                    </Typography>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600} sx={{ color: alpha(testimonialColor, 0.9) }}>
                        {testimonial.author}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Fade>

      {/* FAQ Section - Simplified */}
      <Grow in={animateIn} timeout={1800}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 6,
            borderRadius: 2,
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Frequently Asked Questions
          </Typography>
          {faqItems.map((item, index) => (
            <Box key={index} sx={{ mb: 3, pb: 2, borderBottom: index !== faqItems.length - 1 ? `1px solid ${theme.palette.divider}` : 'none' }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                {item.question}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.answer}
              </Typography>
            </Box>
          ))}
        </Paper>
      </Grow>

      {/* CTA Section */}
      <Fade in={animateIn} timeout={2000}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 3,
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(135deg, ${alpha(productColor, 0.07)} 0%, ${alpha('#4361ee', 0.05)} 100%)`,
              zIndex: 0
            }}
          />
          <Box 
            sx={{ 
              position: 'absolute', 
              bottom: 0, 
              left: 0, 
              right: 0, 
              height: '4px', 
              background: `linear-gradient(90deg, ${productColor} 0%, #4361ee 50%, #7209b7 100%)` 
            }}
          />
          <Grid container spacing={3} alignItems="center" justifyContent="space-between" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid item xs={12} md={7}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Ready to enhance accessible learning?
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Request a sample kit or consultation with our specialists to see how Tactile Learning Kits can benefit your students with visual impairments.
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  sx={{
                    background: `linear-gradient(45deg, ${productColor} 0%, ${alpha('#4361ee', 0.9)} 100%)`,
                    '&:hover': {
                      background: `linear-gradient(45deg, ${productColor} 20%, ${alpha('#4361ee', 0.9)} 100%)`
                    },
                    borderRadius: '28px',
                    px: 3,
                    py: 1
                  }}
                >
                  Request Sample Kit
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{
                    color: productColor,
                    borderColor: productColor,
                    '&:hover': {
                      borderColor: productColor,
                      backgroundColor: alpha(productColor, 0.05)
                    },
                    borderRadius: '28px',
                    px: 3,
                    py: 1
                  }}
                >
                  Schedule Consultation
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  {
                    icon: <LocalShippingIcon />,
                    title: "Free Shipping",
                    text: "On all orders over $500",
                    color: primaryColor
                  },
                  {
                    icon: <HelpOutlineIcon />,
                    title: "Expert Support",
                    text: "Implementation training included",
                    color: '#4361ee'
                  },
                  {
                    icon: <InfoIcon />,
                    title: "Bulk Discounts",
                    text: "Special pricing for schools",
                    color: '#3a86ff'
                  }
                ].map((feature, index) => (
                  <Paper
                    key={index}
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: alpha(feature.color, 0.05),
                      border: `1px solid ${alpha(feature.color, 0.1)}`,
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateX(5px)',
                        bgcolor: alpha(feature.color, 0.08)
                      }
                    }}
                  >
                    <Box sx={{ 
                      color: feature.color, 
                      mr: 2,
                      bgcolor: alpha(feature.color, 0.1),
                      p: 1,
                      borderRadius: '50%'
                    }}>
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600} sx={{ color: alpha(feature.color, 0.9) }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.text}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Related Products */}
      <Fade in={animateIn} timeout={2200}>
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Related Solutions
          </Typography>
          <Grid container spacing={2}>
            {relatedProducts.map((product, index) => (
              <Grid item xs={12} sm={4} key={index}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: `1px solid ${theme.palette.divider}`,
                    borderLeft: `6px solid ${product.color}`,
                    borderRadius: 2,
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)'
                    }
                  }}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: alpha(product.color, 0.1), color: product.color, mr: 2 }}>
                        {product.icon}
                      </Avatar>
                      <Typography variant="h6" fontWeight="bold">
                        {product.title}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      {product.description}
                    </Typography>
                  </CardContent>
                  <Box p={2} display="flex" justifyContent="flex-end">
                    <Button
                      size="small"
                      onClick={() => {
                        setOpenProductModal(product);
                        setModalTab(0);
                      }}
                      sx={{ color: product.color }}
                    >
                      Learn More
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Fade>

      {/* Support CTA */}
      <Fade in={animateIn} timeout={1500}>
        <Paper
          elevation={0}
          sx={{
            mt: 8,
            p: isMobile ? 3 : 4,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            border: `1px solid ${theme.palette.divider}`
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={2} sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  mx: 'auto',
                  bgcolor: primaryColor,
                  '& svg': {
                    fontSize: 32,
                    color: '#ffffff'
                  }
                }}
              >
                <SupportAgentIcon />
              </Avatar>
            </Grid>
            <Grid item xs={12} md={7} sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Need help finding the right solution?
              </Typography>
              <Typography color="text.secondary">
                Our team of specialists can provide personalized recommendations based on specific needs and requirements.
              </Typography>
            </Grid>
            <Grid item xs={12} md={3} sx={{ textAlign: { xs: 'center', md: 'right' } }}>
              <Button
                variant="contained"
                size="large"
                sx={{
                  borderRadius: '24px',
                  px: 3
                }}
              >
                Contact a Specialist
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Fade>

      {/* Kit Detail Modals */}
      {kitVariants.map((kit, index) => {
        const kitColors = [productColor, '#3a86ff', '#4361ee', '#7209b7'];
        const kitColor = kitColors[index % kitColors.length];
        
        return (
          <KitDetailModal
            key={kit.id}
            kit={openKitModal?.id === kit.id ? kit : null}
            open={openKitModal?.id === kit.id}
            onClose={() => setOpenKitModal(null)}
            color={kitColor}
          />
        );
      })}

      {/* Related Product Detail Modals */}
      {relatedProducts.map((product) => (
        <ProductDetailModal
          key={product.id}
          product={openProductModal?.id === product.id ? product : null}
          open={openProductModal?.id === product.id}
          onClose={() => setOpenProductModal(null)}
        />
      ))}
    </Container>
  );
};

export default TactileLearningKits;