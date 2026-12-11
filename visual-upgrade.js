import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js';

const api = window.__LIFE_CITY;
if (!api) throw new Error('LIFE CITY scene hooks are unavailable');

const loader = new GLTFLoader();
const ASSETS = {
  cars: [
    'https://cdn.mint.gg/owned-artifacts/44048b778fd709ca571412a52be58e98c2d360ea67c84f4b93bb5bc2db48fe8e', // 1990s pop-up headlight coupe
    'https://cdn.mint.gg/owned-artifacts/3d80b817897f45fb03c0b2e40a1e98f76e46e3c38f81b7792763ccce1e07dd3d', // 1990s tuner coupe
    'https://cdn.mint.gg/owned-artifacts/58c40d2dade627450d5110a2312d67cbe22cb82a397dfbca597ccce260a3f492'  // 1970s Japanese coupe
  ],
  japaneseHouse: 'https://cdn.mint.gg/owned-artifacts/5e80698db3ae8ebcb8cdc9ec6351c6e520bf0a5120e8166c9498b6f2c7e28df9',
  vendingMachine: 'https://cdn.mint.gg/owned-artifacts/817d1e947679ef6fabfd0d83ad47882095649697c66845564c972e24d3698f20',
  cherryTree: 'https://cdn.mint.gg/owned-artifacts/6a02fd713080a1a56221b765844fe32163035159d353650b1b3040e59a5c981e'
};

function loadGLB(url) {
  return new Promise((resolve, reject) => loader.load(url, gltf => resolve(gltf.scene), undefined, reject));
}

function fitModel(root, width, height, depth, faceNegativeZ = false) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const size = bounds.getSize(new THREE.Vector3());
  const scale = Math.min(width / Math.max(size.x, 0.001), height / Math.max(size.y, 0.001), depth / Math.max(size.z, 0.001));
  root.scale.setScalar(scale);
  if (faceNegativeZ) root.rotation.y = Math.PI;
  root.updateMatrixWorld(true);
  const fitted = new THREE.Box3().setFromObject(root);
  const center = fitted.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= fitted.min.y;
  root.traverse(node => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    if (node.material) {
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of materials) {
        if ('envMapIntensity' in mat) mat.envMapIntensity = 1.1;
        if ('roughness' in mat && mat.roughness > 0.9) mat.roughness = 0.72;
      }
    }
  });
  return root;
}

function removeChildren(group) {
  for (const child of [...group.children]) group.remove(child);
}

function hideOldBuilding(b) {
  for (const object of api.scene.children) {
    if (!object.isMesh || !object.geometry) continue;
    const p = object.position;
    if (Math.abs(p.x - b.x) < b.w * 0.56 &&
        Math.abs(p.z - b.z) < b.d * 0.56 &&
        p.y > 0.35 && p.y < b.h + 3) object.visible = false;
  }
}

function addJapaneseStreetProps(treeTemplate, vendingTemplate) {
  // A small Japanese neighbourhood pass: sakura along sidewalks and vending machines by shops.
  const treeSpots = [
    [-34, 13], [-76, -13], [34, -13], [76, 13],
    [13, 76], [-13, -76], [137, 13], [-137, -13],
    [13, 137], [-13, -137], [199, 13], [-199, -13]
  ];
  for (const [x, z] of treeSpots) {
    const tree = treeTemplate.clone(true);
    fitModel(tree, 7.5, 9.5, 7.5);
    tree.position.set(x, 0, z);
    api.scene.add(tree);
  }

  const vendingSpots = [
    [-24, 16, 0], [24, -16, Math.PI],
    [76, 16, 0], [-76, -16, Math.PI],
    [16, 76, Math.PI / 2], [-16, -76, -Math.PI / 2],
    [138, 16, 0], [-138, -16, Math.PI]
  ];
  for (const [x, z, rotation] of vendingSpots) {
    const machine = vendingTemplate.clone(true);
    fitModel(machine, 1.65, 2.75, 1.25);
    machine.position.set(x, 0, z);
    machine.rotation.y = rotation;
    api.scene.add(machine);
  }
}

async function upgradeWorld() {
  const carResults = await Promise.allSettled(ASSETS.cars.map(loadGLB));
  const carTemplates = carResults
    .filter(result => result.status === 'fulfilled')
    .map(result => result.value);

  if (carTemplates.length) {
    carTemplates.forEach(model => fitModel(model, 2.08, 1.95, 4.25, true));

    // The player's starter car becomes a proper 1990s JDM coupe.
    removeChildren(api.car);
    api.car.add(carTemplates[0].clone(true));
    api.car.userData.realisticModelLoaded = true;

    // Mix three distinct classic Japanese silhouettes into moving traffic.
    api.traffic.forEach((entry, index) => {
      const template = carTemplates[index % carTemplates.length];
      const clone = template.clone(true);
      entry.g.traverse(node => {
        if (node.isMesh) node.geometry?.dispose();
      });
      removeChildren(entry.g);
      entry.g.add(clone);
    });
    console.info('LIFE CITY: classic Japanese car fleet loaded', carTemplates.length);
  } else {
    console.warn('LIFE CITY: JDM models unavailable; keeping procedural cars.');
  }

  const [houseResult, treeResult, vendingResult] = await Promise.allSettled([
    loadGLB(ASSETS.japaneseHouse),
    loadGLB(ASSETS.cherryTree),
    loadGLB(ASSETS.vendingMachine)
  ]);

  if (houseResult.status === 'fulfilled') {
    const houseTemplate = houseResult.value;
    const candidates = [...api.buildingColliders]
      .filter(b => Math.abs(b.x) < 225 && Math.abs(b.z) < 225)
      .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))
      .filter((b, i) => i % 2 === 0)
      .slice(0, 20);

    candidates.forEach((b, index) => {
      hideOldBuilding(b);
      const house = houseTemplate.clone(true);
      fitModel(house, Math.min(b.w * 0.94, 26), Math.min(b.h * 0.96, 17), Math.min(b.d * 0.94, 25));
      const placement = new THREE.Group();
      placement.position.set(b.x, 0, b.z);
      placement.rotation.y = (index % 4) * Math.PI / 2;
      placement.add(house);
      api.scene.add(placement);
    });
    console.info('LIFE CITY: Japanese neighbourhood buildings loaded', candidates.length);
  } else {
    console.warn('LIFE CITY: Japanese house model unavailable; keeping procedural buildings.');
  }

  if (treeResult.status === 'fulfilled' && vendingResult.status === 'fulfilled') {
    addJapaneseStreetProps(treeResult.value, vendingResult.value);
    console.info('LIFE CITY: sakura and vending machines loaded');
  } else {
    console.warn('LIFE CITY: some Japanese street props could not be loaded.');
  }
}

upgradeWorld().catch(error => console.warn('LIFE CITY asset upgrade failed; original world remains playable.', error));
