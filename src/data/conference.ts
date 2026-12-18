export interface ImportantDate {
  id: string;
  title: string;
  date: string;
  dateIso: string;
  description: string;
  category: "submission" | "notification" | "registration" | "event";
  highlight?: boolean;
}

export interface TrackTopic {
  code: string;
  name: string;
  category: string;
}

export interface TrackPillar {
  id: "systems" | "cybernetics" | "humans";
  title: string;
  subtitle: string;
  code: string;
  description: string;
  topics: TrackTopic[];
}

export interface CommitteeMember {
  photo?: string;
  name: string;
  role: string;
  country: string;
  affiliation?: string;
  gender?: "male" | "female";
}

export interface CommitteeGroup {
  groupName: string;
  members: CommitteeMember[];
}

export interface FaqItem {
  question: string;
  answer: string;
  category: "Submission" | "Registration" | "Venue" | "Visa";
}

export interface TouristAttraction {
  id: string;
  name: string;
  vietnameseName: string;
  location: string;
  openingHours: string;
  distanceFromVenue: string;
  badge: string;
  description: string;
  image: string;
  mapsQuery: string;
}

export const CONFERENCE_INFO = {
  name: "IEEE SMC 2027",
  fullName: "The 2027 IEEE International Conference on Systems, Man, and Cybernetics",
  society: "IEEE Systems, Man, and Cybernetics Society",
  host: "Ho Chi Minh City University of Technology and Engineering-Vietnam",
  hostShort: "HCM-UTE",
  theme: "Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures",
  dates: "October 6–10, 2027",
  datesShort: "Oct 6–10, 2027",
  location: "Ho Chi Minh City, Vietnam",
  venue: "Sheraton Saigon Grand Opera Hotel",
  address: "No. 88 Dong Khoi, Saigon Ward, Ho Chi Minh City, Vietnam",
  googleMapsUrl: "https://maps.google.com/?q=Sheraton+Saigon+Grand+Opera+Hotel+88+Dong+Khoi+Ho+Chi+Minh",
  visaUrl: "https://evisa.gov.vn",
  website: "https://ieee-smc2027.org",
  contactEmail: "ieeesmc2027@hcmute.edu.vn",
  hotline: "+84 981 479 507 · Assoc. Prof. Van-Phong Vu",
  hotlineRaw: "+84981479507",
  submissionSystem: "PaperCept Submission System",
  submissionStatus: "PaperCept submission portal opens shortly",
  submissionPortal: "/submissions",
  cfpPdfUrl: "/cfp-ieee-smc-2027.pdf",
  submissionDeadlineIso: "2027-04-08T23:59:59+07:00",
  submissionNotice:
    "All submissions must be written in English and uploaded electronically in PDF format via the PaperCept submission system.",
  ieeeXploreNotice:
    "Accepted and presented papers are copyrighted to IEEE and eligible for inclusion in the IEEE Xplore® Digital Library following IEEE quality review.",
  description:
    "Hosted by Ho Chi Minh City University of Technology and Engineering in Vietnam, IEEE SMC 2027 unites global researchers and industry leaders across systems science, human-machine systems, and cybernetics under the theme Human-AI Symbiosis: Engineering Intelligent, Autonomous, and Sustainable Futures.",
};

export const IMPORTANT_DATES: ImportantDate[] = [
  {
    id: "ss-proposals",
    title: "Special Session, Tutorial & Workshop Proposals",
    date: "February 15, 2027",
    dateIso: "2027-02-15T23:59:59Z",
    description: "Proposal submission deadline for organized Special Sessions, Tutorials, and Workshops.",
    category: "submission",
    highlight: true,
  },
  {
    id: "ss-notification",
    title: "Special Session & Workshop Acceptance Notice",
    date: "March 04, 2027",
    dateIso: "2027-03-04T23:59:59Z",
    description: "Acceptance notification for Special Session, Tutorial, and Workshop proposals.",
    category: "notification",
  },
  {
    id: "paper-submission",
    title: "Full Paper Submission — Regular, Special & Workshops",
    date: "April 08, 2027",
    dateIso: "2027-04-08T23:59:59Z",
    description: "Full manuscript submission deadline across Regular, Special Session, and Workshop tracks.",
    category: "submission",
    highlight: true,
  },
  {
    id: "paper-acceptance",
    title: "Paper Acceptance Notification",
    date: "May 30, 2027",
    dateIso: "2027-05-30T23:59:59Z",
    description: "Peer-review decisions and acceptance notifications sent to authors.",
    category: "notification",
    highlight: true,
  },
  {
    id: "early-bird",
    title: "Early Bird Registration Deadline",
    date: "July 05, 2027",
    dateIso: "2027-07-05T23:59:59Z",
    description: "Discounted early bird registration deadline for authors and delegates.",
    category: "registration",
  },
  {
    id: "camera-ready",
    title: "Final Camera-Ready Paper Submission",
    date: "July 15, 2027",
    dateIso: "2027-07-15T23:59:59Z",
    description: "Final IEEE Xplore-compliant camera-ready PDF upload deadline.",
    category: "submission",
    highlight: true,
  },
  {
    id: "late-reg-author",
    title: "Author Late Registration Deadline",
    date: "August 05, 2027",
    dateIso: "2027-08-05T23:59:59Z",
    description: "Mandatory author registration deadline for proceedings publication.",
    category: "registration",
  },
  {
    id: "late-reg-non-author",
    title: "Non-Author Late Registration Deadline",
    date: "October 04, 2027",
    dateIso: "2027-10-04T23:59:59Z",
    description: "Online registration deadline for non-author attendees.",
    category: "registration",
  },
  {
    id: "conference-opening",
    title: "IEEE SMC 2027 Conference in Ho Chi Minh City",
    date: "October 6–10, 2027",
    dateIso: "2027-10-06T08:30:00+07:00",
    description: "Plenary keynotes, technical sessions, workshops, and gala banquet at Sheraton Saigon.",
    category: "event",
    highlight: true,
  },
];

export const TECHNICAL_TRACKS: TrackPillar[] = [
  {
    id: "systems",
    title: "Systems Science & Engineering",
    subtitle: "Robotics, complex networks, distributed systems, resilient CPS & smart infrastructure",
    code: "SSE",
    description:
      "Focuses on the formulation, analysis, modeling, simulation, and optimization of complex socio-technical systems, cyber-physical infrastructure, autonomous bionic robotics, and decision systems.",
    topics: [
      { code: "SSE-01", name: "Autonomous Bionic Robotic Aircraft", category: "Robotics & Aerospace" },
      { code: "SSE-02", name: "Bio-mechatronics and Bio-robotics Systems", category: "Robotics & Biomimicry" },
      { code: "SSE-03", name: "Blockchain", category: "Distributed Systems" },
      { code: "SSE-04", name: "Conflict Resolution", category: "Decision & Systems Theory" },
      { code: "SSE-05", name: "Cyber-Physical Cloud Systems", category: "Cloud & CPS" },
      { code: "SSE-06", name: "Cyber Humanities", category: "Socio-Technical" },
      { code: "SSE-07", name: "Cyber Systems and Engineering", category: "Systems Engineering" },
      { code: "SSE-08", name: "Discrete Event Systems", category: "Control & Automation" },
      { code: "SSE-09", name: "Distributed Intelligent Systems", category: "Distributed Intelligence" },
      { code: "SSE-10", name: "Embodied AI Systems", category: "AI & Physical Systems" },
      { code: "SSE-11", name: "Enterprise Architecture and Engineering", category: "Enterprise Systems" },
      { code: "SSE-12", name: "Enterprise Information Systems", category: "Enterprise Systems" },
      { code: "SSE-13", name: "Flexible Electronic Systems", category: "Hardware & Electronics" },
      { code: "SSE-14", name: "Grey Systems", category: "Uncertainty & Modeling" },
      { code: "SSE-15", name: "Homeland Security", category: "Security & Safety" },
      { code: "SSE-16", name: "Intelligent Learning in Control Systems", category: "Learning Control" },
      { code: "SSE-17", name: "Intelligent Power and Energy Systems", category: "Smart Energy" },
      { code: "SSE-18", name: "Security Systems", category: "Security & Safety" },
      { code: "SSE-19", name: "Intelligent Systems to Human-Aware Sustainability", category: "Sustainability" },
      { code: "SSE-20", name: "Intelligent Transportation Systems", category: "Mobility & Transport" },
      { code: "SSE-21", name: "Logistics Informatics and Industrial", category: "Industrial Systems" },
      { code: "SSE-22", name: "Medical Mechatronics", category: "Biomedical Systems" },
      { code: "SSE-23", name: "Model-Based Systems Engineering", category: "Systems Engineering" },
      { code: "SSE-24", name: "Robotics and Intelligent Sensing", category: "Robotics & Sensors" },
      { code: "SSE-25", name: "Service Systems and Organization", category: "Service Science" },
      { code: "SSE-26", name: "Systems Biology", category: "Biological Systems" },
      { code: "SSE-27", name: "System of Systems", category: "Complex Systems" },
    ],
  },
  {
    id: "cybernetics",
    title: "Cybernetics",
    subtitle: "Cognitive systems, machine learning, collective intelligence & evolutionary computation",
    code: "CYB",
    description:
      "Drives forward foundational and applied cybernetic methods in cognitive architectures, deep learning, fuzzy sets, granular computing, quantum cybernetics, and social intelligence.",
    topics: [
      { code: "CYB-01", name: "Awareness Computing", category: "Cognitive Cybernetics" },
      { code: "CYB-02", name: "Big Data Computing", category: "Data Science" },
      { code: "CYB-03", name: "Brain-Inspired Cognitive Systems", category: "Neuro-Cybernetics" },
      { code: "CYB-04", name: "Cognitive Situation Management", category: "Cognitive Systems" },
      { code: "CYB-05", name: "Computational Collective Intelligence", category: "Collective Intelligence" },
      { code: "CYB-06", name: "Computational Cybernetics", category: "Cybernetics Theory" },
      { code: "CYB-07", name: "AI-Based Smart Manufacturing Systems", category: "Smart Manufacturing" },
      { code: "CYB-08", name: "Computational Intelligence", category: "CI & Neural Systems" },
      { code: "CYB-09", name: "Computational Life Science", category: "Life Sciences" },
      { code: "CYB-10", name: "Computational Psychophysiology", category: "Psychophysiology" },
      { code: "CYB-11", name: "Cyber-enabled World", category: "Pervasive Cybernetics" },
      { code: "CYB-12", name: "Cyber-Medical Systems", category: "Medical Cybernetics" },
      { code: "CYB-13", name: "Cybernetics for Cyber-Physical Systems", category: "CPS Cybernetics" },
      { code: "CYB-14", name: "Cyber Humanities", category: "Humanities & Cybernetics" },
      { code: "CYB-15", name: "Cyber Systems and Engineering", category: "Systems Cybernetics" },
      { code: "CYB-16", name: "Evolving Intelligent Systems", category: "Adaptive Systems" },
      { code: "CYB-17", name: "Granular Computing", category: "Granular & Fuzzy Sets" },
      { code: "CYB-18", name: "Information Assurance & Intelligent Multimedia-Mobile Communications", category: "Communications & Security" },
      { code: "CYB-19", name: "Intelligent Industrial Systems", category: "Industrial Cybernetics" },
      { code: "CYB-20", name: "Intelligent Internet Systems", category: "Network Cybernetics" },
      { code: "CYB-21", name: "Intelligent Vehicular Systems & Control", category: "Vehicular Cybernetics" },
      { code: "CYB-22", name: "Knowledge Acquisition in Intelligent Systems", category: "Knowledge Engineering" },
      { code: "CYB-23", name: "Machine Learning", category: "Machine Learning" },
      { code: "CYB-24", name: "Medical Informatics", category: "Health Informatics" },
      { code: "CYB-25", name: "Social and Economic Security", category: "Socio-Economic Systems" },
      { code: "CYB-26", name: "Social Computing and Social Intelligence", category: "Social Intelligence" },
      { code: "CYB-27", name: "Soft Computing", category: "Soft Computing" },
      { code: "CYB-28", name: "Quantum Cybernetics", category: "Quantum Computing" },
    ],
  },
  {
    id: "humans",
    title: "Human-Machine Systems",
    subtitle: "Brain-machine interfaces, cooperative design, augmented cognition & interactive systems",
    code: "HMS",
    description:
      "Investigates the cognitive, physiological, ergonomic, and interactive paradigms enabling mutual adaptation and symbiosis between human operators and machine intelligence.",
    topics: [
      { code: "HMS-01", name: "Biometrics and Applications", category: "Biometrics" },
      { code: "HMS-02", name: "Brain-Machine Interface Systems", category: "Neural Interfaces" },
      { code: "HMS-03", name: "Cognitive Computing", category: "Cognitive Ergonomics" },
      { code: "HMS-04", name: "Companion Technology", category: "Companion Systems" },
      { code: "HMS-05", name: "Computer Supported Cooperative Work in Design", category: "CSCW" },
      { code: "HMS-06", name: "Cyber Humanities", category: "Human Factors" },
      { code: "HMS-07", name: "Cyber Systems and Engineering", category: "Human-System Engineering" },
      { code: "HMS-08", name: "Environmental Sensing, Networking and Decision Making", category: "Decision Support" },
      { code: "HMS-09", name: "Human Centered Transportation Systems", category: "Transportation HMI" },
      { code: "HMS-10", name: "Humanized Crowd Computing", category: "Crowd Computing" },
      { code: "HMS-11", name: "Human-Machine Interaction for Connected and Automated Vehicles", category: "Automated Driving HMI" },
      { code: "HMS-12", name: "Information Systems for Design and Marketing", category: "Design Systems" },
      { code: "HMS-13", name: "Interactive and Wearable Computing and Devices Shared Control", category: "Wearables & Shared Control" },
      { code: "HMS-14", name: "Visual Analytics and Communications", category: "Visual Analytics" },
    ],
  },
];

export const COMMITTEE_GROUPS: CommitteeGroup[] = [
  {
    groupName: "Honorary Chairs",
    members: [
      {
        name: "Saeid Nahavandi",
        role: "Honorary Chair",
        photo: "/chairs/prof-saeid-nahavandi.webp",
        country: "Australia",
        affiliation: "President, IEEE SMC Society • Swinburne Univ.",
      },
      {
        name: "Hieu-Giang Le",
        role: "Honorary Chair",
        photo: "/chairs/prof-hieu-giang-le.webp",
        country: "Vietnam",
        affiliation: "Acting President, HCM-UTE",
      },
    ],
  },
  {
    groupName: "General Chairs",
    members: [
      {
        name: "Yo-Ping Huang",
        role: "General Chair",
        photo: "/chairs/prof-yo-ping-huang.webp",
        country: "Taiwan",
        affiliation: "National Taipei University of Technology",
      },
      {
        name: "Dinh-Thanh Chau",
        role: "General Chair",
        photo: "/api/images/public/uploads/1794554803734-Dinh-Thanh_Chau.png",
        country: "Vietnam",
        affiliation: "Vice President, HCM-UTE",
      },
    ],
  },
  {
    groupName: "Steering Committee",
    members: [
      {
        name: "Dimitar Filev",
        role: "Steering Committee",
        photo: "/api/images/public/uploads/1794475404921-Dimitar_Filev.png",
        country: "USA",
      },
      {
        name: "Sam Kwong",
        role: "Steering Committee",
        photo: "/chairs/steering/sam-kwong.webp",
        country: "China",
      },
      {
        name: "Imre Rudas",
        role: "Steering Committee",
        photo: "/chairs/steering/imre-rudas.webp",
        country: "Hungary",
      },
      {
        name: "Adrian Stoica",
        role: "Steering Committee",
        photo: "/chairs/steering/adrian-stoica.webp",
        country: "USA",
      },
      {
        name: "Ljiljana Trajkovic",
        role: "Steering Committee",
        photo: "/chairs/steering/ljiljana-trajkovic.webp",
        country: "Canada",
        gender: "female",
      },
      {
        name: "Eddie Tunstel",
        role: "Steering Committee",
        photo: "/chairs/steering/eddie-tunstel.webp",
        country: "USA",
      },
    ],
  },
  {
    groupName: "General Co-Chairs",
    members: [
      {
        name: "Philip Chen",
        role: "General Co-Chair",
        photo: "/api/images/public/uploads/1794552708419-Philip_Chen.png",
        country: "China",
        affiliation: "",
      },
      {
        name: "Levente Kovacs",
        role: "General Co-Chair",
        photo: "/api/images/public/uploads/1794552718277-Levente_Kovacs.png",
        country: "Hungary",
        affiliation: "",
      },
      {
        name: "Thanh-Hai Quach",
        role: "General Co-Chair",
        photo: "/api/images/public/uploads/1794554540558-Thanh-Hai_Quach__2_.png",
        country: "Vietnam",
        affiliation: "",
      },
    ],
  },
  {
    groupName: "Program Chairs",
    members: [
      {
        name: "Shun-Feng Su",
        role: "Program Chair",
        affiliation: "",
        country: "Taiwan",
        photo: "/api/images/public/uploads/1794555118806-Shun-Feng_Su__Taiwan.png",
      },
      {
        name: "Van-Phong Vu",
        role: "Program Chair",
        affiliation: "",
        country: "Vietnam",
        photo: "/api/images/public/uploads/1794554916618-Thi_t_k__ch_a_c__t_n__3_.png",
      },
    ],
  },
  {
    groupName: "Program Co-Chairs",
    members: [
      {
        name: "Li-Wei Ko",
        role: "Program Co-Chair",
        photo: "/api/images/public/uploads/1794558167337-Li-Wei_Ko__Taiwan.png",
        country: "Taiwan",
      },
      {
        name: "Tong Zhang",
        role: "Program Co-Chair",
        photo: "/api/images/public/uploads/1794555876377-Tong_Zhang.png",
        country: "China",
      },
      {
        name: "An-Quoc Hoang",
        role: "Program Co-Chair",
        photo: "/api/images/public/uploads/1794555187572-An-Quoc_Hoang.png",
        country: "Vietnam",
      },
      {
        name: "Van-Chung Nguyen",
        role: "Program Co-Chair",
        photo: "/api/images/public/uploads/1794555298768-ZVan-Chung_Nguyen.png",
        country: "Vietnam",
      },
    ],
  },
  {
    groupName: "Special Sessions Chairs",
    members: [
      {
        name: "Naoyuki Kubota",
        role: "Special Session Chair",
        photo: "/api/images/public/uploads/1794558593244-Naoyuki_Kubota__Japan.png",
        country: "Japan",
      },
      {
        name: "Chunsing Lai",
        role: "Special Session Chair",
        photo: "/api/images/public/uploads/1794558770808-Chunsing_Lai__China.png",
        country: "China",
      },
      {
        name: "My-Ha Le",
        role: "Special Session Chair",
        photo: "/api/images/public/uploads/1794559182644-My-Ha_Le.png",
        country: "Vietnam",
        gender: "female",
      },
      {
        name: "Xiaojie Su",
        role: "Special Session Chair",
        photo: "/api/images/public/uploads/1794558889904-Xiaojie_Su__China.png",
        country: "China",
      },
      {
        name: "Yan Wan",
        role: "Special Session Chair",
        photo: "/api/images/public/uploads/1794559002399-Yan_Wan__USA.png",
        country: "USA",
        gender: "female",
      },
    ],
  },
  {
    groupName: "Tutorial Chairs",
    members: [
      {
        name: "Mariagrazia Dotoli",
        role: "Tutorial Chair",
        affiliation: "",
        country: "Italy",
        photo: "/api/images/public/uploads/1794559360124-Mariagrazia_Dotoli__Italy__1_.png",
        gender: "female",
      },
      {
        name: "Ming Ho",
        role: "Tutorial Chair",
        affiliation: "",
        country: "Canada",
        photo: "/api/images/public/uploads/1794559592955-Ming_Ho__Canada.png",
      },
      {
        name: "Peng Shi",
        role: "Tutorial Chair",
        affiliation: "",
        country: "Australia",
        photo: "/api/images/public/uploads/1794559917492-Peng_Shi__Australia.png",
      },
    ],
  },
  {
    groupName: "Workshop Chairs",
    members: [
      {
        name: "Huei-Yung Lin",
        role: "Workshop Chair",
        affiliation: "",
        country: "Taiwan",
        photo: "/api/images/public/uploads/1794560086010-Huei-Yung_Lin__Taiwan.png",
      },
      {
        name: "Chao Shen",
        role: "Workshop Chair",
        affiliation: "",
        country: "China",
        photo: "/api/images/public/uploads/1794560360581-Chao_Shen__China.png",
      },
      {
        name: "Haibin Zhu",
        role: "Workshop Chair",
        affiliation: "",
        country: "Canada",
        photo: "/api/images/public/uploads/1794560480933-Thi_t_k__ch_a_c__t_n__9_.png",
      },
    ],
  },
  {
    groupName: "Awards, Publications & Organization",
    members: [
      { name: "Van-Phong Vu", role: "Publications Chair", photo: "", country: "Vietnam" },
      { name: "Philip Chen", role: "Best Paper Award Chair", photo: "", country: "China" },
      { name: "Tom Gedeon", role: "Best Paper Award Chair", photo: "", country: "Australia" },
      { name: "Robert Kozma", role: "Best Paper Award Chair", photo: "", country: "USA" },
      { name: "Jay Wang", role: "Best Paper Award Chair", photo: "", country: "USA" },
      { name: "Ngoc-Thin Chau", role: "Web Chair", photo: "", country: "Vietnam" },
      { name: "Jiacun Wang", role: "Financial Chair", photo: "", country: "USA" },
      { name: "Thi-Hien Truong", role: "Financial Chair", photo: "", country: "Vietnam", gender: "female" },
      { name: "Meng-Yun Chung", role: "Publicity Chair", photo: "", country: "Taiwan" },
      { name: "Do Thanh Trung", role: "Publicity Chair", photo: "", country: "Vietnam" },
      { name: "Dinh-Nhon Truong", role: "Publicity Chair", photo: "", country: "Vietnam" },
    ],
  },
  {
    groupName: "Industrial Chairs",
    members: [
      { name: "Ngoc-Son Pham", role: "Industrial Exhibition Chair", photo: "", country: "Vietnam" },
      { name: "Duc-Thien Tran", role: "Industrial Exhibition Chair", photo: "", country: "Vietnam" },
      { name: "Vi-Do Tran", role: "Industrial Exhibition Chair", photo: "", country: "Vietnam" },
      { name: "Chien-Hsun Chen", role: "Industrial Coordinator Chair", photo: "", country: "Taiwan" },
      { name: "Foun-Yuan Liu", role: "Industrial Coordinator Chair", photo: "", country: "Taiwan" },
    ],
  },
  {
    groupName: "Local Organizing Committee",
    members: [
      { name: "Ngoc-Thin Chau", role: "Local Organizing Committee", photo: "", country: "Vietnam" },
      { name: "Bao-Huy Dinh", role: "Local Organizing Committee", photo: "", country: "Vietnam" },
      { name: "Pham-Viet-Anh-Thu Le", role: "Local Organizing Committee", photo: "", country: "Vietnam", gender: "female" },
      { name: "Dang-Nam Nguyen", role: "Local Organizing Committee", photo: "", country: "Vietnam" },
      { name: "Van-Nguyen Nguyen", role: "Local Organizing Committee", photo: "", country: "Vietnam" },
      { name: "Phuong-Thu-Thuy Phung", role: "Local Organizing Committee", photo: "", country: "Vietnam", gender: "female" },
      { name: "Thi-Thanh-Truc Tran", role: "Local Organizing Committee", photo: "", country: "Vietnam", gender: "female" },
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    category: "Submission",
    question: "What is the official submission system and manuscript format?",
    answer:
      "All papers must be written in English in standard IEEE two-column US Letter PDF format and submitted electronically via PaperCept. Starter LaTeX and Word templates are available directly on the Submissions page.",
  },
  {
    category: "Submission",
    question: "What are the key paper and proposal deadlines?",
    answer:
      "Special Session, Tutorial, and Workshop proposals close February 15, 2027. Full paper submission across Regular, Special Session, and Workshop tracks closes April 08, 2027, with acceptance notification on May 30, 2027 and camera-ready upload on July 15, 2027.",
  },
  {
    category: "Submission",
    question: "Are accepted papers indexed in IEEE Xplore and Scopus?",
    answer:
      "Accepted and presented papers are copyrighted to IEEE and submitted to the IEEE Xplore® Digital Library subject to IEEE quality review, and indexed in Scopus, EI Compendex, and Web of Science.",
  },
  {
    category: "Venue",
    question: "Where is IEEE SMC 2027 hosted?",
    answer:
      "IEEE SMC 2027 takes place at Sheraton Saigon Grand Opera Hotel, No. 88 Dong Khoi, District 1, Ho Chi Minh City, Vietnam, hosted by Ho Chi Minh City University of Technology and Engineering.",
  },
  {
    category: "Visa",
    question: "How do international delegates apply for a Vietnam e-Visa?",
    answer:
      "Citizens of all countries can apply online for a 90-day Vietnam e-Visa through the official government portal at https://evisa.gov.vn. Registered authors and delegates can also request an official Visa Invitation Letter during registration.",
  },
  {
    category: "Registration",
    question: "What are the author and early bird registration deadlines?",
    answer:
      "Early bird registration closes July 05, 2027. At least one author per accepted paper must complete author registration by August 05, 2027. Non-author attendee registration remains open through October 04, 2027.",
  },
];

export const CONFERENCE_STATS = [
  { label: "Technical Pillars", value: "3", sub: "SSE • CYB • HMS" },
  { label: "CFP Research Topics", value: "69", sub: "Peer-reviewed domains" },
  { label: "Conference Dates", value: "Oct 6–10", sub: "2027 • Ho Chi Minh City" },
  { label: "Flagship Host", value: "HCM-UTE", sub: "IEEE SMC Society" },
];

export const MUST_VISIT_ATTRACTIONS: TouristAttraction[] = [
  {
    id: "nguyen-hue",
    name: "Nguyen Hue Walking Street",
    vietnameseName: "Phố đi bộ Nguyễn Huệ",
    location: "District 1, Ho Chi Minh City",
    openingHours: "Open 24/7",
    distanceFromVenue: "150 m • 2 min walk",
    badge: "Steps from Venue",
    description:
      "Grand 64-meter pedestrian boulevard stretching from City Hall to the Saigon Riverfront, lined with heritage architecture and cafes.",
    image: "/images/attractions/nguyen-hue.jpg",
    mapsQuery: "Nguyen+Hue+Walking+Street+Ho+Chi+Minh",
  },
  {
    id: "post-office",
    name: "Saigon Central Post Office",
    vietnameseName: "Bưu điện Trung tâm Sài Gòn",
    location: "02 Paris Commune, District 1",
    openingHours: "7:30 AM – 6:00 PM",
    distanceFromVenue: "650 m • 8 min walk",
    badge: "Heritage",
    description:
      "Late 19th-century architectural landmark featuring vaulted ironwork arches and historic telegraph maps.",
    image: "/images/attractions/post-office.jpg",
    mapsQuery: "Saigon+Central+Post+Office",
  },
  {
    id: "notre-dame",
    name: "Saigon Notre Dame Cathedral",
    vietnameseName: "Nhà thờ Đức Bà Sài Gòn",
    location: "01 Paris Commune, District 1",
    openingHours: "8:00 AM – 4:30 PM",
    distanceFromVenue: "650 m • 8 min walk",
    badge: "Architecture",
    description:
      "Iconic 1880 neo-Romanesque cathedral built with imported Marseilles red brick and twin 58-meter bell towers.",
    image: "/images/attractions/notre-dame.jpg",
    mapsQuery: "Notre+Dame+Cathedral+Saigon",
  },
  {
    id: "ben-thanh",
    name: "Ben Thanh Market",
    vietnameseName: "Chợ Bến Thành",
    location: "Ben Thanh Ward, District 1",
    openingHours: "7:00 AM – 7:00 PM",
    distanceFromVenue: "1.0 km • 12 min walk",
    badge: "Iconic Market",
    description:
      "Historic clock-tower market famous for Vietnamese coffee, lacquerware, silk handicrafts, and local street cuisine.",
    image: "/images/attractions/ben-thanh.jpg",
    mapsQuery: "Ben+Thanh+Market+Ho+Chi+Minh",
  },
  {
    id: "independence-palace",
    name: "Independence Palace",
    vietnameseName: "Dinh Độc Lập",
    location: "135 Nam Ky Khoi Nghia, District 1",
    openingHours: "8:30 AM – 4:30 PM",
    distanceFromVenue: "1.1 km • 14 min walk",
    badge: "National Monument",
    description:
      "1960s modernist landmark designed by architect Ngo Viet Thu, preserving state reception halls and command bunkers.",
    image: "/images/attractions/independence-palace.jpg",
    mapsQuery: "Independence+Palace+Ho+Chi+Minh",
  },
  {
    id: "fine-arts",
    name: "Museum of Fine Arts",
    vietnameseName: "Bảo tàng Mỹ thuật TP.HCM",
    location: "97A Pho Duc Chinh, District 1",
    openingHours: "8:00 AM – 5:00 PM",
    distanceFromVenue: "1.2 km • 15 min walk",
    badge: "Art & Culture",
    description:
      "Art Deco mansion housing Vietnamese lacquer, silk, ceramic, and contemporary fine art collections.",
    image: "/images/attractions/fine-arts.jpg",
    mapsQuery: "Ho+Chi+Minh+City+Museum+of+Fine+Arts",
  },
  {
    id: "war-museum",
    name: "War Remnants Museum",
    vietnameseName: "Bảo tàng Chứng tích Chiến tranh",
    location: "28 Vo Van Tan, District 3",
    openingHours: "7:30 AM – 5:30 PM",
    distanceFromVenue: "2.0 km • 8 min taxi",
    badge: "History",
    description:
      "Renowned historical museum documenting modern Vietnamese history and international photojournalism archives.",
    image: "/images/attractions/war-museum.jpg",
    mapsQuery: "War+Remnants+Museum+Ho+Chi+Minh",
  },
];

