export type SkillCapability = {
  label: string;
  items: string[];
};

export type SkillGroup = {
  id: "build" | "secure" | "ship";
  number: string;
  title: string;
  summary: string;
  capabilities: SkillCapability[];
  evidence: string;
  evidenceHref?: string;
};

export const skillGroups: SkillGroup[] = [
  {
    id: "build",
    number: "01",
    title: "Build",
    summary:
      "Customer-facing interfaces, API design and data models built as one coherent system rather than disconnected layers.",
    capabilities: [
      {
        label: "Frontend",
        items: [
          "React",
          "Next.js",
          "TypeScript",
          "Tailwind CSS",
          "React Query",
          "Vite",
        ],
      },
      {
        label: "Backend",
        items: ["Node.js", "Express", "REST APIs", "Zod", "JWT / OTP"],
      },
      {
        label: "Data",
        items: ["PostgreSQL", "Knex.js", "Schema design", "Pagination"],
      },
    ],
    evidence: "Shipped in Theolanalumint, a live client platform",
    evidenceHref: "#projects",
  },
  {
    id: "secure",
    number: "02",
    title: "Secure",
    summary:
      "Security treated as an architectural input: access boundaries, validation and monitoring designed before deployment.",
    capabilities: [
      {
        label: "Application",
        items: [
          "Role-based access",
          "Validation",
          "Rate limiting",
          "Restricted CORS",
        ],
      },
      {
        label: "Practice",
        items: [
          "OWASP-aligned development",
          "Privacy by design",
          "Secure authentication",
        ],
      },
      {
        label: "Assurance",
        items: [
          "Sentry monitoring",
          "8× OPSWAT certifications",
          "CTF practice",
        ],
      },
    ],
    evidence: "Applied across authentication, payments and admin access",
  },
  {
    id: "ship",
    number: "03",
    title: "Ship",
    summary:
      "The work continues after deployment: integrations, monitoring, backups and recovery are part of the delivery.",
    capabilities: [
      {
        label: "Infrastructure",
        items: ["Vercel", "Render", "Neon", "Nginx", "PM2"],
      },
      {
        label: "Integrations",
        items: [
          "M-Pesa Daraja",
          "Cloudinary",
          "Brevo",
          "Africa's Talking",
        ],
      },
      {
        label: "Operations",
        items: [
          "Deployment",
          "Backups",
          "Failover",
          "Incident recovery",
        ],
      },
    ],
    evidence: "Deployed in production and recovered after infrastructure loss",
  },
];

export const currentFocus = [
  "Application security and OWASP practice",
  "AI security and secure agent workflows",
  "Spec-driven delivery with coding agents",
];
