// Backend/utils/branchDetector.js

const DEFAULT_BRANCH_MAPPING = {
  'A05': 'CSE',
  'A01': 'Civil',
  'A03': 'Mechanical',
  'A67': 'CSD',
  'A66': 'CSM',
  'A04': 'ECE',
  'A02': 'EEE',
  'A62': 'CSC',
  'A12': 'IT'
};

/**
 * Detects the college branch code from a student roll number.
 * Typical format examples: 237Y1A05F9 -> A05 -> CSE
 * @param {string} rollNumber 
 * @param {object} customMapping optional override mapping
 * @returns {string|null} detected branch or null
 */
function detectBranch(rollNumber, customMapping = {}) {
  if (!rollNumber || typeof rollNumber !== 'string') return null;
  const cleaned = rollNumber.toUpperCase().trim();
  const mapping = { ...DEFAULT_BRANCH_MAPPING, ...customMapping };

  // Check exact pattern or substring match (e.g. 1A05, A05, etc.)
  for (const [code, branch] of Object.entries(mapping)) {
    const normalizedCode = code.toUpperCase();
    if (cleaned.includes(normalizedCode)) {
      return branch;
    }
  }

  // Regex check for 1Axx, 5Axx patterns
  const match = cleaned.match(/1A([0-9A-Z]{2})/i);
  if (match && match[1]) {
    const code = 'A' + match[1].toUpperCase();
    if (mapping[code]) return mapping[code];
  }

  return null;
}

module.exports = {
  DEFAULT_BRANCH_MAPPING,
  detectBranch
};

