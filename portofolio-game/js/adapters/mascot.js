import * as THREE from "three";

const PALETTE = {
  body: 0xffd45c,
  belly: 0xfff4cf,
  ear: 0xff7a6b,
  cheek: 0xff7a6b,
  eye: 0x332b5c,
  white: 0xffffff,
  scarf: 0x8ee3b5,
  bag: 0xff7a6b,
};

function flatMaterial(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true });
}

function mesh(geometry, material, { cast = true, receive = false } = {}) {
  const item = new THREE.Mesh(geometry, material);
  item.castShadow = cast;
  item.receiveShadow = receive;
  return item;
}

export function createMascot() {
  const group = new THREE.Group();
  group.name = "mascot";

  const body = new THREE.Group();
  group.add(body);

  const bodyMesh = mesh(new THREE.IcosahedronGeometry(0.72, 1), flatMaterial(PALETTE.body));
  bodyMesh.scale.set(1, 0.95, 0.92);
  bodyMesh.position.y = 0.78;
  body.add(bodyMesh);

  const belly = mesh(new THREE.IcosahedronGeometry(0.46, 1), flatMaterial(PALETTE.belly));
  belly.scale.set(1, 1.05, 0.5);
  belly.position.set(0, 0.72, 0.55);
  body.add(belly);

  const head = new THREE.Group();
  head.position.set(0, 1.72, 0.05);
  body.add(head);

  const headMesh = mesh(new THREE.IcosahedronGeometry(0.62, 2), flatMaterial(PALETTE.body));
  headMesh.scale.set(1.06, 0.96, 0.98);
  head.add(headMesh);

  const earGeometry = new THREE.ConeGeometry(0.22, 0.42, 5);
  for (const side of [-1, 1]) {
    const ear = mesh(earGeometry, flatMaterial(PALETTE.body));
    ear.position.set(side * 0.42, 0.48, 0);
    ear.rotation.z = side * -0.35;
    head.add(ear);

    const inner = mesh(new THREE.ConeGeometry(0.11, 0.22, 5), flatMaterial(PALETTE.ear));
    inner.position.set(side * 0.44, 0.47, 0.06);
    inner.rotation.z = side * -0.35;
    head.add(inner);
  }

  const eyes = [];
  const eyeGeometry = new THREE.SphereGeometry(0.105, 12, 10);
  const shineGeometry = new THREE.SphereGeometry(0.035, 8, 6);
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.22, 0.08, 0.56);
    eye.add(mesh(eyeGeometry, new THREE.MeshStandardMaterial({ color: PALETTE.eye, roughness: 0.4 }), { cast: false }));
    const shine = mesh(shineGeometry, new THREE.MeshBasicMaterial({ color: PALETTE.white }), { cast: false });
    shine.position.set(0.035, 0.035, 0.085);
    eye.add(shine);
    head.add(eye);
    eyes.push(eye);
  }

  const cheekGeometry = new THREE.SphereGeometry(0.09, 8, 6);
  for (const side of [-1, 1]) {
    const cheek = mesh(cheekGeometry, flatMaterial(PALETTE.cheek), { cast: false });
    cheek.scale.set(1.25, 0.8, 0.35);
    cheek.position.set(side * 0.42, -0.1, 0.46);
    head.add(cheek);
  }

  const mouth = mesh(new THREE.TorusGeometry(0.07, 0.02, 5, 10, Math.PI), flatMaterial(PALETTE.eye), { cast: false });
  mouth.position.set(0, -0.12, 0.6);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  const scarf = mesh(new THREE.TorusGeometry(0.5, 0.095, 6, 16), flatMaterial(PALETTE.scarf));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 1.24, 0.02);
  body.add(scarf);

  const bag = mesh(new THREE.BoxGeometry(0.34, 0.32, 0.2), flatMaterial(PALETTE.bag));
  bag.position.set(0.62, 0.72, 0.18);
  bag.rotation.z = -0.15;
  body.add(bag);

  const armGeometry = new THREE.CapsuleGeometry(0.11, 0.32, 4, 8);
  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.68, 1.05, 0);
    const arm = mesh(armGeometry, flatMaterial(PALETTE.body));
    arm.position.y = -0.18;
    pivot.add(arm);
    const hand = mesh(new THREE.SphereGeometry(0.13, 8, 6), flatMaterial(PALETTE.belly));
    hand.position.y = -0.4;
    pivot.add(hand);
    pivot.rotation.z = side * 0.55;
    body.add(pivot);
    arms.push({ pivot, side });
  }

  const footGeometry = new THREE.SphereGeometry(0.2, 10, 8);
  const feet = [];
  for (const side of [-1, 1]) {
    const foot = mesh(footGeometry, flatMaterial(PALETTE.belly), { cast: true, receive: true });
    foot.scale.set(1, 0.55, 1.3);
    foot.position.set(side * 0.28, 0.1, 0.06);
    group.add(foot);
    feet.push({ foot, side });
  }

  const state = {
    walking: false,
    talking: false,
    jumpVelocity: 0,
    y: 0,
    waveTimer: 0,
    reactTimer: 0,
    blinkTimer: 1.8,
    blinkPhase: 0,
    elapsed: 0,
  };

  function wave() {
    state.waveTimer = 1.6;
  }

  function react() {
    state.reactTimer = 0.75;
    state.jumpVelocity = 4.6;
    state.waveTimer = 1.1;
  }

  function jump() {
    if (state.y <= 0.001) {
      state.jumpVelocity = 5.6;
    }
  }

  function update(delta, elapsed) {
    state.elapsed = elapsed;

    if (state.y > 0 || state.jumpVelocity > 0) {
      state.jumpVelocity -= 14 * delta;
      state.y += state.jumpVelocity * delta;
      if (state.y <= 0) {
        state.y = 0;
        state.jumpVelocity = 0;
      }
    }
    group.position.y = state.y;

    const bob = state.walking ? Math.abs(Math.sin(elapsed * 10)) * 0.07 : Math.sin(elapsed * 2.2) * 0.025;
    body.position.y = bob;
    body.rotation.z = state.walking ? Math.sin(elapsed * 10) * 0.05 : 0;

    const stride = state.walking ? Math.sin(elapsed * 10) * 0.5 : 0;
    for (const { foot, side } of feet) {
      foot.position.z = 0.06 + stride * side * 0.7;
      foot.position.y = 0.1 + Math.max(0, stride * side) * 0.16;
    }

    for (const { pivot, side } of arms) {
      const base = side * -0.55;
      if (state.waveTimer > 0) {
        pivot.rotation.z = side === 1 ? base - Math.sin(elapsed * 16) * 0.35 - 1.9 : base;
      } else {
        pivot.rotation.z = base + (state.walking ? Math.sin(elapsed * 10) * 0.35 * side : 0);
      }
      pivot.rotation.x = state.walking ? Math.sin(elapsed * 10) * 0.25 : 0;
    }

    if (state.reactTimer > 0) {
      state.reactTimer = Math.max(0, state.reactTimer - delta);
      const t = state.reactTimer / 0.75;
      head.rotation.y = Math.sin((1 - t) * Math.PI * 3) * 0.35;
      head.rotation.z = Math.sin((1 - t) * Math.PI * 2) * 0.18;
    } else {
      head.rotation.y += (0 - head.rotation.y) * Math.min(1, delta * 6);
      head.rotation.z += (0 - head.rotation.z) * Math.min(1, delta * 6);
    }

    state.waveTimer = Math.max(0, state.waveTimer - delta);
    state.blinkTimer -= delta;
    if (state.blinkTimer <= 0) {
      state.blinkPhase = 0.16;
      state.blinkTimer = 2.2 + Math.random() * 2.6;
    }
    if (state.blinkPhase > 0) {
      state.blinkPhase = Math.max(0, state.blinkPhase - delta);
    }
    const blinkScale = state.blinkPhase > 0 ? 0.12 : 1;
    for (const eye of eyes) {
      eye.scale.y += (blinkScale - eye.scale.y) * Math.min(1, delta * 22);
    }

    const squash = state.y > 0 ? 1.04 : 1;
    body.scale.set(1 / squash, squash, 1 / squash);
  }

  function dispose() {
    group.traverse((object) => {
      if (object.isMesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
  }

  return {
    group,
    update,
    wave,
    react,
    jump,
    setWalking(value) {
      state.walking = value;
    },
    dispose,
  };
}
