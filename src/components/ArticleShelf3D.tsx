import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { gsap } from 'gsap';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildShelfScene, disposeScene, SHELF_PRODUCT_HEIGHT_SCALE } from '../lib/shelfScene';
import type { ShelfProduct } from '../lib/shelfScene';
import { shelfGroups } from '../lib/shelfArticles';
import type { ShelfArticle } from '../lib/shelfArticles';
import './ArticleShelf3D.css';
import { StickerOutlineFilter } from './StickerOutlineFilter';

// Keep the entrance once per page visit, including shelf/list remounts.
let shelfEntrancePlayed = false;
let cameraEntrancePlayed = false;
const CAMERA_VIEWS = { oblique: { yaw: -.38, pitch: .13 }, front: { yaw: 0, pitch: .04 } };
type Controller = { view:(name:keyof typeof CAMERA_VIEWS)=>void; category: (index:number)=>void; focus:(id:string|null)=>void; export:()=>Promise<void> };
export default function ArticleShelf3D({onArticleSelect,onCategorySelect,onToggleList}:{onArticleSelect:(article:ShelfArticle)=>void;onCategorySelect:(index:number)=>void;onToggleList:()=>void}) {
  const host=useRef<HTMLDivElement>(null), controller=useRef<Controller|null>(null), callback=useRef(onArticleSelect);
  const sticker=useRef<HTMLDivElement>(null);
  const categoryCallback=useRef(onCategorySelect);
  categoryCallback.current=onCategorySelect;
  callback.current=onArticleSelect;
  const [status,setStatus]=useState<'loading'|'ready'|'failed'>('loading');
  const [category,setCategory]=useState(0);
  useEffect(()=>{
    const element=host.current!;let disposed=false,frame=0,visible=true,renderer:T.WebGLRenderer|undefined,cleanup=()=>{};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let labelId: string | null = null;
    const labelMotion = gsap.context(() => {}, element);
    const showLabel = (id: string | null, title = '', immediate = false) => {
      const label = sticker.current;
      if (!label || id === labelId) return;
      labelId = id;
      labelMotion.add(() => {
        gsap.killTweensOf(label);
        if (id) {
          label.hidden = false;
          label.textContent = title;
          gsap.fromTo(label, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: reduced.matches ? 0 : .2, ease: 'power2.out' });
        } else {
          gsap.to(label, { opacity: 0, scale: .98, duration: immediate || reduced.matches ? 0 : .14, ease: 'power1.out', onComplete: () => { label.hidden = true; } });
        }
      });
    };
    async function setup(){
      try{
        renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
        element.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
        const built=await buildShelfScene();
        if(disposed){disposeScene(built.scene);renderer.dispose();return;}
        const {scene,products,key}=built;
        const entrance = new Map(products.map(p => [p.article.id, { offset: .14, landed: false }]));
        let dropTimeline: gsap.core.Timeline | null = null;
        let entranceStarted = shelfEntrancePlayed || reduced.matches;
        if (entranceStarted) entrance.forEach(state => { state.offset = 0; state.landed = true; });
        products.forEach(p => { p.group.visible = entranceStarted; });
        element.dataset.entrance = entranceStarted ? 'complete' : 'waiting';
        const finishEntrance = () => {
          dropTimeline?.progress(1);
          entrance.forEach(state => { state.offset = 0; state.landed = true; });
          products.forEach(p => { p.group.visible = true; });
          entranceStarted = true;
          shelfEntrancePlayed = true;
          element.dataset.entrance = 'complete';
          element.dataset.landedCount = String(products.length);
          wake();
        };
        const startEntrance = () => {
          if (entranceStarted) return;
          entranceStarted = true;
          shelfEntrancePlayed = true;
          if (reduced.matches) { finishEntrance(); return; }
          element.dataset.entrance = 'playing';
          element.dataset.landedCount = '0';
          // One transform writer: GSAP animates offsets, the existing render loop applies them.
          const ordered = gsap.utils.shuffle([...products]);
          let landed = 0;
          dropTimeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.in' }, onUpdate: wake, onComplete: () => { element.dataset.entrance = 'complete'; wake(); } });
          ordered.forEach((p,i) => {
            const state = entrance.get(p.article.id)!;
            const at = i * .075;
            dropTimeline!.set(p.group, { visible: true }, at)
              .to(state, { offset: 0, duration: .58 }, at)
              .to(state, { offset: .018, duration: .1, ease: 'power1.out' }, at + .58)
              .to(state, { offset: 0, duration: .14, onComplete: () => { state.landed = true; element.dataset.landedCount = String(++landed); } }, at + .68);
          });
          dropTimeline.play();
          wake();
        };
        const anisotropy=renderer.capabilities.getMaxAnisotropy();
        scene.traverse(object=>{if(object instanceof T.Mesh){for(const material of Array.isArray(object.material)?object.material:[object.material]){
          const map=(material as T.MeshStandardMaterial).map;
          if(map){map.anisotropy=anisotropy;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;}
        }}});
        const camera=new T.PerspectiveCamera(38,1,.1,80),target=new T.Vector3(0,3,0),raycaster=new T.Raycaster(),pointer=new T.Vector2();
        let width=0,height=0,mobile=false,selectedCategory=0,hover:string|null=null,active:string|null=null,focused:string|null=null;
        const labelBounds=new T.Box3(),labelAnchor=new T.Vector3();
        function updateSticker(){
          const label=sticker.current;
          if(!label)return;
          const product=products.find(p=>p.article.id===(focused??hover));
          if(!product||!entrance.get(product.article.id)?.landed||drag||!visible||document.hidden){showLabel(null);return;}
          labelBounds.setFromObject(product.group);
          labelBounds.getCenter(labelAnchor);labelAnchor.y=labelBounds.max.y+.12;labelAnchor.project(camera);
          if(labelAnchor.z < -1||labelAnchor.z > 1){showLabel(null);return;}
          showLabel(product.article.id, product.article.title);
          const half=label.offsetWidth/2+12;
          label.style.left=`${T.MathUtils.clamp((labelAnchor.x+1)*width/2,half,Math.max(half,width-half))}px`;
          label.style.top=`${Math.max(label.offsetHeight+12,(1-labelAnchor.y)*height/2)}px`;
        }
        const initialView = cameraEntrancePlayed ? CAMERA_VIEWS.front : CAMERA_VIEWS.oblique;
        let yaw=initialView.yaw,pitch=initialView.pitch,targetYaw=yaw,targetPitch=pitch,lastTime=0;
        let cameraTween: gsap.core.Tween | null = null;
        let cameraCheckFrame = 0;
        element.dataset.cameraState = cameraEntrancePlayed ? 'front' : 'waiting';
        const checkFullScreen = () => {
          cameraCheckFrame = 0;
          if (cameraEntrancePlayed || disposed || document.hidden) return;
          const bounds = element.getBoundingClientRect();
          if (bounds.top > 2 || bounds.bottom < innerHeight - 2) return;
          cameraEntrancePlayed = true;
          element.dataset.cameraState = 'turning';
          const pose = { yaw, pitch };
          cameraTween = gsap.to(pose, {
            ...CAMERA_VIEWS.front, duration: reduced.matches ? 0 : 1.25, ease: 'power2.inOut',
            onUpdate: () => { yaw=targetYaw=pose.yaw; pitch=targetPitch=pose.pitch; wake(); },
            onComplete: () => { element.dataset.cameraState = 'front'; wake(); },
          });
        };
        const scheduleCameraCheck = () => { if (!cameraCheckFrame) cameraCheckFrame = requestAnimationFrame(checkFullScreen); };
        let drag:{x:number;y:number;yaw:number;pitch:number;max:number;pointer:number}|null=null;
        const meshes:T.Object3D[]=[];const lookup=new Map<T.Object3D,ShelfProduct>();
        for(const product of products)product.group.traverse(o=>{if(o instanceof T.Mesh)lookup.set(o,product);});
        built.model.children.forEach(cabinet=>{if(typeof cabinet.userData.categoryIndex==='number')cabinet.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});});
        function positionCamera(){
          built.model.children.forEach(child=>{if(typeof child.userData.categoryIndex==='number')child.visible=!mobile||child.userData.categoryIndex===selectedCategory;});
          target.x=mobile?(selectedCategory-1)*2.92:0;
          // Give the default oblique view more floor; retain the front-view headroom.
          target.y=mobile?3:4.15-.7*Math.min(1,Math.abs(yaw)/Math.abs(CAMERA_VIEWS.oblique.yaw));
          const baseDistance=mobile?9.7:Math.max(15.1,8.8/(2*Math.tan(T.MathUtils.degToRad(19))*camera.aspect*.58));
          const distance=baseDistance*(1+Math.abs(Math.sin(yaw))*.15);
          camera.position.set(target.x+Math.sin(yaw)*distance,target.y+.05+Math.sin(pitch)*distance,Math.cos(yaw)*distance);camera.lookAt(target);
        }
        function render(time:number){
          frame=0;if(disposed||!visible||document.hidden||!renderer)return;
          const dt=Math.min((time-lastTime)/1000||.016,.05);lastTime=time;
          const mix=reduced.matches?1:1-Math.exp(-dt*16);
          yaw=T.MathUtils.lerp(yaw,targetYaw,mix);pitch=T.MathUtils.lerp(pitch,targetPitch,mix);
          let moving=Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)>.0001;
          products.forEach(p=>{
            const state=entrance.get(p.article.id)!;
            const hit=state.landed&&(active??hover)===p.article.id;const y=p.baseY+(hit&&!reduced.matches?.12:0),turn=hit&&!reduced.matches?-.09:0;
            p.group.position.y=state.landed?T.MathUtils.lerp(p.group.position.y,y,mix):p.baseY+state.offset;p.group.rotation.y=T.MathUtils.lerp(p.group.rotation.y,turn,mix);
            const scale=hit?1.045:1;
            p.group.scale.set(scale,scale*SHELF_PRODUCT_HEIGHT_SCALE,scale);
            moving ||= state.landed && Math.abs(p.group.position.y-y)+Math.abs(p.group.rotation.y-turn)>.0001;
          });
          positionCamera();renderer.render(scene,camera);updateSticker();element.dataset.renderState=moving?'animating':'idle';
          if(moving)frame=requestAnimationFrame(render);
        }
        function wake(){if(!disposed&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(render);}
        function resize(){
          width=element.clientWidth;height=element.clientHeight;mobile=width<640;
          // Native Retina detail, with an 8MP buffer budget on very large screens.
          const pixelRatio=Math.min(Math.max(devicePixelRatio,1.5),2,Math.sqrt(8_000_000/Math.max(1,width*height)));
          renderer!.setPixelRatio(pixelRatio);renderer!.setSize(width,height);renderer!.shadowMap.enabled=!mobile;renderer!.shadowMap.type=T.PCFShadowMap;key.castShadow=!mobile;
          element.dataset.pixelRatio=pixelRatio.toFixed(2);
          // Extend the original frustum downward instead of stretching/reframing it.
          // The extra floor replaces the flat purple CSS filler behind the tear.
          const paperDepth=parseFloat(getComputedStyle(element.parentElement!, '::after').height)||0;
          const originalHeight=Math.max(1,height-paperDepth);
          camera.setViewOffset(width,originalHeight,0,0,width,height);
          camera.updateProjectionMatrix();scheduleCameraCheck();wake();
        }
        function pick(event:PointerEvent){
          const rect=element.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);raycaster.setFromCamera(pointer,camera);
          for(const hit of raycaster.intersectObjects(meshes,false)){
            let cabinet:T.Object3D|null=hit.object;
            while(cabinet&&typeof cabinet.userData.categoryIndex!=='number')cabinet=cabinet.parent;
            if(cabinet&&(!mobile||cabinet.userData.categoryIndex===selectedCategory)){
              const product=lookup.get(hit.object);
              if(product && !entrance.get(product.article.id)?.landed) continue;
              return {product,categoryIndex:cabinet.userData.categoryIndex as number};
            }
          }
        }
        const canvas=renderer.domElement;
        const down=(e:PointerEvent)=>{if(e.button!==0)return;cameraTween?.kill();cameraEntrancePlayed=true;element.dataset.cameraState='manual';targetYaw=yaw;targetPitch=pitch;drag={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch,max:0,pointer:e.pointerId};showLabel(null, '', true);canvas.setPointerCapture(e.pointerId);};
        const move=(e:PointerEvent)=>{
          if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.max=Math.max(drag.max,Math.hypot(dx,dy));if(drag.max>6){targetYaw=T.MathUtils.clamp(drag.yaw-dx*.003,-.55,.12);if(!mobile)targetPitch=T.MathUtils.clamp(drag.pitch+dy*.002,0,.20);hover=null;wake();}}
          else{const hit=pick(e),id=hit?.product?.article.id??null;canvas.style.cursor=hit?'pointer':'grab';if(id!==hover){hover=id;wake();}}
        };
        const up=(e:PointerEvent)=>{if(!drag)return;const click=drag.max<=6&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=6;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);drag=null;if(click){const hit=pick(e);if(hit){if(hit.product){active=hit.product.article.id;callback.current(hit.product.article);}else{hover=null;categoryCallback.current(hit.categoryIndex);}wake();}}};
        const cancel=()=>{drag=null;hover=null;wake();};
        const leave=()=>{if(!drag){hover=null;wake();}};
        const visibility=()=>{if(document.hidden){cameraTween?.pause();dropTimeline?.pause();cancelAnimationFrame(frame);frame=0;drag=null;showLabel(null,'',true);}else{if(visible){dropTimeline?.resume();cameraTween?.resume();}scheduleCameraCheck();wake();}};
        const motionPreference=()=>{if(reduced.matches){finishEntrance();cameraTween?.progress(1);}scheduleCameraCheck();wake();};
        const restore=()=>{active=null;wake();};
        const lost=(e:Event)=>{e.preventDefault();setStatus('failed');cancelAnimationFrame(frame);frame=0;};
        canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',lost);
        window.addEventListener('scroll',scheduleCameraCheck,{passive:true});document.addEventListener('visibilitychange',visibility);window.addEventListener('article-dialog-close',restore);reduced.addEventListener('change',motionPreference);
        const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(element);
        const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){cameraTween?.pause();dropTimeline?.pause();cancelAnimationFrame(frame);frame=0;drag=null;showLabel(null,'',true);}else{if(entry.intersectionRatio>=.2)startEntrance();if(!document.hidden){dropTimeline?.resume();cameraTween?.resume();}scheduleCameraCheck();wake();}},{threshold:[0,.2]});intersection.observe(element);
        controller.current={view(name){const pose=CAMERA_VIEWS[name];targetYaw=pose.yaw;targetPitch=pose.pitch;hover=null;wake();},category(index){selectedCategory=index;hover=null;active=null;focused=null;wake();},focus(id){if(id)finishEntrance();active=id;focused=id;wake();},async export(){
          finishEntrance();
          const cabinetVisibility=built.model.children.map(child=>({child,visible:child.visible}));built.model.children.forEach(child=>child.visible=true);
          const reset=products.map(p=>({p,y:p.group.position.y,r:p.group.rotation.y,s:p.group.scale.clone()}));products.forEach(p=>{p.group.position.y=p.baseY;p.group.rotation.y=0;p.group.scale.set(1,SHELF_PRODUCT_HEIGHT_SCALE,1);});
          try{const glb=await new GLTFExporter().parseAsync(built.model,{binary:true});const blob=new Blob([glb as ArrayBuffer],{type:'model/gltf-binary'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ai-knowledge-store.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}finally{cabinetVisibility.forEach(({child,visible})=>child.visible=visible);reset.forEach(({p,y,r,s})=>{p.group.position.y=y;p.group.rotation.y=r;p.group.scale.copy(s);});wake();}
        }};
        cleanup=()=>{cameraTween?.kill();cancelAnimationFrame(cameraCheckFrame);window.removeEventListener('scroll',scheduleCameraCheck);dropTimeline?.kill();resizeObserver.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('article-dialog-close',restore);reduced.removeEventListener('change',motionPreference);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',lost);disposeScene(scene);};
        resize();setStatus('ready');element.dataset.productCount=String(products.length);
      }catch(error){if(!disposed){console.error('Shelf scene could not load',error);setStatus('failed');}}
    }
    setup();return()=>{disposed=true;cancelAnimationFrame(frame);cleanup();labelMotion.revert();controller.current=null;renderer?.dispose();renderer?.domElement.remove();};
  },[]);
  return <div className="article-shelf" data-status={status}>
    <StickerOutlineFilter id="shelf-rounded-sticker" radius={4} />
    <div className="shelf-categories" role="group" aria-label="展示柜分类">{shelfGroups.map((g,i)=><button type="button" key={g.id} aria-pressed={category===i} onClick={()=>{setCategory(i);controller.current?.category(i);if(window.matchMedia('(max-width:767px)').matches)categoryCallback.current(i);}}>{g.title}</button>)}</div>
    <div className="shelf-viewport" ref={host} aria-label="三维文章展示架，可从左前方拖动转至正面"><div ref={sticker} className="shelf-title-sticker" role="tooltip" hidden /></div>
    {status!=='ready'&&<div className="shelf-fallback"><img src="/assets/shelf/fallback.jpg" alt="奶油粉紫色三联文章展示柜" /><span role="status">{status==='loading'?'正在布置知识展示架…':'三维预览暂不可用。'}</span>{status==='failed'&&<button type="button" onClick={onToggleList}>查看文章列表</button>}</div>}
    <div className="shelf-keyboard" aria-label="可用键盘选择的文章">{shelfGroups.map((g,i)=><div key={g.id}><button type="button" aria-label={`打开${g.title}文章目录`} onClick={()=>categoryCallback.current(i)}>打开{g.title}文章目录</button>{g.articles.map(a=><button key={a.id} type="button" aria-label={`${g.title}：${a.title}`} onFocus={()=>{setCategory(i);controller.current?.category(i);controller.current?.focus(a.id);}} onBlur={()=>controller.current?.focus(null)} onClick={()=>callback.current(a)}>{a.title}</button>)}</div>)}</div>
  </div>;
}
