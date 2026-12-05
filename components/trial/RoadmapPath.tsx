"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { TrialIcon } from "@/components/trial/icons";
import { TRIAL_STEPS } from "@/components/trial/steps";

type Rail = { start: number; length: number; fill: number };

/**
 * The roadmap, as a path. One vertical line through the six steps that fills with
 * green as she scrolls, lighting each step as the line reaches it.
 *
 * Until it has measured (no JavaScript, or before hydration) every step is lit
 * and the line is full, so nothing is ever hidden behind the effect. With
 * reduced motion it never measures, and stays that way.
 */
export function RoadmapPath() {
  const wrap = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(TRIAL_STEPS.length);
  const [rail, setRail] = useState<Rail | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const nodes = el.querySelectorAll<HTMLElement>("[data-node]");
      if (nodes.length === 0) return;
      const top = el.getBoundingClientRect().top;
      // The reading line: a little below the middle of the screen.
      const line = window.innerHeight * 0.62;
      const centres = Array.from(nodes, (node) => {
        const r = node.getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
      const start = centres[0]!;
      const length = centres[centres.length - 1]! - start;
      const reached = line - top;
      setRail({
        start,
        length,
        fill: Math.max(0, Math.min(length, reached - start)),
      });
      setLit(centres.filter((c) => c <= reached).length);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const railStyle: CSSProperties = rail
    ? { top: rail.start, height: rail.length }
    : { top: 22, bottom: 0 };
  const fillStyle: CSSProperties = rail
    ? { height: rail.fill }
    : { height: "100%" };

  return (
    <div ref={wrap} className="trial-path">
      <div className="trial-path-rail" aria-hidden="true" style={railStyle}>
        <span className="trial-path-fill" style={fillStyle} />
      </div>
      <ol className="trial-path-list">
        {TRIAL_STEPS.map((step, i) => {
          const phaseStarts =
            i === 0 || TRIAL_STEPS[i - 1]!.phase !== step.phase;
          return (
            <li
              key={step.title}
              className="trial-path-step"
              data-lit={i < lit ? "true" : "false"}
              data-current={i === lit - 1 && rail ? "true" : undefined}
            >
              <span className="trial-path-node" data-node aria-hidden="true">
                <TrialIcon name={step.icon} className="h-5 w-5" />
              </span>
              <div className="trial-path-body">
                {phaseStarts ? (
                  <p className="t-eyebrow t-eyebrow-pillar">{step.phase}</p>
                ) : null}
                <h4 className="t-h3">
                  <span className="trial-path-n">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step.title}
                </h4>
                <p className="t-body font-normal">{step.line}</p>
                <p className="t-body text-fg-muted">{step.body}</p>
                {step.photos ? (
                  <div className="grid grid-cols-3 gap-2 pt-3">
                    {step.photos.map((photo) => (
                      <div
                        key={photo.src}
                        className="relative aspect-[4/3] overflow-hidden"
                      >
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="(min-width: 1024px) 14vw, 30vw"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
