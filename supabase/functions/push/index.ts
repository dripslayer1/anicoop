// anicoop — sends notifications to phones and browsers, also when anicoop is closed (v1.10.0).
//
// Setup (once): run supabase/v1.10.0-push.sql, then Supabase → Edge Functions → Deploy a new function → name it "push",
// paste this file, turn "Verify JWT" OFF and deploy. No secrets: it makes its own keys the first time.
//
// "Verify JWT" is off because the database itself calls this. That's safe: a caller can only name a notification that
// already exists, and the database hands each one out once, to its owner's own devices. Nothing is ever sent back.
//
//   { key: true }   the public key a browser needs to turn notifications on
//   { id: 123 }     a new notification (sent by the database)
//   { tick: true }  every 15 minutes (sent by the database): which followed shows have a new episode
//   { test: true }  "Send a test" in Settings (signed in): to your own devices

const env = (k: string) => (Deno.env.get(k) ?? '').trim();
const SB_URL = env('SUPABASE_URL');
const SITE = 'https://dripslayer1.github.io/anicoop/';
// the newer secret keys, or the older service_role key: Supabase gives both to every function by itself
const serviceKey = () => { try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS')); const v = k.default ?? Object.values(k)[0]; if (v) return String(v); } catch { /* older project */ } return env('SUPABASE_SERVICE_ROLE_KEY'); };
const SERVICE = serviceKey();

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const get = (url: string, init: RequestInit = {}, ms = 12000) => fetch(url, { signal: AbortSignal.timeout(ms), ...init });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const db = async (path: string, init: RequestInit = {}) => {
    const r = await get(`${SB_URL}/rest/v1/${path}`, { ...init, headers: { apikey: SERVICE, ...(SERVICE.split('.').length === 3 ? { Authorization: 'Bearer ' + SERVICE } : {}), 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers || {}) } });
    const text = await r.text();
    if (!r.ok) throw new Error(`database ${r.status}: ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : null;
};
const rpc = (fn: string, args: Record<string, unknown> = {}) => db('rpc/' + fn, { method: 'POST', body: JSON.stringify(args) });

// ---------- keys + encryption (Web Push: RFC 8291 + 8292), with what the server already has built in ----------
type Bytes = Uint8Array<ArrayBuffer>;
const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string): Bytes => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), (c) => c.charCodeAt(0));
const join = (...parts: Uint8Array[]): Bytes => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const ECDSA = { name: 'ECDSA', namedCurve: 'P-256' }, ECDH = { name: 'ECDH', namedCurve: 'P-256' };

let keys: { pub: string; priv: CryptoKey } | null = null;
const getKeys = async () => {
    if (keys) return keys;
    const read = async () => (await db('push_state?id=eq.1&select=public_key,private_jwk'))?.[0];
    let row = await read();
    if (!row) throw new Error('Run supabase/v1.10.0-push.sql first');
    if (!row.public_key) {
        const pair = await crypto.subtle.generateKey(ECDSA, true, ['sign', 'verify']) as CryptoKeyPair;
        const pub = b64(await crypto.subtle.exportKey('raw', pair.publicKey)), jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
        // (only if there is none yet: two calls at the same moment end up with the same keys)
        await db('push_state?id=eq.1&public_key=is.null', { method: 'PATCH', body: JSON.stringify({ public_key: pub, private_jwk: jwk }) });
        row = await read();
    }
    const j = row.private_jwk;
    keys = { pub: row.public_key, priv: await crypto.subtle.importKey('jwk', { kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d }, ECDSA, false, ['sign']) };
    return keys;
};
const hkdf = async (salt: Bytes, ikm: Bytes, info: Bytes, len: number) => {
    const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
};
const encrypt = async (text: string, p256dh: string, auth: string) => {
    const theirs = unb64(p256dh), secret = unb64(auth), salt = crypto.getRandomValues(new Uint8Array(16));
    const mine = await crypto.subtle.generateKey(ECDH, true, ['deriveBits']) as CryptoKeyPair;
    const minePub = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, ECDH, false, []) }, mine.privateKey, 256));
    const ikm = await hkdf(secret, shared, join(enc.encode('WebPush: info\0'), theirs, minePub), 32);
    const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
    const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, join(enc.encode(text), new Uint8Array([2]))));
    return join(salt, new Uint8Array([0, 0, 16, 0, minePub.length]), minePub, body);
};
const vapid = async (endpoint: string) => {
    const { pub, priv } = await getKeys();
    const head = b64(enc.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })));
    return `vapid t=${head}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, enc.encode(head)))}, k=${pub}`;
};

// ---------- sending ----------
type Sub = { endpoint: string; p256dh: string; auth: string };
type Msg = { title: string; body: string; tag: string; id?: number };
const SERVICES = /^https:\/\/(fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)\//;
const send = async (subs: Sub[], msg: Msg) => {
    const res = await Promise.all(subs.map(async (s) => {
        if (!SERVICES.test(s.endpoint)) return 0;
        try {
            const r = await get(s.endpoint, { method: 'POST', redirect: 'manual', headers: { Authorization: await vapid(s.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await encrypt(JSON.stringify(msg), s.p256dh, s.auth) });
            await r.body?.cancel();
            // the browser threw this address away (app removed, notifications blocked…)
            if (r.status === 404 || r.status === 410) await db('push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE' });
            else if (!r.ok) console.warn('push service said', r.status, new URL(s.endpoint).host);
            return r.status;
        } catch (err) { console.warn('push not sent:', (err as Error).message); return 0; }
    }));
    return res.filter((s) => s >= 200 && s < 300).length;
};

const cut = (s: string, n = 180) => s.length > n ? s.slice(0, n - 1) + '…' : s;
// deno-lint-ignore no-explicit-any
const wording = (n: any): Msg => {
    const who = n.who || 'Someone', t = n.adult ? 'a title' : n.media_title || 'a title', text = n.text || '', play = n.media_type === 'GAME';
    const m = (title: string, body = '', tag = 'n:' + n.id) => ({ title: cut(title, 90), body: cut(body), tag, id: n.id });
    switch (n.kind) {
        case 'message': return m(who, text || 'sent you a message', 'u:' + n.actor_id);
        case 'message_request': return m(who + ' wants to chat', text, 'u:' + n.actor_id);
        case 'group_message': return m(n.group_name || 'Group chat', `${who}: ${text || 'sent a message'}`, 'g:' + n.group_id);
        case 'follow': return m('Friend request', who + ' wants to be friends');
        case 'buddy_request': return m('Watch buddy request', who + ' wants to be your watch buddy');
        case 'party_invite': return m(play ? 'Play together?' : 'Watch together?', `${who} wants to ${play ? 'play' : 'watch'} ${t} with you`);
        case 'media_episode': return m(n.adult ? 'New episode' : n.media_title || 'New episode', n.adult ? 'Something you follow has a new episode' : text);
        case 'comment_reply': return m(who + ' replied to your comment', text);
        case 'comment_mention': case 'activity_mention': return m(who + ' mentioned you', text);
        case 'activity_reply': return m(who + ' replied to you', text);
        case 'best_answer': return m(who + ' picked your answer as the best one', text);
        case 'feedback_comment': return m(who + ' commented on feedback', text);
        case 'friend_accept': return m('New friend', who + ' accepted your friend request');
        case 'buddy_accept': return m('New watch buddy', who + ' is your watch buddy now');
        case 'party_joined': return m(play ? 'Playing together' : 'Watching together', `${who} is ${play ? 'playing' : 'watching'} ${t} with you now`);
        case 'party_dropped': return m(who + ' dropped ' + t, 'You can carry on without them');
        case 'playlist_added': return m('Shared playlist', `${who} added you to “${text}”`);
        case 'friend_poll': return m(who + ' started a poll', text);
        case 'friend_question': return m(who + ' asked a question', text);
        case 'friend_tierlist': return m(who + ' made a tier list', text);
        case 'friend_debate': return m(who + ' started a debate', text);
        case 'friend_post': return m(who + ' shared a post', text);
        case 'comment': return m(`${who} commented on ${t}`, text);
        case 'poll_ended': return m('A poll ended', text);
        case 'feedback_new': return m(who + ' posted feedback', n.media_title || '');
        case 'squad_added': return m('Shared list', `${who} added you to “${text}”`);
        case 'squad_entry': return m('Shared list', `${who} added ${t} to “${text}”`);
        case 'media_related': case 'media_changed': case 'media_removed': return m(n.adult ? 'A title on your list changed' : t, n.adult ? '' : text);
        case 'comment_like': return m(who + ' liked your comment');
        case 'activity_like': return m(who + ' liked your post');
        case 'reply_like': return m(who + ' liked your reply');
        default: return m('anicoop', 'You have a new notification');
    }
};
const sendNotification = async (id: number) => {
    await sleep(2500);   // the chat is open on another device: it's marked read by then, so your phone stays quiet
    const n = await rpc('push_claim', { nid: id });
    if (n?.subs?.length) await send(n.subs, wording(n));
};

// ---------- new episodes of the shows you turned alerts on for ----------
const tick = async () => {
    const due = await rpc('push_episodes_due') || [];
    const ids = [...new Set(due.map((d: { media_id: number }) => d.media_id))];
    for (let i = 0; i < ids.length; i += 50) {
        const r = await get('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ query: 'query ($ids: [Int]) { Page(perPage: 50) { media(id_in: $ids) { id status episodes nextAiringEpisode { episode airingAt } } } }', variables: { ids: ids.slice(i, i + 50) } }) });
        if (!r.ok) { console.warn('AniList', r.status); return; }   // (busy: the next round, 15 minutes later, finds them again)
        for (const m of (await r.json())?.data?.Page?.media || []) {
            const next = m.nextAiringEpisode?.episode || null;
            // the hour was reached but AniList hasn't moved on yet (or gives no date at all): look again next time
            if (!next && m.status !== 'FINISHED') continue;
            for (const d of due.filter((x: { media_id: number }) => x.media_id === m.id)) {
                const old = Number(d.data.n), last = next ? next - 1 : m.episodes || old;
                if (next && next < old) continue;
                const text = next && next <= old ? null   // it was moved to a later day: only the date is saved
                    : last > old ? `Episodes ${old}–${last} are out` : `Episode ${last} is out${next ? '' : ' (the final one)'}`;
                const t = d.data.media?.title || {};
                const title = (d.lang === 'english' ? [t.full, t.english, t.romaji, t.native] : d.lang === 'native' ? [t.native, t.romaji, t.english] : [t.romaji, t.english, t.native]).find(Boolean) || 'A show you follow';
                const data = { ...d.data, n: next, s: m.status, media: { ...d.data.media, status: m.status, nextAiringEpisode: m.nextAiringEpisode || null } };
                try { await rpc('push_episode_out', { who: d.user_id, mid: m.id, old_n: old, now_data: data, txt: text, title, cover: d.data.media?.coverImage?.large || null }); }
                catch (err) { console.warn('episode not saved:', (err as Error).message); }
            }
        }
    }
};

const tests = new Map<string, number>();
const test = async (req: Request) => {
    const auth = req.headers.get('authorization') || '';
    const r = await get(SB_URL + '/auth/v1/user', { headers: { Authorization: auth, apikey: req.headers.get('apikey') || env('SUPABASE_ANON_KEY') } }).catch(() => null);
    const me = r?.ok ? (await r.json())?.id : null;
    if (!me) return json({ error: 'Sign in to anicoop first' }, 401);
    if (Date.now() - (tests.get(me) || 0) < 5000) return json({ error: 'Wait a few seconds' }, 429);
    tests.set(me, Date.now());
    const subs = await db('push_subs?select=endpoint,p256dh,auth&user_id=eq.' + me);
    return json({ devices: subs.length, sent: await send(subs, { title: 'It works', body: 'This is how anicoop reaches you.', tag: 'test' }) });
};

// deno-lint-ignore no-explicit-any
const later = (p: Promise<unknown>) => { const q = p.catch((err) => console.error('push:', err.message)); const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(q); return q; };

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    // deno-lint-ignore no-explicit-any
    let body: any = {};
    try { body = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
    try {
        if (body?.key) return json({ key: (await getKeys()).pub });
        if (body?.test) return await test(req);
        if (Number.isSafeInteger(body?.id) && body.id > 0) { later(sendNotification(body.id)); return json({ ok: true }); }
        if (body?.tick) { later(tick()); return json({ ok: true }); }
    } catch (err) { console.error((err as Error).message); return json({ error: 'Notifications are not set up yet' }, 500); }
    return json({ error: 'Not allowed' }, 400);
});
