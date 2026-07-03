// Fetches live Roblox group games stats from the Cloudflare Worker proxy
// and renders them as cards. The Worker caches its response for 30
// minutes, so this page stays fast while showing near-real-time data.
(() => {
    // TODO: replace with your deployed Worker URL, e.g.
    // 'https://roblox-stats.yourname.workers.dev/games'
    const WORKER_URL = 'https://roblox-stats-api.vercel.app/api/games';

    const list = document.getElementById('projects-list');
    const stateMsg = document.getElementById('state-msg');

    function formatDate(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function formatNumber(n) {
        return new Intl.NumberFormat('en-US').format(n || 0);
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str || '';
        return div.innerHTML;
    }

    function gameCard(game) {
        const total = (game.upVotes || 0) + (game.downVotes || 0);
        const rating = game.ratingPercent ?? (total ? Math.round((game.upVotes / total) * 100) : 0);
        const placeId = game.placeId;
        const desc = game.description ? game.description.slice(0, 220) : 'No description provided.';

        return `
            <div class="game-card">
                <div class="game-card-head">
                    <img class="game-icon" src="${game.iconUrl || ''}" alt="${escapeHtml(game.name)}">
                    <div>
                        <div class="game-title">${escapeHtml(game.name)}</div>
                        <div class="game-meta">
                            <span class="dot-active">● ${formatNumber(game.playing)} active</span>
                            <span>👁 ${formatNumber(game.visits)} visits</span>
                        </div>
                    </div>
                </div>

                <div class="game-body">
                    <div>
                        <div class="game-desc-label">Project description</div>
                        <p class="game-desc-text">${escapeHtml(desc)}</p>
                    </div>

                    <div>
                        <div class="analytics-label">Live environment analytics</div>
                        <div class="analytics-row">
                            <span>Rating</span>
                            <span>${rating}%</span>
                        </div>
                        <div class="rating-bar">
                            <div class="rating-bar-fill" style="width:${rating}%"></div>
                        </div>
                        <div class="votes-row">
                            <span class="up">👍 ${formatNumber(game.upVotes)}</span>
                            <span class="down">👎 ${formatNumber(game.downVotes)}</span>
                        </div>
                        <div class="stat-line"><span>Favorites</span><span>${game.favorites != null ? formatNumber(game.favorites) : '—'}</span></div>
                        <div class="stat-line"><span>Created</span><span>${formatDate(game.created)}</span></div>
                        <div class="stat-line"><span>Last Updated</span><span>${formatDate(game.updated)}</span></div>
                    </div>
                </div>

                ${placeId ? `
                <div class="game-actions">
                    <a class="btn-launch" href="roblox://placeId=${placeId}">🚀 Direct Launch</a>
                    <a class="btn-page" href="https://www.roblox.com/games/${placeId}" target="_blank" rel="noopener noreferrer">📄 Game Page</a>
                </div>` : ''}
            </div>
        `;
    }

    async function load() {
        try {
            const res = await fetch(WORKER_URL);
            if (!res.ok) throw new Error('Request failed: ' + res.status);
            const data = await res.json();

            if (!data.games || !data.games.length) {
                stateMsg.textContent = 'No public games found for this group.';
                return;
            }

            list.innerHTML = data.games.map(gameCard).join('');
        } catch (err) {
            stateMsg.textContent = 'Could not load live stats right now. Try again later.';
            console.error(err);
        }
    }

    load();
    // Re-fetch every 30 minutes in the browser too, matching the
    // Worker's cache window, so a page left open stays reasonably fresh.
    setInterval(load, 30 * 60 * 1000);
})();
