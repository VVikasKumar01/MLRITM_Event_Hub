// Backend/seed-events.js
// Run: node seed-events.js
// Populates rich sample events across categories with both individual & team participation
const mongoose = require('mongoose');
const dns = require('dns');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/valorous2k26';
const { Event } = require('./models/Event');

const SAMPLE_EVENTS = [
  {
    title: 'HackSprint 2026: 24-Hour AI & Web3 Hackathon',
    eventName: 'HackSprint 2026: 24-Hour AI & Web3 Hackathon',
    category: 'Hackathons',
    organizer: 'Department of Computer Science & Engineering · MLRITM',
    mode: 'Offline',
    venue: 'MLRITM Innovation Hub & CSE Lab Block 3',
    eventDate: 'April 15–16, 2026 (Starts 09:00 AM)',
    registrationDeadline: '2026-04-10T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in/hacksprint2026',
    eligibility: 'Open to all engineering students (B.Tech / M.Tech / MCA)',
    shortDescription: 'Build real-world prototypes tackling AI, Decentralized Systems, and Smart Campus challenges in a high-intensity 24-hour sprint.',
    fullDescription: 'HackSprint 2026 is MLRITM\'s flagship annual hackathon bringing together passionate developers, designers, and innovators. Teams will be given problem statements on the morning of Day 1 and have exactly 24 hours to architect, code, and deploy a functioning prototype. Mentors from top tech firms will be present on-site throughout the night.',
    rules: [
      'Teams must consist of 2 to 4 members from any accredited institution.',
      'All code and assets must be written during the 24-hour hackathon window.',
      'Pre-existing libraries, open-source frameworks, and APIs are permitted with proper attribution.',
      'Mandatory check-ins at 6-hour intervals with designated mentors.',
      'Working prototype and a 5-minute live demo required for final jury judging.'
    ],
    poster: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    prize: '₹35,000 Total Cash Prize + Internship Interviews',
    coordinator: 'Prof. Rahul Mehta & Dr. Priya Sharma',
    contact: '+91 98765 11111 / +91 98765 43210',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  },
  {
    title: 'Code Clash: Speed Algorithmic Programming Championship',
    eventName: 'Code Clash: Speed Algorithmic Programming Championship',
    category: 'Coding Competitions',
    organizer: 'Coding & Algorithms Club · IT Department',
    mode: 'Offline',
    venue: 'IT Systems Lab 201 & 202',
    eventDate: 'April 15, 2026 (10:00 AM – 01:00 PM)',
    registrationDeadline: '2026-04-12T18:00:00',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Individual students across all branches and years',
    shortDescription: 'Solve 6 complex data structures and algorithmic puzzles under intense time pressure.',
    fullDescription: 'Code Clash puts your raw algorithmic intuition, speed, and edge-case handling to the test. Hosted on an isolated automated evaluation platform, participants will solve problems ranging from dynamic programming and graph algorithms to number theory.',
    rules: [
      'Individual participation only.',
      'Allowed languages: C, C++, Java, Python 3, Rust.',
      'Strict penalty for incorrect submissions (time penalty).',
      'Plagiarism or tab switching automatically disqualifies the participant.'
    ],
    poster: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    prize: '₹12,000 Cash + Gold Medal + Certificate of Excellence',
    coordinator: 'Prof. Sneha Rao',
    contact: '+91 87654 32100',
    status: 'Published',
    featured: true,
    department: 'IT',
    eventType: 'Technical'
  },
  {
    title: 'Edge AI & Autonomous Robotics Workshop',
    eventName: 'Edge AI & Autonomous Robotics Workshop',
    category: 'Workshops',
    organizer: 'Department of ECE & IEEE Student Branch',
    mode: 'Hybrid',
    venue: 'ECE Innovation Studio & Online Live Stream',
    eventDate: 'April 14, 2026 (09:30 AM – 04:30 PM)',
    registrationDeadline: '2026-04-13T20:00:00',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Open to 1st, 2nd, 3rd, and 4th-year engineering students',
    shortDescription: 'Hands-on practical training on deploying TinyML models on microcontrollers and embedded ROS platforms.',
    fullDescription: 'Learn how to train lightweight machine learning vision models and run real-time inference on edge hardware (ESP32-CAM and Raspberry Pi). Every offline attendee gets hardware access during the lab session.',
    rules: [
      'Laptops with Python 3.9+ installed are mandatory for practical sessions.',
      'Physical component kits will be loaned during laboratory exercises.',
      'Certificate of completion issued to attendees completing all three lab modules.'
    ],
    poster: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    prize: 'Hardware Kit Giveaways + Certified Credentials',
    coordinator: 'Dr. Venkat Reddy',
    contact: '+91 97000 11111',
    status: 'Published',
    featured: false,
    department: 'ECE',
    eventType: 'Technical'
  },
  {
    title: 'Project Expo 2026: Inter-College Engineering Innovation Showcase',
    eventName: 'Project Expo 2026: Inter-College Engineering Innovation Showcase',
    category: 'Project Competitions',
    organizer: 'R&D Cell & Institutional Innovation Council · MLRITM',
    mode: 'Offline',
    venue: 'MLRITM Central Auditorium & Quadrangle',
    eventDate: 'April 16, 2026 (10:00 AM – 05:00 PM)',
    registrationDeadline: '2026-04-11T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: '',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Diploma, B.Tech, M.Tech, and MCA student teams',
    shortDescription: 'Exhibit your working prototypes, hardware projects, software systems, and patentable engineering innovations.',
    fullDescription: 'A mega exhibition open to engineering teams across Telangana and Andhra Pradesh. Showcase your hardware or software project to industry judges, investors, and faculty panels.',
    rules: [
      'Teams of 2 to 4 members.',
      'Must have a working prototype or simulation demonstration.',
      'Standard poster size (3ft x 2ft) summarizing objective, methodology, and results.',
      'Power supply and tables provided on site.'
    ],
    poster: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
    prize: '₹25,000 for 1st Place · ₹15,000 for 2nd Place · Incubation Support',
    coordinator: 'Dr. Kiran Babu & Dr. Anil Kumar',
    contact: '+91 95000 11111',
    status: 'Published',
    featured: true,
    department: 'MECH',
    eventType: 'Technical'
  },
  {
    title: 'Smart City Structural Design & Concrete Challenge',
    eventName: 'Smart City Structural Design & Concrete Challenge',
    category: 'Technical Events',
    organizer: 'Department of Civil Engineering',
    mode: 'Offline',
    venue: 'Civil CAD Studio & Materials Testing Lab',
    eventDate: 'April 15, 2026 (11:00 AM – 04:00 PM)',
    registrationDeadline: '2026-04-12T17:00:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 3,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Civil & Mechanical engineering undergraduates',
    shortDescription: 'Design an earthquake-resistant model and test innovative high-strength sustainable concrete proportions.',
    fullDescription: 'A multi-round competition challenging students to calculate loads, model safe designs in AutoCAD / STAAD.Pro, and cast test cylinders assessed for compression strength at the testing lab.',
    rules: [
      'Teams of 2 or 3 members.',
      'Design phase: 2 hours in CAD lab.',
      'Testing phase: 24-hour cured strength evaluation.'
    ],
    poster: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?auto=format&fit=crop&w=1200&q=80',
    prize: '₹10,000 Cash + Trophy',
    coordinator: 'Prof. Sunitha Reddy',
    contact: '+91 94000 22222',
    status: 'Published',
    featured: false,
    department: 'CIVIL',
    eventType: 'Technical'
  },
  {
    title: 'National Startup Pitch & B-Plan Championship',
    eventName: 'National Startup Pitch & B-Plan Championship',
    category: 'Seminars and Conferences',
    organizer: 'Department of MBA & Entrepreneurship Cell',
    mode: 'Hybrid',
    venue: 'MBA Executive Seminar Hall',
    eventDate: 'April 15, 2026 (02:00 PM – 06:00 PM)',
    registrationDeadline: '2026-04-10T20:00:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Open to all UG and PG students with viable business models',
    shortDescription: 'Pitch your breakthrough startup idea to venture capitalists, angel investors, and seasoned founders.',
    fullDescription: 'Pitch your business idea with financial projections, market sizing, and go-to-market plan. Top teams receive direct angel investor consideration and incubation space.',
    rules: [
      'Teams of 2 to 4 members.',
      '10-minute slide pitch + 5-minute Q&A with judge panel.',
      'Executive summary PDF submission prior to event day.'
    ],
    poster: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    prize: '₹20,000 Cash + Seed Grant Opportunities',
    coordinator: 'Dr. Sunita Kapoor',
    contact: '+91 93000 11111',
    status: 'Published',
    featured: false,
    department: 'MBA',
    eventType: 'Non-Technical'
  },
  {
    title: 'Battle of the Bands & Battle of Steps: Cultural Fest',
    eventName: 'Battle of the Bands & Battle of Steps: Cultural Fest',
    category: 'Cultural Events',
    organizer: 'Student Activity Council & Cultural Club',
    mode: 'Offline',
    venue: 'MLRITM Open Air Theatre',
    eventDate: 'April 16, 2026 (Starts 05:00 PM)',
    registrationDeadline: '2026-04-13T23:59:00',
    participationType: 'Team',
    minTeamSize: 3,
    maxTeamSize: 8,
    originalRegistrationUrl: '',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Collegiate music and dance crews',
    shortDescription: 'Live high-energy acoustic, rock, and choreography battle under the stars.',
    fullDescription: 'The grand finale of the fest featuring top campus bands and dance crews competing for the trophy and a showcase spot on the DJ night stage.',
    rules: [
      'Teams of 3 to 8 members.',
      'Performance time: 10 minutes maximum including sound check.',
      'No explicit language or gestures allowed.'
    ],
    poster: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    prize: '₹20,000 + Best Band & Best Choreography Trophies',
    coordinator: 'Prof. Varun Singh',
    contact: '+91 92000 11111',
    status: 'Published',
    featured: true,
    department: 'PACE',
    eventType: 'Non-Technical'
  },
  {
    title: 'Inter-College E-Sports & BGMI LAN Tournament',
    eventName: 'Inter-College E-Sports & BGMI LAN Tournament',
    category: 'Sports Events',
    organizer: 'Gaming Society & Physical Education Department',
    mode: 'Offline',
    venue: 'Indoor Sports Arena & Gaming Lounge',
    eventDate: 'April 15, 2026 (01:00 PM – 07:00 PM)',
    registrationDeadline: '2026-04-12T23:59:00',
    participationType: 'Team',
    minTeamSize: 4,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc-BM0zNPxkb_yivh8wn2MgNddvRvMFWdcYmYTQvU4rnnxS1A/viewform',
    officialWebsite: 'https://www.mlritm.ac.in',
    eligibility: 'Open to verified college students with valid college ID',
    shortDescription: 'LAN tournament featuring BGMI and Valorant 5v5 custom lobby brackets.',
    fullDescription: 'Compete in high-stakes tactical LAN matches with live spectator casting and projection on the big screens.',
    rules: [
      'Squad of 4 players (no substitutes allowed mid-bracket).',
      'BYOD (Bring Your Own Device) for mobile games; wired internet supplied.',
      'Zero tolerance for emulators, third-party software, or toxicity.'
    ],
    poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    prize: '₹15,000 Cash Pool + Gaming Accessories',
    coordinator: 'Prof. Ajay Sharma',
    contact: '+91 95000 22222',
    status: 'Published',
    featured: false,
    department: 'MECH',
    eventType: 'Non-Technical'
  },
  {
    title: 'Smart India Hackathon 2026 Internal Scrutiny & Qualifier',
    eventName: 'Smart India Hackathon 2026 Internal Scrutiny & Qualifier',
    category: 'External College Events',
    organizer: 'AICTE / MoE Innovation Cell & MLRITM SPOC',
    mode: 'Hybrid',
    venue: 'Conference Hall A & Google Meet',
    eventDate: 'April 20, 2026 (10:00 AM – 05:00 PM)',
    registrationDeadline: '2026-04-18T23:59:00',
    participationType: 'Team',
    minTeamSize: 6,
    maxTeamSize: 6,
    originalRegistrationUrl: 'https://www.sih.gov.in',
    officialWebsite: 'https://www.sih.gov.in',
    eligibility: 'Teams of 6 students with at least 1 female team member as per SIH guidelines',
    shortDescription: 'Internal collegiate nomination round for the prestigious Smart India Hackathon 2026.',
    fullDescription: 'Mandatory internal college qualifier for all students aiming to represent MLRITM at the national Smart India Hackathon. Evaluated by senior faculty and certified SIH jury evaluators.',
    rules: [
      'Exactly 6 members per team.',
      'At least one female member is mandatory.',
      'Must align with an official SIH 2026 problem statement.'
    ],
    poster: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    prize: 'Official Institutional Nomination to SIH National Portal',
    coordinator: 'Dr. Meher Vani & Prof. Arun Verma',
    contact: '+91 92000 22222',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  }
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB for seeding');

  for (const item of SAMPLE_EVENTS) {
    const existing = await Event.findOne({
      $or: [{ title: item.title }, { eventName: item.eventName }]
    });

    if (existing) {
      console.log(`Updating existing event: ${item.title}`);
      await Event.updateOne({ _id: existing._id }, { $set: item });
    } else {
      console.log(`Inserting new event: ${item.title}`);
      const ev = new Event(item);
      await ev.save();
    }
  }

  console.log('✅ Sample events across all 10 categories successfully updated/seeded!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});

