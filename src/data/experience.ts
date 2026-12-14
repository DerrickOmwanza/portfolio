export type ExperienceArtifact = {
  label: string;
  href: string;
};

export type ExperienceRecord = {
  id: string;
  phase: string;
  displayYear: string;
  period: string;
  status: string;
  active?: boolean;
  title: string;
  organisation: string;
  location: string;
  summary: string;
  highlights: string[];
  artifacts: ExperienceArtifact[];
  tagLabel: string;
  tags: string[];
};

export const experienceRecords: ExperienceRecord[] = [
  {
    id: "freelance",
    phase: "Production",
    displayYear: "NOW",
    period: "Ongoing",
    status: "Active",
    active: true,
    title: "Freelance Full-Stack Developer",
    organisation: "Self-employed",
    location: "Kenya",
    summary:
      "Independent client work across architecture, implementation, integrations and the production operations that keep a system useful after launch.",
    highlights: [
      "Designed and deployed Theolanalumint, a live aluminium fabrication platform with M-Pesa booking deposits, quote estimation, OTP login, order tracking and admin dashboards.",
      "Added row-locking transactions, restricted CORS origins, Sentry monitoring and automated tests to protect production workflows.",
      "Integrated M-Pesa Daraja, Africa's Talking SMS, Cloudinary and email notifications; handled deployment, debugging and recovery.",
      "Built and deployed the YoNISeRD website for a registered youth NGO using Next.js, TypeScript and Tailwind CSS.",
    ],
    artifacts: [
      {
        label: "Theolanalumint",
        href: "https://theolanalumint.co.ke",
      },
      {
        label: "YoNISeRD",
        href: "https://yoniserd.co.ke",
      },
    ],
    tagLabel: "Core stack",
    tags: ["React", "Node.js", "Express", "PostgreSQL", "Next.js", "TypeScript"],
  },
  {
    id: "ministry",
    phase: "Field",
    displayYear: "2025",
    period: "May — Aug 2025",
    status: "Complete",
    title: "ICT Support Attachee",
    organisation: "Ministry of Water, Sanitation and Irrigation",
    location: "Nairobi, Kenya",
    summary:
      "Hands-on ICT operations inside a national ministry, supporting staff and keeping departmental systems usable across several departments.",
    highlights: [
      "Resolved hardware, software and network faults for staff across several departments, working with minimal supervision.",
      "Set up Google Forms-based inventory and feedback systems that gave departments a working record before a formal system was in place.",
      "Analysed, debugged and updated content on departmental web platforms.",
    ],
    artifacts: [],
    tagLabel: "Focus",
    tags: ["Hardware", "Software", "Networking", "Web content"],
  },
  {
    id: "education",
    phase: "Foundation",
    displayYear: "2022",
    period: "Aug 2022 — Oct 2026",
    status: "Graduated",
    title: "BSc Information Communication Technology",
    organisation:
      "Jaramogi Oginga Odinga University of Science and Technology",
    location: "Kenya",
    summary:
      "A foundation in systems analysis, databases, networking, cybersecurity and web development — the base beneath the production work.",
    highlights: [],
    artifacts: [],
    tagLabel: "Coursework",
    tags: [
      "Systems Analysis",
      "Database Management",
      "Network Administration",
      "Cybersecurity",
      "Web Development",
    ],
  },
];
