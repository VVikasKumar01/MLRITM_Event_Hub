// Backend/test-scenarios.js
// Verification of Core Business Logic & Rules
const { detectBranch } = require('./utils/branchDetector');
const { isValidRedirectUrl } = require('./utils/safeRedirect');
const { generateRegistrationsCsv } = require('./utils/csvExporter');

console.log('─── RUNNING VERIFICATION SUITE ───\n');

// Test Suite A: Branch Auto-Detection
console.log('▶ Test Suite A: Roll Number Branch Auto-Detection');
const testCases = [
  { roll: '237Y1A05F9', expected: 'CSE' },
  { roll: '227Y1A6623', expected: 'CSM' },
  { roll: '217Y1A6701', expected: 'CSD' },
  { roll: '247Y1A1245', expected: 'IT' },
  { roll: '237Y1A0412', expected: 'ECE' },
  { roll: '227Y1A0234', expected: 'EEE' },
  { roll: '207Y1A0399', expected: 'Mechanical' },
  { roll: '217Y1A0105', expected: 'Civil' },
  { roll: '237Y1A6208', expected: 'CSC' }
];

let branchTestsPassed = true;
testCases.forEach(tc => {
  const result = detectBranch(tc.roll);
  if (result === tc.expected) {
    console.log(`  ✓ Roll ${tc.roll} correctly resolved to ${result}`);
  } else {
    console.error(`  ✗ Roll ${tc.roll} failed: Expected ${tc.expected}, got ${result}`);
    branchTestsPassed = false;
  }
});

// Test Suite B: Safe URL Validation
console.log('\n▶ Test Suite B: Safe Redirect URL Validation');
const urlTests = [
  { url: 'https://docs.google.com/forms/d/e/1FAIpQLSc/viewform', valid: true },
  { url: 'http://mlritm.ac.in/event', valid: true },
  { url: 'javascript:alert(1)', valid: false },
  { url: 'data:text/html,<script>window.location="http://evil.com"</script>', valid: false },
  { url: 'ftp://badurl.com', valid: false },
  { url: '', valid: false }
];

let urlTestsPassed = true;
urlTests.forEach(u => {
  const isV = isValidRedirectUrl(u.url);
  if (isV === u.valid) {
    console.log(`  ✓ "${u.url || '(empty)'}" -> ${isV ? 'Allowed' : 'Rejected'}`);
  } else {
    console.error(`  ✗ "${u.url}" validation failed: Expected ${u.valid}, got ${isV}`);
    urlTestsPassed = false;
  }
});

// Test Suite C: CSV Generation
console.log('\n▶ Test Suite C: Excel-Compatible CSV Generation');
const mockRegistrations = [
  {
    registrationId: 'CEH-2026-TEST01',
    eventTitle: 'HackSprint 2026',
    participationType: 'Team',
    teamName: 'CodeTitans',
    totalMembers: 2,
    registrationStatus: 'Confirmed',
    externalRedirectStatus: 'Redirected',
    createdAt: new Date().toISOString(),
    members: [
      {
        fullName: 'Vikas Kumar',
        rollNumber: '237Y1A05F9',
        branch: 'CSE',
        year: '3rd Year',
        section: 'A',
        email: 'vikas@test.com',
        contactNumber: '9876543210',
        isTeamLeader: true
      },
      {
        fullName: 'Rahul Sharma',
        rollNumber: '237Y1A05G2',
        branch: 'CSE',
        year: '3rd Year',
        section: 'B',
        email: 'rahul@test.com',
        contactNumber: '9876543211',
        isTeamLeader: false
      }
    ]
  }
];

const csvOutput = generateRegistrationsCsv(mockRegistrations);
const hasBOM = csvOutput.charCodeAt(0) === 0xFEFF;
const hasHeaders = csvOutput.includes('Registration ID,Event Title,Participation Type');
const hasLeader = csvOutput.includes('"Vikas Kumar"') && csvOutput.includes('"YES"');
const hasMember = csvOutput.includes('"Rahul Sharma"') && csvOutput.includes('"NO"');

if (hasBOM && hasHeaders && hasLeader && hasMember) {
  console.log('  ✓ CSV generated with UTF-8 BOM, standard headers, and individual member rows');
} else {
  console.error('  ✗ CSV generation failed verification checks');
}

console.log('\n─── SUITE EXECUTION COMPLETED ───');

