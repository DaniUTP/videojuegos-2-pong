const canvas = document.getElementById('pong');
const context = canvas.getContext('2d');
const paddleWidth = 10, paddleHeight = 100;
const paddleSpeed = 8;
const ballSize = 10;
const collisionSound = document.getElementById('collisionSound');
const backgroundMusic = document.getElementById('backgroundMusic');
const startButton = document.getElementById('startButton');
const cover = document.getElementById('cover');
const scoreDisplay = document.getElementById('score');
const gameOverDisplay = document.getElementById('gameOver');

const gameState = {
    leftPaddleY: canvas.height / 2 - paddleHeight / 2,
    rightPaddleY: canvas.height / 2 - paddleHeight / 2,
    ballX: canvas.width / 2,
    ballY: canvas.height / 2,
    ballSpeedX: 4,
    ballSpeedY: 2,
    leftScore: 0,
    rightScore: 0,
    level: 1,
    gameOver: false,
    playerName: "Gerardo Daniel Aldana Leiva"
};

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = '#fff';
    context.fillRect(10, gameState.leftPaddleY, paddleWidth, paddleHeight);
    context.fillRect(canvas.width - 20, gameState.rightPaddleY, paddleWidth, paddleHeight);

    context.beginPath();
    context.arc(gameState.ballX, gameState.ballY, ballSize, 0, Math.PI * 2, false);
    context.fill();
    context.closePath();

    context.strokeStyle = '#fff';
    context.setLineDash([5, 15]);
    context.beginPath();
    context.moveTo(canvas.width / 2, 0);
    context.lineTo(canvas.width / 2, canvas.height);
    context.stroke();
    context.setLineDash([]);

    scoreDisplay.textContent = `Jugador: ${gameState.leftScore} - CPU: ${gameState.rightScore} | Nivel: ${gameState.level}`;
}

function update() {
    gameState.ballX += gameState.ballSpeedX;
    gameState.ballY += gameState.ballSpeedY;

    if (gameState.ballY <= 0 || gameState.ballY >= canvas.height) {
        gameState.ballSpeedY = -gameState.ballSpeedY;
        playCollisionSound();
    }

    if (gameState.ballX <= 20 && gameState.ballY >= gameState.leftPaddleY &&
        gameState.ballY <= gameState.leftPaddleY + paddleHeight) {
        gameState.ballSpeedX = -gameState.ballSpeedX * 1.05;
        playCollisionSound();
    }

    if (gameState.ballX >= canvas.width - 20 && gameState.ballY >= gameState.rightPaddleY &&
        gameState.ballY <= gameState.rightPaddleY + paddleHeight) {
        gameState.ballSpeedX = -gameState.ballSpeedX * 1.05;
        playCollisionSound();
    }

    const paddleCenter = gameState.rightPaddleY + paddleHeight / 2;
    if (paddleCenter < gameState.ballY - 10) {
        gameState.rightPaddleY += paddleSpeed * (gameState.level === 2 ? 1.5 : 1);
    } else if (paddleCenter > gameState.ballY + 10) {
        gameState.rightPaddleY -= paddleSpeed * (gameState.level === 2 ? 1.5 : 1);
    }

    if (gameState.ballX < 0) {
        gameState.rightScore++;
        resetBall();
        checkGameOver();
    } else if (gameState.ballX > canvas.width) {
        gameState.leftScore++;
        resetBall();
        checkGameOver();
    }

    if ((gameState.leftScore + gameState.rightScore) >= 5 && gameState.level === 1) {
        gameState.level = 2;
        gameState.ballSpeedX = gameState.ballSpeedX > 0 ? 6 : -6;
        gameState.ballSpeedY = gameState.ballSpeedY > 0 ? 3 : -3;
    }
}

function resetBall() {
    gameState.ballX = canvas.width / 2;
    gameState.ballY = canvas.height / 2;
    gameState.ballSpeedX = gameState.ballSpeedX > 0 ? -4 : 4;
    gameState.ballSpeedY = Math.random() > 0.5 ? 2 : -2;
}

function checkGameOver() {
    if (gameState.leftScore >= 10 || gameState.rightScore >= 10) {
        gameState.gameOver = true;
        showGameOver();
    }
}

function showGameOver() {
    canvas.style.display = 'none';
    scoreDisplay.style.display = 'none';

    gameOverDisplay.style.display = 'block';
    gameOverDisplay.innerHTML = `
        <h1>¡Juego Terminado!</h1>
        <p>Puntuación final: Jugador ${gameState.leftScore} - CPU ${gameState.rightScore}</p>
        <h2>Felicitaciones ${gameState.playerName}</h2>
        <button onclick="location.reload()">Jugar de nuevo</button>
    `;

    backgroundMusic.pause();
}

function playCollisionSound() {
    collisionSound.currentTime = 0;
    collisionSound.play();
}

document.addEventListener('keydown', function (e) {
    switch (e.key) {
        case 'w':
            if (gameState.leftPaddleY > 0) gameState.leftPaddleY -= paddleSpeed;
            break;
        case 's':
            if (gameState.leftPaddleY < canvas.height - paddleHeight) gameState.leftPaddleY += paddleSpeed;
            break;
        case 'ArrowUp':
            if (gameState.rightPaddleY > 0) gameState.rightPaddleY -= paddleSpeed;
            break;
        case 'ArrowDown':
            if (gameState.rightPaddleY < canvas.height - paddleHeight) gameState.rightPaddleY += paddleSpeed;
            break;
    }
});

function gameLoop() {
    if (!gameState.gameOver) {
        draw();
        update();
        requestAnimationFrame(gameLoop);
    }
}

startButton.addEventListener('click', function () {
    cover.style.display = 'none';
    canvas.style.display = 'block';
    scoreDisplay.style.display = 'block';
    backgroundMusic.play();
    gameLoop();
});