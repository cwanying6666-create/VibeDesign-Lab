import * as T from 'three';
import { addShelfDecorations } from './shelfDecorations';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { shelfGroups, shelfSlots } from './shelfArticles';
import type { ShelfArticle } from './shelfArticles';

export type ShelfProduct = { group: T.Group; article: ShelfArticle; categoryIndex: number; baseY: number };
export const SHELF_PRODUCT_HEIGHT_SCALE = .88;
const material = (color: string, roughness = .46) => new T.MeshStandardMaterial({ color, roughness });
function canvasTexture(draw: (ctx: CanvasRenderingContext2D) => void, w = 512, h = 512) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; return texture;
}
function glowTexture() {
  return canvasTexture(c => { const g = c.createRadialGradient(256,256,0,256,256,256); g.addColorStop(0,'rgba(255,175,235,.65)'); g.addColorStop(.35,'rgba(255,175,235,.22)');g.addColorStop(1,'rgba(255,175,235,0)');c.fillStyle=g;c.fillRect(0,0,512,512); });
}
function prism(points: [number, number][], depth: number) {
  const shape = new T.Shape(); points.forEach(([x,y],i) => i ? shape.lineTo(x,y) : shape.moveTo(x,y));shape.closePath();
  const g = new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:4,steps:1});g.translate(0,0,-depth/2);return g;
}
export async function buildShelfScene() {
  const scene = new T.Scene(); scene.background = new T.Color('#fff2d9');
  const model = new T.Group(); model.name = 'AI Knowledge Store — editable model';scene.add(model);
  // Pen palette oWU2E / TsV87: keep the sign's exact lavender independent of studio exposure.
  const pink = material('#f9c3e5'), edge = material('#ffd9ed'), inset = material('#ec8abb'), purple=material('#d3c5fa');
  const signMaterial=new T.MeshBasicMaterial({color:'#d3c5fa',toneMapped:false});
  const boxGeometries = new Map<string,T.BufferGeometry>();
  function box(parent:T.Object3D,name:string,w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material,r=.035) {
    const key=[w,h,d,r].join(',');let geometry=boxGeometries.get(key);if(!geometry){geometry=r?new RoundedBoxGeometry(w,h,d,5,r):new T.BoxGeometry(w,h,d);boxGeometries.set(key,geometry);}
    const mesh=new T.Mesh(geometry,mat);mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const wallTexture=canvasTexture(c=>{
    const cell=64,columns=32,rows=16;
    c.fillStyle='#fff1d6';c.fillRect(0,0,columns*cell,rows*cell);
    c.fillStyle='#c79af1';
    for(let row=5;row<=13;row++)for(let col=9;col<=22;col++){
      if((row+col)%2===0)c.fillRect(col*cell,row*cell,cell,cell);
    }
    c.strokeStyle='#d8bddb';c.lineWidth=2;
    for(let col=0;col<=columns;col++){c.beginPath();c.moveTo(col*cell,0);c.lineTo(col*cell,rows*cell);c.stroke();}
    for(let row=0;row<=rows;row++){c.beginPath();c.moveTo(0,row*cell);c.lineTo(columns*cell,row*cell);c.stroke();}
  },2048,1024);
  box(model,'Cream tiled wall',24,12,.15,0,5,-1.1,new T.MeshBasicMaterial({map:wallTexture,toneMapped:false}),0);
  const checks=canvasTexture(c=>{c.fillStyle='#fff0d6';c.fillRect(0,0,512,512);c.fillStyle='#c69af0';c.fillRect(0,0,256,256);c.fillRect(256,256,256,256);});checks.wrapS=checks.wrapT=T.RepeatWrapping;checks.repeat.set(9,9);
  const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({map:checks,roughness:.32}));floor.name='Purple checkerboard floor';floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;model.add(floor);
  box(model,'Purple skirting board',24,.24,.13,0,.12,-.9,purple,0);
  const [textures, titleTextures] = await Promise.all([
    Promise.all(['milk','cookies','cake'].map(name => new T.TextureLoader().loadAsync(`/assets/shelf/${name}-front.webp`))),
    Promise.all(['b4vp7F','OCj7i','dczvB'].map(id => new T.TextureLoader().loadAsync(`/assets/shelf/titles/${id}.webp`))),
    addShelfDecorations(model),
  ]);
  titleTextures.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;});
  textures.forEach(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;});
  const glow=glowTexture();
  const bodyGeo=[new RoundedBoxGeometry(.48,.84,.42,5,.025),prism([[-.3,0],[.3,0],[.23,.97],[-.23,.97]],.36),new RoundedBoxGeometry(.49,.98,.32,6,.045)];
  const bodyMat=[material('#f9d3ac'),material('#b576e4'),material('#d72c77')];
  const faceGeo=[new T.PlaneGeometry(.455,.82),new T.PlaneGeometry(.45,.84),new T.PlaneGeometry(.455,.88)];
  const faceMat=textures.map(map=>new T.MeshStandardMaterial({map,roughness:.52}));
  const roofGeo=prism([[-.24,0],[.24,0],[.12,.25],[-.12,.25]],.42), roofMat=material('#f78391');
  const products:ShelfProduct[]=[];
  shelfGroups.forEach((category,ci)=>{
    const cabinet=new T.Group();cabinet.name=category.title;cabinet.userData.categoryIndex=ci;cabinet.position.x=(ci-1)*2.92;model.add(cabinet);
    box(cabinet,'Cabinet recessed back',2.82,5.1,.18,0,2.95,-.63,inset);
    box(cabinet,'Left solid side',.16,5.95,1.05,-1.38,3,.0,pink);
    box(cabinet,'Right solid side',.16,5.95,1.05,1.38,3,.0,pink);
    box(cabinet,'Base plinth',2.82,.23,1.08,0,.14,0,edge);
    box(cabinet,'Vent panel',2.65,.79,.16,0,.62,.48,pink);
    for(let i=0;i<5;i++)box(cabinet,'Recessed ventilation slot',2.42,.055,.022,0,.34+i*.13,.568,inset,.012);
    for(const y of [1.30,2.64,3.98,5.32])box(cabinet,'Shelf with rounded front edge',2.65,.115,1.03,0,y-.06,.02,edge,.025);
    const titleBoard=box(cabinet,'Rounded lavender lightbox',2.83,.85,.9,0,5.72,0,edge,.15);
    box(cabinet,'Lavender inset sign',2.65,.69,.06,0,5.73,.48,signMaterial,.12);
    const titleTexture=titleTextures[ci];
    const title=new T.Mesh(new T.PlaneGeometry(2.78,2.78*titleTexture.image.height/titleTexture.image.width),new T.MeshBasicMaterial({map:titleTexture,transparent:true,depthWrite:false,toneMapped:false}));title.name='Pen original luminous title — '+category.title;title.position.set(0,5.73,.519);title.userData.penNode=['b4vp7F','OCj7i','dczvB'][ci];cabinet.add(title);
    const emissive=new T.MeshStandardMaterial({color:'#fff4ff',emissive:'#ffdef4',emissiveIntensity:3});
    for(const y of [5.19,3.85,2.51]){
      box(cabinet,'Shelf light tube',1.85,.035,.075,0,y,.21,emissive,.015);
      const halo=new T.Mesh(new T.PlaneGeometry(2.65,.65),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false}));halo.name='Soft pink light spill';halo.position.set(0,y-.25,-.525);cabinet.add(halo);
    }
    titleBoard.userData.role='lightbox';
    const lamp=new T.PointLight('#ffe4f6',4,7,2);lamp.position.set(0,5,.9);scene.add(lamp);lamp.position.x=cabinet.position.x;
    shelfSlots(category.articles.length).forEach(slot=>{
      const article=category.articles[slot.index];const product=new T.Group();product.name=article.title;product.userData={articleId:article.id,category:article.category,href:article.href};
      product.position.set(slot.x,slot.y, .15);product.scale.y=SHELF_PRODUCT_HEIGHT_SCALE;cabinet.add(product);
      const body=new T.Mesh(bodyGeo[ci],bodyMat[ci]);body.name='Packaging body';body.position.y=ci===1?0:.5*(ci===0?.84:.98);body.castShadow=true;product.add(body);
      if(ci===0){const roof=new T.Mesh(roofGeo,roofMat);roof.name='Folded carton top';roof.position.y=.84;roof.castShadow=true;product.add(roof);box(product,'Folded top seam',.27,.035,.44,0,1.09,0,edge,.005);}
      if(ci===2){box(product,'Crimped seal',.49,.035,.32,0,1.0,0,bodyMat[ci],.009);}
      const face=new T.Mesh(faceGeo[ci],faceMat[ci]);face.name='Front label from supplied PNG';face.position.set(0,ci===0?.42:ci===1?.49:.49,ci===0?.216:ci===1?.205:.167);product.add(face);
      products.push({group:product,article,categoryIndex:ci,baseY:slot.y});
    });
  });
  const ambient=new T.HemisphereLight('#ffffff','#f4d5fa',1.9);ambient.name='Soft cream fill';scene.add(ambient);
  const fill=new T.AmbientLight('#ffffff',.65);fill.name='Bright studio bounce';scene.add(fill);
  const key=new T.DirectionalLight('#ffffff',2.6);key.name='Main softbox';key.position.set(-4,10,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=8;key.shadow.camera.bottom=-2;key.shadow.camera.near=1;key.shadow.camera.far=25;key.shadow.normalBias=.015;key.shadow.radius=3;scene.add(key);
  return {scene,model,products,key};
}
export function disposeScene(scene:T.Scene) {
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();
  scene.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const value of Object.values(m))if(value instanceof T.Texture)textures.add(value);}}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
