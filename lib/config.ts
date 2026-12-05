/**
 * The single source of truth for every fact about the club that the page states.
 *
 * Four values were left unfilled in the build brief and are deliberately rendered
 * as visible {{...}} markers rather than invented. See PLACEHOLDERS.md.
 */

/** The club's name. Appears in the wordmark, <title>, OG tags and emails. */
export const BRAND_NAME = "Tora House";

/** The brand line. Sits under the stacked lockup and on the OG image. */
export const BRAND_TAGLINE = "Longevity, as India knew it first.";

/**
 * {{CLOSE_DATE}} — the real date applications close, as "YYYY-MM-DD".
 * `null` renders the marker and keeps the cohort open.
 * This is the ONLY place the date exists. isCohortOpen() derives from it.
 */
export const COHORT_CLOSE_DATE: string | null = null;

/** The founding city chapter. */
export const CITY = "Bengaluru";

/** Cities offered in the application and waitlist selects, in one place. */
export const CITIES = [
  "Bengaluru",
  "Delhi NCR",
  "Mumbai",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Chandigarh",
  "Other",
] as const;
export type City = (typeof CITIES)[number];

/**
 * The one public address, everywhere: the footer, the legal pages, the payment
 * page and the immersion's "message us" links. Spelt with two r's, as the owner
 * confirmed on 5 December 2026.
 */
export const CONTACT_EMAIL: string | null = "thetorrahouse@gmail.com";

/**
 * The WhatsApp number for "message us", in international form without + or
 * spaces (for example 9198XXXXXXXX). While it is null, no WhatsApp link shows.
 */
export const WHATSAPP_NUMBER: string | null = null;

/** The named lead guide. Signs the waitlist email. */
export const GUIDE_NAME: string | null = null;

/** The age range the membership is built for, stated as a filter. */
export const AGE_RANGE = "40–60";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

/** End of the stated closing day, in India Standard Time. */
function closeInstant(): Date | null {
  if (!COHORT_CLOSE_DATE) return null;
  const d = new Date(`${COHORT_CLOSE_DATE}T23:59:59+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Derived in one place and used in three: the nav/hero CTA targets, the
 * application section, and the prominence of the waitlist band.
 * With no closing date set, the cohort reads as open.
 */
export function isCohortOpen(now: Date = new Date()): boolean {
  const close = closeInstant();
  return close ? now.getTime() <= close.getTime() : true;
}

/** "12 January 2027", or the visible marker when unset. */
export function closeDateLabel(): string {
  const close = closeInstant();
  if (!close) return "{{CLOSE_DATE}}";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(close);
}

/** The contact address, or the visible marker when unset. */
export function contactEmailLabel(): string {
  return CONTACT_EMAIL ?? "{{TBD}}";
}

/** The guide's name, or the visible marker when unset. Used in the emails. */
export function guideNameLabel(): string {
  return GUIDE_NAME ?? "{{TBD}}";
}
