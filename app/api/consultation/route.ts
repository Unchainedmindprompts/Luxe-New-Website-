import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import { Resend } from "resend";
import {
  humanProblemResult,
  processProductionConsultation,
} from "@/lib/consult-handler";
import { isAgentIntendedRequest } from "@/lib/consult-validation";

type ResendSendOptions = NonNullable<Parameters<Resend["emails"]["send"]>[1]>;

export const runtime = "nodejs";

// Lazy-init Resend so a missing key doesn't crash the build.
let _resend: Resend | undefined;
function getResend(): Resend {
  if (!_resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not configured");
    _resend = new Resend(key);
  }
  return _resend;
}

/**
 * Operational metadata only — never field values or raw IPs.
 *
 * Production wires Redis-backed rate limiting and idempotency through
 * processProductionConsultation. That adapter cannot receive the test-only
 * execution override. Agent-intended requests never fall through to the
 * human-form path.
 */
function logFailure(
  ref: string,
  failureClass: string,
  detail: Record<string, unknown>,
  meta: {
    readonly source: string;
    readonly present: Record<string, boolean>;
    readonly lengths: Record<string, number>;
    readonly replyToOmitted: boolean;
  }
) {
  console.error(
    "[CONSULTATION_LEAD_SEND_FAILED]",
    JSON.stringify({ ref, at: new Date().toISOString(), failureClass, ...detail, ...meta })
  );
}

function logInfraUnavailable(requestId: string, stage: string) {
  console.error(
    "[CONSULTATION_INFRA_UNAVAILABLE]",
    JSON.stringify({ request_id: requestId, stage })
  );
}

export async function POST(req: Request) {
  const startedAt = performance.now();
  let parsed: unknown;
  try {
    parsed = await req.json();
  } catch {
    const problem = humanProblemResult({
      status: 400,
      slug: "invalid-json",
      title: "Invalid JSON Body",
      detail: "Invalid request body",
    });
    metric("consultation.requests", 1, {
      channel: "unknown",
      outcome: "invalid_json",
    });
    metric("consultation.duration_ms", Math.round(performance.now() - startedAt), {
      channel: "unknown",
      outcome: "invalid_json",
    });
    return NextResponse.json(problem.body, {
      status: problem.status,
      headers: problem.headers,
    });
  }

  const channel =
    typeof parsed === "object" &&
    parsed !== null &&
    !Array.isArray(parsed) &&
    isAgentIntendedRequest(parsed as Record<string, unknown>)
      ? "agent"
      : "human";

  const result = await processProductionConsultation(parsed, {
    request: req,
    sendEmail: async (message) => {
      const resend = getResend();
      const options: ResendSendOptions | undefined = message.idempotencyKey
        ? { idempotencyKey: message.idempotencyKey }
        : undefined;
      const sent = await resend.emails.send(
        {
          from: message.from,
          to: message.to,
          subject: message.subject,
          text: message.text,
          ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        },
        options
      );
      return { error: sent.error ? { name: sent.error.name } : undefined };
    },
    logFailure,
    logInfraUnavailable,
  });

  const outcome =
    result.status === 429
      ? "rate_limited"
      : result.status >= 500
        ? "server_error"
        : result.status >= 400
          ? "validation_error"
          : typeof (result.body as { status?: unknown }).status === "string"
            ? String((result.body as { status: string }).status)
            : "accepted";

  metric("consultation.requests", 1, { channel, outcome });
  metric("consultation.duration_ms", Math.round(performance.now() - startedAt), {
    channel,
    outcome,
  });

  return NextResponse.json(result.body, {
    status: result.status,
    ...(result.headers ? { headers: result.headers } : {}),
  });
}
