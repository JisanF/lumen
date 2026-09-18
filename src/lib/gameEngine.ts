export interface Vec2 {
  x: number;
  y: number;
}

export interface Orb {
  x: number;
  y: number;
  radius: number;
  glow: number;
  collected: boolean;
  pulse: number;
  hue: number;
}

export interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  rotationSpeed: number;
  type: 'spike' | 'web' | 'thorn';
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  hue: number;
}

export interface FireflyTrail {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

export interface GameState {
  status: 'menu' | 'playing' | 'gameover';
  score: number;
  level: number;
  orbsCollected: number;
  fireflyX: number;
  fireflyY: number;
  fireflyVX: number;
  fireflyVY: number;
  orbs: Orb[];
  obstacles: Obstacle[];
  particles: Particle[];
  trail: FireflyTrail[];
  scrollSpeed: number;
  time: number;
  spawnTimer: number;
  obstacleTimer: number;
  invulnerable: number;
  cameraShake: number;
  width: number;
  height: number;
}

export function createGameState(width: number, height: number): GameState {
  return {
    status: 'menu',
    score: 0,
    level: 1,
    orbsCollected: 0,
    fireflyX: width * 0.25,
    fireflyY: height * 0.5,
    fireflyVX: 0,
    fireflyVY: 0,
    orbs: [],
    obstacles: [],
    particles: [],
    trail: [],
    scrollSpeed: 2,
    time: 0,
    spawnTimer: 0,
    obstacleTimer: 60,
    invulnerable: 0,
    cameraShake: 0,
    width,
    height,
  };
}

export function resetGame(state: GameState): void {
  state.status = 'playing';
  state.score = 0;
  state.level = 1;
  state.orbsCollected = 0;
  state.fireflyX = state.width * 0.25;
  state.fireflyY = state.height * 0.5;
  state.fireflyVX = 0;
  state.fireflyVY = 0;
  state.orbs = [];
  state.obstacles = [];
  state.particles = [];
  state.trail = [];
  state.scrollSpeed = 2;
  state.time = 0;
  state.spawnTimer = 0;
  state.obstacleTimer = 60;
  state.invulnerable = 60;
  state.cameraShake = 0;
}

function spawnOrb(state: GameState): void {
  const y = 60 + Math.random() * (state.height - 120);
  state.orbs.push({
    x: state.width + 30,
    y,
    radius: 8 + Math.random() * 4,
    glow: 0,
    collected: false,
    pulse: Math.random() * Math.PI * 2,
    hue: 40 + Math.random() * 20,
  });
}

function spawnObstacle(state: GameState): void {
  const types: Obstacle['type'][] = ['spike', 'web', 'thorn'];
  const type = types[Math.floor(Math.random() * types.length)];
  const y = 40 + Math.random() * (state.height - 120);
  const size = 30 + Math.random() * 30;

  state.obstacles.push({
    x: state.width + 50,
    y,
    width: size,
    height: size,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.04,
    type,
  });
}

function emitParticles(
  state: GameState,
  x: number,
  y: number,
  count: number,
  hue: number,
  speed = 3
): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const s = Math.random() * speed;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * s,
      vy: Math.sin(angle) * s,
      life: 1,
      maxLife: 0.5 + Math.random() * 0.5,
      radius: 2 + Math.random() * 3,
      hue: hue + (Math.random() - 0.5) * 20,
    });
  }
}

function checkCollision(
  fx: number,
  fy: number,
  fr: number,
  ox: number,
  oy: number,
  ow: number,
  oh: number
): boolean {
  const closestX = Math.max(ox - ow / 2, Math.min(fx, ox + ow / 2));
  const closestY = Math.max(oy - oh / 2, Math.min(fy, oy + oh / 2));
  const dx = fx - closestX;
  const dy = fy - closestY;
  return dx * dx + dy * dy < fr * fr;
}

export function updateGame(
  state: GameState,
  dt: number,
  inputY: number | null,
  inputActive: boolean
): void {
  if (state.status !== 'playing') return;

  state.time += dt;

  // Difficulty scaling
  const targetSpeed = 2 + state.level * 0.4;
  state.scrollSpeed += (targetSpeed - state.scrollSpeed) * 0.02;

  // Firefly physics
  const gravity = 0.35;
  const liftStrength = 0.55;

  if (inputActive && inputY !== null) {
    // Touch/mouse position mode
    const dy = inputY - state.fireflyY;
    state.fireflyVY += dy * 0.08;
  } else if (inputActive) {
    state.fireflyVY -= liftStrength;
  } else {
    state.fireflyVY += gravity;
  }

  // Damping
  state.fireflyVY *= 0.94;
  state.fireflyVY = Math.max(-8, Math.min(8, state.fireflyVY));
  state.fireflyY += state.fireflyVY;

  // Boundaries
  if (state.fireflyY < 20) {
    state.fireflyY = 20;
    state.fireflyVY = 0;
  }
  if (state.fireflyY > state.height - 20) {
    state.fireflyY = state.height - 20;
    state.fireflyVY = 0;
  }

  // Trail
  state.trail.push({
    x: state.fireflyX,
    y: state.fireflyY,
    life: 1,
    maxLife: 0.6,
    radius: 6,
  });
  if (state.trail.length > 30) state.trail.shift();
  for (const t of state.trail) {
    t.life -= dt / t.maxLife;
  }
  state.trail = state.trail.filter((t) => t.life > 0);

  // Spawn orbs
  state.spawnTimer -= 1;
  if (state.spawnTimer <= 0) {
    spawnOrb(state);
    state.spawnTimer = 40 + Math.random() * 30;
  }

  // Spawn obstacles
  state.obstacleTimer -= 1;
  if (state.obstacleTimer <= 0) {
    spawnObstacle(state);
    state.obstacleTimer = Math.max(35, 90 - state.level * 5);
  }

  // Update orbs
  for (const orb of state.orbs) {
    orb.x -= state.scrollSpeed;
    orb.pulse += 0.05;
    orb.glow = 0.6 + Math.sin(orb.pulse) * 0.4;

    if (!orb.collected) {
      const dx = orb.x - state.fireflyX;
      const dy = orb.y - state.fireflyY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < orb.radius + 14) {
        orb.collected = true;
        state.orbsCollected++;
        state.score += 10 * state.level;
        emitParticles(state, orb.x, orb.y, 12, orb.hue, 4);
      }
    }
  }
  state.orbs = state.orbs.filter((o) => o.x > -30 && !o.collected);

  // Update obstacles
  for (const obs of state.obstacles) {
    obs.x -= state.scrollSpeed;
    obs.rotation += obs.rotationSpeed;

    if (state.invulnerable <= 0) {
      if (
        checkCollision(
          state.fireflyX,
          state.fireflyY,
          12,
          obs.x,
          obs.y,
          obs.width * 0.7,
          obs.height * 0.7
        )
      ) {
        state.status = 'gameover';
        state.cameraShake = 20;
        emitParticles(state, state.fireflyX, state.fireflyY, 30, 50, 6);
      }
    }
  }
  state.obstacles = state.obstacles.filter((o) => o.x > -60);

  // Update particles
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt / p.maxLife;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  // Score over time
  state.score += Math.floor(state.scrollSpeed * dt * 10);

  // Level up
  const newLevel = 1 + Math.floor(state.score / 500);
  if (newLevel > state.level) {
    state.level = newLevel;
  }

  if (state.invulnerable > 0) state.invulnerable--;
  if (state.cameraShake > 0) state.cameraShake *= 0.9;
}
