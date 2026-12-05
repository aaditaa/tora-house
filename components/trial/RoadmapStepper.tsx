"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { TrialIcon } from "@/components/trial/icons";
import { TRIAL_STEPS } from "@/components/trial/steps";

/** How long each step holds while it plays through, in ms. */
const STEP_MS = 4200;
const LAST = TRIAL_STEPS.length - 1;

/**
 * Sample B, the stepper. Six numbered stops on one line, and a green panel that
 * tells the chosen one in full. The first time it comes into view it plays
 * through once on its own, then stops on the last step. Any tap takes over and
 * stops it; the button beside the panel pauses or plays it again.
 *
 * With reduced motion it never plays on its own.
 */
export function RoadmapStepper() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || active >= LAST) return;
    const timer = window.setTimeout(() => {
      if (active + 1 >= LAST) setPlaying(false);
      setActive(active + 1);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, active]);

  function choose(i: number) {
    setPlaying(false);
    setActive(Math.max(0, Math.min(LAST, i)));
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
    } else {
      if (active >= LAST) setActive(0);
      setPlaying(true);
    }
  }

  const step = TRIAL_STEPS[active]!;
  const progress = { "--p": active / LAST } as CSSProperties;

  return (
    <div ref={root} className="trial-stepper flex flex-col gap-8">
      <ol className="trial-stepper-row" style={progress}>
        {TRIAL_STEPS.map((s, i) => {
          const state = i < active ? "done" : i === active ? "active" : "todo";
          return (
            <li key={s.title} className="trial-stepper-stop">
              <button
                type="button"
                className="trial-stepper-button"
                data-state={state}
                aria-current={i === active ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s.title}`}
                onClick={() => choose(i)}
              >
                <span className="trial-stepper-node">
                  {state === "done" ? (
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M3 8.5 6.5 12 13 4.5" />
                    </svg>
                  ) : (
                    <span className="tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  )}
                </span>
                <span className="trial-stepper-label t-meta">{s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="trial-stepper-panel on-dark bg-vetiver">
        <div
          key={`${active}-${playing ? "on" : "off"}`}
          className="trial-stepper-timer"
          data-playing={playing && active < LAST ? "true" : "false"}
          style={{ animationDuration: `${STEP_MS}ms` }}
          aria-hidden="true"
        />
        <div
          key={active}
          className="trial-stepper-content"
          aria-live={playing ? "off" : "polite"}
        >
          <div className="flex flex-col gap-4">
            <p className="t-eyebrow">
              <span className="tabular-nums">
                {String(active + 1).padStart(2, "0")} of{" "}
                {String(TRIAL_STEPS.length).padStart(2, "0")}
              </span>{" "}
              · {step.phase}
            </p>
            <h4 className="t-h2">{step.title}</h4>
            <p className="t-lede" style={{ color: "var(--fg)" }}>
              {step.line}
            </p>
            <p className="t-body text-fg-muted">{step.body}</p>
          </div>
          {step.photos ? (
            <div className="grid grid-cols-3 gap-2 self-end md:grid-cols-1 md:gap-3">
              {step.photos.map((photo) => (
                <div
                  key={photo.src}
                  className="relative aspect-[4/3] w-full overflow-hidden md:w-56"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 224px, 30vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <span
              className="trial-stepper-icon max-md:hidden"
              aria-hidden="true"
            >
              <TrialIcon name={step.icon} className="h-12 w-12" />
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            className="trial-stepper-play t-meta"
            onClick={togglePlay}
          >
            {playing
              ? "Pause"
              : active >= LAST
                ? "Play from the start"
                : "Play"}
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              className="deck-button"
              onClick={() => choose(active - 1)}
              disabled={active === 0}
              aria-label="Previous step"
            >
              <Arrow direction="left" />
            </button>
            <button
              type="button"
              className="deck-button"
              onClick={() => choose(active + 1)}
              disabled={active === LAST}
              aria-label="Next step"
            >
              <Arrow direction="right" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path
        d={direction === "left" ? "M10 2 4 8l6 6" : "M6 2l6 6-6 6"}
        strokeLinecap="square"
      />
    </svg>
  );
}
