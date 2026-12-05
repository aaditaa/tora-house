/**
 * The five links on /immersion-one. Edit these; nothing else on the page has to
 * change.
 *
 * reserve and reserveTwo are not fixed payment links: each opens the short
 * booking card, which makes a Razorpay link for exactly that booking and goes
 * straight to it. A fixed link could not hold a seat, mark it paid, or tell the
 * pixel which booking paid.
 */
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "@/lib/config";

const QUESTION = "Question about the immersion";

export const LANDING_LINKS = {
  reserve: "#reserve-1",
  reserveTwo: "#reserve-2",
  // The site's one contact address, from lib/config.ts.
  contact: `mailto:${CONTACT_EMAIL ?? ""}?subject=${encodeURIComponent(QUESTION)}`,
  // Null until a number is set in lib/config.ts; the page then shows no link.
  whatsapp: WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(QUESTION)}`
    : null,
  // A search for the venue. Swap in the exact pin from Google Maps when you have it.
  map: "https://www.google.com/maps/search/?api=1&query=Maison%20de%20Medusa%2C%20Whitefield%2C%20Bengaluru",
  waitlist: "/#waitlist",
} as const;
