// ============================================================
// Roblox group games stats — Cloudflare Worker proxy + cache
// ------------------------------------------------------------
// Roblox's API doesn't send CORS headers, so a static site
// (GitHub Pages) can't call it directly from the browser.
// This Worker fetches the data server-side, combines it into
// one clean JSON payload, and caches the result for
// CACHE_SECONDS so Roblox isn't hit on every visitor.
// ============================================================

const GROUP_ID = '1022396189';
const CACHE_SECONDS = 1800; // 30 minutes

// Set this to your real site origin once deployed, e.g.
// 'https://yourname.github.io' — using '*' for now so it's
// easy to test from anywhere.
const ALLOWED_ORIGIN = '*';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

async function fetchGroupGames() {
  // accessFilter=2 means "public games" on Roblox's current API.
  // (The old 'Public' string value has become unreliable.)
  const res = await fetch(
    `https://games.roblox.com/v2/groups/${GROUP_ID}/games?accessFilter=2&limit=50&sortOrder=Asc`
  );
  if (!res.ok) throw new Error('games fetch failed: ' + res.status);
  const data = await res.json();
  return data.data || [];
}

async function fetchVotes(universeIds) {
  if (!universeIds.length) return {};
  const res = await fetch(
    `https://games.roblox.com/v1/games/votes?universeIds=${universeIds.join(',')}`
  );
  if (!res.ok) throw new Error('votes fetch failed: ' + res.status);
  const data = await res.json();
  const map = {};
  (data.data || []).forEach((v) => {
    map[v.id] = { upVotes: v.upVotes || 0, downVotes: v.downVotes || 0 };
  });
  return map;
}

async function fetchIcons(universeIds) {
  if (!universeIds.length) return {};
  const res = await fetch(
    `https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeIds.join(
      ','
    )}&size=150x150&format=Png&isCircular=false`
  );
  if (!res.ok) throw new Error('icons fetch failed: ' + res.status);
  const data = await res.json();
  const map = {};
  (data.data || []).forEach((i) => {
    map[i.targetId] = i.imageUrl;
  });
  return map;
}

async function fetchFavorites(universeId) {
  try {
    const res = await fetch(
      `https://games.roblox.com/v1/games/${universeId}/favorites/count`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.favoritesCount ?? null;
  } catch {
    return null;
  }
}

function getPlaceId(game) {
  // API has used slightly different shapes across versions —
  // check both so this doesn't silently break.
  if (game.rootPlace && game.rootPlace.id) return game.rootPlace.id;
  if (game.rootPlaceId) return game.rootPlaceId;
  return null;
}

async function buildPayload() {
  const games = await fetchGroupGames();
  const universeIds = games.map((g) => g.id);

  const [votes, icons, favoritesList] = await Promise.all([
    fetchVotes(universeIds),
    fetchIcons(universeIds),
    Promise.all(universeIds.map(fetchFavorites)),
  ]);

  const result = games.map((g, i) => {
    const v = votes[g.id] || { upVotes: 0, downVotes: 0 };
    const total = v.upVotes + v.downVotes;
    const ratingPercent = total > 0 ? Math.round((v.upVotes / total) * 100) : null;

    return {
      universeId: g.id,
      placeId: getPlaceId(g),
      name: g.name,
      description: g.description || '',
      playing: g.playing || 0,
      visits: g.placeVisits || g.visits || 0,
      created: g.created,
      updated: g.updated,
      iconUrl: icons[g.id] || null,
      upVotes: v.upVotes,
      downVotes: v.downVotes,
      ratingPercent,
      favorites: favoritesList[i],
    };
  });

  return { updatedAt: new Date().toISOString(), games: result };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() });
    }

    if (url.pathname !== '/games') {
      return new Response('Not found. Try /games', {
        status: 404,
        headers: corsHeaders(),
      });
    }

    // Cloudflare's edge cache — keyed by the request URL.
    const cache = caches.default;
    const cacheKey = new Request(url.toString(), request);
    const cached = await cache.match(cacheKey);

    if (cached) {
      const fresh = new Response(cached.body, cached);
      Object.entries(corsHeaders()).forEach(([k, v]) => fresh.headers.set(k, v));
      return fresh;
    }

    try {
      const payload = await buildPayload();
      const response = new Response(JSON.stringify(payload), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
          ...corsHeaders(),
        },
      });
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch Roblox data', message: err.message }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json', ...corsHeaders() },
        }
      );
    }
  },
};
