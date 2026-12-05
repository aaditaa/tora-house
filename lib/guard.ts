import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { checkBotId } from "botid/server";

import {
  openHoldsFrom,
  recordBlockedAttempt,
  recordRateHit,
  setBookingClient,
  sweepGuardData,
} from "@/db/queries";
import { allow, clientIp } from "@/lib/rate-limit";

/**
 * The forms' defences against automated posts, shared by the waitlist and the
 * booking route. Every check fails open: if the database cannot be reached, a
 * real woman is never turned away because a guard could not count.
 */

export type GuardedForm = "waitlist" | "immersion" | "trial";
export type BlockReason =
  "bot" | "rate_limited" | "honeypot" | "too_fast" | "hold_limit";

/** Posts allowed per connection per hour, per form. */
const RATE_LIMIT = 5;
const RATE_WINDOW_SECONDS = 60 * 60;
/** Unpaid holds one connection may have open at once, besides her own. */
export const MAX_OPEN_HOLDS_PER_CLIENT = 2;

/**
 * A keyed one-way hash of the network address. Without the key it cannot be
 * turned back into the address or matched against one. The key is IP_HASH_SECRET
 * if set, otherwise derived from the database URL, which is secret and stable.
 */
export function clientHash(request: Request): string {
  const key =
    process.env.IP_HASH_SECRET?.trim() ||
    createHash("sha256")
      .update(`tora-client-hash:${process.env.DATABASE_URL ?? ""}`)
      .digest("hex");
  return createHmac("sha256", key)
    .update(clientIp(request))
    .digest("hex")
    .slice(0, 32);
}

/**
 * True if this connection has posted this form more than RATE_LIMIT times in the
 * last hour, counted in the database so every server instance sees the same
 * number. Falls back to the old per-instance memory if the database is out.
 */
export async function overRateLimit(
  form: GuardedForm,
  request: Request,
): Promise<boolean> {
  try {
    const hits = await recordRateHit(
      form,
      clientHash(request),
      RATE_WINDOW_SECONDS,
    );
    // Roughly one post in fifty also clears out what is no longer needed.
    if (Math.random() < 0.02) await sweepGuardData().catch(() => undefined);
    return hits > RATE_LIMIT;
  } catch (error) {
    console.error("[guard] shared rate limit unavailable", error);
    return !allow(`${form}:${clientIp(request)}`);
  }
}

/**
 * Vercel BotID's verdict on this post. It can only run on Vercel, so elsewhere
 * (a local server) it is skipped; and if the check itself fails, the post goes
 * on to the other guards rather than being refused.
 */
export async function flaggedAsBot(): Promise<boolean> {
  if (!process.env.VERCEL) return false;
  try {
    return (await checkBotId()).isBot;
  } catch (error) {
    console.error("[guard] BotID check failed; the post goes on", error);
    return false;
  }
}

/** Counts a turned-away post. Never throws. */
export async function recordBlocked(
  form: GuardedForm,
  reason: BlockReason,
): Promise<void> {
  try {
    await recordBlockedAttempt(form, reason);
  } catch (error) {
    console.error("[guard] could not record a blocked post", error);
  }
}

/**
 * The trap a person never springs: the hidden field filled in, or the form sent
 * faster than anyone could type it. The time is measured in her own browser,
 * from page load to send, so a clock that runs fast or slow cannot trip it.
 * Older pages that only send the opening time are still judged the old way.
 */
export function trapReason(
  data: { website?: string; form_fill_ms?: number; form_opened_at: number },
  minFillMs: number,
): BlockReason | null {
  if (data.website && data.website.length > 0) return "honeypot";
  const elapsed = data.form_fill_ms ?? Date.now() - data.form_opened_at;
  return elapsed < minFillMs ? "too_fast" : null;
}

/** True if this connection already holds too many unpaid bookings. */
export async function tooManyHolds(
  immersionSlug: string,
  request: Request,
  except: string | null,
): Promise<boolean> {
  try {
    const open = await openHoldsFrom(
      immersionSlug,
      clientHash(request),
      except,
    );
    return open >= MAX_OPEN_HOLDS_PER_CLIENT;
  } catch (error) {
    console.error("[guard] hold count unavailable", error);
    return false;
  }
}

/** Notes the connection on a new hold. Never throws. */
export async function noteHoldClient(
  bookingId: string,
  request: Request,
): Promise<void> {
  try {
    await setBookingClient(bookingId, clientHash(request));
  } catch (error) {
    console.error("[guard] could not note the hold's connection", error);
  }
}

/** Compares a presented secret with the expected one in constant time. */
export function sameSecret(
  given: string | null | undefined,
  expected: string,
): boolean {
  if (!given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
