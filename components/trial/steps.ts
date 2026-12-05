import type { TrialIconName } from "@/components/trial/icons";

/**
 * What happens, in order, from the request on this page to the room. Every line
 * comes from the printed booklet: the guide's four steps (page 4), the offer
 * (page 2) and the room (page 3). There are no days or weeks here because the
 * booklet gives none; do not add timings until they are real.
 */
export type TrialPhase = "Before you begin" | "To begin" | "For three months";

export type TrialStep = {
  phase: TrialPhase;
  title: string;
  /** One short line: what this step is. */
  line: string;
  /** The rest, for the variants with room to say it. */
  body: string;
  icon: TrialIconName;
  /** Photographs of the immersions, for the step that is about them. */
  photos?: readonly { src: string; alt: string }[];
};

export const TRIAL_PHASES: readonly TrialPhase[] = [
  "Before you begin",
  "To begin",
  "For three months",
];

export const IMMERSION_PHOTOS = [
  {
    src: "/images/immersions/high-tea.jpg",
    alt: "A brass teapot and two porcelain cups on raw silk, steam catching the light.",
  },
  {
    src: "/images/immersions/sound.jpg",
    alt: "Concentric ripples across still water in a dark green stone basin, beside the rim of a brass bowl.",
  },
  {
    src: "/images/immersions/pickleball.jpg",
    alt: "Painted court lines crossing a sand-coloured surface, a paddle resting at the edge.",
  },
] as const;

export const TRIAL_STEPS: readonly TrialStep[] = [
  {
    phase: "Before you begin",
    title: "You ask",
    line: "Your name, your age group and a number.",
    body: "Leave them in the form on this page. Someone from the house calls you back. Nothing to pay to ask.",
    icon: "ask",
  },
  {
    phase: "To begin",
    title: "Discovery call",
    line: "Where you are, and what you want.",
    body: "It starts with one question: how are you, really? Take your time with it.",
    icon: "call",
  },
  {
    phase: "To begin",
    title: "Posture and movement call",
    line: "How you move today.",
    body: "Your guide sees how you move today, so your plan starts from you rather than from a template.",
    icon: "move",
  },
  {
    phase: "To begin",
    title: "Your plan",
    line: "Two or three actions per discipline.",
    body: "Written from the two calls, across five disciplines: strength and mobility, yoga, breath and meditation, Ayurvedic daily rhythm, and pain management and recovery. One person decides how much of each you need, and when.",
    icon: "plan",
  },
  {
    phase: "For three months",
    title: "Your rhythm",
    line: "Two one-to-one sessions a week, and a daily check-in.",
    body: "The sessions are live, 45 minutes each, and follow your plan. The check-in is with your guide, every day. If you go quiet, the plan bends. It does not break.",
    icon: "rhythm",
  },
  {
    phase: "For three months",
    title: "In company",
    line: "Two immersions a month, in person.",
    body: "With women like you: high tea and Pilates, sound meditation lying down among brass bowls, pickleball where nobody keeps score. Practice keeps better in company.",
    icon: "company",
    photos: IMMERSION_PHOTOS,
  },
];
