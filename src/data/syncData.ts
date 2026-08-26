export interface EventItem {
  id: string;
  title: string;
  category: 'technical' | 'non-technical' | 'flagship';
  shortDesc: string;
  fullDesc: string;
  prizes: string;
  teamSize: string;
  mode: 'Offline' | 'Online' | 'Hybrid';
  timing: string;
  venue: string;
  depthZone: string;
  rules: string[];
  rounds: string[];
  coordinators: { name: string; phone: string }[];
  tags: string[];
  icon: string;
}

export interface WorkshopItem {
  id: string;
  title: string;
  instructor: string;
  instructorRole: string;
  duration: string;
  date: string;
  venue: string;
  fee: string;
  prerequisites: string;
  topics: string[];
  perks: string[];
  depthZone: string;
  badge: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  venue: string;
  category: 'Tech' | 'Non-Tech' | 'Workshop' | 'Flagship' | 'Ceremony';
  day: 1 | 2;
  depthZone: string;
}

export interface TeamMember {
  name: string;
  role: string;
  subRole: string;
  callsign: string;
  year: string;
  avatarUrl: string;
  linkedIn?: string;
  github?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export const SYNC_DATA = {
  title: "SYNC 2026",
  tagline: "Harmonizing Innovation Across the Digital Deep",
  department: "Department of Computer Science & Engineering",
  institution: "College of Engineering Guindy (CEG), Anna University",
  association: "Computer Science & Engineering Association (CSEA)",
  dates: "March 27 - 28, 2026",
  totalPrizes: "₹1,50,000+",
  footfall: "3,500+",
  eventsCount: "15+",
  workshopsCount: "4",
  
  aboutCSEA: "The Computer Science and Engineering Association (CSEA) at College of Engineering Guindy is one of India's oldest student-run bodies. Established to foster technical innovation and academic excellence, CSEA hosts SYNC annually as its flagship national technical symposium.",
  
  aboutSYNC: "SYNC 2026 brings together the brightest technical minds across the nation to explore the deep ocean of computer science. From overnight hackathons in the abyssal zone to high-level paper presentations and hands-on workshops on emerging AI, SYNC is where code meets creativity.",

  stats: [
    { label: "Cash Prize Pool", value: "₹1,50,000+", icon: "Trophy" },
    { label: "Footfall & Coders", value: "3,500+", icon: "Users" },
    { label: "Events & Hackathons", value: "15+", icon: "Code2" },
    { label: "Hands-on Workshops", value: "4", icon: "Cpu" },
  ],

  depthZones: [
    { depth: "0m - 200m", zone: "Sunlight Zone", label: "Hero & Intro", color: "from-cyan-400 to-blue-500" },
    { depth: "200m - 1000m", zone: "Twilight Zone", label: "About & Vision", color: "from-blue-500 to-indigo-600" },
    { depth: "1000m - 3000m", zone: "Midnight Zone", label: "Events Catalogue", color: "from-indigo-600 to-purple-700" },
    { depth: "3000m - 6000m", zone: "Abyssal Zone", label: "Flagships & Workshops", color: "from-purple-700 to-fuchsia-800" },
    { depth: "6000m+", zone: "Hadal Trench", label: "Timeline, Crew & Pass", color: "from-fuchsia-900 to-slate-950" },
  ],

  flagships: [
    {
      id: "synchacks-2026",
      title: "SyncHacks 2026",
      subtitle: "24-Hour Abyssal Hackathon",
      prizes: "₹60,000 Cash + Incubation Credits",
      teamSize: "2 - 4 Members",
      timing: "March 27, 10:00 AM - March 28, 10:00 AM",
      desc: "Dive into 24 uninterrupted hours of high-stakes building! Tackle real-world problem statements across AI/ML, Blockchain, Autonomous Systems, and Sustainable Tech. Mentored by industry leads from top tech giants.",
      tracks: ["AI for Social Good", "DeFi & Web3 Security", "Autonomous Sub-systems", "Open Abyssal Innovation"],
      perks: ["Free Meals & Energy Drinks", "24/7 High-Speed Wi-Fi & Lounge", "Direct Interview Rounds for Top 3 Teams", "Swag Bags & Certificates"],
      icon: "Terminal"
    },
    {
      id: "novus-paper-presentation",
      title: "Novus: Paper Presentation",
      subtitle: "National Research Conclave",
      prizes: "₹25,000 + IEEE Publication Assistance",
      teamSize: "1 - 3 Members",
      timing: "March 27, 02:00 PM - 05:00 PM",
      desc: "Showcase your cutting-edge research in Computer Science, Quantum Computing, Distributed Systems, and NLP before an esteemed panel of CEG Professors & PhD Researchers.",
      tracks: ["Quantum Information & Cryptography", "Large Language Models & Vision Transformers", "Edge Computing & IoT Architecture", "Zero-Knowledge Proofs"],
      perks: ["Best Paper Award Certificate", "Professorial Feedback", "Publication Guidance"],
      icon: "FileText"
    }
  ] as const,

  events: [
    {
      id: "code-odyssey",
      title: "Code Odyssey",
      category: "technical",
      shortDesc: "Ultimate competitive programming showdown testing algorithmic mastery under time pressure.",
      fullDesc: "Put your algorithmic prowess and data structure speed to the test. Code Odyssey challenges participants with complex problem sets requiring optimal space and time complexities across multiple rounds.",
      prizes: "₹15,000",
      teamSize: "1 - 2 Members",
      mode: "Offline",
      timing: "March 27, 10:30 AM - 01:00 PM",
      venue: "CSE Department Lab 3 & 4",
      depthZone: "1200m - Midnight Zone",
      rules: [
        "Language choice: C++, Java, Python 3, Rust, Go.",
        "Round 1: Speed MCQ & Aptitude + 2 Short Coding problems.",
        "Round 2: Hard Algorithmic Problems with memory/time strict constraints.",
        "Plagiarism results in immediate disqualification."
      ],
      rounds: ["Round 1: Preliminary Filter (45 Mins)", "Round 2: Final Abyssal Grid (120 Mins)"],
      coordinators: [
        { name: "Varun R", phone: "+91 98765 43210" },
        { name: "Ananya K", phone: "+91 98765 43211" }
      ],
      tags: ["Algorithms", "Data Structures", "Competitive Coding"],
      icon: "Code"
    },
    {
      id: "ui-matrix",
      title: "UI Matrix",
      category: "technical",
      shortDesc: "Fast-paced UI/UX design sprint to build sleek aquatic sub-interfaces & responsive web apps.",
      fullDesc: "Design and implement modern, accessible, and stunning user experiences based on a surprise underwater theme prompt given on the spot.",
      prizes: "₹12,000",
      teamSize: "1 - 2 Members",
      mode: "Offline",
      timing: "March 27, 01:30 PM - 04:30 PM",
      venue: "CSE Multimedia Lab",
      depthZone: "1500m - Midnight Zone",
      rules: [
        "Figma, Tailwind CSS, React, or Vanilla HTML/CSS allowed.",
        "Prompt will be revealed 10 minutes prior to kick-off.",
        "Evaluation criteria: Aesthetic appeal, accessibility, responsiveness, micro-interactions."
      ],
      rounds: ["Round 1: Wireframe Sprint", "Round 2: Interactive High-Fidelity Prototype"],
      coordinators: [
        { name: "Siddharth M", phone: "+91 98765 43212" },
        { name: "Pooja V", phone: "+91 98765 43213" }
      ],
      tags: ["UI/UX", "Frontend", "Figma", "Design"],
      icon: "Layout"
    },
    {
      id: "ctf-abyss-protocol",
      title: "CTF: Abyss Protocol",
      category: "technical",
      shortDesc: "Jeopardy-style Capture The Flag cybersecurity competition. Penetrate sub-networks & reverse binaries.",
      fullDesc: "Test your ethical hacking skills in web security, cryptography, reverse engineering, forensics, and pwnable binaries in a immersive deep-sea narrative.",
      prizes: "₹18,000",
      teamSize: "1 - 3 Members",
      mode: "Offline",
      timing: "March 28, 10:00 AM - 02:00 PM",
      venue: "CSE Networks Lab",
      depthZone: "2200m - Midnight Zone",
      rules: [
        "Dynamic scoring enabled for Jeopardy challenges.",
        "Attacking the scoring infrastructure will lead to instant disqualification.",
        "Writeups required for top 3 teams post-event."
      ],
      rounds: ["Single 4-Hour Non-stop Penetration Run"],
      coordinators: [
        { name: "Karthik S", phone: "+91 98765 43214" },
        { name: "Deepak M", phone: "+91 98765 43215" }
      ],
      tags: ["Cybersecurity", "CTF", "Ethical Hacking", "Crypto"],
      icon: "ShieldAlert"
    },
    {
      id: "bug-hunt",
      title: "Bug Hunt: Trench Code",
      category: "technical",
      shortDesc: "Find memory leaks, logic bugs, race conditions, and vulnerabilities in obfuscated code snippets.",
      fullDesc: "Debug broken codebases in minimum time! Hunt down sneaky runtime errors, logic flaws, memory leaks, and undefined behaviors across C, Python, and JS.",
      prizes: "₹10,000",
      teamSize: "1 - 2 Members",
      mode: "Offline",
      timing: "March 28, 02:00 PM - 04:30 PM",
      venue: "CSE Lab 1",
      depthZone: "1800m - Midnight Zone",
      rules: [
        "Time taken acts as tie-breaker.",
        "No external AI tools allowed."
      ],
      rounds: ["Round 1: Rapid Bug Spotting", "Round 2: Refactoring & Patching Challenge"],
      coordinators: [
        { name: "Nikhil T", phone: "+91 98765 43216" }
      ],
      tags: ["Debugging", "C++", "Python", "Code Review"],
      icon: "Bug"
    },
    {
      id: "data-dive",
      title: "Data Dive: ML Quest",
      category: "technical",
      shortDesc: "Predictive analytics and ML modeling on real-world oceanographic datasets.",
      fullDesc: "Extract insights, clean noisy data, engineer features, and train high-performing machine learning models for anomaly detection and forecasting.",
      prizes: "₹12,000",
      teamSize: "1 - 3 Members",
      mode: "Offline",
      timing: "March 27, 02:00 PM - 05:00 PM",
      venue: "CSE AI Lab",
      depthZone: "2500m - Midnight Zone",
      rules: [
        "Submissions evaluated via F1-Score & RMSE metrics on hidden test set.",
        "Jupyter Notebook writeups mandatory."
      ],
      rounds: ["Single 3-Hour Data Sprint"],
      coordinators: [
        { name: "Shruti P", phone: "+91 98765 43217" }
      ],
      tags: ["Machine Learning", "Python", "Data Science", "AI"],
      icon: "Database"
    },
    {
      id: "algoriddles",
      title: "AlgoRiddles & Logic Matrix",
      category: "non-technical",
      shortDesc: "Mind-bending logic puzzles, mathematical riddles, and lateral thinking challenges.",
      fullDesc: "No coding background required! Solve high-IQ logic puzzles, spatial riddles, mathematical paradoxes, and cryptograms under time constraint.",
      prizes: "₹8,000",
      teamSize: "1 - 2 Members",
      mode: "Offline",
      timing: "March 27, 11:30 AM - 01:00 PM",
      venue: "CSE Seminar Hall",
      depthZone: "1100m - Midnight Zone",
      rules: [
        "Pens & scrap paper provided.",
        "Mobile phones strictly prohibited during puzzle solving."
      ],
      rounds: ["Prelims: Written Aptitude & Logic", "Finals: Live Stage Buzzer Round"],
      coordinators: [
        { name: "Aravind K", phone: "+91 98765 43218" }
      ],
      tags: ["Puzzles", "Logic", "Math", "Brain Teaser"],
      icon: "Brain"
    },
    {
      id: "game-o-mania",
      title: "Game-O-Mania Esports",
      category: "non-technical",
      shortDesc: "High-octane Esports tournament featuring Valorant 5v5 & BGMI Squad battles.",
      fullDesc: "Battle it out in the sub-zero esports arena! Show your tactical shooter aiming and squad coordination in Valorant and BGMI.",
      prizes: "₹15,000",
      teamSize: "4 - 5 Members",
      mode: "Offline",
      timing: "March 28, 10:00 AM - 04:00 PM",
      venue: "CEG Student Center Arena",
      depthZone: "1400m - Midnight Zone",
      rules: [
        "Bring your own peripherals (Headsets & Mice permitted).",
        "Single elimination knockout bracket."
      ],
      rounds: ["Knockouts (BO1)", "Semi-Finals & Grand Finals (BO3)"],
      coordinators: [
        { name: "Dinesh B", phone: "+91 98765 43219" }
      ],
      tags: ["Gaming", "Esports", "Valorant", "BGMI"],
      icon: "Gamepad2"
    },
    {
      id: "reelsync",
      title: "ReelSync: Media Trivia",
      category: "non-technical",
      shortDesc: "Pop culture, cinema, anime, and tech meme trivia quiz for pop culture fanatics.",
      fullDesc: "Identify movie frames, soundtrack snippets, anime clips, and tech lore in a lively multimedia quiz format.",
      prizes: "₹7,000",
      teamSize: "2 Members",
      mode: "Offline",
      timing: "March 28, 01:30 PM - 03:30 PM",
      venue: "CSE Main Auditorium",
      depthZone: "1300m - Midnight Zone",
      rules: ["Instant audio-visual quiz format."],
      rounds: ["Prelims: Audio Visual Identification", "Finals: 5-Team Stage Quiz"],
      coordinators: [
        { name: "Meera N", phone: "+91 98765 43220" }
      ],
      tags: ["Pop Culture", "Trivia", "Media", "Quiz"],
      icon: "Film"
    },
    {
      id: "pitch-tank",
      title: "Pitch Tank: Deep Tech Ideas",
      category: "non-technical",
      shortDesc: "Shark Tank style product pitch for innovative tech startups & product concepts.",
      fullDesc: "Pitch your startup idea or innovative product solution to a panel of venture leads, alumni founders, and product managers.",
      prizes: "₹10,000 + Incubation Mentorship",
      teamSize: "1 - 3 Members",
      mode: "Offline",
      timing: "March 27, 02:30 PM - 05:00 PM",
      venue: "CEG Incubation Center",
      depthZone: "2800m - Midnight Zone",
      rules: [
        "5-minute slide pitch + 3-minute Q&A with Judges.",
        "Prototype/wireframe demo carries extra weightage."
      ],
      rounds: ["Executive Summary Screening", "Live Pitch Deck Presentation"],
      coordinators: [
        { name: "Hariharan V", phone: "+91 98765 43221" }
      ],
      tags: ["Startup", "Pitching", "Entrepreneurship", "Business"],
      icon: "Lightbulb"
    }
  ] as EventItem[],

  workshops: [
    {
      id: "ws-quantum-ai",
      title: "Quantum Computing & Neural Architectures",
      instructor: "Dr. K. Swaminathan",
      instructorRole: "Principal AI Scientist & CEG Alumnus",
      duration: "Full Day (6 Hours)",
      date: "March 27, 2026 | 09:30 AM - 04:30 PM",
      venue: "CSE Computing Center (Lab 1)",
      fee: "₹250 / participant",
      prerequisites: "Basic Python & Linear Algebra fundamentals",
      topics: [
        "Introduction to Qubits, Superposition & Entanglement",
        "Qiskit Framework & Quantum Circuit Simulation",
        "Quantum Neural Networks (QNN) for Optimization",
        "Hands-on Lab: Running Code on Real IBM Quantum Hardware"
      ],
      perks: ["Authorized CEG Workshop Certificate", "IBM Qiskit Starter Guide PDF", "Hands-on Code Repository"],
      depthZone: "3200m - Abyssal Zone",
      badge: "Flagship Workshop"
    },
    {
      id: "ws-nextjs-ai-agents",
      title: "Building Production AI Agents with Next.js 15 & Vercel AI SDK",
      instructor: "Ashwin Kumar",
      instructorRole: "Senior Frontend Lead @ Vercel / Tech Speaker",
      duration: "Half Day (4 Hours)",
      date: "March 28, 2026 | 09:30 AM - 01:30 PM",
      venue: "CSE Seminar Hall",
      fee: "₹200 / participant",
      prerequisites: "Basic JavaScript / React knowledge",
      topics: [
        "Next.js 15 App Router & Server Actions",
        "Integrating Gemini & OpenAI APIs using Vercel AI SDK",
        "Function Calling, Tool Use & Multi-Agent Swarms",
        "Deploying Fullstack AI Micro-SaaS to Edge Servers"
      ],
      perks: ["Certificate of Completion", "Full Next.js AI Starter Boilerplate", "₹5,000 API Credits Voucher"],
      depthZone: "3800m - Abyssal Zone",
      badge: "Trending Tech"
    },
    {
      id: "ws-ethical-hacking",
      title: "Abyssal Cyber Defense & Network Penetration Testing",
      instructor: "Gokul Prasad",
      instructorRole: "Lead Security Researcher @ Cloudflare",
      duration: "Half Day (4 Hours)",
      date: "March 27, 2026 | 01:30 PM - 05:30 PM",
      venue: "CSE Networks Lab",
      fee: "₹200 / participant",
      prerequisites: "Basic Linux Command Line & Networking concepts",
      topics: [
        "Network Reconnaissance & Vulnerability Scanning (Nmap, Burp Suite)",
        "Web Application Vulnerabilities (OWASP Top 10, SQLi, XSS, SSRF)",
        "Payload Delivery & Shell Execution Techniques",
        "Defensive Hardening & Log Analysis"
      ],
      perks: ["Security Certificate", "Access to Private CTF Lab Sandbox"],
      depthZone: "4500m - Abyssal Zone",
      badge: "Hands-on Security"
    },
    {
      id: "ws-spatial-arvr",
      title: "Spatial Computing & WebXR 3D Underwater Environments",
      instructor: "Nivedita S",
      instructorRole: "XR Specialist @ Unreal Studio",
      duration: "Half Day (4 Hours)",
      date: "March 28, 2026 | 01:30 PM - 05:30 PM",
      venue: "CSE VR Research Lab",
      fee: "₹200 / participant",
      prerequisites: "Curiosity for 3D & Web Graphics",
      topics: [
        "Three.js & WebXR Fundamentals",
        "Shaders & Underwater Particle Physics Engine Creation",
        "VR Headset Tracking & Interactive Hand Gestures",
        "Optimizing 3D Assets for Mobile Web Browsers"
      ],
      perks: ["Certificate of Merit", "VR Headset Demo Session"],
      depthZone: "5200m - Abyssal Zone",
      badge: "Future Web"
    }
  ] as WorkshopItem[],

  schedule: [
    // Day 1
    { time: "08:30 AM - 09:30 AM", title: "Registration & Subaquatic Pass Verification", venue: "CSE Dept Foyer", category: "Ceremony", day: 1, depthZone: "0m" },
    { time: "09:30 AM - 10:30 AM", title: "Grand Inauguration of SYNC 2026", venue: "Tag Auditorium, CEG", category: "Ceremony", day: 1, depthZone: "100m" },
    { time: "10:30 AM - 01:00 PM", title: "Code Odyssey - Preliminary Round", venue: "CSE Lab 3", category: "Tech", day: 1, depthZone: "1200m" },
    { time: "10:00 AM", title: "SyncHacks 2026 Kick-off (24-Hour Hackathon)", venue: "CSE Red Building Lounge", category: "Flagship", day: 1, depthZone: "3000m" },
    { time: "09:30 AM - 04:30 PM", title: "Quantum Computing & Neural Architectures Workshop", venue: "CSE Lab 1", category: "Workshop", day: 1, depthZone: "3200m" },
    { time: "11:30 AM - 01:00 PM", title: "AlgoRiddles & Logic Matrix Prelims", venue: "CSE Seminar Hall", category: "Non-Tech", day: 1, depthZone: "1100m" },
    { time: "01:30 PM - 04:30 PM", title: "UI Matrix - Design Sprint", venue: "CSE Multimedia Lab", category: "Tech", day: 1, depthZone: "1500m" },
    { time: "02:00 PM - 05:00 PM", title: "Data Dive: ML Quest", venue: "CSE AI Lab", category: "Tech", day: 1, depthZone: "2500m" },
    { time: "02:00 PM - 05:00 PM", title: "Novus: National Paper Presentation", venue: "CSE Conference Room", category: "Flagship", day: 1, depthZone: "4000m" },
    { time: "02:30 PM - 05:00 PM", title: "Pitch Tank: Deep Tech Startup Pitch", venue: "CEG Incubation Center", category: "Non-Tech", day: 1, depthZone: "2800m" },
    
    // Day 2
    { time: "09:30 AM - 01:30 PM", title: "Next.js 15 & AI Agents Workshop", venue: "CSE Seminar Hall", category: "Workshop", day: 2, depthZone: "3800m" },
    { time: "10:00 AM", title: "SyncHacks 2026 Hackathon Judging & Final Presentations", venue: "CSE Red Building Lounge", category: "Flagship", day: 2, depthZone: "3000m" },
    { time: "10:00 AM - 02:00 PM", title: "CTF: Abyss Protocol Penetration Testing", venue: "CSE Networks Lab", category: "Tech", day: 2, depthZone: "2200m" },
    { time: "10:00 AM - 04:00 PM", title: "Game-O-Mania Esports Finals (Valorant / BGMI)", venue: "CEG Student Center", category: "Non-Tech", day: 2, depthZone: "1400m" },
    { time: "01:30 PM - 03:30 PM", title: "ReelSync Media & Pop Culture Quiz", venue: "Main Auditorium", category: "Non-Tech", day: 2, depthZone: "1300m" },
    { time: "02:00 PM - 04:30 PM", title: "Bug Hunt: Trench Code", venue: "CSE Lab 1", category: "Tech", day: 2, depthZone: "1800m" },
    { time: "01:30 PM - 05:30 PM", title: "Spatial AR/VR WebXR Workshop", venue: "CSE VR Lab", category: "Workshop", day: 2, depthZone: "5200m" },
    { time: "04:30 PM - 06:00 PM", title: "Valedictory & Prize Distribution Ceremony", venue: "Tag Auditorium, CEG", category: "Ceremony", day: 2, depthZone: "6500m" }
  ] as ScheduleItem[],

  team: [
    { name: "Dr. V. Mary Anita Rajam", role: "Head of Department", subRole: "Dept of CSE, CEG", callsign: "Admiral", year: "Faculty Lead", avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80" },
    { name: "Aakash S", role: "President", subRole: "CSEA CEG", callsign: "Captain Triton", year: "Final Year CSE", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80" },
    { name: "Divya N", role: "Vice President", subRole: "CSEA CEG", callsign: "Commander Marina", year: "Final Year CSE", avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80" },
    { name: "Rohit Kumar", role: "General Secretary", subRole: "SYNC 2026 Convener", callsign: "Sonar Pilot", year: "Final Year CSE", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
    { name: "Swetha M", role: "Treasurer", subRole: "CSEA CEG", callsign: "Chief Navigator", year: "Final Year CSE", avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80" },
    { name: "Ketan V", role: "Technical Lead", subRole: "Web & Systems", callsign: "Deep Architect", year: "3rd Year CSE", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80" },
    { name: "Rithika B", role: "Events Head", subRole: "Operations & Logistics", callsign: "Ocean Marshal", year: "3rd Year CSE", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80" },
    { name: "Sanjay P", role: "Design & Media Lead", subRole: "Visual Arts & Video", callsign: "Hydra Artist", year: "3rd Year CSE", avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&q=80" },
  ] as TeamMember[],

  sponsors: [
    { name: "Vercel", category: "Title Sponsor", logo: "⚡" },
    { name: "GitHub", category: "Developer Ecosystem Partner", logo: "🐙" },
    { name: "IBM Quantum", category: "Quantum Tech Partner", logo: "⚛️" },
    { name: "Postman", category: "API Partner", logo: "🚀" },
    { name: "Cloudflare", category: "Security Partner", logo: "🛡️" },
    { name: "Polygon", category: "Web3 Track Partner", logo: "💜" },
  ],

  faqs: [
    {
      category: "General",
      question: "Who is eligible to participate in SYNC 2026?",
      answer: "SYNC 2026 welcomes undergraduate and postgraduate students from all engineering colleges, arts & science institutions, and universities across India! Intra-CEG students as well as external participants can register."
    },
    {
      category: "Registration",
      question: "Is there an entry pass fee for SYNC 2026?",
      answer: "General registration to SYNC 2026 is completely FREE! It grants access to attend technical/non-technical events, flagship paper presentation viewing, keynote sessions, and hackathon participation. Workshops have a nominal seat confirmation fee."
    },
    {
      category: "Hackathon",
      question: "What are the logistics for SyncHacks 24-Hour Hackathon?",
      answer: "SyncHacks takes place inside the CSE Red Building Lounge. Food, high-speed Wi-Fi, sleeping zones, coffee/energy drinks, and mentor desks are provided free of cost for all shortlisted teams!"
    },
    {
      category: "Certificates",
      question: "Will I get participation certificates?",
      answer: "Yes! All participants will receive official verified digital certificates from CSEA, Department of CSE, College of Engineering Guindy (CEG), Anna University."
    },
    {
      category: "Transport",
      question: "How do I reach the CSE Department at CEG, Guindy?",
      answer: "CEG is located directly opposite the Guindy Metro & Railway Station in Chennai. Bus routes stopping at 'Anna University / Guindy' drop you right at the main university gate."
    }
  ] as FAQItem[]
};
