// src/components/assessments/index.js

// Main form component
export { default as AssessmentForm } from './AssessmentForm';

// Section components
export { default as IdentifyingInformationSection } from './sections/IdentifyingInformationSection';
export { default as WheelchairUseSection } from './sections/WheelchairUseSection';
export { default as MusculoskeletalStatusSection } from './sections/MusculoskeletalStatusSection';
export { default as FunctionalSkillLevelSection } from './sections/FunctionalSkillLevelSection';
export { default as PoweredWheelchairSection } from './sections/PoweredWheelchairSection';
export { default as SeatingMeasurementsSection } from './sections/SeatingMeasurementsSection';
export { default as RecommendationsSection } from './sections/RecommendationsSection';

export {
  createEmptyAssessment,
  calculateSeatDimensions,
  calculateTotalCost,
  generatePoweredWheelchairRecommendation,
  validateAssessment
} from '../utils/assessmentUtils';