// backend/seeders/clearDatabase.js
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/user.model');
const Company = require('../src/models/company.model');
const Institution = require('../src/models/institution.model');
const Device = require('../src/models/device.model');
const Patient = require('../src/models/patient.model');
const DeviceMapping = require('../src/models/deviceMapping.model');
const Assessment = require('../src/models/assessment.model');
const PlatformSettings = require('../src/models/platformSettings.model');

const clearDatabase = async () => {
  try {
    console.log('🗑️  Connecting to database...');
    await mongoose.connect(process.env.MONGO_URL);
    console.log('✅ Connected to database');

    console.log('\n🗑️  Clearing all collections...');

    // Clear all collections
    await User.deleteMany({});
    console.log('✅ Cleared Users');

    await Company.deleteMany({});
    console.log('✅ Cleared Companies');

    await Institution.deleteMany({});
    console.log('✅ Cleared Institutions');

    await Device.deleteMany({});
    console.log('✅ Cleared Devices');

    await Patient.deleteMany({});
    console.log('✅ Cleared Patients');

    await DeviceMapping.deleteMany({});
    console.log('✅ Cleared Device Mappings');

    await Assessment.deleteMany({});
    console.log('✅ Cleared Assessments');

    await PlatformSettings.deleteMany({});
    console.log('✅ Cleared Platform Settings');

    console.log('\n🎉 Database cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

clearDatabase();
