import * as THREE from "three";

const COLORS = {
  grass: 0x8ee3b5,
  grassDark: 0x6fcf9f,
  sand: 0xffe2a8,
  rock: 0xd9b98a,
  rockDark: 0xb98f68,
  trunk: 0xb98f68,
  leaf: 0x6fcf9f,
  leafLight: 0x8ee3b5,
  mint: 0x8ee3b5,
  sky: 0x8fd3ff,
  yellow: 0xffd45c,
  coral: 0xff7a6b,
  purple: 0x332b5c,
  cloud: 0xffffff,
};

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9,
    metalness: 0,
    flatShading: true,
    ...extra,
  });
}

function addMesh(parent, geometry, material, position, options = {}) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(position[0], position[1], position[2]);
  item.castShadow = options.cast ?? true;
  item.receiveShadow = options.receive ?? false;
  if (options.scale) item.scale.set(options.scale[0], options.scale[1], options.scale[2]);
  if (options.rotation) item.rotation.set(options.rotation[0], options.rotation[1], options.rotation[2]);
  parent.add(item);
  return item;
}

function createStarMesh() {
  const shape = new THREE.Shape();
  const points = 5;
  const outer = 0.42;
  const inner = 0.19;
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geometry.center();
  const material = new THREE.MeshStandardMaterial({
    color: COLORS.yellow,
    emissive: 0xffb300,
    emissiveIntensity: 0.35,
    roughness: 0.5,
    metalness: 0.05,
    flatShading: true,
  });
  const star = new THREE.Mesh(geometry, material);
  star.castShadow = true;
  return star;
}

function createMiniIsland(topColor, accentColor, kind) {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(2.2, 0.5, 1.1, 9), matte(topColor), [0, 0, 0]);
  addMesh(group, new THREE.ConeGeometry(1.9, 2.4, 7), matte(COLORS.rock), [0, -1.6, 0], { rotation: [0, 0.4, 0] });

  if (kind === "house") {
    addMesh(group, new THREE.BoxGeometry(1.3, 1.1, 1.2), matte(0xfff4cf), [0, 1.1, 0]);
    addMesh(group, new THREE.ConeGeometry(1.15, 1.1, 4), matte(accentColor), [0, 2.15, 0], {
      rotation: [0, Math.PI / 4, 0],
    });
    addMesh(group, new THREE.BoxGeometry(0.36, 0.6, 0.1), matte(COLORS.coral), [0, 0.85, 0.61]);
  } else if (kind === "tree") {
    addMesh(group, new THREE.CylinderGeometry(0.16, 0.22, 1.1, 6), matte(COLORS.trunk), [0, 1.1, 0]);
    addMesh(group, new THREE.IcosahedronGeometry(0.9, 1), matte(accentColor), [0, 2.1, 0]);
  } else {
    addMesh(group, new THREE.CylinderGeometry(0.5, 0.6, 0.8, 8), matte(accentColor), [-0.5, 0.95, 0]);
    addMesh(group, new THREE.ConeGeometry(0.62, 0.7, 8), matte(COLORS.coral), [-0.5, 1.65, 0]);
  }
  return group;
}

export function createWorld(scene) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  scene.fog = new THREE.Fog(0xcdeeff, 28, 70);

  const hemi = new THREE.HemisphereLight(0xfff8e6, 0x8fd3ff, 1.35);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d6, 2.5);
  sun.position.set(9, 15, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  sun.shadow.camera.left = -11;
  sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 11;
  sun.shadow.camera.bottom = -11;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xffe4b8, 0.55);
  fill.position.set(-8, 6, -6);
  scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);

  const island = new THREE.Group();
  world.add(island);

  addMesh(island, new THREE.CylinderGeometry(7, 6.2, 0.75, 16), matte(COLORS.grass), [0, -0.375, 0], {
    receive: true,
  });
  addMesh(island, new THREE.CylinderGeometry(6.25, 5.4, 0.55, 14), matte(COLORS.sand), [0, -1.02, 0], {
    receive: true,
  });
  addMesh(island, new THREE.ConeGeometry(5.4, 3.6, 9), matte(COLORS.rock), [0, -3.1, 0], {
    rotation: [0, 0.35, 0],
    cast: false,
  });

  const rockPositions = [
    [0.7, -3.3, 0.4, 1.5],
    [-1.8, -2.4, 1.2, 1.1],
    [2.1, -2.0, -0.9, 0.8],
  ];
  for (const [x, y, z, scale] of rockPositions) {
    addMesh(island, new THREE.IcosahedronGeometry(1, 0), matte(COLORS.rockDark), [x, y, z], {
      scale: [scale, scale * 0.8, scale],
      cast: false,
    });
  }

  const path = addMesh(island, new THREE.CylinderGeometry(1.55, 1.75, 0.04, 12), matte(COLORS.sand), [0, 0.03, 0.4], {
    receive: true,
    cast: false,
  });
  path.rotation.y = 0.2;

  const treeSpots = [
    [-4.5, 0, -2.6, 1.05],
    [-3.1, 0, -4.2, 0.85],
    [4.6, 0, -3.1, 0.95],
    [5.1, 0, 1.3, 0.78],
    [-5.0, 0, 1.7, 0.72],
  ];
  for (const [x, , z, scale] of treeSpots) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    addMesh(tree, new THREE.CylinderGeometry(0.16, 0.24, 1.25, 6), matte(COLORS.trunk), [0, 0.62, 0]);
    addMesh(tree, new THREE.IcosahedronGeometry(0.95, 1), matte(COLORS.leaf), [0, 1.65, 0]);
    addMesh(tree, new THREE.IcosahedronGeometry(0.62, 0), matte(COLORS.leafLight), [0.45, 2.1, 0.15]);
    island.add(tree);
  }

  const bushSpots = [
    [-2.4, 0, 4.1],
    [3.6, 0, 3.8],
    [4.3, 0, -0.4],
    [-4.4, 0, 0.2],
  ];
  for (const [x, , z] of bushSpots) {
    addMesh(island, new THREE.IcosahedronGeometry(0.5, 0), matte(COLORS.grassDark), [x, 0.3, z], {
      scale: [1.2, 0.8, 1.1],
    });
  }

  const flowerCount = 22;
  const flowerGeometry = new THREE.SphereGeometry(0.11, 6, 4);
  const flowerMaterial = matte(COLORS.coral);
  const flowers = new THREE.InstancedMesh(flowerGeometry, flowerMaterial, flowerCount);
  flowers.castShadow = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < flowerCount; i += 1) {
    const angle = (i / flowerCount) * Math.PI * 2 + i * 0.37;
    const radius = 2.3 + ((i * 37) % 34) / 10;
    dummy.position.set(Math.cos(angle) * radius, 0.14, Math.sin(angle) * radius);
    dummy.scale.setScalar(0.8 + ((i * 13) % 5) / 10);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
  }
  island.add(flowers);

  const tuftGeometry = new THREE.ConeGeometry(0.09, 0.36, 4);
  const tuftMaterial = matte(COLORS.grassDark);
  const tuftCount = 36;
  const tufts = new THREE.InstancedMesh(tuftGeometry, tuftMaterial, tuftCount);
  tufts.castShadow = false;
  for (let i = 0; i < tuftCount; i += 1) {
    const angle = (i / tuftCount) * Math.PI * 2 + i * 0.61;
    const radius = 1.8 + ((i * 29) % 40) / 10;
    dummy.position.set(Math.cos(angle) * radius, 0.16, Math.sin(angle) * radius);
    dummy.rotation.set(0, angle, ((i % 5) - 2) * 0.08);
    dummy.scale.setScalar(0.8 + (i % 4) * 0.12);
    dummy.updateMatrix();
    tufts.setMatrixAt(i, dummy.matrix);
  }
  island.add(tufts);

  const sign = new THREE.Group();
  sign.position.set(2.5, 0, -1.7);
  sign.rotation.y = -0.35;
  addMesh(sign, new THREE.CylinderGeometry(0.1, 0.13, 1.5, 6), matte(COLORS.trunk), [0, 0.75, 0]);
  const board = addMesh(sign, new THREE.BoxGeometry(1.4, 0.62, 0.14), matte(0xfff4cf), [0, 1.55, 0], {
    rotation: [0, 0, 0.06],
  });
  addMesh(sign, new THREE.BoxGeometry(0.5, 0.1, 0.18), matte(COLORS.coral), [0.35, 1.55, 0.02], {
    rotation: [0, 0, 0.06],
  });
  addMesh(sign, new THREE.BoxGeometry(0.18, 0.18, 0.18), matte(COLORS.mint), [-0.4, 1.56, 0.02]);
  const ring = addMesh(sign, new THREE.TorusGeometry(0.95, 0.055, 6, 24), matte(COLORS.yellow, { emissive: 0xffb300, emissiveIntensity: 0.25 }), [0, 0.1, 0], {
    rotation: [Math.PI / 2, 0, 0],
    cast: false,
  });
  island.add(sign);

  const starSpots = [
    { id: "star-awal-1", position: [-3.4, 1.55, 1.2] },
    { id: "star-awal-2", position: [0.6, 1.75, 3.4] },
    { id: "star-awal-3", position: [3.9, 1.5, 0.9] },
  ];
  const stars = starSpots.map((spot, index) => {
    const group = new THREE.Group();
    group.position.set(spot.position[0], spot.position[1], spot.position[2]);
    const star = createStarMesh();
    star.rotation.z = index * 0.4;
    group.add(star);
    island.add(group);
    return {
      id: spot.id,
      group,
      mesh: star,
      baseY: spot.position[1],
      collected: false,
      collectTimer: 0,
    };
  });

  const cloudCount = 36;
  const cloudGeometry = new THREE.IcosahedronGeometry(1, 1);
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.cloud,
    roughness: 1,
    flatShading: true,
    transparent: true,
    opacity: 0.96,
  });
  const cloudPuffs = new THREE.InstancedMesh(cloudGeometry, cloudMaterial, cloudCount);
  cloudPuffs.castShadow = false;
  cloudPuffs.receiveShadow = false;
  const cloudData = [];
  for (let i = 0; i < cloudCount; i += 1) {
    const cluster = Math.floor(i / 3);
    const angle = (cluster / (cloudCount / 3)) * Math.PI * 2 + (i % 3) * 0.12;
    const radius = 16 + ((cluster * 7) % 20);
    const spread = (i % 3) * 1.2 - 1.2;
    cloudData.push({
      x: Math.cos(angle) * radius + spread,
      y: 5 + ((cluster * 5) % 10),
      z: Math.sin(angle) * radius + spread * 0.4,
      scaleX: 1.5 + ((cluster * 3) % 4) * 0.35,
      scaleY: 0.8 + ((cluster * 2) % 3) * 0.2,
      scaleZ: 1.1 + ((cluster * 5) % 3) * 0.25,
      speed: 0.15 + (cluster % 4) * 0.05,
    });
  }
  world.add(cloudPuffs);

  const neighborA = createMiniIsland(COLORS.grass, COLORS.coral, "house");
  neighborA.position.set(-15, 3.2, -12);
  neighborA.scale.setScalar(1.3);
  world.add(neighborA);

  const neighborB = createMiniIsland(0xffe2a8, COLORS.yellow, "tree");
  neighborB.position.set(15, 5.2, -15);
  neighborB.scale.setScalar(1.1);
  world.add(neighborB);

  const neighborC = createMiniIsland(0xc9e8ff, COLORS.coral, "tower");
  neighborC.position.set(17, 1.8, 9);
  neighborC.scale.setScalar(1.0);
  world.add(neighborC);

  const dummyCloud = new THREE.Object3D();
  function updateClouds(elapsed) {
    for (let i = 0; i < cloudCount; i += 1) {
      const data = cloudData[i];
      const drift = reduceMotion ? 0 : elapsed * data.speed;
      dummyCloud.position.set(data.x + Math.sin(drift + i) * 1.2, data.y + Math.sin(elapsed * 0.5 + i) * 0.15, data.z);
      dummyCloud.scale.set(data.scaleX, data.scaleY, data.scaleZ);
      dummyCloud.rotation.set(0, i * 0.7, 0);
      dummyCloud.updateMatrix();
      cloudPuffs.setMatrixAt(i, dummyCloud.matrix);
    }
    cloudPuffs.instanceMatrix.needsUpdate = true;
  }

  function update(delta, elapsed) {
    updateClouds(elapsed);
    if (!reduceMotion) {
      neighborA.position.y = 3.2 + Math.sin(elapsed * 0.5) * 0.18;
      neighborB.position.y = 5.2 + Math.sin(elapsed * 0.42 + 1.4) * 0.22;
      neighborC.position.y = 1.8 + Math.sin(elapsed * 0.48 + 2.2) * 0.16;
    }
    if (ring) {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(elapsed * 3) * 0.08;
      ring.scale.setScalar(pulse);
      ring.rotation.z += reduceMotion ? 0 : delta * 0.2;
    }
    for (const star of stars) {
      if (star.collected) {
        if (star.collectTimer > 0) {
          star.collectTimer -= delta;
          const t = Math.max(0, star.collectTimer / 0.45);
          star.group.scale.setScalar(t);
          star.group.position.y = star.baseY + (1 - t) * 2.2;
          star.group.rotation.y += delta * 12;
          if (star.collectTimer <= 0) star.group.visible = false;
        }
        continue;
      }
      const float = reduceMotion ? 0 : Math.sin(elapsed * 2 + star.baseY) * 0.16;
      star.group.position.y = star.baseY + float;
      star.group.rotation.y += reduceMotion ? 0 : delta * 1.1;
    }
  }

  const collectables = stars.map((star) => ({
    ...star,
    hitObject: star.mesh,
    collect() {
      star.collected = true;
      star.collectTimer = 0.45;
    },
  }));

  const pickables = [...collectables.map((s) => s.hitObject)];
  sign.traverse((object) => {
    if (object.isMesh) pickables.push(object);
  });

  return {
    island,
    sign,
    board,
    collectables,
    pickables,
    playRadius: 5.6,
    starPickRadius: 1.3,
    signPosition: new THREE.Vector3(2.5, 0, -1.7),
    update,
    isReducedMotion: reduceMotion,
  };
}
