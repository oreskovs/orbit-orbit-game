export let obstacles = [];

export function clearObstacles() {
  obstacles.length = 0;
}

export function spawnObstacle(playerAngle, minAngleDistance) {
  let spawnAngle = playerAngle + Math.PI + Math.random() * Math.PI * 0.5;
  let isOuter = Math.random() > 0.5;

  for (let obs of obstacles) {
    let angleDiff = Math.abs(obs.angle - spawnAngle);
    if (obs.isOuter !== isOuter && angleDiff < minAngleDistance) {
      return; // Прескокни ако е блокирано
    }
  }

  obstacles.push({
    angle: spawnAngle,
    isOuter: isOuter,
    size: 10,
  });
}

export function drawSpike(ctx, x, y, angle, isOuter, size) {
  ctx.save();
  ctx.translate(x, y);
  let rotationAngle = isOuter ? angle + Math.PI : angle;
  ctx.rotate(rotationAngle);
  ctx.fillStyle = "#ff4a5a";
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ff4a5a";
  ctx.beginPath();
  ctx.moveTo(size * 1.5, 0);
  ctx.lineTo(-size, -size);
  ctx.lineTo(-size, size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
