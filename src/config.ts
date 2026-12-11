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
  description:
    "I design, build and ship production systems — payments, auth, monitoring — for real clients.",
  tags: ["React · Next.js", "Node · PostgreSQL", "Security-first"],
  buttons: {
    primary: { label: "See my work", href: "#work" },
    secondary: {
      label: "Get in touch",
      href: "mailto:janganyaderrick@gmail.com",
    },
  },
};

export const about = {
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
};

export const avatar = {
  modelPath: "/models/derrick.glb",
  clips: { walk: "Walk", idle: "Idle" },
  targetHeight: 1.85,
  camera: {
    fov: 30,
    position: [0, 1.1, 6.5] as [number, number, number],
    lookAtY: 1.05,
  },
  walk: {
    startXDesktop: 2.6,
    startXMobile: 0,
    startZ: -16,
    startDelay: 0.25,
    durationDesktop: 3.5,
    durationMobile: 3,
    strideSpeed: 1.27,
    timeScaleClamp: [0.6, 3.5] as [number, number],
    crossfade: 0.4,
    turnDuration: 0.6,
    finalYaw: -0.3,
    bodyFractionDesktop: 0.52,
    bodyFractionMobile: 0.6,
    gapFraction: 0.05,
    finalZClamp: [-2, 1.2] as [number, number],
    finalXClamp: [-3, 3] as [number, number],
  },
  hud: {
    startDistance: 24,
    acquiring: "Acquiring subject…",
    approaching: "Approaching",
    arrived: "Arrived",
    unit: "m",
  },
  lights: {
    keyIntensity: 1.1,
    fillIntensity: 0.5,
    rimIntensity: 1.6,
    rimColor: "#e8442e",
    envIntensity: 0.35,
  },
  headFollow: {
    maxYaw: 0.35,
    maxPitch: 0.17,
    damp: 4,
  },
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
