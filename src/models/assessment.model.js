// src/models/assessment.model.js - FIXED VERSION WITH PROPER VALIDATION
const mongoose = require('mongoose');

// ========================================
// FIXED HELPER FUNCTIONS WITH PROPER VALIDATION
// ========================================

/**
 * Create bilateral measurement schema with proper validation
 * Fixed to handle decimal values and proper null/undefined checking
 */
const createBilateralMeasurement = (min, max, fieldName) => ({
  left: {
    type: Number,
    min: [min, `Left ${fieldName} must be at least ${min}`],
    max: [max, `Left ${fieldName} cannot exceed ${max}`],
    sparse: true
  },
  right: {
    type: Number,
    min: [min, `Right ${fieldName} must be at least ${min}`],
    max: [max, `Right ${fieldName} cannot exceed ${max}`],
    sparse: true
  }
});

/**
 * Create unilateral measurement schema with proper validation
 * Fixed to handle decimal values and proper null/undefined checking
 */
const createUnilateralMeasurement = (min, max, fieldName) => ({
  type: Number,
  min: [min, `${fieldName} must be at least ${min}`],
  max: [max, `${fieldName} cannot exceed ${max}`],
  sparse: true
});


// ========================================
// MAIN ASSESSMENT SCHEMA
// ========================================

const AssessmentSchema = new mongoose.Schema({
  // ========================================
  // BASIC INFORMATION (Required Core Fields)
  // ========================================
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
    index: true
  },
  assessmentNumber: {
    type: String,
    index: true,
    unique: true
  },
  assessmentType: {
    type: String,
    required: [true, 'Please specify assessment type'],
    enum: ['wheelchair', 'cp_chair', 'walker', 'standing_frame', 'seating_system', 'other'],
    default: 'wheelchair'
  },
  dateOfAssessment: {
    type: Date,
    required: [true, 'Please add assessment date'],
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: true
  },

  // ========================================
  // COMPLETION TRACKING SYSTEM
  // ========================================
  completedModules: [{
    moduleId: {
      type: String,
      enum: ['initial', 'ot-assessment', 'musculoskeletal', 'functional-skills', 'power-mobility', 'measurements', 'recommendations'],
      required: true
    },
    completedAt: { type: Date, default: Date.now },
    completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    version: { type: Number, default: 1 }
  }],

  completionMetadata: {
    totalModules: { type: Number, default: 7 },
    completedCount: { type: Number, default: 0 },
    completionPercentage: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  },

  // ========================================
  // SECTION I: IDENTIFYING INFORMATION
  // ========================================
  identifyingInfo: {
    primaryDiagnosis: { 
      type: String, 
      required: [true, 'Primary diagnosis is required'] 
    },
    dateOfOnset: Date,
    secondaryDiagnosis: String,
    medicaidNumber: String,
    insuranceCompany: String,
    cmsClient: { type: Boolean, default: false },
    apdClient: { type: Boolean, default: false },
    referringPhysician: { 
      type: String, 
      required: [true, 'Referring physician is required'] 
    },
    schoolInfo: {
      name: String,
      daysPerWeek: {
        type: Number,
        min: 1,
        max: 7
      },
      hours: {
        type: Number,
        min: 1,
        max: 24
      }
    },
    therapies: [{
      type: { 
        type: String, 
        enum: ['OT', 'PT', 'ST', 'Speech', 'Other'] 
      },
      site: String,
      minutesPerWeek: {
        type: Number,
        min: 0
      }
    }],
    summaryOfNeeds: { 
      type: String, 
      required: [true, 'Summary of needs is required'],
      minlength: [10, 'Summary must be at least 10 characters']
    },
    pastSurgeries: [String]
  },

  // ========================================
  // SECTION II: WHEELCHAIR USE
  // ========================================
  wheelchairUse: {
    usageLocations: {
      home: { type: Boolean, default: false },
      school: { type: Boolean, default: false },
      hoursPerDay: {
        type: Number,
        min: 0,
        max: 24
      }
    },
    homeAccessibility: {
      accessible: { type: Boolean, default: false },
      modificationsNeeded: String
    },
    transportation: {
      method: {
        type: String,
        enum: [
          'Personal Vehicle', 
          'School Bus', 
          'Medical Transport', 
          'Public Transportation', 
          'Walking/Manual Push', 
          'Rideshare/Taxi',
          'Family/Caregiver Transport',
          'Other', 
          ''
        ]
      },
      schoolBus: { type: Boolean, default: false }
    },
    currentWheelchair: {
      description: String,
      vendor: {
        type: String,
        enum: [
          'Sunrise Medical',
          'Invacare', 
          'Pride Mobility',
          'Permobil',
          'TiLite',
          'Quickie',
          'Ki Mobility',
          'Quantum',
          'Drive Medical',
          'Karman Healthcare',
          'Other', 
          ''
        ]
      },
      purchaseDate: Date,
      seatingSystemDescription: String,
      frameRenovatable: {
        possible: { type: Boolean, default: false },
        description: String
      },
      seatingSystemReusable: {
        possible: { type: Boolean, default: false },
        components: [String],
        whyNot: String
      }
    }
  },

  // ========================================
  // SECTION III: MUSCULOSKELETAL STATUS
  // ========================================
  musculoskeletalStatus: {
    // A. Pelvis/Hip
    pelvisHip: {
      pelvicTilt: {
        type: { 
          type: String, 
          enum: ['neutral', 'anterior', 'posterior'],
          default: 'neutral'
        },
        description: String
      },
      pelvicObliquity: {
        present: { type: Boolean, default: false },
        higherSide: { type: String, enum: ['left', 'right', ''] },
        forwardSide: { type: String, enum: ['left', 'right', ''] }
      },
      thighLength: {
        left: {
          type: Number,
          min: 0,
          max: 50
        },
        right: {
          type: Number,
          min: 0,
          max: 50
        }
      },
      windsweptLowerExtremities: {
        direction: { 
          type: String, 
          enum: ['none', 'left', 'right'],
          default: 'none'
        }
      },
      hipDislocation: {
        present: { type: Boolean, default: false },
        side: { type: String, enum: ['left', 'right', 'bilateral', ''] }
      },
      customModifications: {
        solidSeat: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        hipPositioners: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        splitLengthSeat: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        positioningBelt: {
          needed: { type: Boolean, default: false },
          justification: String
        }
      }
    },

    // B. Skin
    skin: {
      sensoryImpairment: {
        present: { type: Boolean, default: false },
        location: String
      },
      skinBreakdown: {
        history: { type: Boolean, default: false },
        location: String
      },
      currentPressureRelief: String,
      customModifications: {
        specializedCushion: {
          needed: { type: Boolean, default: false },
          justification: String
        }
      }
    },

    // C. Trunk/Head
    trunkHead: {
      spinalDeformities: {
        kyphosis: {
          present: { type: Boolean, default: false },
          fixed: { type: Boolean, default: false },
          correctable: { type: Boolean, default: false }
        },
        lordosis: {
          present: { type: Boolean, default: false },
          fixed: { type: Boolean, default: false },
          correctable: { type: Boolean, default: false }
        },
        scoliosis: {
          present: { type: Boolean, default: false },
          fixed: { type: Boolean, default: false },
          correctable: { type: Boolean, default: false },
          cCurveLocation: String,
          sCurveLocation: String
        }
      },
      postureInSitting: String,
      postureWhenTired: {
        changes: { type: Boolean, default: false },
        description: String
      },
      headControl: {
        erectPercentage: { 
          type: String, 
          enum: ['80-100', '50-79', '0-49'],
          default: '80-100'
        },
        nonErectPosition: { 
          type: String, 
          enum: ['left', 'right', 'forward', 'hyperextended', ''] 
        }
      },
      customModifications: {
        solidBack: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        lateralTrunkSupports: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        tiltInSpace: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        harnessSystem: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        headControlSystem: {
          needed: { type: Boolean, default: false },
          justification: String
        }
      }
    },

    // D. Lower Extremities
    lowerExtremities: {
      tone: {
        left: String,
        right: String
      },
      rangeOfMotion: {
        hip: {
          left: String,
          right: String
        },
        knee: {
          left: String,
          right: String
        },
        ankle: {
          left: String,
          right: String
        }
      },
      lowerLegLength: {
        left: {
          type: Number,
          min: 0,
          max: 50
        },
        right: {
          type: Number,
          min: 0,
          max: 50
        }
      },
      patternsLimitingMovement: String,
      customModifications: {
        medialKneeSupport: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        lateralKneeSupport: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        footrestsAndStraps: {
          needed: { type: Boolean, default: false },
          justification: String
        }
      }
    },

    // E. Upper Extremities
    upperExtremities: {
      tone: {
        left: String,
        right: String
      },
      rangeOfMotion: {
        shoulder: {
          left: String,
          right: String
        },
        elbow: {
          left: String,
          right: String
        },
        wrist: {
          left: String,
          right: String
        }
      },
      patternsLimitingMovement: String,
      customModifications: {
        upperExtremitySupportSurface: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        elbowBlocks: {
          needed: { type: Boolean, default: false },
          justification: String
        },
        armRestType: {
          needed: { type: Boolean, default: false },
          justification: String
        }
      }
    }
  },

  // ========================================
  // SECTION IV: FUNCTIONAL SKILL LEVEL
  // ========================================
  functionalSkillLevel: {
    sitting: {
      floor: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      },
      bench: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      }
    },
    transfers: {
      level: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      },
      description: String
    },
    selfCare: {
      feeding: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      },
      dressing: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      },
      hygiene: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      },
      toileting: { 
        type: String, 
        enum: ['I', 'A', 'D'],
        default: 'I'
      }
    },
    ambulatory: {
      status: { type: Boolean, default: false },
      conditions: {
        exercise: { type: Boolean, default: false },
        household: { type: Boolean, default: false },
        community: { type: Boolean, default: false }
      },
      assistiveDevice: {
        used: { type: Boolean, default: false },
        description: String
      }
    },
    wheelchairControl: {
      dependent: { type: Boolean, default: false },
      independent: { type: Boolean, default: false },
      selfPropelManual: { type: Boolean, default: false },
      selfPropelPower: { type: Boolean, default: false },
      distances: { 
        type: String, 
        enum: ['long', 'short'],
        default: 'short'
      }
    },
    developmentalStatus: {
      grossMotor: String,
      fineMotor: String
    },
    equipmentSpecs: {
      frameType: String,
      frameJustification: String,
      wheelRimType: String,
      wheelRimJustification: String,
      wheelType: String,
      wheelJustification: String,
      casterType: String,
      casterJustification: String,
      antiTippers: { type: Boolean, default: false },
      antiTipperJustification: String,
      transitOption: { type: Boolean, default: false },
      transitJustification: String,
      extensionHandles: { type: Boolean, default: false },
      extensionHandleJustification: String,
      otherEquipment: String
    }
  },

  // ========================================
  // SECTION V: POWERED WHEELCHAIR ASSESSMENT
  // ========================================
  powerMobilityStatus: {
    // A. Current Mobility Status
    currentMobility: {
      primaryMobility: {
        type: String,
        enum: ['manual-wheelchair', 'walker', 'cane', 'ambulation', 'bed-bound', 'power-wheelchair', 'scooter', ''],
        default: ''
      },
      independenceLevel: {
        type: String,
        enum: ['independent', 'minimal-assist', 'moderate-assist', 'maximal-assist', 'dependent', ''],
        default: ''
      },
      mobilityHistory: { type: String, default: '' },
      currentLimitations: { type: String, default: '' },
      fallRisk: {
        assessed: { type: Boolean, default: false },
        level: {
          type: String,
          enum: ['low', 'moderate', 'high', ''],
          default: ''
        },
        precautions: { type: String, default: '' }
      }
    },

    // B. Physical Assessment
    physicalAssessment: {
      upperExtremityFunction: {
        dominantHand: {
          type: String,
          enum: ['right', 'left', 'mixed', ''],
          default: ''
        },
        strengthGrip: {
          left: { type: String, default: '' },
          right: { type: String, default: '' }
        },
        rangeOfMotion: {
          shoulder: {
            left: { type: String, default: '' },
            right: { type: String, default: '' }
          },
          elbow: {
            left: { type: String, default: '' },
            right: { type: String, default: '' }
          },
          wrist: {
            left: { type: String, default: '' },
            right: { type: String, default: '' }
          }
        },
        coordination: { type: String, default: '' },
        tremor: {
          present: { type: Boolean, default: false },
          severity: {
            type: String,
            enum: ['mild', 'moderate', 'severe', ''],
            default: ''
          },
          affectedAreas: [{ 
            type: String, 
            enum: ['hands', 'arms', 'head', 'voice'] 
          }]
        }
      },
      lowerExtremityFunction: {
        weightBearing: { type: String, default: '' },
        transfers: { type: String, default: '' },
        balance: {
          sitting: { type: String, default: '' },
          standing: { type: String, default: '' }
        }
      },
      endurance: {
        level: {
          type: String,
          enum: ['excellent', 'good', 'fair', 'poor', ''],
          default: ''
        },
        fatigueFactors: { type: String, default: '' }
      }
    },

    // C. Cognitive Assessment
    cognitiveAssessment: {
      cognitiveFunction: {
        attention: { type: String, default: '' },
        memory: { type: String, default: '' },
        problemSolving: { type: String, default: '' },
        executiveFunction: { type: String, default: '' },
        overallScore: { type: String, default: '' }
      },
      safetyAwareness: {
        level: {
          type: String,
          enum: ['excellent', 'good', 'fair', 'poor', 'unsafe', ''],
          default: ''
        },
        riskAssessment: { type: String, default: '' },
        judgmentCapacity: { type: String, default: '' }
      },
      learningCapacity: {
        instructionFollowing: { type: String, default: '' },
        retentionAbility: { type: String, default: '' },
        adaptationSkills: { type: String, default: '' }
      },
      perceptualSkills: {
        spatialAwareness: { type: String, default: '' },
        depthPerception: { type: String, default: '' },
        bodyScheme: { type: String, default: '' }
      }
    },

    // D. Vision Assessment
    visionAssessment: {
      visualAcuity: {
        distance: { type: String, default: '' },
        near: { type: String, default: '' },
        corrected: { type: Boolean, default: false }
      },
      visualField: {
        status: {
          type: String,
          enum: ['full', 'left-deficit', 'right-deficit', 'bilateral-deficit', 'central-deficit', ''],
          default: ''
        },
        deficits: { type: String, default: '' }
      },
      eyeMovements: {
        tracking: { type: String, default: '' },
        saccades: { type: String, default: '' },
        convergence: { type: String, default: '' }
      },
      visualPerception: {
        formConstancy: { type: String, default: '' },
        figureGround: { type: String, default: '' },
        visualMotor: { type: String, default: '' }
      }
    },

    // E. Access Assessment
    accessAssessment: {
      trialMethods: {
        standardJoystick: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        },
        miniJoystick: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        },
        switchAccess: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        },
        headArray: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        },
        sipPuff: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        },
        eyeGaze: {
          tried: { type: Boolean, default: false },
          performance: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'unable', ''],
            default: ''
          },
          notes: { type: String, default: '' }
        }
      },
      recommendedAccess: {
        primary: {
          type: String,
          enum: ['standard-joystick', 'mini-joystick', 'switch-access', 'head-array', 'sip-puff', 'eye-gaze', ''],
          default: ''
        },
        backup: {
          type: String,
          enum: ['attendant-control', 'secondary-switch', 'emergency-stop', ''],
          default: ''
        },
        mounting: { type: String, default: '' },
        position: { type: String, default: '' }
      }
    },

    // F. Environmental Assessment
    environmentalAssessment: {
      homeEnvironment: {
        entryways: { type: String, default: '' },
        doorways: { type: String, default: '' },
        flooring: { type: String, default: '' },
        furniture: { type: String, default: '' },
        bathroom: { type: String, default: '' },
        bedroom: { type: String, default: '' }
      },
      communityEnvironment: {
        transportation: { type: String, default: '' },
        publicSpaces: { type: String, default: '' },
        workplace: { type: String, default: '' },
        recreation: { type: String, default: '' }
      },
      barriers: {
        physical: [{ 
          type: String,
          enum: ['stairs', 'narrow-doors', 'high-thresholds', 'uneven-surfaces', 'limited-turning-space']
        }],
        attitudinal: [{ 
          type: String,
          enum: ['family-resistance', 'public-attitudes', 'staff-concerns', 'independence-fears']
        }],
        financial: [{ 
          type: String,
          enum: ['insurance-coverage', 'copay-costs', 'maintenance-costs', 'home-modifications']
        }]
      }
    },

    // G. Training Needs
    trainingNeeds: {
      basicSkills: {
        powerOnOff: { type: Boolean, default: false },
        directionControl: { type: Boolean, default: false },
        speedControl: { type: Boolean, default: false },
        stopping: { type: Boolean, default: false },
        maneuvering: { type: Boolean, default: false }
      },
      advancedSkills: {
        outdoorNavigation: { type: Boolean, default: false },
        elevatorUse: { type: Boolean, default: false },
        rampNavigation: { type: Boolean, default: false },
        transferSkills: { type: Boolean, default: false },
        troubleshooting: { type: Boolean, default: false }
      },
      safetyTraining: {
        collisionAvoidance: { type: Boolean, default: false },
        weatherConsiderations: { type: Boolean, default: false },
        emergencyProcedures: { type: Boolean, default: false },
        maintenanceBasics: { type: Boolean, default: false }
      },
      caregiverTraining: {
        needed: { type: Boolean, default: false },
        areas: [{ 
          type: String,
          enum: ['transfers', 'charging', 'troubleshooting', 'emergency-procedures', 'maintenance', 'transportation']
        }]
      }
    },

    // H. Equipment Recommendations
    equipmentRecommendations: {
      chairType: {
        type: String,
        enum: ['power-wheelchair', 'power-scooter', 'standing-wheelchair', 'pediatric-chair', ''],
        default: ''
      },
      driveConfiguration: {
        type: String,
        enum: ['rear-wheel', 'mid-wheel', 'front-wheel', ''],
        default: ''
      },
      seatingSystem: { type: String, default: '' },
      electronics: {
        programmableController: { type: Boolean, default: false },
        powerSeating: { type: Boolean, default: false },
        lights: { type: Boolean, default: false },
        horn: { type: Boolean, default: false },
        speedSettings: { type: Boolean, default: false }
      },
      accessories: {
        cupHolder: { type: Boolean, default: false },
        bagHolder: { type: Boolean, default: false },
        weatherProtection: { type: Boolean, default: false },
        antiTip: { type: Boolean, default: false },
        rearViewMirror: { type: Boolean, default: false }
      },
      funding: {
        primarySource: {
          type: String,
          enum: ['medicare', 'medicaid', 'private-insurance', 'veterans-affairs', 'workers-comp', 'private-pay', ''],
          default: ''
        },
        secondarySource: { type: String, default: '' },
        timeline: { type: String, default: '' },
        estimatedCost: { type: String, default: '' },
        barriers: { type: String, default: '' }
      }
    },

    // Legacy fields for backward compatibility
    severeUpperExtremityDysfunction: { type: Boolean, default: false },
    propelsLightweightManual: { type: Boolean, default: false },
    sufficientCognitiveSkills: { type: Boolean, default: false },
    sufficientEyeSkills: { type: Boolean, default: false },
    ableToOperateDuringTrials: { type: Boolean, default: false },
    hasAccessibleTransportation: { type: Boolean, default: false },
    facilitatesSocialSkills: { type: Boolean, default: false },
    facilitatesLearningOpportunities: { type: Boolean, default: false },
    controlSwitchRecommendation: { type: String, default: '' },
    controlledBy: { type: String, default: '' },
    trialDescription: { type: String, default: '' },
    environmentalConsiderations: { type: String, default: '' },
    trainingRequirements: { type: String, default: '' },
    clinicalRecommendations: { type: String, default: '' }
  },

  // ========================================
  // SECTION VI: SEATING MEASUREMENTS (FIXED WITH PROPER VALIDATION)
  // ========================================
  seatingMeasurements: {
    measurementUnit: {
      type: String,
      enum: ['inches', 'cm'],
      default: 'inches'
    },
    
    // BILATERAL MEASUREMENTS - exact ranges from validation rules
    behindHipsToPoplitealFossa: createBilateralMeasurement(0, 30, 'hip to popliteal measurement'),
    poplitealFossaToHeel: createBilateralMeasurement(0, 30, 'popliteal to heel measurement'),
    kneeFlexionAngle: createBilateralMeasurement(0, 180, 'knee flexion angle'),
    sittingSurfaceToAxilla: createBilateralMeasurement(0, 50, 'sitting surface to axilla'),
    sittingSurfaceToShoulder: createBilateralMeasurement(0, 50, 'sitting surface to shoulder'),
    sittingSurfaceToLateralSupport: createBilateralMeasurement(0, 50, 'sitting surface to lateral support'),
    sittingSurfaceToHangingElbow: createBilateralMeasurement(0, 50, 'sitting surface to elbow'),
    depthOfTrunk: createBilateralMeasurement(0, 30, 'trunk depth'),
    heelToToe: createBilateralMeasurement(0, 20, 'heel to toe'),
    
    // UNILATERAL MEASUREMENTS - exact ranges from validation rules
    sittingSurfaceToOcciput: createUnilateralMeasurement(0, 50, 'sitting surface to occiput'),
    sittingSurfaceToCrownOfHead: createUnilateralMeasurement(0, 50, 'sitting surface to crown'),
    widthAcrossShoulders: createUnilateralMeasurement(0, 30, 'shoulder width'),
    widthAcrossTrunk: createUnilateralMeasurement(0, 30, 'trunk width'),
    widthAcrossHips: createUnilateralMeasurement(0, 30, 'hip width'),
    widthAcrossThighs: createUnilateralMeasurement(0, 30, 'thigh width'),
    seatBeltGirth: createUnilateralMeasurement(0, 100, 'seat belt girth'),
    headCircumference: createUnilateralMeasurement(0, 30, 'head circumference'),
    neckCircumference: createUnilateralMeasurement(0, 30, 'neck circumference'),
    height: createUnilateralMeasurement(0, 100, 'height'),
    weight: createUnilateralMeasurement(0, 500, 'weight'),
    
    // BOOLEAN CONDITIONS
    measuredWithBraces: { type: Boolean, default: false },
    measuredWithShoes: { type: Boolean, default: false },
    measuredWithJacket: { type: Boolean, default: false },
    
    // STRING DOCUMENTATION
    measurementNotes: { 
      type: String, 
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters']
    },
    measuredBy: { 
      type: String, 
      default: '',
      maxlength: [200, 'Measured by cannot exceed 200 characters']
    },
    measurementDate: { 
      type: Date
    }
  },

  // ========================================
  // SECTION VII: RECOMMENDATIONS
  // ========================================
  recommendations: {
    // A. Frame Considerations
    framesConsidered: [{
      basicFrame: String,
      approximateCost: {
        type: Number,
        min: 0
      },
      notes: String
    }],
    
    // B. Most Appropriate Wheelchair Specifications
    recommendedFrame: {
      // Basic Frame Specifications
      style: {
        type: String,
        enum: ['regular', 'hemi', 'kids', 'adult', 'tall', 'one-arm-drive', 'tilt-in-space', 'folding', 'rigid', '']
      },
      armRests: {
        type: String,
        enum: ['desk', 'full-length', 'fixed', 'height-adjustable', 'tube', 'omit', '']
      },
      footrestHangers: {
        type: String,
        enum: ['90-degree', '70-degree', '60-degree', 'elevating', 'smart-leg', 'removable', 'fixed', 'omit', '']
      },
      footplates: {
        type: String,
        enum: ['standard', 'angle-adjustable', 'fixed', 'flip-up', 'swing-away', '']
      },
      rearWheels: {
        type: String,
        enum: ['pneumatic', 'solid', '12-inch', '20-inch', '22-inch', '24-inch', '26-inch', 'spoke', 'mag', '']
      },
      frontCasters: {
        type: String,
        enum: ['pneumatic', 'solid', '3-inch', '5-inch', '6-inch', '8-inch', '10-inch', '12-inch', '']
      },
      brakes: {
        type: String,
        enum: ['push', 'pull', 'high-mount', 'low-mount', 'extension', '']
      },
      brakeExtensions: {
        type: String,
        enum: ['L', 'R', 'Both', 'None', '']
      },
      
      // Dimensions
      backHeight: String,
      seatWidth: String,
      seatDepth: String,
      
      // Special Features
      tiltInSpace: {
        type: String,
        enum: ['manual', 'power', 'omit', '']
      },
      recline: {
        type: String,
        enum: ['manual', 'power', 'omit', '']
      },
      antiTippers: { type: Boolean, default: false },
      transitOption: { type: Boolean, default: false },
      extensionHandles: { type: Boolean, default: false },
      
      // Power Chair Options
      powerChair: { type: Boolean, default: false },
      batteryType: {
        type: String,
        enum: ['sealed-lead-acid', 'gel-cell', 'agm', 'lithium-ion', '']
      },
      joystickMount: {
        type: String,
        enum: ['right', 'left', 'center', 'swing-away', 'fixed', '']
      },
      joystickHandle: {
        type: String,
        enum: ['ball', 't-style', 'straight-stick', 'mini-ball', 'specialty', '']
      },
      programmableBy: {
        type: String,
        enum: ['user', 'dealer', 'both', 'na', '']
      },
      computerAACMount: String
    },
    
    // C. Custom Modifications
// Find this section in your assessment.model.js and replace it:

// C. Custom Modifications - FIXED VERSION
customModifications: {
  solidSeat: {
    removable: { type: Boolean, default: false },
    fixed: { type: Boolean, default: false },
    type: { type: String, enum: ['removable', 'fixed', ''], default: '' },
    justification: { type: String, default: '' }
  },
  solidBack: {
    removable: { type: Boolean, default: false },
    fixed: { type: Boolean, default: false },
    type: { type: String, enum: ['removable', 'fixed', ''], default: '' },
    justification: { type: String, default: '' }
  },
  lateralTrunkSupports: {
    needed: { type: Boolean, default: false },
    type: { type: String, enum: ['fixed', 'adjustable', 'removable', ''], default: '' },
    padSize: { type: String, default: '' },
    style: { type: String, enum: ['curved', 'straight', 'contoured', ''], default: '' },
    justification: { type: String, default: '' }
  },
  headSupport: {
    needed: { type: Boolean, default: false },
    type: { type: String, enum: ['occipital', 'cervical', 'full-head', ''], default: '' },
    style: { type: String, enum: ['fixed', 'adjustable', 'removable', ''], default: '' },
    justification: { type: String, default: '' }
  },
  tiltInSpace: {
    needed: { type: Boolean, default: false },
    range: { type: String, default: '' },
    type: { type: String, enum: ['manual', 'power', ''], default: '' },
    justification: { type: String, default: '' }
  },
  recline: {
    needed: { type: Boolean, default: false },
    range: { type: String, default: '' },
    type: { type: String, enum: ['manual', 'power', ''], default: '' },
    justification: { type: String, default: '' }
  }
},
    
    // D. Seating System
    seatingSystem: {
      cushionType: {
        type: String,
        enum: [
          'Standard Foam',
          'Memory Foam', 
          'Gel Cushion',
          'Air Cushion',
          'Hybrid Cushion',
          'Pressure Relief Cushion',
          'Custom Molded',
          'Contoured Cushion',
          ''
        ]
      },
      cushionMaterial: {
        type: String,
        enum: [
          'High-Density Foam',
          'Memory Foam',
          'Gel',
          'Air Cells',
          'Silicone',
          'Viscoelastic',
          'Polyurethane',
          'Latex',
          ''
        ]
      },
      backSupportType: {
        type: String,
        enum: [
          'Standard Back',
          'Contoured Back',
          'Adjustable Back',
          'Custom Molded Back',
          'Modular Back System',
          'Tension-Adjustable Back',
          'Split Back Design',
          ''
        ]
      },
      backSupportMaterial: {
        type: String,
        enum: [
          'Foam',
          'Air',
          'Gel',
          'Fluid',
          'Honeycomb',
          'Memory Foam',
          'Firm Support',
          'Soft Support',
          ''
        ]
      },
      lateralSupports: { type: Boolean, default: false },
      headSupport: { type: Boolean, default: false },
      positioning: {
        pelvicBelt: { type: Boolean, default: false },
        chestHarness: { type: Boolean, default: false },
        lateralHipSupports: { type: Boolean, default: false }
      },
      notes: { type: String, default: '' }
    },
    
    // E. Accessories
    accessories: {
      mobility: {
        antiTippers: { type: Boolean, default: false },
        wheelLocks: { type: Boolean, default: false },
        gradeAids: { type: Boolean, default: false },
        curb: { type: Boolean, default: false }
      },
      positioning: {
        lapTray: { type: Boolean, default: false },
        cupHolder: { type: Boolean, default: false },
        bagHolder: { type: Boolean, default: false },
        umbrella: { type: Boolean, default: false }
      },
      comfort: {
        armrestPads: { type: Boolean, default: false },
        calfPads: { type: Boolean, default: false },
        seatCushion: { type: Boolean, default: false },
        backCushion: { type: Boolean, default: false }
      },
      safety: {
        seatBelt: { type: Boolean, default: false },
        reflectors: { type: Boolean, default: false },
        lights: { type: Boolean, default: false },
        horn: { type: Boolean, default: false }
      },
      customAccessories: { type: String, default: '' },
      installationNotes: { type: String, default: '' }
    },
    
    // F. Funding Analysis
    fundingAnalysis: {
      totalEstimatedCost: { type: String, default: '' },
      primaryInsurance: {
        provider: {
          type: String,
          enum: ['medicare', 'medicaid', 'aetna', 'anthem', 'bcbs', 'cigna', 'humana', 'kaiser', 'tricare', 'united', 'other', '']
        },
        coverage: { type: String, default: '' },
        deductible: { type: String, default: '' },
        copay: { type: String, default: '' },
        priorAuthRequired: { type: Boolean, default: false }
      },
      secondaryInsurance: {
        provider: { type: String, default: '' },
        coverage: { type: String, default: '' },
        deductible: { type: String, default: '' },
        copay: { type: String, default: '' }
      },
      alternativeFunding: {
        sources: [{
          type: String,
          enum: [
            'Grant funding',
            'Fundraising', 
            'Equipment loan program',
            'Medicaid waiver',
            'State assistive technology program',
            'Charitable organizations',
            'Family/personal funds'
          ]
        }],
        notes: { type: String, default: '' }
      },
      timeline: {
        orderProcessing: { type: String, default: '' },
        manufacturing: { type: String, default: '' },
        delivery: { type: String, default: '' },
        totalEstimated: { type: String, default: '' }
      },
      costJustification: { type: String, default: '' }
    },
    
    // Additional fields
    additionalModifications: { type: String, default: '' },
    clinicalJustification: { type: String, default: '' },
    deliveryInstructions: { type: String, default: '' }
  },

  // ========================================
  // LEGACY COMPATIBILITY FIELDS
  // ========================================
  diagnosis: String,
  referredBy: String,
  caseNo: {
    type: String,
    unique: true,
    sparse: true
  },
  clinic: String,
  assessmentNotes: String,
  functionalRequirements: {
    mobility: String,
    seating: String,
    positioning: String,
    transfers: String,
    environment: String,
    goals: [String]
  },
  deviceAssignments: [{
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device'
    },
    status: {
      type: String,
      enum: ['assigned', 'in_progress', 'fitted', 'delivered', 'on_hold', 'cancelled'],
      default: 'assigned'
    },
    assignedDate: {
      type: Date,
      default: Date.now
    },
    fittingDate: Date,
    deliveryDate: Date,
    measurements: [{
      measurementSet: {
        inputValues: [{
          name: String,
          value: mongoose.Schema.Types.Mixed,
          unit: String
        }],
        outputValues: [{
          name: String,
          value: mongoose.Schema.Types.Mixed,
          unit: String
        }],
        recordedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        recordedAt: {
          type: Date,
          default: Date.now
        },
        notes: String
      }
    }],
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: String
  }],

  // ========================================
  // SYSTEM FIELDS
  // ========================================
  status: {
    type: String,
    enum: ['active', 'completed', 'expired', 'cancelled'],
    default: 'active',
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: Date,
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true,
    index: true
  },
  assessedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// ========================================
// SCHEMA MIDDLEWARE
// ========================================

// Auto-set expiry date to 6 months from assessment date
AssessmentSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('dateOfAssessment')) {
    const expiryDate = new Date(this.dateOfAssessment);
    expiryDate.setMonth(expiryDate.getMonth() + 6);
    this.expiryDate = expiryDate;
  }
  
  this.updatedAt = Date.now();
  next();
});

// Pre-save middleware to update completion metadata
AssessmentSchema.pre('save', function(next) {
  this.updateCompletionMetadata();
  next();
});

// ========================================
// INSTANCE METHODS
// ========================================

// Method to check if assessment is expired
AssessmentSchema.methods.isExpired = function() {
  return new Date() > this.expiryDate;
};

// Method to check if assessment is expiring soon (within 30 days)
AssessmentSchema.methods.isExpiringSoon = function() {
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  return this.expiryDate <= thirtyDaysFromNow && this.expiryDate > new Date();
};

// Calculate powered wheelchair candidacy score
AssessmentSchema.methods.getPoweredWheelchairCandidacyScore = function() {
  if (!this.powerMobilityStatus) return 0;
  
  const criteria = [
    this.powerMobilityStatus.severeUpperExtremityDysfunction,
    !this.powerMobilityStatus.propelsLightweightManual, // Inverted logic
    this.powerMobilityStatus.sufficientCognitiveSkills,
    this.powerMobilityStatus.sufficientEyeSkills,
    this.powerMobilityStatus.ableToOperateDuringTrials,
    this.powerMobilityStatus.hasAccessibleTransportation,
    this.powerMobilityStatus.facilitatesSocialSkills,
    this.powerMobilityStatus.facilitatesLearningOpportunities
  ];
  
  return criteria.filter(Boolean).length;
};

// Calculate recommended seat dimensions
AssessmentSchema.methods.getRecommendedSeatDimensions = function() {
  if (!this.seatingMeasurements) return {};
  
  const recommendations = {};
  
  if (this.seatingMeasurements.widthAcrossHips) {
    recommendations.seatWidth = this.seatingMeasurements.widthAcrossHips + 1.5;
  }
  
  if (this.seatingMeasurements.behindHipsToPoplitealFossa?.left) {
    recommendations.seatDepth = this.seatingMeasurements.behindHipsToPoplitealFossa.left - 0.75;
  }
  
  if (this.seatingMeasurements.sittingSurfaceToShoulder?.left) {
    recommendations.backHeight = this.seatingMeasurements.sittingSurfaceToShoulder.left;
  }
  
  return recommendations;
};

// Method to mark a module as completed
AssessmentSchema.methods.markModuleComplete = function(moduleId, userId) {
  // Remove existing completion for this module (in case of re-completion)
  this.completedModules = this.completedModules.filter(
    module => module.moduleId !== moduleId
  );
  
  // Add new completion record
  this.completedModules.push({
    moduleId,
    completedAt: new Date(),
    completedBy: userId,
    version: 1
  });
  
  // Update completion metadata
  this.updateCompletionMetadata();
  
  return this;
};

// Method to check if a module is completed
AssessmentSchema.methods.isModuleCompleted = function(moduleId) {
  return this.completedModules.some(module => module.moduleId === moduleId);
};

// Method to get completion details for a module
AssessmentSchema.methods.getModuleCompletion = function(moduleId) {
  return this.completedModules.find(module => module.moduleId === moduleId);
};

// Method to update completion metadata
AssessmentSchema.methods.updateCompletionMetadata = function() {
  const totalModules = 7; // Adjust based on your actual module count
  const completedCount = this.completedModules.length;
  const completionPercentage = Math.round((completedCount / totalModules) * 100);
  
  this.completionMetadata = {
    totalModules,
    completedCount,
    completionPercentage,
    lastUpdated: new Date()
  };
  
  return this;
};

// Method to get all completed module IDs
AssessmentSchema.methods.getCompletedModuleIds = function() {
  return this.completedModules.map(module => module.moduleId);
};

// ========================================
// STATIC METHODS
// ========================================

// Static method to find expired assessments
AssessmentSchema.statics.findExpired = function() {
  return this.find({
    status: 'active',
    expiryDate: { $lt: new Date() }
  });
};

// Static method to find assessments expiring soon
AssessmentSchema.statics.findExpiringSoon = function() {
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  
  return this.find({
    status: 'active',
    expiryDate: { 
      $lte: thirtyDaysFromNow,
      $gte: new Date()
    }
  });
};

// ========================================
// INDEXES
// ========================================

// Compound indexes for better performance
AssessmentSchema.index({ patient: 1, assessmentType: 1, dateOfAssessment: -1 });
AssessmentSchema.index({ expiryDate: 1, status: 1 });
AssessmentSchema.index({ institution: 1, status: 1, createdAt: -1 });
AssessmentSchema.index({ assessedBy: 1, dateOfAssessment: -1 });
AssessmentSchema.index({ 'identifyingInfo.primaryDiagnosis': 1 });

module.exports = mongoose.model('Assessment', AssessmentSchema);