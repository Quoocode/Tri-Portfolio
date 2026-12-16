// Shared helpers for the TikTok stats functions (server side only).
// Folders starting with "_" are not exposed as routes by Vercel.
import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/';
const USER_URL = 'https://open.tiktokapis.com/v2/user/info/';
const VIDEO_URL = 'https://open.tiktokapis.com/v2/video/list/';

export const SCOPES = 'user.info.basic,user.info.profile,user.info.stats,video.list';

export function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/* Upstash Redis over REST (Vercel adds one of these variable pairs) */
export async function redis(...command) {
  const url = process.env.KV_REST_API_URL || env('UPSTASH_REDIS_REST_URL');
  const token = process.env.KV_REST_API_TOKEN || env('UPSTASH_REDIS_REST_TOKEN');
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command)
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(`Redis: ${data.error || res.status}`);
  return data.result;
}

export const sign = (value) =>
  createHmac('sha256', env('TIKTOK_ADMIN_KEY')).update(value).digest('hex');

export function safeEqual(a = '', b = '') {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function requestToken(params) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: env('TIKTOK_CLIENT_KEY'),
      client_secret: env('TIKTOK_CLIENT_SECRET'),
      ...params
    })
  });
  const data = await res.json();
  if (!data.access_token) {
    throw new Error(`TikTok token: ${data.error_description || data.error || res.status}`);
  }
  return data;
}

export async function saveTokens(data) {
  await redis('SET', 'tiktok:tokens', JSON.stringify({
    access: data.access_token,
    refresh: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000
  }));
}

export async function getAccessToken() {
  const raw = await redis('GET', 'tiktok:tokens');
  if (!raw) throw new Error('TikTok account not connected yet');
  const tokens = JSON.parse(raw);
  if (tokens.expiresAt - 60_000 > Date.now()) return tokens.access;

  // The refresh token changes on every use, so only one request may refresh at a time.
  const locked = await redis('SET', 'tiktok:lock', '1', 'NX', 'EX', '30');
  if (!locked) throw new Error('Token refresh already in progress');
  try {
    const data = await requestToken({
      grant_type: 'refresh_token',
      refresh_token: tokens.refresh
    });
    await saveTokens(data);
    return data.access_token;
  } finally {
    await redis('DEL', 'tiktok:lock');
  }
}

export async function getUser(accessToken, fields) {
  const res = await fetch(`${USER_URL}?fields=${fields}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const body = await res.json();
  if (body.error?.code !== 'ok') {
    throw new Error(`TikTok user info: ${body.error?.message || body.error?.code || res.status}`);
  }
  return body.data.user;
}

/* Sum of views over every public video (20 per page) */
export async function getTotalViews(accessToken) {
  let total = 0;
  let cursor;
  for (let page = 0; page < 100; page++) {
    const res = await fetch(`${VIDEO_URL}?fields=view_count`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ max_count: 20, ...(cursor && { cursor }) })
    });
    const body = await res.json();
    if (body.error?.code !== 'ok') {
      throw new Error(`TikTok video list: ${body.error?.message || body.error?.code || res.status}`);
    }
    for (const video of body.data.videos) total += video.view_count || 0;
    if (!body.data.has_more) return total;
    cursor = body.data.cursor;
  }
  throw new Error('TikTok video list: too many pages'); // never report a partial total
}
