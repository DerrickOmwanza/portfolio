export const site = {
  name: "Derrick",
  fullName: "Derrick Omwanza",
  role: "Software developer",
  location: "Kenya",
  email: "janganyaderrick@gmail.com",
};

export const hero = {
  eyebrow: "Software developer · Kenya",
  name: "Derrick",
  tagline: {
    pre: "I build software that ",
    highlight: "ships",
    post: ".",
  },
  terminal: {
    title: "~/derrick — zsh",
    lines: [
      { prompt: true, text: "whoami" },
      { text: "derrick: full-stack developer, ICT graduate" },
      { prompt: true, text: "cat focus.txt" },
      { text: "cloud engineering, security, proof of work" },
    ],
  },
  specGrid: [
    { label: "Stack", value: "Python · React · Node.js" },
    { label: "Data", value: "PostgreSQL · Express" },
    { label: "Learning", value: "Linux · Networking · Cloud" },
    { label: "Status", value: "Open to freelance builds", live: true },
  ],
  buttons: {
    primary: { label: "See my work", href: "#work" },
    secondary: {
      label: "Get in touch",
      href: "mailto:janganyaderrick@gmail.com",
    },
  },
};

export const avatar = {
  modelPath: "/models/standin-derrick.glb",
  clips: { walk: "walk", idle: "idle" },
  modelScale: 1,
  camera: {
    fov: 32,
    position: [0, 1.45, 3.55] as [number, number, number],
    lookAtY: 0.95,
    visibleHeightAtArrival: 1.95,
  },
  walk: {
    startZ: -18,
    startDelay: 0.3,
    duration: 4.8,
    timeScale: 1.1,
    crossfade: 0.4,
    leftFraction: 0.08,
    driftStart: 0.75,
    bodyTurn: 0.18,
  },
  hud: {
    startDistance: 24,
    approaching: "Approaching",
    arrived: "Arrived",
    unit: "m",
  },
  lights: { rimIntensity: 2.4, rimColor: "#e8442e" },
  headFollow: {
    maxYaw: 0.35,
    maxPitch: 0.17,
    damp: 4,
  },
  sessionKey: "derrick-hero-entrance",
};

export const nav = {
  statusChip: {
    mode: "clock" as "clock" | "text",
    text: "Open to work",
    timezone: "Africa/Nairobi",
  },
  links: [
    { label: "Index", href: "#top" },
    { label: "Work", href: "#work" },
    { label: "Contact", href: "#contact" },
  ],
  email: site.email,
  socials: [
    { label: "GitHub", href: "https://github.com/DerrickOmwanza" },
    {
      label: "GitHub · Hackathons",
      href: "https://github.com/janganyaderrick-collabo",
    },
  ],
};
