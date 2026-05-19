import React from 'react';
import { createRoot } from 'react-dom/client';
import { Fish, Gamepad2, RotateCcw, Trophy } from 'lucide-react';
import * as THREE from 'three';
import './styles.css';

const WORLD_WIDTH = 96;
const START_X = -43;
const FINISH_X = 42;
const GRAVITY = -34;
const MOVE_SPEED = 15;
const JUMP_SPEED = 17.5;
const POUNCE_SPEED = 24;
const FLOOR_Y = -6.4;
const PLAYER_HEIGHT = 2.4;
const PLAYER_WIDTH = 1.7;

const LEVEL = {
  platforms: [
    { x: 0, y: FLOOR_Y - 0.5, w: WORLD_WIDTH + 16, h: 1, color: 0x3c8d3b },
    { x: -31, y: -3.2, w: 9, h: 0.8, color: 0xc9722c },
    { x: -19, y: -1.0, w: 7, h: 0.8, color: 0xc9722c },
    { x: -7, y: -3.6, w: 9, h: 0.8, color: 0xc9722c },
    { x: 7, y: -1.4, w: 7, h: 0.8, color: 0xc9722c },
    { x: 19, y: -3.0, w: 8, h: 0.8, color: 0xc9722c },
    { x: 31, y: -1.0, w: 8, h: 0.8, color: 0xc9722c }
  ],
  yarn: [
    [-34, -1.6],
    [-29, -1.6],
    [-21, 0.9],
    [-17, 0.9],
    [-8, -2.0],
    [-4, -2.0],
    [6, 0.5],
    [10, 0.5],
    [18, -1.5],
    [22, -1.5],
    [30, 0.9],
    [35, 0.9],
    [40, -4.6]
  ],
  milk: [
    { x: -13, y: -5.3 },
    { x: 14, y: -5.3 },
    { x: 37, y: -5.3 }
  ],
  enemies: [
    { x: -24, y: -5.15, min: -28, max: -20, dir: 1 },
    { x: -1, y: -5.15, min: -6, max: 4, dir: -1 },
    { x: 25, y: -5.15, min: 20, max: 32, dir: 1 }
  ]
};

function makeBox(width, height, color, depth = 1) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshToonMaterial({ color });
  return new THREE.Mesh(geometry, material);
}

function makeCircle(radius, color, segments = 32) {
  const geometry = new THREE.CircleGeometry(radius, segments);
  const material = new THREE.MeshToonMaterial({ color, side: THREE.DoubleSide });
  return new THREE.Mesh(geometry, material);
}

function makeTriangle(color) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.9);
  shape.lineTo(-0.7, -0.45);
  shape.lineTo(0.7, -0.45);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape);
  const material = new THREE.MeshToonMaterial({ color, side: THREE.DoubleSide });
  return new THREE.Mesh(geometry, material);
}

function createCat() {
  const group = new THREE.Group();
  const body = makeBox(1.55, 1.25, 0xf2a23a);
  body.position.y = -0.15;
  group.add(body);

  const head = makeCircle(0.82, 0xf2a23a);
  head.position.y = 0.86;
  head.position.z = 0.08;
  group.add(head);

  const leftEar = makeTriangle(0xf2a23a);
  leftEar.position.set(-0.46, 1.48, 0.08);
  leftEar.rotation.z = 0.35;
  leftEar.scale.set(0.52, 0.52, 1);
  group.add(leftEar);

  const rightEar = makeTriangle(0xf2a23a);
  rightEar.position.set(0.46, 1.48, 0.08);
  rightEar.rotation.z = -0.35;
  rightEar.scale.set(0.52, 0.52, 1);
  group.add(rightEar);

  const eyeL = makeCircle(0.08, 0x18202a, 16);
  eyeL.position.set(-0.28, 1.02, 0.16);
  group.add(eyeL);
  const eyeR = makeCircle(0.08, 0x18202a, 16);
  eyeR.position.set(0.28, 1.02, 0.16);
  group.add(eyeR);

  const nose = makeTriangle(0xd84f38);
  nose.position.set(0, 0.78, 0.18);
  nose.rotation.z = Math.PI;
  nose.scale.set(0.16, 0.16, 1);
  group.add(nose);

  const tail = makeBox(0.38, 1.55, 0xf2a23a, 0.8);
  tail.position.set(0.9, 0.08, -0.02);
  tail.rotation.z = -0.55;
  group.add(tail);

  const pawL = makeBox(0.48, 0.32, 0xf6c373);
  pawL.position.set(-0.42, -0.88, 0.1);
  group.add(pawL);
  const pawR = makeBox(0.48, 0.32, 0xf6c373);
  pawR.position.set(0.42, -0.88, 0.1);
  group.add(pawR);

  return group;
}

function createYarn() {
  const group = new THREE.Group();
  const ball = makeCircle(0.42, 0xe85f83, 32);
  ball.position.z = 0.1;
  group.add(ball);

  const wrapA = makeBox(0.78, 0.06, 0xffd1dc, 0.08);
  wrapA.position.z = 0.16;
  wrapA.rotation.z = 0.7;
  group.add(wrapA);

  const wrapB = makeBox(0.78, 0.06, 0xffd1dc, 0.08);
  wrapB.position.z = 0.16;
  wrapB.rotation.z = -0.7;
  group.add(wrapB);

  return group;
}

function createEnemy() {
  const group = new THREE.Group();
  const body = makeCircle(0.7, 0x6d4c41);
  group.add(body);

  const shell = makeBox(1.2, 0.42, 0x4f8a10);
  shell.position.set(0, 0.22, 0.1);
  group.add(shell);

  const eyeL = makeCircle(0.07, 0xffffff, 12);
  eyeL.position.set(-0.23, 0.16, 0.2);
  group.add(eyeL);
  const eyeR = makeCircle(0.07, 0xffffff, 12);
  eyeR.position.set(0.23, 0.16, 0.2);
  group.add(eyeR);

  return group;
}

function createMilk() {
  const group = new THREE.Group();
  const carton = makeBox(0.7, 0.95, 0xf8fafc, 0.45);
  group.add(carton);

  const cap = makeBox(0.55, 0.3, 0xd84f38, 0.45);
  cap.position.y = 0.6;
  group.add(cap);

  return group;
}

function createFishFlag() {
  const group = new THREE.Group();
  const pole = makeBox(0.16, 6.2, 0x7c4a20, 0.16);
  pole.position.y = -2.5;
  group.add(pole);

  const fish = makeCircle(0.7, 0xfbbf24, 32);
  fish.position.set(0.78, 0.65, 0.1);
  fish.scale.x = 1.55;
  group.add(fish);

  const tail = makeTriangle(0xf59e0b);
  tail.position.set(1.9, 0.65, 0.1);
  tail.rotation.z = Math.PI / 2;
  tail.scale.set(0.48, 0.48, 1);
  group.add(tail);

  return group;
}

function rectsOverlap(a, b) {
  return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
}

function createInitialState() {
  return {
    player: {
      x: START_X,
      y: FLOOR_Y + PLAYER_HEIGHT / 2,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      invincible: 0
    },
    cameraX: START_X + 8,
    yarn: LEVEL.yarn.map(([x, y], index) => ({ id: index, x, y, collected: false })),
    milk: LEVEL.milk.map((item, index) => ({ ...item, id: index, collected: false })),
    enemies: LEVEL.enemies.map((enemy, index) => ({ ...enemy, id: index, defeated: false })),
    score: 0,
    lives: 3,
    status: 'playing',
    elapsed: 0,
    pounceCooldown: 0
  };
}

function App() {
  const mountRef = React.useRef(null);
  const gameRef = React.useRef(createInitialState());
  const inputRef = React.useRef({ left: false, right: false, jump: false, pounce: false });
  const meshesRef = React.useRef(null);
  const [hud, setHud] = React.useState({ score: 0, lives: 3, yarn: 0, totalYarn: LEVEL.yarn.length, status: 'playing' });

  React.useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x60a5fa);

    const camera = new THREE.OrthographicCamera(-12, 12, 7, -7, 0.1, 100);
    camera.position.set(0, 0, 20);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 2.8);
    light.position.set(4, 6, 8);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 1.8));

    const background = new THREE.Group();
    for (let i = -4; i <= 4; i += 1) {
      const hill = makeCircle(6.5, i % 2 === 0 ? 0x4ade80 : 0x22c55e, 32);
      hill.position.set(i * 14, FLOOR_Y + 0.1, -5);
      hill.scale.y = 0.42;
      background.add(hill);
    }
    for (let i = -5; i <= 5; i += 1) {
      const cloud = makeCircle(1.1, 0xf8fafc, 24);
      cloud.position.set(i * 12 + 2, 4.8 + (i % 2) * 0.7, -6);
      cloud.scale.x = 1.8;
      background.add(cloud);
    }
    scene.add(background);

    const platforms = LEVEL.platforms.map((platform) => {
      const mesh = makeBox(platform.w, platform.h, platform.color);
      mesh.position.set(platform.x, platform.y, 0);
      scene.add(mesh);
      return { ...platform, mesh };
    });

    const player = createCat();
    scene.add(player);

    const yarnMeshes = gameRef.current.yarn.map((item) => {
      const mesh = createYarn();
      mesh.position.set(item.x, item.y, 0.3);
      scene.add(mesh);
      return mesh;
    });

    const milkMeshes = gameRef.current.milk.map((item) => {
      const mesh = createMilk();
      mesh.position.set(item.x, item.y, 0.2);
      scene.add(mesh);
      return mesh;
    });

    const enemyMeshes = gameRef.current.enemies.map((enemy) => {
      const mesh = createEnemy();
      mesh.position.set(enemy.x, enemy.y, 0.2);
      scene.add(mesh);
      return mesh;
    });

    const flag = createFishFlag();
    flag.position.set(FINISH_X, FLOOR_Y + 3.6, 0.2);
    scene.add(flag);

    meshesRef.current = { camera, renderer, scene, background, platforms, player, yarnMeshes, milkMeshes, enemyMeshes, flag };

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      renderer.setSize(width, height);
      const aspect = width / height;
      const viewHeight = 14;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.left = (-viewHeight * aspect) / 2;
      camera.right = (viewHeight * aspect) / 2;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let animationFrame = 0;
    let last = performance.now();
    let hudTimer = 0;

    const loop = (now) => {
      const delta = Math.min((now - last) / 1000, 0.033);
      last = now;
      updateGame(delta);
      renderGame(now / 1000);
      hudTimer += delta;
      if (hudTimer > 0.12) {
        hudTimer = 0;
        const state = gameRef.current;
        setHud({
          score: state.score,
          lives: state.lives,
          yarn: state.yarn.filter((item) => item.collected).length,
          totalYarn: state.yarn.length,
          status: state.status
        });
      }
      animationFrame = requestAnimationFrame(loop);
    };
    animationFrame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  React.useEffect(() => {
    const down = (event) => {
      if (event.repeat) return;
      if (['ArrowLeft', 'a', 'A'].includes(event.key)) inputRef.current.left = true;
      if (['ArrowRight', 'd', 'D'].includes(event.key)) inputRef.current.right = true;
      if (['ArrowUp', 'w', 'W', ' '].includes(event.key)) inputRef.current.jump = true;
      if (event.key === 'Shift') inputRef.current.pounce = true;
      if (event.key === 'Enter' && gameRef.current.status !== 'playing') resetGame();
    };
    const up = (event) => {
      if (['ArrowLeft', 'a', 'A'].includes(event.key)) inputRef.current.left = false;
      if (['ArrowRight', 'd', 'D'].includes(event.key)) inputRef.current.right = false;
      if (['ArrowUp', 'w', 'W', ' '].includes(event.key)) inputRef.current.jump = false;
      if (event.key === 'Shift') inputRef.current.pounce = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  function resetGame() {
    gameRef.current = createInitialState();
    const meshes = meshesRef.current;
    if (!meshes) return;
    meshes.yarnMeshes.forEach((mesh) => {
      mesh.visible = true;
    });
    meshes.milkMeshes.forEach((mesh) => {
      mesh.visible = true;
    });
    meshes.enemyMeshes.forEach((mesh) => {
      mesh.visible = true;
    });
  }

  function updateGame(delta) {
    const state = gameRef.current;
    if (state.status !== 'playing') return;

    state.elapsed += delta;
    state.pounceCooldown = Math.max(0, state.pounceCooldown - delta);
    const input = inputRef.current;
    const player = state.player;

    let horizontal = 0;
    if (input.left) horizontal -= 1;
    if (input.right) horizontal += 1;
    player.vx = horizontal * MOVE_SPEED;
    if (horizontal !== 0) player.facing = horizontal;

    if (input.jump && player.grounded) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
    }

    if (input.pounce && state.pounceCooldown <= 0) {
      player.vx = player.facing * POUNCE_SPEED;
      player.vy = Math.max(player.vy, 4);
      state.pounceCooldown = 0.55;
    }

    player.vy += GRAVITY * delta;
    const previousY = player.y;
    player.x += player.vx * delta;
    player.y += player.vy * delta;
    player.x = Math.max(START_X - 4, Math.min(FINISH_X + 4, player.x));
    player.grounded = false;

    for (const platform of LEVEL.platforms) {
      const top = platform.y + platform.h / 2;
      const wasAbove = previousY - PLAYER_HEIGHT / 2 >= top - 0.05;
      const withinX = Math.abs(player.x - platform.x) < platform.w / 2 + PLAYER_WIDTH / 2;
      const fallingThrough = player.y - PLAYER_HEIGHT / 2 <= top && player.vy <= 0;
      if (wasAbove && withinX && fallingThrough) {
        player.y = top + PLAYER_HEIGHT / 2;
        player.vy = 0;
        player.grounded = true;
      }
    }

    if (player.y < FLOOR_Y - 5) {
      loseLife();
      return;
    }

    const playerRect = { x: player.x, y: player.y, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };

    state.yarn.forEach((item) => {
      if (!item.collected && rectsOverlap(playerRect, { x: item.x, y: item.y, w: 0.9, h: 0.9 })) {
        item.collected = true;
        state.score += 100;
      }
    });

    state.milk.forEach((item) => {
      if (!item.collected && rectsOverlap(playerRect, { x: item.x, y: item.y, w: 0.9, h: 1.1 })) {
        item.collected = true;
        state.lives = Math.min(5, state.lives + 1);
        state.score += 250;
      }
    });

    state.enemies.forEach((enemy) => {
      if (enemy.defeated) return;
      enemy.x += enemy.dir * 4.2 * delta;
      if (enemy.x < enemy.min || enemy.x > enemy.max) enemy.dir *= -1;

      const enemyRect = { x: enemy.x, y: enemy.y, w: 1.4, h: 1.2 };
      if (rectsOverlap(playerRect, enemyRect)) {
        const stomping = player.vy < 0 && player.y > enemy.y + 0.45;
        if (stomping || state.pounceCooldown > 0.25) {
          enemy.defeated = true;
          player.vy = JUMP_SPEED * 0.65;
          state.score += 300;
        } else if (player.invincible <= 0) {
          loseLife();
        }
      }
    });

    player.invincible = Math.max(0, player.invincible - delta);

    if (player.x >= FINISH_X) {
      state.score += Math.round(Math.max(0, 120 - state.elapsed) * 10);
      state.status = 'won';
    }

    state.cameraX += (player.x + 4 - state.cameraX) * Math.min(1, delta * 4.5);
    state.cameraX = Math.max(START_X + 8, Math.min(FINISH_X - 8, state.cameraX));
  }

  function loseLife() {
    const state = gameRef.current;
    state.lives -= 1;
    if (state.lives <= 0) {
      state.status = 'lost';
      return;
    }
    state.player.x = Math.max(START_X, state.cameraX - 6);
    state.player.y = FLOOR_Y + PLAYER_HEIGHT / 2;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.invincible = 1.2;
  }

  function renderGame(time) {
    const state = gameRef.current;
    const meshes = meshesRef.current;
    if (!meshes) return;

    meshes.camera.position.x = state.cameraX;
    meshes.background.position.x = state.cameraX * 0.26;

    meshes.player.position.set(state.player.x, state.player.y - 0.1 + Math.sin(time * 10) * (state.player.grounded ? 0.04 : 0), 1);
    meshes.player.scale.x = state.player.facing;
    meshes.player.rotation.z = Math.sin(time * 7) * (Math.abs(state.player.vx) > 0.1 && state.player.grounded ? 0.04 : 0);
    meshes.player.visible = state.player.invincible <= 0 || Math.floor(time * 18) % 2 === 0;

    meshes.yarnMeshes.forEach((mesh, index) => {
      const item = state.yarn[index];
      mesh.visible = !item.collected;
      mesh.rotation.z += 0.04;
      mesh.position.y = item.y + Math.sin(time * 4 + index) * 0.12;
    });

    meshes.milkMeshes.forEach((mesh, index) => {
      const item = state.milk[index];
      mesh.visible = !item.collected;
      mesh.rotation.z = Math.sin(time * 3 + index) * 0.08;
    });

    meshes.enemyMeshes.forEach((mesh, index) => {
      const enemy = state.enemies[index];
      mesh.visible = !enemy.defeated;
      mesh.position.x = enemy.x;
      mesh.scale.x = enemy.dir;
    });

    meshes.flag.rotation.z = Math.sin(time * 2) * 0.03;
    meshes.renderer.render(meshes.scene, meshes.camera);
  }

  const overlayTitle = hud.status === 'won' ? 'Fish flag captured' : hud.status === 'lost' ? 'Nap time' : '';

  return (
    <div className="app-shell">
      <section className="game-surface" aria-label="Catnip Dash game">
        <div className="hud" aria-label="Game status">
          <span><Fish size={18} /> {hud.yarn}/{hud.totalYarn}</span>
          <span><Trophy size={18} /> {hud.score}</span>
          <span className="lives">Lives {hud.lives}</span>
        </div>
        <div ref={mountRef} className="three-stage" />
        {hud.status !== 'playing' && (
          <div className="state-overlay">
            <h1>{overlayTitle}</h1>
            <p>{hud.status === 'won' ? 'The alley is yours.' : 'The alley got the better of you.'}</p>
            <button type="button" onClick={resetGame}>
              <RotateCcw size={18} />
              Restart
            </button>
          </div>
        )}
      </section>
      <aside className="control-panel" aria-label="Controls">
        <div>
          <p className="eyebrow"><Gamepad2 size={16} /> Catnip Dash</p>
          <h1>Run, jump, pounce.</h1>
          <p>
            Collect yarn, sip milk for extra lives, stomp shell bugs, and reach the fish flag.
          </p>
        </div>
        <div className="controls-grid">
          <span>Move</span>
          <kbd>A</kbd>
          <kbd>D</kbd>
          <span>Jump</span>
          <kbd>W</kbd>
          <kbd>Space</kbd>
          <span>Pounce</span>
          <kbd>Shift</kbd>
        </div>
      </aside>
    </div>
  );
}

export default App;
