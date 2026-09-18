import type { GameState } from './gameEngine';

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState
): void {
  const { width, height } = state;

  // Camera shake
  const shakeX = state.cameraShake > 0.5 ? (Math.random() - 0.5) * state.cameraShake : 0;
  const shakeY = state.cameraShake > 0.5 ? (Math.random() - 0.5) * state.cameraShake : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Background — deep night forest gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0a0e1a');
  bgGrad.addColorStop(0.5, '#0d1526');
  bgGrad.addColorStop(1, '#080a14');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(-shakeX, -shakeY, width, height);

  // Distant stars / fireflies in background
  const time = state.time;
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 137 + time * 5) % (width + 100)) - 50;
    const sy = (i * 73) % height;
    const twinkle = 0.3 + Math.sin(time * 2 + i) * 0.3;
    ctx.fillStyle = `rgba(255, 240, 180, ${twinkle * 0.3})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parallax tree silhouettes — far layer
  ctx.fillStyle = 'rgba(8, 12, 22, 0.8)';
  for (let i = 0; i < 6; i++) {
    const tx = ((i * 200 + time * 15) % (width + 200)) - 100;
    const ty = height;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 50, ty - 120);
    ctx.lineTo(tx + 100, ty);
    ctx.closePath();
    ctx.fill();
  }

  // Parallax tree silhouettes — near layer
  ctx.fillStyle = 'rgba(4, 6, 12, 0.9)';
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 280 + time * 40) % (width + 300)) - 150;
    const ty = height;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 70, ty - 180);
    ctx.lineTo(tx + 140, ty);
    ctx.closePath();
    ctx.fill();
  }

  // Orbs (light orbs)
  for (const orb of state.orbs) {
    if (orb.collected) continue;
    const glowR = orb.radius + orb.glow * 20;

    // Outer glow
    const glowGrad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, glowR);
    glowGrad.addColorStop(0, `hsla(${orb.hue}, 100%, 70%, ${0.5 * orb.glow})`);
    glowGrad.addColorStop(0.4, `hsla(${orb.hue}, 100%, 60%, ${0.2 * orb.glow})`);
    glowGrad.addColorStop(1, `hsla(${orb.hue}, 100%, 50%, 0)`);
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Core
    ctx.fillStyle = `hsl(${orb.hue}, 100%, 85%)`;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Obstacles
  for (const obs of state.obstacles) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    ctx.rotate(obs.rotation);

    if (obs.type === 'spike') {
      ctx.fillStyle = 'rgba(180, 50, 50, 0.85)';
      ctx.strokeStyle = 'rgba(255, 80, 80, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -obs.height / 2);
      ctx.lineTo(obs.width / 2, obs.height / 2);
      ctx.lineTo(-obs.width / 2, obs.height / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (obs.type === 'web') {
      ctx.strokeStyle = 'rgba(200, 200, 210, 0.5)';
      ctx.lineWidth = 1.5;
      const r = obs.width / 2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const rr = (r * ring) / 3;
          const x = Math.cos(a) * rr;
          const y = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else {
      // thorn — jagged star
      ctx.fillStyle = 'rgba(120, 60, 40, 0.85)';
      ctx.strokeStyle = 'rgba(180, 100, 60, 0.6)';
      ctx.lineWidth = 2;
      const points = 8;
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const a = (i / (points * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? obs.width / 2 : obs.width / 4;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // Firefly trail
  for (const t of state.trail) {
    const alpha = t.life * 0.4;
    const r = t.radius * t.life;
    const grad = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, r * 3);
    grad.addColorStop(0, `rgba(255, 230, 100, ${alpha})`);
    grad.addColorStop(1, 'rgba(255, 200, 50, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Firefly
  const fx = state.fireflyX;
  const fy = state.fireflyY;
  const flicker = 0.8 + Math.sin(state.time * 8) * 0.2;
  const invFlicker = state.invulnerable > 0 ? (Math.sin(state.time * 20) > 0 ? 0.3 : 1) : 1;

  // Big glow
  const bigGlow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 50 * flicker * invFlicker);
  bigGlow.addColorStop(0, `rgba(255, 240, 120, ${0.4 * flicker * invFlicker})`);
  bigGlow.addColorStop(0.3, `rgba(255, 220, 80, ${0.2 * flicker * invFlicker})`);
  bigGlow.addColorStop(1, 'rgba(255, 200, 50, 0)');
  ctx.fillStyle = bigGlow;
  ctx.beginPath();
  ctx.arc(fx, fy, 50 * flicker * invFlicker, 0, Math.PI * 2);
  ctx.fill();

  // Core
  ctx.fillStyle = `rgba(255, 250, 200, ${flicker * invFlicker})`;
  ctx.beginPath();
  ctx.arc(fx, fy, 6 * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Bright center
  ctx.fillStyle = `rgba(255, 255, 255, ${flicker * invFlicker})`;
  ctx.beginPath();
  ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Particles
  for (const p of state.particles) {
    const alpha = p.life;
    ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
