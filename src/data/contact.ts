export type ContactPrompt = {
  number: string;
  title: string;
  detail: string;
};

export const contactPrompts: ContactPrompt[] = [
  {
    number: "01",
    title: "What you're building",
    detail: "The product, platform or problem in a sentence or two.",
  },
  {
    number: "02",
    title: "What isn't working",
    detail: "The gap, bottleneck or risk you need solved.",
  },
  {
    number: "03",
    title: "What success looks like",
    detail: "The outcome you want, and any timing that matters.",
  },
];
