import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js';

const api = window.__LIFE_CITY;
if (!api) throw new Error('LIFE CITY scene hooks are unavailable');

const loader = new GLTFLoader();
const ASSETS = {
  car: 'https://cdn.mint.gg/owned-artifacts/60187383c915c71fb258f1bc35c4ad3f73753b0fbe9a8ea699e570371092adf3',
  building: 'https://cdn.mint.gg/owned-artifacts/45dece1a5ddba598c2d931ff6c5715c9efe5457bd4642381aed5af4e02e15aed'
};

function normalizeModel(root, width, height, depth, faceNegativeZ = false) {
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
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of mats) {
        if ('envMapIntensity' in mat) mat.envMapIntensity = 1.15;
        if ('roughness' in mat && mat.roughness > 0.9) mat.roughness = 0.72;
      }
    }
  });
  return root;
}

function clearGroup(group) {
  for (const child of [...group.children]) {
    group.remove(child);
    child.traverse?.(node => {
      if (node.geometry) node.geometry.dispose();
    });
  }
}

loader.load(ASSETS.car, gltf => {
  const template = gltf.scene;
  normalizeModel(template, 2.08, 1.95, 4.25, true);
  clearGroup(api.car);
  api.car.add(template);
  api.car.userData.realisticModelLoaded = true;

  // Traffic uses the same licensed model, with shared GPU geometry and materials.
  for (const entry of api.traffic) {
    const clone = template.clone(true);
    clone.traverse(node => {
      if (node.isMesh) {
        node.geometry = node.geometry;
        if (Array.isArray(node.material)) node.material = node.material.map(m => m.clone());
        else if (node.material) node.material = node.material.clone();
      }
    });
    entry.g.clear();
    entry.g.add(clone);
  }
  console.info('LIFE CITY: realistic CC0 car model loaded');
}, undefined, error => console.warn('Car GLB could not be loaded; keeping procedural car.', error));

loader.load(ASSETS.building, gltf => {
  const template = gltf.scene;
  const candidates = [...api.buildingColliders]
    .sort((a,b) => Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))
    .slice(0, 18);

  for (const b of candidates) {
    // Hide the old box facade and its trim only inside this building footprint.
    for (const object of api.scene.children) {
      if (!object.isMesh || !object.geometry) continue;
      const p = object.position;
      if (Math.abs(p.x-b.x) < b.w*.56 && Math.abs(p.z-b.z) < b.d*.56 && p.y > .35 && p.y < b.h+2) {
        object.visible = false;
      }
    }
    const model = template.clone(true);
    normalizeModel(model, b.w*.92, b.h*.98, b.d*.92, false);
    const placement = new THREE.Group();
    placement.position.set(b.x, 0, b.z);
    placement.add(model);
    api.scene.add(placement);
  }
  console.info('LIFE CITY: realistic CC0 building models loaded');
}, undefined, error => console.warn('Building GLB could not be loaded; keeping procedural buildings.', error));
