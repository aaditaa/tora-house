import { Figure } from "@/components/Figure";
import { PillarDeck, type PillarCard } from "@/components/PillarDeck";
import { Reveal } from "@/components/Reveal";
import { TrialRequest } from "@/components/TrialRequest";
import { TrialIcon } from "@/components/trial/icons";
import { RoadmapPath } from "@/components/trial/RoadmapPath";
import { BRAND_NAME } from "@/lib/config";
import { formatInr } from "@/lib/immersions";

/**
 * The trial membership, from the printed booklet. Page 2 gives the offer: three
 * months, the four things it includes and the monthly price. Each tile explains
 * one of the four in the booklet's own words from the pages that describe it:
 * the guide's calls (page 4), the practice and its five disciplines (page 4),
 * and the room (page 3). The roadmap below them is in components/trial/steps.ts.
 * Change the booklet and these together.
 */
const MONTHLY_INR = 7500;

/** In the order she meets them: the calls first, the room last. */
const INCLUDES: readonly PillarCard[] = [
  {
    title: "Discovery and movement calls",
    body: "Where it starts. A discovery call: where you are, and what you want. A posture and movement call: how you move today. From the two, your plan is written, two or three actions per discipline.",
    icon: <TrialIcon name="call" className="h-8 w-8" />,
    tone: "green",
  },
  {
    title: "Two one-to-one online sessions a week",
    body: "Online, live and one-to-one, 45 minutes each. They follow your plan across five disciplines: strength and mobility, yoga, breathwork and meditation, Ayurvedic daily rhythm, and pain management and recovery.",
    icon: <TrialIcon name="sessions" className="h-8 w-8" />,
  },
  {
    title: "A daily check-in with your guide",
    body: "One person who knows you, every day. Ours is a yoga teacher who understands you and your lifestyle, not just her own craft. If you go quiet, the plan bends. It does not break.",
    icon: <TrialIcon name="daily" className="h-8 w-8" />,
    tone: "green",
  },
  {
    title: "Two immersions a month",
    body: "In person, with women like you: high tea and Pilates, sound meditation lying down among brass bowls, pickleball where nobody keeps score. Practice keeps better in company.",
    icon: <TrialIcon name="company" className="h-8 w-8" />,
  },
];

/**
 * Where the dated immersion one-pager sat until its morning had run. The ask
 * here is a request for a call, not a payment: a name, an age group and a number.
 */
export function TrialMembership() {
  return (
    <section id="trial" className="anchor section">
      <div className="shell flex flex-col gap-20 lg:gap-28">
        <div className="grid-12 items-center gap-y-12">
          <Reveal className="col-span-12 flex flex-col gap-6 lg:col-span-6">
            <hr className="rule-brass" />
            <p className="t-eyebrow t-eyebrow-pillar">The trial membership</p>
            <h2 className="t-h2">
              Come experience the{" "}
              <span className="em-serif">trial membership</span>.
            </h2>
            <p className="t-lede">
              Three months: one plan, one guide, one room.{" "}
              <span className="whitespace-nowrap">
                {formatInr(MONTHLY_INR)} a month.
              </span>
            </p>
            <div className="flex flex-col gap-4 pt-6">
              <p className="t-statement">How are you, really?</p>
              <p className="t-body">
                When our guide asked one woman that, she cried. Nobody had asked
                her in years. She does not want to look fine at fifty. She wants
                to be strong at seventy.
              </p>
              <p className="t-body text-fg-muted">
                {BRAND_NAME} begins with that question.
              </p>
            </div>
            <div className="pt-4">
              <a href="#trial-request" className="btn btn-brass">
                Request the trial membership
              </a>
            </div>
          </Reveal>

          <Reveal
            className="col-span-12 sm:col-span-10 sm:col-start-2 lg:col-span-5 lg:col-start-8"
            delay={80}
          >
            <div className="relative">
              <Figure
                slug="hero"
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 80vw, 100vw"
              />
              <div className="trial-tag on-dark bg-vetiver">
                <p className="t-eyebrow">Three months</p>
                <p className="t-h3">
                  {formatInr(MONTHLY_INR)}{" "}
                  <span className="t-meta text-fg-muted">a month</span>
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="flex flex-col gap-6">
          <p className="t-eyebrow">What it includes</p>
          <PillarDeck
            label="What the trial membership includes"
            cards={INCLUDES}
            variant="tile"
          />
        </Reveal>

        <div className="grid-12 gap-y-10">
          <Reveal className="col-span-12 flex flex-col gap-5 self-start lg:sticky lg:top-28 lg:col-span-4">
            <p className="t-eyebrow t-eyebrow-pillar">How it goes</p>
            <h3 className="t-h2">
              From one call to <span className="em-serif">your own rhythm</span>
              .
            </h3>
            <p className="t-body text-fg-muted">
              Six steps, from the form below to the room.
            </p>
          </Reveal>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <RoadmapPath />
          </div>
        </div>

        <Reveal>
          <div id="trial-request" className="trial-form anchor on-sand">
            <div className="grid-12 gap-y-10">
              <div className="col-span-12 flex flex-col gap-4 lg:col-span-5">
                <p className="t-eyebrow t-eyebrow-pillar">Step 01 · You ask</p>
                <h3 className="t-h2">Leave a number. We will call you.</h3>
                <p className="t-body">
                  Your name, your age group and a number. Someone from{" "}
                  {BRAND_NAME} calls you back. Nothing to pay to ask.
                </p>
              </div>
              <div className="col-span-12 lg:col-span-6 lg:col-start-7">
                <TrialRequest source="home-trial" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
