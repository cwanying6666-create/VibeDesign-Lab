import * as T from 'three';

// Original Pen lE3y8 coordinates; PNG exports already include rotation and shadow.
const stickers = [
  { id: 'onej4', x: 37.9576, y: 427.0202, width: 139.3333, height: 102.6667 },
  { id: 'mEp2o', x: 1238, y: 363, width: 114, height: 115 },
  { id: 'iUgaT', x: 1148, y: 469, width: 90, height: 80 },
  { id: 'yCb51', x: 1200, y: 85, width: 104.2167, height: 72.15 },
  { id: 'r9yfJu', x: 1152, y: 216, width: 171.3333, height: 106.3333 },
  { id: 'RYIAn', x: 162, y: 509, width: 134.3333, height: 102.3333 },
  { id: 'QhkT8', x: 38, y: 165, width: 171.3333, height: 127.6667 },
  { id: 'ACZl7', x: 150, y: 274, width: 119, height: 119 },
  { id: 'lDSaV', x: 412, y: 40, width: 181, height: 104 },
  { id: 'X8TEKI', x: 584, y: 49, width: 423.3333, height: 113 },
];

/** Project the front-view design onto the actual wall once, keeping world-space
 * positions fixed when the user rotates the camera or resizes the viewport. */
export async function addShelfDecorations(model: T.Group) {
  const group = new T.Group();
  group.name = 'Pen original title and wall stickers';
  const camera = new T.PerspectiveCamera(38, 1440 / 810, .1, 80);
  camera.position.set(0, 3.75 + .05 + Math.sin(.04) * 15.1, 15.1);
  camera.lookAt(0, 3.75, 0);
  camera.updateMatrixWorld(true);
  const wall = new T.Plane(new T.Vector3(0, 0, 1), 1.017);
  const ray = new T.Raycaster();
  function wallPoint(x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x / 1440 * 2 - 1, 1 - y / 810 * 2), camera);
    return ray.ray.intersectPlane(wall, new T.Vector3())!;
  }
  const maps = await Promise.all(stickers.map(s => new T.TextureLoader().loadAsync(`/assets/shelf/decorations/${s.id}.webp`)));
  stickers.forEach((s, index) => {
    const corners = [wallPoint(s.x, s.y), wallPoint(s.x + s.width, s.y), wallPoint(s.x + s.width, s.y + s.height), wallPoint(s.x, s.y + s.height)];
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(corners.flatMap(p => p.toArray()), 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
    geometry.setIndex([0, 2, 1, 0, 3, 2]);
    geometry.computeVertexNormals();
    const map = maps[index];
    map.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, alphaTest: .005, toneMapped: false });
    const mesh = new T.Mesh(geometry, material);
    mesh.name = `Wall sticker — ${s.id}`;
    mesh.userData.penNode = s.id;
    group.add(mesh);
  });
  model.add(group);
  return group;
}
