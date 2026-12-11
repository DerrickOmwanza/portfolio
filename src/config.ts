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
  modelPathMobile: "/models/derrick.mobile.glb",
  smallFileMaxWidth: 768,
  slowTypes: ["slow-2g", "2g", "3g"],
  clips: { walk: "Walk", idle: "Idle" },
  targetHeight: 1.85,
  camera: {
    fov: 30,
    position: [0, 1.1, 6.5] as [number, number, number],
    lookAtY: 1.05,
  },
  walk: {
    startScreenXFraction: 0.93,
    depthChange: 0.5,
    readyDelay: 0.6,
    speed: 0.9,
    strideSpeed: 1.27,
    facingTowardCamera: 0.35,
    initialBlend: 0.3,
    finalBlend: 0.4,
    bodyFractionDesktop: 0.65,
    bodyFractionMobile: 0.65,
    stopXRange: [0.62, 0.66] as [number, number],
    finalZClamp: [-2, 1.6] as [number, number],
    finalXClamp: [-3, 3] as [number, number],
  },
  hud: {
    acquiring: "Acquiring subject…",
    approaching: "Approaching",
    arrived: "Arrived",
    unit: "m",
  },
  lights: {
    keyIntensity: 1.6,
    fillIntensity: 0.75,
    coolEdgeIntensity: 0.8,
    coolEdgeColor: "#cfe0ff",
    rimIntensity: 1.8,
    rimColor: "#e8442e",
    envIntensity: 0.5,
    exposure: 1.15,
  },
  headFollow: {
    maxYaw: 0.35,
    maxPitch: 0.17,
    damp: 4,
  },
  perf: {
    dprMax: 1.5,
    dprMin: 1,
    lowFps: 20,
    lowMs: 2000,
    recoverFps: 45,
    recoverMs: 1000,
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
