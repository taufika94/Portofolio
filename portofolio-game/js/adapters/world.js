import * as THREE from "three";

const COLORS = {
  grass: 0x8ee3b5,
  grassDark: 0x6fcf9f,
  grassLight: 0x9be8c0,
  sand: 0xffe2a8,
  rock: 0xd9b98a,
  rockDark: 0xb98f68,
  trunk: 0xb98f68,
  trunkDark: 0x8f6a48,
  leaf: 0x6fcf9f,
  leafLight: 0x8ee3b5,
  mint: 0x8ee3b5,
  mintDeep: 0x5fc795,
  sky: 0x8fd3ff,
  yellow: 0xffd45c,
  coral: 0xff7a6b,
  purple: 0x332b5c,
  cream: 0xfff9ec,
  cloud: 0xffffff,
};

const ISLAND_SPACING = 16;
const PLAY_RADIUS = 5.2;
const BRIDGE_HALF_WIDTH = 0.78;

const THEMES = [
  { grass: COLORS.grass, accent: COLORS.coral, kind: "start" },
  { grass: COLORS.grassLight, accent: COLORS.yellow, kind: "rumah" },
  { grass: COLORS.grassDark, accent: COLORS.coral, kind: "bengkel" },
  { grass: COLORS.grass, accent: COLORS.sky, kind: "galeri" },
  { grass: COLORS.grassLight, accent: COLORS.yellow, kind: "jalur" },
  { grass: COLORS.grassDark, accent: COLORS.yellow, kind: "prestasi" },
  { grass: COLORS.grass, accent: COLORS.coral, kind: "poster" },
  { grass: COLORS.grassLight, accent: COLORS.sky, kind: "akademia" },
  { grass: COLORS.grassDark, accent: COLORS.coral, kind: "pos" },
];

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

function createSign(accentColor, index) {
  const sign = new THREE.Group();
  sign.position.set(2.5, 0, -1.7);
  sign.rotation.y = -0.35 + (index % 2 === 0 ? 0 : 0.08);
  addMesh(sign, new THREE.CylinderGeometry(0.1, 0.13, 1.5, 6), matte(COLORS.trunk), [0, 0.75, 0]);
  const board = addMesh(sign, new THREE.BoxGeometry(1.45, 0.68, 0.14), matte(0xfff4cf), [0, 1.55, 0], {
    rotation: [0, 0, 0.05],
  });
  addMesh(sign, new THREE.BoxGeometry(0.52, 0.12, 0.18), matte(accentColor), [0.34, 1.68, 0.02], {
    rotation: [0, 0, 0.05],
  });
  addMesh(sign, new THREE.BoxGeometry(0.24, 0.24, 0.18), matte(index % 2 === 0 ? COLORS.mint : COLORS.yellow), [-0.42, 1.45, 0.02]);
  const ring = addMesh(
    sign,
    new THREE.TorusGeometry(0.95, 0.055, 6, 24),
    matte(COLORS.yellow, { emissive: 0xffb300, emissiveIntensity: 0.25 }),
    [0, 0.08, 0],
    { rotation: [Math.PI / 2, 0, 0], cast: false },
  );
  return { sign, board, ring };
}

function addTree(parent, x, z, scale, leafColor, leafLight) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  addMesh(tree, new THREE.CylinderGeometry(0.16, 0.24, 1.25, 6), matte(COLORS.trunk), [0, 0.62, 0]);
  addMesh(tree, new THREE.IcosahedronGeometry(0.95, 1), matte(leafColor), [0, 1.65, 0]);
  addMesh(tree, new THREE.IcosahedronGeometry(0.62, 0), matte(leafLight), [0.45, 2.1, 0.15]);
  parent.add(tree);
}

function addBush(parent, x, z, color) {
  addMesh(parent, new THREE.IcosahedronGeometry(0.5, 0), matte(color), [x, 0.3, z], {
    scale: [1.2, 0.8, 1.1],
  });
}

function decorateIsland(island, theme, index) {
  const accent = theme.accent;
  const kind = theme.kind;

  if (kind === "rumah") {
    const house = new THREE.Group();
    house.position.set(-2.4, 0, -2.5);
    addMesh(house, new THREE.BoxGeometry(2.4, 1.9, 2.1), matte(0xfff4cf), [0, 0.95, 0]);
    addMesh(house, new THREE.ConeGeometry(1.95, 1.45, 4), matte(accent), [0, 2.6, 0], {
      rotation: [0, Math.PI / 4, 0],
      scale: [1.15, 1, 1],
    });
    addMesh(house, new THREE.BoxGeometry(0.62, 1.15, 0.12), matte(COLORS.coral), [0, 0.58, 1.07]);
    addMesh(house, new THREE.BoxGeometry(0.5, 0.5, 0.12), matte(COLORS.sky), [-0.72, 1.25, 1.07]);
    addMesh(house, new THREE.BoxGeometry(0.5, 0.5, 0.12), matte(COLORS.sky), [0.72, 1.25, 1.07]);
    addMesh(house, new THREE.BoxGeometry(0.34, 0.9, 0.34), matte(COLORS.rockDark), [0.75, 3.05, -0.4]);
    island.add(house);
    addMesh(island, new THREE.CylinderGeometry(0.5, 0.55, 0.14, 10), matte(COLORS.sand), [-2.4, 0.04, -1.1], {
      receive: true,
      cast: false,
    });
  } else if (kind === "bengkel") {
    const shed = new THREE.Group();
    shed.position.set(-2.5, 0, -2.4);
    addMesh(shed, new THREE.BoxGeometry(2.6, 1.5, 2.0), matte(0xd9f1ff), [0, 0.75, 0]);
    addMesh(shed, new THREE.BoxGeometry(2.85, 0.22, 2.25), matte(accent), [0, 1.58, 0], { rotation: [0, 0, 0.04] });
    addMesh(shed, new THREE.BoxGeometry(1.05, 0.95, 0.12), matte(COLORS.purple), [0, 0.58, 1.01]);
    addMesh(shed, new THREE.TorusGeometry(0.42, 0.13, 6, 16), matte(COLORS.yellow), [0.86, 1.02, 1.06]);
    addMesh(shed, new THREE.CylinderGeometry(0.24, 0.24, 0.2, 12), matte(COLORS.purple), [0.86, 1.02, 1.08], {
      rotation: [Math.PI / 2, 0, 0],
    });
    island.add(shed);
    addMesh(island, new THREE.BoxGeometry(0.72, 0.58, 0.72), matte(COLORS.yellow), [-0.5, 0.29, 1.9]);
    addMesh(island, new THREE.BoxGeometry(0.56, 0.46, 0.56), matte(COLORS.coral), [-0.45, 0.81, 1.86], {
      rotation: [0, 0.3, 0],
    });
  } else if (kind === "galeri") {
    const frames = [
      { x: -3.7, z: -1.7, w: 1.25, h: 1.7, color: COLORS.yellow, rot: 0.3 },
      { x: -2.0, z: -2.9, w: 1.45, h: 1.9, color: COLORS.sky, rot: 0.05 },
      { x: -0.1, z: -3.5, w: 1.1, h: 1.5, color: COLORS.coral, rot: -0.2 },
    ];
    for (const frame of frames) {
      const easel = new THREE.Group();
      easel.position.set(frame.x, 0, frame.z);
      easel.rotation.y = frame.rot;
      addMesh(easel, new THREE.CylinderGeometry(0.07, 0.09, 2.2, 6), matte(COLORS.trunk), [0, 1.1, 0], {
        rotation: [0.18, 0, 0],
      });
      addMesh(easel, new THREE.BoxGeometry(frame.w, frame.h, 0.12), matte(0xfff4cf), [0, 1.55, 0.12], {
        rotation: [-0.16, 0, 0],
      });
      addMesh(easel, new THREE.BoxGeometry(frame.w - 0.3, frame.h - 0.35, 0.08), matte(frame.color), [0, 1.55, 0.2], {
        rotation: [-0.16, 0, 0],
      });
      island.add(easel);
    }
  } else if (kind === "jalur") {
    const arch = new THREE.Group();
    arch.position.set(-2.4, 0, -2.6);
    addMesh(arch, new THREE.CylinderGeometry(0.1, 0.12, 2.3, 6), matte(COLORS.trunk), [-1.25, 1.15, 0]);
    addMesh(arch, new THREE.CylinderGeometry(0.1, 0.12, 2.3, 6), matte(COLORS.trunk), [1.25, 1.15, 0]);
    addMesh(arch, new THREE.BoxGeometry(2.9, 0.62, 0.14), matte(accent), [0, 2.35, 0], { rotation: [0, 0, 0.03] });
    addMesh(arch, new THREE.BoxGeometry(2.5, 0.22, 0.18), matte(COLORS.coral), [0, 2.35, 0.03], { rotation: [0, 0, 0.03] });
    addMesh(arch, new THREE.ConeGeometry(0.25, 0.55, 4), matte(COLORS.mint), [-1.25, 2.55, 0]);
    addMesh(arch, new THREE.ConeGeometry(0.25, 0.55, 4), matte(COLORS.yellow), [1.25, 2.55, 0]);
    island.add(arch);
    const markers = [
      [-0.9, 0.9, 0.25],
      [0.2, 1.9, -0.2],
      [1.1, 2.8, 0.3],
    ];
    for (const [x, z, rot] of markers) {
      addMesh(island, new THREE.CylinderGeometry(0.07, 0.08, 0.7, 6), matte(COLORS.trunk), [x, 0.35, z]);
      addMesh(island, new THREE.BoxGeometry(0.62, 0.28, 0.1), matte(COLORS.cream), [x + 0.16, 0.78, z], {
        rotation: [0, rot, 0.06],
      });
      addMesh(island, new THREE.ConeGeometry(0.18, 0.36, 4), matte(COLORS.coral), [x - 0.26, 0.78, z], {
        rotation: [0, rot, Math.PI / 2],
      });
    }
  } else if (kind === "prestasi") {
    const trophy = new THREE.Group();
    trophy.position.set(-2.2, 0, -2.5);
    addMesh(trophy, new THREE.BoxGeometry(1.8, 0.5, 1.4), matte(COLORS.purple), [0, 0.25, 0]);
    addMesh(trophy, new THREE.BoxGeometry(1.3, 0.42, 1.0), matte(COLORS.cream), [0, 0.71, 0]);
    addMesh(trophy, new THREE.CylinderGeometry(0.16, 0.22, 0.55, 8), matte(COLORS.yellow), [0, 1.2, 0]);
    addMesh(trophy, new THREE.CylinderGeometry(0.45, 0.3, 0.62, 10), matte(COLORS.yellow), [0, 1.7, 0]);
    addMesh(trophy, new THREE.TorusGeometry(0.22, 0.07, 6, 12, Math.PI), matte(COLORS.yellow), [-0.45, 1.72, 0], {
      rotation: [0, 0, Math.PI / 2],
    });
    addMesh(trophy, new THREE.TorusGeometry(0.22, 0.07, 6, 12, Math.PI), matte(COLORS.yellow), [0.45, 1.72, 0], {
      rotation: [0, 0, -Math.PI / 2],
    });
    const star = createStarMesh();
    star.scale.setScalar(0.85);
    star.position.set(0, 2.35, 0);
    trophy.add(star);
    island.add(trophy);
    addMesh(island, new THREE.CylinderGeometry(0.38, 0.38, 0.35, 8), matte(COLORS.coral), [0.4, 0.18, 0.3]);
    addMesh(island, new THREE.CylinderGeometry(0.3, 0.3, 0.25, 8), matte(COLORS.mint), [-0.3, 0.13, 0.45]);
  } else if (kind === "poster") {
    const studio = new THREE.Group();
    studio.position.set(-2.6, 0, -2.5);
    studio.rotation.y = 0.18;
    addMesh(studio, new THREE.BoxGeometry(2.3, 0.14, 0.2), matte(COLORS.trunk), [0, 0.06, 0.4]);
    addMesh(studio, new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6), matte(COLORS.trunk), [-0.8, 1.1, 0.18], {
      rotation: [-0.2, 0, -0.12],
    });
    addMesh(studio, new THREE.CylinderGeometry(0.09, 0.11, 2.2, 6), matte(COLORS.trunk), [0.8, 1.1, 0.18], {
      rotation: [-0.2, 0, 0.12],
    });
    addMesh(studio, new THREE.BoxGeometry(1.85, 2.35, 0.12), matte(COLORS.cream), [0, 1.45, 0], {
      rotation: [-0.16, 0, 0],
    });
    addMesh(studio, new THREE.BoxGeometry(1.55, 1.0, 0.08), matte(COLORS.coral), [0, 1.98, 0.08], {
      rotation: [-0.16, 0, 0],
    });
    addMesh(studio, new THREE.BoxGeometry(1.55, 0.46, 0.08), matte(COLORS.yellow), [0, 1.18, 0.08], {
      rotation: [-0.16, 0, 0],
    });
    addMesh(studio, new THREE.ConeGeometry(0.45, 0.7, 3), matte(COLORS.mint), [0, 0.55, 0.14], {
      rotation: [-0.16, 0, 0],
    });
    island.add(studio);
    addMesh(island, new THREE.CylinderGeometry(0.35, 0.42, 0.5, 10), matte(COLORS.yellow), [-0.4, 0.25, 0.9]);
    addMesh(island, new THREE.CylinderGeometry(0.28, 0.35, 0.42, 10), matte(COLORS.mint), [0.35, 0.21, 1.05]);
  } else if (kind === "akademia") {
    const school = new THREE.Group();
    school.position.set(-2.3, 0, -2.5);
    addMesh(school, new THREE.BoxGeometry(2.7, 1.7, 1.9), matte(0xfff4cf), [0, 0.85, 0]);
    addMesh(school, new THREE.ConeGeometry(2.05, 1.25, 4), matte(accent), [0, 2.3, 0], {
      rotation: [0, Math.PI / 4, 0],
      scale: [1.25, 1, 1],
    });
    addMesh(school, new THREE.BoxGeometry(0.62, 0.95, 0.12), matte(COLORS.coral), [0, 0.48, 0.97]);
    addMesh(school, new THREE.BoxGeometry(0.45, 0.45, 0.12), matte(COLORS.yellow), [-0.8, 1.15, 0.97]);
    addMesh(school, new THREE.BoxGeometry(0.45, 0.45, 0.12), matte(COLORS.yellow), [0.8, 1.15, 0.97]);
    addMesh(school, new THREE.CylinderGeometry(0.05, 0.06, 1.4, 6), matte(COLORS.trunk), [1.55, 2.3, 0]);
    addMesh(school, new THREE.ConeGeometry(0.22, 0.5, 4), matte(COLORS.coral), [1.78, 2.72, 0], {
      rotation: [0, 0, -Math.PI / 2],
    });
    island.add(school);
    const books = [
      { color: COLORS.coral, y: 0.18 },
      { color: COLORS.sky, y: 0.46 },
      { color: COLORS.yellow, y: 0.74 },
    ];
    for (const book of books) {
      addMesh(island, new THREE.BoxGeometry(0.95, 0.2, 0.7), matte(book.color), [-4.1, book.y, 1.2], {
        rotation: [0, book.y * 0.6, 0],
      });
    }
  } else if (kind === "pos") {
    const post = new THREE.Group();
    post.position.set(-2.3, 0, -2.4);
    addMesh(post, new THREE.BoxGeometry(2.4, 1.6, 1.9), matte(0xfff4cf), [0, 0.8, 0]);
    addMesh(post, new THREE.ConeGeometry(1.85, 1.1, 4), matte(accent), [0, 2.08, 0], {
      rotation: [0, Math.PI / 4, 0],
      scale: [1.22, 1, 1],
    });
    addMesh(post, new THREE.BoxGeometry(0.6, 1.0, 0.12), matte(COLORS.mint), [0, 0.5, 0.97]);
    addMesh(post, new THREE.BoxGeometry(0.95, 0.62, 0.14), matte(COLORS.yellow), [0, 1.32, 1.03]);
    addMesh(post, new THREE.BoxGeometry(0.78, 0.12, 0.16), matte(COLORS.coral), [0, 1.42, 1.08], {
      rotation: [0, 0, 0.5],
    });
    addMesh(post, new THREE.BoxGeometry(0.78, 0.12, 0.16), matte(COLORS.coral), [0, 1.22, 1.08], {
      rotation: [0, 0, -0.5],
    });
    island.add(post);
    const mailbox = new THREE.Group();
    mailbox.position.set(-4.1, 0, 0.8);
    addMesh(mailbox, new THREE.CylinderGeometry(0.08, 0.1, 1.1, 6), matte(COLORS.trunk), [0, 0.55, 0]);
    addMesh(mailbox, new THREE.BoxGeometry(0.72, 0.52, 0.55), matte(COLORS.coral), [0, 1.28, 0]);
    addMesh(mailbox, new THREE.CylinderGeometry(0.36, 0.36, 0.55, 10, 1, false, 0, Math.PI), matte(COLORS.coral), [0, 1.54, 0], {
      rotation: [0, 0, Math.PI / 2],
    });
    addMesh(mailbox, new THREE.BoxGeometry(0.08, 0.42, 0.08), matte(COLORS.yellow), [0.38, 1.72, 0]);
    island.add(mailbox);
    addMesh(island, new THREE.BoxGeometry(0.7, 0.62, 0.7), matte(COLORS.yellow), [0.1, 0.31, 1.5], {
      rotation: [0, 0.3, 0],
    });
  } else {
    addMesh(island, new THREE.CylinderGeometry(0.42, 0.5, 0.5, 10), matte(COLORS.yellow), [-2.3, 0.25, -2.0]);
    const star = createStarMesh();
    star.scale.setScalar(0.9);
    star.position.set(-2.3, 1.35, -2.0);
    star.rotation.z = 0.18;
    island.add(star);
    addMesh(island, new THREE.CylinderGeometry(0.08, 0.1, 1.7, 6), matte(COLORS.trunk), [-2.3, 0.85, -2.0]);
  }
  return accent;
}

function createIsland(def, index, scene) {
  const theme = THEMES[index % THEMES.length];
  const centerX = (index - 4) * ISLAND_SPACING;
  const group = new THREE.Group();
  group.name = `island-${def.id}`;
  group.position.set(centerX, 0, 0);
  group.userData.islandIndex = index;
  scene.add(group);

  addMesh(group, new THREE.CylinderGeometry(6.4, 5.7, 0.75, 16), matte(theme.grass), [0, -0.375, 0], {
    receive: true,
  });
  addMesh(group, new THREE.CylinderGeometry(5.75, 5.0, 0.55, 14), matte(COLORS.sand), [0, -1.02, 0], {
    receive: true,
  });
  addMesh(group, new THREE.ConeGeometry(5.0, 3.4, 9), matte(COLORS.rock), [0, -2.9, 0], {
    rotation: [0, 0.35 + index * 0.22, 0],
    cast: false,
  });

  const rockSpots = [
    [0.9, -3.1, 0.6, 1.25],
    [-1.8, -2.3, 1.1, 0.85],
  ];
  for (const [x, y, z, scale] of rockSpots) {
    addMesh(group, new THREE.IcosahedronGeometry(1, 0), matte(COLORS.rockDark), [x, y, z], {
      scale: [scale, scale * 0.8, scale],
      rotation: [0, index * 0.7, 0],
      cast: false,
    });
  }

  const path = addMesh(group, new THREE.CylinderGeometry(1.5, 1.7, 0.04, 12), matte(COLORS.sand), [0, 0.03, 0.5], {
    receive: true,
    cast: false,
  });
  path.rotation.y = 0.2 + index * 0.3;

  const treeSpots = [
    [-4.6, -2.4, 1.0],
    [4.4, -2.8, 0.9],
    [4.3, 2.1, 0.74],
  ];
  for (let t = 0; t < treeSpots.length; t += 1) {
    const [tx, tz, ts] = treeSpots[t];
    const angle = (index + t) * 0.7;
    const x = tx + Math.sin(angle) * 0.4;
    const z = tz + Math.cos(angle) * 0.3;
    addTree(group, x, z, ts, t % 2 === 0 ? COLORS.leaf : theme.grass, COLORS.leafLight);
  }

  const bushSpots = [
    [-2.2, 3.6],
    [3.3, 3.1],
    [-4.2, 0.2],
  ];
  for (const [bx, bz] of bushSpots) {
    addBush(group, bx + (index % 3) * 0.15, bz, COLORS.grassDark);
  }

  const flowerCount = 14;
  const flowerGeometry = new THREE.SphereGeometry(0.11, 6, 4);
  const flowerMaterial = matte(theme.accent);
  const flowers = new THREE.InstancedMesh(flowerGeometry, flowerMaterial, flowerCount);
  flowers.castShadow = false;
  const flowerDummy = new THREE.Object3D();
  for (let i = 0; i < flowerCount; i += 1) {
    const angle = (i / flowerCount) * Math.PI * 2 + index * 0.4 + i * 0.37;
    const radius = 2.0 + ((i * 37 + index * 11) % 30) / 10;
    flowerDummy.position.set(Math.cos(angle) * radius, 0.14, Math.sin(angle) * radius);
    flowerDummy.scale.setScalar(0.8 + ((i * 13) % 5) / 10);
    flowerDummy.updateMatrix();
    flowers.setMatrixAt(i, flowerDummy.matrix);
  }
  group.add(flowers);

  const tuftCount = 20;
  const tuftGeometry = new THREE.ConeGeometry(0.09, 0.36, 4);
  const tuftMaterial = matte(COLORS.grassDark);
  const tufts = new THREE.InstancedMesh(tuftGeometry, tuftMaterial, tuftCount);
  tufts.castShadow = false;
  const tuftDummy = new THREE.Object3D();
  for (let i = 0; i < tuftCount; i += 1) {
    const angle = (i / tuftCount) * Math.PI * 2 + i * 0.61 + index * 0.3;
    const radius = 1.7 + ((i * 29 + index * 7) % 36) / 10;
    tuftDummy.position.set(Math.cos(angle) * radius, 0.16, Math.sin(angle) * radius);
    tuftDummy.rotation.set(0, angle, ((i % 5) - 2) * 0.08);
    tuftDummy.scale.setScalar(0.8 + (i % 4) * 0.12);
    tuftDummy.updateMatrix();
    tufts.setMatrixAt(i, tuftDummy.matrix);
  }
  group.add(tufts);

  decorateIsland(group, theme, index);
  const { sign, board, ring } = createSign(theme.accent, index);
  group.add(sign);

  const hitMesh = addMesh(
    group,
    new THREE.CircleGeometry(4.9, 20),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
    [0, 0.06, 0],
    { cast: false, rotation: [-Math.PI / 2, 0, 0] },
  );
  hitMesh.userData.islandIndex = index;

  return {
    ...def,
    index,
    x: centerX,
    z: 0,
    group,
    sign,
    board,
    ring,
    hitMesh,
  };
}

function createBridge(world, xLeft, xRight) {
  const centerX = (xLeft + xRight) / 2;
  const length = xRight - xLeft - 10;
  const bridge = new THREE.Group();
  bridge.position.set(centerX, 0, 0);
  world.add(bridge);

  addMesh(bridge, new THREE.BoxGeometry(length, 0.16, 1.9), matte(COLORS.trunk), [0, -0.04, 0], {
    receive: true,
  });
  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    const x = -length / 2 + 0.3 + t * (length - 0.6);
    addMesh(bridge, new THREE.BoxGeometry(0.16, 0.06, 1.92), matte(COLORS.trunkDark), [x, 0.05, 0], {
      cast: false,
    });
  }
  for (const z of [-0.9, 0.9]) {
    addMesh(bridge, new THREE.BoxGeometry(length, 0.1, 0.1), matte(COLORS.trunkDark), [0, 0.58, z]);
    for (let i = 0; i < 3; i += 1) {
      const x = -length / 2 + 0.2 + (i / 2) * (length - 0.4);
      addMesh(bridge, new THREE.BoxGeometry(0.14, 0.72, 0.14), matte(COLORS.trunk), [x, 0.32, z]);
    }
  }
  addMesh(bridge, new THREE.SphereGeometry(0.16, 8, 6), matte(COLORS.coral), [-length / 2, 0.78, -0.9]);
  addMesh(bridge, new THREE.SphereGeometry(0.16, 8, 6), matte(COLORS.yellow), [length / 2, 0.78, 0.9]);
  return bridge;
}

export function createWorld(scene, islandDefs) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  scene.fog = new THREE.Fog(0xcdeeff, 28, 62);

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
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xffe4b8, 0.55);
  fill.position.set(-8, 6, -6);
  scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);

  const islands = islandDefs.map((def, index) => createIsland(def, index, world));

  for (let i = 0; i < islands.length - 1; i += 1) {
    createBridge(world, islands[i].x, islands[i + 1].x);
  }

  const starOffsets = [
    [-3.1, 1.5, 1.6],
    [0.4, 1.75, 3.7],
    [3.5, 1.5, 0.9],
  ];
  const collectables = [];
  for (const island of islands) {
    starOffsets.forEach((offset, slot) => {
      const group = new THREE.Group();
      group.position.set(island.x + offset[0], offset[1], offset[2]);
      const mesh = createStarMesh();
      mesh.rotation.z = slot * 0.4;
      group.add(mesh);
      world.add(group);
      const star = {
        id: `star-${island.id}-${slot + 1}`,
        islandId: island.id,
        islandName: island.name,
        group,
        mesh,
        hitObject: mesh,
        baseY: offset[1],
        collected: false,
        collectTimer: 0,
        collect() {
          this.collected = true;
          this.collectTimer = 0.45;
        },
      };
      collectables.push(star);
    });
  }

  const cloudCount = 42;
  const cloudGeometry = new THREE.IcosahedronGeometry(1, 1);
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.cloud,
    roughness: 1,
    flatShading: true,
    transparent: true,
    opacity: 0.94,
  });
  const cloudPuffs = new THREE.InstancedMesh(cloudGeometry, cloudMaterial, cloudCount);
  cloudPuffs.castShadow = false;
  cloudPuffs.receiveShadow = false;
  const cloudData = [];
  for (let i = 0; i < cloudCount; i += 1) {
    const cluster = Math.floor(i / 3);
    const spread = (i % 3) * 1.2 - 1.2;
    cloudData.push({
      x: -86 + ((cluster * 31) % 172) + spread,
      y: 5 + ((cluster * 5) % 10),
      z: -22 + ((cluster * 13) % 44) + spread * 0.4,
      scaleX: 1.5 + ((cluster * 3) % 4) * 0.35,
      scaleY: 0.8 + ((cluster * 2) % 3) * 0.2,
      scaleZ: 1.1 + ((cluster * 5) % 3) * 0.25,
      speed: 0.15 + (cluster % 4) * 0.05,
    });
  }
  world.add(cloudPuffs);

  const backdropDefs = [
    { x: -58, y: 4.2, z: -18, scale: 1.25, top: COLORS.grass, accent: COLORS.coral, kind: "house" },
    { x: -24, y: 5.4, z: 19, scale: 1.05, top: 0xffe2a8, accent: COLORS.yellow, kind: "tree" },
    { x: 8, y: 3.6, z: -20, scale: 1.1, top: 0xc9e8ff, accent: COLORS.coral, kind: "tower" },
    { x: 40, y: 5.6, z: 18, scale: 1.2, top: COLORS.grass, accent: COLORS.yellow, kind: "house" },
    { x: 68, y: 4.0, z: -17, scale: 0.95, top: 0xffe2a8, accent: COLORS.mint, kind: "tree" },
  ];
  const backdrops = backdropDefs.map((item, i) => {
    const group = createMiniIsland(item.top, item.accent, item.kind);
    group.position.set(item.x, item.y, item.z);
    group.scale.setScalar(item.scale);
    world.add(group);
    return { group, baseY: item.y, phase: i * 1.3 };
  });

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

  const centers = islands.map((island) => island.x);

  function insideWalkable(x, z) {
    for (const cx of centers) {
      const dx = x - cx;
      if (dx * dx + z * z <= PLAY_RADIUS * PLAY_RADIUS) return true;
    }
    for (let i = 0; i < centers.length - 1; i += 1) {
      if (x >= centers[i] && x <= centers[i + 1] && Math.abs(z) <= BRIDGE_HALF_WIDTH) return true;
    }
    return false;
  }

  function clampToWalkable(x, z) {
    if (insideWalkable(x, z)) return { x, z };
    let bestX = x;
    let bestZ = z;
    let bestDist = Infinity;
    for (const cx of centers) {
      const dx = x - cx;
      const d = Math.hypot(dx, z) || 1;
      const px = cx + (dx / d) * PLAY_RADIUS;
      const pz = (z / d) * PLAY_RADIUS;
      const dist = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dist < bestDist) {
        bestDist = dist;
        bestX = px;
        bestZ = pz;
      }
    }
    for (let i = 0; i < centers.length - 1; i += 1) {
      const minX = centers[i];
      const maxX = centers[i + 1];
      const px = Math.max(minX, Math.min(maxX, x));
      const pz = Math.max(-BRIDGE_HALF_WIDTH, Math.min(BRIDGE_HALF_WIDTH, z));
      const dist = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dist < bestDist) {
        bestDist = dist;
        bestX = px;
        bestZ = pz;
      }
    }
    return { x: bestX, z: bestZ };
  }

  function getIslandIndexAt(x, z) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < centers.length; i += 1) {
      const d = (x - centers[i]) * (x - centers[i]) + z * z;
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  const pickables = [...collectables.map((star) => star.hitObject), ...islands.map((island) => island.hitMesh)];
  for (const island of islands) {
    island.sign.traverse((object) => {
      if (object.isMesh) pickables.push(object);
    });
  }

  let lastFocus = NaN;
  function setFocus(x) {
    if (Number.isFinite(lastFocus) && Math.abs(x - lastFocus) < 0.4) return;
    lastFocus = x;
    sun.position.x = x + 9;
    sun.target.position.set(x, 0, 0);
    sun.target.updateMatrixWorld();
  }

  function update(delta, elapsed) {
    updateClouds(elapsed);
    if (!reduceMotion) {
      for (const item of backdrops) {
        item.group.position.y = item.baseY + Math.sin(elapsed * 0.45 + item.phase) * 0.2;
      }
    }
    for (const island of islands) {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(elapsed * 3 + island.index) * 0.08;
      island.ring.scale.setScalar(pulse);
      if (!reduceMotion) island.ring.rotation.z += delta * 0.2;
    }
    for (const star of collectables) {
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
      const float = reduceMotion ? 0 : Math.sin(elapsed * 2 + star.baseY + star.group.position.x) * 0.16;
      star.group.position.y = star.baseY + float;
      star.group.rotation.y += reduceMotion ? 0 : delta * 1.1;
    }
  }

  return {
    islands,
    collectables,
    pickables,
    playRadius: PLAY_RADIUS,
    bridgeHalfWidth: BRIDGE_HALF_WIDTH,
    signOffset: { x: 2.5, z: -1.7 },
    clampToWalkable,
    getIslandIndexAt,
    setFocus,
    update,
    isReducedMotion: reduceMotion,
  };
}
