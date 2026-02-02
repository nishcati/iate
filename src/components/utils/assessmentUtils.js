// src/components/assessments/utils/assessmentUtils.js

export const createEmptyAssessment = (patientId = '') => ({
    patient: patientId,
    assessmentType: 'wheelchair',
    dateOfAssessment: new Date(),
    expiryDate: null,
    
    identifyingInfo: {
      primaryDiagnosis: '',
      dateOfOnset: null,
      secondaryDiagnosis: '',
      medicaidNumber: '',
      insuranceCompany: '',
      cmsClient: false,
      apdClient: false,
      referringPhysician: '',
      schoolInfo: {
        name: '',
        daysPerWeek: null,
        hours: null
      },
      therapies: [],
      summaryOfNeeds: '',
      pastSurgeries: []
    },
    
    wheelchairUse: {
      usageLocations: {
        home: false,
        school: false,
        hoursPerDay: null
      },
      homeAccessibility: {
        accessible: false,
        modificationsNeeded: ''
      },
      transportation: {
        method: '',
        schoolBus: false
      },
      currentWheelchair: {
        description: '',
        vendor: '',
        purchaseDate: null,
        seatingSystemDescription: '',
        frameRenovatable: {
          possible: false,
          description: ''
        },
        seatingSystemReusable: {
          possible: false,
          components: [],
          whyNot: ''
        }
      }
    },
    
    musculoskeletalStatus: {
      pelvisHip: {
        pelvicTilt: { type: 'neutral', description: '' },
        pelvicObliquity: { present: false, higherSide: '', forwardSide: '' },
        thighLength: { left: null, right: null },
        windsweptLowerExtremities: { direction: 'none' },
        hipDislocation: { present: false, side: '' },
        customModifications: {
          solidSeat: { needed: false, justification: '' },
          hipPositioners: { needed: false, justification: '' },
          splitLengthSeat: { needed: false, justification: '' },
          positioningBelt: { needed: false, justification: '' }
        }
      },
      skin: {
        sensoryImpairment: { present: false, location: '' },
        skinBreakdown: { history: false, location: '' },
        currentPressureRelief: '',
        customModifications: {
          specializedCushion: { needed: false, justification: '' }
        }
      },
      trunkHead: {
        spinalDeformities: {
          kyphosis: { present: false, fixed: false, correctable: false },
          lordosis: { present: false, fixed: false, correctable: false },
          scoliosis: { present: false, fixed: false, correctable: false, cCurveLocation: '', sCurveLocation: '' }
        },
        postureInSitting: '',
        postureWhenTired: { changes: false, description: '' },
        headControl: { erectPercentage: '80-100', nonErectPosition: '' },
        customModifications: {
          solidBack: { needed: false, justification: '' },
          lateralTrunkSupports: { needed: false, justification: '' },
          tiltInSpace: { needed: false, justification: '' },
          harnessSystem: { needed: false, justification: '' },
          headControlSystem: { needed: false, justification: '' }
        }
      },
      lowerExtremities: {
        tone: { left: '', right: '' },
        rangeOfMotion: {
          hip: { left: '', right: '' },
          knee: { left: '', right: '' },
          ankle: { left: '', right: '' }
        },
        lowerLegLength: { left: null, right: null },
        patternsLimitingMovement: '',
        customModifications: {
          medialKneeSupport: { needed: false, justification: '' },
          lateralKneeSupport: { needed: false, justification: '' },
          footrestsAndStraps: { needed: false, justification: '' }
        }
      },
      upperExtremities: {
        tone: { left: '', right: '' },
        rangeOfMotion: {
          shoulder: { left: '', right: '' },
          elbow: { left: '', right: '' },
          wrist: { left: '', right: '' }
        },
        patternsLimitingMovement: '',
        customModifications: {
          upperExtremitySupportSurface: { needed: false, justification: '' },
          elbowBlocks: { needed: false, justification: '' },
          armRestType: { needed: false, justification: '' }
        }
      }
    },
    
    functionalSkillLevel: {
      sitting: { floor: 'I', bench: 'I' },
      transfers: { level: 'I', description: '' },
      selfCare: { feeding: 'I', dressing: 'I', hygiene: 'I', toileting: 'I' },
      ambulatory: {
        status: false,
        conditions: { exercise: false, household: false, community: false },
        assistiveDevice: { used: false, description: '' }
      },
      wheelchairControl: {
        dependent: false,
        independent: false,
        selfPropelManual: false,
        selfPropelPower: false,
        distances: 'short'
      },
      developmentalStatus: { grossMotor: '', fineMotor: '' },
      equipmentSpecs: {
        frameType: '', frameJustification: '',
        wheelRimType: '', wheelRimJustification: '',
        wheelType: '', wheelJustification: '',
        casterType: '', casterJustification: '',
        antiTippers: false, antiTipperJustification: '',
        transitOption: false, transitJustification: '',
        extensionHandles: false, extensionHandleJustification: '',
        otherEquipment: ''
      }
    },
    
    powerMobilityStatus: {
      severeUpperExtremityDysfunction: false,
      propelsLightweightManual: false,
      sufficientCognitiveSkills: false,
      sufficientEyeSkills: false,
      ableToOperateDuringTrials: false,
      hasAccessibleTransportation: false,
      facilitatesSocialSkills: false,
      facilitatesLearningOpportunities: false,
      controlSwitchRecommendation: '',
      controlledBy: '',
      trialDescription: '',
      environmentalConsiderations: '',
      trainingRequirements: '',
      clinicalRecommendations: ''
    },
    
    seatingMeasurements: {
      behindHipsToPoplitealFossa: { left: null, right: null },
      poplitealFossaToHeel: { left: null, right: null },
      kneeFlexionAngle: { left: null, right: null },
      sittingSurfaceToAxilla: { left: null, right: null },
      sittingSurfaceToShoulder: { left: null, right: null },
      sittingSurfaceToLateralSupport: { left: null, right: null },
      sittingSurfaceToHangingElbow: { left: null, right: null },
      depthOfTrunk: { left: null, right: null },
      heelToToe: { left: null, right: null },
      sittingSurfaceToOcciput: null,
      sittingSurfaceToCrownOfHead: null,
      widthAcrossShoulders: null,
      widthAcrossTrunk: null,
      widthAcrossHips: null,
      widthAcrossThighs: null,
      seatBeltGirth: null,
      headCircumference: null,
      neckCircumference: null,
      height: null,
      weight: null,
      measurementNotes: '',
      measuredWithBraces: false,
      measuredWithShoes: false,
      measuredWithJacket: false,
      measuredBy: '',
      measurementDate: ''
    },
    
    recommendations: {
      framesConsidered: [],
      recommendedFrame: {
        style: '', armRests: '', footrestHangers: '', footplates: '',
        rearWheels: '', frontCasters: '', brakes: '', brakeExtensions: '',
        backHeight: '', seatWidth: '', seatDepth: '',
        tiltInSpace: '', recline: '',
        antiTippers: false, transitOption: false, extensionHandles: false,
        powerChair: false, batteryType: '', joystickMount: '',
        joystickHandle: '', programmableBy: '', computerAACMount: ''
      },
      customModifications: {
        solidSeat: {
          removable: false, fixed: false, splitLength: '', hardware: '',
          thickness: '', foamType: '', cover: '', color: '', justification: ''
        },
        solidBack: {
          removable: false, fixed: false, style: '', hardware: '',
          thickness: '', foamType: '', cover: '', color: '', justification: ''
        }
      },
      additionalModifications: ''
    },
    
    // Legacy compatibility fields
    diagnosis: '',
    referredBy: '',
    caseNo: '',
    clinic: '',
    assessmentNotes: '',
    functionalRequirements: {
      mobility: '', seating: '', positioning: '', transfers: '', environment: '', goals: []
    },
    status: 'active',
    priority: 'medium',
    followUpRequired: false,
    followUpDate: null,
    deviceAssignments: []
  });
  
  export const calculateSeatDimensions = (measurements) => {
    const recommendations = {};
    
    if (measurements.widthAcrossHips) {
      recommendations.seatWidth = measurements.widthAcrossHips + 1.5;
      recommendations.minSeatWidth = measurements.widthAcrossHips + 1;
      recommendations.maxSeatWidth = measurements.widthAcrossHips + 2;
    }
    
    if (measurements.behindHipsToPoplitealFossa?.left) {
      recommendations.seatDepth = measurements.behindHipsToPoplitealFossa.left - 0.75;
      recommendations.minSeatDepth = measurements.behindHipsToPoplitealFossa.left - 1;
      recommendations.maxSeatDepth = measurements.behindHipsToPoplitealFossa.left - 0.5;
    }
    
    if (measurements.sittingSurfaceToShoulder?.left) {
      recommendations.backHeight = measurements.sittingSurfaceToShoulder.left;
    }
    
    return recommendations;
  };
  
  export const calculateTotalCost = (recommendations) => {
    const baseCost = recommendations.framesConsidered
      .reduce((total, frame) => total + (frame.approximateCost || 0), 0);
    
    let modificationCosts = 0;
    
    if (recommendations.customModifications?.solidSeat?.justification) {
      modificationCosts += 500;
    }
    
    if (recommendations.customModifications?.solidBack?.justification) {
      modificationCosts += 750;
    }
    
    if (recommendations.recommendedFrame?.powerChair) {
      modificationCosts += 15000;
    }
    
    return baseCost + modificationCosts;
  };
  
  export const generatePoweredWheelchairRecommendation = (assessment) => {
    const criteria = [
      assessment.severeUpperExtremityDysfunction,
      !assessment.propelsLightweightManual,
      assessment.sufficientCognitiveSkills,
      assessment.sufficientEyeSkills,
      assessment.ableToOperateDuringTrials,
      assessment.hasAccessibleTransportation,
      assessment.facilitatesSocialSkills,
      assessment.facilitatesLearningOpportunities
    ];
    
    const score = criteria.filter(Boolean).length;
    
    const getCandidacyLevel = (score) => {
      if (score >= 7) return 'High Candidate';
      if (score >= 5) return 'Moderate Candidate'; 
      if (score >= 3) return 'Low Candidate';
      return 'Not Recommended';
    };
    
    return {
      score,
      recommendation: score >= 5 ? 'RECOMMENDED' : 'NOT_RECOMMENDED',
      level: getCandidacyLevel(score),
      requiresFollowUp: score >= 3 && score < 5
    };
  };
  
  export const validateAssessment = (formData) => {
    const errors = {};
    
    if (!formData.patient) {
      errors.patient = 'Patient selection is required';
    }
    
    if (!formData.identifyingInfo?.primaryDiagnosis) {
      errors.primaryDiagnosis = 'Primary diagnosis is required';
    }
    
    if (!formData.identifyingInfo?.referringPhysician) {
      errors.referringPhysician = 'Referring physician is required';
    }
    
    if (!formData.identifyingInfo?.summaryOfNeeds) {
      errors.summaryOfNeeds = 'Summary of needs is required';
    }
    
    if (!formData.wheelchairUse?.usageLocations?.home && 
        !formData.wheelchairUse?.usageLocations?.school) {
      errors.usageLocation = 'Please specify where the wheelchair is used';
    }
    
    if (!formData.seatingMeasurements?.widthAcrossHips) {
      errors.hipWidth = 'Hip width measurement is required for seat sizing';
    }
    
    if (!formData.seatingMeasurements?.behindHipsToPoplitealFossa?.left) {
      errors.thighLength = 'Thigh length measurement is required for seat depth';
    }
    
    if (!formData.recommendations?.framesConsidered?.length) {
      errors.framesConsidered = 'At least one frame must be considered';
    }
    
    if (!formData.recommendations?.recommendedFrame?.style) {
      errors.frameStyle = 'Frame style must be specified';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };