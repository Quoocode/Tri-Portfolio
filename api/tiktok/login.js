// One-time setup: /api/tiktok/login?key=<TIKTOK_ADMIN_KEY>
import { randomBytes } from 'node:crypto';
import { env, safeEqual, sign, SCOPES } from '../_lib/tiktok.js';

export default function handler(req, res) {
  try {
    if (!safeEqual(req.query.key, env('TIKTOK_ADMIN_KEY'))) {
      return res.status(403).send('Forbidden');
    }

    const nonce = randomBytes(16).toString('hex');
    const state = `${nonce}.${sign(nonce)}`;
    const params = new URLSearchParams({
      client_key: env('TIKTOK_CLIENT_KEY'),
      response_type: 'code',
      scope: SCOPES,
      redirect_uri: env('TIKTOK_REDIRECT_URI'),
      state
    });

    res.setHeader('Set-Cookie',
      `tt_state=${state}; Path=/api/tiktok; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
    res.redirect(302, `https://www.tiktok.com/v2/auth/authorize/?${params}`);
  } catch (err) {
    res.status(500).send(err.message);
  }
}
