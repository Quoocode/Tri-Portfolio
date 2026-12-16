// Public endpoint: returns only follower, like and view counts, cached for one hour.
import { getAccessToken, getTotalViews, getUser, redis } from './_lib/tiktok.js';

export default async function handler(req, res) {
  try {
    let stats = await redis('GET', 'tiktok:stats:v2');

    if (!stats) {
      const token = await getAccessToken();
      const user = await getUser(token, 'follower_count,likes_count');
      // Views need an extra permission; followers and likes still work without it.
      const views = await getTotalViews(token).catch((err) => {
        console.error(err.message);
        return null;
      });
      stats = JSON.stringify({ followers: user.follower_count, likes: user.likes_count, views });
      await redis('SET', 'tiktok:stats:v2', stats, 'EX', '3600');
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json(JSON.parse(stats));
  } catch (err) {
    console.error(err.message);
    res.status(503).json({ error: 'unavailable' }); // the page keeps its built-in numbers
  }
}
