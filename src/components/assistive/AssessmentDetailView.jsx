// src/Pages/assistive/Assessment/AssessmentDetailView.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Chip,
    Avatar,
    Container,
    Paper,
    Divider,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Stepper,
    Step,
    StepLabel,
    StepContent,
    CircularProgress,
    Alert,
    IconButton,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Tooltip,
    Snackbar,
    LinearProgress,
    Badge,
    TablePagination
} from '@mui/material';
import {
    Person as PersonIcon,
    Assignment as AssignmentIcon,
    Accessible as WheelchairIcon,
    FitnessCenter as PTIcon,
    Psychology as OTIcon,
    ElectricBolt as PowerIcon,
    Straighten as MeasureIcon,
    Reviews as RecommendationIcon,
    CheckCircle as CompleteIcon,
    Schedule as PendingIcon,
    Warning as WarningIcon,
    PlayArrow as StartIcon,
    Edit as EditIcon,
    ArrowBack as ArrowBackIcon,
    ExpandMore as ExpandMoreIcon,
    Print as PrintIcon,
    Share as ShareIcon,
    Download as DownloadIcon,
    CalendarMonth as CalendarIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    Home as HomeIcon,
    Add as AddIcon,
    Devices as DevicesIcon,
    MedicalInformation as MedicalIcon,
    Business as BusinessIcon,
    History as HistoryIcon,
    Close as CloseIcon,
    // Device Mapping Icons
    Link as MappingIcon,
    Calculate as CalculateIcon,
    Visibility as ViewIcon,
    Build as ConfigureIcon,
    Timeline as ProgressIcon,
    CheckCircleOutline as ValidatedIcon,
    ThumbUp as ApproveIcon,
    ThumbDown as RejectIcon,
    MoreVert as MoreVertIcon,
    Refresh as RefreshIcon,
    Settings as SettingsIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';

// Services
import AssessmentService from '../../services/assessment.service';
import PatientService from '../../services/patient.service';
import DeviceService from '../../services/device.service';
import DeviceMappingService from '../../services/deviceMapping.service';

// PDF Generator
import { generateAssessmentPDF, downloadAssessmentPDF } from '../../utils/assessmentPdfGenerator';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const AssessmentDetailView = () => {
    const { id: assessmentId } = useParams();
    const navigate = useNavigate();

    // State management
    const [loading, setLoading] = useState(false);
    const [assessment, setAssessment] = useState(null);
    const [patient, setPatient] = useState(null);
    const [devices, setDevices] = useState([]);
    const [showPrintDialog, setShowPrintDialog] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    // Device Mapping State
    const [deviceMappings, setDeviceMappings] = useState([]);
    const [mappingLoading, setMappingLoading] = useState(false);
    const [showCreateMappingDialog, setShowCreateMappingDialog] = useState(false);
    const [selectedMappingDevice, setSelectedMappingDevice] = useState('');
    const [mappingName, setMappingName] = useState('');
    const [mappingPriority, setMappingPriority] = useState('medium');
    const [creatingMapping, setCreatingMapping] = useState(false);


    // Assessment modules configuration with completion tracker
    const assessmentModules = [
        {
            id: 'initial',
            title: 'Initial Intake Assessment',
            subtitle: 'Patient Information & Medical History',
            icon: <PersonIcon />,
            assignedTo: 'Intake Coordinator',
            estimatedTime: '20 min',
            color: 'primary',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'initial') ? 'completed' : 'pending';
            }
        },
        {
            id: 'ot-assessment',
            title: 'Wheelchair Use Assessment',
            subtitle: 'Usage Patterns & Environment',
            icon: <WheelchairIcon />,
            assignedTo: 'Occupational Therapist',
            estimatedTime: '30 min',
            color: 'info',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'ot-assessment') ? 'completed' : 'pending';
            }
        },
        {
            id: 'musculoskeletal',
            title: 'Musculoskeletal Assessment',
            subtitle: 'Physical Status & Positioning',
            icon: <PTIcon />,
            assignedTo: 'Physical Therapist',
            estimatedTime: '60 min',
            color: 'warning',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'musculoskeletal') ? 'completed' : 'pending';
            }
        },
        {
            id: 'functional-skills',
            title: 'Functional Skills Assessment',
            subtitle: 'Daily Living Skills',
            icon: <OTIcon />,
            assignedTo: 'Occupational Therapist',
            estimatedTime: '45 min',
            color: 'success',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'functional-skills') ? 'completed' : 'pending';
            }
        },
        {
            id: 'power-mobility',
            title: 'Power Mobility Assessment',
            subtitle: 'Control Systems & Candidacy',
            icon: <PowerIcon />,
            assignedTo: 'Engineer',
            estimatedTime: '90 min',
            color: 'info',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'power-mobility') ? 'completed' : 'pending';
            }
        },
        {
            id: 'measurements',
            title: 'Seating Measurements',
            subtitle: 'Anthropometric Data',
            icon: <MeasureIcon />,
            assignedTo: 'Technician',
            estimatedTime: '45 min',
            color: 'secondary',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'measurements') ? 'completed' : 'pending';
            }
        },
        {
            id: 'recommendations',
            title: 'Equipment Recommendations',
            subtitle: 'Final Specifications',
            icon: <RecommendationIcon />,
            assignedTo: 'Engineer',
            estimatedTime: '30 min',
            color: 'error',
            getStatus: (assessment) => {
                return assessment?.completedModules?.some(module => module.moduleId === 'recommendations') ? 'completed' : 'pending';
            }
        }
    ];

    // Load data on component mount
    useEffect(() => {
        if (assessmentId) {
            loadData();
            loadDeviceMappings();
        }
    }, [assessmentId]);

    const loadData = async () => {
        setLoading(true);
        try {
            console.log('🔄 Loading assessment data for ID:', assessmentId);
    
            // Load assessment first
            const assessmentResponse = await AssessmentService.getAssessmentById(assessmentId);
            const assessmentData = assessmentResponse.data || assessmentResponse;
            setAssessment(assessmentData);
    
            console.log(' Assessment loaded:', assessmentData);
    
            // Load devices in parallel
            const devicesResponse = await DeviceService.getDevices();
            setDevices(devicesResponse.data || []);
    
            // Extract patient ID and load patient data
            let patientId = null;
            if (typeof assessmentData.patient === 'object') {
                patientId = assessmentData.patient._id || assessmentData.patient.id;
                // If patient data is already populated in assessment, use it
                if (assessmentData.patient.firstName && assessmentData.patient.lastName) {
                    setPatient(assessmentData.patient);
                    console.log(' Patient data set from assessment object');
                }
            } else if (typeof assessmentData.patient === 'string') {
                patientId = assessmentData.patient;
            }
    
            // Load full patient data if we have an ID and don't have full patient data yet
            if (patientId && (!patient || !patient.firstName)) {
                try {
                    console.log('🔄 Loading patient data for ID:', patientId);
                    const patientResponse = await PatientService.getPatientById(patientId);
                    const patientData = patientResponse.data || patientResponse;
                    setPatient(patientData);
                    console.log(' Patient data loaded:', patientData);
                } catch (patientError) {
                    console.error(' Error loading patient data:', patientError);
                    // Don't fail the whole load if patient loading fails
                    showSnackbar('Warning: Could not load complete patient information', 'warning');
                }
            }
    
        } catch (error) {
            console.error(' Error loading assessment data:', error);
            showSnackbar('Failed to load assessment data', 'error');
        } finally {
            setLoading(false);
        }
    };
    const handleCreateMappingClick = () => {
        // Validate that we have the necessary data
        if (!assessment) {
            showSnackbar('Assessment data not loaded. Please refresh the page.', 'error');
            return;
        }
    
        if (!patient && !assessment.patient) {
            showSnackbar('Patient information not available. Please refresh the page.', 'error');
            return;
        }
    
        if (!assessmentId) {
            showSnackbar('Assessment ID not available. Please refresh the page.', 'error');
            return;
        }
    
        setShowCreateMappingDialog(true);
    };
    // Load device mappings for this assessment
    const loadDeviceMappings = async () => {
        setMappingLoading(true);
        try {
            const response = await DeviceMappingService.getMappingsByAssessment(assessmentId);
            setDeviceMappings(response.data || []);
        } catch (error) {
            console.error('Error loading device mappings:', error);
            // Don't show error for mappings as it's not critical
        } finally {
            setMappingLoading(false);
        }
    };

    // Generate PDF for device mapping
    const handleGenerateDeviceMappingPDF = async () => {
        try {
            // Get the confirmed mapping
            const confirmedMapping = deviceMappings.find(m => m.confirmed);
            if (!confirmedMapping) {
                showSnackbar('No confirmed device mapping found', 'error');
                return;
            }

            const doc = new jsPDF();
            let yPosition = 20;

            // Title
            doc.setFontSize(20);
            doc.setTextColor(40, 116, 240);
            doc.text('Device Configuration Report', 20, yPosition);
            yPosition += 15;

            // Patient Information
            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            doc.text('Patient Information', 20, yPosition);
            yPosition += 10;
            doc.setFontSize(11);
            doc.text(`Name: ${patient?.firstName || 'N/A'} ${patient?.lastName || ''}`, 25, yPosition);
            yPosition += 7;
            const dob = patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A';
            doc.text(`Date of Birth: ${dob}`, 25, yPosition);
            yPosition += 7;
            doc.text(`Guardian: ${patient?.contactInfo?.name || 'N/A'}`, 25, yPosition);
            yPosition += 7;
            doc.text(`Contact: ${patient?.contactInfo?.phone || 'N/A'}`, 25, yPosition);
            yPosition += 12;

            // Assessment Information
            doc.setFontSize(14);
            doc.text('Assessment Information', 20, yPosition);
            yPosition += 10;
            doc.setFontSize(11);
            const assessmentType = assessment?.assessmentType?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A';
            doc.text(`Type: ${assessmentType}`, 25, yPosition);
            yPosition += 7;
            const assessmentDate = assessment?.dateOfAssessment ? new Date(assessment.dateOfAssessment).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A';
            doc.text(`Date: ${assessmentDate}`, 25, yPosition);
            yPosition += 12;

            // Device Information
            doc.setFontSize(14);
            doc.text('Selected Device', 20, yPosition);
            yPosition += 10;
            doc.setFontSize(11);
            const deviceName = typeof confirmedMapping.device === 'object' ? confirmedMapping.device.name : 'N/A';
            const deviceType = typeof confirmedMapping.device === 'object' ? confirmedMapping.device.type : 'N/A';
            doc.text(`Device: ${deviceName}`, 25, yPosition);
            yPosition += 7;
            doc.text(`Type: ${deviceType}`, 25, yPosition);
            yPosition += 12;

            // Device Inputs Table
            if (confirmedMapping.fieldMappings && confirmedMapping.fieldMappings.length > 0) {
                doc.setFontSize(14);
                doc.text('Device Measurements', 20, yPosition);
                yPosition += 10;

                const inputTableData = confirmedMapping.fieldMappings.map(input => {
                    // Find the corresponding input measurement to get the unit
                    const deviceInput = typeof confirmedMapping.device === 'object' && confirmedMapping.device.inputMeasurements
                        ? confirmedMapping.device.inputMeasurements.find(m => m.name === input.deviceInputField)
                        : null;
                    const unit = deviceInput?.unit || '';
                    const value = input.calculatedValue ? `${input.calculatedValue} ${unit}`.trim() : 'N/A';

                    return [
                        input.deviceInputLabel || input.deviceInputField || 'N/A',
                        value,
                        input.mappingType === 'direct' ? (input.sourceFields?.[0]?.displayName || 'Clinical Data') : 'Manual Entry',
                        input.clinicalNotes || '-'
                    ];
                });

                autoTable(doc, {
                    startY: yPosition,
                    head: [['Measurement', 'Value', 'Source', 'Notes']],
                    body: inputTableData,
                    styles: { fontSize: 9 },
                    headStyles: { fillColor: [40, 116, 240] }
                });

                yPosition = doc.lastAutoTable.finalY + 12;
            }

            // Calculated Outputs Table
            if (confirmedMapping.calculatedOutputs && confirmedMapping.calculatedOutputs.length > 0) {
                doc.setFontSize(14);
                doc.text('Calculated Outputs', 20, yPosition);
                yPosition += 10;

                const outputTableData = confirmedMapping.calculatedOutputs.map(output => {
                    const value = output.value === 'Error' || output.value === 'error' || !output.value || output.value === 0
                        ? 'Not Calculated'
                        : `${output.value} ${output.unit || ''}`.trim();
                    return [
                        output.outputField || output.name || 'N/A',
                        value,
                        output.outputLabel || output.description || '-'
                    ];
                });

                autoTable(doc, {
                    startY: yPosition,
                    head: [['Output', 'Value', 'Description']],
                    body: outputTableData,
                    styles: { fontSize: 9 },
                    headStyles: { fillColor: [76, 175, 80] }
                });

                yPosition = doc.lastAutoTable.finalY + 12;
            }

            // Add new page if needed
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 20;
            }

            // Accessories and Features
            if (confirmedMapping.accessories?.length > 0 || confirmedMapping.colors || confirmedMapping.extraFeatures?.length > 0) {
                doc.setFontSize(14);
                doc.text('Accessories & Features', 20, yPosition);
                yPosition += 10;
                doc.setFontSize(11);

                if (confirmedMapping.accessories && confirmedMapping.accessories.length > 0) {
                    // Map accessory IDs to names if device info is available
                    let accessoryNames;
                    if (typeof confirmedMapping.device === 'object' && confirmedMapping.device.accessories) {
                        accessoryNames = confirmedMapping.accessories.map(acc => {
                            if (typeof acc === 'object') {
                                return acc.name;
                            }
                            // If it's an ID, try to find the accessory
                            const foundAcc = confirmedMapping.device.accessories.find(a => String(a._id) === String(acc));
                            return foundAcc ? foundAcc.name : acc;
                        }).filter(Boolean);
                    } else {
                        accessoryNames = confirmedMapping.accessories.map(acc =>
                            typeof acc === 'object' ? acc.name : acc
                        ).filter(Boolean);
                    }

                    if (accessoryNames.length > 0) {
                        const text = `Accessories: ${accessoryNames.join(', ')}`;
                        const lines = doc.splitTextToSize(text, 170);
                        lines.forEach(line => {
                            doc.text(line, 25, yPosition);
                            yPosition += 6;
                        });
                        yPosition += 1;
                    }
                }

                if (confirmedMapping.colors && typeof confirmedMapping.colors === 'object') {
                    const colorEntries = Object.entries(confirmedMapping.colors).filter(([key, value]) => value && value !== 'N/A');
                    if (colorEntries.length > 0) {
                        colorEntries.forEach(([category, colorName]) => {
                            const label = category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
                            doc.text(`${label}: ${colorName}`, 25, yPosition);
                            yPosition += 6;
                        });
                        yPosition += 1;
                    }
                }

                if (confirmedMapping.extraFeatures && confirmedMapping.extraFeatures.length > 0) {
                    doc.text('Extra Features:', 25, yPosition);
                    yPosition += 6;
                    confirmedMapping.extraFeatures.forEach(feature => {
                        const featureText = typeof feature === 'object'
                            ? `${feature.key || 'Feature'}: ${feature.value || 'N/A'}`
                            : String(feature);
                        doc.text(`  - ${featureText}`, 30, yPosition);
                        yPosition += 5;
                    });
                }
            }

            // Footer
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(10);
                doc.setTextColor(128, 128, 128);
                doc.text(
                    `Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`,
                    doc.internal.pageSize.width / 2,
                    doc.internal.pageSize.height - 10,
                    { align: 'center' }
                );
            }

            // Save the PDF
            const fileName = `Device_Configuration_${patient?.firstName || 'Patient'}_${patient?.lastName || ''}_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);
            showSnackbar('PDF generated successfully!', 'success');
        } catch (error) {
            console.error('Error generating device mapping PDF:', error);
            showSnackbar('Failed to generate PDF', 'error');
        }
    };

    // Helper functions
    const showSnackbar = (message, severity = 'info') => {
        setSnackbar({ open: true, message, severity });
    };

    const hideSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const formatDate = (date) => new Date(date).toLocaleDateString();
    const formatDateTime = (date) => new Date(date).toLocaleString();

    // Handle PDF generation
    const handleGeneratePDF = () => {
        try {
            if (!assessment) {
                showSnackbar('Assessment data not loaded', 'error');
                return;
            }

            if (!patient) {
                showSnackbar('Patient data not loaded', 'error');
                return;
            }

            // Generate PDF
            const pdf = generateAssessmentPDF(
                assessment,
                patient,
                deviceMappings,
                assessmentModules
            );

            // Download PDF with patient name
            const patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim() || 'Patient';
            downloadAssessmentPDF(pdf, patientName);

            // Close dialog and show success message
            setShowPrintDialog(false);
            showSnackbar('PDF report generated successfully', 'success');
        } catch (error) {
            console.error('Error generating PDF:', error);
            showSnackbar('Failed to generate PDF report', 'error');
        }
    };

    // Get completion percentage using tracker
    const getCompletionPercentage = () => {
        return assessment?.completionMetadata?.completionPercentage || 0;
    };

    // Get completed module count
    const getCompletedModuleCount = () => {
        return assessment?.completedModules?.length || 0;
    };

    // Get module completion details
    const getModuleCompletionDetails = (moduleId) => {
        return assessment?.completedModules?.find(module => module.moduleId === moduleId);
    };

    // Check if a specific module is completed
    const isModuleCompleted = (moduleId) => {
        return assessment?.completedModules?.some(module => module.moduleId === moduleId) || false;
    };

    // Get list of completed module IDs
    const getCompletedModuleIds = () => {
        return assessment?.completedModules?.map(module => module.moduleId) || [];
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'success';
            case 'in_progress': return 'warning';
            case 'pending': return 'default';
            case 'active': return 'success';
            case 'expired': return 'error';
            case 'cancelled': return 'default';
            // Device mapping statuses
            case 'approved': return 'success';
            case 'rejected': return 'error';
            case 'under_review': return 'warning';
            case 'validated': return 'info';
            case 'calculated': return 'secondary';
            case 'mapped': return 'primary';
            case 'draft': return 'default';
            default: return 'default';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'low': return 'default';
            case 'medium': return 'primary';
            case 'high': return 'warning';
            case 'urgent': return 'error';
            default: return 'default';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CompleteIcon color="success" />;
            case 'in_progress': return <PendingIcon color="warning" />;
            case 'pending': return <WarningIcon color="action" />;
            // Device mapping status icons
            case 'approved': return <ApproveIcon color="success" />;
            case 'rejected': return <RejectIcon color="error" />;
            case 'under_review': return <PendingIcon color="warning" />;
            case 'validated': return <ValidatedIcon color="info" />;
            case 'calculated': return <CalculateIcon color="secondary" />;
            case 'mapped': return <MappingIcon color="primary" />;
            case 'draft': return <EditIcon color="action" />;
            default: return <PendingIcon color="action" />;
        }
    };

    const isExpired = (expiryDate) => new Date(expiryDate) < new Date();
    const isExpiringSoon = (expiryDate) => {
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        return new Date(expiryDate) <= thirtyDaysFromNow && new Date(expiryDate) > new Date();
    };

    // Device Mapping Functions
// FIXED handleCreateDeviceMapping function with better error handling and debugging

const handleCreateDeviceMapping = async () => {
    if (!selectedMappingDevice) {
        showSnackbar('Please select a device', 'warning');
        return;
    }

    console.log(' Starting device mapping creation...');
    console.log(' Assessment state:', assessment);
    console.log(' Patient state:', patient);
    console.log(' Assessment ID:', assessmentId);

    let patientId = null;
    let patientName = 'Unknown Patient';
    
    // STEP 1: Try to get patient ID from patient state (most reliable)
    if (patient && (patient._id || patient.id)) {
        patientId = patient._id || patient.id;
        if (patient.firstName && patient.lastName) {
            patientName = `${patient.firstName} ${patient.lastName}`;
        }
        console.log(' Method 1 - Got patient from direct state:', { patientId, patientName });
    }
    
    // STEP 2: If no patient ID, try to get from assessment.patient
    if (!patientId && assessment?.patient) {
        if (typeof assessment.patient === 'string') {
            patientId = assessment.patient;
            console.log(' Method 2a - Got patient ID from assessment (string):', patientId);
        } else if (typeof assessment.patient === 'object' && (assessment.patient._id || assessment.patient.id)) {
            patientId = assessment.patient._id || assessment.patient.id;
            if (assessment.patient.firstName && assessment.patient.lastName) {
                patientName = `${assessment.patient.firstName} ${assessment.patient.lastName}`;
            }
            console.log(' Method 2b - Got patient from assessment (object):', { patientId, patientName });
        }
    }
    
    // STEP 3: If still no patient ID, try to reload assessment data
    if (!patientId && assessmentId) {
        console.log('⚠️ Method 3 - Attempting to reload assessment data...');
        try {
            const assessmentResponse = await AssessmentService.getAssessmentById(assessmentId);
            const freshAssessmentData = assessmentResponse.data || assessmentResponse;
            
            if (freshAssessmentData?.patient) {
                if (typeof freshAssessmentData.patient === 'string') {
                    patientId = freshAssessmentData.patient;
                    console.log(' Method 3a - Got patient ID from fresh assessment (string):', patientId);
                } else if (typeof freshAssessmentData.patient === 'object') {
                    patientId = freshAssessmentData.patient._id || freshAssessmentData.patient.id;
                    if (freshAssessmentData.patient.firstName && freshAssessmentData.patient.lastName) {
                        patientName = `${freshAssessmentData.patient.firstName} ${freshAssessmentData.patient.lastName}`;
                    }
                    console.log(' Method 3b - Got patient from fresh assessment (object):', { patientId, patientName });
                }
            }
        } catch (reloadError) {
            console.error(' Method 3 failed to reload assessment:', reloadError);
        }
    }

    // FINAL VALIDATION
    console.log(' Final validation results:', {
        patientId,
        patientName,
        assessmentId,
        selectedDevice: selectedMappingDevice,
        hasPatientId: !!patientId,
        hasAssessmentId: !!assessmentId,
        hasSelectedDevice: !!selectedMappingDevice
    });

    // Check if we have all required data
    if (!patientId) {
        console.error(' No patient ID found after all methods');
        showSnackbar('Unable to determine patient information. Please refresh the page and try again.', 'error');
        return;
    }

    if (!assessmentId) {
        console.error(' No assessment ID available');
        showSnackbar('Assessment information is missing. Please refresh the page and try again.', 'error');
        return;
    }

    // Validate patient ID format (should be MongoDB ObjectId)
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    if (!objectIdRegex.test(patientId)) {
        console.error(' Invalid patient ID format:', patientId);
        showSnackbar('Invalid patient ID format. Please refresh the page and try again.', 'error');
        return;
    }

    if (!objectIdRegex.test(assessmentId)) {
        console.error(' Invalid assessment ID format:', assessmentId);
        showSnackbar('Invalid assessment ID format. Please refresh the page and try again.', 'error');
        return;
    }

    setCreatingMapping(true);
    
    try {
        const selectedDevice = devices.find(d => d._id === selectedMappingDevice);
        
        const mappingData = {
            patient: patientId,
            assessment: assessmentId,
            device: selectedMappingDevice,
            mappingName: mappingName || `${selectedDevice?.name || 'Device'} - ${patientName}`,
            priority: mappingPriority
        };

        console.log('🚀 Creating device mapping with validated data:', mappingData);
        console.log(' Patient ID type:', typeof patientId);
        console.log(' Assessment ID type:', typeof assessmentId);
        console.log(' Device ID type:', typeof selectedMappingDevice);

        const response = await DeviceMappingService.createDeviceMapping(mappingData);
        console.log(' Device mapping created successfully:', response);
        
        showSnackbar('Device mapping created successfully', 'success');
        
        // Reload mappings to show the new one
        await loadDeviceMappings();
        
        // Reset form
        setShowCreateMappingDialog(false);
        setSelectedMappingDevice('');
        setMappingName('');
        setMappingPriority('medium');

    } catch (error) {
        console.error(' Error creating device mapping:', error);
        
        // Enhanced error message handling
        let errorMessage = 'Failed to create device mapping';
        
        if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
        } else if (error.response?.status === 404) {
            if (error.response.data?.includes?.('Patient')) {
                errorMessage = `Patient not found. This might be a data consistency issue. Patient ID: ${patientId}`;
            } else if (error.response.data?.includes?.('Assessment')) {
                errorMessage = `Assessment not found. Assessment ID: ${assessmentId}`;
            } else if (error.response.data?.includes?.('Device')) {
                errorMessage = `Selected device not found. Please refresh and try again.`;
            }
        } else if (error.response?.status === 401 || error.response?.status === 403) {
            errorMessage = 'You do not have permission to create device mappings for this patient/assessment.';
        } else if (error.response?.status === 400) {
            errorMessage = error.response.data?.message || 'Invalid data provided. Please check all fields and try again.';
        } else if (error.message) {
            errorMessage = error.message;
        }
        
        showSnackbar(errorMessage, 'error');
        
        // If it's a patient not found error, suggest reloading the page
        if (errorMessage.includes('Patient not found') || errorMessage.includes('patient')) {
            setTimeout(() => {
                showSnackbar('Try refreshing the page to reload patient data.', 'info');
            }, 3000);
        }
    } finally {
        setCreatingMapping(false);
    }
};


    const getMappingProgressPercentage = (mapping) => {
        return mapping.completionMetadata?.completionPercentage || 0;
    };

    // Event handlers
    const handleBack = () => navigate(-1);
    const handleEdit = () => navigate(`/cp/assessments/${assessmentId}/modules/initial`);
    const handleModuleAction = (moduleId) => navigate(`/cp/assessments/${assessmentId}/modules/${moduleId}`);
    const handleViewPatient = () => {
        const patientId = patient?._id || patient?.id;
        if (patientId) navigate(`/cp/patients/${patientId}`);
    };

const renderDeviceMappingContent = () => (
    <Card sx={{ height: '100%' }}>
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center' }}>
                    <MappingIcon sx={{ mr: 1, color: 'info.main' }} />
                    Device Mappings
                    <Badge badgeContent={deviceMappings.length} color="success" sx={{ ml: 2 }}>
                        <Box />
                    </Badge>
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<RefreshIcon />}
                        onClick={loadDeviceMappings}
                        disabled={mappingLoading}
                    >
                        Refresh
                    </Button>
                    {deviceMappings.length > 0 && deviceMappings.some(m => m.confirmed) ? (
                        <>
                            <Button
                                variant="outlined"
                                size="small"
                                startIcon={<PrintIcon />}
                                onClick={handleGenerateDeviceMappingPDF}
                                color="success"
                            >
                                Print PDF
                            </Button>
                            <Button
                                variant="contained"
                                size="small"
                                startIcon={<ViewIcon />}
                                onClick={() => {
                                    const patientId = patient?._id || patient?.id || (typeof assessment?.patient === 'object' ? assessment.patient._id : assessment?.patient);
                                    if (patientId && assessmentId) {
                                        navigate(`/cp/device-mapping/${patientId}/${assessmentId}/view`);
                                    } else {
                                        showSnackbar('Patient or assessment information missing', 'error');
                                    }
                                }}
                                color="primary"
                            >
                                View Configuration
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="contained"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => {
                                // Navigate to new device mapping page
                                const patientId = patient?._id || patient?.id || (typeof assessment?.patient === 'object' ? assessment.patient._id : assessment?.patient);
                                if (patientId && assessmentId) {
                                    navigate(`/cp/device-mapping/${patientId}/${assessmentId}`);
                                } else {
                                    showSnackbar('Patient or assessment information missing', 'error');
                                }
                            }}
                            color='secondary'
                        >
                            Configure Device
                        </Button>
                    )}
                </Box>
            </Box>

            {mappingLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            ) : deviceMappings.length > 0 ? (
                <Box>
                    {/* Show all mappings without pagination */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
                        {deviceMappings.map((mapping) => (
                            <Card key={mapping._id} variant="outlined" sx={{ 
                                bgcolor: mapping.status === 'approved' ? 'success.50' : 
                                       mapping.status === 'rejected' ? 'error.50' :
                                       mapping.status === 'under_review' ? 'warning.50' : 'grey.50',
                                border: '1px solid',
                                borderColor: mapping.status === 'approved' ? 'success.200' : 
                                           mapping.status === 'rejected' ? 'error.200' :
                                           mapping.status === 'under_review' ? 'warning.200' : 'grey.300',
                                '&:hover': {
                                    boxShadow: 2,
                                    transform: 'translateY(-1px)',
                                    transition: 'all 0.2s ease-in-out'
                                }
                            }}>
                                <CardContent sx={{ p: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="subtitle1" fontWeight={600}>
                                                {mapping.mappingName}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                {mapping.mappingNumber} • Created {formatDate(mapping.createdAt)}
                                            </Typography>
                                        </Box>
                                        
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                            <Chip
                                                icon={getStatusIcon(mapping.status)}
                                                label={mapping.status?.replace('_', ' ') || 'Draft'}
                                                color={getStatusColor(mapping.status)}
                                                size="small"
                                            />
                                            <Chip
                                                label={mapping.priority || 'Medium'}
                                                color={getPriorityColor(mapping.priority)}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </Box>
                                    </Box>

                                    {/* Device Information */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <DevicesIcon sx={{ mr: 1, color: 'secondary.main' }} />
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" fontWeight={600}>
                                                {mapping.device?.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Type: {mapping.device?.type} • {mapping.device?.inputMeasurements?.length || 0} inputs
                                            </Typography>
                                        </Box>
                                    </Box>

                                    {/* Progress and Validation */}
                                    <Box sx={{ mb: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="caption" color="text.secondary">
                                                Mapping Progress
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {getMappingProgressPercentage(mapping)}%
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={getMappingProgressPercentage(mapping)}
                                            sx={{ height: 6, borderRadius: 3 }}
                                            color={
                                                getMappingProgressPercentage(mapping) === 100 ? 'success' :
                                                getMappingProgressPercentage(mapping) > 50 ? 'info' : 'warning'
                                            }
                                        />
                                    </Box>

                                    {/* Quick Stats */}
                                    <Grid container spacing={2} sx={{ mb: 2 }}>
                                        <Grid item xs={4}>
                                            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: 'background.default' }}>
                                                <Typography variant="h6" color="primary.main">
                                                    {mapping.completionMetadata?.mappedInputs || 0}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Inputs Mapped
                                                </Typography>
                                            </Paper>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: 'background.default' }}>
                                                <Typography variant="h6" color="secondary.main">
                                                    {mapping.completionMetadata?.generatedOutputs || 0}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Outputs Generated
                                                </Typography>
                                            </Paper>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Paper sx={{ p: 1, textAlign: 'center', bgcolor: 'background.default' }}>
                                                <Typography variant="h6" color="success.main">
                                                    {mapping.validationScore || 0}%
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Validation Score
                                                </Typography>
                                            </Paper>
                                        </Grid>
                                    </Grid>

                                    {/* Actions */}
                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            {mapping.confirmed ? (
                                                // Show only Print button for confirmed mappings
                                                <>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        startIcon={<PrintIcon />}
                                                        onClick={handleGenerateDeviceMappingPDF}
                                                    >
                                                        Print PDF
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="primary"
                                                        startIcon={<ViewIcon />}
                                                        onClick={() => {
                                                            const patientId = patient?._id || patient?.id || (typeof assessment?.patient === 'object' ? assessment.patient._id : assessment?.patient);
                                                            navigate(`/cp/device-mapping/${patientId}/${assessmentId}/view`);
                                                        }}
                                                    >
                                                        View Details
                                                    </Button>
                                                </>
                                            ) : (
                                                // Show Configure button for non-confirmed mappings (drafts)
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    color="secondary"
                                                    startIcon={<ConfigureIcon />}
                                                    onClick={() => {
                                                        const patientId = patient?._id || patient?.id || (typeof assessment?.patient === 'object' ? assessment.patient._id : assessment?.patient);
                                                        navigate(`/cp/device-mapping/${patientId}/${assessmentId}`);
                                                    }}
                                                >
                                                    Continue Configuration
                                                </Button>
                                            )}
                                        </Box>

                                        {/* Status indicator */}
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                            {mapping.confirmed ? (
                                                <Chip
                                                    icon={<CompleteIcon />}
                                                    label="Confirmed & Locked"
                                                    color="success"
                                                    size="small"
                                                />
                                            ) : (
                                                <Chip
                                                    icon={<EditIcon />}
                                                    label="Draft"
                                                    color="warning"
                                                    size="small"
                                                />
                                            )}
                                        </Box>
                                    </Box>

                                    {/* Additional Info */}
                                    {mapping.assignedTo && (
                                        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Avatar sx={{ width: 20, height: 20, fontSize: '0.75rem' }}>
                                                    {mapping.assignedTo.firstName?.[0]}{mapping.assignedTo.lastName?.[0]}
                                                </Avatar>
                                                <Typography variant="caption" color="text.secondary">
                                                    Assigned to: {mapping.assignedTo.firstName} {mapping.assignedTo.lastName}
                                                </Typography>
                                                {mapping.dueDate && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        • Due: {formatDate(mapping.dueDate)}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                    
                    {/* Summary Actions */}
                    {deviceMappings.length > 3 && (
                        <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'center', 
                            pt: 2, 
                            borderTop: '1px solid', 
                            borderColor: 'divider' 
                        }}>
                            <Button
                                variant="contained"
                                startIcon={<ViewIcon />}
                                onClick={() => navigate('/cp/device-mapping/list', {
                                    state: { 
                                        filterBy: 'assessment',
                                        assessmentId: assessmentId,
                                        patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown'
                                    }
                                })}
                                size="large"
                            >
                                View All {deviceMappings.length} Device Mappings
                            </Button>
                        </Box>
                    )}
                </Box>
            ) : (
                <Box sx={{ textAlign: 'center', py: 4, bgcolor: 'grey.50', borderRadius: 2 }}>
                    <MappingIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        No Device Mappings
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Create device mappings to configure equipment specifications based on assessment data
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => {
                            // Navigate to new device mapping page
                            const patientId = patient?._id || patient?.id || (typeof assessment?.patient === 'object' ? assessment.patient._id : assessment?.patient);
                            if (patientId && assessmentId) {
                                navigate(`/cp/device-mapping/${patientId}/${assessmentId}`);
                            } else {
                                showSnackbar('Patient or assessment information missing', 'error');
                            }
                        }}
                    >
                        Create First Mapping
                    </Button>
                </Box>
            )}
        </CardContent>
    </Card>
);

    if (loading) {
        return (
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>Loading assessment details...</Typography>
                </Box>
            </Container>
        );
    }

    if (!assessment) {
        return (
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Alert severity="error">Assessment not found or failed to load.</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 1 }}>
            {/* Compact Header */}
            <Paper elevation={0} sx={{ p: 2, mb: 1, borderRadius: 2, bgcolor: 'primary.50', border: "1px solid grey.300" }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                            <ArrowBackIcon />
                        </IconButton>
                        <Box>
                            <Typography variant="h5" fontWeight={600} color="primary.main">
                                {assessment.assessmentType
                                    ?.replace('_', ' ')
                                    .replace(/\b\w/g, (char) => char.toUpperCase())} Assessment
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                {patient ? `${patient.firstName} ${patient.lastName}` : 'Loading...'} •
                                ID: {assessmentId?.slice(-8)} •
                                {getCompletionPercentage()}% Complete
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button variant="outlined" size="small" startIcon={<PersonIcon />} onClick={handleViewPatient}>
                            Patient
                        </Button>
                        <Button variant="outlined" size="small" startIcon={<PrintIcon />} onClick={() => setShowPrintDialog(true)}>
                            Print
                        </Button>
                        <Button variant="contained" size="small" startIcon={<EditIcon />} onClick={handleEdit}>
                            Edit
                        </Button>
                    </Box>
                </Box>

                {/* Progress Bar with completion tracker */}
                <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            Progress: {getCompletedModuleCount()} of {assessmentModules.length} modules
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {getCompletionPercentage()}%
                        </Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={getCompletionPercentage()}
                        sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            Completed modules: {getCompletedModuleIds().join(', ') || 'None'}
                        </Typography>
                        {assessment?.completionMetadata?.lastUpdated && (
                            <Typography variant="caption" color="text.secondary" display="block">
                                Last updated: {new Date(assessment.completionMetadata.lastUpdated).toLocaleDateString()}
                            </Typography>
                        )}
                    </Box>
                </Box>
            </Paper>

            {/* Status Alerts */}
            {assessment.expiryDate && isExpired(assessment.expiryDate) && (
                <Alert severity="error" sx={{ mb: 2 }} icon={<WarningIcon />}>
                    This assessment has expired and may need renewal.
                </Alert>
            )}

            {assessment.expiryDate && isExpiringSoon(assessment.expiryDate) && !isExpired(assessment.expiryDate) && (
                <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
                    This assessment expires soon. Consider scheduling a renewal.
                </Alert>
            )}

            {/* Main Content Grid */}
            <Grid container spacing={1}>
                {/* First Row - Assessment Overview and Assessment Modules */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 2 }}>
                            <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                                <AssignmentIcon sx={{ mr: 1, color: 'primary.main' }} />
                                Assessment Overview
                            </Typography>
                            <Grid container spacing={1}>
                                <Grid item xs={12} sm={6}>
                                    <Box sx={{ textAlign: 'center', p: 1, border: '2px solid', borderColor: 'primary.100', borderRadius: 3, bgcolor: 'primary.50' }}>
                                        <AssignmentIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                                        <Typography variant="h6" fontWeight={600} color="primary.main">
                                            {assessment.assessmentType?.replace('_', ' ')}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Assessment Type
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Box sx={{ textAlign: 'center', p: 3, border: '2px solid', borderColor: 'success.100', borderRadius: 3, bgcolor: 'success.50' }}>
                                        <Chip
                                            label={assessment.status}
                                            color={getStatusColor(assessment.status)}
                                            sx={{ mb: 1, textTransform: 'capitalize', fontWeight: 600 }}
                                        />
                                        <Typography variant="body2" color="text.secondary">
                                            Status
                                        </Typography>
                                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                            Created: {formatDate(assessment.dateOfAssessment || assessment.createdAt)}
                                        </Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Box sx={{ textAlign: 'center', p: 3, border: '2px solid', borderColor: 'warning.100', borderRadius: 3, bgcolor: 'warning.50' }}>
                                        <Chip
                                            label={assessment.priority}
                                            color={getPriorityColor(assessment.priority)}
                                            sx={{ mb: 1, textTransform: 'capitalize', fontWeight: 600 }}
                                        />
                                        <Typography variant="body2" color="text.secondary">
                                            Priority
                                        </Typography>
                                        {assessment.expiryDate && (
                                            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                                Expires: {formatDate(assessment.expiryDate)}
                                            </Typography>
                                        )}
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Box sx={{
                                        textAlign: 'center',
                                        p: 3,
                                        border: '2px solid',
                                        borderColor: getCompletionPercentage() > 0 ? 'success.200' : 'grey.300',
                                        borderRadius: 3,
                                        bgcolor: getCompletionPercentage() > 0 ? 'success.50' : 'grey.50'
                                    }}>
                                        <Typography variant="h4" fontWeight={600} color={getCompletionPercentage() > 0 ? 'success.main' : 'text.secondary'}>
                                            {getCompletedModuleCount()}/{assessmentModules.length}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Modules Completed
                                        </Typography>
                                        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                            {getCompletionPercentage()}% Complete
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                                <WheelchairIcon sx={{ mr: 1, color: 'success.main' }} />
                                Assessment Modules
                                <Chip label={`${getCompletionPercentage()}% Complete`} color="primary" size="small" sx={{ ml: 2 }} />
                            </Typography>
                            <Grid container spacing={2}>
                                {assessmentModules.map((module) => {
                                    const status = module.getStatus(assessment);
                                    const completionDetails = getModuleCompletionDetails(module.id);

                                    return (
                                        <Grid item xs={12} sm={6} key={module.id}>
                                            <Card
                                                variant="outlined"
                                                sx={{
                                                    bgcolor: status === 'completed' ? 'success.50' : 'grey.50',
                                                    border: status === 'completed' ? '2px solid' : '1px solid',
                                                    borderColor: status === 'completed' ? 'success.200' : 'grey.300',
                                                    position: 'relative'
                                                }}
                                            >
                                                <CardContent sx={{ p: 2 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                                        {getStatusIcon(status)}
                                                        <Typography variant="subtitle2" fontWeight={600} sx={{ ml: 1, flexGrow: 1 }}>
                                                            {module.title}
                                                        </Typography>
                                                        {status === 'completed' && (
                                                            <Chip
                                                                label="✓"
                                                                color="success"
                                                                size="small"
                                                                sx={{ ml: 1 }}
                                                            />
                                                        )}
                                                    </Box>

                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        {module.subtitle}
                                                    </Typography>

                                                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                                                        {module.assignedTo} • {module.estimatedTime}
                                                    </Typography>

                                                    {/* Show completion details if completed */}
                                                    {completionDetails && (
                                                        <Box sx={{ mb: 1, p: 1, bgcolor: 'success.100', borderRadius: 1 }}>
                                                            <Typography variant="caption" color="success.main" display="block">
                                                                 Completed on {new Date(completionDetails.completedAt).toLocaleDateString()}
                                                            </Typography>
                                                            {completionDetails.completedBy && (
                                                                <Typography variant="caption" color="text.secondary" display="block">
                                                                    By: {completionDetails.completedBy.firstName} {completionDetails.completedBy.lastName}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    )}

                                                    <Button
                                                        fullWidth
                                                        size="small"
                                                        variant={status === 'completed' ? 'outlined' : 'contained'}
                                                        onClick={() => handleModuleAction(module.id)}
                                                        startIcon={status === 'completed' ? <EditIcon /> : <StartIcon />}
                                                        sx={{ mt: 1 }}
                                                    >
                                                        {status === 'completed' ? 'Review' : 'Start'}
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Second Row - Clinical Information and Enhanced Device Section with Tabs */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 1 }}>
                            <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                                <MedicalIcon sx={{ mr: 1, color: 'info.main' }} />
                                Clinical Information
                            </Typography>
                            <Grid container spacing={1}>
                                {assessment.identifyingInfo?.primaryDiagnosis && (
                                    <Grid item xs={12}>
                                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.50', width: '100%' }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Primary Diagnosis</Typography>
                                            <Typography variant="body1" fontWeight={500}>{assessment.identifyingInfo.primaryDiagnosis}</Typography>
                                        </Paper>
                                    </Grid>
                                )}
                                {assessment.identifyingInfo?.referringPhysician && (
                                    <Grid item xs={12}>
                                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'success.50', width: '100%' }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Referring Physician</Typography>
                                            <Typography variant="body1" fontWeight={500}>{assessment.identifyingInfo.referringPhysician}</Typography>
                                        </Paper>
                                    </Grid>
                                )}
                                {assessment.identifyingInfo?.secondaryDiagnosis && (
                                    <Grid item xs={12}>
                                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'warning.50', width: '100%' }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Secondary Diagnosis</Typography>
                                            <Typography variant="body1" fontWeight={500}>{assessment.identifyingInfo.secondaryDiagnosis}</Typography>
                                        </Paper>
                                    </Grid>
                                )}
                                {assessment.identifyingInfo?.insuranceCompany && (
                                    <Grid item xs={12}>
                                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'secondary.50', width: '100%' }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Insurance</Typography>
                                            <Typography variant="body1" fontWeight={500}>{assessment.identifyingInfo.insuranceCompany}</Typography>
                                        </Paper>
                                    </Grid>
                                )}
                                {assessment.identifyingInfo?.summaryOfNeeds && (
                                    <Grid item xs={12}>
                                        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', width: '100%' }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Summary of Needs</Typography>
                                            <Typography variant="body1">{assessment.identifyingInfo.summaryOfNeeds}</Typography>
                                        </Paper>
                                    </Grid>
                                )}
                                {assessment.identifyingInfo?.therapies && assessment.identifyingInfo.therapies.length > 0 && (
                                    <Grid item xs={12}>
                                        <Typography variant="body2" color="text.secondary" fontWeight={600} gutterBottom>Current Therapies</Typography>
                                        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 200 }}>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>Type</TableCell>
                                                        <TableCell>Site</TableCell>
                                                        <TableCell align="right">Min/Week</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {assessment.identifyingInfo.therapies.map((therapy, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell>{therapy.type}</TableCell>
                                                            <TableCell>{therapy.site || '-'}</TableCell>
                                                            <TableCell align="right">{therapy.minutesPerWeek || '-'}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Grid>
                                )}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    {renderDeviceMappingContent()}
                </Grid>
            </Grid>

            {/* Create Device Mapping Dialog */}
            <Dialog
        open={showCreateMappingDialog}
        onClose={() => setShowCreateMappingDialog(false)}
        maxWidth="sm"
        fullWidth
    >
        <DialogTitle>Create Device Mapping</DialogTitle>
        <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
                Create a device mapping to configure equipment specifications based on this assessment data.
            </Alert>

            {/* Show patient information */}
            {patient && (
                <Paper sx={{ p: 2, mb: 2, bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200' }}>
                    <Typography variant="subtitle2" color="primary.main" gutterBottom>
                        Patient Information
                    </Typography>
                    <Typography variant="body2">
                        <strong>Name:</strong> {patient.firstName} {patient.lastName}
                    </Typography>
                    <Typography variant="body2">
                        <strong>Assessment ID:</strong> {assessmentId?.slice(-8)}
                    </Typography>
                    <Typography variant="body2">
                        <strong>Patient ID:</strong> {patient._id || patient.id || 'N/A'}
                    </Typography>
                </Paper>
            )}
            
            <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Select Device</InputLabel>
                <Select
                    value={selectedMappingDevice}
                    onChange={(e) => setSelectedMappingDevice(e.target.value)}
                    label="Select Device"
                >
                    {devices.map((device) => (
                        <MenuItem key={device._id} value={device._id}>
                            <Box>
                                <Typography variant="body1">{device.name}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {device.type} • {device.inputMeasurements?.length || 0} inputs
                                </Typography>
                            </Box>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            <TextField
                fullWidth
                label="Mapping Name (Optional)"
                value={mappingName}
                onChange={(e) => setMappingName(e.target.value)}
                sx={{ mt: 2 }}
                placeholder="Auto-generated if left empty"
            />

            <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Priority</InputLabel>
                <Select
                    value={mappingPriority}
                    onChange={(e) => setMappingPriority(e.target.value)}
                    label="Priority"
                >
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="urgent">Urgent</MenuItem>
                </Select>
            </FormControl>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setShowCreateMappingDialog(false)}>Cancel</Button>
            <Button
                onClick={handleCreateDeviceMapping}
                variant="contained"
                disabled={!selectedMappingDevice || creatingMapping || !patient}
                startIcon={creatingMapping ? <CircularProgress size={20} /> : <AddIcon />}
            >
                {creatingMapping ? 'Creating...' : 'Create Mapping'}
            </Button>
        </DialogActions>
    </Dialog>

            {/* Print Dialog */}
            <Dialog open={showPrintDialog} onClose={() => setShowPrintDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Print Assessment Report</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" gutterBottom>
                        Generate a comprehensive PDF assessment report including:
                    </Typography>
                    <Box sx={{ mt: 2, ml: 2 }}>
                        <Typography variant="body2" component="div">
                            • Complete patient information
                        </Typography>
                        <Typography variant="body2" component="div">
                            • Assessment overview and status
                        </Typography>
                        <Typography variant="body2" component="div">
                            • All completed assessment modules
                        </Typography>
                        <Typography variant="body2" component="div">
                            • Clinical information and measurements
                        </Typography>
                        <Typography variant="body2" component="div">
                            • Device mappings and configurations
                        </Typography>
                    </Box>
                    <Alert severity="info" sx={{ mt: 2 }}>
                        The PDF will be downloaded with the patient's name in the filename.
                    </Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowPrintDialog(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        startIcon={<PrintIcon />}
                        onClick={handleGeneratePDF}
                        disabled={!assessment || !patient}
                    >
                        Generate PDF Report
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={hideSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={hideSnackbar}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

        </Container>
    );
};

export default AssessmentDetailView;