// Turquoise "code rain" background — slow, subtle, like code being typed and scrolling down
(() => {
    const canvas = document.getElementById('code-rain');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const fontSize = 15;
    const tokens = '01{}[]()<>/;=+-*#$%&constletfnasyncawaitreturnifelsemapreduce'.split('');

    let width, height, columns, drops;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        columns = Math.ceil(width / fontSize);
        drops = new Array(columns).fill(0).map(() => Math.random() * -height / fontSize);
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
        // trailing fade over pure black background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = fontSize + 'px "SFMono-Regular", Consolas, Menlo, monospace';

        for (let i = 0; i < columns; i++) {
            const char = tokens[Math.floor(Math.random() * tokens.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            // brighter leading character, dimmer trail
            ctx.fillStyle = 'rgba(45, 212, 191, 0.85)';
            ctx.fillText(char, x, y);

            if (y > height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i] += 0.28; // slow descent
        }
    }

    // slower interval = calmer, more "typing" feel rather than fast matrix rain
    setInterval(draw, 70);
})();
