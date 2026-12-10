// Contact form -> Resend. Env: RESEND_API_KEY, CONTACT_TO (recipient), CONTACT_FROM (verified sender).
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot
  const name = (body.name || "").trim().slice(0, 200);
  const email = (body.email || "").trim().slice(0, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ ok: false }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM || "Connected Group <onboarding@resend.dev>";
  if (!key || !to) return Response.json({ ok: false, error: "not configured" }, { status: 503 });

  const rows: Array<[string, string]> = [
    ["Name", name],
    ["Email", email],
    ["Phone", body.phone || ""],
    ["Company", body.company || ""],
    ["Interested in", body.interest || ""],
    ["Message", body.message || ""],
    ["Language", body.lang || "en"],
  ];
  const html = `<h2>New message from connectedgroup website</h2><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(String(v).slice(0, 5000)).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), reply_to: email, subject: `Website inquiry: ${name}`, html }),
  });
  if (!r.ok) return Response.json({ ok: false }, { status: 502 });
  return Response.json({ ok: true });
}
