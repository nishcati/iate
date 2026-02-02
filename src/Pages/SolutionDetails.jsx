import React from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  Typography,
  Button,
  IconButton,
  Box,
  Grid,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Tabs,
  Tab
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BuildIcon from '@mui/icons-material/Build';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import InfoIcon from '@mui/icons-material/Info';
import EngineeringIcon from '@mui/icons-material/Engineering';
import ConstructionIcon from '@mui/icons-material/Construction';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ArticleIcon from '@mui/icons-material/Article';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import WarningIcon from '@mui/icons-material/Warning';
import StarsIcon from '@mui/icons-material/Stars';
import ScienceIcon from '@mui/icons-material/Science';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';

const SolutionDetailsModal = ({ open, handleClose, solution, solutionTypeChip }) => {
  const [tabValue, setTabValue] = React.useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Helper function to render different types of content based on the solution structure
  const renderContentSection = (title, content, icon) => {
    if (!content) return null;
    
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', color: 'text.primary' }}>
          {icon}
          <span style={{ marginLeft: '8px' }}>{title}</span>
        </Typography>
        {typeof content === 'string' ? (
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
            {content}
          </Typography>
        ) : Array.isArray(content) ? (
          <List dense>
            {content.map((item, index) => (
              <ListItem key={index}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <CheckCircleIcon color="primary" fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {JSON.stringify(content)}
          </Typography>
        )}
      </Box>
    );
  };

  // Render nested content for more complex data structures
  const renderNestedContent = (data, level = 0) => {
    if (!data) return null;
    
    if (typeof data === 'string') {
      return <Typography variant="body2" color="text.secondary">{data}</Typography>;
    }
    
    if (Array.isArray(data)) {
      return (
        <List dense>
          {data.map((item, index) => (
            <ListItem key={index}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <CheckCircleIcon color="primary" fontSize="small" />
              </ListItemIcon>
              <ListItemText 
                primary={typeof item === 'string' ? item : null}
                secondary={typeof item !== 'string' ? renderNestedContent(item, level + 1) : null}
              />
            </ListItem>
          ))}
        </List>
      );
    }
    
    if (typeof data === 'object') {
      return (
        <Box sx={{ pl: level > 0 ? 2 : 0 }}>
          {Object.entries(data).map(([key, value], index) => (
            <Box key={index} sx={{ mb: 2 }}>
              {level === 0 && (
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                </Typography>
              )}
              {level > 0 && (
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}:
                </Typography>
              )}
              {renderNestedContent(value, level + 1)}
            </Box>
          ))}
        </Box>
      );
    }
    
    return null;
  };

  // Helper function to render components/materials/items sections that follow a specific pattern
  const renderComponentsList = (components, keyName = 'name') => {
    if (!components || !Array.isArray(components)) return null;
    
    return (
      <Grid container spacing={2}>
        {components.map((component, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
                  {component[keyName]}
                </Typography>
                
                {component.materials && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Materials:</strong> {component.materials}
                  </Typography>
                )}
                
                {component.instructions && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Instructions:</strong> {component.instructions}
                  </Typography>
                )}
                
                {component.benefit && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Benefit:</strong> {component.benefit}
                  </Typography>
                )}
                
                {component.purpose && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Purpose:</strong> {component.purpose}
                  </Typography>
                )}
                
                {component.implementation && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Implementation:</strong> {component.implementation}
                  </Typography>
                )}
                
                {component.cost && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Cost:</strong> {component.cost}
                  </Typography>
                )}
                
                {component.use && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Use:</strong> {component.use}
                  </Typography>
                )}
                
                {component.features && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Features:</strong> {component.features}
                  </Typography>
                )}
                
                {component.target && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    <strong>Target Skills:</strong> {component.target}
                  </Typography>
                )}
                
                {component.techniques && Array.isArray(component.techniques) && (
                  <>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      Techniques:
                    </Typography>
                    <List dense sx={{ pl: 1 }}>
                      {component.techniques.map((technique, idx) => (
                        <ListItem key={idx} sx={{ py: 0 }}>
                          <ListItemIcon sx={{ minWidth: 24 }}>
                            <CheckCircleIcon color="primary" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={<Typography variant="body2" color="text.secondary">{technique}</Typography>} 
                          />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  };

  if (!solution) return null;

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
      scroll="paper"
      aria-labelledby="solution-details-title"
    >
      <DialogTitle id="solution-details-title" sx={{ pr: 8, pb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
            {solution.title}
          </Typography>
          {solutionTypeChip(solution.type)}
        </Box>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <Divider />
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          <Tab label="Overview" icon={<InfoIcon />} iconPosition="start" />
          <Tab label="Details" icon={<ArticleIcon />} iconPosition="start" />
          <Tab label="Materials & Components" icon={<ConstructionIcon />} iconPosition="start" />
          <Tab label="Implementation" icon={<BuildIcon />} iconPosition="start" />
        </Tabs>
      </Box>
      
      <DialogContent dividers sx={{ px: 3, pt: 2 }}>
        {/* Overview Tab */}
        {tabValue === 0 && (
          <>
            <Grid container spacing={3}>
              <Grid item xs={12} md={5}>
                <Box
                  component="img"
                  src={solution.image}
                  alt={solution.title}
                  sx={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: 1,
                    mb: 2,
                    objectFit: 'cover',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                      <LocalOfferIcon fontSize="small" sx={{ mr: 1 }} />
                      Category
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {solution.category}
                    </Typography>
                    
                    <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                      <LightbulbIcon fontSize="small" sx={{ mr: 1 }} />
                      Solution Type
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {solution.type.charAt(0).toUpperCase() + solution.type.slice(1)}
                    </Typography>
                  </CardContent>
                </Card>
                
                {solution.costBenefit && (
                  <Box sx={{ mb: 2 }}>
                    <Card variant="outlined" sx={{ bgcolor: 'success.50' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                          <ThumbUpIcon fontSize="small" sx={{ mr: 1, color: 'success.main' }} />
                          Cost Benefit
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {solution.costBenefit}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box>
                )}
                
                {solution.considerations && (
                  <Box sx={{ mb: 2 }}>
                    <Card variant="outlined" sx={{ bgcolor: 'warning.50' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                          <WarningIcon fontSize="small" sx={{ mr: 1, color: 'warning.main' }} />
                          Important Considerations
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {solution.considerations}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box>
                )}
              </Grid>
              
              <Grid item xs={12} md={7}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {solution.summary}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 3 }}>
                  {solution.description}
                </Typography>
                
                {renderContentSection("Benefits", solution.benefits, <ThumbUpIcon fontSize="small" sx={{ color: 'success.main' }} />)}
                
                {solution.impact && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <FormatQuoteIcon sx={{ mr: 1, color: 'primary.main' }} />
                      Impact
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', pl: 2, borderLeft: '3px solid', borderColor: 'primary.main' }}>
                      {solution.impact}
                    </Typography>
                  </Box>
                )}
                
                {solution.perspective && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <EngineeringIcon sx={{ mr: 1, color: 'primary.main' }} />
                      Engineering Perspective
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', pl: 2, borderLeft: '3px solid', borderColor: 'primary.main' }}>
                      {solution.perspective}
                    </Typography>
                  </Box>
                )}
                
                {renderContentSection("Features", solution.features, <StarsIcon fontSize="small" sx={{ color: 'primary.main' }} />)}
                
                {renderContentSection("Research", solution.research, <ScienceIcon fontSize="small" sx={{ color: 'primary.main' }} />)}
                
                {solution.adaptations && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <BuildIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                      Adaptations
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {solution.adaptations}
                    </Typography>
                  </Box>
                )}
                
                {solution.customization && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <BuildIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                      Customization
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {solution.customization}
                    </Typography>
                  </Box>
                )}
                
                {solution.variations && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <BuildIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                      Variations
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {solution.variations}
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>
          </>
        )}
        
        {/* Details Tab */}
        {tabValue === 1 && (
          <Box>
            {solution.technicalDetails && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Technical Details
                </Typography>
                {renderNestedContent(solution.technicalDetails)}
              </Box>
            )}
            
            {solution.engineeringProcess && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Process
                </Typography>
                {renderNestedContent(solution.engineeringProcess)}
              </Box>
            )}
            
            {solution.engineeringComponents && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Components
                </Typography>
                {renderNestedContent(solution.engineeringComponents)}
              </Box>
            )}
            
            {solution.engineeringArchitecture && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Architecture
                </Typography>
                {renderNestedContent(solution.engineeringArchitecture)}
              </Box>
            )}
            
            {solution.systemArchitecture && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  System Architecture
                </Typography>
                {renderNestedContent(solution.systemArchitecture)}
              </Box>
            )}
            
            {solution.technologies && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Technologies
                </Typography>
                {renderNestedContent(solution.technologies)}
              </Box>
            )}
            
            {solution.engineeringChallenges && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Challenges
                </Typography>
                {renderNestedContent(solution.engineeringChallenges)}
              </Box>
            )}
            
            {solution.engineeringPrinciples && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Principles
                </Typography>
                {renderNestedContent(solution.engineeringPrinciples)}
              </Box>
            )}
            
            {solution.engineeringConsiderations && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Engineering Considerations
                </Typography>
                {renderNestedContent(solution.engineeringConsiderations)}
              </Box>
            )}
            
            {solution.recommendations && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Recommendations
                </Typography>
                {renderContentSection("", solution.recommendations)}
              </Box>
            )}
            
            {solution.components && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Components
                </Typography>
                {renderContentSection("", solution.components)}
              </Box>
            )}
            
            {solution.features && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Features
                </Typography>
                {renderContentSection("", solution.features)}
              </Box>
            )}
            
            {solution.activityExamples && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Activity Examples
                </Typography>
                {renderContentSection("", solution.activityExamples)}
              </Box>
            )}
          </Box>
        )}
        
        {/* Materials & Components Tab */}
        {tabValue === 2 && (
          <Box>
            {solution.materials && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <ShoppingCartIcon sx={{ mr: 1 }} />
                  Materials Needed
                </Typography>
                {renderContentSection("", solution.materials)}
              </Box>
            )}
            
            {solution.materialRequirements && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <ShoppingCartIcon sx={{ mr: 1 }} />
                  Material Requirements
                </Typography>
                {renderContentSection("", solution.materialRequirements)}
              </Box>
            )}
            
            {solution.kitContents && renderComponentsList(solution.kitContents, 'item')}
            
            {solution.components && renderComponentsList(solution.components)}
            
            {solution.solutions && renderComponentsList(solution.solutions)}
            
            {solution.modifications && renderComponentsList(solution.modifications)}
            
            {solution.activities && renderComponentsList(solution.activities)}
          </Box>
        )}
        
        {/* Implementation Tab */}
        {tabValue === 3 && (
          <Box>
            {solution.instructions && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <BuildIcon sx={{ mr: 1 }} />
                  Instructions
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                  {solution.instructions}
                </Typography>
              </Box>
            )}
            
            {solution.setup && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <BuildIcon sx={{ mr: 1 }} />
                  Setup
                </Typography>
                {renderContentSection("", solution.setup)}
              </Box>
            )}
            
            {solution.implementationTip && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Implementation Tips
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.implementationTip}
                </Typography>
              </Box>
            )}
            
            {solution.implementationAdvice && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Implementation Advice
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.implementationAdvice}
                </Typography>
              </Box>
            )}
            
            {solution.usageTips && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Usage Tips
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.usageTips}
                </Typography>
              </Box>
            )}
            
            {solution.usage && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Usage
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.usage}
                </Typography>
              </Box>
            )}
            
            {solution.teachingTips && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Teaching Tips
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.teachingTips}
                </Typography>
              </Box>
            )}
            
            {solution.progressionIdeas && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Progression Ideas
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.progressionIdeas}
                </Typography>
              </Box>
            )}
            
            {solution.portableVersion && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Portable Version
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.portableVersion}
                </Typography>
              </Box>
            )}
            
            {solution.safetyConsiderations && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <WarningIcon sx={{ mr: 1, color: 'warning.main' }} />
                  Safety Considerations
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.safetyConsiderations}
                </Typography>
              </Box>
            )}
            
            {solution.alternatives && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Alternatives
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.alternatives}
                </Typography>
              </Box>
            )}
            
            {solution.digitalAlternatives && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Digital Alternatives
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.digitalAlternatives}
                </Typography>
              </Box>
            )}
            
            {solution.rotationSystem && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                  <LightbulbIcon sx={{ mr: 1 }} />
                  Rotation System
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {solution.rotationSystem}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        {solution.category === 'Speech & Communication' && (
          <Button 
            startIcon={<RecordVoiceOverIcon />}
            onClick={handleClose}
            color="primary"
            variant="outlined"
            size="small"
          >
            Browse Similar Solutions
          </Button>
        )}
        <Button onClick={handleClose} color="primary" variant="contained" disableElevation>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SolutionDetailsModal;