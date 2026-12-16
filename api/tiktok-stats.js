// Public endpoint: returns only follower and like counts, cached for one hour.
import { getAccessToken, getUser, redis } from './_lib/tiktok.js';

export default async function handler(req, res) {
  try {
    let stats = await redis('GET', 'tiktok:stats');

    if (!stats) {
      const user = await getUser(await getAccessToken(), 'follower_count,likes_count');
      stats = JSON.stringify({ followers: user.follower_count, likes: user.likes_count });
      await redis('SET', 'tiktok:stats', stats, 'EX', '3600');
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json(JSON.parse(stats));
  } catch (err) {
    console.error(err.message);
    res.status(503).json({ error: 'unavailable' }); // the page keeps its built-in numbers
  }
}
