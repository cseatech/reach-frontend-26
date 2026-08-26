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

export interface FlagshipItem {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  prizes: string;
  teamSize: string;
  tracks: string[];
  perks: string[];
}

export interface WorkshopItem {
  id: string;
  title: string;
  badge: string;
  fee: string;
  instructor: string;
  instructorRole: string;
  date: string;
  venue: string;
  topics: string[];
  perks: string[];
}

export interface ScheduleItem {
  day: 1 | 2;
  time: string;
  title: string;
  venue: string;
  depthZone: string;
  category: 'Tech' | 'Non-Tech' | 'Workshop' | 'Flagship' | 'Ceremony';
}

export interface TeamMember {
  name: string;
  callsign: string;
  role: string;
  subRole: string;
  year: string;
  avatarUrl: string;
}

export interface ContactItem {
  name: string;
  role: string;
  phone: string;
  email: string;
}

export interface SponsorItem {
  name: string;
  category: string;
  logo: string;
}

export interface DepthZoneItem {
  depth: string;
  zone: string;
  label: string;
  color: string;
}

export const SYNC_DATA = {
  title: "SYNC '26",
  tagline: "Harmonizing Innovation Across the Digital Deep",
  department: "Department of Computer Science & Engineering",
  institution: "College of Engineering Guindy (CEG), Anna University",
  association: "Computer Science & Engineering Association (CSEA)",
  dates: "March 27 - 28, 2026",
  
  aboutCSEA: "The Computer Science and Engineering Association (CSEA) at College of Engineering Guindy is one of India's premier student-run technical societies. Established to foster software innovation, research excellence, and industry collaboration, CSEA hosts SYNC annually as its flagship national technical symposium.",
  
  aboutSYNC: "Sync is the flagship intra-college & national technical symposium hosted by the Department of Computer Science & Engineering. It is conducted with the vision of aggrandizing technical intellect and kindling deep passion for computer science in budding engineers.\n\nSYNC 2026 encompasses high-stakes hackathons, expert-led workshops, competitive coding, and cutting-edge non-technical challenges designed around Digital Deep Technologies. Spanning 2 days of continuous technical immersion across CEG Campus, SYNC 2026 is all set to breach new technological depths.",

  depthZones: [
    { depth: "0m - 200m", zone: "Sunlight Zone", label: "Hero & Intro", color: "from-cyan-400 to-blue-500" },
    { depth: "200m - 1000m", zone: "Twilight Zone", label: "About & Vision", color: "from-blue-500 to-indigo-600" },
    { depth: "1000m - 3000m", zone: "Midnight Zone", label: "Events Catalogue", color: "from-indigo-600 to-purple-700" },
    { depth: "3000m - 6000m", zone: "Abyssal Zone", label: "Flagships & Workshops", color: "from-purple-700 to-fuchsia-800" },
    { depth: "6000m+", zone: "Hadal Trench", label: "Timeline, Crew & Pass", color: "from-fuchsia-900 to-slate-950" },
  ] as DepthZoneItem[],

  events: [
    {
      id: "hello-world",
      title: "Hello World",
      category: "technical",
      shortDesc: "A two-round coding challenge testing aptitude and programming skills.",
      fullDesc: "A high-octane two-round coding challenge designed to evaluate foundational algorithmic thinking, speed coding, and problem solving under time constraints.",
      prizes: "Rs. 3,000/-",
      teamSize: "Solo or Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Round 1) | 02:00 PM - 05:00 PM (Round 2)",
      venue: "Round 1: R1 Hall, DCSE | Round 2: GFL, DCSE",
      depthZone: "1200m - Midnight Zone",
      rules: ["Languages permitted: C++, Java, Python3.", "Strict anti-plagiarism monitor enabled.", "Internet restricted to local contest portal."],
      rounds: ["Round 1: Speed MCQ & Algorithmic Sprint (09:30 AM - 12:30 PM)", "Round 2: Hardcore Code Optimization & Debugging (02:00 PM - 05:00 PM)"],
      coordinators: [
        { name: "Renjitha", phone: "7907854731" },
        { name: "Pradeep", phone: "7904137572" }
      ],
      tags: ["Coding", "Aptitude", "Algorithms"],
      icon: "Code"
    },
    {
      id: "ospc",
      title: "OSPC (Overnight Speed Programming)",
      category: "technical",
      shortDesc: "A competitive programming arena testing algorithmic dexterity.",
      fullDesc: "Our signature algorithmic programming contest featuring ICPC-style problem sets ranging from dynamic programming to graph theory and computational geometry.",
      prizes: "Rs. 5,000/-",
      teamSize: "Solo or Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 04:00 PM (Round 1) | 09:30 AM - 12:30 PM (Round 2)",
      venue: "FFL (First Floor Lab), DCSE",
      depthZone: "1500m - Midnight Zone",
      rules: ["Codeforces/ICPC grading system.", "Tie-breakers based on submission penalty time."],
      rounds: ["Round 1: Qualifiers (09:30 AM - 04:00 PM)", "Round 2: Grand Finale (09:30 AM - 12:30 PM)"],
      coordinators: [
        { name: "Harisangar", phone: "9952878399" },
        { name: "Dhanush", phone: "8124868540" }
      ],
      tags: ["Algorithms", "Competitive Programming", "ICPC"],
      icon: "Terminal"
    },
    {
      id: "mystery-quest",
      title: "Mystery Quest",
      category: "non-technical",
      shortDesc: "Unravel a thrilling mystery by decoding puzzles, ciphers, and logic challenges.",
      fullDesc: "Step into the shoes of a cyber detective. Navigate through cryptograms, steganography puzzles, and escape-room style clues hidden across the department.",
      prizes: "Rs. 2,500/-",
      teamSize: "Team of 2",
      mode: "Offline",
      timing: "10:00 AM - 04:00 PM",
      venue: "R4 & DCSE Courtyard",
      depthZone: "1100m - Midnight Zone",
      rules: ["Smartphones allowed only for deciphering level 2 matrix.", "Time penalty for using hint passes."],
      rounds: ["Phase 1: Cryptic Trail", "Phase 2: Final Chamber Decoding"],
      coordinators: [
        { name: "Sahana", phone: "7418247031" },
        { name: "Varsha", phone: "8056246330" }
      ],
      tags: ["Puzzles", "Ciphers", "Logic", "Escape Room"],
      icon: "Brain"
    },
    {
      id: "ipl-auction",
      title: "IPL Mock Auction",
      category: "non-technical",
      shortDesc: "Build your championship squad in a live mock IPL auction arena.",
      fullDesc: "Manage virtual budgets, analyze player statistics, strategize marquee bids, and build the ultimate balanced XI to conquer the leaderboards.",
      prizes: "Rs. 3,500/-",
      teamSize: "Team of 2–3",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Prelims) | 02:00 PM - 04:30 PM (Live Bidding)",
      venue: "Auditorium, DCSE",
      depthZone: "1300m - Midnight Zone",
      rules: ["Roster requirements: Min 4 overseas, 2 uncapped, 1 wicketkeeper.", "RTM cards provided in final round."],
      rounds: ["Round 1: Cricket Analytics Quiz", "Round 2: Live Bidding Conclave"],
      coordinators: [
        { name: "Renjitha", phone: "7907854731" },
        { name: "Sarvesh", phone: "8939733220" }
      ],
      tags: ["Quiz", "Strategy", "Auction", "Cricket"],
      icon: "Gamepad2"
    },
    {
      id: "two-minds-one-flow",
      title: "Two Minds, One Flow",
      category: "non-technical",
      shortDesc: "Pair coding communication challenge uniting coders with navigators.",
      fullDesc: "One teammate sees the problem statement but cannot touch the keyboard; the other touches the keyboard blindfolded or without seeing the prompt. Synergy is key!",
      prizes: "Rs. 3,000/-",
      teamSize: "Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Round 1) | 02:00 PM - 04:30 PM (Round 2)",
      venue: "Round 1: R4, DCSE | Round 2: FFL, DCSE",
      depthZone: "1400m - Midnight Zone",
      rules: ["Communication restricted to spoken verbal cues.", "Strict round rotations every 10 minutes."],
      rounds: ["Round 1: Blind Navigation Sprint", "Round 2: Tandem Bug Fix Relay"],
      coordinators: [
        { name: "Kiruthiga", phone: "8870413188" },
        { name: "Pradeep", phone: "7904137572" }
      ],
      tags: ["Coding", "Communication", "Teamwork"],
      icon: "Users"
    }
  ] as EventItem[],

  flagships: [
    {
      id: "synchacks-2026",
      title: "SyncHacks 2026",
      subtitle: "24-HOUR NATIONAL HACKATHON",
      desc: "An intense 24-hour hackathon bringing together visionary builders to engineer solutions in Agentic AI, Cyber-Physical Systems, and Decentralized Networks.",
      prizes: "Rs. 50,000 Cash Pool",
      teamSize: "2 - 4 Members",
      tracks: ["Agentic AI & LLMs", "Web3 & Zero Knowledge", "Spatial & Cloud Computing", "Sustainable Smart Cities"],
      perks: ["24-Hour Food & Hydro Hydration", "Mentorship from CEG Alumni", "Cloud Credits ($500 per team)", "Direct Internship Screening"]
    },
    {
      id: "pulse-conclave",
      title: "PULSE: Research Conclave",
      subtitle: "PAPER & INNOVATION PRESENTATION",
      desc: "National research paper presentation showcase evaluated by senior IEEE fellows and CEG faculty in Machine Learning, Distributed Systems, and Security.",
      prizes: "Rs. 25,000 Cash Pool",
      teamSize: "1 - 3 Members",
      tracks: ["GenAI & Neural Architectures", "Quantum Computing & Cryptography", "Distributed Systems & Edge AI", "Robotics & Autonomous Systems"],
      perks: ["Journal Publication Opportunity", "Expert Review Feedback", "Certificate of Merit", "Conference Pass Included"]
    }
  ] as FlagshipItem[],

  workshops: [
    {
      id: "ws-agentic-ai",
      title: "Building Production-Ready Agentic AI Systems",
      badge: "HOT & EXCLUSIVE",
      fee: "Rs. 350 / Person",
      instructor: "Dr. A. Sudarsan",
      instructorRole: "Principal AI Research Scientist & CEG Alumnus",
      date: "March 27, 2026 • 10:00 AM - 04:00 PM",
      venue: "Ada Lovelace Lab, DCSE",
      topics: [
        "LLM Function Calling & Multi-Agent Orchestration",
        "RAG Architectures with Vector Databases (Chroma/Pinecone)",
        "LangGraph & Autonomous Workflow Loops",
        "Deploying Local Models with Ollama & vLLM"
      ],
      perks: ["Hands-on Jupyter Labs", "Verified Certificate of Completion", "Starter Codebase & Tooling"]
    },
    {
      id: "ws-cloud-native",
      title: "High Performance Cloud-Native & Kubernetes Systems",
      badge: "HANDS-ON LAB",
      fee: "Rs. 300 / Person",
      instructor: "Kavitha R.",
      instructorRole: "Staff DevOps Architect, Enterprise Systems",
      date: "March 28, 2026 • 09:30 AM - 03:30 PM",
      venue: "Alan Turing Lab, DCSE",
      topics: [
        "Docker Containerization & Microservice Patterns",
        "Kubernetes Orchestration & Helm Charts",
        "CI/CD Pipelines with GitHub Actions",
        "Service Mesh & Observability (Prometheus/Grafana)"
      ],
      perks: ["Free Cloud Credits", "Industry Best-Practice Guide", "Certificate of Completion"]
    }
  ] as WorkshopItem[],

  schedule: [
    {
      day: 1,
      time: "08:30 AM - 09:30 AM",
      title: "Grand Inauguration & Hydro Keynote",
      venue: "CEG Main Auditorium",
      depthZone: "0m - Sunlight Zone",
      category: "Ceremony"
    },
    {
      day: 1,
      time: "09:30 AM - 12:30 PM",
      title: "Hello World (Round 1) & OSPC Qualifiers",
      venue: "R1 & FFL, DCSE",
      depthZone: "1200m - Midnight Zone",
      category: "Tech"
    },
    {
      day: 1,
      time: "10:00 AM - 04:00 PM",
      title: "SyncHacks 2026 (Hackathon Kickoff)",
      venue: "Innovation Centre, CEG",
      depthZone: "3500m - Abyssal Zone",
      category: "Flagship"
    },
    {
      day: 1,
      time: "10:00 AM - 04:00 PM",
      title: "Workshop: Building Production Agentic AI",
      venue: "Ada Lovelace Lab, DCSE",
      depthZone: "3800m - Abyssal Zone",
      category: "Workshop"
    },
    {
      day: 1,
      time: "02:00 PM - 05:00 PM",
      title: "IPL Mock Auction & Two Minds One Flow",
      venue: "R1 & R4, DCSE",
      depthZone: "1400m - Midnight Zone",
      category: "Non-Tech"
    },
    {
      day: 2,
      time: "09:30 AM - 01:00 PM",
      title: "OSPC Grand Finale & Hello World Round 2",
      venue: "FFL & GFL, DCSE",
      depthZone: "1500m - Midnight Zone",
      category: "Tech"
    },
    {
      day: 2,
      time: "09:30 AM - 03:30 PM",
      title: "Workshop: High Performance Cloud Native Systems",
      venue: "Alan Turing Lab, DCSE",
      depthZone: "3800m - Abyssal Zone",
      category: "Workshop"
    },
    {
      day: 2,
      time: "10:00 AM - 02:00 PM",
      title: "PULSE: National Research Paper Conclave",
      venue: "Seminar Hall, DCSE",
      depthZone: "4200m - Abyssal Zone",
      category: "Flagship"
    },
    {
      day: 2,
      time: "03:30 PM - 05:30 PM",
      title: "Valedictory Ceremony & Prize Distribution",
      venue: "CEG Main Auditorium",
      depthZone: "6000m+ - Hadal Trench",
      category: "Ceremony"
    }
  ] as ScheduleItem[],

  team: [
    {
      name: "Dr. V. Mary Anita Rajam",
      callsign: "CAPTAIN / HOD",
      role: "Head of Department",
      subRole: "Dept of CSE, CEG",
      year: "Faculty Mentor",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80"
    },
    {
      name: "Kamalesh N",
      callsign: "COMMANDER",
      role: "Chairman",
      subRole: "CSEA CEG",
      year: "Final Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80"
    },
    {
      name: "Sulochana H",
      callsign: "COMMANDER",
      role: "Chairperson",
      subRole: "CSEA CEG",
      year: "Final Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&q=80"
    },
    {
      name: "Hariharan A",
      callsign: "SUB-COMMANDER",
      role: "Vice Chairman",
      subRole: "CSEA CEG",
      year: "3rd Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80"
    },
    {
      name: "Ishwarya D",
      callsign: "SUB-COMMANDER",
      role: "Vice Chairperson",
      subRole: "CSEA CEG",
      year: "3rd Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&q=80"
    },
    {
      name: "Madhubaalika M",
      callsign: "CHIEF NAVIGATOR",
      role: "General Secretary",
      subRole: "CSEA CEG",
      year: "3rd Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&q=80"
    },
    {
      name: "Varshini K",
      callsign: "TECH LEAD",
      role: "Lead Systems Architect",
      subRole: "SYNC 2026 Dev Core",
      year: "3rd Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80"
    },
    {
      name: "Sarvesh R",
      callsign: "LOGISTICS LEAD",
      role: "Event Director",
      subRole: "Technical Ops",
      year: "3rd Year CSE",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80"
    }
  ] as TeamMember[],

  contacts: [
    { name: "Kamalesh N", role: "Chairman", phone: "+91 86103 86055", email: "chairman@abacus.org.in" },
    { name: "Sulochana H", role: "Chairperson", phone: "+91 90251 93250", email: "chairman@abacus.org.in" },
    { name: "Hariharan A", role: "Vice Chairman", phone: "+91 77084 62392", email: "vicechairman@abacus.org.in" },
    { name: "Ishwarya D", role: "Vice Chairperson", phone: "+91 9345214813", email: "vicechairman@abacus.org.in" },
    { name: "Madhubaalika M", role: "General Secretary", phone: "+91 7305897553", email: "generalsecretary@abacus.org.in" }
  ] as ContactItem[],

  sponsors: [
    { name: "Bonbloc", category: "Title Sponsor", logo: "🏆" },
    { name: "Sri Kaliswari", category: "Associate Sponsor", logo: "🎆" },
    { name: "Google Cloud", category: "Cloud Partner", logo: "☁️" },
    { name: "Github", category: "Dev Platform", logo: "🐙" },
    { name: "Red Bull", category: "Energy Partner", logo: "⚡" },
    { name: "Postman", category: "API Partner", logo: "🚀" },
  ] as SponsorItem[],
};
