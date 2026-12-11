// Backend/utils/csvExporter.js

function escapeCsvField(val) {
  if (val === null || val === undefined) return '""';
  let str = String(val);
  // Prevent CSV formula injection in Excel/Sheets (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Generates an Excel-compatible CSV string from registration records
 * @param {Array} registrations 
 * @returns {string} CSV with UTF-8 BOM
 */
function generateRegistrationsCsv(registrations) {
  const headers = [
    'Registration ID',
    'Event Title',
    'Participation Type',
    'Team Name',
    'Total Members',
    'Member Position',
    'Is Leader',
    'Full Name',
    'Roll Number',
    'Branch',
    'Year',
    'Section',
    'Email',
    'Contact Number',
    'Registration Status',
    'External Redirect Status',
    'Created At'
  ];

  const rows = [headers.join(',')];

  registrations.forEach(reg => {
    const regId = reg.registrationId || '';
    const eventTitle = reg.eventTitle || (reg.eventId && reg.eventId.title) || reg.eventName || '';
    const type = reg.participationType || 'Individual';
    const team = reg.teamName || '—';
    const totalMembers = reg.totalMembers || (reg.members ? reg.members.length : 1);
    const status = reg.registrationStatus || 'Confirmed';
    const extStatus = reg.externalRedirectStatus || 'Direct';
    const createdAt = reg.createdAt ? new Date(reg.createdAt).toISOString() : '';

    if (Array.isArray(reg.members) && reg.members.length > 0) {
      reg.members.forEach((m, idx) => {
        const row = [
          escapeCsvField(regId),
          escapeCsvField(eventTitle),
          escapeCsvField(type),
          escapeCsvField(team),
          escapeCsvField(totalMembers),
          escapeCsvField(`Member ${idx + 1}`),
          escapeCsvField(m.isTeamLeader ? 'YES' : 'NO'),
          escapeCsvField(m.fullName),
          escapeCsvField(m.rollNumber),
          escapeCsvField(m.branch),
          escapeCsvField(m.year),
          escapeCsvField(m.section),
          escapeCsvField(m.email),
          escapeCsvField(m.contactNumber),
          escapeCsvField(status),
          escapeCsvField(extStatus),
          escapeCsvField(createdAt)
        ];
        rows.push(row.join(','));
      });
    } else {
      // Fallback single row if members array is empty
      const row = [
        escapeCsvField(regId),
        escapeCsvField(eventTitle),
        escapeCsvField(type),
        escapeCsvField(team),
        escapeCsvField(1),
        escapeCsvField('Member 1'),
        escapeCsvField('YES'),
        escapeCsvField(reg.name || '—'),
        escapeCsvField(reg.rollNumber || '—'),
        escapeCsvField(reg.department || '—'),
        escapeCsvField(reg.year || '—'),
        escapeCsvField(reg.section || '—'),
        escapeCsvField(reg.email || '—'),
        escapeCsvField(reg.phone || '—'),
        escapeCsvField(status),
        escapeCsvField(extStatus),
        escapeCsvField(createdAt)
      ];
      rows.push(row.join(','));
    }
  });

  // Prepend UTF-8 BOM for Excel compatibility
  return '\uFEFF' + rows.join('\r\n');
}

module.exports = {
  generateRegistrationsCsv
};

