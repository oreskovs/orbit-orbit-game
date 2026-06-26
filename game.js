import { playJumpSound, playExplosionSound } from "./audio.js";
import {
  createExplosion,
  updateAndDrawParticles,
  clearParticles,
} from "./particles.js";
import {
  obstacles,
  spawnObstacle,
  drawSpike,
  clearObstacles,
} from "./obstacles.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const highScoreElement = document.getElementById("highScore");
const lastScoreElement = document.getElementById("lastScore");

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const orbitRadius = 120;
const laneDistance = 20;

const BASE_PLAYER_SPEED = 0.04;
const BASE_SPAWN_INTERVAL = 100;
const SPEED_INCREMENT = 0.002;
const SPAWN_DECREMENT = 3;

let score = 0;
let highScore = localStorage.getItem("orbit_high_score")
  ? parseInt(localStorage.getItem("orbit_high_score"))
  : 0;
highScoreElement.innerText = highScore;

let lastScore = localStorage.getItem("orbit_last_score")
  ? parseInt(localStorage.getItem("orbit_last_score"))
  : 0;
lastScoreElement.innerText = lastScore;

let isGameOver = false;
let lastAngle = 0;
let obstacleSpawnTimer = 0;
let currentSpawnInterval = BASE_SPAWN_INTERVAL;

let player = {
  angle: 0,
  speed: BASE_PLAYER_SPEED,
  size: 10,
  isOuter: true,
  currentRadius: orbitRadius + laneDistance,
};

function switchLane() {
  if (isGameOver) {
    resetGame();
    return;
  }

  playJumpSound();
  let playerX = centerX + Math.cos(player.angle) * player.currentRadius;
  let playerY = centerY + Math.sin(player.angle) * player.currentRadius;
  createExplosion(playerX, playerY, "#00ffcc", 8);

  player.isOuter = !player.isOuter;
  player.currentRadius = player.isOuter
    ? orbitRadius + laneDistance
    : orbitRadius - laneDistance;
}

window.addEventListener("click", switchLane);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") switchLane();
});

function resetGame() {
  score = 0;
  clearObstacles();
  clearParticles();
  player.angle = 0;
  lastAngle = 0;
  player.speed = BASE_PLAYER_SPEED;
  currentSpawnInterval = BASE_SPAWN_INTERVAL;
  player.isOuter = true;
  player.currentRadius = orbitRadius + laneDistance;
  isGameOver = false;
  update();
}

function update() {
  if (!isGameOver) {
    player.angle += player.speed;

    // Поени и прогресија
    if (player.angle - lastAngle >= Math.PI * 2) {
      score++;
      lastAngle = player.angle;
      player.speed = Math.min(
        BASE_PLAYER_SPEED + score * SPEED_INCREMENT,
        0.08,
      );
      currentSpawnInterval = Math.max(
        BASE_SPAWN_INTERVAL - score * SPAWN_DECREMENT,
        45,
      );

      if (score > highScore) {
        highScore = score;
        highScoreElement.innerText = highScore;
        localStorage.setItem("orbit_high_score", highScore);
      }
    }

    // Спавн тајмер
    obstacleSpawnTimer++;
    if (obstacleSpawnTimer >= currentSpawnInterval) {
      spawnObstacle(player.angle, 0.7);
      obstacleSpawnTimer = 0;
    }
  }

  let playerX = centerX + Math.cos(player.angle) * player.currentRadius;
  let playerY = centerY + Math.sin(player.angle) * player.currentRadius;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Цртање орбита и центар
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(centerX, centerY, orbitRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
  ctx.fillStyle = "#2c3545";
  ctx.fill();

  // Ефекти
  updateAndDrawParticles(ctx);

  // Препреки и колизија
  obstacles.forEach((obs, index) => {
    let obsRadius = obs.isOuter
      ? orbitRadius + laneDistance
      : orbitRadius - laneDistance;
    let obsX = centerX + Math.cos(obs.angle) * obsRadius;
    let obsY = centerY + Math.sin(obs.angle) * obsRadius;

    drawSpike(ctx, obsX, obsY, obs.angle, obs.isOuter, obs.size);

    if (!isGameOver) {
      let distance = Math.hypot(playerX - obsX, playerY - obsY);
      if (
        player.isOuter === obs.isOuter &&
        distance < player.size + obs.size * 1.2
      ) {
        isGameOver = true;
        playExplosionSound();
        createExplosion(playerX, playerY, "#00ffcc", 25);
        createExplosion(obsX, obsY, "#ff4a5a", 15);

        lastScore = score;
        lastScoreElement.innerText = lastScore;
        localStorage.setItem("orbit_last_score", lastScore);
      }
    }

    if (player.angle - obs.angle > Math.PI * 2) {
      obstacles.splice(index, 1);
    }
  });

  // Играч
  if (!isGameOver) {
    ctx.beginPath();
    ctx.arc(playerX, playerY, player.size, 0, Math.PI * 2);
    ctx.fillStyle = "#00ffcc";
    ctx.fill();
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00ffcc";
  }

  // Резултат
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText(score, centerX, centerY + 10);

  if (isGameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ff4a5a";
    ctx.font = "bold 40px Segoe UI";
    ctx.fillText("GAME OVER", centerX, centerY - 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Segoe UI";
    ctx.fillText(`Score: ${score} | Best: ${highScore}`, centerX, centerY + 20);
    ctx.fillText("Click to Try Again", centerX, centerY + 60);
  } else {
    requestAnimationFrame(update);
  }
}

update();
