import React, { useState } from 'react';
import {
  Container, Box, Typography, Button, Grid,
  Paper, Divider, Card, CardContent, CardMedia,
  CardActions, Tabs, Tab, Chip, Accordion,
  AccordionSummary, AccordionDetails, IconButton,
  List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EngineeringIcon from '@mui/icons-material/Engineering';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import HearingIcon from '@mui/icons-material/Hearing';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ConstructionIcon from '@mui/icons-material/Construction';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import HandymanIcon from '@mui/icons-material/Handyman';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import ScienceIcon from '@mui/icons-material/Science';
import ShareIcon from '@mui/icons-material/Share';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import StarsIcon from '@mui/icons-material/Stars';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import PeopleIcon from '@mui/icons-material/People';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import SolutionDetailsModal from './SolutionDetails';
// Using the same theme as the configurator for consistency
const theme = createTheme({
  palette: {
    primary: { main: '#3a86ff' },
    secondary: { main: '#ff006e' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: '#2b2d42', secondary: '#8d99ae' },
    jugaad: { main: '#6fca44', contrastText: '#fff' },
    budget: { main: '#ffc107', contrastText: '#000' },
    sophisticated: { main: '#8e44ad', contrastText: '#fff' },
    engineering: { main: '#e74c3c', contrastText: '#fff' }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  shape: {
    borderRadius: 8
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        }
      }
    }
  }
});

const solutionTypeChip = (type) => {
  switch (type) {
    case 'jugaad':
      return <Chip icon={<LightbulbIcon />} label="Jugaad Solution" size="small" color="jugaad" />;
    case 'budget':
      return <Chip icon={<AttachMoneyIcon />} label="Budget-Friendly" size="small" color="budget" />;
    case 'sophisticated':
      return <Chip icon={<StarsIcon />} label="Advanced Technology" size="small" color="sophisticated" />;
    case 'engineering':
      return <Chip icon={<EngineeringIcon />} label="Engineering Perspective" size="small" color="engineering" />;
    case 'quick':
      return <Chip icon={<SpeedIcon />} label="Quick Implementation" size="small" style={{ backgroundColor: '#f06292', color: '#fff' }} />;
    case 'community':
      return <Chip icon={<PeopleIcon />} label="Community-Tested" size="small" style={{ backgroundColor: '#66bb6a', color: '#fff' }} />;
    case 'professional':
      return <Chip icon={<BusinessCenterIcon />} label="Professional Collaboration" size="small" style={{ backgroundColor: '#5c6bc0', color: '#fff' }} />;
    default:
      return null;
  }
};

const AssistiveTechSolutionsPage = () => {
  const [categoryTab, setCategoryTab] = useState(0);
  const [solutionTypeTab, setSolutionTypeTab] = useState(0);
  const [selectedSolution, setSelectedSolution] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleCategoryChange = (event, newValue) => {
    setCategoryTab(newValue);
  };

  const handleSolutionTypeChange = (event, newValue) => {
    setSolutionTypeTab(newValue);
  };
  const handleOpenModal = (solution) => {
    setSelectedSolution(solution);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };
  const categories = [
    {
      name: 'Speech & Communication',
      icon: <RecordVoiceOverIcon />,
      description: 'Solutions to assist individuals with speech impairments or communication difficulties'
    },
    {
      name: 'Hearing Assistance',
      icon: <HearingIcon />,
      description: 'Technologies to support those with hearing loss or auditory processing challenges'
    },
    {
      name: 'Cerebral Palsy Support',
      icon: <AccessibilityNewIcon />,
      description: 'Tools designed specifically for individuals with cerebral palsy'
    },
    {
      name: 'Autism & Sensory',
      icon: <PsychologyIcon />,
      description: 'Resources for autism spectrum disorder and sensory processing needs'
    },
    {
      name: 'Developmental Delays',
      icon: <ChildCareIcon />,
      description: 'Solutions to support cognitive and developmental growth'
    },
    {
      name: 'Learning Support',
      icon: <BookmarkBorderIcon />,
      description: 'Tools and adaptations to support diverse learning needs and styles'
    },
    {
      name: 'Daily Life Support',
      icon: <VolunteerActivismIcon />,
      description: 'Practical solutions for independence in everyday activities and routines'
    }
  ];

  const solutionTypes = [
    { name: 'All Solutions', value: 'all' },
    { name: 'Jugaad Solutions', value: 'jugaad', description: 'Creative DIY adaptations using common household materials' },
    { name: 'Budget-Friendly', value: 'budget', description: 'Affordable commercial options and low-cost implementations' },
    { name: 'Advanced Technology', value: 'sophisticated', description: 'Cutting-edge technological solutions with advanced features' },
    { name: 'Engineering Perspective', value: 'engineering', description: 'Solutions designed using systematic engineering principles' },
    { name: 'Quick Implementations', value: 'quick', description: 'Solutions that can be implemented in under an hour' },
    { name: 'Community-Tested', value: 'community', description: 'Solutions shared and refined by the user community' },
    { name: 'Professional Collaboration', value: 'professional', description: 'Solutions that work best with professional guidance' }
  ];
  // Sample data structure for assistive tech solutions
  const allSolutions = [
    // SPEECH & COMMUNICATION SOLUTIONS
    {
      id: 'sc-1',
      title: 'DIY Communication Board',
      category: 'Speech & Communication',
      type: 'jugaad',
      image: 'https://www.communicationcommunity.com/content/images/2021/04/Screen-Shot-2021-04-09-at-10.54.24-AM.png',
      summary: 'Create customized visual communication boards using household materials',
      description: `A simple communication board made from cardboard, printed or drawn images, and clear contact paper for protection. This low-tech solution allows non-verbal individuals to express needs, wants, and ideas by pointing to relevant images.`,
      materials: [
        'Cardboard or thick paper',
        'Printed images or magazine cutouts',
        'Glue',
        'Clear contact paper or lamination',
        'Velcro strips (optional for interchangeable cards)'
      ],
      instructions: `
        1. Select a sturdy base material like cardboard or foam board
        2. Arrange and glue pictures representing common needs, activities, and expressions
        3. Add simple text labels beneath each image
        4. Cover with clear contact paper or laminate for durability
        5. For more advanced versions, use velcro to make images interchangeable
      `,
      benefits: [
        'Completely customizable to individual needs',
        'No technology required',
        'Easily replaceable and updatable',
        'Can be made in any language or with personal photographs'
      ]
    },

    {
      id: 'sc-2',
      title: 'Text-to-Speech Mobile App',
      category: 'Speech & Communication',
      type: 'budget',
      image: 'https://desk.zoho.com/support/ImageDisplay?downloadType=uploadedFile&fileName=1701262401571.png&blockId=edbsn222dfd3ed86a99f25e396364cb1ebd17f6b7196d712979999e0bf212bb0d9ab5&zgId=edbsn7709df772cce2825696f51e4f4f5fe02&mode=view',
      summary: 'Affordable text-to-speech applications for smartphones and tablets',
      description: `Using free or low-cost mobile applications that convert typed text into spoken words. These apps provide access to high-quality synthesized speech without specialized hardware, making communication more accessible for those with speech impairments.`,
      recommendations: [
        'Google Text-to-Speech (Android)',
        'Speech Assistant AAC (Android)',
        'Text to Speech (iOS)',
        'Voice Dream Reader (iOS)'
      ],
      features: [
        'Adjustable speaking rates and pitches',
        'Multiple voice options',
        'Save frequently used phrases',
        'Integration with other device functions'
      ],
      benefits: [
        'Leverages technology most people already own',
        'Minimal learning curve',
        'Regular updates and improvements',
        'Can be used in various environments'
      ]
    },
    {
      id: 'sc-3',
      title: 'Advanced Eye-Tracking Communication System',
      category: 'Speech & Communication',
      type: 'sophisticated',
      image: 'https://pub.mdpi-res.com/biosensors/biosensors-12-01039/article_deploy/html/images/biosensors-12-01039-ag.png?1669111715',
      summary: 'High-tech eye-tracking systems that enable communication through eye movement',
      description: `Cutting-edge technology that tracks eye movements to allow users to select letters, words, or icons on a screen, enabling communication for individuals with severe motor limitations. These systems can be calibrated to extremely precise levels, accommodating various user capabilities.`,
      features: [
        'Precise calibration for individual users',
        'Predictive text capabilities',
        'Integration with environmental controls',
        'Customizable interface layouts',
        'Voice output with natural-sounding speech synthesis'
      ],
      considerations: [
        'Requires professional setup and training',
        'Higher cost but may be covered by insurance or assistance programs',
        'Regular updates and technical support available',
        'Can be mounted on wheelchairs or beds for continuous access'
      ],
      impact: 'These systems have revolutionized communication for individuals with conditions like ALS, locked-in syndrome, and severe cerebral palsy, providing independence and significantly improving quality of life.'
    },
    {
      id: 'sc-4',
      title: 'Open-Source AAC Hardware Platform',
      category: 'Speech & Communication',
      type: 'engineering',
      image: 'https://www.opensourceforu.com/wp-content/uploads/2024/10/Special-Education-696x477.gif',
      summary: 'Engineering solution using open-source hardware to create accessible communication devices',
      description: `An engineering approach to creating low-cost, adaptable Augmentative and Alternative Communication (AAC) devices using single-board computers like Raspberry Pi or Arduino. This approach focuses on developing hardware that can be customized, repaired, and upgraded locally.`,
      technicalDetails: {
        hardwareNeeded: [
          'Raspberry Pi or similar single-board computer',
          'Touch screen display (7-10")',
          'Durable case with mounting options',
          'External speakers for clear audio output',
          'Extended battery solution',
          'Switch interface for alternative access methods'
        ],
        softwareSolutions: [
          'Open-source AAC software platforms',
          'Custom symbol libraries',
          'Voice banking integration',
          'Environmental control modules',
          'Remote management capabilities'
        ]
      },
      engineeringChallenges: [
        'Designing for durability in daily use',
        'Optimizing battery life for all-day operation',
        'Creating accessible physical interfaces',
        'Ensuring stable software performance',
        'Designing for easy maintenance and updates'
      ],
      perspective: 'This engineering approach democratizes access to communication technology by creating solutions that can be locally manufactured, customized, and maintained, particularly valuable in regions with limited access to commercial assistive technology.'
    },

    // HEARING ASSISTANCE SOLUTIONS
    {
      id: 'ha-1',
      title: 'DIY Visual Doorbell Alert',
      category: 'Hearing Assistance',
      type: 'jugaad',
      image: 'https://community-assets.home-assistant.io/original/3X/a/3/a3041ed46e179fc64126c79613fa970de403ea3b.jpeg',
      summary: 'Simple light-based notification system for doorbells and other sounds',
      description: `A creative solution using existing lights to create visual cues for sounds. By connecting a smart light bulb to existing doorbell wiring or using plug-in alert systems, the lights flash when someone rings the doorbell, alerting individuals who are deaf or hard of hearing.`,
      materials: [
        'Smart light bulb or lamp',
        'Optional: simple wire connectors',
        'Optional: smart home hub or device',
        'Alternative: battery-operated flashing doorbell receiver'
      ],
      instructions: `
        1. For a low-tech solution, connect a lamp to doorbell circuitry
        2. For a higher-tech but still affordable option, use smart bulbs programmed to flash when doorbell devices are activated
        3. Place lights in commonly used rooms to ensure visibility
        4. Consider different flash patterns for different alerts (doorbell, phone, alarms)
      `,
      alternatives: 'For those comfortable with basic electronics, simple relay circuits can be built to connect existing doorbell systems to lamps for under $20.'
    },
    {
      id: 'ha-2',
      title: 'Smartphone Hearing Amplification',
      category: 'Hearing Assistance',
      type: 'budget',
      image: 'https://www.sereneinnovations.com/cdn/shop/files/J822-SA-40PhoneAmplifier-02.jpg?v=1682621804&width=1946',
      summary: 'Using smartphones and earbuds as basic hearing amplification devices',
      description: `Leveraging built-in smartphone capabilities and apps to create personal sound amplification systems. These solutions use the phone's microphone to capture sound, process it, and deliver enhanced audio through standard earbuds or hearing aid compatible earphones.`,
      recommendations: [
        'Sound Amplifier (Android)',
        'Hearing Aid App (iOS)',
        'Petralex Hearing Aid (Cross-platform)',
        'Ear Trumpet (iOS)'
      ],
      setup: [
        'Download a hearing assistance app',
        'Use with wired earbuds for minimal delay',
        'Adjust frequency settings to match hearing needs',
        'Position phone microphone toward sound sources',
        'Consider clip-on external microphones for improved pickup'
      ],
      limitations: [
        'Not as powerful as medical hearing aids',
        'More suitable for mild to moderate hearing loss',
        'May have slight audio delay',
        'Battery consumption is higher than dedicated devices'
      ],
      benefits: [
        'Fraction of the cost of hearing aids',
        'No prescription required',
        'Customizable to individual hearing profiles',
        'Can be used in specific challenging environments'
      ]
    },
    {
      id: 'ha-3',
      title: 'Advanced Cochlear Implant Technology',
      category: 'Hearing Assistance',
      type: 'sophisticated',
      image: 'https://i.ytimg.com/vi/zeg4qTnYOpw/maxresdefault.jpg',
      summary: 'Surgically implanted devices that directly stimulate the auditory nerve',
      description: `Cochlear implants represent cutting-edge technology that bypasses damaged portions of the ear to directly stimulate the auditory nerve. Unlike hearing aids that amplify sound, these devices convert sound into electrical signals that are sent to the brain, providing a sense of sound to those who are profoundly deaf or severely hard of hearing.`,
      components: [
        'External microphone and speech processor',
        'Transmitter',
        'Implanted receiver and electrode array'
      ],
      features: [
        'Bluetooth connectivity for streaming audio',
        'Smartphone app control for personalized settings',
        'Directional microphones for noise filtering',
        'Water-resistant options for active lifestyles',
        'MRI-compatible designs'
      ],
      candidacy: 'Most appropriate for individuals with severe to profound sensorineural hearing loss who receive limited benefit from hearing aids. The technology continues to advance, with newer models offering improved speech recognition and music appreciation.'
    },
    {
      id: 'ha-4',
      title: 'Multi-Sensory Notification Engineering Framework',
      category: 'Hearing Assistance',
      type: 'engineering',
      image: 'https://metropolismag.com/wp-content/uploads/2021/07/DSC1487-diothomeno-hero.jpg',
      summary: 'Comprehensive engineering approach to creating integrated alert systems',
      description: `An engineered system that translates auditory information into multiple sensory outputs (visual, tactile, and simplified auditory) through an interconnected network of sensors and output devices. This framework approaches hearing assistance from a systems engineering perspective, creating redundant notification pathways.`,
      systemArchitecture: {
        inputLayer: [
          'Distributed microphone array for spatial sound detection',
          'Sound classification algorithms for identifying different audio events',
          'Integration with existing home systems (doorbells, alarms, phones)',
          'Machine learning for continuous improvement of sound recognition'
        ],
        processingLayer: [
          'Central hub with real-time processing capabilities',
          'Priority-based alert routing system',
          'Customizable response profiles for different users',
          'Power management system for reliable operation'
        ],
        outputLayer: [
          'Synchronized light systems throughout living spaces',
          'Wearable haptic feedback devices (vibration wristbands)',
          'Visual display units showing identified sounds',
          'Optional amplified and frequency-shifted audio output'
        ]
      },
      engineeringConsiderations: [
        'Redundancy to ensure critical alerts are never missed',
        'Latency minimization for real-time notification',
        'User-centered design to reduce cognitive load',
        'Scalability to accommodate varying home sizes and layouts',
        'Fault tolerance and diagnostic capabilities'
      ],
      perspective: 'This solution treats hearing assistance as an integrated system problem rather than focusing on a single device, creating an environment that translates auditory information through multiple channels to ensure reliable communication regardless of hearing ability.'
    },

    // CEREBRAL PALSY SUPPORT SOLUTIONS
    {
      id: 'cp-1',
      title: 'DIY Adaptive Utensils',
      category: 'Cerebral Palsy Support',
      type: 'jugaad',
      image: 'https://amandac82.sg-host.com/wp-content/uploads/2024/07/many-silverware-mods.jpg',
      summary: 'Homemade modifications to everyday utensils for improved grip and control',
      description: `Simple adaptations to standard utensils using readily available materials to improve grip, stability, and usability for individuals with limited fine motor control. These modifications can be customized to the specific needs and abilities of each person.`,
      materials: [
        'Regular utensils (forks, spoons, etc.)',
        'Foam pipe insulation or pool noodles',
        'Sugru moldable glue',
        'Electrical or athletic grip tape',
        'Optional: polymer clay for custom grips'
      ],
      instructions: `
        1. For basic grip enhancement, cut foam pipe insulation to length and slide over utensil handles
        2. For custom grips, use Sugru or polymer clay to create personalized handle shapes
        3. Wrap handles with grip tape for improved traction
        4. For angled utensils, carefully bend metal utensils or use Sugru to create an angled adapter
        5. Test and adjust based on user feedback
      `,
      variations: [
        'Weighted adaptations using nuts and bolts inside handles',
        'Straps made from elastic bands to secure utensils to hands',
        'Built-up edges on plates using clay or silicone',
        'Non-slip mats made from rubber shelf liner or silicone baking mats'
      ]
    },
    {
      id: 'cp-2',
      title: 'Affordable Positioning Supports',
      category: 'Cerebral Palsy Support',
      type: 'budget',
      image: 'https://5.imimg.com/data5/SELLER/Default/2023/11/361241547/HH/YU/EY/98363064/laboratory-jack-500x500.jpg',
      summary: 'Low-cost positioning aids and supports for improved stability and comfort',
      description: `Cost-effective solutions for providing proper body positioning and support, crucial for individuals with cerebral palsy. These supports help maintain alignment, reduce discomfort, and facilitate participation in daily activities.`,
      solutions: [
        {
          name: 'DIY Seat Inserts',
          materials: 'High-density foam, waterproof covering, velcro straps',
          use: 'Creates customized seating supports for standard chairs',
          cost: '$15-30 depending on materials'
        },
        {
          name: 'Pool Noodle Positioning',
          materials: 'Pool noodles, duct tape, fabric covering',
          use: 'Creates flexible supports that can be arranged as needed',
          cost: '$5-10 for multiple supports'
        },
        {
          name: 'Bean Bag Chair Adaptation',
          materials: 'Bean bag chair, additional filling, straps',
          use: 'Creates moldable seating that conforms to body shape',
          cost: '$20-40 depending on chair'
        },
        {
          name: 'PVC Pipe Reach Bars',
          materials: 'PVC pipe, connectors, padding',
          use: 'Creates stable support bars for tables and beds',
          cost: '$10-15 per support'
        }
      ],
      benefits: [
        'Can be easily adjusted as needs change',
        'Washable and replaceable',
        'No wait time for custom fabrication',
        'Can be transported between different environments'
      ]
    },
    {
      id: 'cp-3',
      title: 'Robotic Mobility Assistance',
      category: 'Cerebral Palsy Support',
      type: 'sophisticated',
      image: 'https://www.dlr.de/en/images/2022/02/automatica-smile2gether/@@images/image-1920-b1270b420b0c95c89cd91d143750d4c4.jpeg',
      summary: 'Advanced robotic systems to assist with movement and mobility',
      description: `Cutting-edge robotic technologies designed to augment mobility, provide support during physical therapy, and assist with daily movements. These devices range from partial exoskeletons to fully motorized mobility support systems.`,
      technologies: [
        {
          name: 'Therapeutic Exoskeletons',
          purpose: 'Provides guided movement assistance during therapy',
          features: 'Adjustable support levels, biofeedback sensors, gradual assistance reduction'
        },
        {
          name: 'Smart Mobility Aids',
          purpose: 'Advanced walking supports with fall prevention technology',
          features: 'Obstacle detection, automatic braking, adjustable height and support'
        },
        {
          name: 'Robotic Motor Learning Systems',
          purpose: 'Devices that facilitate neuroplasticity through repetitive guided movements',
          features: 'Precision movement guidance, progress tracking, adaptive challenge levels'
        }
      ],
      research: 'Current research shows promising results in using robotic assistance to improve gait patterns, increase independent mobility, and potentially enhance neuromotor learning through consistent, precise movement facilitation.',
      access: 'These technologies are becoming more widely available through rehabilitation centers, and some insurance plans now cover certain devices when prescribed as part of a comprehensive treatment plan.'
    },
    {
      id: 'cp-4',
      title: 'Biomechanical Analysis & Custom Support Design',
      category: 'Cerebral Palsy Support',
      type: 'engineering',
      image: 'https://pub.mdpi-res.com/polymers/polymers-16-01303/article_deploy/html/images/polymers-16-01303-ag.png?1715157783',
      summary: 'Engineering approach using motion analysis to create optimized support systems',
      description: `A comprehensive engineering methodology that combines motion capture technology, biomechanical analysis, and parametric design to create precisely calibrated support solutions for individuals with cerebral palsy. This approach treats the human body as a mechanical system requiring specific targeted interventions.`,
      engineeringProcess: [
        {
          phase: 'Analysis',
          techniques: [
            'Motion capture using inertial sensors or camera systems',
            'Force platform measurements to analyze weight distribution',
            'Muscle activity monitoring through surface EMG',
            'Gait cycle and movement pattern quantification'
          ]
        },
        {
          phase: 'Modeling',
          techniques: [
            'Creation of digital biomechanical model of the individual',
            'Identification of movement constraints and challenges',
            'Simulation of different intervention strategies',
            'Prediction of optimal support configurations'
          ]
        },
        {
          phase: 'Design',
          techniques: [
            'Parametric CAD modeling based on biomechanical data',
            'Material selection based on mechanical requirements',
            'Stress analysis to ensure durability',
            'Optimization for weight reduction while maintaining support'
          ]
        },
        {
          phase: 'Fabrication',
          techniques: [
            '3D printing of custom components',
            'CNC machining for metal components',
            'Composite material layup for strength-to-weight optimization',
            'Assembly with adjustable components for future modifications'
          ]
        }
      ],
      engineeringPerspective: 'This approach applies precision engineering methodologies to human movement challenges, treating each case as a unique engineering problem requiring specific analysis and custom solutions rather than adapting existing products.'
    },

    // AUTISM & SENSORY SOLUTIONS
    {
      id: 'as-1',
      title: 'DIY Sensory Tools Kit',
      category: 'Autism & Sensory',
      type: 'jugaad',
      image: 'https://m.media-amazon.com/images/I/71rcE37Ag2L._AC_UF1000,1000_QL80_.jpg',
      summary: 'Collection of homemade sensory regulation tools created from household items',
      description: `A customized collection of sensory tools made from everyday materials to help with sensory regulation, concentration, and calming. These tools provide tactile, visual, and proprioceptive input that can help individuals with autism manage sensory challenges.`,
      kitContents: [
        {
          item: 'Weighted Lap Pad',
          materials: 'Fabric, rice or dried beans, sewing supplies',
          purpose: 'Provides calming pressure across lap'
        },
        {
          item: 'Sensory Bottles',
          materials: 'Clear plastic bottles, water, food coloring, glitter, oil',
          purpose: 'Visual stimulation and calming focus'
        },
        {
          item: 'Texture Board',
          materials: 'Cardboard, various textured materials (sandpaper, fabric, bubble wrap)',
          purpose: 'Tactile exploration and desensitization'
        },
        {
          item: 'Stress Balls',
          materials: 'Balloons, flour or cornstarch, funnels',
          purpose: 'Hand strengthening and fidgeting outlet'
        },
        {
          item: 'Sound Dampening Headphones',
          materials: 'Ear protection with added padding or noise-cancelling modifications',
          purpose: 'Reduces overwhelming auditory input'
        }
      ],
      customization: 'Each item can be customized based on individual sensory preferences and needs. Observe which sensory inputs are seeking or avoiding and adjust accordingly.',
      usage: 'Create a portable kit that can be easily transported between home, school, and other environments to ensure consistent sensory support.'
    },
    {
      id: 'as-2',
      title: 'Visual Schedule & Communication System',
      category: 'Autism & Sensory',
      type: 'budget',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJKDoeK_6KYDhAbRTRwB1UTFHWVsIC2R8aCg&s',
      summary: 'Affordable visual organizational tools to support routine and communication',
      description: `Low-cost visual supports that provide structure, predictability, and communication assistance. These systems use pictures, icons, and words to clarify expectations, transitions, and choices, reducing anxiety and supporting independence.`,
      components: [
        {
          name: 'Daily Visual Schedule',
          materials: 'Laminated cards with pictures/text, hook and loop fasteners, board',
          implementation: 'Create cards representing daily activities that can be arranged in sequence and checked off when completed',
          cost: '$10-20 for a complete system'
        },
        {
          name: 'First-Then Board',
          materials: 'Laminated board divided into two sections, activity cards',
          implementation: 'Shows what must be done first, followed by preferred activity or next step',
          cost: '$5-10 to create'
        },
        {
          name: 'Choice Board',
          materials: 'Laminated cards with available options, display board',
          implementation: 'Presents available choices visually to support decision-making',
          cost: '$5-15 depending on complexity'
        },
        {
          name: 'Timer Visual',
          materials: 'Kitchen timer, visual countdown system or modified clock face',
          implementation: 'Provides visual representation of time remaining for activities',
          cost: '$5-12 for basic systems'
        }
      ],
      digitalAlternatives: 'Several free or low-cost apps provide similar functionality, including visual timers, schedules, and choice boards that can be used on smartphones or tablets.',
      benefits: [
        'Reduces anxiety about the unknown',
        'Supports transitions between activities',
        'Builds independence in daily routines',
        'Provides communication options for non-verbal individuals'
      ]
    },
    {
      id: 'as-3',
      title: 'Advanced Biofeedback Sensory Regulation System',
      category: 'Autism & Sensory',
      type: 'sophisticated',
      image: 'https://biofeedback-neurofeedback-therapy.com/wp-content/uploads/EMG-Biofeedback-device-work-explained.jpg',
      summary: 'Technology that monitors physiological indicators of stress and provides adaptive responses',
      description: `Cutting-edge wearable technology that monitors physiological markers of stress or sensory overload (heart rate variability, skin conductance, temperature) and provides automated or guided interventions to support regulation before meltdowns occur.`,
      features: [
        'Continuous biometric monitoring through discreet wearable sensors',
        'Machine learning algorithms that identify individual patterns preceding dysregulation',
        'Graduated alert system with increasing levels of intervention',
        'Customizable sensory interventions (vibration patterns, gentle pressure, audio cues)',
        'Companion app for caregivers showing real-time status and trends'
      ],
      intervention: 'When early signs of distress are detected, the system can trigger gentle vibration patterns, initiate calming audio, or alert caregivers through the companion app. Over time, the system teaches self-regulation by helping users recognize their own escalation patterns.',
      research: 'Preliminary studies show promising results for reducing the frequency and intensity of sensory overload incidents and building self-regulation skills through consistent biofeedback.'
    },
    {
      id: 'as-4',
      title: 'Sensory Environment Engineering Framework',
      category: 'Autism & Sensory',
      type: 'engineering',
      image: 'https://winstedt.edu.sg/wp-content/uploads/2023/06/3-1-1024x1024.png',
      summary: 'Comprehensive approach to designing optimized sensory-responsive environments',
      description: `An engineering framework for creating adaptable physical environments that automatically respond to sensory needs. This approach treats the physical space as an interactive system that dynamically adjusts to provide optimal sensory input or reduction based on individual profiles and real-time needs.`,
      engineeringComponents: {
        environmentalControls: [
          'Programmable LED lighting systems with spectral tuning capabilities',
          'Multi-zone acoustic treatment with active noise cancellation',
          'Thermal comfort systems with individualized control zones',
          'Air quality management with fragrance neutralization or introduction',
          'Modular space division systems for rapid reconfiguration'
        ],
        sensingCapabilities: [
          'Distributed microphone arrays for sound mapping',
          'Light level and color temperature monitoring',
          'Passive occupant monitoring (movement patterns, location)',
          'Optional integration with wearable biometric sensors',
          'Machine vision for identifying stimming or distress behaviors'
        ],
        adaptiveResponses: [
          'Automated lighting adjustments (intensity, color temperature, pattern)',
          'Targeted sound masking or enhancement',
          'Deployment of privacy screens or space dividers',
          'Activation of calming sensory features (bubble walls, tactile stations)',
          'Guided sensory breaks through integrated signaling'
        ]
      },
      engineeringPrinciples: [
        'Multi-modal sensing to create comprehensive environmental awareness',
        'Feedback control loops for continuous environmental optimization',
        'Predictive modeling to anticipate sensory needs based on patterns',
        'Robustness through redundant systems and fallback modes',
        'User control and override capabilities to maintain autonomy'
      ],
      perspective: 'This engineering solution treats sensory challenges not as a problem with the individual, but as a mismatch between environmental inputs and processing needs that can be bridged through intelligent environmental design and control systems.'
    },

    // DEVELOPMENTAL DELAYS SOLUTIONS
    {
      id: 'dd-1',
      title: 'Household Development Activity Set',
      category: 'Developmental Delays',
      type: 'jugaad',
      image: 'https://firstchanceforchildren.org/wp-content/uploads/2020/06/child-painting-rainbow.png',
      summary: 'Repurposed household items that support developmental skill building',
      description: `A collection of developmental activities created from common household items that target fine motor, cognitive, speech, and gross motor skills. These creative solutions use materials most families already have to create engaging developmental supports.`,
      activities: [
        {
          skill: 'Fine Motor',
          activity: 'Clothespin Drop Game',
          materials: 'Plastic bottle, clothespins or large buttons',
          instructions: 'Cut a slot in the lid of a bottle and have child practice picking up and dropping items through the slot',
          benefit: 'Develops pincer grasp and hand-eye coordination'
        },
        {
          skill: 'Cognitive',
          activity: 'Sorting Containers',
          materials: 'Muffin tins or ice cube trays, small objects of different colors',
          instructions: 'Have the child sort objects by color, shape, or size into different compartments',
          benefit: 'Develops categorization skills and color recognition'
        },
        {
          skill: 'Speech & Language',
          activity: 'Picture Scavenger Hunt',
          materials: 'Magazine cutouts or drawn pictures of common items, paper bag',
          instructions: 'Place pictures in a bag and have child pull one out, name it, and find the real object in the house',
          benefit: 'Builds vocabulary and word-object association'
        },
        {
          skill: 'Gross Motor',
          activity: 'Indoor Obstacle Course',
          materials: 'Couch cushions, pillows, masking tape, empty boxes',
          instructions: 'Create a simple course requiring crawling under, stepping over, and moving around obstacles',
          benefit: 'Develops balance, coordination, and spatial awareness'
        },
        {
          skill: 'Sensory',
          activity: 'Texture Matching Bins',
          materials: 'Small containers, various textured materials (rice, beans, cotton balls)',
          instructions: 'Create duplicate bins with matching textures and have child match them with eyes closed',
          benefit: 'Develops tactile discrimination and sensory processing'
        }
      ],
      adaptations: 'Each activity can be simplified or made more complex based on the child\'s developmental level. The key is to make the activities engaging and game-like rather than presenting them as "therapy."',
      rotationSystem: 'Create a simple rotation system to keep activities fresh and engaging, introducing new materials to familiar activity formats.'
    },
    {
      id: 'dd-2',
      title: 'Multi-Developmental Play Station',
      category: 'Developmental Delays',
      type: 'budget',
      image: 'https://5.imimg.com/data5/QP/XN/PH/SELLER-14093034/three-deck-multiply-station-500x500.jpg',
      summary: 'Affordable play space designed to target multiple developmental domains',
      description: `A dedicated play area or portable kit that incorporates multiple activities targeting different developmental domains. This solution maximizes developmental support while remaining affordable and adaptable to changing needs.`,
      components: [
        {
          name: 'Vertical Play Board',
          materials: 'Pegboard or foam board, various attached manipulatives',
          target: 'Fine motor skills, visual tracking, cause and effect',
          cost: '$15-25 for complete board'
        },
        {
          name: 'Communication Flipbook',
          materials: 'Photo album or ring-bound cards with images and simple words',
          target: 'Expressive language, vocabulary development, choice-making',
          cost: '$5-10 to create'
        },
        {
          name: 'Balance Stepping Stones',
          materials: 'Non-slip floor decals or textured foam pads',
          target: 'Gross motor skills, balance, coordination',
          cost: '$10-15 for set'
        },
        {
          name: 'Shape and Size Matching Board',
          materials: 'Foam board, velcro, laminated shapes or container lids',
          target: 'Cognitive development, visual discrimination',
          cost: '$5-12 to create'
        }
      ],
      portableVersion: 'Create a travel-sized version in a divided storage container with selected activities from each developmental domain for therapy appointments or restaurant outings.',
      progressionIdeas: 'Include ways to increase difficulty as skills develop, such as smaller pieces, more complex patterns, or multi-step activities.',
      benefits: [
        'Targets multiple developmental areas simultaneously',
        'Easy to rotate activities to maintain interest',
        'Can be customized to specific developmental needs',
        'Facilitates parent-guided intervention between therapy sessions'
      ]
    },
    {
      id: 'dd-3',
      title: 'Integrated Smart Development Platform',
      category: 'Developmental Delays',
      type: 'sophisticated',
      image: 'https://maticz.com/assets/images/androidapp/android-app-development-company.webp',
      summary: 'Technology-enhanced interactive system for comprehensive developmental support',
      description: `An advanced digitally-enhanced platform that combines physical manipulatives with smart technology to create a responsive, adaptive developmental support system. The platform tracks progress, adjusts challenges appropriately, and provides data to caregivers and therapists.`,
      features: [
        'Interactive surface with position and pressure sensing capabilities',
        'Projection or display system for visual guidance and feedback',
        'Smart objects that are recognized when placed on the surface',
        'Comprehensive software with activities targeting all developmental domains',
        'Automatic difficulty adjustment based on success rates and progress',
        'Multi-user capabilities for therapist/parent-guided activities',
        'Data collection and visualization for tracking progress over time'
      ],
      activityExamples: [
        'Smart blocks that light up in patterns to be replicated (spatial reasoning)',
        'Word formation activities with letter recognition and pronunciation feedback',
        'Interactive storytelling with cause-and-effect exploration',
        'Motor planning games with deviceed targets and physical object placement',
        'Custom therapy protocols designed by the child\'s intervention team'
      ],
      developmentalInsights: 'The system provides detailed insights on progress across domains, identifying specific areas of strength and challenge to inform targeted intervention strategies.',
      accessibility: 'Includes multiple input methods (touch, physical objects, voice) to accommodate different abilities and preferences.'
    },
    {
      id: 'dd-4',
      title: 'Developmental Robotics Interface',
      category: 'Developmental Delays',
      type: 'engineering',
      image: 'https://news.brown.edu/sites/default/files/styles/horizontal/public/article_images/DrinkingMoment.jpg?itok=_NklSm6J',
      summary: 'Engineering approach using robotics to create adaptive developmental learning tools',
      description: `An engineering solution that utilizes principles from developmental robotics and artificial intelligence to create learning companions that model, scaffold, and reinforce developmental skills. This approach treats developmental learning as a complex adaptive system requiring personalized, evolving support.`,
      engineeringArchitecture: {
        physicalSystem: [
          'Programmable robotic companion with expressive capabilities',
          'Modular attachment system for different learning interfaces',
          'Sensor suite for monitoring interaction and environment',
          'Durable, childproof construction with no small parts',
          'Battery system optimized for all-day operation'
        ],
        cognitiveSystem: [
          'Developmental modeling algorithms that understand typical skill progression',
          'Machine learning systems that adapt to individual learning patterns',
          'Natural language processing for communication facilitation',
          'Computer vision for activity monitoring and guidance',
          'Multi-step task breakdown and scaffolding engines'
        ],
        interactionDesign: [
          'Progressive challenge presentation based on zone of proximal development',
          'Multi-modal prompting (visual, auditory, physical demonstration)',
          'Variable reinforcement schedules optimized for skill acquisition',
          'Emotional engagement through responsive social interaction',
          'Data-driven session planning and activity recommendation'
        ]
      },
      engineeringPrinciples: [
        'Redundant sensing and multiple feedback pathways',
        'Failsafe behaviors and continuous operational monitoring',
        'Open API for integration with therapeutic protocols',
        'Modular architecture for functionality expansion',
        'Privacy-preserving local processing of sensitive data'
      ],
      perspective: 'This engineering approach applies computational models of developmental learning to create systems that can methodically support skill acquisition through optimal challenge presentation, consistent reinforcement, and intelligent adaptation to individual learning patterns.'
    },
    // LEARNING SUPPORT SOLUTIONS
    {
      id: 'ls-1',
      title: 'DIY Multi-Sensory Alphabet Kit',
      category: 'Learning Support',
      type: 'jugaad',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRH4w991Wn9mMZR5Su5YjrMLZF50VGo8xA7Zw&s',
      summary: 'Handmade alphabet learning tools engaging multiple senses',
      description: `A collection of DIY alphabet learning materials that engage multiple senses to support learning for children with diverse learning needs. These materials help reinforce letter recognition, phonics, and early literacy skills through tactile, visual, and auditory engagement.`,
      materials: [
        'Cardboard or foam sheets',
        'Textured materials (sandpaper, felt, fabric scraps, buttons)',
        'Glue or hot glue gun',
        'Scissors',
        'Markers or paint',
        'Empty plastic bottles or containers',
        'Rice, beans, or small beads'
      ],
      components: [
        {
          name: 'Textured Letter Cards',
          instructions: 'Cut letters from sandpaper or textured fabric and glue onto cardboard cards. Children can trace the letters with their fingers while saying the letter sound.',
          benefit: 'Combines tactile input with visual learning'
        },
        {
          name: 'Letter Sound Shakers',
          instructions: 'Fill small containers with rice or beans, label each with a letter, and make the sound of that letter when shaken (e.g., "S" makes a swishing sound, "R" makes a rough sound).',
          benefit: 'Associates auditory cues with letter recognition'
        },
        {
          name: 'Alphabet Sensory Bag',
          instructions: 'Fill a ziplock bag with colored hair gel or clear glue, add small letter beads or write letters with permanent marker on the outside. Children can press and trace letters through the bag.',
          benefit: 'Provides resistance and sensory feedback during letter practice'
        }
      ],
      variations: 'Create themed sets for different interests (animal alphabets, food alphabets), or focus on problem letters for specific children.',
      usageTips: 'Use consistently during learning sessions, allowing children to choose which sensory tool they prefer. Combine with letter sounds and movements for multi-sensory learning.'
    },
    {
      id: 'ls-2',
      title: 'Recycled Math Manipulatives Kit',
      category: 'Learning Support',
      type: 'jugaad',
      image: 'https://m.media-amazon.com/images/I/81-6e1sRQ5L.jpg',
      summary: 'Math learning tools created from household recyclables',
      description: `A comprehensive set of math learning materials created entirely from household recyclables and common items. These hands-on manipulatives help make abstract math concepts concrete and accessible for learners with different needs and learning styles.`,
      materials: [
        'Bottle caps in various colors',
        'Cardboard from boxes or packaging',
        'Plastic containers with lids',
        'Empty egg cartons',
        'Popsicle sticks',
        'Clothespins',
        'Markers or paint'
      ],
      components: [
        {
          name: 'Bottle Cap Counters and Patterns',
          instructions: 'Collect bottle caps in different colors. Use as counters, pattern makers, or for sorting/classifying exercises. Create cards with patterns to be replicated with the caps.',
          benefit: 'Develops counting, one-to-one correspondence, and pattern recognition'
        },
        {
          name: 'Clothespin Number Line',
          instructions: 'Create a number line on cardboard or thick paper. Use clothespins marked with numbers or equations that must be clipped to the correct position on the line.',
          benefit: 'Builds number sequence understanding and develops fine motor skills simultaneously'
        },
        {
          name: 'Egg Carton Ten-Frame',
          instructions: 'Cut egg cartons to create ten-frames (2x5 sections). Use small objects as counters to place in each section, teaching place value and addition/subtraction concepts.',
          benefit: 'Provides visual structure for understanding numbers to 10'
        },
        {
          name: 'Fraction Strips from Cardboard',
          instructions: 'Cut equal-sized strips of cardboard, then create fraction pieces (halves, thirds, quarters, etc.) by cutting and coloring additional strips proportionally.',
          benefit: 'Creates concrete representation of abstract fraction concepts'
        }
      ],
      adaptations: 'For visually impaired learners, add texture to different number pieces. For motor challenges, size materials appropriately or add handles.',
      teachingTips: 'Always connect the concrete manipulatives with the abstract math concepts. Gradually transition from physical manipulation to pictorial representation and finally to abstract number work.'
    },

    // DAILY LIFE SUPPORT SOLUTIONS
    {
      id: 'dl-1',
      title: 'DIY Adaptive Clothing Modifications',
      category: 'Daily Life Support',
      type: 'jugaad',
      image: 'https://easewear.co.nz/cdn/shop/articles/DIY_adaptive_clothing_hacks_1.jpg?v=1707276718',
      summary: 'Simple modifications to make clothing more accessible',
      description: `Creative adaptations to regular clothing that make dressing and undressing easier for individuals with fine motor challenges, limited range of motion, or those learning independent dressing skills. These modifications can be applied to existing clothing without specialized equipment.`,
      modifications: [
        {
          name: 'Zipper Pull Extensions',
          materials: 'Key rings, fabric scraps, ribbon, or cord',
          instructions: 'Attach a large ring, fabric loop, or cord to zipper pulls to make them easier to grasp and manipulate.',
          benefit: 'Increases independence in managing zippers for those with fine motor or grip challenges'
        },
        {
          name: 'Button Conversion Kit',
          materials: 'Sew-on velcro strips, magnetic snaps, or elastic loops',
          instructions: 'Replace buttons with velcro or magnetic closures while keeping the buttons on the outside for appearance. Alternatively, create elastic loops that slip over buttons for easier fastening.',
          benefit: 'Makes button fastening possible for those who struggle with traditional buttons'
        },
        {
          name: 'Sock Donning Aid',
          materials: 'Plastic milk jug, scissors, sandpaper',
          instructions: 'Cut a milk jug to create a curved plastic guide that holds a sock open while pulling it onto the foot. Sand all edges until smooth.',
          benefit: 'Enables independent sock wearing for those with limited bending ability or coordination challenges'
        },
        {
          name: 'Pants Pulling Loops',
          materials: 'Sturdy ribbon or webbing, needle and thread',
          instructions: 'Sew loops of ribbon inside the waistband of pants at both sides, providing handles to grip when pulling pants up or down.',
          benefit: 'Provides leverage points for those with limited grip strength or range of motion'
        }
      ],
      considerations: 'Always test modifications for safety and durability. Consider the sensory preferences of the user when selecting materials.',
      costBenefit: 'These adaptations typically cost less than $5 per garment, compared to specialized adaptive clothing that can cost 3-5 times more than standard clothing.'
    },
    {
      id: 'dl-2',
      title: 'Kitchen Independence Tools',
      category: 'Daily Life Support',
      type: 'jugaad',
      image: 'https://i.ytimg.com/vi/snxEeyvQ70A/hqdefault.jpg',
      summary: 'DIY adaptations for independent kitchen use',
      description: `Homemade tools and adaptations that make kitchen tasks more accessible for individuals with motor, visual, cognitive, or coordination challenges. These solutions promote independence in meal preparation and food management using ordinary household items.`,
      solutions: [
        {
          name: 'Anti-Slip Cutting Board',
          materials: 'Regular cutting board, non-slip shelf liner or rubber bands',
          instructions: 'Line the bottom of a cutting board with non-slip shelf liner and secure with glue, or place rubber bands around the board edges to prevent movement during use.',
          benefit: 'Provides stability during food preparation for those with limited coordination or one-handed use'
        },
        {
          name: 'Adapted Measuring System',
          materials: 'Clear containers of various sizes, permanent marker, colored tape',
          instructions: 'Mark measuring cups and spoons with high-contrast colored tape at measurement levels. For liquid measures, create pre-marked containers for commonly used amounts.',
          benefit: 'Simplifies measuring for those with visual or cognitive challenges'
        },
        {
          name: 'Bottle and Jar Opener',
          materials: 'Rubber drawer liner or rubber bands, wooden block with screw',
          instructions: 'Wrap rubber material around lids for better grip, or create a mounted opener by attaching a screw partially into a wooden block at a downward angle, allowing jar lids to be caught and turned.',
          benefit: 'Provides leverage and improved grip for opening containers'
        },
        {
          name: 'One-Handed Sandwich Making Station',
          materials: 'Cutting board, small nails or screws, L-brackets',
          instructions: 'Create a corner barrier on a cutting board using L-brackets to hold bread in place while spreading. Add small raised nails or screws to spear and hold items like tomatoes while slicing.',
          benefit: 'Enables one-handed food preparation without items shifting'
        },
        {
          name: 'Color-Coded Kitchen Organization',
          materials: 'Colored tape, labels with pictures, clear containers',
          instructions: 'Create a color-coding system for the kitchen with picture labels for contents, color-coded measuring tools, and transparent containers for easy visual identification.',
          benefit: 'Supports executive function and independence for those with cognitive challenges'
        }
      ],
      safetyConsiderations: 'Always ensure modifications are sturdy and safe. For individuals with significant challenges, start with supervised use of adapted tools before moving to independent use.',
      implementationTip: 'Introduce one adaptation at a time, allowing for mastery before adding more complex tools or systems.'
    },
    {
      id: 'dl-3',
      title: 'DIY Time Management & Organization System',
      category: 'Daily Life Support',
      type: 'jugaad',
      image: 'https://www.greatschools.org/gk/wp-content/uploads/2012/06/Time-management-chart-back-to-school.jpg',
      summary: 'Customized visual systems for time management and organization',
      description: `A collection of homemade tools to support executive function, time management, and daily organization. These visual and tactile supports create structure and predictability for individuals with cognitive, attention, or memory challenges.`,
      components: [
        {
          name: 'Visual Timer Cards',
          materials: 'Cardstock, markers, old clock face or printed clock images',
          instructions: 'Create a set of cards showing clock faces with the start and end times colored in for common activities. For example, a shower card might show 7:00-7:15 with that section highlighted.',
          benefit: 'Provides concrete visual representation of time periods for activities'
        },
        {
          name: 'Task Breakdown Flipbook',
          materials: 'Index cards, binder rings, markers, optional photographs',
          instructions: 'Create step-by-step task cards for common routines (morning routine, homework process, etc.). Each card shows one step with a picture and simple text.',
          benefit: 'Breaks complex tasks into manageable steps and provides a way to track progress'
        },
        {
          name: 'DIY Medication/Supplement Organizer',
          materials: 'Ice cube tray or egg carton, labels, colored stickers',
          instructions: 'Convert ice cube trays or egg cartons into medication organizers by labeling with days and times. Use color coding for different times of day.',
          benefit: 'Creates an affordable alternative to pill organizers with customizable compartment sizes'
        },
        {
          name: 'Sensory Appointment Reminder Bands',
          materials: 'Different textured materials, elastic, velcro',
          instructions: 'Create wristbands with different textures or colors that correspond to different types of appointments or responsibilities. Wear the appropriate band as a physical reminder.',
          benefit: 'Provides tactile and visual reminders that are harder to ignore than written notes'
        },
        {
          name: 'Weekly Visual Calendar',
          materials: 'Poster board, clear plastic pockets or envelopes, index cards, photos',
          instructions: 'Create a weekly calendar with clear pockets for each day. Make activity cards with pictures that can be placed in the pockets to show the weeks schedule.',
          benefit: 'Offers predictability and preparation for upcoming events, with easy visual scanning'
        }
      ],
      customizationTips: 'These systems work best when highly personalized to individual needs and preferences. Use favorite colors, special interests, or personally meaningful images to increase engagement.',
      implementationAdvice: 'Start with the most essential tasks or challenging transitions, then expand the system as mastery develops. Consistency is key to effectiveness.'
    }
  ];

  // Filter solutions based on selected category and type
  const filteredSolutions = allSolutions.filter(solution => {
    // Filter by category
    const categoryMatch = categoryTab === 0 || solution.category === categories[categoryTab - 1].name;

    // Filter by solution type
    const typeMatch = solutionTypeTab === 0 || solution.type === solutionTypes[solutionTypeTab].value;

    return categoryMatch && typeMatch;
  });

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box >
          <Button
            startIcon={<ArrowBackIcon />}
            sx={{ mr: 2 }}
            href="/"
          >
            Back to Home
          </Button>
        </Box>

{/* Hero Section */}
{/* Hero Section */}
<Paper
  elevation={0}
  sx={{
    p: 4,
    mb: 5,
    border: '1px solid #eaeaea',
    borderRadius: 2,
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e0e6ed 100%)',
    position: 'relative',
    overflow: 'hidden'
  }}
>
  <Box sx={{ 
    display: 'flex', 
    flexDirection: { xs: 'column', sm: 'row' },
    alignItems: 'center'
  }}>
    <Box sx={{ 
      flex: '1 1 auto', 
      pr: { sm: 3 },
      width: { xs: '100%', sm: 'calc(100% - 200px)' }
    }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
        Accessible Solutions for Every Need
      </Typography>
      <Typography variant="body1" paragraph>
        Discover a range of assistive technology solutions from simple DIY approaches to advanced technological systems.
        Our resource collection includes options for various conditions, budgets, and technical abilities.
      </Typography>
      <Typography variant="body1">
        Whether you're looking for quick "jugaad" solutions using household items, affordable alternatives to expensive
        commercial products, or information on cutting-edge technologies, you'll find practical resources to support
        independence and development.
      </Typography>
    </Box>
    <Box sx={{ 
      width: { xs: '100%', sm: '200px' },
      flexShrink: 0,
      display: 'flex',
      justifyContent: 'center',
      mt: { xs: 3, sm: 0 }
    }}>
      <Box
        component="img"
        alt="Assistive Technology"
        src="https://analyticsindiamag.com/wp-content/uploads/2023/08/7-Transformative-Accessibility-Tech-Solutions-1536x864.jpg"
        sx={{
          width: '100%',
          maxWidth: '200px',
          height: 'auto',
          borderRadius: 2,
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}
      />
    </Box>
  </Box>
</Paper>

        {/* Filter Tabs */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Browse By Category
          </Typography>
          <Tabs
            value={categoryTab}
            onChange={handleCategoryChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              mb: 2,
              '.MuiTab-root': {
                minWidth: 120,
                px: 2,
                py: 1,
              },
            }}
          >
            <Tab label="All Categories" icon={<LocalHospitalIcon />} iconPosition="start" />
            {categories.map((category, index) => (
              <Tab
                key={index}
                label={category.name}
                icon={category.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>

          {categoryTab > 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {categories[categoryTab - 1].description}
            </Typography>
          )}

          <Divider sx={{ mb: 3 }} />

          <Typography variant="h6" gutterBottom>
            Solution Types
          </Typography>
          <Tabs
            value={solutionTypeTab}
            onChange={handleSolutionTypeChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{ mb: 4 }}
          >
            {solutionTypes.map((type, index) => (
              <Tab key={index} label={type.name} />
            ))}
          </Tabs>
        </Box>

        {/* Solutions Grid */}
{/* Solutions Grid */}
<Grid 
  container 
  spacing={3} 
  sx={{ 
    width: '100%', 
    margin: '0 auto'
  }}
>
  {filteredSolutions.map((solution) => (
    <Grid 
      item 
      xs={12} 
      sm={6} 
      key={solution.id} 
      sx={{ 
        width: '48%', 
        padding: 2 
      }}
    >
      <Card 
        sx={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          width: '100%'
        }}
      >
        <CardMedia
          component="img"
          height="200"
          image={solution.image}
          alt={solution.title}
          sx={{ 
            objectFit: 'cover',
            width: '100%'
          }}
        />
        <CardContent>
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 1,
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Typography
              variant="h6"
              component="h2"
              sx={{
                flexGrow: 1,
                minWidth: 0,
                mr: 1
              }}
            >
              {solution.title}
            </Typography>
            {solutionTypeChip(solution.type)}
          </Box>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {solution.summary}
          </Typography>
        </CardContent>
        <CardActions>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={() => handleOpenModal(solution)}
            sx={{ flexGrow: 1 }}
          >
            View Details
          </Button>
          <IconButton size="small" aria-label="share">
            <ShareIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" aria-label="save">
            <BookmarkBorderIcon fontSize="small" />
          </IconButton>
        </CardActions>
      </Card>
    </Grid>
  ))}
</Grid>

        {filteredSolutions.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" gutterBottom>
              No solutions found for the selected filters
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try selecting different categories or solution types
            </Typography>
          </Box>
        )}

        {/* Engineering Perspective Section */}
        <Paper elevation={0} sx={{ p: 4, my: 6, border: '1px solid #eaeaea', borderRadius: 2 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center' }}>
            <EngineeringIcon sx={{ mr: 1 }} /> Engineering Perspective on Assistive Technology
          </Typography>

          <Typography variant="body1" paragraph>
            Engineering approaches to assistive technology focus on systematic analysis of challenges and development
            of optimized solutions using principles from various engineering disciplines. Rather than adapting existing
            products, this perspective treats each challenge as a unique problem requiring specific analysis and custom solutions.
          </Typography>

          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 500 }}>
                    <ScienceIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    Data-Driven Design
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Using quantitative assessments and measurements to create precision-engineered solutions
                    tailored to specific functional parameters rather than general categories of disability.
                    This includes biomechanical analysis, sensor-based assessment, and iterative testing.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 500 }}>
                    <BuildCircleIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    Systems Approach
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Treating assistive technology challenges as integrated systems rather than isolated devices.
                    This perspective considers the entire ecosystem of the user, their environment, and support
                    networks to develop comprehensive, interconnected solutions.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 500 }}>
                    <HandymanIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                    Universal Design Principles
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Applying engineering methodology to create solutions that are inherently accessible
                    and adaptable to a wide range of users. This focuses on designing products, environments,
                    and systems to be usable by all people without the need for adaptation.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        {/* Community Contributions Section */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center' }}>
            <VolunteerActivismIcon sx={{ mr: 1 }} /> Community Solutions & Contributions
          </Typography>

          <Typography variant="body1" paragraph>
            Our community of parents, caregivers, therapists, engineers, and individuals with disabilities
            regularly shares new solutions and adaptations. Learn from others' experiences and contribute
            your own innovative solutions to help build our resource library.
          </Typography>

          <Button
            variant="contained"
            color="secondary"
            disableElevation
            sx={{ mb: 3 }}
          >
            Submit Your Solution
          </Button>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                Guidelines for Submitting Solutions
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Document clear steps and materials needed"
                    secondary="Include a detailed list of components and assembly instructions"
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Provide photos of the solution in use (when possible)"
                    secondary="Visual documentation helps others understand implementation"
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Note any safety considerations"
                    secondary="Identify potential hazards and mitigations"
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Share adaptations and variations"
                    secondary="Explain how the solution can be modified for different needs"
                  />
                </ListItem>
              </List>
            </AccordionDetails>
          </Accordion>
        </Box>

        {/* Call to Action */}
        <Box
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: 2,
            bgcolor: 'primary.main',
            color: 'white',
            mb: 4
          }}
        >
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Need Help Finding the Right Solution?
          </Typography>
          <Typography variant="body1" paragraph sx={{ maxWidth: 700, mx: 'auto', mb: 3 }}>
            Our team can provide personalized recommendations based on specific needs, available resources,
            and individual circumstances. Connect with our assistive technology specialists for guidance.
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)'
              },
              px: 4,
              py: 1.5
            }}
          >
            Request Personalized Assistance
          </Button>
        </Box>
        <SolutionDetailsModal
          open={modalOpen}
          handleClose={handleCloseModal}
          solution={selectedSolution}
          solutionTypeChip={solutionTypeChip}
        />
      </Container>
    </ThemeProvider>
  );
};

export default AssistiveTechSolutionsPage;