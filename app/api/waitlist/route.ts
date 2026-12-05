import { randomUUID } from "node:crypto";

import { after, NextResponse } from "next/server";

import { upsertWaitlistEntry } from "@/db/queries";
import { SITE_URL } from "@/lib/config";
import { requestUser, sendMetaEventQuietly } from "@/lib/meta-capi";
import { sendWaitlistEmail } from "@/lib/email";
import {
  flaggedAsBot,
  overRateLimit,
  recordBlocked,
  trapReason,
} from "@/lib/guard";
import { MIN_FILL_MS, waitlistPayloadSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // Vercel BotID first. A person wrongly flagged is told it did not go through
  // and can write to us, rather than being dropped without a word.
  if (await flaggedAsBot()) {
    after(() => recordBlocked("waitlist", "bot"));
    return NextResponse.json(
      { ok: false, error: "unverified" },
      { status: 403 },
    );
  }

  if (await overRateLimit("waitlist", request)) {
    after(() => recordBlocked("waitlist", "rate_limited"));
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "bad_request" },
      { status: 400 },
    );
  }

  const parsed = waitlistPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const data = parsed.data;
  // Bots get a quiet success and no row. Only `saved: true` means a real sign-up,
  // and only that fires Meta's Lead in the browser.
  const trapped = trapReason(data, MIN_FILL_MS);
  if (trapped) {
    after(() => recordBlocked("waitlist", trapped));
    return NextResponse.json({ ok: true });
  }

  const source =
    typeof (body as { source?: unknown }).source === "string"
      ? String((body as { source?: unknown }).source).slice(0, 60)
      : null;

  try {
    await upsertWaitlistEntry({
      fullName: data.full_name,
      email: data.email,
      city: data.city,
      note: data.note?.trim() ? data.note : null,
      consentContact: data.consent_contact,
      source,
      utm: data.utm ?? null,
      referrer: data.referrer ?? null,
    });
  } catch (error) {
    console.error("[waitlist] database write failed", error);
    return NextResponse.json(
      { ok: false, error: "You could not be added to the list." },
      { status: 500 },
    );
  }

  // Meta's server copy of the browser's Lead, after the response has gone.
  const metaUser = requestUser(request.headers, data.utm?.fbclid);
  after(() =>
    sendMetaEventQuietly({
      name: "Lead",
      id: data.meta_event_id ?? `lead-${randomUUID()}`,
      sourceUrl: request.headers.get("referer") ?? `${SITE_URL}/`,
      user: {
        email: data.email,
        firstName: data.full_name.trim().split(/\s+/)[0],
        ...metaUser,
      },
      custom: { content_name: "Waitlist", content_category: "waitlist" },
    }),
  );

  // Joins are notified to the team as a daily digest, not one at a time.
  try {
    await sendWaitlistEmail(
      data.email,
      data.full_name.trim().split(/\s+/)[0] ?? data.full_name,
    );
  } catch (error) {
    console.error("[waitlist] email send failed", error);
  }

  return NextResponse.json({ ok: true, saved: true });
}
