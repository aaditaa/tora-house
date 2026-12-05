import { Reveal } from "@/components/Reveal";
import { TrialRequest } from "@/components/TrialRequest";
import { formatInr } from "@/lib/immersions";

/**
 * The founding membership, word for word from the printed booklet's invitation
 * page (page 2): three months, by invitation, what it includes and the monthly
 * price. Change the booklet and this together.
 */
const MONTHLY_INR = 7500;

const INCLUDES: readonly string[] = [
  "Two 45-minute one-to-one sessions a week",
  "Discovery and movement calls",
  "A daily check-in with your guide",
  "Two immersions a month",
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
            <p className="t-lede">Founding membership, for three months.</p>
          </Reveal>

          <Reveal
            className="on-sand col-span-12 flex flex-col gap-6 bg-sand p-10 lg:col-span-5 lg:col-start-8"
            delay={80}
          >
            <p className="t-eyebrow">What it includes</p>
            <ul className="flex flex-col">
              {INCLUDES.map((item) => (
                <li
                  key={item}
                  className="flex gap-4 border-t border-rule py-4 last:border-b"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.7em] h-px w-4 flex-none bg-brass"
                  />
                  <span className="t-body">{item}</span>
                </li>
              ))}
            </ul>
            <p className="t-h3">{formatInr(MONTHLY_INR)} a month</p>
          </Reveal>
        </div>

        <Reveal className="flex flex-col gap-8" delay={160}>
          <p className="t-body max-w-[60ch]">
            Leave your name, your age and a number, and we will get back to you.
          </p>
          <TrialRequest source="home-founding" />
        </Reveal>
      </div>
    </section>
  );
}
