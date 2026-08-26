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

export interface ContactItem {
  name: string;
  role: string;
  phone: string;
  email: string;
}

export const SYNC_DATA = {
  title: "SYNC '25",
  tagline: "Harmonizing Innovation Across the Digital Deep",
  department: "Department of Computer Science & Engineering",
  institution: "College of Engineering Guindy (CEG), Anna University",
  association: "Computer Science & Engineering Association (CSEA)",
  dates: "October 25 - 26, 2025",
  
  aboutCSEA: "The Computer Science and Engineering Association (CSEA) at College of Engineering Guindy is one of India's oldest student-run bodies. Established to foster technical innovation and academic excellence, CSEA hosts SYNC annually as its flagship intra-college technical symposium.",
  
  aboutSYNC: "Sync is an intra-college symposium hosted by the Department of Computer Science. It is conducted with the notion of aggrandizing the intellect and kindling the passion for computer science in budding engineers. Sync promotes inter-department collaboration and interdisciplinary activities. Apart from technical events, it focuses on other nontechnical events to maintain the perfect equilibrium between tech and non-tech events.\n\nThis year, we have decided to have the events around Digital Well-being. Sync '25 is about to blossom afresh on 25th and 26th of October, 2025. Encompassing multifarious events, this version has the benchmark features to enthrall the multitude, albeit in a sustainable manner. Every experience brings a greater clarity of vision and thus with the past experiences, Sync '25 is all set to reach further horizons.",

  depthZones: [
    { depth: "0m - 200m", zone: "Sunlight Zone", label: "Hero & Intro", color: "from-cyan-400 to-blue-500" },
    { depth: "200m - 1000m", zone: "Twilight Zone", label: "About & Vision", color: "from-blue-500 to-indigo-600" },
    { depth: "1000m - 3000m", zone: "Midnight Zone", label: "Events Catalogue", color: "from-indigo-600 to-purple-700" },
    { depth: "3000m - 6000m", zone: "Abyssal Zone", label: "Flagships & Workshops", color: "from-purple-700 to-fuchsia-800" },
    { depth: "6000m+", zone: "Hadal Trench", label: "Timeline, Crew & Pass", color: "from-fuchsia-900 to-slate-950" },
  ],

  events: [
    {
      id: "hello-world",
      title: "Hello World",
      category: "technical",
      shortDesc: "A two-round coding challenge testing aptitude and programming skills.",
      fullDesc: "A two-round coding challenge testing aptitude and programming skills.",
      prizes: "Rs.2000/-",
      teamSize: "Solo or Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Round 1), 02:00 PM - 05:00 PM (Round 2)",
      venue: "Round 1: R1, DCSE | Round 2: GFL, DCSE",
      depthZone: "1200m - Midnight Zone",
      rules: [],
      rounds: ["Round 1: R1, DCSE (09:30 AM - 12:30 PM)", "Round 2: GFL, DCSE (02:00 PM - 05:00 PM)"],
      coordinators: [
        { name: "Renjitha", phone: "7907854731" },
        { name: "Pradeep", phone: "7904137572" }
      ],
      tags: ["Coding", "Aptitude"],
      icon: "Code"
    },
    {
      id: "ospc",
      title: "OSPC",
      category: "technical",
      shortDesc: "A two-round coding and problem-solving contest for sharp minds.",
      fullDesc: "A two-round coding and problem-solving contest for sharp minds.",
      prizes: "Rs.2500/-",
      teamSize: "Solo or Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 04:00 PM (Round 1), 09:30 AM - 12:30 PM (Round 2)",
      venue: "FFL, DCSE",
      depthZone: "1500m - Midnight Zone",
      rules: [],
      rounds: ["Round 1: FFL, DCSE (09:30 AM - 04:00 PM)", "Round 2: FFL, DCSE (09:30 AM - 12:30 PM)"],
      coordinators: [
        { name: "Harisangar", phone: "9952878399" },
        { name: "Dhanush", phone: "8124868540" }
      ],
      tags: ["Coding", "Problem Solving"],
      icon: "Terminal"
    },
    {
      id: "mystery-quest",
      title: "Mystery Quest",
      category: "non-technical",
      shortDesc: "Unravel a thrilling mystery by decoding puzzles, ciphers, and logic challenges.",
      fullDesc: "Unravel a thrilling mystery by decoding puzzles, ciphers, and logic challenges.",
      prizes: "Rs.1000/-",
      teamSize: "Team of 2",
      mode: "Offline",
      timing: "10:00 AM - 04:00 PM",
      venue: "R4, DCSE",
      depthZone: "1100m - Midnight Zone",
      rules: [],
      rounds: ["Single Round: 10:00 AM - 04:00 PM"],
      coordinators: [
        { name: "Sahana", phone: "7418247031" },
        { name: "Varsha", phone: "8056246330" }
      ],
      tags: ["Puzzles", "Ciphers", "Logic"],
      icon: "Brain"
    },
    {
      id: "ipl-auction",
      title: "IPL Auction",
      category: "non-technical",
      shortDesc: "Form your dream IPL team in this intense two-round event featuring quizzes and a live auction.",
      fullDesc: "Form your dream IPL team in this intense two-round event featuring quizzes and a live auction.",
      prizes: "Rs.1000/-",
      teamSize: "Team of 2–3",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Round 1), 02:00 PM - 04:30 PM (Round 2)",
      venue: "R1, DCSE",
      depthZone: "1300m - Midnight Zone",
      rules: [],
      rounds: ["Round 1: R1, DCSE (09:30 AM - 12:30 PM)", "Round 2: R1, DCSE (02:00 PM - 04:30 PM)"],
      coordinators: [
        { name: "Renjitha", phone: "7907854731" },
        { name: "Sarvesh", phone: "8939733220" }
      ],
      tags: ["Quiz", "Auction", "Cricket"],
      icon: "Gamepad2"
    },
    {
      id: "two-minds-one-flow",
      title: "Two Minds, One Flow",
      category: "non-technical",
      shortDesc: "A fun coding communication challenge pairing coders with non-coders.",
      fullDesc: "A fun coding communication challenge pairing coders with non-coders.",
      prizes: "Rs.2000/-",
      teamSize: "Team of 2",
      mode: "Offline",
      timing: "09:30 AM - 12:30 PM (Round 1), 02:00 PM - 04:30 PM (Round 2)",
      venue: "Round 1: R4, DCSE | Round 2: FFL, DCSE",
      depthZone: "1400m - Midnight Zone",
      rules: [],
      rounds: ["Round 1: R4, DCSE (09:30 AM - 12:30 PM)", "Round 2: FFL, DCSE (02:00 PM - 04:30 PM)"],
      coordinators: [
        { name: "Kiruthiga", phone: "8870413188" },
        { name: "Pradeep", phone: "7904137572" }
      ],
      tags: ["Coding", "Communication", "Teamwork"],
      icon: "Users"
    }
  ] as EventItem[],

  contacts: [
    { name: "Kamalesh N", role: "Chairman", phone: "+91 86103 86055", email: "chairman@abacus.org.in" },
    { name: "Sulochana H", role: "Chairman", phone: "+91 90251 93250", email: "chairman@abacus.org.in" },
    { name: "Hariharan A", role: "Vice Chairman", phone: "+91 77084 62392", email: "vicechairman@abacus.org.in" },
    { name: "Ishwarya D", role: "Vice Chairman", phone: "+91 9345214813", email: "vicechairman@abacus.org.in" },
    { name: "Madhubaalika M", role: "General Secretary", phone: "+91 7305897553", email: "generalsecretary@abacus.org.in" }
  ],

  sponsors: [
    { name: "Bonbloc", category: "Title Sponsor", logo: "🏆" },
    { name: "Sri Kaliswari Fireworks", category: "Associate Sponsor", logo: "🎆" },
  ],
};
