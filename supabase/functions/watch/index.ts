// DalmaFit watch links for the web app: connect Garmin Connect or a Fitbit / Pixel Watch (Google Health),
// then copy steps, calories burned, resting heart rate and sleep into day_logs.
// Needs these secrets (the buttons stay hidden until a provider's two are set):
//   GARMIN_CLIENT_ID, GARMIN_CLIENT_SECRET   from the Garmin Connect Developer Program
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   from a Google Cloud project with the Google Health API
//   WATCH_SECRET                             any long random text, used to encrypt stored tokens
// Deploy with verify_jwt off: the provider's redirect back here carries no Supabase sign-in.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import * as W from "./lib.js";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SELF = Deno.env.get("SUPABASE_URL")! + "/functions/v1/watch";
const SECRET = Deno.env.get("WATCH_SECRET") || "";
const CRED: Record<string, { id: string; secret: string }> = {
  garmin: { id: Deno.env.get("GARMIN_CLIENT_ID") || "", secret: Deno.env.get("GARMIN_CLIENT_SECRET") || "" },
  google: { id: Deno.env.get("GOOGLE_CLIENT_ID") || "", secret: Deno.env.get("GOOGLE_CLIENT_SECRET") || "" },
};
const ready = (p: string) => !!(SECRET && CRED[p]?.id && CRED[p]?.secret);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const go = (url: string) => new Response(null, { status: 302, headers: { Location: url } });

async function tokenCall(provider: string, body: URLSearchParams) {
  const r = await fetch(W.PROVIDERS[provider].tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${provider} token error ${r.status}: ${d.error_description || d.error || ""}`.trim());
  return W.tokenFields(d);
}
async function api(provider: string, token: string, path: string, method = "GET", body?: unknown) {
  const r = await fetch(W.PROVIDERS[provider].api + path, { method, headers: { Authorization: "Bearer " + token, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data: d };
}

// A fresh access token for a linked row, refreshing and saving it when it has run out.
async function accessFor(row: any) {
  const p = row.provider;
  if (row.expires_at && Date.parse(row.expires_at) > Date.now() + 60e3) return await W.unseal(SECRET, row.access_token);
  const refresh = await W.unseal(SECRET, row.refresh_token);
  if (!refresh) throw new Error("expired");
  const t = await tokenCall(p, W.refreshBody({ clientId: CRED[p].id, clientSecret: CRED[p].secret, refreshToken: refresh }));
  await admin.from("watch_links").update({ access_token: await W.seal(SECRET, t.access), refresh_token: await W.seal(SECRET, t.refresh || refresh), expires_at: t.expiresAt, updated_at: new Date().toISOString() })
    .eq("user_id", row.user_id).eq("provider", p);
  return t.access;
}

async function pull(row: any, nDays: number, tzMin: number) {
  const token = await accessFor(row), days = W.lastDays(nDays, tzMin);
  if (row.provider === "google") {
    const replies: Record<string, unknown> = {};
    for (const q of W.googleRequests(days)) {
      const r = await api("google", token, q.path, q.method, q.body);
      if (!r.ok) { if (W.notLinked(r.data)) throw new Error("not_linked"); if (r.status === 401) throw new Error("expired"); replies[q.key] = null; continue; }
      replies[q.key] = r.data;
    }
    return W.parseGoogleAll(replies, days, tzMin);
  }
  const dailies: unknown[] = [], sleeps: unknown[] = [];
  for (const q of W.garminRequests(nDays)) {
    const r = await api("garmin", token, q.path);
    if (r.status === 401) throw new Error("expired");
    if (r.ok && Array.isArray(r.data)) (q.key === "dailies" ? dailies : sleeps).push(...r.data);
  }
  return W.parseGarminAll(dailies, sleeps, days);
}

// Writes only the watch columns, so meals, water and gym stay as they are. A typed step count
// is kept when the watch has none for that day.
async function save(uid: string, rows: any[]) {
  const at = new Date().toISOString();
  for (const r of rows) {
    const { error } = await admin.from("day_logs").upsert({ user_id: uid, ...r, watch_at: at, updated_at: at }, { onConflict: "user_id,day" });
    if (error) throw error;
  }
  return at;
}

async function syncRow(row: any, nDays: number, tzMin: number) {
  try {
    const rows = await pull(row, nDays, tzMin);
    const at = await save(row.user_id, rows);
    await admin.from("watch_links").update({ last_sync: at, last_error: null }).eq("user_id", row.user_id).eq("provider", row.provider);
    return { rows, at };
  } catch (e) {
    const msg = String((e as Error).message || e);
    await admin.from("watch_links").update({ last_error: msg.slice(0, 200), ...(msg === "not_linked" ? { status: "not_linked" } : {}) }).eq("user_id", row.user_id).eq("provider", row.provider);
    throw e;
  }
}

async function callback(url: URL) {
  const state = url.searchParams.get("state") || "", code = url.searchParams.get("code");
  const { data: row } = state ? await admin.from("watch_links").select("*").eq("state", state).maybeSingle() : { data: null };
  if (!row) return go(W.backTo(W.DEFAULT_RETURN, "error", "watch"));
  const p = row.provider, back = (r: string) => go(W.backTo(row.return_to, r, p));
  if (Date.parse(row.updated_at) < Date.now() - 15 * 6e4) return back("error");
  if (!code) { await admin.from("watch_links").delete().eq("user_id", row.user_id).eq("provider", p).eq("status", "pending"); return back("cancelled"); }
  try {
    const t = await tokenCall(p, W.codeBody({ clientId: CRED[p].id, clientSecret: CRED[p].secret, redirectUri: SELF, code, verifier: row.verifier }));
    let who: string | null = null, status = "linked";
    if (p === "google") {
      if (!W.grantedHealthScopes(t.scope).length) { await admin.from("watch_links").delete().eq("user_id", row.user_id).eq("provider", p); return back("noaccess"); }
      const r = await api("google", t.access, "/identity");
      if (r.ok) who = r.data.healthUserId || null; else if (W.notLinked(r.data)) status = "not_linked"; else throw new Error("identity " + r.status);
    } else {
      const r = await api("garmin", t.access, "/user/id");
      if (r.ok) who = r.data.userId || null;
    }
    await admin.from("watch_links").update({ status, state: null, verifier: null, access_token: await W.seal(SECRET, t.access), refresh_token: await W.seal(SECRET, t.refresh), expires_at: t.expiresAt,
      scopes: t.scope, provider_user_id: who, last_error: null, updated_at: new Date().toISOString() }).eq("user_id", row.user_id).eq("provider", p);
    if (status !== "linked") return back("notlinked");
    // One watch at a time, so two step counts never fight over the same day.
    const { data: others } = await admin.from("watch_links").select("*").eq("user_id", row.user_id).neq("provider", p);
    for (const o of others || []) await unlink(o);
    const { data: fresh } = await admin.from("watch_links").select("*").eq("user_id", row.user_id).eq("provider", p).single();
    try { await syncRow(fresh, 7, 330); } catch (_) { /* the app syncs again when it opens */ }
    return back("ok");
  } catch (_) {
    await admin.from("watch_links").delete().eq("user_id", row.user_id).eq("provider", p).neq("status", "linked");
    return back("error");
  }
}

async function unlink(row: any) {
  try {
    if (row.status !== "pending" && row.access_token) {
      const token = await W.unseal(SECRET, row.access_token);
      if (row.provider === "google") await fetch(W.PROVIDERS.google.revokeUrl + "?token=" + encodeURIComponent(token!), { method: "POST" });
      else await fetch(W.PROVIDERS.garmin.api + "/user/registration", { method: "DELETE", headers: { Authorization: "Bearer " + token } });
    }
  } catch (_) { /* removing our copy still stops all reading */ }
  await admin.from("watch_links").delete().eq("user_id", row.user_id).eq("provider", row.provider);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  if (req.method === "GET") return callback(url);
  try {
    const { data: u } = await admin.auth.getUser((req.headers.get("Authorization") || "").replace("Bearer ", ""));
    if (!u?.user) return json({ error: "Please sign in again." }, 401);
    const uid = u.user.id, body = await req.json().catch(() => ({}));
    const tzMin = Math.max(-720, Math.min(840, Number.isFinite(+body.tz) ? +body.tz : 330));

    if (body.action === "status") {
      const { data } = await admin.from("watch_links").select("provider,status,last_sync,last_error,created_at").eq("user_id", uid).neq("status", "pending");
      return json({ ready: { garmin: ready("garmin"), google: ready("google") }, links: data || [] });
    }
    if (body.action === "start") {
      const p = body.provider;
      if (!W.PROVIDERS[p]) return json({ error: "Unknown watch." }, 400);
      if (!ready(p)) return json({ error: "This watch link is not switched on yet." }, 400);
      const { data: cur } = await admin.from("watch_links").select("status").eq("user_id", uid).eq("provider", p).maybeSingle();
      if (cur?.status === "linked") return json({ error: "Already connected." }, 400);
      const state = W.randomString(24), verifier = W.randomString(48);
      const { error } = await admin.from("watch_links").upsert({ user_id: uid, provider: p, status: "pending", state, verifier, return_to: W.safeReturn(body.return_to), updated_at: new Date().toISOString() }, { onConflict: "user_id,provider" });
      if (error) throw error;
      return json({ url: W.authUrl(p, { clientId: CRED[p].id, redirectUri: SELF, state, challenge: await W.pkceChallenge(verifier) }) });
    }
    if (body.action === "sync") {
      const { data: rows } = await admin.from("watch_links").select("*").eq("user_id", uid).eq("status", "linked");
      if (!rows?.length) return json({ error: "No watch connected." }, 400);
      const row = rows[0];
      if (!body.force && row.last_sync && Date.parse(row.last_sync) > Date.now() - 5 * 6e4) return json({ rows: [], at: row.last_sync, provider: row.provider, skipped: true });
      try {
        const r = await syncRow(row, Math.max(1, Math.min(7, +body.days || 2)), tzMin);
        return json({ ...r, provider: row.provider });
      } catch (e) {
        const m = String((e as Error).message || e);
        return json({ error: m === "not_linked" ? "Link your Google account in the Fitbit app first." : m === "expired" ? "Please connect your watch again." : "Could not reach your watch account. Try again later.", code: m }, 400);
      }
    }
    if (body.action === "disconnect") {
      const { data: rows } = await admin.from("watch_links").select("*").eq("user_id", uid);
      for (const r of rows || []) if (!body.provider || r.provider === body.provider) await unlink(r);
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
