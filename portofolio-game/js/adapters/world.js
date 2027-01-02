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

function lerpNumber(a, b, t) {
  return a + (b - a) * t;
}

function fitCanvasFont(ctx, text, maxWidth, startSize, weight, family) {
  let size = startSize;
  while (size > 16) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return size;
}

function makeLabelTexture(title, subtitle = "", options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const bg = options.bg || "#fff9ec";
  const accent = options.accent || COLORS.yellow;
  const ink = options.ink || "#332b5c";

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const radius = 26;
  ctx.beginPath();
  ctx.moveTo(radius, 6);
  ctx.lineTo(canvas.width - radius, 6);
  ctx.quadraticCurveTo(canvas.width - 6, 6, canvas.width - 6, radius + 6);
  ctx.lineTo(canvas.width - 6, canvas.height - radius - 6);
  ctx.quadraticCurveTo(canvas.width - 6, canvas.height - 6, canvas.width - radius, canvas.height - 6);
  ctx.lineTo(radius, canvas.height - 6);
  ctx.quadraticCurveTo(6, canvas.height - 6, 6, canvas.height - radius - 6);
  ctx.lineTo(6, radius + 6);
  ctx.quadraticCurveTo(6, 6, radius, 6);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = ink;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.fillRect(24, canvas.height - 24, canvas.width - 48, 10);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  if (subtitle) {
    const titleSize = fitCanvasFont(ctx, title, 432, 56, 700, '"Nunito", "Segoe UI", sans-serif');
    ctx.fillText(title, canvas.width / 2, 61);
    const subSize = fitCanvasFont(ctx, subtitle, 438, 32, 700, '"Nunito", "Segoe UI", sans-serif');
    ctx.globalAlpha = 0.82;
    ctx.fillText(subtitle, canvas.width / 2, 112);
    ctx.globalAlpha = 1;
  } else {
    const titleSize = fitCanvasFont(ctx, title, 432, 64, 700, '"Nunito", "Segoe UI", sans-serif');
    ctx.fillText(title, canvas.width / 2, 80);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function makeLabelPlane(title, subtitle, width = 2, height = 0.62, options = {}) {
  const texture = makeLabelTexture(title, subtitle, options);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
    toneMapped: false,
    depthWrite: false,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  plane.castShadow = false;
  plane.receiveShadow = false;
  return plane;
}

const textureLoader = new THREE.TextureLoader();

function loadPictureTexture(path) {
  const texture = textureLoader.load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addPicturePlane(parent, path, width, height, position) {
  const material = new THREE.MeshBasicMaterial({
    map: loadPictureTexture(path),
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  return addMesh(parent, new THREE.PlaneGeometry(width, height), material, position, { cast: false });
}

function buildSarang(group, env) {
  const { profile } = env.data;
  const frame = new THREE.Group();
  frame.position.set(-1.35, 0, -2.55);
  frame.rotation.y = 0.08;
  group.add(frame);

  addMesh(frame, new THREE.CylinderGeometry(0.11, 0.16, 4.4, 8), matte(COLORS.yellow), [-1.3, 2.2, 0]);
  addMesh(frame, new THREE.CylinderGeometry(0.11, 0.16, 4.4, 8), matte(COLORS.yellow), [1.3, 2.2, 0]);
  addMesh(frame, new THREE.BoxGeometry(2.95, 0.24, 0.26), matte(COLORS.purple), [0, 4.42, 0]);
  addMesh(frame, new THREE.BoxGeometry(2.68, 0.12, 0.3), matte(COLORS.coral), [0, 4.42, 0.02]);
  addMesh(frame, new THREE.IcosahedronGeometry(0.3, 0), matte(COLORS.mint), [-1.3, 4.66, 0], { scale: [1, 0.8, 1] });
  addMesh(frame, new THREE.IcosahedronGeometry(0.3, 0), matte(COLORS.sky), [1.3, 4.66, 0], { scale: [1, 0.8, 1] });

  const swing = new THREE.Group();
  swing.position.set(0, 4.28, 0.16);
  frame.add(swing);

  addMesh(swing, new THREE.BoxGeometry(0.23, 1.16, 0.08), matte(COLORS.coral), [0, -0.58, 0], { cast: false });
  for (let i = 0; i < 4; i += 1) {
    addMesh(swing, new THREE.BoxGeometry(0.12, 0.5, 0.09), matte(COLORS.cream), [-0.06, -0.28 - i * 0.26, 0.005], {
      rotation: [0, 0, -0.45],
      cast: false,
    });
  }
  addMesh(swing, new THREE.BoxGeometry(0.36, 0.17, 0.18), matte(COLORS.purple), [0, -1.2, 0.02]);

  const cardY = -2.36;
  addMesh(swing, new THREE.BoxGeometry(2.06, 2.46, 0.13), matte(COLORS.purple), [0, cardY, 0]);
  addMesh(swing, new THREE.BoxGeometry(1.93, 2.33, 0.15), matte(COLORS.cream), [0, cardY, 0.025]);
  addMesh(swing, new THREE.BoxGeometry(1.31, 1.31, 0.06), matte(COLORS.mint), [0, cardY + 0.28, 0.1]);
  addPicturePlane(swing, profile.photo, 1.18, 1.18, [0, cardY + 0.28, 0.14]);

  const namePlane = makeLabelPlane(profile.name, "", 1.78, 0.38, { accent: COLORS.yellow });
  namePlane.position.set(0, cardY - 0.54, 0.115);
  swing.add(namePlane);

  const roleParts = profile.role.split(" · ");
  const rolePlane = makeLabelPlane(roleParts[0] || profile.role, roleParts.slice(1).join(" · "), 1.8, 0.44, {
    accent: COLORS.mint,
  });
  rolePlane.position.set(0, cardY - 0.86, 0.115);
  swing.add(rolePlane);

  addMesh(swing, new THREE.BoxGeometry(1.5, 0.14, 0.05), matte(COLORS.mint), [0, cardY - 1.11, 0.1], { cast: false });
  for (let i = 0; i < 7; i += 1) {
    addMesh(swing, new THREE.BoxGeometry(0.06, 0.14, 0.06), matte(COLORS.purple), [-0.54 + i * 0.18, cardY - 1.11, 0.13], { cast: false });
  }

  const cv = new THREE.Group();
  cv.position.set(1.55, 0, 1.55);
  cv.rotation.y = -0.14;
  cv.userData.action = "download-cv";
  group.add(cv);
  addMesh(cv, new THREE.CylinderGeometry(0.12, 0.16, 0.65, 8), matte(COLORS.trunk), [0, 0.32, 0]);
  addMesh(cv, new THREE.BoxGeometry(2.08, 0.76, 0.15), matte(COLORS.purple), [0, 0.98, 0.02]);
  addMesh(cv, new THREE.BoxGeometry(1.96, 0.66, 0.17), matte(COLORS.yellow), [0, 0.98, 0.04]);
  const cvLabel = makeLabelPlane("Download CV", "", 1.8, 0.5, { bg: "#ffd45c", accent: "#332b5c" });
  cvLabel.position.set(0, 0.98, 0.14);
  cv.add(cvLabel);
  addMesh(cv, new THREE.BoxGeometry(1.5, 0.09, 0.1), matte(COLORS.mint), [0, 0.28, 0.06]);

  env.animators.push((delta, elapsed) => {
    if (env.reduceMotion) {
      swing.rotation.z = 0;
      return;
    }
    swing.rotation.z = Math.sin(elapsed * 1.35) * 0.07 + Math.sin(elapsed * 2.2) * 0.012;
  });

  return {};
}

function buildPondok(group, env) {
  const tree = new THREE.Group();
  tree.position.set(-1.85, 0, -1.95);
  group.add(tree);

  addMesh(tree, new THREE.CylinderGeometry(0.42, 0.66, 3.2, 8), matte(COLORS.trunk), [0, 1.6, 0]);
  addMesh(tree, new THREE.CylinderGeometry(0.68, 0.78, 0.16, 10), matte(COLORS.trunkDark), [0.22, 2.08, 0.12]);
  addMesh(tree, new THREE.BoxGeometry(1.86, 1.3, 1.55), matte(0xfff4cf), [0.22, 2.8, 0.12]);
  addMesh(tree, new THREE.ConeGeometry(1.4, 1.05, 4), matte(COLORS.yellow), [0.22, 3.96, 0.12], {
    rotation: [0, Math.PI / 4, 0],
  });
  addMesh(tree, new THREE.BoxGeometry(0.52, 0.86, 0.1), matte(COLORS.coral), [0.22, 2.58, 0.92]);
  addMesh(tree, new THREE.BoxGeometry(0.42, 0.42, 0.1), matte(COLORS.sky), [-0.46, 3.0, 0.92]);
  addMesh(tree, new THREE.BoxGeometry(0.42, 0.42, 0.1), matte(COLORS.sky), [0.92, 3.0, 0.92]);

  for (const side of [-0.26, 0.26]) {
    addMesh(tree, new THREE.BoxGeometry(0.07, 2.2, 0.07), matte(COLORS.trunkDark), [0.22 + side, 1.04, 1.06], {
      rotation: [-0.14, 0, 0],
    });
  }
  for (let i = 0; i < 4; i += 1) {
    addMesh(tree, new THREE.BoxGeometry(0.58, 0.06, 0.08), matte(COLORS.trunk), [0.22, 0.42 + i * 0.46, 0.96 + i * 0.065]);
  }

  const canopySpots = [
    [-0.7, 4.65, -0.25, 1.5, COLORS.leaf],
    [1.05, 4.4, -0.35, 1.25, COLORS.mint],
    [0.2, 5.25, 0.0, 1.2, COLORS.leafLight],
    [-1.6, 4.15, 0.05, 0.95, COLORS.grassDark],
  ];
  for (const [x, y, z, scale, color] of canopySpots) {
    addMesh(tree, new THREE.IcosahedronGeometry(1, 1), matte(color), [x, y, z], { scale: [scale, scale * 0.82, scale] });
  }

  const book = new THREE.Group();
  book.position.set(1.35, 0, 1.2);
  book.rotation.y = -0.18;
  group.add(book);
  addMesh(book, new THREE.CylinderGeometry(0.56, 0.68, 0.9, 8), matte(COLORS.yellow), [0, 0.45, 0]);
  addMesh(book, new THREE.CylinderGeometry(0.68, 0.72, 0.14, 10), matte(COLORS.purple), [0, 0.92, 0]);
  addMesh(book, new THREE.BoxGeometry(0.34, 1.24, 0.54), matte(COLORS.coral), [0, 1.52, 0]);
  for (const side of [-1, 1]) {
    const page = new THREE.Group();
    page.position.set(side * 0.46, 1.56, 0.02);
    page.rotation.y = side * -0.24;
    book.add(page);
    addMesh(page, new THREE.BoxGeometry(0.94, 1.2, 0.08), matte(COLORS.coral), [0, 0, -0.02]);
    addMesh(page, new THREE.BoxGeometry(0.85, 1.1, 0.1), matte(0xfffdf5), [0, 0, 0.03]);
    for (let line = 0; line < 5; line += 1) {
      addMesh(page, new THREE.BoxGeometry(0.56 - (line % 2) * 0.14, 0.045, 0.02), matte(COLORS.purpleSoft || 0x5b5288), [
        -0.06 + (line % 2) * 0.05,
        0.32 - line * 0.17,
        0.09,
      ], { cast: false });
    }
  }
  addMesh(book, new THREE.BoxGeometry(0.1, 1.2, 0.12), matte(COLORS.yellow), [0, 1.56, 0.03]);

  return {};
}

function applyFlowerState(flower, t) {
  flower.head.scale.setScalar(lerpNumber(0.52, 1.12, t));
  flower.head.rotation.x = -0.12 - t * 0.3;
  const radius = lerpNumber(0.07, 0.24, t);
  for (const petal of flower.petals) {
    const angle = petal.userData.angle;
    petal.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    petal.scale.set(lerpNumber(0.68, 1.08, t), lerpNumber(0.42, 0.55, t), 0.24);
  }
  flower.center.scale.setScalar(lerpNumber(0.7, 1, t));
}

function buildKebun(group, env) {
  const list = env.data.skills.flatMap((groupDef, groupIndex) =>
    groupDef.items.map((label, itemIndex) => ({
      id: label === "PHP" ? "skill-php" : label === "Figma" ? "skill-figma" : `skill-${groupIndex}-${itemIndex}`,
      label,
      group: groupDef.group,
      groupIndex,
      itemIndex,
    })),
  );

  const palette = [COLORS.sky, COLORS.coral, COLORS.yellow, COLORS.mint];
  const stemMat = matte(COLORS.mintDeep);
  const leafMat = matte(COLORS.grassDark);
  const centerMat = matte(COLORS.yellow);
  const petalGeo = new THREE.SphereGeometry(0.16, 8, 6);
  const leafGeo = new THREE.SphereGeometry(0.18, 6, 4);
  const stemGeo = new THREE.CylinderGeometry(0.032, 0.05, 0.72, 6);
  const flowers = [];
  const portalObjects = {};
  const total = list.length;

  for (let i = 0; i < total; i += 1) {
    const skill = list[i];
    const color = palette[skill.groupIndex % palette.length];
    const flowerGroup = new THREE.Group();
    flowerGroup.userData.flowerId = skill.id;

    let radius = 1.55 + (i % 4) * 0.66;
    let angle = i * 2.399963 + 0.55;
    let x = Math.cos(angle) * radius;
    let z = Math.sin(angle) * radius * 0.82 - 0.25;
    if (Math.hypot(x - 2.5, z + 1.7) < 1.0) {
      angle += 0.55;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius * 0.82 - 0.25;
    }
    const portalSpots = { "skill-php": [-1.7, 2.55], "skill-figma": [1.45, 2.55] };
    if (portalSpots[skill.id]) {
      [x, z] = portalSpots[skill.id];
    } else {
      for (const [spotX, spotZ] of Object.values(portalSpots)) {
        if (Math.hypot(x - spotX, z - spotZ) < 1.35) {
          x += x < 0 ? -1.25 : 1.25;
        }
      }
    }
    flowerGroup.position.set(x, 0, z);
    group.add(flowerGroup);

    addMesh(flowerGroup, stemGeo, stemMat, [0, 0.36, 0], { cast: false });
    addMesh(flowerGroup, leafGeo, leafMat, [-0.17, 0.36, 0], { scale: [1.25, 0.38, 0.7], rotation: [0, 0, 0.45], cast: false });
    addMesh(flowerGroup, leafGeo, leafMat, [0.17, 0.46, 0], { scale: [1.25, 0.38, 0.7], rotation: [0, 0, -0.45], cast: false });

    const head = new THREE.Group();
    head.position.set(0, 0.86, 0.02);
    flowerGroup.add(head);

    const petalMat = matte(color, { roughness: 0.78 });
    const petals = [];
    for (let p = 0; p < 6; p += 1) {
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.castShadow = true;
      const petalAngle = (p / 6) * Math.PI * 2;
      petal.userData.angle = petalAngle;
      petal.rotation.z = petalAngle;
      head.add(petal);
      petals.push(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), centerMat);
    center.position.z = 0.08;
    center.castShadow = true;
    head.add(center);

    const flower = {
      id: skill.id,
      label: skill.label,
      group: skill.group,
      groupIndex: skill.groupIndex,
      itemIndex: skill.itemIndex,
      root: flowerGroup,
      head,
      petals,
      center,
      progress: 0,
      target: 0,
      bloomed: false,
      portal: false,
      portalRoutes: [],
      ring: null,
    };

    const portalRoutes = env.routes.filter((route) => route.flowerId === skill.id);
    if (portalRoutes.length) {
      flower.portal = true;
      flower.portalRoutes = portalRoutes.map((route) => route.id);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.05, 6, 22),
        matte(COLORS.yellow, { emissive: 0xffb300, emissiveIntensity: 0.28 }),
      );
      ring.position.set(0, 0.055, 0);
      ring.rotation.x = Math.PI / 2;
      flowerGroup.add(ring);
      flower.ring = ring;

      const labelGroup = new THREE.Group();
      labelGroup.userData.routeIds = portalRoutes.map((route) => route.id);
      const destinations = [...new Set(portalRoutes.map((route) => route.destinationLabel || route.destination || "Pulau Proyek"))];
      const label = makeLabelPlane(
        portalRoutes[0].label,
        `ke ${destinations.join(" · ")}`,
        2.45,
        0.78,
        { accent: portalRoutes[0].type === "flower" ? COLORS.coral : COLORS.yellow },
      );
      label.position.set(0, 2.05, 0);
      labelGroup.add(label);
      flowerGroup.add(labelGroup);
      addMesh(labelGroup, new THREE.CylinderGeometry(0.03, 0.035, 1.35, 5), matte(COLORS.trunkDark), [0, 1.32, 0], {
        cast: false,
      });
      for (const route of portalRoutes) portalObjects[route.id] = labelGroup;
    }

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
    );
    hit.position.set(0, 0.82, 0);
    flowerGroup.add(hit);

    applyFlowerState(flower, 0);
    flowers.push(flower);
  }

  addMesh(group, new THREE.CylinderGeometry(0.9, 1.05, 0.22, 10), matte(COLORS.yellow), [0.15, 0.11, -2.4]);
  addMesh(group, new THREE.CylinderGeometry(0.64, 0.64, 0.08, 10), matte(COLORS.sand), [0.15, 0.26, -2.4]);
  addMesh(group, new THREE.ConeGeometry(0.5, 0.8, 8), matte(COLORS.coral), [0.15, 0.72, -2.4]);

  env.animators.push((delta, elapsed) => {
    for (const flower of flowers) {
      if (flower.progress !== flower.target) {
        const step = env.reduceMotion ? 1 : delta * 2.8;
        flower.progress = flower.target > flower.progress
          ? Math.min(flower.target, flower.progress + step)
          : Math.max(flower.target, flower.progress - step);
        applyFlowerState(flower, flower.progress);
      }
      if (flower.ring) {
        flower.ring.rotation.z = env.reduceMotion ? 0 : elapsed * 0.6;
        const pulse = env.reduceMotion ? 1 : 1 + Math.sin(elapsed * 2.2 + flower.itemIndex) * 0.06;
        flower.ring.scale.setScalar(pulse);
      }
    }
  });

  return { flowers, portalObjects };
}

function buildInnagroup(stage, env) {
  addMesh(stage, new THREE.BoxGeometry(1.34, 1.02, 1.02), matte(0xfff4cf), [0, 0.51, -0.05]);
  addMesh(stage, new THREE.BoxGeometry(1.52, 0.18, 1.2), matte(COLORS.coral), [0, 1.11, -0.05]);
  addMesh(stage, new THREE.CylinderGeometry(0.12, 0.15, 0.72, 8), matte(COLORS.rockDark), [0.42, 1.46, -0.28]);
  addMesh(stage, new THREE.BoxGeometry(0.42, 0.24, 0.08), matte(COLORS.sky), [-0.34, 0.66, 0.47]);
  addMesh(stage, new THREE.BoxGeometry(0.3, 0.5, 0.08), matte(COLORS.purple), [0.36, 0.45, 0.47]);
  const rolls = [];
  const fabrics = [];
  for (let i = 0; i < 2; i += 1) {
    const rollRoot = new THREE.Group();
    rollRoot.position.set(i === 0 ? -0.4 : 0.4, 0.3, 0.62);
    rollRoot.rotation.z = Math.PI / 2;
    stage.add(rollRoot);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 10), matte(i === 0 ? COLORS.yellow : COLORS.sky));
    roll.castShadow = true;
    rollRoot.add(roll);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.24), matte(i === 0 ? COLORS.coral : COLORS.mint));
    stripe.position.z = 0.1;
    roll.add(stripe);
    rolls.push(stripe);
    const fabric = addMesh(stage, new THREE.BoxGeometry(0.56, 0.46, 0.035), matte(i === 0 ? COLORS.coral : COLORS.cream), [
      i === 0 ? -0.4 : 0.4,
      0.08,
      0.64,
    ], { cast: false });
    fabrics.push(fabric);
  }
  env.animators.push((delta, elapsed) => {
    if (!env.reduceMotion) {
      rolls[0].rotation.y += delta * 1.5;
      rolls[1].rotation.y -= delta * 1.25;
    }
    fabrics[0].position.y = 0.08 + (env.reduceMotion ? 0 : Math.sin(elapsed * 2.1) * 0.035);
    fabrics[1].position.y = 0.08 + (env.reduceMotion ? 0 : Math.sin(elapsed * 2.1 + 1.4) * 0.035);
  });
}

function buildFilm(stage, env) {
  addMesh(stage, new THREE.BoxGeometry(1.62, 0.98, 0.12), matte(COLORS.purple), [0, 0.94, -0.05]);
  addMesh(stage, new THREE.BoxGeometry(1.45, 0.8, 0.06), matte(0x241e45), [0, 0.94, 0.035]);
  addMesh(stage, new THREE.BoxGeometry(1.72, 0.16, 0.2), matte(COLORS.coral), [0, 1.51, -0.02]);
  for (let i = 0; i < 5; i += 1) {
    addMesh(stage, new THREE.SphereGeometry(0.07, 6, 5), matte(COLORS.yellow), [-0.58 + i * 0.29, 1.51, 0.09], { cast: false });
  }
  addMesh(stage, new THREE.CylinderGeometry(0.07, 0.09, 0.45, 6), matte(COLORS.trunkDark), [-0.58, 0.23, -0.12]);
  addMesh(stage, new THREE.CylinderGeometry(0.07, 0.09, 0.45, 6), matte(COLORS.trunkDark), [0.58, 0.23, -0.12]);

  const clusterColors = [COLORS.sky, COLORS.yellow, COLORS.coral];
  const clusters = [];
  for (let c = 0; c < 3; c += 1) {
    const cluster = new THREE.Group();
    cluster.position.set((c - 1) * 0.45, 0.94, 0.085);
    stage.add(cluster);
    addMesh(cluster, new THREE.BoxGeometry(0.36, 0.66, 0.03), matte(0x3d346f), [0, 0, 0], { cast: false });
    addMesh(cluster, new THREE.BoxGeometry(0.36, 0.08, 0.04), matte(clusterColors[c]), [0, 0.32, 0.01], { cast: false });
    const slots = [
      [-0.085, 0.14],
      [0.085, 0.14],
      [-0.085, -0.09],
      [0.085, -0.09],
    ];
    slots.forEach(([px, py], s) => {
      addMesh(cluster, new THREE.BoxGeometry(0.13, 0.18, 0.035), matte(s % 2 === 0 ? clusterColors[c] : COLORS.cream), [px, py, 0.025], {
        cast: false,
      });
    });
    clusters.push(cluster);
  }
  for (const side of [-1, 1]) {
    const reel = addMesh(stage, new THREE.TorusGeometry(0.17, 0.045, 6, 14), matte(COLORS.yellow), [side * 0.92, 1.32, 0.03], {
      cast: false,
    });
    reel.userData.side = side;
  }
  env.animators.push((delta, elapsed) => {
    if (env.reduceMotion) return;
    clusters.forEach((cluster, index) => {
      cluster.position.y = 0.94 + Math.sin(elapsed * 1.8 + index * 1.3) * 0.025;
      cluster.rotation.z = Math.sin(elapsed * 1.4 + index) * 0.018;
    });
  });
}

function buildKitchen(stage, env) {
  addMesh(stage, new THREE.BoxGeometry(0.88, 1.32, 0.72), matte(0xfff4cf), [0, 0.66, -0.02]);
  addMesh(stage, new THREE.BoxGeometry(0.76, 1.2, 0.05), matte(COLORS.creamDeep || 0xf6ecd7), [0, 0.66, 0.345]);
  for (let shelf = 0; shelf < 3; shelf += 1) {
    addMesh(stage, new THREE.BoxGeometry(0.72, 0.045, 0.08), matte(COLORS.trunk), [0, 0.32 + shelf * 0.32, 0.38], { cast: false });
  }
  const foods = [
    [-0.22, 0.42, COLORS.coral],
    [0.06, 0.42, COLORS.mint],
    [0.24, 0.42, COLORS.yellow],
    [-0.16, 0.74, COLORS.sky],
    [0.18, 0.74, COLORS.coral],
    [-0.2, 1.06, COLORS.mint],
    [0.16, 1.06, COLORS.yellow],
  ];
  for (const [x, y, color] of foods) {
    addMesh(stage, new THREE.BoxGeometry(0.22, 0.18, 0.16), matte(color), [x, y, 0.4], { cast: false });
  }
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.44, 0.66, 0.42);
  stage.add(doorPivot);
  addMesh(doorPivot, new THREE.BoxGeometry(0.88, 1.32, 0.1), matte(COLORS.mint), [0.44, 0, 0.03]);
  addMesh(doorPivot, new THREE.BoxGeometry(0.07, 0.52, 0.08), matte(COLORS.yellow), [0.79, 0, 0.11]);
  addMesh(doorPivot, new THREE.BoxGeometry(0.32, 0.2, 0.04), matte(COLORS.cream), [0.38, 0.38, 0.09], { cast: false });
  addMesh(doorPivot, new THREE.BoxGeometry(0.32, 0.04, 0.05), matte(COLORS.coral), [0.38, 0.4, 0.11], { cast: false });
  let open = false;
  let angle = 0;
  env.interactHandlers.set("fridge", () => {
    open = !open;
    return open ? "Pintu kulkas dibuka. Periksa isi rak." : "Pintu kulkas ditutup.";
  });
  env.animators.push((delta) => {
    const target = open ? -1.18 : 0;
    if (env.reduceMotion) {
      angle = target;
    } else {
      angle += (target - angle) * Math.min(1, delta * 9);
    }
    doorPivot.rotation.y = angle;
  });
}

function buildBinBoost(stage, env) {
  const binColors = [COLORS.mint, COLORS.yellow, COLORS.coral];
  const binX = [-0.58, 0, 0.58];
  for (let i = 0; i < 3; i += 1) {
    addMesh(stage, new THREE.CylinderGeometry(0.24, 0.2, 0.5, 8), matte(binColors[i]), [binX[i], 0.3, -0.2]);
    addMesh(stage, new THREE.CylinderGeometry(0.26, 0.26, 0.08, 8), matte(COLORS.purple), [binX[i], 0.58, -0.2]);
    addMesh(stage, new THREE.BoxGeometry(0.22, 0.07, 0.03), matte(COLORS.cream), [binX[i], 0.32, 0.0], { cast: false });
  }
  for (const side of [-1, 1]) {
    addMesh(stage, new THREE.BoxGeometry(0.08, 1.24, 0.08), matte(COLORS.purple), [side * 0.42, 0.66, 0.42]);
  }
  addMesh(stage, new THREE.BoxGeometry(1.02, 0.1, 0.12), matte(COLORS.purple), [0, 1.26, 0.42]);
  addMesh(stage, new THREE.BoxGeometry(0.86, 0.06, 0.04), matte(COLORS.sky), [0, 1.2, 0.46], { cast: false });
  const beam = addMesh(
    stage,
    new THREE.BoxGeometry(0.68, 0.9, 0.02),
    new THREE.MeshBasicMaterial({ color: COLORS.sky, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    [0, 0.72, 0.42],
    { cast: false },
  );
  const trashMaterials = binColors.map((color) => matte(color));
  const trash = addMesh(stage, new THREE.BoxGeometry(0.28, 0.24, 0.24), trashMaterials[0], [0, 1.08, 0.5]);
  trash.rotation.set(0.25, 0.4, 0.14);
  const start = new THREE.Vector3(0, 1.08, 0.5);
  const target = new THREE.Vector3();
  let sorting = false;
  let sortingTime = 0;
  let currentBin = 0;
  env.interactHandlers.set("recycle", () => {
    if (sorting) return "Sampah masih dipindai...";
    sorting = true;
    sortingTime = 0;
    target.set(binX[currentBin], 0.76, -0.2);
    return `Sampah dipindai dan diarahkan ke tempat ${currentBin === 0 ? "hijau" : currentBin === 1 ? "kuning" : "coral"}.`;
  });
  env.animators.push((delta, elapsed) => {
    if (!env.reduceMotion) {
      beam.material.opacity = 0.14 + Math.sin(elapsed * 3.2) * 0.07;
    }
    if (!sorting) return;
    sortingTime += env.reduceMotion ? 1 : delta * 2.3;
    const t = Math.min(1, sortingTime);
    trash.position.lerpVectors(start, target, t);
    trash.position.y += Math.sin(Math.PI * t) * 0.42;
    trash.rotation.y += env.reduceMotion ? 0.4 : delta * 6;
    if (t >= 1) {
      sorting = false;
      currentBin = (currentBin + 1) % 3;
      trash.position.copy(start);
      trash.material = trashMaterials[currentBin];
      trash.rotation.set(0.25, 0.4, 0.14);
    }
  });
}

function buildProyek(group, env) {
  const minimap = [
    { id: "innagroup", x: -2.55, z: -2.15, top: 0x9fe6c3, title: "Innagroup", subtitle: "Pabrik tekstil", build: buildInnagroup, toggle: null },
    { id: "movie-recommendation", x: 0.25, z: -3.35, top: 0xc9e8ff, title: "Rekomendasi Film", subtitle: "Bioskop klaster", build: buildFilm, toggle: null },
    { id: "zero-waste-kitchen", x: -2.45, z: 1.95, top: 0xffe2a8, title: "Zero Waste Kitchen", subtitle: "Kulkas", build: buildKitchen, toggle: "fridge" },
    { id: "binboost", x: 2.15, z: 2.0, top: 0xa8e9cd, title: "BinBoost", subtitle: "Taman daur ulang", build: buildBinBoost, toggle: "recycle" },
  ];
  for (const item of minimap) {
    const mini = new THREE.Group();
    mini.position.set(item.x, 0, item.z);
    mini.userData.projectId = item.id;
    group.add(mini);
    addMesh(mini, new THREE.CylinderGeometry(1.58, 1.34, 0.32, 14), matte(item.top), [0, 0.08, 0]);
    addMesh(mini, new THREE.CylinderGeometry(1.38, 1.18, 0.16, 12), matte(COLORS.sand), [0, -0.12, 0], { cast: false });

    const stage = new THREE.Group();
    stage.position.y = 0.24;
    mini.add(stage);
    if (item.toggle) {
      stage.userData.toggleId = item.toggle;
    } else {
      stage.userData.projectId = item.id;
    }
    item.build(stage, env);

    const pin = new THREE.Group();
    pin.position.set(0, 0.24, 1.25);
    pin.userData.projectId = item.id;
    mini.add(pin);
    addMesh(pin, new THREE.CylinderGeometry(0.035, 0.04, 0.62, 5), matte(COLORS.purple), [0, 0.31, 0], { cast: false });
    const label = makeLabelPlane(item.title, item.subtitle, 2.05, 0.64, { accent: COLORS.coral });
    label.position.set(0, 0.83, 0);
    pin.add(label);
  }

  return {};
}

function makeTrainCar(bodyColor, isEngine) {
  const car = new THREE.Group();
  addMesh(car, new THREE.BoxGeometry(0.7, 0.58, 1.02), matte(bodyColor), [0, 0.42, 0]);
  addMesh(car, new THREE.BoxGeometry(0.78, 0.13, 1.12), matte(COLORS.purple), [0, 0.77, 0]);
  addMesh(car, new THREE.BoxGeometry(0.72, 0.12, 1.04), matte(COLORS.yellow), [0, 0.25, 0]);
  for (const side of [-1, 1]) {
    for (const z of [-0.28, 0.28]) {
      addMesh(car, new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10), matte(COLORS.purple), [side * 0.37, 0.15, z], {
        rotation: [0, 0, Math.PI / 2],
      });
    }
    addMesh(car, new THREE.BoxGeometry(0.04, 0.22, 0.32), matte(COLORS.sky), [side * 0.36, 0.52, 0.06], { cast: false });
  }
  addMesh(car, new THREE.BoxGeometry(0.5, 0.16, 0.06), matte(COLORS.sky), [0, 0.5, 0.52], { cast: false });
  if (isEngine) {
    addMesh(car, new THREE.CylinderGeometry(0.11, 0.14, 0.36, 8), matte(COLORS.purple), [0, 0.98, -0.2]);
    addMesh(car, new THREE.CylinderGeometry(0.16, 0.12, 0.12, 8), matte(COLORS.coral), [0, 1.18, -0.2]);
    addMesh(car, new THREE.BoxGeometry(0.46, 0.1, 0.18), matte(COLORS.yellow), [0, 0.87, 0.42]);
  }
  return car;
}

function buildRel(group, env) {
  const centerX = 0;
  const centerZ = -0.2;
  const rx = 2.5;
  const rz = 1.62;

  const track = addMesh(
    group,
    new THREE.TorusGeometry(2.56, 0.085, 6, 64),
    matte(COLORS.trunkDark),
    [centerX, 0.09, centerZ],
    { rotation: [Math.PI / 2, 0, 0], cast: false },
  );
  track.scale.set(1, 0.64, 1);
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2;
    addMesh(group, new THREE.BoxGeometry(0.44, 0.05, 0.1), matte(COLORS.trunk), [
      centerX + Math.cos(angle) * rx,
      0.035,
      centerZ + Math.sin(angle) * rz,
    ], { rotation: [0, -angle, 0], cast: false });
  }

  const cars = [
    makeTrainCar(COLORS.yellow, true),
    makeTrainCar(COLORS.coral, false),
    makeTrainCar(COLORS.mint, false),
  ];
  for (const car of cars) group.add(car);

  const stationPositions = [
    [-3.75, 1.55],
    [-2.7, 3.25],
    [0.0, 3.95],
    [2.7, 3.25],
    [3.75, 1.45],
    [-4.05, -0.8],
  ];
  const stationPalette = [COLORS.yellow, COLORS.mint, COLORS.coral, COLORS.sky, COLORS.yellow, COLORS.mint];
  env.data.experience.forEach((job, index) => {
    const [x, z] = stationPositions[index % stationPositions.length];
    const station = new THREE.Group();
    station.position.set(x, 0, z);
    station.userData.experienceIndex = index;
    group.add(station);
    addMesh(station, new THREE.CylinderGeometry(0.16, 0.22, 1.08, 7), matte(COLORS.purple), [0, 0.54, 0]);
    addMesh(station, new THREE.CylinderGeometry(0.34, 0.4, 0.2, 8), matte(stationPalette[index % stationPalette.length]), [0, 0.1, 0]);
    const label = makeLabelPlane(job.company, job.role, 1.96, 0.64, { accent: stationPalette[index % stationPalette.length] });
    label.position.set(0, 1.38, 0.04);
    station.add(label);
    addMesh(station, new THREE.SphereGeometry(0.12, 8, 6), matte(stationPalette[index % stationPalette.length]), [0, 1.84, 0]);
  });

  env.animators.push((delta, elapsed) => {
    const speed = env.reduceMotion ? 0 : 0.32;
    const baseAngle = elapsed * speed;
    cars.forEach((car, index) => {
      const angle = baseAngle - index * 0.44;
      const x = centerX + Math.cos(angle) * rx;
      const z = centerZ + Math.sin(angle) * rz;
      const dx = -Math.sin(angle) * rx;
      const dz = Math.cos(angle) * rz;
      car.position.set(x, 0.04, z);
      car.rotation.y = Math.atan2(dx, dz);
    });
  });
  return {};
}

function createFloatingTrophy(scale) {
  const trophy = new THREE.Group();
  addMesh(trophy, new THREE.CylinderGeometry(0.22, 0.32, 0.14, 8), matte(COLORS.purple), [0, 0, 0]);
  addMesh(trophy, new THREE.CylinderGeometry(0.09, 0.13, 0.34, 8), matte(COLORS.yellow), [0, 0.24, 0]);
  addMesh(trophy, new THREE.CylinderGeometry(0.34, 0.22, 0.48, 10), matte(COLORS.yellow), [0, 0.65, 0]);
  for (const side of [-1, 1]) {
    addMesh(trophy, new THREE.TorusGeometry(0.18, 0.055, 6, 12, Math.PI), matte(COLORS.yellow), [side * 0.35, 0.68, 0], {
      rotation: [0, 0, side * -Math.PI / 2],
    });
  }
  const star = createStarMesh();
  star.scale.setScalar(0.42);
  star.position.set(0, 1.03, 0.14);
  trophy.add(star);
  trophy.scale.setScalar(scale);
  return trophy;
}

function buildMenara(group, env) {
  const tower = new THREE.Group();
  tower.position.set(-1.7, 0, -2.35);
  group.add(tower);
  const levels = [
    { rTop: 1.05, rBottom: 1.26, y: 0.48, color: COLORS.yellow },
    { rTop: 0.88, rBottom: 1.06, y: 1.36, color: 0xfff4cf },
    { rTop: 0.7, rBottom: 0.89, y: 2.24, color: COLORS.mint },
    { rTop: 0.52, rBottom: 0.71, y: 3.12, color: COLORS.sky },
  ];
  for (const level of levels) {
    addMesh(tower, new THREE.CylinderGeometry(level.rTop, level.rBottom, 0.9, 6), matte(level.color), [0, level.y, 0]);
  }
  addMesh(tower, new THREE.ConeGeometry(0.88, 1.0, 6), matte(COLORS.coral), [0, 4.05, 0]);
  addMesh(tower, new THREE.SphereGeometry(0.16, 8, 6), matte(COLORS.yellow), [0, 4.62, 0]);
  addMesh(tower, new THREE.BoxGeometry(0.42, 0.68, 0.1), matte(COLORS.coral), [0, 0.42, 1.14]);
  addMesh(tower, new THREE.BoxGeometry(0.3, 0.34, 0.08), matte(COLORS.yellow), [-0.44, 1.38, 0.92]);
  addMesh(tower, new THREE.BoxGeometry(0.3, 0.34, 0.08), matte(COLORS.yellow), [0.44, 1.38, 0.92]);
  addMesh(tower, new THREE.BoxGeometry(0.28, 0.32, 0.08), matte(COLORS.coral), [0, 2.3, 0.72]);

  const orbiters = [];
  for (let i = 0; i < 3; i += 1) {
    const trophy = createFloatingTrophy(i === 0 ? 0.72 : 0.56);
    group.add(trophy);
    orbiters.push({ object: trophy, phase: i * 2.1 + 0.6, radius: 1.65 + i * 0.42, height: 2.3 + i * 0.72, speed: 0.42 + i * 0.08 });
  }

  const certs = env.data.certifications.slice(0, 2);
  const certNodes = [];
  const certPositions = [
    [1.95, 2.55, -2.35],
    [1.8, 1.25, -1.95],
  ];
  certs.forEach((cert, index) => {
    const node = new THREE.Group();
    const [x, y, z] = certPositions[index];
    node.position.set(x, y, z);
    node.rotation.y = -0.24 + index * 0.14;
    group.add(node);
    addMesh(node, new THREE.BoxGeometry(1.9, 1.02, 0.1), matte(COLORS.purple), [0, 0, 0]);
    addMesh(node, new THREE.BoxGeometry(1.78, 0.9, 0.11), matte(COLORS.cream), [0, 0, 0.02]);
    const text = cert.text.split(" · ");
    const label = makeLabelPlane(cert.title, text.slice(0, 2).join(" · "), 1.66, 0.78, {
      accent: index === 0 ? COLORS.coral : COLORS.yellow,
    });
    label.position.z = 0.09;
    node.add(label);
    addMesh(node, new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), matte(COLORS.yellow), [-0.68, -0.34, 0.12], {
      rotation: [Math.PI / 2, 0, 0],
      cast: false,
    });
    certNodes.push({ node, baseY: y, phase: index * 1.7 });
  });

  env.animators.push((delta, elapsed) => {
    orbiters.forEach((item) => {
      const angle = item.phase + (env.reduceMotion ? 0 : elapsed * item.speed);
      const x = -1.7 + Math.cos(angle) * item.radius;
      const z = -2.35 + Math.sin(angle) * item.radius * 0.62;
      const y = item.height + (env.reduceMotion ? 0 : Math.sin(elapsed * 1.5 + item.phase) * 0.16);
      item.object.position.set(x, y, z);
      item.object.rotation.y = env.reduceMotion ? 0.2 : elapsed * 0.55 + item.phase;
    });
    certNodes.forEach((item) => {
      item.node.position.y = item.baseY + (env.reduceMotion ? 0 : Math.sin(elapsed * 1.3 + item.phase) * 0.1);
      item.node.rotation.y = -0.24 + (env.reduceMotion ? 0 : Math.sin(elapsed * 0.9 + item.phase) * 0.08);
    });
  });
  return {};
}

function buildGaleriAngin(group, env) {
  const posts = [-3.05, 3.0];
  for (const x of posts) {
    addMesh(group, new THREE.CylinderGeometry(0.085, 0.11, 2.95, 7), matte(COLORS.trunk), [x, 1.47, -2.82]);
    addMesh(group, new THREE.SphereGeometry(0.14, 8, 6), matte(COLORS.yellow), [x, 2.98, -2.82]);
  }
  addMesh(group, new THREE.BoxGeometry(6.12, 0.06, 0.06), matte(COLORS.trunkDark), [0, 2.86, -2.84], { cast: false });

  const swayers = [];
  const count = env.data.posters.length;
  for (let i = 0; i < count; i += 1) {
    const x = lerpNumber(-2.25, 2.3, count > 1 ? i / (count - 1) : 0.5);
    const poster = new THREE.Group();
    poster.position.set(x, 2.83, -2.8);
    poster.userData.posterIndex = i;
    group.add(poster);

    for (const side of [-0.33, 0.33]) {
      addMesh(poster, new THREE.BoxGeometry(0.08, 0.2, 0.1), matte(COLORS.yellow), [side, 0.02, 0.02], { cast: false });
    }
    addMesh(poster, new THREE.BoxGeometry(1.08, 1.5, 0.035), matte(COLORS.purple), [0, -0.82, -0.01], { cast: false });
    addPicturePlane(poster, env.data.posters[i].image, 1.0, 1.42, [0, -0.82, 0.02]);
    swayers.push({ object: poster, phase: i * 0.92 });
  }

  env.animators.push((delta, elapsed) => {
    for (const item of swayers) {
      if (env.reduceMotion) {
        item.object.rotation.x = 0.02;
        item.object.rotation.z = 0;
        continue;
      }
      item.object.rotation.x = 0.04 + Math.sin(elapsed * 1.55 + item.phase) * 0.13;
      item.object.rotation.z = Math.sin(elapsed * 1.08 + item.phase * 1.7) * 0.035;
    }
  });
  return {};
}

function buildKampus(group, env) {
  const education = env.data.education;
  const placements = [
    { x: -3.0, z: -1.95, top: 0.18, color: COLORS.sky },
    { x: -0.8, z: -2.5, top: 0.56, color: COLORS.mint },
    { x: 1.85, z: -2.45, top: 0.98, color: COLORS.yellow },
  ];
  for (const spot of placements) {
    addMesh(group, new THREE.CylinderGeometry(0.96, 1.12, spot.top, 12), matte(spot.color), [spot.x, spot.top / 2, spot.z]);
  }

  for (let i = 1; i < 3; i += 1) {
    const from = placements[i - 1];
    const to = placements[i];
    for (let step = 1; step <= 3; step += 1) {
      const t = step / 4;
      const x = lerpNumber(from.x, to.x, t);
      const z = lerpNumber(from.z, to.z, t);
      const y = lerpNumber(from.top, to.top, t);
      addMesh(group, new THREE.CylinderGeometry(0.22, 0.24, 0.09, 8), matte(COLORS.sand), [x, y + 0.02, z], {
        cast: false,
        receive: true,
      });
    }
  }

  const gate = new THREE.Group();
  gate.position.set(placements[0].x, 0, placements[0].z);
  group.add(gate);
  for (const side of [-0.78, 0.78]) {
    addMesh(gate, new THREE.CylinderGeometry(0.08, 0.11, 2.2, 6), matte(COLORS.trunkDark), [side, 1.1, 0]);
  }
  addMesh(gate, new THREE.BoxGeometry(2.05, 0.22, 0.24), matte(COLORS.coral), [0, 2.18, 0]);
  addMesh(gate, new THREE.BoxGeometry(0.4, 0.26, 0.28), matte(COLORS.yellow), [-0.78, 2.42, 0]);
  addMesh(gate, new THREE.BoxGeometry(0.4, 0.26, 0.28), matte(COLORS.yellow), [0.78, 2.42, 0]);
  const gateLabel = makeLabelPlane(education[0].school, education[0].date, 2.35, 0.68, { accent: COLORS.sky });
  gateLabel.position.set(0, 2.78, 0.02);
  gate.add(gateLabel);

  const mid = placements[1];
  addMesh(group, new THREE.CylinderGeometry(0.05, 0.06, 1.6, 6), matte(COLORS.purple), [mid.x - 0.78, mid.top + 0.8, mid.z - 0.18]);
  const midLabel = makeLabelPlane(education[1]?.school || "Bangkit Academy", education[1]?.date || "", 2.15, 0.64, {
    accent: COLORS.mint,
  });
  midLabel.position.set(mid.x - 0.78, mid.top + 1.72, mid.z - 0.18);
  group.add(midLabel);
  addMesh(group, new THREE.BoxGeometry(0.46, 0.3, 0.34), matte(COLORS.coral), [mid.x + 0.28, mid.top + 0.15, mid.z + 0.15]);

  const top = placements[2];
  const cap = new THREE.Group();
  cap.position.set(top.x, top.top + 0.42, top.z);
  group.add(cap);
  addMesh(cap, new THREE.CylinderGeometry(0.3, 0.34, 0.26, 10), matte(COLORS.purple), [0, 0, 0]);
  addMesh(cap, new THREE.BoxGeometry(0.98, 0.08, 0.98), matte(COLORS.purple), [0, 0.18, 0], { rotation: [0, 0.12, 0] });
  addMesh(cap, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5), matte(COLORS.yellow), [0.46, 0.06, 0.12], {
    rotation: [0, 0, -0.28],
    cast: false,
  });
  addMesh(cap, new THREE.SphereGeometry(0.075, 8, 6), matte(COLORS.yellow), [0.54, -0.18, 0.14]);
  const topLabel = makeLabelPlane(education[0].note, "Lulus 2026", 2.05, 0.62, { accent: COLORS.yellow });
  topLabel.position.set(top.x, top.top + 1.72, top.z + 0.05);
  group.add(topLabel);
  addMesh(group, new THREE.CylinderGeometry(0.035, 0.04, 1.1, 5), matte(COLORS.purple), [top.x, top.top + 1.14, top.z], { cast: false });

  env.animators.push((delta, elapsed) => {
    if (env.reduceMotion) return;
    cap.position.y = top.top + 0.42 + Math.sin(elapsed * 1.7) * 0.055;
    cap.rotation.y = Math.sin(elapsed * 0.55) * 0.18;
  });
  return {};
}

function buildPos(group, env) {
  const { profile, posters } = env.data;
  void posters;

  const post = new THREE.Group();
  post.position.set(-2.25, 0, -2.4);
  group.add(post);
  addMesh(post, new THREE.BoxGeometry(2.42, 1.62, 1.92), matte(0xfff4cf), [0, 0.81, 0]);
  addMesh(post, new THREE.ConeGeometry(1.86, 1.12, 4), matte(COLORS.coral), [0, 2.08, 0], {
    rotation: [0, Math.PI / 4, 0],
    scale: [1.22, 1, 1],
  });
  addMesh(post, new THREE.BoxGeometry(0.6, 1.02, 0.12), matte(COLORS.mint), [0, 0.51, 0.98]);
  addMesh(post, new THREE.BoxGeometry(0.98, 0.62, 0.14), matte(COLORS.yellow), [0, 1.34, 1.0]);
  addMesh(post, new THREE.BoxGeometry(0.8, 0.12, 0.16), matte(COLORS.coral), [0, 1.44, 1.06], { rotation: [0, 0, 0.5] });
  addMesh(post, new THREE.BoxGeometry(0.8, 0.12, 0.16), matte(COLORS.coral), [0, 1.24, 1.06], { rotation: [0, 0, -0.5] });

  const inbox = new THREE.Group();
  inbox.position.set(-4.05, 0, 0.65);
  group.add(inbox);
  addMesh(inbox, new THREE.CylinderGeometry(0.08, 0.1, 1.12, 6), matte(COLORS.trunk), [0, 0.56, 0]);
  addMesh(inbox, new THREE.BoxGeometry(0.72, 0.52, 0.55), matte(COLORS.coral), [0, 1.28, 0]);
  addMesh(inbox, new THREE.CylinderGeometry(0.36, 0.36, 0.55, 10, 1, false, 0, Math.PI), matte(COLORS.coral), [0, 1.54, 0], {
    rotation: [0, 0, Math.PI / 2],
  });
  addMesh(inbox, new THREE.BoxGeometry(0.08, 0.42, 0.08), matte(COLORS.yellow), [0.38, 1.72, 0]);

  const title = makeLabelPlane("Kantor Pos Lebah", profile.name, 2.55, 0.72, { accent: COLORS.coral });
  title.position.set(-2.25, 3.12, -2.38);
  group.add(title);

  const portal = new THREE.Group();
  portal.position.set(2.55, 3.0, -2.45);
  group.add(portal);
  const outerRing = addMesh(portal, new THREE.TorusGeometry(0.68, 0.1, 8, 28), matte(COLORS.yellow, { emissive: 0xffb300, emissiveIntensity: 0.25 }), [0, 0, 0]);
  const innerRing = addMesh(portal, new THREE.TorusGeometry(0.5, 0.06, 8, 24), matte(COLORS.coral), [0, 0, 0.02]);
  const portalCore = addMesh(
    portal,
    new THREE.CircleGeometry(0.45, 24),
    new THREE.MeshBasicMaterial({ color: COLORS.sky, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    [0, 0, 0],
    { cast: false },
  );
  portalCore.castShadow = false;
  addMesh(portal, new THREE.BoxGeometry(0.38, 0.26, 0.04), matte(COLORS.cream), [0, 0, 0.14], { cast: false });
  addMesh(portal, new THREE.BoxGeometry(0.24, 0.06, 0.05), matte(COLORS.coral), [0, 0.02, 0.17], {
    rotation: [0, 0, 0.55],
    cast: false,
  });
  const emailLabel = makeLabelPlane("Email", profile.email, 2.55, 0.68, { accent: COLORS.sky });
  emailLabel.position.set(2.55, 2.04, -2.4);
  group.add(emailLabel);

  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-2.25, 2.42, -2.1),
    new THREE.Vector3(-0.6, 4.45, -1.1),
    new THREE.Vector3(1.4, 4.35, -1.7),
    new THREE.Vector3(2.55, 3.05, -2.35),
  );
  const letters = [];
  const letterCount = 6;
  for (let i = 0; i < letterCount; i += 1) {
    const letter = new THREE.Group();
    addMesh(letter, new THREE.BoxGeometry(0.4, 0.27, 0.055), matte(COLORS.cream), [0, 0, 0]);
    addMesh(letter, new THREE.BoxGeometry(0.26, 0.055, 0.06), matte(COLORS.coral), [0, 0.02, 0.005], {
      rotation: [0, 0, 0.55],
      cast: false,
    });
    group.add(letter);
    letters.push({ object: letter, offset: i / letterCount });
  }

  env.animators.push((delta, elapsed) => {
    const spin = env.reduceMotion ? 0.15 : elapsed * 0.55;
    outerRing.rotation.z = spin;
    innerRing.rotation.z = -spin * 1.3;
    const scale = env.reduceMotion ? 1 : 1 + Math.sin(elapsed * 2.2) * 0.05;
    portal.scale.setScalar(scale);
    for (const item of letters) {
      const t = (env.reduceMotion ? 0.45 + item.offset * 0.05 : elapsed * 0.2 + item.offset) % 1;
      const point = curve.getPoint(t);
      item.object.position.copy(point);
      item.object.rotation.set(Math.sin(t * Math.PI * 2) * 0.25, Math.sin(t * Math.PI) * 0.7, Math.sin(t * Math.PI) * 0.35);
      const pop = Math.min(1, t * 12) * Math.min(1, (1 - t) * 12);
      item.object.scale.setScalar(Math.max(0.01, pop));
    }
  });
  return {};
}

function decorateIsland(island, theme, index, env) {
  let result = {};
  if (index === 0) result = buildSarang(island, env);
  else if (index === 1) result = buildPondok(island, env);
  else if (index === 2) result = buildKebun(island, env);
  else if (index === 3) result = buildProyek(island, env);
  else if (index === 4) result = buildRel(island, env);
  else if (index === 5) result = buildMenara(island, env);
  else if (index === 6) result = buildGaleriAngin(island, env);
  else if (index === 7) result = buildKampus(island, env);
  else if (index === 8) result = buildPos(island, env);
  void theme;
  return {
    flowers: result.flowers || [],
    portalObjects: result.portalObjects || {},
  };
}

function createRouteObject(island, route, index) {
  const group = new THREE.Group();
  const spot = route.spot || [-2.7, 2.3];
  group.position.set(spot[0], 0, spot[1]);
  group.userData.routeId = route.id;
  island.group.add(group);

  if (route.type === "train") {
    addMesh(group, new THREE.BoxGeometry(1.5, 0.16, 0.86), matte(COLORS.trunk), [0, 0.08, 0]);
    addMesh(group, new THREE.BoxGeometry(1.32, 0.08, 0.68), matte(COLORS.sand), [0, 0.18, 0], { cast: false });
    addMesh(group, new THREE.CylinderGeometry(0.06, 0.08, 1.15, 6), matte(COLORS.purple), [-0.52, 0.72, -0.16]);
    addMesh(group, new THREE.CylinderGeometry(0.06, 0.08, 1.15, 6), matte(COLORS.purple), [0.52, 0.72, -0.16]);
    addMesh(group, new THREE.BoxGeometry(1.3, 0.1, 0.1), matte(COLORS.coral), [0, 1.3, -0.16]);
    addMesh(group, new THREE.BoxGeometry(0.9, 0.46, 0.62), matte(COLORS.yellow), [0, 0.52, 0]);
    addMesh(group, new THREE.BoxGeometry(0.98, 0.1, 0.7), matte(COLORS.purple), [0, 0.79, 0]);
    addMesh(group, new THREE.BoxGeometry(0.24, 0.18, 0.08), matte(COLORS.sky), [0, 0.56, 0.32], { cast: false });
    const label = makeLabelPlane(route.label, `ke ${route.destinationLabel}`, 2.2, 0.64, {
      accent: route.accent || COLORS.yellow,
    });
    label.position.set(0, 1.72, -0.08);
    group.add(label);
  } else {
    const puffMat = matte(0xffffff, { roughness: 1 });
    addMesh(group, new THREE.IcosahedronGeometry(0.54, 1), puffMat, [0, 0.38, 0], {
      scale: [1.45, 0.56, 1.12],
      cast: false,
    });
    addMesh(group, new THREE.IcosahedronGeometry(0.38, 1), puffMat, [-0.52, 0.4, 0.12], {
      scale: [1.1, 0.72, 1],
      cast: false,
    });
    addMesh(group, new THREE.IcosahedronGeometry(0.42, 1), puffMat, [0.46, 0.36, -0.08], {
      scale: [1.05, 0.66, 1],
      cast: false,
    });
    const ring = addMesh(
      group,
      new THREE.TorusGeometry(0.76, 0.055, 6, 22),
      matte(COLORS.yellow, { emissive: 0xffb300, emissiveIntensity: 0.28 }),
      [0, 0.72, 0],
      { rotation: [Math.PI / 2, 0, 0], cast: false },
    );
    ring.userData.spin = index * 0.4;
    const label = makeLabelPlane(route.label, `ke ${route.destinationLabel}`, 2.25, 0.64, {
      accent: route.accent || COLORS.sky,
    });
    label.position.set(0, 1.72, 0);
    group.add(label);
  }

  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
  );
  hit.position.set(0, 0.72, 0);
  group.add(hit);

  return {
    route,
    islandIndex: index,
    object: group,
    hitObject: hit,
    position: { x: island.x + spot[0], z: spot[1] },
    radius: 1.75,
  };
}

function findMarker(object, stopAt) {
  let current = object;
  while (current && current !== stopAt) {
    const data = current.userData;
    if (data) {
      if (data.routeId || data.flowerId) return current;
      if (data.action || data.projectId || data.toggleId) return current;
      if (Number.isInteger(data.experienceIndex) || Number.isInteger(data.posterIndex)) return current;
    }
    current = current.parent;
  }
  return null;
}

function createIsland(def, index, scene, sharedEnv) {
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

  const env = {
    data: sharedEnv.data,
    routes: sharedEnv.routes.filter((route) => route.from === def.id),
    reduceMotion: sharedEnv.reduceMotion,
    islandIndex: index,
    animators: [],
    interactHandlers: sharedEnv.interactHandlers,
  };
  const decoration = decorateIsland(group, theme, index, env);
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

  const islandFlowers = decoration.flowers || [];
  for (const flower of islandFlowers) flower.islandIndex = index;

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
    env,
    flowers: islandFlowers,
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

export function createWorld(scene, islandDefs, options = {}) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const routeDefs = options.routes || [];
  const data = options.data || {};
  const interactHandlers = new Map();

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

  const sharedEnv = { data, routes: routeDefs, reduceMotion, interactHandlers };
  const islands = islandDefs.map((def, index) => createIsland(def, index, world, sharedEnv));

  for (let i = 0; i < islands.length - 1; i += 1) {
    createBridge(world, islands[i].x, islands[i + 1].x);
  }

  const routeObjects = [];
  for (const route of routeDefs) {
    if (route.type === "flower") continue;
    const source = islands.find((island) => island.id === route.from);
    if (!source) continue;
    routeObjects.push(createRouteObject(source, route, source.index));
  }

  const allAnimators = [];
  const interactables = [];
  const flowers = [];
  for (const island of islands) {
    allAnimators.push(...island.env.animators);
    flowers.push(...island.flowers);
    island.group.traverse((object) => {
      if (!object.isMesh) return;
      const marker = findMarker(object, island.group);
      if (marker) interactables.push(object);
    });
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

  const pickables = [
    ...collectables.map((star) => star.hitObject),
    ...islands.map((island) => island.hitMesh),
    ...interactables,
  ];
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
    for (const animator of allAnimators) animator(delta, elapsed);
  }

  function bloomFlower(islandIndex, flowerId) {
    const flower = flowers.find((item) => item.islandIndex === islandIndex && item.id === flowerId);
    if (!flower) return null;
    flower.target = 1;
    return flower;
  }

  function interact(actionId) {
    const handler = interactHandlers.get(actionId);
    return handler ? handler() : null;
  }

  return {
    islands,
    collectables,
    pickables,
    routes: routeDefs,
    routeObjects,
    interactables,
    flowers,
    playRadius: PLAY_RADIUS,
    bridgeHalfWidth: BRIDGE_HALF_WIDTH,
    signOffset: { x: 2.5, z: -1.7 },
    clampToWalkable,
    getIslandIndexAt,
    setFocus,
    update,
    bloomFlower,
    interact,
    isReducedMotion: reduceMotion,
  };
}
