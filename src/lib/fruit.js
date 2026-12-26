import {
  BufferGeometry, Float32BufferAttribute, InstancedMesh, MeshStandardMaterial,
  SRGBColorSpace, TextureLoader, Color, Vector3,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const { sin, cos, PI, round } = Math;

// Reconstruct closed, two-sided fruit around the measured contour. The polar
// profiles set thickness; local variations in the skin add fine relief.
function sculpt(texture, definition, close) {
  const [cx, cy, depth, indent] = definition;
  const image = texture.image;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
  const offset = (x, y) => (round(y) * image.width + round(x)) * 4;
  const around = close ? 144 : 52, rings = close ? 76 : 28;
  const positions = [], uv = [], faces = [];
  const radii = [];
  for (let j = 0; j < around; j++) {
    const a = 2 * PI * j / around;
    let r = 40;
    while (r < 316 && pixels[offset(cx + r*cos(a), cy - r*sin(a)) + 3] > 160) r++;
    radii.push(r - 2);
  }
  const halfWidth = Math.max(...radii);
  for (let i = 0; i <= rings; i++) {
    const phi = PI * i / rings;
    for (let j = 0; j < around; j++) {
      const a = 2 * PI * j / around;
      const r = sin(phi) * radii[j];
      const x = r * cos(a), y = r * sin(a);
      const u = cx + x * .976, v = cy - y * .976;
      const idx = offset(u, v);
      const light = (pixels[idx]*.35 + pixels[idx+1]*.55 + pixels[idx+2]*.1)/255;
      const relief = (light - .38)*.13 + .019*sin(3*a)*sin(phi);
      const cavity = i < rings/2 ? indent * Math.exp(-6*sin(phi)**2) : 0;
      const z = depth * cos(phi) * (1 + relief - cavity);
      positions.push(x/halfWidth, y/halfWidth, z);
      uv.push((u+.5)/image.width, 1-(v+.5)/image.height);
      if (i === rings) continue;
      const p = i*around + j, q = i*around + (j+1)%around;
      if (i > 0) faces.push(p, p+around, q);
      if (i < rings-1) faces.push(q, p+around, q+around);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({
    map: texture, roughness: .84, bumpMap: texture, bumpScale: .016,
  });
  return { geometry, material };
}

const profiles = {
  prune: [313, 323, .78, .17],
  date: [938, 324, .51, 0],
  raisin: [316, 943, .42, .16],
  half: [931, 944, .51, .78],
};
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

async function scan(kind, close) {
  const model = await loader.loadAsync('/models/' + kind + (close ? '' : '-lod') + '.glb');
  const { geometry, material } = model.scene.children[0];
  if (kind === 'apricot') material.color.setRGB(1,.72,.49);
  if (kind === 'walnut') material.color.setRGB(.94,.81,.65);
  material.metalness = 0;
  material.roughness = kind === 'bean' ? .65 : .95;
  material.normalScale.setScalar(kind === 'walnut' ? .86 : 1.15);
  return { geometry, material };
}

export async function makeFruit(scene, samples, macro) {
  const sources = new Map();
  const atlas = new TextureLoader().loadAsync('/models/fruit.webp').then(texture => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  });
  for (const [i, fruit] of samples.entries()) {
    const close = macro && i < 3;
    const key = fruit.kind + (close ? '-detail' : '');
    if (!sources.has(key)) {
      const profile = profiles[fruit.kind];
      const source = profile ? atlas.then(texture => sculpt(texture, profile, close)) : scan(fruit.kind, close);
      sources.set(key, { source, items: [] });
    }
    sources.get(key).items.push(fruit);
  }
  const meshes = await Promise.all([...sources.values()].map(async ({ source, items }) => {
    const { geometry, material } = await source;
    const mesh = new InstancedMesh(geometry, material, items.length);
    mesh.frustumCulled = false;
    // Quantised GLBs cannot be normalised by scaling their integer attributes.
    // Use the exact enclosing radius of all vertices as the collision boundary.
    const vertex = new Vector3();
    const pos = geometry.attributes.position;
    let radius = 0;
    for (let i=0; i<pos.count; i++) radius = Math.max(radius,vertex.fromBufferAttribute(pos,i).length());
    items.forEach((item, index) => {
      item.mesh = mesh;
      item.slot = index;
      item.unit = 1/radius;
      const tone = new Color(1, .97 + .03*item.seed, .94 + .06*item.seed);
      mesh.setColorAt(index,tone.multiplyScalar(.91 + .16*item.seed));
    });
    scene.add(mesh);
    return mesh;
  }));
  return meshes;
}
