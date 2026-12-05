import { sql } from "drizzle-orm";

import { db } from "./index";

/**
 * The unique indexes are on lower(email), which Postgres can only reach through an
 * expression conflict target — `on conflict (lower(email))`. drizzle's
 * onConflictDoUpdate() builder escapes its target as a column name and cannot express
 * that, so these upserts are written out. The index is worth keeping as it is: it
 * guarantees one row per person at the database level even if a future code path
 * forgets to normalise the address.
 *
 * `xmax <> 0` in the RETURNING clause is how Postgres tells an insert from an update,
 * which is what lets the route say "your details are already in" rather than showing
 * an error to a woman who has done nothing wrong.
 */

export type UpsertResult = { id: string; duplicate: boolean };

export type WaitlistInsert = {
  fullName: string;
  email: string;
  city: string;
  note: string | null;
  consentContact: boolean;
  source: string | null;
  utm: Record<string, string> | null;
  referrer: string | null;
};

export async function upsertWaitlistEntry(
  v: WaitlistInsert,
): Promise<UpsertResult> {
  const rows = await db().execute<{ id: string; updated: boolean }>(sql`
    insert into waitlist (full_name, email, city, note, consent_contact, source, utm, referrer)
    values (
      ${v.fullName}, ${v.email}, ${v.city}, ${v.note}, ${v.consentContact}, ${v.source},
      ${v.utm ? JSON.stringify(v.utm) : null}::jsonb, ${v.referrer}
    )
    on conflict (lower(email)) do update set
      full_name = excluded.full_name,
      city = excluded.city,
      note = coalesce(excluded.note, waitlist.note),
      consent_contact = excluded.consent_contact,
      source = coalesce(excluded.source, waitlist.source),
      utm = coalesce(excluded.utm, waitlist.utm),
      referrer = coalesce(excluded.referrer, waitlist.referrer)
    returning id, (xmax <> 0) as updated
  `);

  const row = rowsOf(rows)[0]!;
  return { id: String(row.id), duplicate: Boolean(row.updated) };
}

export type TrialRequestInsert = {
  fullName: string;
  ageGroup: string;
  phone: string;
  source: string | null;
  utm: Record<string, string> | null;
  referrer: string | null;
};

/**
 * A request for the trial membership. Keyed by phone number, so asking twice
 * updates her request rather than adding a second; `duplicate` says which.
 */
export async function upsertTrialRequest(
  v: TrialRequestInsert,
): Promise<UpsertResult> {
  const rows = await db().execute<{ id: string; updated: boolean }>(sql`
    insert into trial_requests (full_name, age_group, phone, source, utm, referrer)
    values (
      ${v.fullName}, ${v.ageGroup}, ${v.phone}, ${v.source},
      ${v.utm ? JSON.stringify(v.utm) : null}::jsonb, ${v.referrer}
    )
    on conflict (phone) do update set
      full_name = excluded.full_name,
      age_group = excluded.age_group,
      source = coalesce(excluded.source, trial_requests.source),
      utm = coalesce(excluded.utm, trial_requests.utm),
      referrer = coalesce(excluded.referrer, trial_requests.referrer)
    returning id, (xmax <> 0) as updated
  `);

  const row = rowsOf(rows)[0]!;
  return { id: String(row.id), duplicate: Boolean(row.updated) };
}

/** Waitlist joins since a given time, for the daily digest. */
export type ImmersionBookingInsert = {
  immersionSlug: string;
  fullName: string;
  email: string;
  phone: string | null;
  seats: number;
  dietary: string | null;
  heard: string | null;
  memberStatus: string;
  amountInr: number;
  source: string | null;
  utm: Record<string, string> | null;
  referrer: string | null;
};

/** What the booking route needs to know about an existing request. */
export type ImmersionBookingRow = {
  id: string;
  immersionSlug: string;
  fullName: string;
  email: string;
  phone: string | null;
  seats: number;
  status: string;
  amountInr: number | null;
  paymentLinkId: string | null;
  paymentLinkUrl: string | null;
  holdUntil: Date | null;
  /** Campaign tags and Meta's browser IDs from the moment she booked. */
  utm: Record<string, string> | null;
};

type RawBooking = {
  id: string;
  immersion_slug: string;
  full_name: string;
  email: string;
  phone: string | null;
  seats: number | string;
  status: string;
  amount_inr: number | string | null;
  payment_link_id: string | null;
  payment_link_url: string | null;
  hold_until: string | Date | null;
  utm: Record<string, string> | string | null;
};

function toBooking(r: RawBooking): ImmersionBookingRow {
  return {
    id: String(r.id),
    immersionSlug: r.immersion_slug,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    seats: Number(r.seats),
    status: r.status,
    amountInr: r.amount_inr === null ? null : Number(r.amount_inr),
    paymentLinkId: r.payment_link_id,
    paymentLinkUrl: r.payment_link_url,
    holdUntil: r.hold_until === null ? null : new Date(r.hold_until),
    utm:
      r.utm === null
        ? null
        : typeof r.utm === "string"
          ? (JSON.parse(r.utm) as Record<string, string>)
          : r.utm,
  };
}

const BOOKING_COLUMNS = sql`id, immersion_slug, full_name, email, phone, seats, status,
  amount_inr, payment_link_id, payment_link_url, hold_until, utm`;

/** Her existing request for this immersion, if she has made one. */
export async function findImmersionBooking(
  immersionSlug: string,
  email: string,
): Promise<ImmersionBookingRow | null> {
  const rows = await db().execute<RawBooking>(sql`
    select ${BOOKING_COLUMNS} from immersion_bookings
    where immersion_slug = ${immersionSlug} and lower(email) = lower(${email})
  `);
  const row = rowsOf(rows)[0];
  return row ? toBooking(row) : null;
}

/** The booking a Razorpay payment link was made for. */
export async function findBookingByLink(
  paymentLinkId: string,
): Promise<ImmersionBookingRow | null> {
  const rows = await db().execute<RawBooking>(sql`
    select ${BOOKING_COLUMNS} from immersion_bookings
    where payment_link_id = ${paymentLinkId}
  `);
  const row = rowsOf(rows)[0];
  return row ? toBooking(row) : null;
}

/**
 * One row per woman per immersion: asking twice updates her request rather than
 * holding two places. A booking already marked paid or cancelled keeps its status.
 */
export async function upsertImmersionBooking(
  v: ImmersionBookingInsert,
): Promise<UpsertResult> {
  const rows = await db().execute<{ id: string; updated: boolean }>(sql`
    insert into immersion_bookings
      (immersion_slug, full_name, email, phone, seats, dietary, heard, member_status, amount_inr, source, utm, referrer)
    values (
      ${v.immersionSlug}, ${v.fullName}, ${v.email}, ${v.phone}, ${v.seats}, ${v.dietary},
      ${v.heard}, ${v.memberStatus}, ${v.amountInr}, ${v.source},
      ${v.utm ? JSON.stringify(v.utm) : null}::jsonb, ${v.referrer}
    )
    on conflict (immersion_slug, lower(email)) do update set
      full_name = excluded.full_name,
      phone = coalesce(excluded.phone, immersion_bookings.phone),
      seats = excluded.seats,
      dietary = coalesce(excluded.dietary, immersion_bookings.dietary),
      heard = coalesce(excluded.heard, immersion_bookings.heard),
      -- The landing page does not ask; it never overwrites an answer the home
      -- page form already has.
      member_status = case
        when excluded.member_status = 'unknown' then immersion_bookings.member_status
        else excluded.member_status
      end,
      amount_inr = excluded.amount_inr,
      -- A cancelled or test booking asked for again is a fresh request: it
      -- holds seats again and can be paid. Otherwise only a requested booking
      -- can become paid, and her payment would never be recorded.
      status = case
        when immersion_bookings.status in ('cancelled', 'test') then 'requested'
        else immersion_bookings.status
      end,
      payment_id = case
        when immersion_bookings.status in ('cancelled', 'test') then null
        else immersion_bookings.payment_id
      end,
      paid_at = case
        when immersion_bookings.status in ('cancelled', 'test') then null
        else immersion_bookings.paid_at
      end
    returning id, (xmax <> 0) as updated
  `);

  const row = rowsOf(rows)[0]!;
  return { id: String(row.id), duplicate: Boolean(row.updated) };
}

/**
 * Seats taken: every paid seat, plus every seat held by an unpaid request whose
 * payment link is still open. A request with no link, or a lapsed one, holds
 * nothing. `except` leaves one booking out, so someone changing her own request
 * is not counted against herself.
 */
export async function takenSeats(
  immersionSlug: string,
  except: string | null = null,
): Promise<number> {
  const rows = await db().execute<{ seats: string | number | null }>(sql`
    select coalesce(sum(seats), 0) as seats
    from immersion_bookings
    where immersion_slug = ${immersionSlug}
      and (status = 'paid' or (status = 'requested' and hold_until > now()))
      and (${except}::uuid is null or id <> ${except}::uuid)
  `);
  return Number(rowsOf(rows)[0]?.seats ?? 0);
}

/** Paid seats only: what the room actually holds, for the over-capacity check. */
export async function paidSeats(immersionSlug: string): Promise<number> {
  const rows = await db().execute<{ seats: string | number | null }>(sql`
    select coalesce(sum(seats), 0) as seats
    from immersion_bookings
    where immersion_slug = ${immersionSlug} and status = 'paid'
  `);
  return Number(rowsOf(rows)[0]?.seats ?? 0);
}

/** Records the link made for a booking, and holds its seats until it lapses. */
export async function setBookingPaymentLink(
  id: string,
  link: { id: string; url: string; holdUntil: Date },
): Promise<void> {
  await db().execute(sql`
    update immersion_bookings
    set payment_link_id = ${link.id},
        payment_link_url = ${link.url},
        hold_until = ${link.holdUntil.toISOString()}::timestamptz
    where id = ${id}::uuid
  `);
}

/**
 * Marks the booking behind a payment link as paid. Returns the booking the first
 * time, and null after that, so Razorpay's webhook and her return to the site can
 * both report the same payment without either sending the emails twice.
 */
export async function markBookingPaid(
  paymentLinkId: string,
  paymentId: string | null,
): Promise<ImmersionBookingRow | null> {
  const rows = await db().execute<RawBooking>(sql`
    update immersion_bookings
    set status = 'paid', paid_at = now(), payment_id = ${paymentId}
    where payment_link_id = ${paymentLinkId} and status = 'requested'
    returning ${BOOKING_COLUMNS}
  `);
  const row = rowsOf(rows)[0];
  return row ? toBooking(row) : null;
}

export async function waitlistSince(since: Date) {
  const rows = await db().execute<{
    full_name: string;
    email: string;
    city: string;
    note: string | null;
    created_at: string;
  }>(sql`
    select full_name, email, city, note, created_at
    from waitlist
    where created_at >= ${since.toISOString()}
    order by created_at asc
  `);
  return rowsOf(rows);
}

/** Every row of a table, newest first, for the CSV export. */
export const EXPORT_TABLES = [
  "applications",
  "waitlist",
  "trial_requests",
] as const;
export type ExportTable = (typeof EXPORT_TABLES)[number];

export async function allRows(table: ExportTable) {
  const query =
    table === "applications"
      ? sql`select * from applications order by created_at desc`
      : table === "waitlist"
        ? sql`select * from waitlist order by created_at desc`
        : sql`select * from trial_requests order by created_at desc`;
  const rows = await db().execute<Record<string, unknown>>(query);
  return rowsOf(rows);
}

/**
 * The neon-http driver returns the rows array directly for some queries and a
 * { rows } result object for others depending on the driver version, so normalise.
 */
function rowsOf<T>(result: T[] | { rows: T[] }): T[] {
  return Array.isArray(result) ? result : result.rows;
}

/**
 * Records one form post for a client in a bucket and says how many it has made in
 * the window, this one included. The insert's row is not visible to the count in
 * the same statement, hence the + 1.
 */
export async function recordRateHit(
  bucket: string,
  client: string,
  windowSeconds: number,
): Promise<number> {
  const rows = await db().execute<{ hits: string | number }>(sql`
    with hit as (
      insert into rate_hits (bucket, client) values (${bucket}, ${client})
    )
    select count(*) + 1 as hits from rate_hits
    where bucket = ${bucket} and client = ${client}
      and at > now() - make_interval(secs => ${windowSeconds})
  `);
  return Number(rowsOf(rows)[0]?.hits ?? 1);
}

/** A turned-away post: the form and the reason, nothing about who sent it. */
export async function recordBlockedAttempt(
  form: string,
  reason: string,
): Promise<void> {
  await db().execute(sql`
    insert into blocked_attempts (form, reason) values (${form}, ${reason})
  `);
}

/** Unpaid holds still open from one connection, other than her own booking. */
export async function openHoldsFrom(
  immersionSlug: string,
  clientHash: string,
  except: string | null,
): Promise<number> {
  const rows = await db().execute<{ n: string | number }>(sql`
    select count(*) as n from immersion_bookings
    where immersion_slug = ${immersionSlug}
      and client_hash = ${clientHash}
      and status = 'requested' and hold_until > now()
      and (${except}::uuid is null or id <> ${except}::uuid)
  `);
  return Number(rowsOf(rows)[0]?.n ?? 0);
}

/** Notes which connection a hold came from. */
export async function setBookingClient(
  id: string,
  clientHash: string,
): Promise<void> {
  await db().execute(sql`
    update immersion_bookings set client_hash = ${clientHash}
    where id = ${id}::uuid
  `);
}

/**
 * Forgets what the guards no longer need: rate-limit rows older than a day, and
 * the connection hash on any hold that has been paid, cancelled or has lapsed.
 */
export async function sweepGuardData(): Promise<void> {
  await db().execute(sql`
    delete from rate_hits where at < now() - interval '1 day'
  `);
  await db().execute(sql`
    update immersion_bookings set client_hash = null
    where client_hash is not null
      and (status <> 'requested' or hold_until is null or hold_until < now())
  `);
}
