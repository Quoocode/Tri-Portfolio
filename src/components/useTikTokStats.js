import { useEffect, useState } from 'react';

// Shown until (or if) the live numbers cannot be loaded.
const FALLBACK = {
  views: 15783040,
  followers: 19851,
  likes: 1044586
};

export default function useTikTokStats() {
  const [stats, setStats] = useState(FALLBACK);

  useEffect(() => {
    fetch('/api/tiktok-stats')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        if (data.followers > 0 && data.likes > 0) {
          setStats({
            views: data.views > 0 ? data.views : FALLBACK.views,
            followers: data.followers,
            likes: data.likes
          });
        }
      })
      .catch(() => {});
  }, []);

  return stats;
}
