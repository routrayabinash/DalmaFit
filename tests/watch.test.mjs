// Checks the watch-link helpers with sample replies shaped like Google Health and Garmin's.
// Run: node --test tests/logic.test.js tests/watch.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../supabase/functions/watch/lib.js';

const NOW = Date.parse('2026-12-11T06:30:00Z'); // 12:00 noon in India
const IST = 330;

test('last days follow the user\'s own calendar', () => {
  assert.deepEqual(W.lastDays(3, IST, NOW), ['2026-12-09', '2026-12-10', '2026-12-11']);
  // 20:00 UTC on Dec 10 is already Dec 11 in India
  assert.deepEqual(W.lastDays(1, IST, Date.parse('2026-12-10T20:00:00Z')), ['2026-12-11']);
  assert.deepEqual(W.lastDays(1, -300, Date.parse('2026-12-11T03:00:00Z')), ['2026-12-10']);
});

test('tokens are sealed and only the same secret opens them', async () => {
  const box = await W.seal('s3cret', 'ya29.token-value');
  assert.match(box, /^v1\./);
  assert.ok(!box.includes('token-value'));
  assert.equal(await W.unseal('s3cret', box), 'ya29.token-value');
  await assert.rejects(() => W.unseal('other', box));
  assert.equal(await W.seal('s', null), null);
  assert.equal(await W.unseal('s', null), null);
});

test('PKCE challenge matches the RFC 7636 example', async () => {
  assert.equal(await W.pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  assert.equal(W.randomString(24).length, 32);
});

test('sign-in links ask Google for offline read-only health access', () => {
  const u = new URL(W.authUrl('google', { clientId: 'cid', redirectUri: 'https://x.supabase.co/functions/v1/watch', state: 'st', challenge: 'ch' }));
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(u.searchParams.get('access_type'), 'offline');
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(u.searchParams.get('scope').split(' ').every(s => s.endsWith('.readonly')));
  const g = new URL(W.authUrl('garmin', { clientId: 'gid', redirectUri: 'r', state: 's', challenge: 'c' }));
  assert.equal(g.origin + g.pathname, 'https://connect.garmin.com/oauth2Confirm');
  assert.equal(g.searchParams.get('scope'), null);
  assert.throws(() => W.authUrl('samsung', {}));
});

test('token replies and refresh bodies', () => {
  const t = W.tokenFields({ access_token: 'a', refresh_token: 'r', expires_in: 3600, scope: 'x y' }, NOW);
  assert.equal(t.access, 'a'); assert.equal(t.refresh, 'r');
  assert.equal(Date.parse(t.expiresAt), NOW + 3480e3);
  assert.throws(() => W.tokenFields({ error: 'invalid_grant' }));
  assert.equal(W.refreshBody({ clientId: 'c', clientSecret: 's', refreshToken: 'r' }).get('grant_type'), 'refresh_token');
  assert.equal(W.codeBody({ clientId: 'c', clientSecret: 's', redirectUri: 'u', code: 'k', verifier: 'v' }).get('code_verifier'), 'v');
  assert.deepEqual(W.grantedHealthScopes('openid https://www.googleapis.com/auth/googlehealth.sleep.readonly'), ['https://www.googleapis.com/auth/googlehealth.sleep.readonly']);
});

test('a Google account not yet linked to Fitbit is spotted', () => {
  const err = { error: { code: 400, status: 'FAILED_PRECONDITION', details: [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason: 'ACCOUNT_NOT_LINKED' }] } };
  assert.deepEqual(W.notLinked(err), { signup: W.GOOGLE_SIGNUP });
  assert.equal(W.notLinked({ error: { status: 'PERMISSION_DENIED' } }), null);
  assert.equal(W.notLinked({}), null);
});

test('Google Health sample day: steps, calories, resting heart rate, sleep', () => {
  const days = W.lastDays(2, IST, NOW); // Dec 10, Dec 11
  const reqs = W.googleRequests(days);
  assert.equal(reqs.length, 4);
  assert.deepEqual(reqs[0].body.range.start.date, { year: 2026, month: 12, day: 10 });
  assert.deepEqual(reqs[0].body.range.end.date, { year: 2026, month: 12, day: 12 });
  assert.match(decodeURIComponent(reqs[3].path), /civil_end_time >= "2026-12-10T00:00:00"/);
  const replies = {
    steps: { rollupDataPoints: [
      { civilStartTime: { date: { year: 2026, month: 12, day: 10 } }, steps: { countSum: '8421' } },
      { civilStartTime: { date: { year: 2026, month: 12, day: 11 } }, steps: { countSum: '3150' } } ] },
    'total-calories': { rollupDataPoints: [
      { civilStartTime: { date: { year: 2026, month: 12, day: 10 } }, totalCalories: { kcalSum: 2310.6 } } ] },
    'daily-resting-heart-rate': { dataPoints: [
      { dailyRestingHeartRate: { date: { year: 2026, month: 12, day: 11 }, beatsPerMinute: '62' } } ] },
    sleep: { dataPoints: [ { sleep: {
      interval: { startTime: '2026-12-10T17:30:00Z', endTime: '2026-12-11T01:00:00Z', civilEndTime: { date: { year: 2026, month: 12, day: 11 } } },
      stages: [
        { type: 'LIGHT', startTime: '2026-12-10T17:40:00Z', endTime: '2026-12-10T21:00:00Z' },
        { type: 'AWAKE', startTime: '2026-12-10T21:00:00Z', endTime: '2026-12-10T21:20:00Z' },
        { type: 'DEEP', startTime: '2026-12-10T21:20:00Z', endTime: '2026-12-10T23:00:00Z' },
        { type: 'REM', startTime: '2026-12-10T23:00:00Z', endTime: '2026-12-11T01:00:00Z' } ] } } ] },
  };
  assert.deepEqual(W.parseGoogleAll(replies, days, IST), [
    { day: '2026-12-10', steps: 8421, kcal_burned: 2311 },
    { day: '2026-12-11', steps: 3150, hr_rest: 62, sleep_min: 420 },
  ]);
  // a missing reply (one call failed) leaves the rest in place
  assert.deepEqual(W.parseGoogleAll({ ...replies, sleep: null, 'total-calories': null }, days, IST)[1], { day: '2026-12-11', steps: 3150, hr_rest: 62 });
});

test('Garmin sample days: latest summary wins and odd values are dropped', () => {
  const days = ['2026-12-10', '2026-12-11'];
  const reqs = W.garminRequests(2, NOW);
  assert.equal(reqs.length, 4);
  assert.ok(reqs.every(r => /uploadStartTimeInSeconds=\d+&uploadEndTimeInSeconds=\d+/.test(r.path)));
  const dailies = [
    { calendarDate: '2026-12-11', durationInSeconds: 3600, steps: 400, activeKilocalories: 20, bmrKilocalories: 300 },
    { calendarDate: '2026-12-11', durationInSeconds: 43200, steps: 5230, activeKilocalories: 310, bmrKilocalories: 1620, restingHeartRateInBeatsPerMinute: 58 },
    { calendarDate: '2026-12-10', durationInSeconds: 86400, steps: 0, activeKilocalories: 0, bmrKilocalories: 0, restingHeartRateInBeatsPerMinute: 400 },
  ];
  const sleeps = [{ calendarDate: '2026-12-11', durationInSeconds: 27000, deepSleepDurationInSeconds: 5400, lightSleepDurationInSeconds: 14400, remSleepInSeconds: 5400, awakeDurationInSeconds: 1800 }];
  assert.deepEqual(W.parseGarminAll(dailies, sleeps, days), [{ day: '2026-12-11', steps: 5230, kcal_burned: 1930, hr_rest: 58, sleep_min: 420 }]);
});

test('people only ever go back to DalmaFit pages', () => {
  assert.equal(W.safeReturn('https://routrayabinash.github.io/DalmaFit/app/?x=1#today'), 'https://routrayabinash.github.io/DalmaFit/app/');
  assert.equal(W.safeReturn('https://dalmafit.hovanta.app/'), 'https://dalmafit.hovanta.app/');
  assert.equal(W.safeReturn('https://evil.example/DalmaFit/app/'), W.DEFAULT_RETURN);
  assert.equal(W.safeReturn('https://routrayabinash.github.io.evil.example/DalmaFit/app/'), W.DEFAULT_RETURN);
  assert.equal(W.backTo('https://dalmafit.hovanta.app/', 'ok', 'google'), 'https://dalmafit.hovanta.app/?w=ok&p=google#settings');
});
