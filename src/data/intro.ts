export const INTRO_COPY = {
  greeting: "Hello , I'm Vikram",
  subheadline: [
    { text: "A ", highlight: false },
    { text: "Designer", highlight: true },
    { text: " who etches solutions for complex products and an ", highlight: false },
    { text: "Engineer", highlight: true },
    { text: " who builds real solutions using AI.", highlight: false },
  ],
  loaderName: "bash",
  loaderArgument: "npm test",
  traits: [
    "Creative Designer",
    "System Thinker",
    "Problem solver",
    "Detail-oriented",
    "Team led",
    "Agentic Builder",
  ],
} as const;

export const INTRO_TIMING = {
  full: {
    delay: 2000,
    fade: 400,
    run: 3000,
    hold: 900,
    backdrop: 600,
    revealTimeout: 2500,
    pause: 400,
    settle: 900,
  },
  reduced: {
    delay: 200,
    fade: 0,
    run: 600,
    hold: 300,
    backdrop: 0,
    revealTimeout: 0,
    pause: 0,
    settle: 0,
  },
} as const;

export type IntroTiming = (typeof INTRO_TIMING)[keyof typeof INTRO_TIMING];

export type IntroState =
  | "idle-black"
  | "loading-visible"
  | "done-hold"
  | "transition-light"
  | "greeting-reveal"
  | "greeting-settle"
  | "settled";
