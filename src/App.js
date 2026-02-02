
// src/App.js
import React, { useEffect, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, ThemeProvider, Box, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';
import './App.css';

// Import i18n configuration
import './i18n';

// Import theme
import theme from './theme/theme.js';

// Import accessibility system
import { AccessibilityProvider } from './contexts/AccessibilityContext.jsx';
import { AccessibilityPanel } from './components/AccessibilityPanel';

// Import contexts
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { FlashcardAuthProvider, useFlashcardAuth } from './contexts/FlashcardAuthContext';
import { ThemeProvider as CustomThemeProvider } from './contexts/ThemeContext';

// Import layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import FlashcardLayout from './layouts/FlashcardLayout';
import FlashcardAuthLayout from './layouts/FlashcardAuthLayout';

// Import website pages
import Home from './Pages/Home.jsx';
import EasySolutions from './Pages/EasySolutions';
import ExploreSolutions from './Pages/ExploreSolutions';
import CommunityForum from './Pages/CommunityForum';
import DigitalResources from './Pages/DigitalResources';
import InnovationLab from './Pages/InnovationLab';
import ProductShowcase from './Pages/ProductShowcase';
import SolutionDetails from './Pages/SolutionDetails';
import TactileLearning from './Pages/TactileLearning';
import About from './Pages/About';

// Import CP auth pages
import Login from './Pages/auth/Login';
import Register from './Pages/auth/Register';
import ForgotPassword from './Pages/auth/ForgotPassword';
import ResetPassword from './Pages/auth/ResetPassword';

// Import Flashcard auth pages
import FlashcardLogin from './Pages/flashcard/auth/FlashcardLogin.jsx';
import TrackingPage from './Pages/public/TrackingPage';

// Import CP assistive device pages
import Dashboard from './Pages/assistive/Dashboard';
import InstitutionProfile from './Pages/assistive/Institution/InstitutionProfile';
import UsersList from './Pages/assistive/Users/UsersList';
import UserProfile from './Pages/assistive/Users/UserProfile';
import CompanyList from './Pages/assistive/Companies/CompanyList';
import DeviceList from './Pages/assistive/Devices/DeviceList.jsx';
import DeviceDetails from './Pages/assistive/Devices/DeviceDetails.jsx';
import PatientsList from './Pages/assistive/Patients/PatientsList';
import PatientDetails from './Pages/assistive/Patients/PatientDetails';
import Settings from './Pages/assistive/Settings';
import PlatformSettings from './Pages/assistive/Settings/PlatformSettings.jsx';
import AssessmentList from './components/assistive/AssessmentList.jsx';
import AssessmentDashboard from './components/forms/AssessmentDashbaord.jsx';
import AssessmentForm from './components/forms/AssessmentForm.jsx';

import AssessmentDetailView from './components/assistive/AssessmentDetailView.jsx';
import AssessmentDetail from './components/assistive/AssessmentDetail.jsx';
import DeviceMappingDashboard from './components/deviceMapping/DeviceMappingDashboard.jsx';
import DeviceMappingList from './components/deviceMapping/DeviceMappingList.jsx';
import DeviceMappingForm from './components/deviceMapping/DeviceMappingForm.jsx';
import DeviceMappingView from './components/deviceMapping/DeviceMappingView.jsx';
import DeviceMappingPage from './Pages/assistive/DeviceMapping/DeviceMappingPage.jsx';
import DeviceMappingPreview from './Pages/assistive/DeviceMapping/DeviceMappingPreview.jsx';
import DeviceMappingViewPage from './Pages/assistive/DeviceMapping/DeviceMappingViewPage.jsx';
import DeviceOrdersPage from './Pages/assistive/DeviceOrders/DeviceOrdersPage.jsx';
import CreateGeneralOrderPage from './Pages/assistive/DeviceOrders/CreateGeneralOrderPage.jsx';
//import RoleGuard from './components/RoleGuard.jsx';
// Import CP assistive device forms
import InitialAssessmentForm from './components/forms/InitialAssessmentForm.jsx';

// Import Flashcard application pages
import FlashcardDashboard from './Pages/flashcard/Dashboard';
import Collections from './Pages/flashcard/Collections/Collections';
import CollectionPhotos from './Pages/flashcard/Collections/CollectionPhotos';
import CreateCollection from './Pages/flashcard/Collections/CreateCollection';
import AddPhoto from './Pages/flashcard/Collections/AddPhoto';
import ActivityCards from './Pages/flashcard/activitycard/ActivityCards';
import Worksheets from './Pages/flashcard/worksheets/Worksheets.jsx';
import OddOneOut from './Pages/flashcard/worksheets/OddOneOut.jsx';
import MatchTheFollowing from './Pages/flashcard/worksheets/MatchTheFollowing.jsx';
import FindDifferences from './Pages/flashcard/worksheets/FindDifferences.jsx';
import Counting from './Pages/flashcard/worksheets/Counting.jsx';
import Sequence from './Pages/flashcard/worksheets/Sequence.jsx';
import CreateWorksheet from './Pages/flashcard/worksheets/CreateWorksheet.jsx';
import NotFound from './Pages/NotFound';
import UsersFC from './Pages/flashcard/users/UsersFC.jsx';

import StoryBooks from './Pages/flashcard/storybook/StoryBooks.jsx';
import CreateStoryBook from './Pages/flashcard/storybook/CreateStoryBook.jsx';
import EditStoryBook from './Pages/flashcard/storybook/EditStoryBook.jsx';
import ReadStoryBook from './Pages/flashcard/storybook/ReadStoryBook.jsx';

import TherapyList from './Pages/flashcard/therapy/TherapyList.jsx';
import CreateTherapy from './Pages/flashcard/therapy/CreateTherapy.jsx';
import TherapyDetail from './Pages/flashcard/therapy/TherapyDetail.jsx';

// Import CP Chair components
import Chair from './Pages/cpchair/Chair';
import CpchairConfig from './Pages/cpchair/CpchairConfig';
import LearnMore from './Pages/cpchair/LearnMore';

import NewPatient from './components/forms/PatientForm.jsx';
import AddInstitution from './Pages/assistive/Institution/AddInstitution.jsx';
import SingleInstitution from './Pages/assistive/Institution/SIngleInstitution.jsx';
import TactileLearningKits from './Pages/TactileLearningKits.jsx';
import VisualContrastReader from './Pages/VisualContrastReader.jsx';
import AudioLearningStation from './Pages/AudioLearningStation.jsx';
import MemorySkillBuilder from './Pages/MemorySkillBuilder.jsx';
import AboutUsPage from './Pages/AboutUsPage.jsx';
import { Contact, Power, Users } from 'lucide-react';
import ContactPage from './Pages/ContactPage.jsx';
import PrivacyPolicyPage from './Pages/PrivacyPolicyPage.jsx';
import AccessibilityStatementPage from './Pages/AccessibilityStatementPage.jsx';
import MusculoskeletalAssessmentForm from './components/forms/MusculoskeletalAssessmentForm.jsx';
import PowerMobilityAssessmentMain from './components/forms/PowerMobilityAssessmentMain.jsx';
import CurrentMobilitySection from './components/forms/power-mobility/CurrentMobilitySection.jsx';
import PhysicalAssessmentSection from './components/forms/power-mobility/PhysicalAssessmentSection.jsx';
import CognitiveAssessmentSection from './components/forms/power-mobility/CognitiveAssessmentSection.jsx';
import VisionAssessmentSection from './components/forms/power-mobility/VisionAssessmentSection.jsx';
import AccessMethodSection from './components/forms/power-mobility/AccessMethodSection.jsx';
import EnvironmentalAssessmentSection from './components/forms/power-mobility/EnvironmentalAssessmentSection.jsx';
import TrainingNeedsSection from './components/forms/power-mobility/TrainingNeedsSection.jsx';
import EquipmentRecommendationsSection from './components/forms/power-mobility/EquipmentRecommendationsSection.jsx';
import EquipmentRecommendationsMain from './components/forms/EquipmentRecommendationsMain.jsx';
import WheelchairUseSection from './components/forms/WheelchairUseSection.jsx';
import FunctionalSkillsSection from './components/forms/FunctionalSkillsSection.jsx';
import SeatingMeasurementsSection from './components/forms/SeatingMeasurementsSection.jsx';
import FlashcardSettings from './Pages/flashcard/users/FlashcardSettings.jsx';

// Define private route component for CP application
const CPPrivateRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useContext(AuthContext);

  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/cp/login" replace />;
};

// Define public route component for CP
const CPPublicRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useContext(AuthContext);

  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/cp/dashboard" replace />;
  }

  return children;
};

// Enhanced FlashcardPrivateRoute with better authentication checks
const FlashcardPrivateRoute = ({ children }) => {
  const {
    isAuthenticated,
    isInitialized,
    isLoading,
    isLoggingOut,
    token
  } = useFlashcardAuth();

  // Show loading while auth is being initialized
  if (!isInitialized || isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: '#f8f9fa',
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  // Show loading during logout process
  if (isLoggingOut) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: '#f8f9fa',
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  // Enhanced authentication check - verify both state and token presence
  const isActuallyAuthenticated = isAuthenticated && token &&
    token !== 'null' && token !== 'undefined' && token.trim() !== '';

  return isActuallyAuthenticated ? children : <Navigate to="/flashcard/login" replace />;
};

// Enhanced FlashcardPublicRoute with better authentication checks
const FlashcardPublicRoute = ({ children }) => {
  const { isAuthenticated, isInitialized, token } = useFlashcardAuth();

  if (!isInitialized) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: '#f8f9fa',
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  // Enhanced authentication check - verify both state and token presence
  const isActuallyAuthenticated = isAuthenticated && token &&
    token !== 'null' && token !== 'undefined' && token.trim() !== '';

  if (isActuallyAuthenticated) {
    return <Navigate to="/flashcard/dashboard" replace />;
  }

  return children;
};

// Root redirect component
const RootRedirect = () => {
  const cpToken = localStorage.getItem('auth_token');
  const flashcardToken = localStorage.getItem('flashcard_auth_token');

  if (cpToken) {
    return <Navigate to="/cp/dashboard" replace />;
  } else if (flashcardToken) {
    return <Navigate to="/flashcard/dashboard" replace />;
  } else {
    return <Navigate to="/home" replace />;
  }
};

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.dir = i18n.dir();
    document.documentElement.lang = i18n.language;
  }, [i18n, i18n.language]);

  useEffect(() => {
    let metaViewport = document.querySelector('meta[name="viewport"]');

    if (!metaViewport) {
      metaViewport = document.createElement('meta');
      metaViewport.name = 'viewport';
      document.head.appendChild(metaViewport);
    }

    metaViewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0';
  }, []);

  return (
    <AccessibilityProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <Routes>
            {/* Public Website Routes (No Auth Provider) */}
            <Route path="/home" element={<Home />} />
            <Route path="/track" element={<TrackingPage />} />
            <Route path="/jugaad-solutions" element={<EasySolutions />} />
            <Route path="/explore-solutions" element={<ExploreSolutions />} />
            <Route path="/community-forum" element={<CommunityForum />} />
            <Route path="/digital-resources" element={<DigitalResources />} />
            <Route path="/innovation-lab" element={<InnovationLab />} />
            <Route path="/product-showcase" element={<ProductShowcase />} />
            <Route path="/solution-details" element={<SolutionDetails />} />
            <Route path="/tactile-learning" element={<TactileLearning />} />
            <Route path="/tactile-learningkits" element={<TactileLearningKits />} />
            <Route path='/contrast-reader' element={<VisualContrastReader />} />
            <Route path='/audio-station' element={<AudioLearningStation />} />
            <Route path='/memory-builder' element={<MemorySkillBuilder />} />
            <Route path="/about" element={<About />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/contact-us" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/accessibility" element={<AccessibilityStatementPage />} />

            {/* CP Chair specific routes (No Auth Provider) */}
            <Route path="/cpchair" element={<Chair />} />
            <Route path="/cpchair/config" element={<CpchairConfig />} />
            <Route path="/cpchair/learnmore" element={<LearnMore />} />

            {/* CP Routes (Wrapped with AuthProvider and CustomThemeProvider) */}
            <Route path="/cp/*" element={
              <AuthProvider>
                <CustomThemeProvider>
                  <Routes>
                  {/* CP Auth Routes */}
                  <Route path="login" element={
                    <CPPublicRoute>
                      <AuthLayout>
                        <Login />
                      </AuthLayout>
                    </CPPublicRoute>
                  } />
                  <Route path="register" element={
                    <CPPublicRoute>
                      <AuthLayout>
                        <Register />
                      </AuthLayout>
                    </CPPublicRoute>
                  } />
                  <Route path="forgot-password" element={
                    <CPPublicRoute>
                      <AuthLayout>
                        <ForgotPassword />
                      </AuthLayout>
                    </CPPublicRoute>
                  } />
                  <Route path="reset-password/:token" element={
                    <CPPublicRoute>
                      <AuthLayout>
                        <ResetPassword />
                      </AuthLayout>
                    </CPPublicRoute>
                  } />

                  {/* CP Application Routes (Protected) */}
                  <Route path="dashboard" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <Dashboard />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Institution Routes */}
                  <Route path="institution" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <InstitutionProfile />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="institutions/create" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AddInstitution />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="institution/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <SingleInstitution />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="institution/:id/edit" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AddInstitution />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Users Routes */}
                  <Route path="users" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <UsersList />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="users/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <UserProfile />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Company Routes */}
                  <Route path="companies" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <CompanyList />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Devices Routes */}
                  <Route path="devices" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <DeviceList />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="devices/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <DeviceDetails />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="devices/new" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <DeviceDetails isNew={true} />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Patients Routes */}
                  <Route path="patients" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <PatientsList />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="patients/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <PatientDetails />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="patients/:id/edit" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <NewPatient isEdit={true} />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="patients/new" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <NewPatient />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  <Route path="assessments" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AssessmentList />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="assessments/new" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AssessmentDashboard />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  {/* <Route path="assessments/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AssessmentDetail />
                      </MainLayout>
                    </CPPrivateRoute>
                  } /> */}
                  {/* Assessment Detail View */}
                  <Route path="assessments/:id" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AssessmentDetailView />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  <Route path="assessments/:id/edit" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <AssessmentForm />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />


                  <Route path="assessments/:id/modules/initial" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <InitialAssessmentForm />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="assessments/:id/modules/musculoskeletal" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <MusculoskeletalAssessmentForm />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />


                  <Route path="assessments/:id/modules/ot-assessment" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <WheelchairUseSection />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  <Route path="assessments/:id/modules/pt-assessment" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        {/* Future PT Assessment Component */}
                        <div>PT Assessment Module - Coming Soon</div>
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  <Route path="assessments/:id/modules/power-mobility" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <PowerMobilityAssessmentMain />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  {/* Individual Power Mobility Sections (Optional - for direct access) */}
                  <Route path="/cp/assessments/:id/power-mobility/current-mobility" element={<CPPrivateRoute><MainLayout><CurrentMobilitySection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/physical" element={<CPPrivateRoute><MainLayout><PhysicalAssessmentSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/cognitive" element={<CPPrivateRoute><MainLayout><CognitiveAssessmentSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/vision" element={<CPPrivateRoute><MainLayout><VisionAssessmentSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/access-method" element={<CPPrivateRoute><MainLayout><AccessMethodSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/environmental" element={<CPPrivateRoute><MainLayout><EnvironmentalAssessmentSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/training" element={<CPPrivateRoute><MainLayout><TrainingNeedsSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="/cp/assessments/:id/power-mobility/equipment" element={<CPPrivateRoute><MainLayout><EquipmentRecommendationsSection /></MainLayout></CPPrivateRoute>} />
                  <Route path="assessments/:id/modules/functional-skills" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <FunctionalSkillsSection />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  <Route path="assessments/:id/modules/measurements" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <SeatingMeasurementsSection />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  <Route path="assessments/:id/modules/recommendations" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <EquipmentRecommendationsMain />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                  {/* <Route path="assessments/:id/modules/ot-assessment" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <WheelchairUseSection/>
                      </MainLayout>
                    </CPPrivateRoute>
                  } /> */}
                  <Route
                    path="/device-mapping"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingDashboard />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* List All Mappings */}
                  <Route
                    path="/device-mapping/list"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingList />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Create New Mapping */}
                  <Route
                    path="/device-mapping/create"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          {/* <RoleGuard allowedRoles={['ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin']}> */}
                          <DeviceMappingForm mode="create" />
                          {/* <DeviceMappingForm  /> */}

                          {/* </RoleGuard> */}
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Edit Existing Mapping */}
                  <Route
                    path="/device-mapping/edit/:id"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          {/* <RoleGuard allowedRoles={['ot', 'pt', 'engineer', 'senior_ot', 'senior_pt', 'admin']}> */}
                          <DeviceMappingForm mode="edit" />
                          {/* </RoleGuard> */}
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* View Mapping Details (Read-only) */}
                  <Route
                    path="/device-mapping/view/:id"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingView />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Review Mapping (for approval workflow) */}
                  <Route
                    path="/device-mapping/review/:id"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          {/* <RoleGuard allowedRoles={['senior_ot', 'senior_pt', 'admin']}> */}
                          <DeviceMappingForm mode="review" />
                          {/* </RoleGuard> */}
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Patient-specific mappings */}
                  <Route
                    path="/device-mapping/patient/:patientId"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingList filterType="patient" />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Device-specific mappings */}
                  <Route
                    path="/device-mapping/device/:deviceId"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingList filterType="device" />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* New Device Mapping Page - Patient + Assessment context */}
                  <Route
                    path="/device-mapping/:patientId/:assessmentId"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingPage />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Device Mapping Preview/Confirmation Page */}
                  <Route
                    path="/device-mapping/:patientId/:assessmentId/preview"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingPreview />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Device Mapping View Page (for confirmed mappings) */}
                  <Route
                    path="/device-mapping/:patientId/:assessmentId/view"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingViewPage />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Device Orders - All Orders */}
                  <Route
                    path="/device-orders"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceOrdersPage />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Device Orders - Create General Order */}
                  <Route
                    path="/device-orders/create-general"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <CreateGeneralOrderPage />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Assessment-specific mappings */}
                  <Route
                    path="/assessment/:assessmentId"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingList filterType="assessment" />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* My Assignments */}
                  <Route
                    path="/my-assignments"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          <DeviceMappingList filterType="assigned" />
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Pending Review */}
                  <Route
                    path="/pending-review"
                    element={
                      <CPPrivateRoute>
                        <MainLayout>
                          {/* <RoleGuard allowedRoles={['senior_ot', 'senior_pt', 'admin']}> */}
                          <DeviceMappingList filterType="pending_review" />
                          {/* </RoleGuard> */}
                        </MainLayout>
                      </CPPrivateRoute>
                    }
                  />

                  {/* Catch all - redirect to dashboard */}
                  <Route
                    path="*"
                    element={<Navigate to="/cp/device-mappings" replace />}
                  />

                  {/* Platform Settings Route */}
                  <Route path="platform-settings" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <PlatformSettings />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />

                  {/* Settings Route */}
                  <Route path="settings" element={
                    <CPPrivateRoute>
                      <MainLayout>
                        <Settings />
                      </MainLayout>
                    </CPPrivateRoute>
                  } />
                </Routes>
                </CustomThemeProvider>
              </AuthProvider>
            } />

            {/* Flashcard Routes (Wrapped with FlashcardAuthProvider) */}
            <Route path="/flashcard/*" element={
              <FlashcardAuthProvider>
                  <Routes>
                    {/* Flashcard Auth Routes */}
                    <Route path="login" element={
                      <FlashcardPublicRoute>
                        <FlashcardAuthLayout>
                          <FlashcardLogin />
                        </FlashcardAuthLayout>
                      </FlashcardPublicRoute>
                    } />

                    {/* Flashcard Application Routes (Protected) */}
                    <Route path="dashboard" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <FlashcardDashboard />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="collections" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <Collections />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="photos" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CollectionPhotos />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="collections/create" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CreateCollection />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="collections/:id/cards" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CollectionPhotos />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="collections/:id/photos/add" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <AddPhoto />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="activity-cards" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <ActivityCards />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <Worksheets />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/odd-one-out" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <OddOneOut />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/odd-one-out/create" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CreateWorksheet />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/match-the-following" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <MatchTheFollowing />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/find-differences" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <FindDifferences />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/counting" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <Counting />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="worksheets/sequence" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <Sequence />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="storybooks" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <StoryBooks />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="storybooks/create" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CreateStoryBook />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="storybooks/:id/edit" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <EditStoryBook />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="storybooks/:id/read" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <ReadStoryBook />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="therapies" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <TherapyList />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="therapies/create" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CreateTherapy />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="therapies/:id" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <TherapyDetail />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="therapies/:id/edit" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <CreateTherapy />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="users" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <UsersFC />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />

                    <Route path="settings" element={
                      <FlashcardPrivateRoute>
                        <FlashcardLayout>
                          <FlashcardSettings />
                        </FlashcardLayout>
                      </FlashcardPrivateRoute>
                    } />
                    {/* Redirect for legacy routes */}
                    <Route path="*" element={<Navigate to="/flashcard/dashboard" replace />} />
                  </Routes>
              </FlashcardAuthProvider>
            } />

            {/* Legacy flashcard route redirects for backward compatibility */}
            <Route path="/flashcard-login" element={<Navigate to="/flashcard/login" replace />} />
            <Route path="/flashcard-dashboard" element={<Navigate to="/flashcard/dashboard" replace />} />
            <Route path="/flashcard-collections" element={<Navigate to="/flashcard/collections" replace />} />
            <Route path="/flashcard-photos" element={<Navigate to="/flashcard/photos" replace />} />
            <Route path="/flashcard-activity-cards" element={<Navigate to="/flashcard/activity-cards" replace />} />
            <Route path="/flashcard-worksheets" element={<Navigate to="/flashcard/worksheets" replace />} />
            <Route path="/flashcard-worksheets/odd-one-out" element={<Navigate to="/flashcard/worksheets/odd-one-out" replace />} />
            <Route path="/flashcard-worksheets/match-the-following" element={<Navigate to="/flashcard/worksheets/match-the-following" replace />} />
            <Route path="/flashcard-worksheets/find-differences" element={<Navigate to="/flashcard/worksheets/find-differences" replace />} />
            <Route path="/flashcard-worksheets/counting" element={<Navigate to="/flashcard/worksheets/counting" replace />} />
            <Route path="/flashcard-worksheets/sequence" element={<Navigate to="/flashcard/worksheets/sequence" replace />} />
            <Route path="/flashcard-users" element={<Navigate to="/flashcard/users" replace />} />

            {/* Root redirect */}
            <Route path="/" element={<RootRedirect />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          {/* Global Accessibility Panel - Available on all pages */}
          <AccessibilityPanel />
        </BrowserRouter>
      </ThemeProvider>
    </AccessibilityProvider>
  );
}

export default App;