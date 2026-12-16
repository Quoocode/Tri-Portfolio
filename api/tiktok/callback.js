// TikTok sends the account owner back here after they approve access.
import { env, getUser, requestToken, safeEqual, saveTokens, sign } from '../_lib/tiktok.js';

export default async function handler(req, res) {
  try {
    const { code, state = '', error_description, error } = req.query;
    if (error) return res.status(400).send(`TikTok: ${error_description || error}`);

    const cookie = /(?:^|;\s*)tt_state=([^;]+)/.exec(req.headers.cookie || '')?.[1];
    const [nonce, mac] = String(state).split('.');
    if (!code || !safeEqual(state, cookie) || !safeEqual(mac, sign(nonce))) {
      return res.status(400).send('Invalid or expired login. Start again from /api/tiktok/login.');
    }

    const data = await requestToken({
      grant_type: 'authorization_code',
      code,
      redirect_uri: env('TIKTOK_REDIRECT_URI')
    });

    // Only the portfolio owner's account may be connected.
    const owner = (process.env.TIKTOK_USERNAME || 'anhlontrivo').toLowerCase();
    const user = await getUser(data.access_token, 'username');
    if (user.username?.toLowerCase() !== owner) {
      return res.status(403).send(`Signed in as @${user.username}, expected @${owner}.`);
    }

    await saveTokens(data);
    await getUser(data.access_token, 'follower_count'); // fails early if stats were not granted
    res.status(200).send(`Connected @${user.username}. You can close this tab.`);
  } catch (err) {
    res.status(500).send(err.message);
  }
}
