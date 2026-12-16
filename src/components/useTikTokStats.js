import { useEffect, useState } from 'react';

// Shown until (or if) the live numbers cannot be loaded.
const FALLBACK = {
  views: { target: 13.5, suffix: 'M+' },
  followers: { target: 18, suffix: 'K+' },
  likes: { target: 900, suffix: 'K+' }
};

// 18432 -> 18.4K+ ; always rounds down so "+" stays true.
function short(n) {
  const [size, unit] = n >= 1e6 ? [1e6, 'M'] : n >= 1e3 ? [1e3, 'K'] : [1, ''];
  const value = n / size;
  const target = value >= 100 ? Math.floor(value) : Math.floor(value * 10) / 10;
  return { target, suffix: `${unit}+` };
}

export default function useTikTokStats() {
  const [stats, setStats] = useState(FALLBACK);

  useEffect(() => {
    fetch('/api/tiktok-stats')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        if (data.followers > 0 && data.likes > 0) {
          setStats({
            views: data.views > 0 ? short(data.views) : FALLBACK.views,
            followers: short(data.followers),
            likes: short(data.likes)
          });
        }
      })
      .catch(() => {});
  }, []);

  return stats;
}
