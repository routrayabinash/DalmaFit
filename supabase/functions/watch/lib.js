// Watch links for the DalmaFit web app: Garmin Connect (Garmin Connect Developer Program, Health API)
// and Fitbit / Pixel Watch (Google Health API). Pure helpers, shared by the edge function (Deno)
// and the tests (Node). Nothing here talks to the database.
//
// Endpoints come from the providers' public docs (Dec 2026). Garmin's wellness endpoints should be
// checked again once Garmin approves the developer account, since its docs sit behind that sign-up.

export const PROVIDERS = {
  garmin: {
    name: 'Garmin Connect',
    authUrl: 'https://connect.garmin.com/oauth2Confirm',
    tokenUrl: 'https://diauth.garmin.com/di-oauth2-service/oauth/token',
    api: 'https://apis.garmin.com/wellness-api/rest',
    scopes: [],
  },
  google: {
    name: 'Fitbit or Pixel Watch',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    revokeUrl: 'https://oauth2.googleapis.com/revoke',
    api: 'https://health.googleapis.com/v4/users/me',
    scopes: [
      'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly',
      'https://www.googleapis.com/auth/googlehealth.sleep.readonly',
      'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly',
    ],
  },
};
export const GOOGLE_SIGNUP = 'https://fitbit.google.com/auth/signup';

// ---------- small crypto helpers (Web Crypto, same in Deno and Node 20+) ----------
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
export const randomString = (n = 48) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export async function pkceChallenge(verifier) {
  return b64url(await crypto.subtle.digest('SHA-256', enc.encode(verifier)));
}
async function aesKey(secret) {
  const raw = await crypto.subtle.digest('SHA-256', enc.encode('dalmafit-watch:' + secret));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
// Tokens are stored encrypted, so a leaked table row is useless without the function's secret.
export async function seal(secret, text) {
  if (text == null) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(secret), enc.encode(String(text)));
  return 'v1.' + b64url(iv) + '.' + b64url(ct);
}
export async function unseal(secret, box) {
  if (!box) return null;
  const [v, iv, ct] = String(box).split('.');
  if (v !== 'v1' || !iv || !ct) throw new Error('bad token box');
  return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64url(iv) }, await aesKey(secret), unb64url(ct)));
}

// ---------- OAuth ----------
export function authUrl(provider, { clientId, redirectUri, state, challenge }) {
  const p = PROVIDERS[provider];
  if (!p) throw new Error('unknown provider');
  const q = new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: redirectUri, state, code_challenge: challenge, code_challenge_method: 'S256' });
  if (provider === 'google') { q.set('scope', p.scopes.join(' ')); q.set('access_type', 'offline'); q.set('prompt', 'consent'); q.set('include_granted_scopes', 'true'); }
  return p.authUrl + '?' + q.toString();
}
export function codeBody({ clientId, clientSecret, redirectUri, code, verifier }) {
  return new URLSearchParams({ grant_type: 'authorization_code', client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code, code_verifier: verifier });
}
export function refreshBody({ clientId, clientSecret, refreshToken }) {
  return new URLSearchParams({ grant_type: 'refresh_token', client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken });
}
// A token response becomes what we keep. Garmin and Google both send expires_in in seconds.
export function tokenFields(t, now = Date.now()) {
  if (!t || !t.access_token) throw new Error('no access token in reply');
  return { access: t.access_token, refresh: t.refresh_token || null, expiresAt: new Date(now + Math.max(60, (+t.expires_in || 3600) - 120) * 1000).toISOString(), scope: t.scope || '' };
}
export const grantedHealthScopes = scope => String(scope || '').split(/\s+/).filter(s => s.startsWith('https://www.googleapis.com/auth/googlehealth'));
// Google Health says a Google account must first be linked in the Google Health (Fitbit) app.
export function notLinked(errJson) {
  const e = errJson && errJson.error;
  if (!e || e.status !== 'FAILED_PRECONDITION') return null;
  const d = (e.details || []).find(x => x && x.reason === 'ACCOUNT_NOT_LINKED');
  return d ? { signup: GOOGLE_SIGNUP } : null;
}

// ---------- dates (the user's own calendar days) ----------
const pad = n => String(n).padStart(2, '0');
// tzMin is minutes east of UTC (India = 330). Returns the last n days, oldest first.
export function lastDays(n, tzMin, now = Date.now()) {
  const out = [], local = new Date(now + tzMin * 6e4);
  for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - i)); out.push(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`); }
  return out;
}
const ymd = o => o && o.year ? `${o.year}-${pad(o.month)}-${pad(o.day)}` : null;
const civilOf = d => { const [y, m, dd] = d.split('-').map(Number); return { date: { year: y, month: m, day: dd }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } }; };
const nextDay = d => { const [y, m, dd] = d.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, dd + 1)); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`; };
const localDay = (iso, tzMin) => { const t = Date.parse(iso); if (isNaN(t)) return null; const x = new Date(t + tzMin * 6e4); return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`; };

// ---------- Google Health API ----------
export function googleRequests(days) {
  const from = days[0], to = nextDay(days[days.length - 1]);
  const roll = type => ({ key: type, method: 'POST', path: `/dataTypes/${type}/dataPoints:dailyRollUp`, body: { range: { start: civilOf(from), end: civilOf(to) }, windowSizeDays: 1 } });
  return [
    roll('steps'),
    roll('total-calories'),
    { key: 'daily-resting-heart-rate', method: 'GET', path: `/dataTypes/daily-resting-heart-rate/dataPoints?filter=${encodeURIComponent(`daily_resting_heart_rate.date >= "${from}"`)}` },
    { key: 'sleep', method: 'GET', path: `/dataTypes/sleep/dataPoints:reconcile?filter=${encodeURIComponent(`sleep.interval.civil_end_time >= "${from}T00:00:00"`)}` },
  ];
}
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
// The first number in an object, preferring sums (steps.countSum, totalCalories.kcalSum and the like).
function firstNumber(o) {
  if (o == null) return null;
  if (typeof o === 'number' || (typeof o === 'string' && o.trim() !== '' && !isNaN(+o))) return +o;
  if (typeof o !== 'object') return null;
  const ks = Object.keys(o).sort((a, b) => (/Sum$/.test(b) ? 1 : 0) - (/Sum$/.test(a) ? 1 : 0));
  for (const k of ks) { const v = firstNumber(o[k]); if (v != null) return v; }
  return null;
}
export function parseGoogleRollup(json, type) {
  const out = {};
  for (const p of (json && json.rollupDataPoints) || []) {
    const d = ymd(p.civilStartTime && p.civilStartTime.date);
    const v = firstNumber(p[camel(type)]);
    if (d && v != null) out[d] = v;
  }
  return out;
}
export function parseGoogleRestingHr(json) {
  const out = {};
  for (const p of (json && json.dataPoints) || []) {
    const r = p.dailyRestingHeartRate || {};
    const d = ymd(r.date) || ymd(r.civilDate) || ymd(p.civilStartTime && p.civilStartTime.date);
    const v = r.beatsPerMinute != null ? +r.beatsPerMinute : firstNumber(r);
    if (d && v) out[d] = v;
  }
  return out;
}
const NOT_ASLEEP = new Set(['AWAKE', 'OUT_OF_BED', 'IN_BED', 'AWAKE_IN_BED', 'UNKNOWN']);
export function parseGoogleSleep(json, tzMin) {
  const out = {};
  for (const p of (json && json.dataPoints) || []) {
    const s = p.sleep; if (!s || !s.interval) continue;
    const d = ymd(s.interval.civilEndTime && s.interval.civilEndTime.date) || localDay(s.interval.endTime, tzMin);
    if (!d) continue;
    let min = 0;
    if (s.stages && s.stages.length) for (const g of s.stages) { if (!NOT_ASLEEP.has(String(g.type || '').toUpperCase())) min += (Date.parse(g.endTime) - Date.parse(g.startTime)) / 6e4; }
    else min = (Date.parse(s.interval.endTime) - Date.parse(s.interval.startTime)) / 6e4;
    if (min > 0) out[d] = (out[d] || 0) + min; // naps add to the main sleep
  }
  return out;
}

// ---------- Garmin Health API ----------
// The Health API is read by upload time, at most 24 hours a call, so we ask for one window a day.
export function garminRequests(nDays, now = Date.now()) {
  const end = Math.floor(now / 1000), out = [];
  for (let i = 0; i < nDays; i++) {
    const to = end - i * 86400, from = to - 86400;
    for (const key of ['dailies', 'sleeps']) out.push({ key, method: 'GET', path: `/${key}?uploadStartTimeInSeconds=${from}&uploadEndTimeInSeconds=${to}` });
  }
  return out;
}
// Garmin sends a new daily summary each time the watch syncs; the longest one for a day is the latest.
export function parseGarminDailies(list) {
  const best = {};
  for (const x of list || []) { const d = x && x.calendarDate; if (!d) continue; if (!best[d] || (+x.durationInSeconds || 0) >= (+best[d].durationInSeconds || 0)) best[d] = x; }
  const steps = {}, kcal = {}, hr = {};
  for (const [d, x] of Object.entries(best)) {
    if (x.steps != null) steps[d] = +x.steps;
    const k = (+x.activeKilocalories || 0) + (+x.bmrKilocalories || 0); if (k > 0) kcal[d] = k;
    if (x.restingHeartRateInBeatsPerMinute) hr[d] = +x.restingHeartRateInBeatsPerMinute;
  }
  return { steps, kcal, hr };
}
export function parseGarminSleeps(list) {
  const out = {};
  for (const x of list || []) {
    const d = x && x.calendarDate; if (!d) continue;
    const parts = ['deepSleepDurationInSeconds', 'lightSleepDurationInSeconds', 'remSleepInSeconds'].map(k => +x[k] || 0).reduce((a, b) => a + b, 0);
    const sec = parts || (+x.durationInSeconds || 0) - (+x.awakeDurationInSeconds || 0);
    if (sec > 0) out[d] = Math.max(out[d] || 0, sec / 60);
  }
  return out;
}

// ---------- rows for day_logs ----------
const inRange = (v, lo, hi) => v != null && isFinite(v) && v >= lo && v <= hi;
export function mergeRows(days, { steps = {}, kcal = {}, hr = {}, sleep = {} }) {
  const rows = [];
  for (const d of days) {
    const r = { day: d };
    if (inRange(steps[d], 1, 100000)) r.steps = Math.round(steps[d]);
    if (inRange(kcal[d], 1, 10000)) r.kcal_burned = Math.round(kcal[d]);
    if (inRange(hr[d], 25, 220)) r.hr_rest = Math.round(hr[d]);
    if (inRange(sleep[d], 1, 1440)) r.sleep_min = Math.round(sleep[d]);
    if (Object.keys(r).length > 1) rows.push(r);
  }
  return rows;
}
export function parseGoogleAll(replies, days, tzMin) {
  return mergeRows(days, {
    steps: parseGoogleRollup(replies.steps, 'steps'),
    kcal: parseGoogleRollup(replies['total-calories'], 'total-calories'),
    hr: parseGoogleRestingHr(replies['daily-resting-heart-rate']),
    sleep: parseGoogleSleep(replies.sleep, tzMin),
  });
}
export function parseGarminAll(dailies, sleeps, days) {
  const g = parseGarminDailies(dailies);
  return mergeRows(days, { ...g, sleep: parseGarminSleeps(sleeps) });
}

// Only send people back to DalmaFit's own app pages.
const RETURN_OK = [/^https:\/\/routrayabinash\.github\.io\/DalmaFit\/app\//, /^https:\/\/dalmafit\.hovanta\.app\//, /^http:\/\/localhost(:\d+)?\//];
export const DEFAULT_RETURN = 'https://routrayabinash.github.io/DalmaFit/app/';
export function safeReturn(url) {
  const u = String(url || '').split('#')[0].split('?')[0];
  return RETURN_OK.some(r => r.test(u)) ? u : DEFAULT_RETURN;
}
export function backTo(ret, result, provider) {
  return safeReturn(ret) + '?w=' + encodeURIComponent(result) + '&p=' + encodeURIComponent(provider) + '#settings';
}
