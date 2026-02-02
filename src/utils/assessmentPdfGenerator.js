// src/utils/assessmentPdfGenerator.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate comprehensive assessment PDF report with ALL detailed data
 * @param {Object} assessment - Assessment data
 * @param {Object} patient - Patient data
 * @param {Array} deviceMappings - Device mappings data
 * @param {Array} assessmentModules - Assessment modules configuration
 * @returns {jsPDF} PDF document
 */
export const generateAssessmentPDF = (assessment, patient, deviceMappings = [], assessmentModules = []) => {
    const doc = new jsPDF();

    let yPosition = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const leftMargin = 20;
    const rightMargin = 20;
    const contentWidth = pageWidth - leftMargin - rightMargin;

    // Helper function to check if we need a new page
    const checkPageBreak = (requiredSpace = 20) => {
        const bottomMargin = 25; // Increased bottom margin to prevent content cutoff
        if (yPosition + requiredSpace > pageHeight - bottomMargin) {
            doc.addPage();
            yPosition = 20;
            return true;
        }
        return false;
    };

    // Helper function to add section header
    const addSectionHeader = (title) => {
        checkPageBreak(25);
        doc.setFillColor(41, 128, 185); // Blue background
        doc.rect(leftMargin, yPosition, contentWidth, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(title, leftMargin + 5, yPosition + 7);
        doc.setTextColor(0, 0, 0);
        yPosition += 15;
    };

    // Helper function to add subsection header
    const addSubsectionHeader = (title) => {
        checkPageBreak(15);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(41, 128, 185);
        doc.text(title, leftMargin, yPosition);
        doc.setTextColor(0, 0, 0);
        yPosition += 8;
    };

    // Helper function to add key-value pair with proper text wrapping
    const addKeyValue = (key, value, bold = false) => {
        checkPageBreak();
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(key + ':', leftMargin, yPosition);

        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        const keyWidth = doc.getTextWidth(key + ': ');
        const valueText = value?.toString() || 'N/A';

        // Calculate available width for the value on the same line
        const availableWidthSameLine = contentWidth - keyWidth - 4;
        const valueWidth = doc.getTextWidth(valueText);

        // If value fits on the same line, place it there
        if (valueWidth <= availableWidthSameLine) {
            doc.text(valueText, leftMargin + keyWidth + 4, yPosition);
            yPosition += 6;
        } else {
            // If value is too long, wrap it on the next line with indentation
            yPosition += 6;
            const indentWidth = 10; // Indent wrapped values
            const maxWidth = contentWidth - indentWidth;
            const splitValue = doc.splitTextToSize(valueText, maxWidth);

            // Check if we need a page break for the wrapped text
            const requiredHeight = splitValue.length * 5;
            if (yPosition + requiredHeight > pageHeight - 20) {
                doc.addPage();
                yPosition = 20;
            }

            doc.text(splitValue, leftMargin + indentWidth, yPosition);
            yPosition += splitValue.length * 5;
        }
    };

    // Helper function to add multi-line text
    const addMultilineText = (text, indentLeft = false) => {
        if (!text) return;
        checkPageBreak(15);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const margin = indentLeft ? leftMargin + 5 : leftMargin;
        const width = indentLeft ? contentWidth - 5 : contentWidth;
        const splitText = doc.splitTextToSize(text, width);
        doc.text(splitText, margin, yPosition);
        yPosition += splitText.length * 5 + 3;
    };

    // Helper function to format date
    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Helper function to format status
    const formatStatus = (status) => {
        if (!status) return 'N/A';
        return status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');
    };

    // Helper to format boolean
    const formatBoolean = (value) => value ? 'Yes' : 'No';

    // Helper to format enum values
    const formatEnum = (value) => {
        if (!value) return 'N/A';
        return value.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    // ===== REPORT HEADER =====
    doc.setFillColor(52, 152, 219);
    doc.rect(0, 0, pageWidth, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('COMPREHENSIVE ASSESSMENT REPORT', pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Complete Clinical Assessment with Detailed Module Data', pageWidth / 2, 25, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    yPosition = 45;

    // ===== PATIENT INFORMATION =====
    addSectionHeader('PATIENT INFORMATION');

    if (patient) {
        const patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
        addKeyValue('Full Name', patientName, true);
        addKeyValue('Date of Birth', formatDate(patient.dateOfBirth));

        if (patient.age) {
            addKeyValue('Age', patient.age + ' years');
        }

        addKeyValue('Gender', patient.gender || 'N/A');
        addKeyValue('Medical Record Number', patient.medicalRecordNumber || 'N/A');

        // Contact Information
        if (patient.contactInfo) {
            yPosition += 3;
            addKeyValue('Phone', patient.contactInfo.phone || 'N/A');
            addKeyValue('Email', patient.contactInfo.email || 'N/A');
        }

        // Address
        if (patient.address) {
            yPosition += 3;
            const address = [
                patient.address.street,
                patient.address.city,
                patient.address.state,
                patient.address.zipCode
            ].filter(Boolean).join(', ');
            if (address) {
                addKeyValue('Address', address);
            }
        }

        // Medical Information
        if (patient.diagnosis || patient.medicalHistory) {
            yPosition += 3;
            if (patient.diagnosis) {
                addKeyValue('Primary Diagnosis', patient.diagnosis);
            }
        }

        // Institution
        if (patient.institution) {
            const institutionName = typeof patient.institution === 'object'
                ? patient.institution.name
                : patient.institution;
            if (institutionName) {
                addKeyValue('Institution', institutionName);
            }
        }
    } else {
        addKeyValue('Patient Information', 'Not Available');
    }

    yPosition += 5;

    // ===== ASSESSMENT OVERVIEW =====
    addSectionHeader('ASSESSMENT OVERVIEW');

    if (assessment) {
        addKeyValue('Assessment Type', formatEnum(assessment.assessmentType));
        addKeyValue('Assessment ID', assessment.assessmentNumber || assessment._id?.substring(0, 8) || 'N/A');
        addKeyValue('Date of Assessment', formatDate(assessment.dateOfAssessment));
        addKeyValue('Expiry Date', formatDate(assessment.expiryDate));
        addKeyValue('Status', formatStatus(assessment.status));
        addKeyValue('Priority', formatStatus(assessment.priority));
        addKeyValue('Completion', `${assessment.completionMetadata?.completionPercentage || 0}%`);

        if (assessment.assignedTo || assessment.assessedBy) {
            const assignedTo = assessment.assignedTo || assessment.assessedBy;
            const assignedToName = typeof assignedTo === 'object'
                ? `${assignedTo.firstName || ''} ${assignedTo.lastName || ''}`.trim()
                : assignedTo;
            addKeyValue('Assessed By', assignedToName);
        }

        if (assessment.location) {
            addKeyValue('Location', assessment.location);
        }

        if (assessment.notes) {
            yPosition += 3;
            checkPageBreak(20);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text('Notes:', leftMargin, yPosition);
            yPosition += 6;
            addMultilineText(assessment.notes);
        }
    }

    yPosition += 5;

    // ===== SECTION I: IDENTIFYING INFORMATION =====
    if (assessment?.identifyingInfo) {
        addSectionHeader('SECTION I: IDENTIFYING INFORMATION');
        const info = assessment.identifyingInfo;

        addKeyValue('Primary Diagnosis', info.primaryDiagnosis || 'N/A');
        if (info.dateOfOnset) {
            addKeyValue('Date of Onset', formatDate(info.dateOfOnset));
        }
        if (info.secondaryDiagnosis) {
            addKeyValue('Secondary Diagnosis', info.secondaryDiagnosis);
        }
        if (info.medicaidNumber) {
            addKeyValue('Medicaid Number', info.medicaidNumber);
        }
        if (info.insuranceCompany) {
            addKeyValue('Insurance Company', info.insuranceCompany);
        }
        addKeyValue('CMS Client', formatBoolean(info.cmsClient));
        addKeyValue('APD Client', formatBoolean(info.apdClient));
        addKeyValue('Referring Physician', info.referringPhysician || 'N/A');

        // School Information
        if (info.schoolInfo && (info.schoolInfo.name || info.schoolInfo.daysPerWeek || info.schoolInfo.hours)) {
            yPosition += 3;
            addSubsectionHeader('School Information');
            if (info.schoolInfo.name) addKeyValue('School Name', info.schoolInfo.name);
            if (info.schoolInfo.daysPerWeek) addKeyValue('Days Per Week', info.schoolInfo.daysPerWeek);
            if (info.schoolInfo.hours) addKeyValue('Hours Per Day', info.schoolInfo.hours);
        }

        // Therapies
        if (info.therapies && info.therapies.length > 0) {
            yPosition += 3;
            addSubsectionHeader('Current Therapies');
            const therapyData = info.therapies.map(therapy => [
                therapy.type || 'N/A',
                therapy.site || 'N/A',
                therapy.minutesPerWeek ? `${therapy.minutesPerWeek} min/week` : 'N/A'
            ]);

            autoTable(doc, {
                startY: yPosition,
                head: [['Type', 'Site', 'Frequency']],
                body: therapyData,
                theme: 'striped',
                headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                styles: { fontSize: 9, cellPadding: 2 },
                margin: { left: leftMargin, right: rightMargin }
            });
            yPosition = doc.lastAutoTable.finalY + 8;
        }

        // Summary of Needs
        if (info.summaryOfNeeds) {
            yPosition += 3;
            addSubsectionHeader('Summary of Needs');
            addMultilineText(info.summaryOfNeeds, true);
        }

        // Past Surgeries
        if (info.pastSurgeries && info.pastSurgeries.length > 0) {
            yPosition += 3;
            addSubsectionHeader('Past Surgeries');
            info.pastSurgeries.forEach((surgery, index) => {
                checkPageBreak();
                doc.setFontSize(10);
                doc.text(`${index + 1}. ${surgery}`, leftMargin + 5, yPosition);
                yPosition += 5;
            });
        }

        yPosition += 5;
    }

    // ===== SECTION II: WHEELCHAIR USE =====
    if (assessment?.wheelchairUse) {
        addSectionHeader('SECTION II: WHEELCHAIR USE');
        const wc = assessment.wheelchairUse;

        // Usage Locations
        if (wc.usageLocations) {
            addSubsectionHeader('Usage Locations');
            if (wc.usageLocations.home !== undefined) addKeyValue('Home Use', formatBoolean(wc.usageLocations.home));
            if (wc.usageLocations.school !== undefined) addKeyValue('School Use', formatBoolean(wc.usageLocations.school));
            if (wc.usageLocations.hoursPerDay) addKeyValue('Hours Per Day', wc.usageLocations.hoursPerDay);
            yPosition += 3;
        }

        // Home Accessibility
        if (wc.homeAccessibility) {
            addSubsectionHeader('Home Accessibility');
            addKeyValue('Home Accessible', formatBoolean(wc.homeAccessibility.accessible));
            if (wc.homeAccessibility.modificationsNeeded) {
                addKeyValue('Modifications Needed', wc.homeAccessibility.modificationsNeeded);
            }
            yPosition += 3;
        }

        // Transportation
        if (wc.transportation) {
            addSubsectionHeader('Transportation');
            if (wc.transportation.method) addKeyValue('Transportation Method', wc.transportation.method);
            if (wc.transportation.schoolBus !== undefined) addKeyValue('School Bus', formatBoolean(wc.transportation.schoolBus));
            yPosition += 3;
        }

        // Current Wheelchair
        if (wc.currentWheelchair && (wc.currentWheelchair.description || wc.currentWheelchair.vendor)) {
            addSubsectionHeader('Current Wheelchair');
            if (wc.currentWheelchair.description) addKeyValue('Description', wc.currentWheelchair.description);
            if (wc.currentWheelchair.vendor) addKeyValue('Vendor', wc.currentWheelchair.vendor);
            if (wc.currentWheelchair.purchaseDate) addKeyValue('Purchase Date', formatDate(wc.currentWheelchair.purchaseDate));
            if (wc.currentWheelchair.seatingSystemDescription) {
                addKeyValue('Seating System', wc.currentWheelchair.seatingSystemDescription);
            }

            if (wc.currentWheelchair.frameRenovatable) {
                yPosition += 2;
                addKeyValue('Frame Renovatable', formatBoolean(wc.currentWheelchair.frameRenovatable.possible));
                if (wc.currentWheelchair.frameRenovatable.description) {
                    addMultilineText(`Description: ${wc.currentWheelchair.frameRenovatable.description}`, true);
                }
            }

            if (wc.currentWheelchair.seatingSystemReusable) {
                yPosition += 2;
                addKeyValue('Seating System Reusable', formatBoolean(wc.currentWheelchair.seatingSystemReusable.possible));
                if (wc.currentWheelchair.seatingSystemReusable.components && wc.currentWheelchair.seatingSystemReusable.components.length > 0) {
                    addKeyValue('Reusable Components', wc.currentWheelchair.seatingSystemReusable.components.join(', '));
                }
                if (wc.currentWheelchair.seatingSystemReusable.whyNot) {
                    addMultilineText(`Why Not: ${wc.currentWheelchair.seatingSystemReusable.whyNot}`, true);
                }
            }
        }

        yPosition += 5;
    }

    // ===== SECTION III: MUSCULOSKELETAL STATUS =====
    if (assessment?.musculoskeletalStatus) {
        addSectionHeader('SECTION III: MUSCULOSKELETAL STATUS');
        const ms = assessment.musculoskeletalStatus;

        // A. Pelvis/Hip
        if (ms.pelvisHip) {
            addSubsectionHeader('A. Pelvis/Hip Assessment');

            if (ms.pelvisHip.pelvicTilt) {
                addKeyValue('Pelvic Tilt', formatEnum(ms.pelvisHip.pelvicTilt.type));
                if (ms.pelvisHip.pelvicTilt.description) {
                    addMultilineText(`Description: ${ms.pelvisHip.pelvicTilt.description}`, true);
                }
            }

            if (ms.pelvisHip.pelvicObliquity) {
                yPosition += 2;
                addKeyValue('Pelvic Obliquity Present', formatBoolean(ms.pelvisHip.pelvicObliquity.present));
                if (ms.pelvisHip.pelvicObliquity.higherSide) {
                    addKeyValue('Higher Side', formatEnum(ms.pelvisHip.pelvicObliquity.higherSide));
                }
                if (ms.pelvisHip.pelvicObliquity.forwardSide) {
                    addKeyValue('Forward Side', formatEnum(ms.pelvisHip.pelvicObliquity.forwardSide));
                }
            }

            if (ms.pelvisHip.thighLength && (ms.pelvisHip.thighLength.left || ms.pelvisHip.thighLength.right)) {
                yPosition += 2;
                if (ms.pelvisHip.thighLength.left) addKeyValue('Thigh Length (Left)', ms.pelvisHip.thighLength.left + ' in');
                if (ms.pelvisHip.thighLength.right) addKeyValue('Thigh Length (Right)', ms.pelvisHip.thighLength.right + ' in');
            }

            if (ms.pelvisHip.windsweptLowerExtremities) {
                yPosition += 2;
                addKeyValue('Windswept Lower Extremities', formatEnum(ms.pelvisHip.windsweptLowerExtremities.direction));
            }

            if (ms.pelvisHip.hipDislocation) {
                yPosition += 2;
                addKeyValue('Hip Dislocation Present', formatBoolean(ms.pelvisHip.hipDislocation.present));
                if (ms.pelvisHip.hipDislocation.side) {
                    addKeyValue('Affected Side', formatEnum(ms.pelvisHip.hipDislocation.side));
                }
            }

            // Custom Modifications
            if (ms.pelvisHip.customModifications) {
                yPosition += 2;
                const mods = ms.pelvisHip.customModifications;
                let hasModifications = false;

                if (mods.solidSeat && mods.solidSeat.needed) {
                    addKeyValue('Solid Seat Needed', 'Yes');
                    if (mods.solidSeat.justification) addMultilineText(`Justification: ${mods.solidSeat.justification}`, true);
                    hasModifications = true;
                }
                if (mods.hipPositioners && mods.hipPositioners.needed) {
                    addKeyValue('Hip Positioners Needed', 'Yes');
                    if (mods.hipPositioners.justification) addMultilineText(`Justification: ${mods.hipPositioners.justification}`, true);
                    hasModifications = true;
                }
                if (mods.splitLengthSeat && mods.splitLengthSeat.needed) {
                    addKeyValue('Split Length Seat Needed', 'Yes');
                    if (mods.splitLengthSeat.justification) addMultilineText(`Justification: ${mods.splitLengthSeat.justification}`, true);
                    hasModifications = true;
                }
                if (mods.positioningBelt && mods.positioningBelt.needed) {
                    addKeyValue('Positioning Belt Needed', 'Yes');
                    if (mods.positioningBelt.justification) addMultilineText(`Justification: ${mods.positioningBelt.justification}`, true);
                    hasModifications = true;
                }
            }

            yPosition += 3;
        }

        // B. Skin
        if (ms.skin) {
            addSubsectionHeader('B. Skin Assessment');

            if (ms.skin.sensoryImpairment) {
                addKeyValue('Sensory Impairment Present', formatBoolean(ms.skin.sensoryImpairment.present));
                if (ms.skin.sensoryImpairment.location) {
                    addKeyValue('Location', ms.skin.sensoryImpairment.location);
                }
            }

            if (ms.skin.skinBreakdown) {
                yPosition += 2;
                addKeyValue('History of Skin Breakdown', formatBoolean(ms.skin.skinBreakdown.history));
                if (ms.skin.skinBreakdown.location) {
                    addKeyValue('Location', ms.skin.skinBreakdown.location);
                }
            }

            if (ms.skin.currentPressureRelief) {
                yPosition += 2;
                addKeyValue('Current Pressure Relief', ms.skin.currentPressureRelief);
            }

            if (ms.skin.customModifications && ms.skin.customModifications.specializedCushion) {
                yPosition += 2;
                addKeyValue('Specialized Cushion Needed', formatBoolean(ms.skin.customModifications.specializedCushion.needed));
                if (ms.skin.customModifications.specializedCushion.justification) {
                    addMultilineText(`Justification: ${ms.skin.customModifications.specializedCushion.justification}`, true);
                }
            }

            yPosition += 3;
        }

        // C. Trunk/Head
        if (ms.trunkHead) {
            addSubsectionHeader('C. Trunk/Head Assessment');

            // Spinal Deformities
            if (ms.trunkHead.spinalDeformities) {
                const deformities = ms.trunkHead.spinalDeformities;

                if (deformities.kyphosis && deformities.kyphosis.present) {
                    addKeyValue('Kyphosis Present', 'Yes');
                    addKeyValue('  - Fixed', formatBoolean(deformities.kyphosis.fixed));
                    addKeyValue('  - Correctable', formatBoolean(deformities.kyphosis.correctable));
                }

                if (deformities.lordosis && deformities.lordosis.present) {
                    addKeyValue('Lordosis Present', 'Yes');
                    addKeyValue('  - Fixed', formatBoolean(deformities.lordosis.fixed));
                    addKeyValue('  - Correctable', formatBoolean(deformities.lordosis.correctable));
                }

                if (deformities.scoliosis && deformities.scoliosis.present) {
                    addKeyValue('Scoliosis Present', 'Yes');
                    addKeyValue('  - Fixed', formatBoolean(deformities.scoliosis.fixed));
                    addKeyValue('  - Correctable', formatBoolean(deformities.scoliosis.correctable));
                    if (deformities.scoliosis.cCurveLocation) {
                        addKeyValue('  - C-Curve Location', deformities.scoliosis.cCurveLocation);
                    }
                    if (deformities.scoliosis.sCurveLocation) {
                        addKeyValue('  - S-Curve Location', deformities.scoliosis.sCurveLocation);
                    }
                }
            }

            if (ms.trunkHead.postureInSitting) {
                yPosition += 2;
                addKeyValue('Posture in Sitting', ms.trunkHead.postureInSitting);
            }

            if (ms.trunkHead.postureWhenTired) {
                yPosition += 2;
                addKeyValue('Posture Changes When Tired', formatBoolean(ms.trunkHead.postureWhenTired.changes));
                if (ms.trunkHead.postureWhenTired.description) {
                    addMultilineText(`Description: ${ms.trunkHead.postureWhenTired.description}`, true);
                }
            }

            if (ms.trunkHead.headControl) {
                yPosition += 2;
                addKeyValue('Head Erect Percentage', formatEnum(ms.trunkHead.headControl.erectPercentage));
                if (ms.trunkHead.headControl.nonErectPosition) {
                    addKeyValue('Non-Erect Position', formatEnum(ms.trunkHead.headControl.nonErectPosition));
                }
            }

            // Custom Modifications for Trunk/Head
            if (ms.trunkHead.customModifications) {
                yPosition += 2;
                const mods = ms.trunkHead.customModifications;

                if (mods.solidBack && mods.solidBack.needed) {
                    addKeyValue('Solid Back Needed', 'Yes');
                    if (mods.solidBack.justification) addMultilineText(`Justification: ${mods.solidBack.justification}`, true);
                }
                if (mods.lateralTrunkSupports && mods.lateralTrunkSupports.needed) {
                    addKeyValue('Lateral Trunk Supports Needed', 'Yes');
                    if (mods.lateralTrunkSupports.justification) addMultilineText(`Justification: ${mods.lateralTrunkSupports.justification}`, true);
                }
                if (mods.tiltInSpace && mods.tiltInSpace.needed) {
                    addKeyValue('Tilt-in-Space Needed', 'Yes');
                    if (mods.tiltInSpace.justification) addMultilineText(`Justification: ${mods.tiltInSpace.justification}`, true);
                }
                if (mods.harnessSystem && mods.harnessSystem.needed) {
                    addKeyValue('Harness System Needed', 'Yes');
                    if (mods.harnessSystem.justification) addMultilineText(`Justification: ${mods.harnessSystem.justification}`, true);
                }
                if (mods.headControlSystem && mods.headControlSystem.needed) {
                    addKeyValue('Head Control System Needed', 'Yes');
                    if (mods.headControlSystem.justification) addMultilineText(`Justification: ${mods.headControlSystem.justification}`, true);
                }
            }

            yPosition += 3;
        }

        // D. Lower Extremities
        if (ms.lowerExtremities) {
            addSubsectionHeader('D. Lower Extremities');

            if (ms.lowerExtremities.tone) {
                if (ms.lowerExtremities.tone.left) addKeyValue('Tone (Left)', ms.lowerExtremities.tone.left);
                if (ms.lowerExtremities.tone.right) addKeyValue('Tone (Right)', ms.lowerExtremities.tone.right);
            }

            if (ms.lowerExtremities.rangeOfMotion) {
                yPosition += 2;
                const rom = ms.lowerExtremities.rangeOfMotion;

                if (rom.hip && (rom.hip.left || rom.hip.right)) {
                    if (rom.hip.left) addKeyValue('Hip ROM (Left)', rom.hip.left);
                    if (rom.hip.right) addKeyValue('Hip ROM (Right)', rom.hip.right);
                }

                if (rom.knee && (rom.knee.left || rom.knee.right)) {
                    if (rom.knee.left) addKeyValue('Knee ROM (Left)', rom.knee.left);
                    if (rom.knee.right) addKeyValue('Knee ROM (Right)', rom.knee.right);
                }

                if (rom.ankle && (rom.ankle.left || rom.ankle.right)) {
                    if (rom.ankle.left) addKeyValue('Ankle ROM (Left)', rom.ankle.left);
                    if (rom.ankle.right) addKeyValue('Ankle ROM (Right)', rom.ankle.right);
                }
            }

            if (ms.lowerExtremities.lowerLegLength && (ms.lowerExtremities.lowerLegLength.left || ms.lowerExtremities.lowerLegLength.right)) {
                yPosition += 2;
                if (ms.lowerExtremities.lowerLegLength.left) addKeyValue('Lower Leg Length (Left)', ms.lowerExtremities.lowerLegLength.left + ' in');
                if (ms.lowerExtremities.lowerLegLength.right) addKeyValue('Lower Leg Length (Right)', ms.lowerExtremities.lowerLegLength.right + ' in');
            }

            if (ms.lowerExtremities.patternsLimitingMovement) {
                yPosition += 2;
                addKeyValue('Patterns Limiting Movement', ms.lowerExtremities.patternsLimitingMovement);
            }

            // Custom Modifications for Lower Extremities
            if (ms.lowerExtremities.customModifications) {
                yPosition += 2;
                const mods = ms.lowerExtremities.customModifications;

                if (mods.medialKneeSupport && mods.medialKneeSupport.needed) {
                    addKeyValue('Medial Knee Support Needed', 'Yes');
                    if (mods.medialKneeSupport.justification) addMultilineText(`Justification: ${mods.medialKneeSupport.justification}`, true);
                }
                if (mods.lateralKneeSupport && mods.lateralKneeSupport.needed) {
                    addKeyValue('Lateral Knee Support Needed', 'Yes');
                    if (mods.lateralKneeSupport.justification) addMultilineText(`Justification: ${mods.lateralKneeSupport.justification}`, true);
                }
                if (mods.footrestsAndStraps && mods.footrestsAndStraps.needed) {
                    addKeyValue('Footrests and Straps Needed', 'Yes');
                    if (mods.footrestsAndStraps.justification) addMultilineText(`Justification: ${mods.footrestsAndStraps.justification}`, true);
                }
            }

            yPosition += 3;
        }

        // E. Upper Extremities
        if (ms.upperExtremities) {
            addSubsectionHeader('E. Upper Extremities');

            if (ms.upperExtremities.tone) {
                if (ms.upperExtremities.tone.left) addKeyValue('Tone (Left)', ms.upperExtremities.tone.left);
                if (ms.upperExtremities.tone.right) addKeyValue('Tone (Right)', ms.upperExtremities.tone.right);
            }

            if (ms.upperExtremities.rangeOfMotion) {
                yPosition += 2;
                const rom = ms.upperExtremities.rangeOfMotion;

                if (rom.shoulder && (rom.shoulder.left || rom.shoulder.right)) {
                    if (rom.shoulder.left) addKeyValue('Shoulder ROM (Left)', rom.shoulder.left);
                    if (rom.shoulder.right) addKeyValue('Shoulder ROM (Right)', rom.shoulder.right);
                }

                if (rom.elbow && (rom.elbow.left || rom.elbow.right)) {
                    if (rom.elbow.left) addKeyValue('Elbow ROM (Left)', rom.elbow.left);
                    if (rom.elbow.right) addKeyValue('Elbow ROM (Right)', rom.elbow.right);
                }

                if (rom.wrist && (rom.wrist.left || rom.wrist.right)) {
                    if (rom.wrist.left) addKeyValue('Wrist ROM (Left)', rom.wrist.left);
                    if (rom.wrist.right) addKeyValue('Wrist ROM (Right)', rom.wrist.right);
                }
            }

            if (ms.upperExtremities.patternsLimitingMovement) {
                yPosition += 2;
                addKeyValue('Patterns Limiting Movement', ms.upperExtremities.patternsLimitingMovement);
            }

            // Custom Modifications for Upper Extremities
            if (ms.upperExtremities.customModifications) {
                yPosition += 2;
                const mods = ms.upperExtremities.customModifications;

                if (mods.upperExtremitySupportSurface && mods.upperExtremitySupportSurface.needed) {
                    addKeyValue('Upper Extremity Support Surface Needed', 'Yes');
                    if (mods.upperExtremitySupportSurface.justification) addMultilineText(`Justification: ${mods.upperExtremitySupportSurface.justification}`, true);
                }
                if (mods.elbowBlocks && mods.elbowBlocks.needed) {
                    addKeyValue('Elbow Blocks Needed', 'Yes');
                    if (mods.elbowBlocks.justification) addMultilineText(`Justification: ${mods.elbowBlocks.justification}`, true);
                }
                if (mods.armRestType && mods.armRestType.needed) {
                    addKeyValue('Special Arm Rest Type Needed', 'Yes');
                    if (mods.armRestType.justification) addMultilineText(`Justification: ${mods.armRestType.justification}`, true);
                }
            }

            yPosition += 3;
        }

        yPosition += 5;
    }

    // ===== SECTION IV: FUNCTIONAL SKILL LEVEL =====
    if (assessment?.functionalSkillLevel) {
        addSectionHeader('SECTION IV: FUNCTIONAL SKILL LEVEL');
        const fsl = assessment.functionalSkillLevel;

        // Sitting
        if (fsl.sitting) {
            addSubsectionHeader('Sitting Ability');
            if (fsl.sitting.floor) addKeyValue('Floor Sitting', fsl.sitting.floor + ' (I=Independent, A=Assisted, D=Dependent)');
            if (fsl.sitting.bench) addKeyValue('Bench Sitting', fsl.sitting.bench + ' (I=Independent, A=Assisted, D=Dependent)');
            yPosition += 3;
        }

        // Transfers
        if (fsl.transfers) {
            addSubsectionHeader('Transfer Ability');
            if (fsl.transfers.level) addKeyValue('Transfer Level', fsl.transfers.level + ' (I=Independent, A=Assisted, D=Dependent)');
            if (fsl.transfers.description) addMultilineText(`Description: ${fsl.transfers.description}`, true);
            yPosition += 3;
        }

        // Self Care
        if (fsl.selfCare) {
            addSubsectionHeader('Self-Care Skills');
            if (fsl.selfCare.feeding) addKeyValue('Feeding', fsl.selfCare.feeding + ' (I=Independent, A=Assisted, D=Dependent)');
            if (fsl.selfCare.dressing) addKeyValue('Dressing', fsl.selfCare.dressing + ' (I=Independent, A=Assisted, D=Dependent)');
            if (fsl.selfCare.hygiene) addKeyValue('Hygiene', fsl.selfCare.hygiene + ' (I=Independent, A=Assisted, D=Dependent)');
            if (fsl.selfCare.toileting) addKeyValue('Toileting', fsl.selfCare.toileting + ' (I=Independent, A=Assisted, D=Dependent)');
            yPosition += 3;
        }

        // Ambulatory Status
        if (fsl.ambulatory) {
            addSubsectionHeader('Ambulatory Status');
            addKeyValue('Ambulatory', formatBoolean(fsl.ambulatory.status));

            if (fsl.ambulatory.conditions) {
                if (fsl.ambulatory.conditions.exercise !== undefined) addKeyValue('  - For Exercise', formatBoolean(fsl.ambulatory.conditions.exercise));
                if (fsl.ambulatory.conditions.household !== undefined) addKeyValue('  - Household Ambulation', formatBoolean(fsl.ambulatory.conditions.household));
                if (fsl.ambulatory.conditions.community !== undefined) addKeyValue('  - Community Ambulation', formatBoolean(fsl.ambulatory.conditions.community));
            }

            if (fsl.ambulatory.assistiveDevice) {
                yPosition += 2;
                addKeyValue('Uses Assistive Device', formatBoolean(fsl.ambulatory.assistiveDevice.used));
                if (fsl.ambulatory.assistiveDevice.description) {
                    addKeyValue('Device Description', fsl.ambulatory.assistiveDevice.description);
                }
            }
            yPosition += 3;
        }

        // Wheelchair Control
        if (fsl.wheelchairControl) {
            addSubsectionHeader('Wheelchair Control');
            if (fsl.wheelchairControl.dependent !== undefined) addKeyValue('Dependent', formatBoolean(fsl.wheelchairControl.dependent));
            if (fsl.wheelchairControl.independent !== undefined) addKeyValue('Independent', formatBoolean(fsl.wheelchairControl.independent));
            if (fsl.wheelchairControl.selfPropelManual !== undefined) addKeyValue('Self-Propel Manual', formatBoolean(fsl.wheelchairControl.selfPropelManual));
            if (fsl.wheelchairControl.selfPropelPower !== undefined) addKeyValue('Self-Propel Power', formatBoolean(fsl.wheelchairControl.selfPropelPower));
            if (fsl.wheelchairControl.distances) addKeyValue('Distances', formatEnum(fsl.wheelchairControl.distances));
            yPosition += 3;
        }

        // Developmental Status
        if (fsl.developmentalStatus && (fsl.developmentalStatus.grossMotor || fsl.developmentalStatus.fineMotor)) {
            addSubsectionHeader('Developmental Status');
            if (fsl.developmentalStatus.grossMotor) addMultilineText(`Gross Motor: ${fsl.developmentalStatus.grossMotor}`, true);
            if (fsl.developmentalStatus.fineMotor) addMultilineText(`Fine Motor: ${fsl.developmentalStatus.fineMotor}`, true);
            yPosition += 3;
        }

        // Equipment Specifications
        if (fsl.equipmentSpecs) {
            addSubsectionHeader('Equipment Specifications');
            const specs = fsl.equipmentSpecs;

            if (specs.frameType) {
                addKeyValue('Frame Type', specs.frameType);
                if (specs.frameJustification) addMultilineText(`Justification: ${specs.frameJustification}`, true);
            }

            if (specs.wheelRimType) {
                yPosition += 2;
                addKeyValue('Wheel Rim Type', specs.wheelRimType);
                if (specs.wheelRimJustification) addMultilineText(`Justification: ${specs.wheelRimJustification}`, true);
            }

            if (specs.wheelType) {
                yPosition += 2;
                addKeyValue('Wheel Type', specs.wheelType);
                if (specs.wheelJustification) addMultilineText(`Justification: ${specs.wheelJustification}`, true);
            }

            if (specs.casterType) {
                yPosition += 2;
                addKeyValue('Caster Type', specs.casterType);
                if (specs.casterJustification) addMultilineText(`Justification: ${specs.casterJustification}`, true);
            }

            if (specs.antiTippers !== undefined) {
                yPosition += 2;
                addKeyValue('Anti-Tippers', formatBoolean(specs.antiTippers));
                if (specs.antiTipperJustification) addMultilineText(`Justification: ${specs.antiTipperJustification}`, true);
            }

            if (specs.transitOption !== undefined) {
                yPosition += 2;
                addKeyValue('Transit Option', formatBoolean(specs.transitOption));
                if (specs.transitJustification) addMultilineText(`Justification: ${specs.transitJustification}`, true);
            }

            if (specs.extensionHandles !== undefined) {
                yPosition += 2;
                addKeyValue('Extension Handles', formatBoolean(specs.extensionHandles));
                if (specs.extensionHandleJustification) addMultilineText(`Justification: ${specs.extensionHandleJustification}`, true);
            }

            if (specs.otherEquipment) {
                yPosition += 2;
                addMultilineText(`Other Equipment: ${specs.otherEquipment}`, true);
            }
        }

        yPosition += 5;
    }

    // ===== SECTION V: POWER MOBILITY STATUS =====
    if (assessment?.powerMobilityStatus) {
        addSectionHeader('SECTION V: POWER MOBILITY ASSESSMENT');
        const pms = assessment.powerMobilityStatus;

        // Current Mobility
        if (pms.currentMobility) {
            addSubsectionHeader('Current Mobility Status');
            if (pms.currentMobility.primaryMobility) addKeyValue('Primary Mobility', formatEnum(pms.currentMobility.primaryMobility));
            if (pms.currentMobility.independenceLevel) addKeyValue('Independence Level', formatEnum(pms.currentMobility.independenceLevel));
            if (pms.currentMobility.mobilityHistory) addMultilineText(`Mobility History: ${pms.currentMobility.mobilityHistory}`, true);
            if (pms.currentMobility.currentLimitations) addMultilineText(`Current Limitations: ${pms.currentMobility.currentLimitations}`, true);

            if (pms.currentMobility.fallRisk && pms.currentMobility.fallRisk.assessed) {
                yPosition += 2;
                addKeyValue('Fall Risk Assessed', 'Yes');
                if (pms.currentMobility.fallRisk.level) addKeyValue('Fall Risk Level', formatEnum(pms.currentMobility.fallRisk.level));
                if (pms.currentMobility.fallRisk.precautions) addMultilineText(`Precautions: ${pms.currentMobility.fallRisk.precautions}`, true);
            }

            yPosition += 3;
        }

        // Physical Assessment
        if (pms.physicalAssessment) {
            addSubsectionHeader('Physical Assessment');
            const pa = pms.physicalAssessment;

            if (pa.upperExtremityFunction) {
                if (pa.upperExtremityFunction.dominantHand) {
                    addKeyValue('Dominant Hand', formatEnum(pa.upperExtremityFunction.dominantHand));
                }

                if (pa.upperExtremityFunction.strengthGrip) {
                    yPosition += 2;
                    if (pa.upperExtremityFunction.strengthGrip.left) addKeyValue('Grip Strength (Left)', pa.upperExtremityFunction.strengthGrip.left);
                    if (pa.upperExtremityFunction.strengthGrip.right) addKeyValue('Grip Strength (Right)', pa.upperExtremityFunction.strengthGrip.right);
                }

                if (pa.upperExtremityFunction.coordination) {
                    yPosition += 2;
                    addKeyValue('Coordination', pa.upperExtremityFunction.coordination);
                }

                if (pa.upperExtremityFunction.tremor && pa.upperExtremityFunction.tremor.present) {
                    yPosition += 2;
                    addKeyValue('Tremor Present', 'Yes');
                    if (pa.upperExtremityFunction.tremor.severity) addKeyValue('Severity', formatEnum(pa.upperExtremityFunction.tremor.severity));
                    if (pa.upperExtremityFunction.tremor.affectedAreas && pa.upperExtremityFunction.tremor.affectedAreas.length > 0) {
                        addKeyValue('Affected Areas', pa.upperExtremityFunction.tremor.affectedAreas.join(', '));
                    }
                }
            }

            if (pa.lowerExtremityFunction) {
                yPosition += 2;
                if (pa.lowerExtremityFunction.weightBearing) addKeyValue('Weight Bearing', pa.lowerExtremityFunction.weightBearing);
                if (pa.lowerExtremityFunction.transfers) addKeyValue('Transfers', pa.lowerExtremityFunction.transfers);
                if (pa.lowerExtremityFunction.balance) {
                    if (pa.lowerExtremityFunction.balance.sitting) addKeyValue('Sitting Balance', pa.lowerExtremityFunction.balance.sitting);
                    if (pa.lowerExtremityFunction.balance.standing) addKeyValue('Standing Balance', pa.lowerExtremityFunction.balance.standing);
                }
            }

            if (pa.endurance) {
                yPosition += 2;
                if (pa.endurance.level) addKeyValue('Endurance Level', formatEnum(pa.endurance.level));
                if (pa.endurance.fatigueFactors) addMultilineText(`Fatigue Factors: ${pa.endurance.fatigueFactors}`, true);
            }

            yPosition += 3;
        }

        // Cognitive Assessment
        if (pms.cognitiveAssessment) {
            addSubsectionHeader('Cognitive Assessment');
            const ca = pms.cognitiveAssessment;

            if (ca.cognitiveFunction) {
                if (ca.cognitiveFunction.attention) addKeyValue('Attention', ca.cognitiveFunction.attention);
                if (ca.cognitiveFunction.memory) addKeyValue('Memory', ca.cognitiveFunction.memory);
                if (ca.cognitiveFunction.problemSolving) addKeyValue('Problem Solving', ca.cognitiveFunction.problemSolving);
                if (ca.cognitiveFunction.executiveFunction) addKeyValue('Executive Function', ca.cognitiveFunction.executiveFunction);
                if (ca.cognitiveFunction.overallScore) addKeyValue('Overall Score', ca.cognitiveFunction.overallScore);
            }

            if (ca.safetyAwareness) {
                yPosition += 2;
                if (ca.safetyAwareness.level) addKeyValue('Safety Awareness Level', formatEnum(ca.safetyAwareness.level));
                if (ca.safetyAwareness.riskAssessment) addMultilineText(`Risk Assessment: ${ca.safetyAwareness.riskAssessment}`, true);
                if (ca.safetyAwareness.judgmentCapacity) addMultilineText(`Judgment Capacity: ${ca.safetyAwareness.judgmentCapacity}`, true);
            }

            if (ca.learningCapacity) {
                yPosition += 2;
                if (ca.learningCapacity.instructionFollowing) addMultilineText(`Instruction Following: ${ca.learningCapacity.instructionFollowing}`, true);
                if (ca.learningCapacity.retentionAbility) addMultilineText(`Retention Ability: ${ca.learningCapacity.retentionAbility}`, true);
                if (ca.learningCapacity.adaptationSkills) addMultilineText(`Adaptation Skills: ${ca.learningCapacity.adaptationSkills}`, true);
            }

            if (ca.perceptualSkills) {
                yPosition += 2;
                if (ca.perceptualSkills.spatialAwareness) addKeyValue('Spatial Awareness', ca.perceptualSkills.spatialAwareness);
                if (ca.perceptualSkills.depthPerception) addKeyValue('Depth Perception', ca.perceptualSkills.depthPerception);
                if (ca.perceptualSkills.bodyScheme) addKeyValue('Body Scheme', ca.perceptualSkills.bodyScheme);
            }

            yPosition += 3;
        }

        // Vision Assessment
        if (pms.visionAssessment) {
            addSubsectionHeader('Vision Assessment');
            const va = pms.visionAssessment;

            if (va.visualAcuity) {
                if (va.visualAcuity.distance) addKeyValue('Distance Vision', va.visualAcuity.distance);
                if (va.visualAcuity.near) addKeyValue('Near Vision', va.visualAcuity.near);
                if (va.visualAcuity.corrected !== undefined) addKeyValue('Vision Corrected', formatBoolean(va.visualAcuity.corrected));
            }

            if (va.visualField) {
                yPosition += 2;
                if (va.visualField.status) addKeyValue('Visual Field Status', formatEnum(va.visualField.status));
                if (va.visualField.deficits) addKeyValue('Visual Field Deficits', va.visualField.deficits);
            }

            if (va.eyeMovements) {
                yPosition += 2;
                if (va.eyeMovements.tracking) addKeyValue('Eye Tracking', va.eyeMovements.tracking);
                if (va.eyeMovements.saccades) addKeyValue('Saccades', va.eyeMovements.saccades);
                if (va.eyeMovements.convergence) addKeyValue('Convergence', va.eyeMovements.convergence);
            }

            if (va.visualPerception) {
                yPosition += 2;
                if (va.visualPerception.formConstancy) addKeyValue('Form Constancy', va.visualPerception.formConstancy);
                if (va.visualPerception.figureGround) addKeyValue('Figure Ground', va.visualPerception.figureGround);
                if (va.visualPerception.visualMotor) addKeyValue('Visual Motor', va.visualPerception.visualMotor);
            }

            yPosition += 3;
        }

        // Access Assessment
        if (pms.accessAssessment && pms.accessAssessment.trialMethods) {
            addSubsectionHeader('Access Method Trials');
            const trials = pms.accessAssessment.trialMethods;

            const trialData = [];
            Object.keys(trials).forEach(method => {
                if (trials[method].tried) {
                    const methodName = formatEnum(method);
                    const performance = formatEnum(trials[method].performance);
                    const notes = trials[method].notes || 'N/A';
                    trialData.push([methodName, performance, notes]);
                }
            });

            if (trialData.length > 0) {
                autoTable(doc, {
                    startY: yPosition,
                    head: [['Access Method', 'Performance', 'Notes']],
                    body: trialData,
                    theme: 'striped',
                    headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                    styles: { fontSize: 9, cellPadding: 2 },
                    columnStyles: {
                        0: { cellWidth: 50 },
                        1: { cellWidth: 35 },
                        2: { cellWidth: 85 }
                    },
                    margin: { left: leftMargin, right: rightMargin }
                });
                yPosition = doc.lastAutoTable.finalY + 8;
            }

            if (pms.accessAssessment.recommendedAccess) {
                addSubsectionHeader('Recommended Access Method');
                const rec = pms.accessAssessment.recommendedAccess;
                if (rec.primary) addKeyValue('Primary Access', formatEnum(rec.primary));
                if (rec.backup) addKeyValue('Backup Access', formatEnum(rec.backup));
                if (rec.mounting) addKeyValue('Mounting', rec.mounting);
                if (rec.position) addKeyValue('Position', rec.position);
                yPosition += 3;
            }
        }

        // Environmental Assessment
        if (pms.environmentalAssessment) {
            addSubsectionHeader('Environmental Assessment');
            const ea = pms.environmentalAssessment;

            if (ea.homeEnvironment) {
                const home = ea.homeEnvironment;
                if (home.entryways) addMultilineText(`Entryways: ${home.entryways}`, true);
                if (home.doorways) addMultilineText(`Doorways: ${home.doorways}`, true);
                if (home.flooring) addMultilineText(`Flooring: ${home.flooring}`, true);
                if (home.furniture) addMultilineText(`Furniture: ${home.furniture}`, true);
                if (home.bathroom) addMultilineText(`Bathroom: ${home.bathroom}`, true);
                if (home.bedroom) addMultilineText(`Bedroom: ${home.bedroom}`, true);
            }

            if (ea.communityEnvironment) {
                yPosition += 2;
                const comm = ea.communityEnvironment;
                if (comm.transportation) addMultilineText(`Transportation: ${comm.transportation}`, true);
                if (comm.publicSpaces) addMultilineText(`Public Spaces: ${comm.publicSpaces}`, true);
                if (comm.workplace) addMultilineText(`Workplace: ${comm.workplace}`, true);
                if (comm.recreation) addMultilineText(`Recreation: ${comm.recreation}`, true);
            }

            if (ea.barriers) {
                yPosition += 2;
                if (ea.barriers.physical && ea.barriers.physical.length > 0) {
                    addKeyValue('Physical Barriers', ea.barriers.physical.map(formatEnum).join(', '));
                }
                if (ea.barriers.attitudinal && ea.barriers.attitudinal.length > 0) {
                    addKeyValue('Attitudinal Barriers', ea.barriers.attitudinal.map(formatEnum).join(', '));
                }
                if (ea.barriers.financial && ea.barriers.financial.length > 0) {
                    addKeyValue('Financial Barriers', ea.barriers.financial.map(formatEnum).join(', '));
                }
            }

            yPosition += 3;
        }

        // Training Needs
        if (pms.trainingNeeds) {
            addSubsectionHeader('Training Needs Assessment');
            const tn = pms.trainingNeeds;

            const basicSkills = [];
            if (tn.basicSkills) {
                if (tn.basicSkills.powerOnOff) basicSkills.push('Power On/Off');
                if (tn.basicSkills.directionControl) basicSkills.push('Direction Control');
                if (tn.basicSkills.speedControl) basicSkills.push('Speed Control');
                if (tn.basicSkills.stopping) basicSkills.push('Stopping');
                if (tn.basicSkills.maneuvering) basicSkills.push('Maneuvering');
            }
            if (basicSkills.length > 0) {
                addKeyValue('Basic Skills Needed', basicSkills.join(', '));
            }

            const advancedSkills = [];
            if (tn.advancedSkills) {
                if (tn.advancedSkills.outdoorNavigation) advancedSkills.push('Outdoor Navigation');
                if (tn.advancedSkills.elevatorUse) advancedSkills.push('Elevator Use');
                if (tn.advancedSkills.rampNavigation) advancedSkills.push('Ramp Navigation');
                if (tn.advancedSkills.transferSkills) advancedSkills.push('Transfer Skills');
                if (tn.advancedSkills.troubleshooting) advancedSkills.push('Troubleshooting');
            }
            if (advancedSkills.length > 0) {
                yPosition += 2;
                addKeyValue('Advanced Skills Needed', advancedSkills.join(', '));
            }

            const safetyTraining = [];
            if (tn.safetyTraining) {
                if (tn.safetyTraining.collisionAvoidance) safetyTraining.push('Collision Avoidance');
                if (tn.safetyTraining.weatherConsiderations) safetyTraining.push('Weather Considerations');
                if (tn.safetyTraining.emergencyProcedures) safetyTraining.push('Emergency Procedures');
                if (tn.safetyTraining.maintenanceBasics) safetyTraining.push('Maintenance Basics');
            }
            if (safetyTraining.length > 0) {
                yPosition += 2;
                addKeyValue('Safety Training Needed', safetyTraining.join(', '));
            }

            if (tn.caregiverTraining && tn.caregiverTraining.needed) {
                yPosition += 2;
                addKeyValue('Caregiver Training Needed', 'Yes');
                if (tn.caregiverTraining.areas && tn.caregiverTraining.areas.length > 0) {
                    addKeyValue('Training Areas', tn.caregiverTraining.areas.map(formatEnum).join(', '));
                }
            }

            yPosition += 3;
        }

        // Equipment Recommendations
        if (pms.equipmentRecommendations) {
            addSubsectionHeader('Equipment Recommendations');
            const er = pms.equipmentRecommendations;

            if (er.chairType) addKeyValue('Chair Type', formatEnum(er.chairType));
            if (er.driveConfiguration) addKeyValue('Drive Configuration', formatEnum(er.driveConfiguration));
            if (er.seatingSystem) addMultilineText(`Seating System: ${er.seatingSystem}`, true);

            if (er.electronics) {
                yPosition += 2;
                const electronics = [];
                if (er.electronics.programmableController) electronics.push('Programmable Controller');
                if (er.electronics.powerSeating) electronics.push('Power Seating');
                if (er.electronics.lights) electronics.push('Lights');
                if (er.electronics.horn) electronics.push('Horn');
                if (er.electronics.speedSettings) electronics.push('Speed Settings');
                if (electronics.length > 0) {
                    addKeyValue('Electronics', electronics.join(', '));
                }
            }

            if (er.accessories) {
                yPosition += 2;
                const accessories = [];
                if (er.accessories.cupHolder) accessories.push('Cup Holder');
                if (er.accessories.bagHolder) accessories.push('Bag Holder');
                if (er.accessories.weatherProtection) accessories.push('Weather Protection');
                if (er.accessories.antiTip) accessories.push('Anti-Tip');
                if (er.accessories.rearViewMirror) accessories.push('Rear View Mirror');
                if (accessories.length > 0) {
                    addKeyValue('Accessories', accessories.join(', '));
                }
            }

            if (er.funding) {
                yPosition += 2;
                if (er.funding.primarySource) addKeyValue('Primary Funding Source', formatEnum(er.funding.primarySource));
                if (er.funding.secondarySource) addKeyValue('Secondary Funding Source', er.funding.secondarySource);
                if (er.funding.timeline) addKeyValue('Funding Timeline', er.funding.timeline);
                if (er.funding.estimatedCost) addKeyValue('Estimated Cost', er.funding.estimatedCost);
                if (er.funding.barriers) addMultilineText(`Funding Barriers: ${er.funding.barriers}`, true);
            }

            yPosition += 3;
        }

        // Legacy Fields
        if (pms.clinicalRecommendations) {
            addSubsectionHeader('Clinical Recommendations');
            addMultilineText(pms.clinicalRecommendations, true);
            yPosition += 3;
        }

        if (pms.environmentalConsiderations) {
            addSubsectionHeader('Environmental Considerations');
            addMultilineText(pms.environmentalConsiderations, true);
            yPosition += 3;
        }

        if (pms.trainingRequirements) {
            addSubsectionHeader('Training Requirements');
            addMultilineText(pms.trainingRequirements, true);
            yPosition += 3;
        }

        yPosition += 5;
    }

    // ===== SECTION VI: SEATING MEASUREMENTS =====
    if (assessment?.seatingMeasurements) {
        addSectionHeader('SECTION VI: SEATING MEASUREMENTS');
        const sm = assessment.seatingMeasurements;

        const unit = sm.measurementUnit || 'inches';

        // Measurement conditions
        if (sm.measuredWithBraces !== undefined || sm.measuredWithShoes !== undefined || sm.measuredWithJacket !== undefined) {
            addSubsectionHeader('Measurement Conditions');
            if (sm.measuredWithBraces !== undefined) addKeyValue('Measured With Braces', formatBoolean(sm.measuredWithBraces));
            if (sm.measuredWithShoes !== undefined) addKeyValue('Measured With Shoes', formatBoolean(sm.measuredWithShoes));
            if (sm.measuredWithJacket !== undefined) addKeyValue('Measured With Jacket', formatBoolean(sm.measuredWithJacket));
            yPosition += 3;
        }

        // Basic measurements
        if (sm.height || sm.weight) {
            addSubsectionHeader('Basic Measurements');
            if (sm.height) addKeyValue('Height', `${sm.height} ${unit}`);
            if (sm.weight) addKeyValue('Weight', `${sm.weight} lbs`);
            yPosition += 3;
        }

        // Create measurements table for bilateral measurements
        const bilateralMeasurements = [
            { name: 'Hip to Popliteal Fossa', data: sm.behindHipsToPoplitealFossa },
            { name: 'Popliteal Fossa to Heel', data: sm.poplitealFossaToHeel },
            { name: 'Knee Flexion Angle', data: sm.kneeFlexionAngle, unit: '°' },
            { name: 'Sitting Surface to Axilla', data: sm.sittingSurfaceToAxilla },
            { name: 'Sitting Surface to Shoulder', data: sm.sittingSurfaceToShoulder },
            { name: 'Sitting Surface to Lateral Support', data: sm.sittingSurfaceToLateralSupport },
            { name: 'Sitting Surface to Hanging Elbow', data: sm.sittingSurfaceToHangingElbow },
            { name: 'Depth of Trunk', data: sm.depthOfTrunk },
            { name: 'Heel to Toe', data: sm.heelToToe }
        ];

        const bilateralData = [];
        bilateralMeasurements.forEach(measurement => {
            if (measurement.data && (measurement.data.left || measurement.data.right)) {
                const measureUnit = measurement.unit || unit;
                bilateralData.push([
                    measurement.name,
                    measurement.data.left ? `${measurement.data.left} ${measureUnit}` : 'N/A',
                    measurement.data.right ? `${measurement.data.right} ${measureUnit}` : 'N/A'
                ]);
            }
        });

        if (bilateralData.length > 0) {
            addSubsectionHeader('Bilateral Measurements');
            autoTable(doc, {
                startY: yPosition,
                head: [['Measurement', 'Left', 'Right']],
                body: bilateralData,
                theme: 'striped',
                headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                styles: { fontSize: 9, cellPadding: 2 },
                columnStyles: {
                    0: { cellWidth: 100 },
                    1: { cellWidth: 35 },
                    2: { cellWidth: 35 }
                },
                margin: { left: leftMargin, right: rightMargin }
            });
            yPosition = doc.lastAutoTable.finalY + 8;
        }

        // Unilateral measurements
        const unilateralMeasurements = [
            { name: 'Sitting Surface to Occiput', value: sm.sittingSurfaceToOcciput },
            { name: 'Sitting Surface to Crown of Head', value: sm.sittingSurfaceToCrownOfHead },
            { name: 'Width Across Shoulders', value: sm.widthAcrossShoulders },
            { name: 'Width Across Trunk', value: sm.widthAcrossTrunk },
            { name: 'Width Across Hips', value: sm.widthAcrossHips },
            { name: 'Width Across Thighs', value: sm.widthAcrossThighs },
            { name: 'Seat Belt Girth', value: sm.seatBeltGirth },
            { name: 'Head Circumference', value: sm.headCircumference },
            { name: 'Neck Circumference', value: sm.neckCircumference }
        ];

        const unilateralData = [];
        unilateralMeasurements.forEach(measurement => {
            if (measurement.value) {
                unilateralData.push([measurement.name, `${measurement.value} ${unit}`]);
            }
        });

        if (unilateralData.length > 0) {
            addSubsectionHeader('Unilateral Measurements');
            autoTable(doc, {
                startY: yPosition,
                head: [['Measurement', 'Value']],
                body: unilateralData,
                theme: 'striped',
                headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                styles: { fontSize: 9, cellPadding: 2 },
                columnStyles: {
                    0: { cellWidth: 120 },
                    1: { cellWidth: 50 }
                },
                margin: { left: leftMargin, right: rightMargin }
            });
            yPosition = doc.lastAutoTable.finalY + 8;
        }

        if (sm.measurementNotes) {
            addSubsectionHeader('Measurement Notes');
            addMultilineText(sm.measurementNotes, true);
        }

        if (sm.measuredBy) {
            yPosition += 2;
            addKeyValue('Measured By', sm.measuredBy);
        }

        if (sm.measurementDate) {
            addKeyValue('Measurement Date', formatDate(sm.measurementDate));
        }

        yPosition += 5;
    }

    // ===== SECTION VII: RECOMMENDATIONS =====
    if (assessment?.recommendations) {
        addSectionHeader('SECTION VII: RECOMMENDATIONS');
        const rec = assessment.recommendations;

        // Frames Considered
        if (rec.framesConsidered && rec.framesConsidered.length > 0) {
            addSubsectionHeader('Frames Considered');
            const frameData = rec.framesConsidered.map(frame => [
                frame.basicFrame || 'N/A',
                frame.approximateCost ? `$${frame.approximateCost}` : 'N/A',
                frame.notes || 'N/A'
            ]);

            autoTable(doc, {
                startY: yPosition,
                head: [['Frame', 'Approximate Cost', 'Notes']],
                body: frameData,
                theme: 'striped',
                headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                styles: { fontSize: 9, cellPadding: 2 },
                columnStyles: {
                    0: { cellWidth: 60 },
                    1: { cellWidth: 40 },
                    2: { cellWidth: 70 }
                },
                margin: { left: leftMargin, right: rightMargin }
            });
            yPosition = doc.lastAutoTable.finalY + 8;
        }

        // Recommended Frame
        if (rec.recommendedFrame) {
            addSubsectionHeader('Recommended Wheelchair Specifications');
            const rf = rec.recommendedFrame;

            if (rf.style) addKeyValue('Frame Style', formatEnum(rf.style));
            if (rf.seatWidth) addKeyValue('Seat Width', rf.seatWidth);
            if (rf.seatDepth) addKeyValue('Seat Depth', rf.seatDepth);
            if (rf.backHeight) addKeyValue('Back Height', rf.backHeight);

            yPosition += 2;
            if (rf.armRests) addKeyValue('Arm Rests', formatEnum(rf.armRests));
            if (rf.footrestHangers) addKeyValue('Footrest Hangers', formatEnum(rf.footrestHangers));
            if (rf.footplates) addKeyValue('Footplates', formatEnum(rf.footplates));

            yPosition += 2;
            if (rf.rearWheels) addKeyValue('Rear Wheels', formatEnum(rf.rearWheels));
            if (rf.frontCasters) addKeyValue('Front Casters', formatEnum(rf.frontCasters));
            if (rf.brakes) addKeyValue('Brakes', formatEnum(rf.brakes));
            if (rf.brakeExtensions) addKeyValue('Brake Extensions', rf.brakeExtensions);

            yPosition += 2;
            if (rf.tiltInSpace) addKeyValue('Tilt-in-Space', formatEnum(rf.tiltInSpace));
            if (rf.recline) addKeyValue('Recline', formatEnum(rf.recline));
            if (rf.antiTippers !== undefined) addKeyValue('Anti-Tippers', formatBoolean(rf.antiTippers));
            if (rf.transitOption !== undefined) addKeyValue('Transit Option', formatBoolean(rf.transitOption));
            if (rf.extensionHandles !== undefined) addKeyValue('Extension Handles', formatBoolean(rf.extensionHandles));

            if (rf.powerChair) {
                yPosition += 2;
                addKeyValue('Power Chair', 'Yes');
                if (rf.batteryType) addKeyValue('Battery Type', formatEnum(rf.batteryType));
                if (rf.joystickMount) addKeyValue('Joystick Mount', formatEnum(rf.joystickMount));
                if (rf.joystickHandle) addKeyValue('Joystick Handle', formatEnum(rf.joystickHandle));
                if (rf.programmableBy) addKeyValue('Programmable By', formatEnum(rf.programmableBy));
                if (rf.computerAACMount) addKeyValue('Computer/AAC Mount', rf.computerAACMount);
            }

            yPosition += 3;
        }

        // Custom Modifications
        if (rec.customModifications) {
            addSubsectionHeader('Custom Modifications');
            const mods = rec.customModifications;

            if (mods.solidSeat && (mods.solidSeat.type || mods.solidSeat.removable || mods.solidSeat.fixed)) {
                addKeyValue('Solid Seat', mods.solidSeat.type ? formatEnum(mods.solidSeat.type) : (mods.solidSeat.removable ? 'Removable' : 'Fixed'));
                if (mods.solidSeat.justification) addMultilineText(`Justification: ${mods.solidSeat.justification}`, true);
            }

            if (mods.solidBack && (mods.solidBack.type || mods.solidBack.removable || mods.solidBack.fixed)) {
                yPosition += 2;
                addKeyValue('Solid Back', mods.solidBack.type ? formatEnum(mods.solidBack.type) : (mods.solidBack.removable ? 'Removable' : 'Fixed'));
                if (mods.solidBack.justification) addMultilineText(`Justification: ${mods.solidBack.justification}`, true);
            }

            if (mods.lateralTrunkSupports && mods.lateralTrunkSupports.needed) {
                yPosition += 2;
                addKeyValue('Lateral Trunk Supports', 'Needed');
                if (mods.lateralTrunkSupports.type) addKeyValue('Type', formatEnum(mods.lateralTrunkSupports.type));
                if (mods.lateralTrunkSupports.padSize) addKeyValue('Pad Size', mods.lateralTrunkSupports.padSize);
                if (mods.lateralTrunkSupports.style) addKeyValue('Style', formatEnum(mods.lateralTrunkSupports.style));
                if (mods.lateralTrunkSupports.justification) addMultilineText(`Justification: ${mods.lateralTrunkSupports.justification}`, true);
            }

            if (mods.headSupport && mods.headSupport.needed) {
                yPosition += 2;
                addKeyValue('Head Support', 'Needed');
                if (mods.headSupport.type) addKeyValue('Type', formatEnum(mods.headSupport.type));
                if (mods.headSupport.style) addKeyValue('Style', formatEnum(mods.headSupport.style));
                if (mods.headSupport.justification) addMultilineText(`Justification: ${mods.headSupport.justification}`, true);
            }

            if (mods.tiltInSpace && mods.tiltInSpace.needed) {
                yPosition += 2;
                addKeyValue('Tilt-in-Space', 'Needed');
                if (mods.tiltInSpace.range) addKeyValue('Range', mods.tiltInSpace.range);
                if (mods.tiltInSpace.type) addKeyValue('Type', formatEnum(mods.tiltInSpace.type));
                if (mods.tiltInSpace.justification) addMultilineText(`Justification: ${mods.tiltInSpace.justification}`, true);
            }

            if (mods.recline && mods.recline.needed) {
                yPosition += 2;
                addKeyValue('Recline', 'Needed');
                if (mods.recline.range) addKeyValue('Range', mods.recline.range);
                if (mods.recline.type) addKeyValue('Type', formatEnum(mods.recline.type));
                if (mods.recline.justification) addMultilineText(`Justification: ${mods.recline.justification}`, true);
            }

            yPosition += 3;
        }

        // Seating System
        if (rec.seatingSystem) {
            addSubsectionHeader('Seating System');
            const ss = rec.seatingSystem;

            if (ss.cushionType) addKeyValue('Cushion Type', ss.cushionType);
            if (ss.cushionMaterial) addKeyValue('Cushion Material', ss.cushionMaterial);
            if (ss.backSupportType) addKeyValue('Back Support Type', ss.backSupportType);
            if (ss.backSupportMaterial) addKeyValue('Back Support Material', ss.backSupportMaterial);

            yPosition += 2;
            if (ss.lateralSupports !== undefined) addKeyValue('Lateral Supports', formatBoolean(ss.lateralSupports));
            if (ss.headSupport !== undefined) addKeyValue('Head Support', formatBoolean(ss.headSupport));

            if (ss.positioning) {
                yPosition += 2;
                if (ss.positioning.pelvicBelt !== undefined) addKeyValue('Pelvic Belt', formatBoolean(ss.positioning.pelvicBelt));
                if (ss.positioning.chestHarness !== undefined) addKeyValue('Chest Harness', formatBoolean(ss.positioning.chestHarness));
                if (ss.positioning.lateralHipSupports !== undefined) addKeyValue('Lateral Hip Supports', formatBoolean(ss.positioning.lateralHipSupports));
            }

            if (ss.notes) {
                yPosition += 2;
                addMultilineText(`Notes: ${ss.notes}`, true);
            }

            yPosition += 3;
        }

        // Accessories
        if (rec.accessories) {
            addSubsectionHeader('Recommended Accessories');
            const acc = rec.accessories;

            const mobilityAccessories = [];
            if (acc.mobility) {
                if (acc.mobility.antiTippers) mobilityAccessories.push('Anti-Tippers');
                if (acc.mobility.wheelLocks) mobilityAccessories.push('Wheel Locks');
                if (acc.mobility.gradeAids) mobilityAccessories.push('Grade Aids');
                if (acc.mobility.curb) mobilityAccessories.push('Curb Climbers');
            }
            if (mobilityAccessories.length > 0) {
                addKeyValue('Mobility Accessories', mobilityAccessories.join(', '));
            }

            const positioningAccessories = [];
            if (acc.positioning) {
                if (acc.positioning.lapTray) positioningAccessories.push('Lap Tray');
                if (acc.positioning.cupHolder) positioningAccessories.push('Cup Holder');
                if (acc.positioning.bagHolder) positioningAccessories.push('Bag Holder');
                if (acc.positioning.umbrella) positioningAccessories.push('Umbrella');
            }
            if (positioningAccessories.length > 0) {
                yPosition += 2;
                addKeyValue('Positioning Accessories', positioningAccessories.join(', '));
            }

            const comfortAccessories = [];
            if (acc.comfort) {
                if (acc.comfort.armrestPads) comfortAccessories.push('Armrest Pads');
                if (acc.comfort.calfPads) comfortAccessories.push('Calf Pads');
                if (acc.comfort.seatCushion) comfortAccessories.push('Seat Cushion');
                if (acc.comfort.backCushion) comfortAccessories.push('Back Cushion');
            }
            if (comfortAccessories.length > 0) {
                yPosition += 2;
                addKeyValue('Comfort Accessories', comfortAccessories.join(', '));
            }

            const safetyAccessories = [];
            if (acc.safety) {
                if (acc.safety.seatBelt) safetyAccessories.push('Seat Belt');
                if (acc.safety.reflectors) safetyAccessories.push('Reflectors');
                if (acc.safety.lights) safetyAccessories.push('Lights');
                if (acc.safety.horn) safetyAccessories.push('Horn');
            }
            if (safetyAccessories.length > 0) {
                yPosition += 2;
                addKeyValue('Safety Accessories', safetyAccessories.join(', '));
            }

            if (acc.customAccessories) {
                yPosition += 2;
                addMultilineText(`Custom Accessories: ${acc.customAccessories}`, true);
            }

            if (acc.installationNotes) {
                addMultilineText(`Installation Notes: ${acc.installationNotes}`, true);
            }

            yPosition += 3;
        }

        // Funding Analysis
        if (rec.fundingAnalysis) {
            addSubsectionHeader('Funding Analysis');
            const fa = rec.fundingAnalysis;

            if (fa.totalEstimatedCost) addKeyValue('Total Estimated Cost', fa.totalEstimatedCost);

            if (fa.primaryInsurance) {
                yPosition += 2;
                if (fa.primaryInsurance.provider) addKeyValue('Primary Insurance', formatEnum(fa.primaryInsurance.provider));
                if (fa.primaryInsurance.coverage) addKeyValue('Coverage', fa.primaryInsurance.coverage);
                if (fa.primaryInsurance.deductible) addKeyValue('Deductible', fa.primaryInsurance.deductible);
                if (fa.primaryInsurance.copay) addKeyValue('Copay', fa.primaryInsurance.copay);
                if (fa.primaryInsurance.priorAuthRequired !== undefined) addKeyValue('Prior Auth Required', formatBoolean(fa.primaryInsurance.priorAuthRequired));
            }

            if (fa.secondaryInsurance && fa.secondaryInsurance.provider) {
                yPosition += 2;
                addKeyValue('Secondary Insurance', fa.secondaryInsurance.provider);
                if (fa.secondaryInsurance.coverage) addKeyValue('Coverage', fa.secondaryInsurance.coverage);
                if (fa.secondaryInsurance.deductible) addKeyValue('Deductible', fa.secondaryInsurance.deductible);
                if (fa.secondaryInsurance.copay) addKeyValue('Copay', fa.secondaryInsurance.copay);
            }

            if (fa.alternativeFunding && (fa.alternativeFunding.sources || fa.alternativeFunding.notes)) {
                yPosition += 2;
                if (fa.alternativeFunding.sources && fa.alternativeFunding.sources.length > 0) {
                    addKeyValue('Alternative Funding Sources', fa.alternativeFunding.sources.join(', '));
                }
                if (fa.alternativeFunding.notes) {
                    addMultilineText(`Notes: ${fa.alternativeFunding.notes}`, true);
                }
            }

            if (fa.timeline) {
                yPosition += 2;
                if (fa.timeline.orderProcessing) addKeyValue('Order Processing Timeline', fa.timeline.orderProcessing);
                if (fa.timeline.manufacturing) addKeyValue('Manufacturing Timeline', fa.timeline.manufacturing);
                if (fa.timeline.delivery) addKeyValue('Delivery Timeline', fa.timeline.delivery);
                if (fa.timeline.totalEstimated) addKeyValue('Total Estimated Timeline', fa.timeline.totalEstimated);
            }

            if (fa.costJustification) {
                yPosition += 2;
                addMultilineText(`Cost Justification: ${fa.costJustification}`, true);
            }

            yPosition += 3;
        }

        // Additional Information
        if (rec.additionalModifications) {
            addSubsectionHeader('Additional Modifications');
            addMultilineText(rec.additionalModifications, true);
            yPosition += 3;
        }

        if (rec.clinicalJustification) {
            addSubsectionHeader('Clinical Justification');
            addMultilineText(rec.clinicalJustification, true);
            yPosition += 3;
        }

        if (rec.deliveryInstructions) {
            addSubsectionHeader('Delivery Instructions');
            addMultilineText(rec.deliveryInstructions, true);
            yPosition += 3;
        }

        yPosition += 5;
    }

    // ===== COMPLETED MODULES SUMMARY =====
    if (assessment?.completedModules && assessment.completedModules.length > 0) {
        addSectionHeader('COMPLETED MODULES SUMMARY');

        const tableData = [];
        assessment.completedModules.forEach((module) => {
            const moduleConfig = assessmentModules.find(m => m.id === module.moduleId);
            const moduleName = moduleConfig?.title || module.moduleId;

            tableData.push([
                moduleName,
                formatDate(module.completedAt),
                module.completionPercentage ? `${module.completionPercentage}%` : '100%'
            ]);
        });

        autoTable(doc, {
            startY: yPosition,
            head: [['Module', 'Completed Date', 'Progress']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 9, cellPadding: 3 },
            columnStyles: {
                0: { cellWidth: 70 },
                1: { cellWidth: 40 },
                2: { cellWidth: 25 }
            },
            margin: { left: leftMargin, right: rightMargin }
        });

        yPosition = doc.lastAutoTable.finalY + 10;
    }

    // ===== DEVICE MAPPINGS =====
    if (deviceMappings && deviceMappings.length > 0) {
        addSectionHeader('DEVICE MAPPINGS');

        deviceMappings.forEach((mapping, index) => {
            checkPageBreak(50);

            doc.setFontSize(11);
            doc.setFont('helvetica', 'bold');
            doc.text(`Mapping ${index + 1}: ${mapping.mappingName || 'Unnamed Mapping'}`, leftMargin, yPosition);
            yPosition += 7;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);

            // Device Information
            const deviceName = typeof mapping.device === 'object'
                ? mapping.device.name
                : mapping.device;
            addKeyValue('Device', deviceName || 'N/A');
            addKeyValue('Status', formatStatus(mapping.status));
            addKeyValue('Priority', formatStatus(mapping.priority));

            if (mapping.completionPercentage !== undefined) {
                addKeyValue('Completion', `${mapping.completionPercentage}%`);
            }

            if (mapping.validationScore !== undefined) {
                addKeyValue('Validation Score', `${mapping.validationScore}%`);
            }

            if (mapping.assignedTo) {
                const assignedTo = typeof mapping.assignedTo === 'object'
                    ? `${mapping.assignedTo.firstName || ''} ${mapping.assignedTo.lastName || ''}`.trim()
                    : mapping.assignedTo;
                addKeyValue('Assigned To', assignedTo);
            }

            // Field Mappings
            if (mapping.fieldMappings && mapping.fieldMappings.length > 0) {
                yPosition += 3;
                checkPageBreak(30);

                const fieldMappingData = [];
                mapping.fieldMappings.forEach((field) => {
                    fieldMappingData.push([
                        field.deviceInputField || 'N/A',
                        field.mappingType || 'N/A',
                        field.calculatedValue?.toString() || 'N/A',
                        field.manualUnit || ''
                    ]);
                });

                autoTable(doc, {
                    startY: yPosition,
                    head: [['Input Field', 'Type', 'Value', 'Unit']],
                    body: fieldMappingData,
                    theme: 'striped',
                    headStyles: { fillColor: [52, 152, 219], textColor: 255, fontSize: 9 },
                    styles: { fontSize: 8, cellPadding: 2 },
                    columnStyles: {
                        0: { cellWidth: 60 },
                        1: { cellWidth: 35 },
                        2: { cellWidth: 30 },
                        3: { cellWidth: 25 }
                    },
                    margin: { left: leftMargin, right: rightMargin }
                });

                yPosition = doc.lastAutoTable.finalY + 8;
            }

            yPosition += 5;
        });
    }

    // ===== FOOTER ON ALL PAGES =====
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(
            `Generated on ${new Date().toLocaleString()} | Page ${i} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
        );

        // Add confidentiality notice
        doc.text(
            'CONFIDENTIAL - Protected Health Information',
            pageWidth / 2,
            pageHeight - 5,
            { align: 'center' }
        );
    }

    return doc;
};

/**
 * Download the generated PDF
 * @param {jsPDF} doc - PDF document
 * @param {string} patientName - Patient name for filename
 */
export const downloadAssessmentPDF = (doc, patientName = 'Patient') => {
    const sanitizedName = patientName.replace(/[^a-z0-9]/gi, '_');
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `Comprehensive_Assessment_Report_${sanitizedName}_${timestamp}.pdf`;
    doc.save(filename);
};
