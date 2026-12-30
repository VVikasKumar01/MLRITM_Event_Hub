// Backend/seed-events.js
// Run: node Backend/seed-events.js [--replace]
// Populates live & upcoming 2027 events open for registration
const mongoose = require('mongoose');
const dns = require('dns');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/valorous2k26';
const { Event } = require('./models/Event');

const LIVE_EVENTS = [
  {
    title: 'India AI Fest 2027: National AI Hackathon & Robothon',
    eventName: 'India AI Fest 2027: National AI Hackathon & Robothon',
    category: 'Hackathons',
    organizer: 'IAMAI & Nitte Meenakshi Institute of Technology (NMIT), Bengaluru',
    mode: 'Hybrid',
    venue: 'Online Screening · Grand Finale at Bengaluru',
    eventDate: 'February 15–17, 2027',
    registrationDeadline: '2027-01-31T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://www.indiaaifest.com',
    officialWebsite: 'https://www.indiaaifest.com',
    eligibility: 'Open to undergraduate and postgraduate engineering & tech student teams across India',
    shortDescription: 'National-level AI Hackathon and Robothon spanning 11 industry AI tracks with up to ₹4,50,000 in total prizes.',
    fullDescription: 'Organised by the Internet and Mobile Association of India (IAMAI) in partnership with NMIT Bengaluru, India AI Fest 2027 brings student innovators together across 11 industry-focused Artificial Intelligence and Robotics tracks. Shortlisted prototypes advance from online evaluation to the grand finale in Bengaluru.',
    rules: [
      'Teams of 2 to 4 student members.',
      'Select from 11 official AI & Robotics problem tracks.',
      'Online prototype evaluation takes place prior to the February 15, 2027 finals.',
      'Complete institutional registration here and submit final pitch materials on the official portal.'
    ],
    poster: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    prize: 'Up to ₹4,50,000 Total Prize Pool',
    coordinator: 'IAMAI & NMIT Organizing Committee · Campus SPOC',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  },
  {
    title: 'HACK 2027: SIMATS National-Level Hybrid Hackathon',
    eventName: 'HACK 2027: SIMATS National-Level Hybrid Hackathon',
    category: 'External College Events',
    organizer: 'SIMATS Engineering (Saveetha School of Engineering), Chennai',
    mode: 'Hybrid',
    venue: 'Online Screening · 24-Hour Offline Finale at SIMATS Chennai',
    eventDate: 'February 18–19, 2027',
    registrationDeadline: '2027-01-25T23:59:00',
    participationType: 'Team',
    minTeamSize: 3,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://hack2027.in',
    officialWebsite: 'https://hack2027.in',
    eligibility: 'Open to UG & PG engineering and science students in teams of 3–4 members',
    shortDescription: 'Flagship national hybrid hackathon featuring free entry, idea screening, and a 24-hour offline finale in Chennai.',
    fullDescription: 'Hosted by SIMATS Engineering, HACK 2027 brings together 1,000+ student developers from across India. After online idea and PPT shortlisting in late January, selected teams compete in a 24-hour offline grand finale in Chennai.',
    rules: [
      'Teams must consist of 3 to 4 members.',
      'Free registration with mandatory idea/PPT submission during screening.',
      'Original code and working prototypes must be built for the finale.'
    ],
    poster: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    prize: 'National Winner Trophies, Cash Awards & Certificates',
    coordinator: 'SIMATS Hackathon Team',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  },
  {
    title: 'HackTU 8.0: 25-Hour Flagship Coding Hackathon',
    eventName: 'HackTU 8.0: 25-Hour Flagship Coding Hackathon',
    category: 'Hackathons',
    organizer: 'Thapar Institute of Engineering & Technology (TIET), Patiala',
    mode: 'Offline',
    venue: 'TIET Campus, Patiala, Punjab',
    eventDate: 'February 6–7, 2027 (25 Hours)',
    registrationDeadline: '2027-01-18T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://hacktu-8.devfolio.co',
    officialWebsite: 'https://hacktu-8.devfolio.co',
    eligibility: 'Open to university and engineering college students across India',
    shortDescription: '25-hour annual coding and product-building hackathon hosted by TIET coding societies with ~₹1,70,000 in prizes.',
    fullDescription: 'HackTU 8.0 is one of North India’s premier university-run hackathons, bringing developers and designers together for a 25-hour sprint with industry mentors, workshops, and sponsored bounties.',
    rules: [
      'Teams of 2 to 4 student builders.',
      'Complete Devfolio team verification before the January 18 deadline.',
      'Bring valid college ID cards and laptops for the 25-hour sprint.'
    ],
    poster: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    prize: '₹1,70,000+ Prize Pool & Sponsored Bounties',
    coordinator: 'Creative Computing Society, TIET',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  },
  {
    title: 'Lokmanya TechFest 2027: State-Level 24H Hackathon',
    eventName: 'Lokmanya TechFest 2027: State-Level 24H Hackathon',
    category: 'External College Events',
    organizer: 'Lokmanya Institute (Supported by GUJCOST & DST Gujarat)',
    mode: 'Offline',
    venue: 'Ahmedabad, Gujarat',
    eventDate: 'February 1, 2027',
    registrationDeadline: '2027-01-14T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://unstop.com',
    officialWebsite: 'https://unstop.com',
    eligibility: 'Open to college engineering and computer application student teams',
    shortDescription: '24-hour innovation marathon across AI/ML, Cybersecurity, Healthcare, Smart Cities, and FinTech.',
    fullDescription: 'Supported by GUJCOST & DST Gujarat, Lokmanya TechFest 2027 challenges shortlisted student teams to build practical software and hardware solutions over 24 hours across five critical technology domains.',
    rules: [
      'Teams of 2 to 4 students.',
      'Free registration for shortlisted teams.',
      'Solutions must address AI/ML, Cybersecurity, Healthcare, Smart Cities, or FinTech.'
    ],
    poster: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    prize: '₹40,000+ Cash Prize Pool & Recognition',
    coordinator: 'Lokmanya TechFest Organizing Cell',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: false,
    department: 'IT',
    eventType: 'Technical'
  },
  {
    title: 'SSOJet Hackathon India 2027: B2B SaaS Build Challenge',
    eventName: 'SSOJet Hackathon India 2027: B2B SaaS Build Challenge',
    category: 'Coding Competitions',
    organizer: 'SSOJet Developer Ecosystem',
    mode: 'Online',
    venue: 'Remote / Online Submission Portal',
    eventDate: 'January 1 – February 28, 2027',
    registrationDeadline: '2027-02-20T23:59:00',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    originalRegistrationUrl: 'https://ssojet.com/hackathon-in-india-2027',
    officialWebsite: 'https://ssojet.com/hackathon-in-india-2027',
    eligibility: 'Open to Indian student developers and software builders',
    shortDescription: 'Build and ship a functional B2B SaaS product integrating SSOJet authentication for ₹100K+ prizes & SWE interviews.',
    fullDescription: 'A nationwide online build challenge focused on production-ready B2B SaaS engineering. Top 50 performers unlock software engineering interview pathways alongside ₹100K+ in cash prizes.',
    rules: [
      'Individual submission with live deployed web app and public repository.',
      'Must integrate SSOJet sign-in flow cleanly.',
      'Submit working demo video and documentation before February 28, 2027.'
    ],
    poster: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    prize: '₹1,00,000+ Cash Pool + SWE Internship/Role Interviews',
    coordinator: 'SSOJet Developer Relations',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'CSE',
    eventType: 'Technical'
  },
  {
    title: 'HackIndia Originals: FIN//NEXT 2027 (Web3 & FinTech)',
    eventName: 'HackIndia Originals: FIN//NEXT 2027 (Web3 & FinTech)',
    category: 'Technical Events',
    organizer: 'HackIndia Community & Partner Ecosystems',
    mode: 'Online',
    venue: 'Virtual Buildathon · HackIndia Portal',
    eventDate: 'January 17 – February 27, 2027',
    registrationDeadline: '2027-02-15T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://hackindia.org',
    officialWebsite: 'https://hackindia.org',
    eligibility: 'Open to undergraduate and postgraduate developers across India',
    shortDescription: 'National online hackathon dedicated to next-generation FinTech rails, Web3 infrastructure, and Open Innovation.',
    fullDescription: 'FIN//NEXT 2027 by HackIndia Originals invites teams to design decentralized finance tooling, digital payment workflows, and open innovation architectures remotely over a 6-week build window.',
    rules: [
      'Teams of 2 to 4 participants.',
      'All project code and demo artifacts must be submitted via HackIndia.',
      'Plagiarism or pre-submitted builds are disqualified.'
    ],
    poster: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
    prize: 'FinTech & Web3 Cash Grants + Certificates',
    coordinator: 'HackIndia Originals Team',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: false,
    department: 'CSD',
    eventType: 'Technical'
  },
  {
    title: 'Bengaluru Hacks 2027: Agentic AI & Web Innovation',
    eventName: 'Bengaluru Hacks 2027: Agentic AI & Web Innovation',
    category: 'Technical Events',
    organizer: 'Bengaluru Hacks · Hosted on Unstop',
    mode: 'Hybrid',
    venue: 'Online Idea & Prototype Round · Finale in Bengaluru',
    eventDate: 'February 2027 (Grand Finale Late Feb)',
    registrationDeadline: '2027-02-10T23:59:00',
    participationType: 'Team',
    minTeamSize: 2,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://unstop.com',
    officialWebsite: 'https://unstop.com',
    eligibility: 'Open to college engineering students across India',
    shortDescription: 'Multi-round Agentic AI, Artificial Intelligence, and Web Engineering hackathon culminating in Bengaluru.',
    fullDescription: 'Bengaluru Hacks 2027 kicks off with an online idea submission stage, followed by mentored prototype building and an in-person grand showdown in late February 2027.',
    rules: [
      'Teams of 2 to 4 students.',
      'Complete Unstop team verification during the initial idea round.',
      'Working Agentic AI or Web application required for finale judging.'
    ],
    poster: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
    prize: 'Cash Awards, Cloud Credits & Recognition',
    coordinator: 'Bengaluru Hacks Organizing Team',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'CSM',
    eventType: 'Technical'
  },
  {
    title: 'Project Jupyter AI/ML Challenge — AIT Pune',
    eventName: 'Project Jupyter AI/ML Challenge — AIT Pune',
    category: 'Project Competitions',
    organizer: 'Army Institute of Technology (AIT), Pune · Hosted on Unstop',
    mode: 'Online',
    venue: 'Online Evaluation Portal (Unstop)',
    eventDate: 'March 2027',
    registrationDeadline: '2027-03-01T23:59:00',
    participationType: 'Individual',
    minTeamSize: 1,
    maxTeamSize: 1,
    originalRegistrationUrl: 'https://unstop.com',
    officialWebsite: 'https://unstop.com',
    eligibility: 'Individual college students interested in Machine Learning and Data Science',
    shortDescription: 'Solo online AI and Machine Learning notebook competition hosted by AIT Pune via Unstop.',
    fullDescription: 'Demonstrate applied data science, exploratory modeling, and reproducible machine learning workflows using Python and Jupyter notebooks in this inter-college competition from AIT Pune.',
    rules: [
      'Solo participation only.',
      'Submissions must be reproducible Jupyter notebooks with documented metrics.',
      'Strict adherence to originality and dataset usage rules.'
    ],
    poster: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    prize: 'Winner Cash Prizes & AIT Merit Certificates',
    coordinator: 'AIT Pune Tech Board',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: false,
    department: 'CSD',
    eventType: 'Technical'
  },
  {
    title: 'PROMPT TIME 2027: Voice, Image & Video AI Hackathon',
    eventName: 'PROMPT TIME 2027: Voice, Image & Video AI Hackathon',
    category: 'Workshops',
    organizer: 'HackIndia Multimodal AI Track',
    mode: 'Online',
    venue: 'Virtual Build Track',
    eventDate: 'February 28 – March 27, 2027',
    registrationDeadline: '2027-02-25T23:59:00',
    participationType: 'Team',
    minTeamSize: 1,
    maxTeamSize: 4,
    originalRegistrationUrl: 'https://hackindia.org',
    officialWebsite: 'https://hackindia.org',
    eligibility: 'Open to college builders exploring generative voice, image, and video pipelines',
    shortDescription: 'Multimodal Generative AI sprint dedicated to real-time voice agents, computer vision, and video synthesis.',
    fullDescription: 'Build creative or enterprise applications combining speech synthesis, vision models, and generative video workflows across a month-long online hackathon.',
    rules: [
      'Solo or teams up to 4 members.',
      'Working multimodal demo and architecture walkthrough required.',
      'Open-source and API toolchains permitted with proper attribution.'
    ],
    poster: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    prize: 'Cash Awards, AI API Credits & Certificates',
    coordinator: 'HackIndia Multimodal Organizing Team',
    contact: 'events@mlritm.ac.in',
    status: 'Published',
    featured: true,
    department: 'ECE',
    eventType: 'Technical'
  }
];

async function seed() {
  const shouldReplace = process.argv.includes('--replace');
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB for seeding');

  const keepIds = [];
  for (const item of LIVE_EVENTS) {
    const existing = await Event.findOne({
      $or: [{ title: item.title }, { eventName: item.eventName }]
    });

    if (existing) {
      console.log(`Updating live event: ${item.title}`);
      await Event.updateOne({ _id: existing._id }, { $set: item });
      keepIds.push(existing._id);
    } else {
      console.log(`Inserting live event: ${item.title}`);
      const ev = new Event(item);
      await ev.save();
      keepIds.push(ev._id);
    }
  }

  if (shouldReplace) {
    const deleted = await Event.deleteMany({ _id: { $nin: keepIds } });
    console.log(`🗑️ Removed ${deleted.deletedCount} old/expired event(s)`);
  }

  console.log(`✅ ${keepIds.length} live 2027 events ready in database!`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
