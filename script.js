const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const scoreHud = document.getElementById('score-hud');
const currentScoreEl = document.getElementById('current-score');
const finalScoreEl = document.getElementById('final-score');
const finalLocationEl = document.getElementById('final-location');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Background Configuration
const bgConfig = [
    { id: 'arequipa', name: 'Arequipa', img: document.getElementById('bg-arequipa') },
    { id: 'cdmx', name: 'CDMX', img: document.getElementById('bg-cdmx') },
    { id: 'cancun', name: 'Cancun', img: document.getElementById('bg-cancun') },
    { id: 'miami', name: 'Miami', img: document.getElementById('bg-miami') },
    { id: 'la', name: 'Los Angeles', img: document.getElementById('bg-la') },
    { id: 'ba', name: 'Buenos Aires', img: document.getElementById('bg-ba') },
    { id: 'bariloche', name: 'Bariloche', img: document.getElementById('bg-bariloche') },
    { id: 'orlando', name: 'Orlando', img: document.getElementById('bg-orlando') }
];

// Game State
let gameState = 'START'; // START, PLAYING, GAMEOVER
let frames = 0;
let score = 0;
let gameSpeed = 2;
let currentLocation = 'Arequipa';

// Cheat Mode
const urlParams = new URLSearchParams(window.location.search);
const isCheatMode = urlParams.get('cheat') === 'true';

// Canvas Sizing
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Game Objects
const reindeer = {
    x: 50,
    y: 150,
    w: 40,
    h: 40,
    radius: 20,
    velocity: 0,
    gravity: 0.25,
    jump: 4.6,
    rotation: 0,

    draw: function () {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Reindeer Body
        ctx.fillStyle = '#8B4513'; // SaddleBrown
        ctx.beginPath();
        ctx.ellipse(0, 10, 20, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.beginPath();
        ctx.arc(10, -5, 12, 0, Math.PI * 2);
        ctx.fill();

        // Nose (Red)
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(20, -5, 4, 0, Math.PI * 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(12, -8, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(13, -8, 2, 0, Math.PI * 2);
        ctx.fill();

        // Antlers
        ctx.strokeStyle = '#D2691E'; // Chocolate
        ctx.lineWidth = 2;

        // Back Antler (Left)
        ctx.beginPath();
        ctx.moveTo(5, -15);
        ctx.lineTo(12, -25);
        ctx.moveTo(12, -25);
        ctx.lineTo(7, -30);
        ctx.moveTo(12, -25);
        ctx.lineTo(17, -30);
        ctx.stroke();

        // Front Antler (Right)
        ctx.beginPath();
        ctx.moveTo(8, -15);
        ctx.lineTo(15, -25);
        ctx.moveTo(15, -25);
        ctx.lineTo(10, -30);
        ctx.moveTo(15, -25);
        ctx.lineTo(20, -30);
        ctx.stroke();

        // Legs (Simple)
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.rect(-10, 15, 4, 10); // Back leg
        ctx.rect(5, 15, 4, 10);   // Front leg
        ctx.fill();

        ctx.restore();
    },

    update: function () {
        this.velocity += this.gravity;
        this.y += this.velocity;

        // Rotation based on velocity
        if (this.velocity < 0) {
            this.rotation = -25 * Math.PI / 180;
        } else {
            this.rotation = 25 * Math.PI / 180;
        }

        // Floor collision
        if (this.y + this.radius >= canvas.height - 20) { // -20 for ground offset
            this.y = canvas.height - 20 - this.radius;
            if (!isCheatMode) gameOver();
        }

        // Ceiling collision
        if (this.y - this.radius <= 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    },

    flap: function () {
        this.velocity = -this.jump;
    }
};

const obstacles = {
    list: [],
    gap: 180,

    draw: function () {
        ctx.fillStyle = '#165B33'; // Green Chimney/Pipe color
        ctx.strokeStyle = '#0F3D22';
        ctx.lineWidth = 3;

        for (let i = 0; i < this.list.length; i++) {
            let p = this.list[i];

            // Top Pipe (Chimney)
            ctx.fillRect(p.x, 0, p.w, p.top);
            ctx.strokeRect(p.x, 0, p.w, p.top);

            // Chimney Cap Top
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(p.x - 5, p.top - 20, p.w + 10, 20);
            ctx.fillStyle = '#165B33';

            // Bottom Pipe
            ctx.fillRect(p.x, canvas.height - p.bottom, p.w, p.bottom);
            ctx.strokeRect(p.x, canvas.height - p.bottom, p.w, p.bottom);

            // Chimney Cap Bottom
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(p.x - 5, canvas.height - p.bottom, p.w + 10, 20);
            ctx.fillStyle = '#165B33';
        }
    },

    update: function () {
        // Spawn every 120 frames (approx 2 seconds)
        if (frames > 60 && frames % 120 === 0) {
            const minHeight = 50;
            const maxTop = canvas.height - this.gap - minHeight - 50;
            const topHeight = Math.floor(Math.random() * (maxTop - minHeight + 1) + minHeight);

            this.list.push({
                x: canvas.width,
                w: 60,
                top: topHeight,
                bottom: canvas.height - this.gap - topHeight,
                passed: false
            });
        }

        for (let i = 0; i < this.list.length; i++) {
            let p = this.list[i];
            p.x -= gameSpeed;

            // Collision Detection
            if (reindeer.x + 10 > p.x && reindeer.x - 10 < p.x + p.w) {
                if ((reindeer.y - 10 < p.top) || (reindeer.y + 10 > canvas.height - p.bottom)) {
                    if (!isCheatMode) gameOver();
                }
            }

            // Score update
            if (p.x + p.w < reindeer.x && !p.passed) {
                score++;
                currentScoreEl.innerText = score;
                p.passed = true;
                checkGameProgress();
            }

            // Remove off-screen
            if (p.x + p.w < 0) {
                this.list.shift();
                i--;
            }
        }
    },

    reset: function () {
        this.list = [];
    }
};

const particles = {
    list: [],

    draw: function () {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < this.list.length; i++) {
            let p = this.list[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    update: function () {
        if (frames % 5 === 0) {
            this.list.push({
                x: Math.random() * canvas.width,
                y: -10,
                size: Math.random() * 3 + 1,
                speedY: Math.random() * 1 + 0.5,
                speedX: Math.random() * 1 - 0.5
            });
        }

        for (let i = 0; i < this.list.length; i++) {
            let p = this.list[i];
            p.y += p.speedY;
            p.x += p.speedX;

            if (p.y > canvas.height) {
                this.list.splice(i, 1);
                i--;
            }
        }
    },

    reset: function () {
        this.list = [];
    }
};

const background = {
    parts: [], // { img, x, width, name }
    nextIndex: 0,

    init: function () {
        this.parts = [];
        this.nextIndex = 0;

        // Start with Arequipa (0)
        this.spawnPart(0);

        // Fill screen immediately
        let lastPart = this.parts[0];
        while (lastPart.x + lastPart.width < canvas.width) {
            this.spawnPart(lastPart.x + lastPart.width);
            lastPart = this.parts[this.parts.length - 1];
        }
        // Add one more for buffer
        this.spawnPart(lastPart.x + lastPart.width);
    },

    spawnPart: function (xPos) {
        const config = bgConfig[this.nextIndex];
        const img = config.img;

        // Calculate width to cover height while maintaining aspect ratio
        // Default to 16:9 if image not loaded yet (fallback)
        let imgRatio = 1.77;
        if (img.complete && img.naturalHeight > 0) {
            imgRatio = img.naturalWidth / img.naturalHeight;
        }

        const drawHeight = canvas.height;
        const drawWidth = drawHeight * imgRatio;

        this.parts.push({
            img: img,
            x: xPos,
            width: drawWidth,
            name: config.name
        });

        this.nextIndex = (this.nextIndex + 1) % bgConfig.length;
    },

    update: function () {
        // Move parts
        for (let i = 0; i < this.parts.length; i++) {
            this.parts[i].x -= gameSpeed * 0.5; // Parallax speed (slower than foreground)
        }

        // Remove parts that are gone
        if (this.parts.length > 0 && this.parts[0].x + this.parts[0].width < 0) {
            this.parts.shift();
        }

        // Add new parts if needed
        const lastPart = this.parts[this.parts.length - 1];
        if (lastPart.x + lastPart.width < canvas.width + 100) { // Buffer
            this.spawnPart(lastPart.x + lastPart.width);
        }

        // Update current location text based on what's in the middle of screen
        const center = canvas.width / 2;
        for (let p of this.parts) {
            if (p.x < center && p.x + p.width > center) {
                if (currentLocation !== p.name) {
                    currentLocation = p.name;
                    updateDifficulty();
                }
                break;
            }
        }
    },

    draw: function () {
        for (let p of this.parts) {
            if (p.img.complete) {
                ctx.drawImage(p.img, p.x, 0, p.width, canvas.height);
            }
        }
    }
};

// Game Logic
function init() {
    reindeer.y = 150;
    reindeer.velocity = 0;
    obstacles.reset();
    particles.reset();
    background.init();

    score = 0;
    gameSpeed = 2.5;
    frames = 0;
    currentLocation = 'Arequipa';
    obstacles.gap = 220; // Start Easy
    currentScoreEl.innerText = score;
}

function checkGameProgress() {
    // Difficulty is now handled by location in updateDifficulty()
}

function updateDifficulty() {
    if (currentLocation === 'Orlando') {
        // Very Hard Mode (Last Level)
        obstacles.gap = 130;
        gameSpeed = 4.0;
    } else if (currentLocation === 'Bariloche') {
        // Hard Mode (Second to last)
        obstacles.gap = 150;
        gameSpeed = 3.2;
    } else {
        // Easy Mode (Rest of the levels)
        obstacles.gap = 220;
        gameSpeed = 2.5;
    }
}

function loop() {
    // Clear
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Background
    if (gameState === 'PLAYING') {
        background.update();
    }
    background.draw();

    // Draw Particles (Snow)
    particles.update();
    particles.draw();

    if (gameState === 'PLAYING') {
        obstacles.update();
        obstacles.draw();

        reindeer.update();
        reindeer.draw();

        frames++;
    } else if (gameState === 'START') {
        // Idle animation for Reindeer
        reindeer.y = 150 + Math.sin(Date.now() / 300) * 10;
        reindeer.draw();
    }

    // Ground
    ctx.fillStyle = '#FFF';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    requestAnimationFrame(loop);
}

function startGame() {
    gameState = 'PLAYING';
    startScreen.classList.remove('active');
    startScreen.classList.add('hidden');
    scoreHud.classList.remove('hidden');
    init();
}

function gameOver() {
    gameState = 'GAMEOVER';
    finalScoreEl.innerText = score;
    finalLocationEl.innerText = currentLocation;

    scoreHud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    gameOverScreen.classList.add('active');
}

// Input Handling
function handleInput(e) {
    // Ignore input if clicking on a button
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;

    if (e.type === 'keydown' && e.code !== 'Space') return;
    if (e.type !== 'keydown') e.preventDefault();

    if (gameState === 'START') {
        startGame();
        reindeer.flap();
    } else if (gameState === 'PLAYING') {
        reindeer.flap();
    }
}

// Event Listeners
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') handleInput(e);
});
window.addEventListener('touchstart', handleInput, { passive: false });
window.addEventListener('mousedown', handleInput);

startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGame();
});

restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    gameOverScreen.classList.remove('active');
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    startScreen.classList.add('active');
    gameState = 'START';
    init();
});

// Start Loop
init();
loop();
