// GASKEN site Worker: serves static pages from ./public and handles the quote form.
// Leads are forwarded to CRM_WEBHOOK_URL when set (to be connected to the existing CRM later).
const FIELDS = ["name","company","email","phone","country","industry","product","brand","sizes","quantity","message","source_page","utm_source","utm_medium","utm_campaign"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/quote") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      let data;
      try {
        const ct = request.headers.get("content-type") || "";
        data = ct.includes("application/json") ? await request.json() : Object.fromEntries(await request.formData());
      } catch { return json({ ok: false, error: "Invalid request" }, 400); }
      if (data.website) return json({ ok: true }); // honeypot
      const lead = {};
      for (const f of FIELDS) lead[f] = String(data[f] ?? "").trim().slice(0, 4000);
      if (!lead.name || !lead.company || !lead.country || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))
        return json({ ok: false, error: "Please fill in name, company, a valid email and country." }, 422);
      lead.created_at = new Date().toISOString();
      lead.source = "gasken-website";
      if (env.CRM_WEBHOOK_URL) {
        const r = await fetch(env.CRM_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(lead) });
        if (!r.ok) return json({ ok: false, error: "Could not send right now. Please email us." }, 502);
      } else {
        console.log("Quote request (no CRM connected yet):", JSON.stringify(lead));
      }
      return json({ ok: true });
    }
    return env.ASSETS.fetch(request);
  },
};
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
