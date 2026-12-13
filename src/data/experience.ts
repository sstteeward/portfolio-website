export interface Experience {
  role: string;
  company: string;
  location: string;
  date: string;
  description: string[];
  isMilestone?: boolean;
}

export const EXPERIENCE: Experience[] = [
  {
    role: "Junior Web Developer",
    company: "Sites at Scale",
    location: "Daro, Dumaguete City",
    date: "September 2025 – February 2026",
    description: [
      "Joined full-time after the internship while studying in my second year.",
      "Managed client websites in WordPress and Webflow."
    ],
  },
  {
    role: "Junior Associates / Web Developer Intern",
    company: "Sites at Scale",
    location: "Daro, Dumaguete City",
    date: "July – August 2025",
    description: [
      "Managed WordPress and Webflow websites."
    ],
  },
  {
    role: "IT Support Intern",
    company: "ECE Contact Centers",
    location: "Taclobo, Dumaguete City",
    date: "June – July 2024",
    description: [
      "Maintained computers and wired Ethernet plugs."
    ],
  },
  {
    role: "AI Trainer",
    company: "Outlier AI",
    location: "Downtown Dumaguete City",
    date: "September – December 2024",
    description: [
      "Piloted browser trajectories for the Bubble Tea project."
    ],
  },
  {
    role: "Data Annotator",
    company: "Remotasks",
    location: "Downtown Dumaguete City",
    date: "January – December 2024",
    description: [
      "Annotated data for the OD5 and Traffic Sign projects."
    ],
  },
];
