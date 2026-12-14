export type ProjectImage = {
  src: string;
  alt: string;
  label: string;
  width: number;
  height: number;
};

export type Project = {
  id: string;
  name: string;
  longName: string;
  category: string;
  status: string;
  featured: boolean;
  year: string;
  timeline: string;
  role: string;
  roleDetail: string;
  positioning: string;
  liveUrl: string;
  repoUrl: string;
  displayStack: string[];
  fullStack: string[];
  problem: string;
  contributions: string[];
  outcomes: string[];
  closing: string;
  images: ProjectImage[];
};

export const projects: Project[] = [
  {
    id: "olan-alumint",
    name: "Theolanalumint",
    longName: "The Olan Alum-int Web Application",
    category: "Client platform",
    status: "LIVE · CLIENT",
    featured: true,
    year: "2026",
    timeline: "June 2026 — ongoing",
    role: "Sole Developer",
    roleDetail:
      "Planning, architecture, database design, frontend, backend, integrations, deployment and recovery",
    positioning:
      "A production web platform for a Nairobi aluminium fabrication company to handle customer enquiries, bookings, quotes, orders, payments and admin operations in one system.",
    liveUrl: "https://theolanalumint.co.ke",
    repoUrl: "https://github.com/DerrickOmwanza/Theolan_WebApp",
    displayStack: [
      "React",
      "Vite",
      "Tailwind CSS",
      "React Query",
      "Node.js",
      "Express",
      "PostgreSQL",
      "M-Pesa",
    ],
    fullStack: [
      "React 18",
      "Vite",
      "Tailwind CSS",
      "React Query v5",
      "react-hook-form",
      "Zod",
      "Node.js",
      "Express",
      "Knex.js",
      "PostgreSQL 16",
      "Cloudinary",
      "Brevo SMTP",
      "Africa's Talking",
      "M-Pesa Daraja",
      "Sentry",
      "Vercel",
      "Render",
      "Neon",
    ],
    problem:
      "The client needed a single production platform where customers could browse aluminium products, request quotes, book site visits, track orders and pay, while staff could manage catalogue data, gallery content, orders, bookings, payments and analytics from one admin dashboard.",
    contributions: [
      "Built the responsive React customer experience: homepage, product catalogue, gallery, quote flow, booking flow, order tracking, authentication, profile and payment views.",
      "Designed and implemented the Express REST API and PostgreSQL schema with JWT/OTP auth, role-based access, validation, rate limiting, migrations, analytics and admin management tools.",
      "Integrated M-Pesa payments, Cloudinary media, Brevo email, Africa's Talking SMS with email fallback, Sentry monitoring, and production deployment across Vercel, Render and Neon.",
    ],
    outcomes: [
      "Deployed a live public platform at theolanalumint.co.ke.",
      "Implemented customer and admin workflows end-to-end across products, quotes, bookings, orders, payments, gallery and analytics.",
      "Restored the live application after infrastructure loss by re-routing the frontend to the working backend and using Neon as the live database.",
    ],
    closing:
      "This project demonstrates full-stack ownership beyond feature work: architecture, data modelling, third-party integrations, deployment, incident recovery and documentation for a real client-facing production system.",
    images: [
      {
        src: "/media/olan-homescreenshot.png",
        alt: "Theolanalumint customer homepage showing the aluminium and interior solutions hero",
        label: "Customer site",
        width: 1855,
        height: 952,
      },
      {
        src: "/media/olan-productsscreenshot.png",
        alt: "Theolanalumint product catalogue with filtering and aluminium product listings",
        label: "Product catalogue",
        width: 1851,
        height: 951,
      },
    ],
  },
];
