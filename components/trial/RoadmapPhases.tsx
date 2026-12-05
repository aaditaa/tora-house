"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { TrialIcon } from "@/components/trial/icons";
import { TRIAL_PHASES, TRIAL_STEPS } from "@/components/trial/steps";

const NUMERALS = ["I", "II", "III"] as const;

/**
 * Sample C, the three phases. A green band in three columns, numbered I to III
 * the way the booklet numbers its own parts. When it comes into view a line
 * draws across the top, the columns rise one after another, and each step's
 * mark is ticked in turn.
 *
 * Like Reveal, the hidden state is added on mount, so without JavaScript or
 * with reduced motion everything is simply there, already ticked.
 */
export function RoadmapPhases() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.shown = "false";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.dataset.shown = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  let order = 0;

  return (
    <div ref={root} className="trial-phases on-dark bg-vetiver">
      <div className="trial-phases-line" aria-hidden="true">
        <span />
      </div>
      <ol className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
        {TRIAL_PHASES.map((phase, p) => (
          <li
            key={phase}
            className="trial-phase flex flex-col gap-6"
            style={{ "--d": `${200 + p * 450}ms` } as CSSProperties}
          >
            <div className="flex flex-col gap-2">
              <p className="t-numeral trial-phase-n" aria-hidden="true">
                {NUMERALS[p]}
              </p>
              <h4 className="t-h3">{phase}</h4>
            </div>
            <ul className="flex flex-col gap-5">
              {TRIAL_STEPS.filter((s) => s.phase === phase).map((step) => {
                order += 1;
                const delay = 700 + p * 450 + (order - 1) * 260;
                return (
                  <li
                    key={step.title}
                    className="trial-phase-step"
                    style={{ "--d": `${delay}ms` } as CSSProperties}
                  >
                    <svg
                      viewBox="0 0 28 28"
                      aria-hidden="true"
                      className="trial-check"
                      fill="none"
                    >
                      <circle cx="14" cy="14" r="13" />
                      <path d="M8.5 14.5 12.5 18.5 19.5 10" />
                    </svg>
                    <div className="flex flex-col gap-1">
                      <p className="t-body flex items-center gap-2 font-normal">
                        {step.title}
                        <TrialIcon
                          name={step.icon}
                          className="h-4 w-4 text-[var(--accent-type)]"
                        />
                      </p>
                      <p className="t-meta text-fg-muted">{step.line}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
      <p className="t-statement trial-phases-close">
        If you go quiet, the plan bends. It does not break.
      </p>
    </div>
  );
}
