// Background music player controls
(() => {
    const audio = document.getElementById('bg-audio');
    const playBtn = document.getElementById('audio-play');
    if (!audio || !playBtn) return;

    const iconPlay = playBtn.querySelector('.icon-play');
    const iconPause = playBtn.querySelector('.icon-pause');
    const progress = document.getElementById('audio-progress');
    const progressFill = document.getElementById('audio-progress-fill');
    const currentEl = document.getElementById('audio-current');
    const durationEl = document.getElementById('audio-duration');

    function formatTime(sec) {
        if (!isFinite(sec)) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    playBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play().catch(() => {
                // file missing or blocked — no-op, button stays as "play"
            });
        } else {
            audio.pause();
        }
    });

    audio.addEventListener('play', () => {
        iconPlay.style.display = 'none';
        iconPause.style.display = 'block';
    });

    audio.addEventListener('pause', () => {
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
    });

    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
        currentEl.textContent = formatTime(audio.currentTime);
        const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
        progressFill.style.width = pct + '%';
    });

    progress.addEventListener('click', (e) => {
        const rect = progress.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        if (isFinite(audio.duration)) {
            audio.currentTime = pct * audio.duration;
        }
    });
})();
