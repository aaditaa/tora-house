/**
 * Line icons for the trial membership: one stroke weight, drawn on a 24px grid,
 * coloured by the text around them. Decorative only; every one sits beside a
 * title that already says what it means.
 */
export type TrialIconName =
  | "ask"
  | "call"
  | "move"
  | "plan"
  | "sessions"
  | "daily"
  | "rhythm"
  | "company";

export function TrialIcon({
  name,
  className = "h-6 w-6",
}: {
  name: TrialIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}

const PATHS: Record<TrialIconName, React.ReactNode> = {
  // A note with a line of writing: the request.
  ask: (
    <>
      <path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  call: (
    <path d="M7 3.5h2.6l1.4 4-1.9 1.3a10.5 10.5 0 0 0 6.1 6.1l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2 2A15.5 15.5 0 0 1 5 5.5a2 2 0 0 1 2-2z" />
  ),
  // Standing tall, arms overhead.
  move: (
    <>
      <circle cx="12" cy="4.5" r="1.75" />
      <path d="M12 7.5v7.5M12 9.5 7.5 5M12 9.5 16.5 5M12 15l-3 5.5M12 15l3 5.5" />
    </>
  ),
  plan: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="1" />
      <path d="m8 8.5 1.25 1.25L11.5 7.5M8 13.5l1.25 1.25 2.25-2.25M13.5 9h2.5M13.5 14h2.5" />
    </>
  ),
  // Two people, face to face: one to one.
  sessions: (
    <>
      <circle cx="8" cy="8" r="2.5" />
      <circle cx="16" cy="8" r="2.5" />
      <path d="M3.5 19a4.5 4.5 0 0 1 9 0M11.5 19a4.5 4.5 0 0 1 9 0" />
    </>
  ),
  // The sun over the horizon: every day.
  daily: (
    <>
      <path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7.5v2M5.6 11.1l1.4 1.4M18.4 11.1 17 12.5" />
    </>
  ),
  rhythm: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <circle cx="8.5" cy="14" r="0.6" fill="currentColor" />
      <circle cx="12" cy="14" r="0.6" fill="currentColor" />
      <circle cx="15.5" cy="14" r="0.6" fill="currentColor" />
      <circle cx="8.5" cy="17" r="0.6" fill="currentColor" />
    </>
  ),
  // Three together: the room.
  company: (
    <>
      <circle cx="6" cy="9.5" r="2" />
      <circle cx="12" cy="7.5" r="2.25" />
      <circle cx="18" cy="9.5" r="2" />
      <path d="M2.5 19a3.5 3.5 0 0 1 7 0M8 19a4 4 0 0 1 8 0M14.5 19a3.5 3.5 0 0 1 7 0" />
    </>
  ),
};
