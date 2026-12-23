const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
window.__game = {
    phase: 'start', // 'start' | 'play' | 'over'
    score: 0,
    bestScore: parseInt(localStorage.getItem('bestScore') || '0'),
    playerY: 320,
    obstacles: [],
    lastObstacleX: 360,
    lastGapY: 320,
    framesSinceLastObstacle: 0
};

const GRAVITY = 0.4;
const JUMP = -7;
const SPEED = 4;
let velocity = 0;

function reset() {
    window.__game.score = 0;
    window.__game.playerY = 320;
    velocity = 0;
    window.__game.obstacles = [];
    window.__game.lastObstacleX = 360;
    window.__game.lastGapY = 320;
    window.__game.framesSinceLastObstacle = 0;
    window.__game.phase = 'play';
}

function handleInput() {
    if (window.__game.phase === 'start') {
        reset();
    } else if (window.__game.phase === 'play') {
        velocity = JUMP;
    } else if (window.__game.phase === 'over') {
        window.__game.phase = 'start';
    }
}

window.addEventListener('mousedown', handleInput);
window.addEventListener('touchstart', (e) => { e.preventDefault(); handleInput(); });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') handleInput(); });

function update() {
    if (window.__game.phase === 'play') {
        velocity += GRAVITY;
        window.__game.playerY += velocity;

        // Obstacles
        window.__game.framesSinceLastObstacle++;
        // Spawn based on distance: check if last obstacle has moved 240px
        if (window.__game.framesSinceLastObstacle * SPEED >= 240) {
            let nextGapY = window.__game.lastGapY + (Math.random() - 0.5) * 240;
            // Constrain gap: 100 to 540 (maintaining 50px buffer top/bottom)
            nextGapY = Math.max(100, Math.min(540, nextGapY));
            
            window.__game.obstacles.push({ x: 360, y: nextGapY, passed: false });
            window.__game.lastGapY = nextGapY;
            window.__game.framesSinceLastObstacle = 0;
        }

        for (let i = 0; i < window.__game.obstacles.length; i++) {
            let o = window.__game.obstacles[i];
            o.x -= SPEED;
            
            // Collision (player hitbox 20x20 at x=40)
            if (o.x < 60 && o.x > 0 && (window.__game.playerY < o.y - 50 || window.__game.playerY + 20 > o.y + 50)) {
                window.__game.phase = 'over';
                if (window.__game.score > window.__game.bestScore) {
                    window.__game.bestScore = window.__game.score;
                    localStorage.setItem('bestScore', window.__game.bestScore);
                }
            }

            if (!o.passed && o.x < 30) {
                o.passed = true;
                window.__game.score++;
            }
        }
        window.__game.obstacles = window.__game.obstacles.filter(o => o.x > -50);

        if (window.__game.playerY > 640 || window.__game.playerY < 0) window.__game.phase = 'over';
        if (window.__game.phase === 'over' && window.__game.score > window.__game.bestScore) {
            window.__game.bestScore = window.__game.score;
            localStorage.setItem('bestScore', window.__game.bestScore);
        }
    }

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 360, 640);

    // Header
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.font = '20px Arial';
    ctx.fillText('StudioRApps Hermes Test', 10, 30);
    ctx.font = '12px Arial';
    ctx.fillText('TEST BUILD', 10, 50);

    if (window.__game.phase === 'start') {
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText('TAP TO START', 180, 320);
    } else if (window.__game.phase === 'play' || window.__game.phase === 'over') {
        // Player
        ctx.fillStyle = '#f0f';
        ctx.fillRect(40, window.__game.playerY, 20, 20);

        // Obstacles
        ctx.fillStyle = '#0ff';
        window.__game.obstacles.forEach(o => {
            ctx.fillRect(o.x, 0, 40, o.y - 50);
            ctx.fillRect(o.x, o.y + 50, 40, 640 - o.y - 50);
        });

        // Score
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText('Score: ' + window.__game.score, 10, 80);
    }

    if (window.__game.phase === 'over') {
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(0, 0, 360, 640);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', 180, 300);
        ctx.fillText('Score: ' + window.__game.score, 180, 330);
        ctx.fillText('Best: ' + window.__game.bestScore, 180, 350);
        ctx.fillText('TAP TO RESTART', 180, 400);
    }
}

update();
