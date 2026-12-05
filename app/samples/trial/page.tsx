import type { Metadata } from "next";
import Link from "next/link";

import { Lockup } from "@/components/Brand";
import { RoadmapPath } from "@/components/trial/RoadmapPath";
import { RoadmapPhases } from "@/components/trial/RoadmapPhases";
import { RoadmapStepper } from "@/components/trial/RoadmapStepper";
import { BRAND_NAME } from "@/lib/config";

/**
 * TEMPORARY. Three ways to show the trial membership's roadmap, side by side,
 * so one can be chosen. Not linked from anywhere, not in the sitemap, and not
 * indexed. Delete this folder once a sample is chosen, before going live.
 */
export const metadata: Metadata = {
  title: "Roadmap samples",
  robots: { index: false, follow: false },
};

const SAMPLES = [
  {
    letter: "A",
    name: "The path",
    note: "On the home page now. A line runs down through the six steps and fills with green as you scroll; each step lights up as the line reaches it.",
    Component: RoadmapPath,
    narrow: true,
  },
  {
    letter: "B",
    name: "The stepper",
    note: "Six stops on one line and a green panel. It plays through once on its own when it comes into view, then stops. Tap any stop, or use the arrows.",
    Component: RoadmapStepper,
    narrow: false,
  },
  {
    letter: "C",
    name: "The three phases",
    note: "A green band in three columns. When it comes into view a line draws across, the columns rise in turn, and each step is ticked off.",
    Component: RoadmapPhases,
    narrow: false,
  },
] as const;

export default function TrialRoadmapSamples() {
  return (
    <>
      <header className="shell flex h-20 items-center border-b border-rule">
        <Link href="/" aria-label={`${BRAND_NAME} — home`}>
          <Lockup variant="inline" />
        </Link>
      </header>

      <main className="section">
        <div className="shell flex flex-col gap-24">
          <div className="flex max-w-[60ch] flex-col gap-5">
            <hr className="rule-brass" />
            <p className="t-eyebrow">Samples · not public</p>
            <h1 className="t-h2">
              The trial membership roadmap,{" "}
              <span className="em-serif">three ways</span>.
            </h1>
            <p className="t-body text-fg-muted">
              The same six steps in each. Pick one and this page goes away. See
              sample A in place on the{" "}
              <Link href="/#trial" className="link">
                home page
              </Link>
              .
            </p>
          </div>

          {SAMPLES.map(({ letter, name, note, Component, narrow }) => (
            <section key={letter} className="flex flex-col gap-10">
              <div className="flex max-w-[60ch] flex-col gap-3 border-t border-rule pt-8">
                <p className="t-eyebrow t-eyebrow-pillar">Sample {letter}</p>
                <h2 className="t-h3">{name}</h2>
                <p className="t-body text-fg-muted">{note}</p>
              </div>
              <div className={narrow ? "max-w-[44rem]" : undefined}>
                <Component />
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
