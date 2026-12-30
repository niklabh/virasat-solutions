/**
 * Virasat Solutions: enquiry form Worker
 *
 * Receives the website's enquiry form (JSON POST), checks it came from the site,
 * verifies Cloudflare Turnstile, validates the fields and emails the enquiry to
 * the business inbox through Cloudflare Email Routing (the SEND_EMAIL binding).
 *
 * Secrets (set with `npx wrangler secret put <NAME>`, never committed):
 *   TURNSTILE_SECRET  Turnstile widget secret key
 */
import { EmailMessage } from "cloudflare:email";

const MAX = { name: 100, organisation: 150, phone: 20, email: 150, interest: 100, message: 5000 };
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
    const cors = allowed.includes(origin)
      ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" }
      : {};

    if (request.method === "OPTIONS") {
      if (!cors["Access-Control-Allow-Origin"]) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: { ...cors, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" },
      });
    }

    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method !== "POST") return reply(405, { ok: false, error: "method" });
    if (!cors["Access-Control-Allow-Origin"]) return reply(403, { ok: false, error: "origin" });

    let data;
    try {
      data = await request.json();
    } catch {
      return reply(400, { ok: false, error: "json" });
    }

    // Honeypot: real visitors never tick the hidden checkbox. Pretend success.
    if (data.botcheck) return reply(200, { ok: true });

    const f = {};
    for (const key of Object.keys(MAX)) {
      f[key] = String(data[key] ?? "").replace(/\r\n?/g, "\n").trim().slice(0, MAX[key]);
    }
    // Values that end up in email headers must not contain line breaks.
    for (const key of ["name", "organisation", "phone", "email", "interest"]) f[key] = f[key].replace(/\s+/g, " ");

    const errors = [];
    if (f.name.length < 2) errors.push("name");
    const digits = f.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) errors.push("phone");
    if (f.email && !EMAIL_RE.test(f.email)) errors.push("email");
    if (f.message.length < 10) errors.push("message");
    if (errors.length) return reply(422, { ok: false, error: "invalid", fields: errors });

    // Turnstile: confirms a real browser on an allowed hostname.
    const token = String(data.turnstile || "");
    if (!token) return reply(400, { ok: false, error: "turnstile" });
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET);
    form.append("response", token);
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) form.append("remoteip", ip);
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form })
      .then((r) => r.json())
      .catch(() => ({ success: false }));
    const hosts = env.ALLOWED_HOSTNAMES.split(",").map((s) => s.trim());
    if (!check.success || (check.hostname && !hosts.includes(check.hostname))) {
      return reply(403, { ok: false, error: "turnstile" });
    }

    const subject = `Website enquiry: ${f.name}${f.organisation ? ` (${f.organisation})` : ""}`;
    const body = [
      "New enquiry from the Virasat Solutions website.",
      "",
      `Name:          ${f.name}`,
      f.organisation ? `Organisation:  ${f.organisation}` : null,
      `Contact no.:   ${f.phone}`,
      f.email ? `Email:         ${f.email}` : null,
      f.interest ? `Enquiry about: ${f.interest}` : null,
      "",
      "Message:",
      f.message,
      "",
      "—",
      f.email ? "Reply to this email to answer the visitor directly." : "No email given: please reply by phone or WhatsApp.",
      `Sent from ${origin} on ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`,
    ].filter((l) => l !== null).join("\n");

    const raw = buildMime({
      from: env.FROM_ADDRESS,
      fromName: "Virasat Solutions Website",
      to: env.TO_ADDRESS,
      replyTo: f.email || null,
      subject,
      text: body,
    });

    try {
      await env.SEND_EMAIL.send(new EmailMessage(env.FROM_ADDRESS, env.TO_ADDRESS, raw));
    } catch (err) {
      console.error("send_email failed:", err && err.message);
      return reply(502, { ok: false, error: "send" });
    }
    return reply(200, { ok: true });
  },
};

/** Encode a header value as RFC 2047 UTF-8 base64 when it is not plain ASCII. */
function encodeHeader(value) {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${b64(value)}?=`;
}

function b64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function buildMime({ from, fromName, to, replyTo, subject, text }) {
  const domain = from.split("@")[1];
  const headers = [
    `From: ${encodeHeader(fromName)} <${from}>`,
    `To: <${to}>`,
    replyTo ? `Reply-To: <${replyTo}>` : null,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
  ].filter(Boolean);
  const encoded = b64(text).replace(/.{1,76}/g, "$&\r\n");
  return `${headers.join("\r\n")}\r\n\r\n${encoded}`;
}
