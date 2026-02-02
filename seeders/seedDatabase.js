// backend/seeders/seedDatabase.js
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/user.model');
const Company = require('../src/models/company.model');
const Institution = require('../src/models/institution.model');
const Device = require('../src/models/device.model');
const Patient = require('../src/models/patient.model');
const DeviceMapping = require('../src/models/deviceMapping.model');

// Test password for all users
const TEST_PASSWORD = 'Test123!';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');
    await mongoose.connect(process.env.MONGO_URL);
    console.log('✅ Connected to database\n');

    // Use plain text password - User model pre-save hook will hash it
    const password = TEST_PASSWORD;

    // ==================== STEP 1: Create SuperAdmin ====================
    console.log('👤 Creating SuperAdmin...');
    const superAdmin = await User.create({
      name: 'System Administrator',
      email: 'admin@system.com',
      password: password,
      role: 'admin',
      active: true
    });
    console.log('✅ SuperAdmin created\n');

    // ==================== STEP 2: Create Companies ====================
    console.log('🏢 Creating Companies...');
    const companies = await Company.create([
      {
        name: 'MediTech Solutions',
        slug: 'meditech-solutions',
        description: 'Leading provider of advanced wheelchair and mobility devices',
        status: 'Active',
        contactInfo: {
          email: 'info@meditech.com',
          phone: '+1-555-0101',
          address: '123 Medical Ave',
          city: 'Boston',
          state: 'MA',
          country: 'USA',
          postalCode: '02101'
        },
        createdBy: superAdmin._id
      },
      {
        name: 'Mobility Innovations Inc',
        slug: 'mobility-innovations',
        description: 'Innovative assistive technology for enhanced mobility',
        status: 'Active',
        contactInfo: {
          email: 'contact@mobility-innovations.com',
          phone: '+1-555-0102',
          address: '456 Innovation Blvd',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          postalCode: '94102'
        },
        createdBy: superAdmin._id
      },
      {
        name: 'AccessAbility Corp',
        slug: 'accessability-corp',
        description: 'Making accessibility solutions available to everyone',
        status: 'Active',
        contactInfo: {
          email: 'hello@accessability.com',
          phone: '+1-555-0103',
          address: '789 Access Way',
          city: 'Seattle',
          state: 'WA',
          country: 'USA',
          postalCode: '98101'
        },
        createdBy: superAdmin._id
      }
    ]);
    console.log(`✅ Created ${companies.length} companies\n`);

    // ==================== STEP 3: Create Company Admins ====================
    console.log('👔 Creating Company Admins...');
    const companyAdmins = await User.create([
      {
        name: 'John Anderson',
        email: 'john.anderson@meditech.com',
        password: password,
        role: 'company_admin',
        company: companies[0]._id,
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Sarah Martinez',
        email: 'sarah.martinez@mobility-innovations.com',
        password: password,
        role: 'company_admin',
        company: companies[1]._id,
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Michael Chen',
        email: 'michael.chen@accessability.com',
        password: password,
        role: 'company_admin',
        company: companies[2]._id,
        active: true,
        createdBy: superAdmin._id
      }
    ]);
    console.log(`✅ Created ${companyAdmins.length} company admins\n`);

    // ==================== STEP 4: Create Company Staff ====================
    console.log('👥 Creating Company Staff...');
    const companyStaff = await User.create([
      // MediTech Staff (4)
      {
        name: 'Emily Johnson',
        email: 'emily.johnson@meditech.com',
        password: password,
        role: 'company_staff',
        company: companies[0]._id,
        active: true,
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'David Wilson',
        email: 'david.wilson@meditech.com',
        password: password,
        role: 'company_staff',
        company: companies[0]._id,
        active: true,
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'Lisa Thompson',
        email: 'lisa.thompson@meditech.com',
        password: password,
        role: 'company_staff',
        company: companies[0]._id,
        active: true,
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'Robert Garcia',
        email: 'robert.garcia@meditech.com',
        password: password,
        role: 'company_staff',
        company: companies[0]._id,
        active: true,
        createdBy: companyAdmins[0]._id
      },
      // Mobility Innovations Staff (4)
      {
        name: 'Jennifer Lee',
        email: 'jennifer.lee@mobility-innovations.com',
        password: password,
        role: 'company_staff',
        company: companies[1]._id,
        active: true,
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'James Brown',
        email: 'james.brown@mobility-innovations.com',
        password: password,
        role: 'company_staff',
        company: companies[1]._id,
        active: true,
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'Patricia Davis',
        email: 'patricia.davis@mobility-innovations.com',
        password: password,
        role: 'company_staff',
        company: companies[1]._id,
        active: true,
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'Christopher Miller',
        email: 'christopher.miller@mobility-innovations.com',
        password: password,
        role: 'company_staff',
        company: companies[1]._id,
        active: true,
        createdBy: companyAdmins[1]._id
      },
      // AccessAbility Staff (4)
      {
        name: 'Maria Rodriguez',
        email: 'maria.rodriguez@accessability.com',
        password: password,
        role: 'company_staff',
        company: companies[2]._id,
        active: true,
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'Daniel Martinez',
        email: 'daniel.martinez@accessability.com',
        password: password,
        role: 'company_staff',
        company: companies[2]._id,
        active: true,
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'Jessica Taylor',
        email: 'jessica.taylor@accessability.com',
        password: password,
        role: 'company_staff',
        company: companies[2]._id,
        active: true,
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'Matthew Anderson',
        email: 'matthew.anderson@accessability.com',
        password: password,
        role: 'company_staff',
        company: companies[2]._id,
        active: true,
        createdBy: companyAdmins[2]._id
      }
    ]);
    console.log(`✅ Created ${companyStaff.length} company staff members\n`);

    // ==================== STEP 5: Create Institutions ====================
    console.log('🏥 Creating Institutions...');
    const institutions = await Institution.create([
      {
        name: 'Boston Medical Center',
        slug: 'boston-medical-center',
        type: 'Healthcare',
        description: 'Leading medical center providing comprehensive assistive technology services',
        address: '1 Boston Medical Center Place',
        phone: '+1-617-555-0001',
        email: 'info@bostonmedical.org',
        status: 'Active',
        createdBy: superAdmin._id
      },
      {
        name: 'California Rehabilitation Institute',
        slug: 'california-rehab-institute',
        type: 'Healthcare',
        description: 'Specialized rehabilitation services with focus on mobility solutions',
        address: '2222 Rehabilitation Way',
        phone: '+1-213-555-0002',
        email: 'contact@cali-rehab.org',
        status: 'Active',
        createdBy: superAdmin._id
      },
      {
        name: 'Seattle Assistive Technology Center',
        slug: 'seattle-at-center',
        type: 'Research',
        description: 'Comprehensive assistive technology evaluation and training',
        address: '333 Technology Dr',
        phone: '+1-206-555-0003',
        email: 'info@seattle-at.org',
        status: 'Active',
        createdBy: superAdmin._id
      }
    ]);
    console.log(`✅ Created ${institutions.length} institutions\n`);

    // ==================== STEP 6: Create Institution Admins ====================
    console.log('🏥 Creating Institution Admins...');
    const institutionAdmins = await User.create([
      {
        name: 'Dr. Susan Williams',
        email: 'susan.williams@bostonmedical.org',
        password: password,
        role: 'institution',
        institution: institutions[0]._id,
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Dr. Thomas Jackson',
        email: 'thomas.jackson@cali-rehab.org',
        password: password,
        role: 'institution',
        institution: institutions[1]._id,
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Dr. Rachel Kim',
        email: 'rachel.kim@seattle-at.org',
        password: password,
        role: 'institution',
        institution: institutions[2]._id,
        active: true,
        createdBy: superAdmin._id
      }
    ]);
    console.log(`✅ Created ${institutionAdmins.length} institution admins\n`);

    // ==================== STEP 7: Create Clinicians ====================
    console.log('👨‍⚕️ Creating Clinicians...');
    const clinicians = await User.create([
      // Boston Medical Center Clinicians
      {
        name: 'Dr. Emily Patterson',
        email: 'emily.patterson@bostonmedical.org',
        password: password,
        role: 'clinician',
        institution: institutions[0]._id,
        clinicianTags: ['Occupational Therapist', 'Physical Therapist'],
        active: true,
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'Dr. Mark Reynolds',
        email: 'mark.reynolds@bostonmedical.org',
        password: password,
        role: 'clinician',
        institution: institutions[0]._id,
        clinicianTags: ['Physical Therapist'],
        active: true,
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'Dr. Amanda Foster',
        email: 'amanda.foster@bostonmedical.org',
        password: password,
        role: 'clinician',
        institution: institutions[0]._id,
        clinicianTags: ['Intake Coordinator', 'Occupational Therapist'],
        active: true,
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'Dr. Kevin Moore',
        email: 'kevin.moore@bostonmedical.org',
        password: password,
        role: 'clinician',
        institution: institutions[0]._id,
        clinicianTags: ['Engineering Assistant', 'Technician'],
        active: true,
        createdBy: institutionAdmins[0]._id
      },
      // California Rehab Clinicians
      {
        name: 'Dr. Laura Bennett',
        email: 'laura.bennett@cali-rehab.org',
        password: password,
        role: 'clinician',
        institution: institutions[1]._id,
        clinicianTags: ['Occupational Therapist', 'Physical Therapist'],
        active: true,
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'Dr. Steven Cooper',
        email: 'steven.cooper@cali-rehab.org',
        password: password,
        role: 'clinician',
        institution: institutions[1]._id,
        clinicianTags: ['Physical Therapist', 'Technician'],
        active: true,
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'Dr. Nicole Price',
        email: 'nicole.price@cali-rehab.org',
        password: password,
        role: 'clinician',
        institution: institutions[1]._id,
        clinicianTags: ['Intake Coordinator'],
        active: true,
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'Dr. Ryan Hughes',
        email: 'ryan.hughes@cali-rehab.org',
        password: password,
        role: 'clinician',
        institution: institutions[1]._id,
        clinicianTags: ['Engineering Assistant'],
        active: true,
        createdBy: institutionAdmins[1]._id
      },
      // Seattle AT Center Clinicians
      {
        name: 'Dr. Michelle Young',
        email: 'michelle.young@seattle-at.org',
        password: password,
        role: 'clinician',
        institution: institutions[2]._id,
        clinicianTags: ['Occupational Therapist'],
        active: true,
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Dr. Brian Collins',
        email: 'brian.collins@seattle-at.org',
        password: password,
        role: 'clinician',
        institution: institutions[2]._id,
        clinicianTags: ['Physical Therapist', 'Technician'],
        active: true,
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Dr. Angela Stewart',
        email: 'angela.stewart@seattle-at.org',
        password: password,
        role: 'clinician',
        institution: institutions[2]._id,
        clinicianTags: ['Intake Coordinator', 'Occupational Therapist'],
        active: true,
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Dr. Gregory Russell',
        email: 'gregory.russell@seattle-at.org',
        password: password,
        role: 'clinician',
        institution: institutions[2]._id,
        clinicianTags: ['Engineering Assistant', 'Technician'],
        active: true,
        createdBy: institutionAdmins[2]._id
      }
    ]);
    console.log(`✅ Created ${clinicians.length} clinicians\n`);

    // ==================== STEP 8: Create Clinic Users ====================
    console.log('🏪 Creating Clinic Users...');
    const clinicUsers = await User.create([
      {
        name: 'Dr. Rachel Morgan',
        email: 'rachel@downtown-therapy.com',
        password: password,
        role: 'clinic',
        clinicName: 'Downtown Therapy Clinic',
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Dr. Jonathan Pierce',
        email: 'jonathan@mobility-specialists.com',
        password: password,
        role: 'clinic',
        clinicName: 'Mobility Specialists Center',
        active: true,
        createdBy: superAdmin._id
      },
      {
        name: 'Dr. Samantha Brooks',
        email: 'samantha@adaptive-care.com',
        password: password,
        role: 'clinic',
        clinicName: 'Adaptive Care Clinic',
        active: true,
        createdBy: superAdmin._id
      }
    ]);
    console.log(`✅ Created ${clinicUsers.length} clinic users\n`);

    // ==================== STEP 9: Create Devices ====================
    console.log('🦽 Creating Devices...');

    // Company Devices
    const companyDevices = [];

    // MediTech Devices (5)
    const meditechDevices = await Device.create([
      {
        name: 'PowerChair Pro X1',
        description: 'Advanced power wheelchair with tilt and recline',
        type: 'Mobility Aid',
        specifications: { weight: '250 lbs', speed: '6 mph', range: '15 miles' },
        status: 'Completed',
        company: companies[0]._id,
        ownerType: 'company',
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'SmartScooter 300',
        description: 'Portable mobility scooter with smart navigation',
        type: 'Mobility Aid',
        specifications: { weight: '180 lbs', speed: '5 mph', range: '12 miles' },
        status: 'Completed',
        company: companies[0]._id,
        ownerType: 'company',
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'UltraLite Manual Chair',
        description: 'Lightweight manual wheelchair for active users',
        type: 'Mobility Aid',
        specifications: { weight: '25 lbs', width: '24 inches' },
        status: 'Completed',
        company: companies[0]._id,
        ownerType: 'company',
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'PowerChair Elite',
        description: 'High-performance power wheelchair for outdoor use',
        type: 'Mobility Aid',
        specifications: { weight: '280 lbs', speed: '8 mph', range: '20 miles' },
        status: 'Completed',
        company: companies[0]._id,
        ownerType: 'company',
        createdBy: companyAdmins[0]._id
      },
      {
        name: 'Transport Chair Plus',
        description: 'Compact transport wheelchair for easy mobility',
        type: 'Mobility Aid',
        specifications: { weight: '35 lbs', width: '22 inches' },
        status: 'Completed',
        company: companies[0]._id,
        ownerType: 'company',
        createdBy: companyAdmins[0]._id
      }
    ]);
    companyDevices.push(...meditechDevices);

    // Mobility Innovations Devices (5)
    const mobilityDevices = await Device.create([
      {
        name: 'InnoChair 2000',
        description: 'Innovative seating system with pressure relief',
        type: 'Mobility Aid',
        specifications: { weight: '260 lbs', speed: '6.5 mph', range: '18 miles' },
        status: 'Completed',
        company: companies[1]._id,
        ownerType: 'company',
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'FlexiScoot Pro',
        description: 'Flexible mobility scooter for indoor/outdoor use',
        type: 'Mobility Aid',
        specifications: { weight: '200 lbs', speed: '5.5 mph', range: '15 miles' },
        status: 'Completed',
        company: companies[1]._id,
        ownerType: 'company',
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'SportActive Manual',
        description: 'Sport manual wheelchair for active lifestyle',
        type: 'Mobility Aid',
        specifications: { weight: '22 lbs', width: '24 inches' },
        status: 'Completed',
        company: companies[1]._id,
        ownerType: 'company',
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'StandUp PowerChair',
        description: 'Standing power wheelchair with lift mechanism',
        type: 'Mobility Aid',
        specifications: { weight: '300 lbs', speed: '5 mph', range: '12 miles' },
        status: 'Completed',
        company: companies[1]._id,
        ownerType: 'company',
        createdBy: companyAdmins[1]._id
      },
      {
        name: 'TravelLite Folding',
        description: 'Folding transport chair for easy travel',
        type: 'Mobility Aid',
        specifications: { weight: '28 lbs', width: '20 inches' },
        status: 'Completed',
        company: companies[1]._id,
        ownerType: 'company',
        createdBy: companyAdmins[1]._id
      }
    ]);
    companyDevices.push(...mobilityDevices);

    // AccessAbility Devices (5)
    const accessDevices = await Device.create([
      {
        name: 'AccessPower 500',
        description: 'Accessible power wheelchair with advanced controls',
        type: 'Mobility Aid',
        specifications: { weight: '270 lbs', speed: '7 mph', range: '17 miles' },
        status: 'Completed',
        company: companies[2]._id,
        ownerType: 'company',
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'EasyRide Scooter',
        description: 'Easy-to-use mobility scooter with comfort seat',
        type: 'Mobility Aid',
        specifications: { weight: '190 lbs', speed: '5 mph', range: '14 miles' },
        status: 'Completed',
        company: companies[2]._id,
        ownerType: 'company',
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'ComfortFit Manual',
        description: 'Ergonomic manual wheelchair with adjustable features',
        type: 'Mobility Aid',
        specifications: { weight: '27 lbs', width: '24 inches' },
        status: 'Completed',
        company: companies[2]._id,
        ownerType: 'company',
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'AllTerrain PowerChair',
        description: 'All-terrain power wheelchair for outdoor adventures',
        type: 'Mobility Aid',
        specifications: { weight: '290 lbs', speed: '7.5 mph', range: '22 miles' },
        status: 'Completed',
        company: companies[2]._id,
        ownerType: 'company',
        createdBy: companyAdmins[2]._id
      },
      {
        name: 'CompactCarry Transport',
        description: 'Ultra-compact transport chair for caregivers',
        type: 'Mobility Aid',
        specifications: { weight: '32 lbs', width: '21 inches' },
        status: 'Completed',
        company: companies[2]._id,
        ownerType: 'company',
        createdBy: companyAdmins[2]._id
      }
    ]);
    companyDevices.push(...accessDevices);

    // Institution Devices (5 per institution)
    const institutionDevices = [];

    const bostonDevices = await Device.create([
      {
        name: 'Boston Medical Standard Wheelchair',
        description: 'Standard power wheelchair for medical facility use',
        type: 'Mobility Aid',
        specifications: { weight: '240 lbs', speed: '5 mph' },
        status: 'Completed',
        institution: institutions[0]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'BMC Rehab Manual Chair',
        description: 'Rehabilitation manual wheelchair with adjustable components',
        type: 'Mobility Aid',
        specifications: { weight: '30 lbs', width: '24 inches' },
        status: 'Completed',
        institution: institutions[0]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'BMC Transport System',
        description: 'Medical transport chair with safety features',
        type: 'Mobility Aid',
        specifications: { weight: '38 lbs', width: '22 inches' },
        status: 'Completed',
        institution: institutions[0]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'BMC Pediatric Wheelchair',
        description: 'Specialized pediatric wheelchair',
        type: 'Mobility Aid',
        specifications: { weight: '20 lbs', width: '18 inches' },
        status: 'Completed',
        institution: institutions[0]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[0]._id
      },
      {
        name: 'BMC Bariatric Chair',
        description: 'Heavy-duty bariatric wheelchair',
        type: 'Mobility Aid',
        specifications: { weight: '350 lbs', capacity: '500 lbs' },
        status: 'Completed',
        institution: institutions[0]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[0]._id
      }
    ]);
    institutionDevices.push(...bostonDevices);

    const caliDevices = await Device.create([
      {
        name: 'CRI Therapy PowerChair',
        description: 'Therapeutic power wheelchair for rehabilitation',
        type: 'Mobility Aid',
        specifications: { weight: '255 lbs', speed: '5.5 mph' },
        status: 'Completed',
        institution: institutions[1]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'CRI Active Manual',
        description: 'Active rehabilitation manual wheelchair',
        type: 'Mobility Aid',
        specifications: { weight: '26 lbs', width: '24 inches' },
        status: 'Completed',
        institution: institutions[1]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'CRI Sport Wheelchair',
        description: 'Sports wheelchair for adaptive athletics',
        type: 'Mobility Aid',
        specifications: { weight: '21 lbs', width: '26 inches' },
        status: 'Completed',
        institution: institutions[1]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'CRI Tilt-in-Space',
        description: 'Tilt-in-space wheelchair for positioning',
        type: 'Mobility Aid',
        specifications: { weight: '280 lbs', tilt: '45 degrees' },
        status: 'Completed',
        institution: institutions[1]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[1]._id
      },
      {
        name: 'CRI Mobility Trainer',
        description: 'Training wheelchair for skill development',
        type: 'Mobility Aid',
        specifications: { weight: '28 lbs', width: '24 inches' },
        status: 'Completed',
        institution: institutions[1]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[1]._id
      }
    ]);
    institutionDevices.push(...caliDevices);

    const seattleDevices = await Device.create([
      {
        name: 'Seattle AT Evaluation Chair',
        description: 'Evaluation wheelchair with multiple adjustments',
        type: 'Mobility Aid',
        specifications: { weight: '265 lbs', speed: '6 mph' },
        status: 'Completed',
        institution: institutions[2]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Seattle AT Custom Manual',
        description: 'Custom-fit manual wheelchair',
        type: 'Mobility Aid',
        specifications: { weight: '24 lbs', width: '24 inches' },
        status: 'Completed',
        institution: institutions[2]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Seattle AT Tech Demo Unit',
        description: 'Technology demonstration wheelchair',
        type: 'Mobility Aid',
        specifications: { weight: '275 lbs', features: 'Advanced controls' },
        status: 'Completed',
        institution: institutions[2]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Seattle AT Standing Frame',
        description: 'Standing frame wheelchair for therapy',
        type: 'Mobility Aid',
        specifications: { weight: '290 lbs', standing: 'Yes' },
        status: 'Completed',
        institution: institutions[2]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[2]._id
      },
      {
        name: 'Seattle AT Seating Simulator',
        description: 'Seating evaluation simulator',
        type: 'Mobility Aid',
        specifications: { weight: '35 lbs', adjustable: 'Full' },
        status: 'Completed',
        institution: institutions[2]._id,
        ownerType: 'institution',
        createdBy: institutionAdmins[2]._id
      }
    ]);
    institutionDevices.push(...seattleDevices);

    console.log(`✅ Created ${companyDevices.length + institutionDevices.length} devices\n`);

    // ==================== STEP 10: Create Patients ====================
    console.log('👤 Creating Patients...');
    const patients = await Patient.create([
      // Company Patients (6)
      {
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: new Date('1985-03-15'),
        gender: 'male',
        email: 'john.smith@email.com',
        contactInfo: { name: 'Jane Smith', phone: '+1-555-1001', relationship: 'Spouse' },
        company: companies[0]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[0]._id
      },
      {
        firstName: 'Mary',
        lastName: 'Johnson',
        dateOfBirth: new Date('1978-07-22'),
        gender: 'female',
        email: 'mary.johnson@email.com',
        contactInfo: { name: 'Tom Johnson', phone: '+1-555-1002', relationship: 'Spouse' },
        company: companies[0]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[1]._id
      },
      {
        firstName: 'Robert',
        lastName: 'Williams',
        dateOfBirth: new Date('1992-11-08'),
        gender: 'male',
        email: 'robert.williams@email.com',
        contactInfo: { name: 'Sarah Williams', phone: '+1-555-1003', relationship: 'Sister' },
        company: companies[0]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[2]._id
      },
      {
        firstName: 'Patricia',
        lastName: 'Brown',
        dateOfBirth: new Date('1965-04-30'),
        gender: 'female',
        email: 'patricia.brown@email.com',
        contactInfo: { name: 'Michael Brown', phone: '+1-555-1004', relationship: 'Son' },
        company: companies[1]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[4]._id
      },
      {
        firstName: 'James',
        lastName: 'Wilson',
        dateOfBirth: new Date('1988-06-25'),
        gender: 'male',
        email: 'james.wilson@email.com',
        contactInfo: { name: 'Linda Wilson', phone: '+1-555-1005', relationship: 'Mother' },
        company: companies[1]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[5]._id
      },
      {
        firstName: 'Susan',
        lastName: 'Anderson',
        dateOfBirth: new Date('1977-05-21'),
        gender: 'female',
        email: 'susan.anderson@email.com',
        contactInfo: { name: 'David Anderson', phone: '+1-555-1006', relationship: 'Brother' },
        company: companies[2]._id,
        createdByRole: 'company_staff',
        createdBy: companyStaff[8]._id
      },
      // Institution Patients (3)
      {
        firstName: 'Thomas',
        lastName: 'Jackson',
        dateOfBirth: new Date('1968-01-14'),
        gender: 'male',
        email: 'thomas.jackson@email.com',
        contactInfo: { name: 'Nancy Jackson', phone: '+1-555-2001', relationship: 'Spouse' },
        institution: institutions[0]._id,
        createdByRole: 'clinician',
        createdBy: clinicians[0]._id
      },
      {
        firstName: 'Karen',
        lastName: 'Martin',
        dateOfBirth: new Date('1965-07-05'),
        gender: 'female',
        email: 'karen.martin@email.com',
        contactInfo: { name: 'Daniel Martin', phone: '+1-555-2002', relationship: 'Spouse' },
        institution: institutions[1]._id,
        createdByRole: 'clinician',
        createdBy: clinicians[4]._id
      },
      {
        firstName: 'Paul',
        lastName: 'Martinez',
        dateOfBirth: new Date('1995-08-23'),
        gender: 'male',
        email: 'paul.martinez@email.com',
        contactInfo: { name: 'Betty Martinez', phone: '+1-555-2003', relationship: 'Mother' },
        institution: institutions[2]._id,
        createdByRole: 'clinician',
        createdBy: clinicians[8]._id
      },
      // Clinic Patient (1)
      {
        firstName: 'Helen',
        lastName: 'Robinson',
        dateOfBirth: new Date('1969-11-30'),
        gender: 'female',
        email: 'helen.robinson@email.com',
        contactInfo: { name: 'Steven Robinson', phone: '+1-555-3001', relationship: 'Spouse' },
        createdByRole: 'clinic',
        createdBy: clinicUsers[0]._id
      }
    ]);
    console.log(`✅ Created ${patients.length} patients\n`);

    // ==================== STEP 11: Create Device Mappings with Tracking ====================
    console.log('📦 Creating Device Mappings with Tracking IDs...');

    const { generateTrackingId } = require('../src/utils/tracking');

    const deviceMappings = await DeviceMapping.create([
      // Company Orders (6)
      {
        patient: patients[0]._id,
        device: companyDevices[0]._id,
        mappingName: 'John Smith - PowerChair Pro X1 Order',
        orderType: 'general',
        status: 'draft',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Initial consultation completed',
        createdBy: companyStaff[0]._id,
        createdByCompany: companies[0]._id
      },
      {
        patient: patients[1]._id,
        device: companyDevices[1]._id,
        mappingName: 'Mary Johnson - SmartScooter 300 Order',
        orderType: 'general',
        status: 'approved',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Approved for delivery',
        createdBy: companyStaff[1]._id,
        createdByCompany: companies[0]._id
      },
      {
        patient: patients[2]._id,
        device: companyDevices[2]._id,
        mappingName: 'Robert Williams - UltraLite Manual Chair Order',
        orderType: 'general',
        status: 'in_progress',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Device being prepared',
        createdBy: companyStaff[2]._id,
        createdByCompany: companies[0]._id
      },
      {
        patient: patients[3]._id,
        device: companyDevices[5]._id,
        mappingName: 'Patricia Brown - InnoChair 2000 Order',
        orderType: 'general',
        status: 'approved',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Delivered successfully',
        createdBy: companyStaff[4]._id,
        createdByCompany: companies[1]._id
      },
      {
        patient: patients[4]._id,
        device: companyDevices[6]._id,
        mappingName: 'James Wilson - FlexiScoot Pro Order',
        orderType: 'general',
        status: 'draft',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Awaiting approval',
        createdBy: companyStaff[5]._id,
        createdByCompany: companies[1]._id
      },
      {
        patient: patients[5]._id,
        device: companyDevices[10]._id,
        mappingName: 'Susan Anderson - AccessPower 500 Order',
        orderType: 'general',
        status: 'approved',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Insurance approved',
        createdBy: companyStaff[8]._id,
        createdByCompany: companies[2]._id
      },
      // Institution Orders (3)
      {
        patient: patients[6]._id,
        device: institutionDevices[0]._id,
        mappingName: 'Thomas Jackson - BMC Standard Wheelchair Order',
        orderType: 'general',
        status: 'draft',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Clinical evaluation scheduled',
        createdBy: clinicians[0]._id,
        createdByInstitution: institutions[0]._id
      },
      {
        patient: patients[7]._id,
        device: institutionDevices[5]._id,
        mappingName: 'Karen Martin - CRI Therapy PowerChair Order',
        orderType: 'general',
        status: 'approved',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Rehabilitation plan approved',
        createdBy: clinicians[4]._id,
        createdByInstitution: institutions[1]._id
      },
      {
        patient: patients[8]._id,
        device: institutionDevices[10]._id,
        mappingName: 'Paul Martinez - Seattle AT Evaluation Chair Order',
        orderType: 'general',
        status: 'in_progress',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'AT evaluation in progress',
        createdBy: clinicians[8]._id,
        createdByInstitution: institutions[2]._id
      },
      // Clinic Order (1)
      {
        patient: patients[9]._id,
        device: companyDevices[0]._id,
        mappingName: 'Helen Robinson - PowerChair Pro X1 Order',
        orderType: 'general',
        status: 'approved',
        trackingId: generateTrackingId(),
        emailSent: true,
        trackingEmailSentAt: new Date(),
        notes: 'Private clinic order completed',
        createdBy: clinicUsers[0]._id,
        createdByClinic: 'Downtown Therapy Clinic'
      }
    ]);
    console.log(`✅ Created ${deviceMappings.length} device mappings with tracking IDs\n`);



    // ==================== SUMMARY ====================
    console.log('\n' + '='.repeat(60));
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📊 Summary:');
    console.log(`   • SuperAdmin: 1`);
    console.log(`   • Companies: ${companies.length}`);
    console.log(`   • Company Admins: ${companyAdmins.length}`);
    console.log(`   • Company Staff: ${companyStaff.length}`);
    console.log(`   • Institutions: ${institutions.length}`);
    console.log(`   • Institution Admins: ${institutionAdmins.length}`);
    console.log(`   • Clinicians: ${clinicians.length}`);
    console.log(`   • Clinic Users: ${clinicUsers.length}`);
    console.log(`   • Devices: ${companyDevices.length + institutionDevices.length}`);
    console.log(`   • Patients: ${patients.length}`);
    console.log(`   • Device Mappings: ${deviceMappings.length}`);
    console.log(`\n   Total Users: ${1 + companyAdmins.length + companyStaff.length + institutionAdmins.length + clinicians.length + clinicUsers.length}`);

    console.log('\n🔑 Default Password for ALL Users: Test123!');
    console.log('\n✅ Database is ready for testing!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
