"use client";

import Link from "next/link";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ZodType } from "zod";

import { ContactEmail } from "@/components/ContactEmail";
import { Honeypot, SelectField, TextField } from "@/components/form/Fields";
import { JOINED_KEY } from "@/lib/dismiss";
import { newEventId, track } from "@/lib/meta";
import {
  AGE_GROUPS,
  trialRequestFieldsSchema,
  validateField,
  validateFields,
} from "@/lib/schemas";
import { readReferrer, readUtm } from "@/lib/utm";

type Values = { full_name: string; age_group: string; phone: string };
const EMPTY: Values = { full_name: "", age_group: "", phone: "" };

const SHAPE = trialRequestFieldsSchema.shape as unknown as Record<
  string,
  ZodType
>;
const FIELDS = ["full_name", "age_group", "phone"] as const;

/**
 * The trial membership request: three fields and a person calls her back.
 * Built like the waitlist form, with the same guards, and Lead is sent to Meta
 * only for a request the server saved for the first time.
 */
export function TrialRequest({ source }: { source: string }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [done, setDone] = useState(false);
  const openedAt = useRef(0);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  function set(name: keyof Values, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function blur(name: keyof Values) {
    const message = validateField(SHAPE, name, values[name]);
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[name] = message;
      else delete next[name];
      return next;
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateFields(SHAPE, FIELDS, values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setStatus("submitting");
    const metaEventId = newEventId("trial");
    try {
      const response = await fetch("/api/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: values.full_name,
          age_group: values.age_group,
          phone: values.phone,
          source,
          website: honeypot,
          form_opened_at: openedAt.current,
          form_fill_ms: Math.max(0, Math.round(Date.now() - openedAt.current)),
          utm: readUtm(),
          referrer: readReferrer(),
          meta_event_id: metaEventId,
        }),
      });
      const body = response.ok
        ? ((await response.json()) as {
            ok?: boolean;
            saved?: boolean;
            duplicate?: boolean;
          })
        : { ok: false };
      if (!body.ok) {
        setStatus("error");
        return;
      }
      // A post the server turned away quietly still reads as a success here,
      // and a number that had already asked is not a second lead.
      if (body.saved === true && body.duplicate !== true) {
        track(
          "Lead",
          {
            content_name: "Trial membership",
            content_category: "membership",
          },
          metaEventId,
        );
      }
      try {
        window.sessionStorage.setItem(JOINED_KEY, "1");
      } catch {
        /* Private mode. The worst case is one invitation she does not need. */
      }
      setStatus("idle");
      setDone(true);
    } catch {
      setStatus("error");
    }
  }

  if (done) {
    return (
      <p className="t-body" role="status">
        Thank you. Your request is in, and we will get back to you on{" "}
        <span className="whitespace-nowrap">{values.phone.trim()}</span>.
      </p>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-7">
      <div className="flex flex-col gap-7">
        <TextField
          id="tr_full_name"
          label="Your name"
          required
          autoComplete="name"
          value={values.full_name}
          onChange={(v) => set("full_name", v)}
          onBlur={() => blur("full_name")}
          error={errors.full_name}
        />
        <SelectField
          id="tr_age_group"
          label="Your age group"
          required
          value={values.age_group}
          options={AGE_GROUPS}
          onChange={(v) => set("age_group", v)}
          onBlur={() => blur("age_group")}
          error={errors.age_group}
        />
        <TextField
          id="tr_phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          value={values.phone}
          onChange={(v) => set("phone", v)}
          onBlur={() => blur("phone")}
          error={errors.phone}
        />
      </div>

      <Honeypot value={honeypot} onChange={setHoneypot} />

      {status === "error" ? (
        <p className="t-meta" role="alert">
          That did not go through. Try again, or write to <ContactEmail />.
        </p>
      ) : null}

      <div className="flex flex-col gap-4">
        <div>
          <button
            type="submit"
            className="btn btn-brass"
            disabled={status === "submitting"}
          >
            {status === "submitting"
              ? "Sending…"
              : "Request the trial membership"}
          </button>
        </div>
        <p className="t-meta text-fg-muted">
          Sending this means we may call or message you about the trial
          membership. The{" "}
          <Link href="/privacy" className="link">
            privacy note
          </Link>{" "}
          says what is kept and how to have it removed.
        </p>
      </div>
    </form>
  );
}
