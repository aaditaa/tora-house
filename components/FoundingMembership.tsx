import { PillarDeck, type PillarCard } from "@/components/PillarDeck";
import { Reveal } from "@/components/Reveal";
import { TrialRequest } from "@/components/TrialRequest";
import { BRAND_NAME } from "@/lib/config";
import { formatInr } from "@/lib/immersions";

/**
 * The founding membership, from the printed booklet. Page 2 gives the offer:
 * three months, by invitation, the four things it includes and the monthly
 * price. Each tile below explains one of the four in the booklet's own words
 * from the pages that describe it: the five disciplines and the practice (page
 * 4), the discovery and movement calls and the guide (page 4), and the room
 * (page 3). Change the booklet and this together.
 */
const MONTHLY_INR = 7500;

const INCLUDES: readonly PillarCard[] = [
  {
    title: "Two one-to-one sessions a week",
    body: "Live and one-to-one, 45 minutes each. They follow your plan across five disciplines: strength and mobility, yoga, breathwork and meditation, Ayurvedic daily rhythm, and pain management and recovery.",
  },
  {
    title: "Discovery and movement calls",
    body: "Where it starts. A discovery call: where you are, and what you want. A posture and movement call: how you move today. From the two, your plan is written, two or three actions per discipline.",
  },
  {
    title: "A daily check-in with your guide",
    body: "One person who knows you, every day. Ours is a yoga teacher with a PhD in physical education. If you go quiet, the plan bends. It does not break.",
  },
  {
    title: "Two immersions a month",
    body: "In person, with women like you: high tea and Pilates, sound meditation lying down among brass bowls, pickleball where nobody keeps score. Practice keeps better in company.",
  },
];

/**
 * Where the dated immersion one-pager sat until its morning had run. The ask
 * here is a request for a call, not a payment: name, age and a number.
 */
export function FoundingMembership() {
  return (
    <section id="founding" className="anchor section">
      <div className="shell flex flex-col gap-14">
        <div className="grid-12 items-start gap-y-10">
          <Reveal className="col-span-12 flex flex-col gap-6 lg:col-span-6">
            <hr className="rule-brass" />
            <p className="t-eyebrow">An invitation</p>
            <h2 className="t-h2">
              The first chapter, by <span className="em-serif">invitation</span>
              .
            </h2>
            <p className="t-lede">
              Founding membership, for three months.{" "}
              <span className="whitespace-nowrap">
                {formatInr(MONTHLY_INR)} a month.
              </span>
            </p>
          </Reveal>

          <Reveal
            className="col-span-12 flex flex-col gap-5 lg:col-span-5 lg:col-start-8 lg:pt-14"
            delay={80}
          >
            <p className="t-statement">How are you, really?</p>
            <p className="t-body">
              When our guide asked one woman that, she cried. Nobody had asked
              her in years. She does not want to look fine at fifty. She wants
              to be strong at seventy.
            </p>
            <p className="t-body text-fg-muted">
              {BRAND_NAME} begins with that question.
            </p>
          </Reveal>
        </div>

        <Reveal className="flex flex-col gap-6" delay={120}>
          <p className="t-eyebrow">What it includes</p>
          <PillarDeck
            label="What the founding membership includes"
            cards={INCLUDES}
            variant="tile"
          />
        </Reveal>

        <Reveal className="flex flex-col gap-8" delay={160}>
          <hr className="rule-brass" />
          <p className="t-body max-w-[60ch]">
            Leave your name, your age and a number, and we will get back to you.
          </p>
          <TrialRequest source="home-founding" />
        </Reveal>
      </div>
    </section>
  );
}
