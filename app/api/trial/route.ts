import { randomUUID } from "node:crypto";

import { after, NextResponse } from "next/server";

import { upsertTrialRequest } from "@/db/queries";
import { SITE_URL } from "@/lib/config";
import { sendTrialNotification } from "@/lib/email";
import {
  flaggedAsBot,
  overRateLimit,
  recordBlocked,
  trapReason,
} from "@/lib/guard";
import { requestUser, sendMetaEventQuietly } from "@/lib/meta-capi";
import { MIN_FILL_MS, trialRequestPayloadSchema } from "@/lib/schemas";

export const runtime = "nodejs";

/**
 * The trial membership request: name, age group and phone, saved for a person
 * to call back. The same guards as the waitlist, in the same order, and the same
 * rule for Meta: only a saved request is a Lead.
 */
export async function POST(request: Request) {
  if (await flaggedAsBot()) {
    after(() => recordBlocked("trial", "bot"));
    return NextResponse.json(
      { ok: false, error: "unverified" },
      { status: 403 },
    );
  }

  if (await overRateLimit("trial", request)) {
    after(() => recordBlocked("trial", "rate_limited"));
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

  const parsed = trialRequestPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }
  const data = parsed.data;

  // Bots get a quiet success and no row, and no `saved`, so no Lead.
  const trapped = trapReason(data, MIN_FILL_MS);
  if (trapped) {
    after(() => recordBlocked("trial", trapped));
    return NextResponse.json({ ok: true });
  }

  const source =
    typeof (body as { source?: unknown }).source === "string"
      ? String((body as { source?: unknown }).source).slice(0, 60)
      : null;
  const fullName = data.full_name.trim();

  let result;
  try {
    result = await upsertTrialRequest({
      fullName,
      ageGroup: data.age_group,
      phone: data.phone,
      source,
      utm: data.utm ?? null,
      referrer: data.referrer ?? null,
    });
  } catch (error) {
    console.error("[trial] database write failed", error);
    return NextResponse.json(
      { ok: false, error: "Your request could not be saved." },
      { status: 500 },
    );
  }

  // Meta's server copy of the browser's Lead, once per number: asking again
  // updates the row and is not a second lead.
  if (!result.duplicate) {
    const metaUser = requestUser(request.headers, data.utm?.fbclid);
    after(() =>
      sendMetaEventQuietly({
        name: "Lead",
        id: data.meta_event_id ?? `trial-${randomUUID()}`,
        sourceUrl: request.headers.get("referer") ?? `${SITE_URL}/`,
        user: {
          phone: data.phone,
          firstName: fullName.split(/\s+/)[0],
          ...metaUser,
        },
        custom: {
          content_name: "Trial membership",
          content_category: "membership",
        },
      }),
    );
  }

  // A failed email never loses a request: the row is already written.
  try {
    await sendTrialNotification({
      id: result.id,
      duplicate: result.duplicate,
      fullName,
      ageGroup: data.age_group,
      phone: data.phone,
    });
  } catch (error) {
    console.error("[trial] email send failed", error);
  }

  return NextResponse.json({
    ok: true,
    saved: true,
    duplicate: result.duplicate,
  });
}
