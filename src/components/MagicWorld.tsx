import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type MagicMode = 'temple' | 'portal' | 'circus' | 'workshop' | 'model';
type Props = { mode:MagicMode; reduced:boolean; onUnavailable?:()=>void; cameraView?:string };
const gold = new THREE.Color('#f4bb62');
const blue = new THREE.Color('#a5eaff');
function addMesh(group:THREE.Object3D, geo:THREE.BufferGeometry, material:THREE.Material, x:number,y:number,z:number) {
  const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function buildWorkshop(scene: THREE.Scene) {
  const stage = new THREE.Group(); scene.add(stage);
  scene.fog=new THREE.FogExp2('#08080b',.026);
  const woodCanvas=document.createElement('canvas');woodCanvas.width=1024;woodCanvas.height=1024;
  const ctx=woodCanvas.getContext('2d')!;
  const grad=ctx.createLinearGradient(0,0,1024,1024);grad.addColorStop(0,'#3d1b0d');grad.addColorStop(.5,'#97612e');grad.addColorStop(1,'#2a130c');ctx.fillStyle=grad;ctx.fillRect(0,0,1024,1024);
  let s=7;const rand=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let j=0;j<1100;j++){ctx.strokeStyle='rgba('+ (rand()>.5?'255,180,90':'25,10,4')+','+(.02+rand()*.16)+')';ctx.beginPath();let x=rand()*1024;ctx.moveTo(x,0);ctx.bezierCurveTo(x+rand()*22,300,x-rand()*20,700,x,1024);ctx.stroke()}
  for(let j=0;j<16;j++){ctx.strokeStyle='#2b140b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(j*64,0);ctx.lineTo(j*64,1024);ctx.stroke()}
  const tex=new THREE.CanvasTexture(woodCanvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const wood=new THREE.MeshStandardMaterial({map:tex,roughness:.67,metalness:.05});
  const brass=new THREE.MeshStandardMaterial({color:'#b67b36',roughness:.32,metalness:.75});
  const dark=new THREE.MeshStandardMaterial({color:'#171117',roughness:.7});
  const cloth=new THREE.MeshStandardMaterial({color:'#631b1e',roughness:.97});
  const glow=new THREE.MeshBasicMaterial({color:'#ffc16b'}), screen=new THREE.MeshStandardMaterial({color:'#0e202c',emissive:'#2d8dba',emissiveIntensity:.55,roughness:.25});
  const floor=addMesh(stage,new THREE.CylinderGeometry(4.9,5.1,.42,100),wood,0,-.18,0);floor.receiveShadow=true;
  addMesh(stage,new THREE.TorusGeometry(4.95,.06,12,100),brass,0,.04,0).rotation.x=Math.PI/2;
  for (const radius of [1.6,3.1,4.4]) addMesh(stage,new THREE.TorusGeometry(radius,.018,6,120),brass,0,.045,0).rotation.x=Math.PI/2;
  const worldFloor=addMesh(scene,new THREE.PlaneGeometry(100,100),dark,0,-.45,0);worldFloor.rotation.x=-Math.PI/2;
  for(let i=0;i<24;i++){let a=i*Math.PI*2/24;addMesh(stage,new THREE.BoxGeometry(.13,.035,.35),brass,Math.sin(a)*4.48,.055,Math.cos(a)*4.48).rotation.y=a}
  // Stage backdrop — repeating sculpted velvet folds.
  for(let i=0;i<28;i++){let x=(i-13.5)*.43;const c=addMesh(stage,new THREE.CylinderGeometry(.27,.27,6,10),cloth,x,2.55,-5.4);c.castShadow=false}
  const human=(x:number,z:number,shirt:string)=> {
    const g=new THREE.Group();g.position.set(x,.05,z);stage.add(g);
    const fabric=new THREE.MeshStandardMaterial({color:shirt,roughness:.9}), skin=new THREE.MeshStandardMaterial({color:'#cba07e',roughness:.8});
    addMesh(g,new THREE.CapsuleGeometry(.16,.35,4,10),fabric,0,.68,0);
    addMesh(g,new THREE.SphereGeometry(.16,14,12),skin,0,1.12,0);
    addMesh(g,new THREE.SphereGeometry(.166,14,12,0,Math.PI*2,0,Math.PI*.57),dark,0,1.16,0);
    for(let k of [-1,1]){addMesh(g,new THREE.CapsuleGeometry(.066,.32,4,8),dark,k*.11,.23,0);const arm=addMesh(g,new THREE.CapsuleGeometry(.055,.26,4,8),fabric,k*.20,.67,.04);arm.rotation.z=k*.37;addMesh(g,new THREE.SphereGeometry(.066,10,8),skin,k*.27,.49,.1)}
    return g;
  };
  const humans:THREE.Group[]=[];
  const desks=[[-2.6,-1.8],[2.4,-2.0],[-2.3,1.8],[2.4,1.2]];
  desks.forEach(([x,z],i)=>{
    const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=i<2?0:Math.PI;stage.add(group);
    addMesh(group,new THREE.BoxGeometry(1.45,.09,.75),wood,0,.74,0);
    for(let a of [-1,1])for(let b of [-1,1])addMesh(group,new THREE.BoxGeometry(.07,.74,.07),brass,a*.61,.37,b*.3);
    addMesh(group,new THREE.BoxGeometry(.72,.45,.08),dark,0,1.04,-.10);
    addMesh(group,new THREE.BoxGeometry(.65,.38,.015),screen,0,1.04,-.05);
    for(let k=0;k<4;k++)addMesh(group,new THREE.BoxGeometry(.23+(k%2)*.11,.013,.015),glow,-.15+(k%2)*.035,.93+k*.06,-.036);
    addMesh(group,new THREE.BoxGeometry(.08,.14,.08),brass,0,.83,-.1);
    addMesh(group,new THREE.BoxGeometry(.50,.025,.16),dark,0,.8,.25);
    const h=human(x,z+(i<2?.85:-.85),['#b38b4f','#5b8393','#d9c4a0','#8d4940'][i]);h.rotation.y=i<2?Math.PI:0;humans.push(h);
  });
  const lampPositions=[[-3,1],[0,-.6],[3,1.1]];
  lampPositions.forEach(([x,z])=>{
    addMesh(stage,new THREE.CylinderGeometry(.018,.018,4,8),brass,x,5.6,z);
    addMesh(stage,new THREE.ConeGeometry(.47,.34,40,1,true),brass,x,3.68,z);
    addMesh(stage,new THREE.SphereGeometry(.09,14,12),glow,x,3.48,z);
    const light=new THREE.PointLight('#ffc074',18,9,2);light.position.set(x,3.4,z);scene.add(light);
  });
  const ambient=new THREE.HemisphereLight('#fff0cc','#27213f',1.35);scene.add(ambient);
  const key=new THREE.SpotLight('#ffb568',140,24,Math.PI/4,.65,2);key.position.set(0,9,5);key.target.position.set(0,0,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key,key.target);
  const side=new THREE.DirectionalLight('#8ca6ff',1.3);side.position.set(-5,4,-3);scene.add(side);
  const core=new THREE.Group();core.position.set(0,1.75,0);stage.add(core);
  const wired=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.9,1)),new THREE.LineBasicMaterial({color:'#f6c87b',transparent:true,opacity:.85}));core.add(wired);
  addMesh(core,new THREE.IcosahedronGeometry(.13,0),glow,0,0,0);
  for(let i=0;i<3;i++){let ring=addMesh(core,new THREE.TorusGeometry(1.14+i*.18,.013,8,100),glow,0,0,0);ring.rotation.set(.5+i*1.1,.6*i,.4*i)}
  return {stage,core,humans};
}
let webglUnavailable=false;
export default function MagicWorld({mode,reduced,onUnavailable,cameraView="Home"}:Props) {
 const host=useRef<HTMLDivElement>(null);const view=useRef(cameraView);view.current=cameraView;
 useEffect(()=>{
  if(!host.current||reduced&&mode!=='model')return;
  if(webglUnavailable){onUnavailable?.();return;}
  const el=host.current;let renderer:THREE.WebGLRenderer;
  // Test the actual context before constructing Three's renderer. On devices
  // without WebGL, cache the result rather than attempting it at every scene.
  try {const canvas=document.createElement('canvas');const options:WebGLContextAttributes={alpha:true,antialias:mode==='model',powerPreference:'low-power'};const context=canvas.getContext('webgl2',options);if(!context){webglUnavailable=true;onUnavailable?.();return;}renderer=new THREE.WebGLRenderer({canvas,context,...options});}
  catch {webglUnavailable=true;onUnavailable?.();return}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mode==='model'?1.5:1.35));
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  renderer.domElement.setAttribute('aria-hidden','true'); el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const model=mode==='model';
  const camera=new THREE.PerspectiveCamera(model?38:54,1,.1,100);
  camera.position.set(0,model?6:0,model?14:12);
  const workshop=model?buildWorkshop(scene):null;
  if(model){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;}
  const count=reduced?45:mode==='portal'?(innerWidth<700?75:145):(innerWidth<700?125:280);const points=new Float32Array(count*3);const seeds=new Float32Array(count);
  for(let i=0;i<count;i++){points[3*i]=(Math.random()-.5)*(model?14:28);points[3*i+1]=(Math.random()-.5)*(model?8:17)+(model?2:0);points[3*i+2]=(Math.random()-.5)*10;seeds[i]=Math.random();}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(points,3));geo.setAttribute('seed',new THREE.BufferAttribute(seeds,1));
  const shader=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uColor:{value:mode==='portal'?blue:gold},uSnow:{value:mode==='portal'?1:0},uDpr:{value:renderer.getPixelRatio()}},
  vertexShader:`attribute float seed; uniform float uTime,uDpr,uSnow; varying float a; void main(){vec3 p=position; p.x+=sin(uTime*.35+seed*20.)*.6; p.y+=sin(uTime*.5+seed*15.)*.45; if(uSnow>.5) p.y=mod(p.y-uTime*.55+10.,20.)-10.; vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((2.+seed*5.)*uDpr*12./-v.z,1.,14.);if(uSnow>.5)gl_PointSize=clamp((1.25+seed*3.)*uDpr*12./-v.z,1.,7.);a=.22+.62*pow(.5+.5*sin(uTime*1.1+seed*30.),2.);if(uSnow>.5)a*=.72;}`,
  fragmentShader:`uniform vec3 uColor;varying float a;void main(){float d=length(gl_PointCoord-.5);float halo=pow(max(0.,1.-2.*d),2.);float core=smoothstep(.2,.03,d);gl_FragColor=vec4(mix(uColor,vec3(1.),core*.65),a*(halo+core*.6));}`});
  scene.add(new THREE.Points(geo,shader));
  // The source portal film already has reflective crystal rings. Do not
  // overlay duplicate geometric diamonds on the photorealistic plate.

  let mx=0,my=0,visible=true,frame=0,drag=0,down=false,last=0;
  const move=(e:PointerEvent)=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;if(down){drag+=(e.clientX-last)*.007;last=e.clientX}};
  const press=(e:PointerEvent)=>{down=true;last=e.clientX};const release=()=>{down=false};
  window.addEventListener('pointermove',move,{passive:true});if(model){el.addEventListener('pointerdown',press);window.addEventListener('pointerup',release);}
  const size=()=>{const w=el.clientWidth||1,h=el.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};size();
  const ro=new ResizeObserver(size);ro.observe(el);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});io.observe(el);
  const poses:Record<string,[number,number,number,number,number]>={Home:[0,6.2,14,0,1.2],About:[-.56,5.1,12.5,-.8,1.0],Skills:[.72,6.8,11.2,.65,1.25],Projects:[.24,8.3,15.2,0,1.0],Contact:[-.36,4.2,12.4,.3,1.5]};
  const pose=[...poses[view.current]||poses.Home];
  const start=performance.now();let previousTime=start;
  const render=(now:number)=>{frame=requestAnimationFrame(render);if(!visible||document.hidden)return;const t=reduced?0:(now-start)/1000;shader.uniforms.uTime.value=t;
    if(workshop){const target=poses[view.current]||poses.Home;const lerp=reduced?1:1-Math.exp(-Math.min((now-previousTime)/1000,.1)*4.8);target.forEach((v,i)=>{pose[i]+=(v-pose[i])*lerp});const angle=pose[0]+drag+(!reduced?Math.sin(t*.17)*.06+mx*.10:0);camera.position.set(Math.sin(angle)*pose[2],pose[1]-my*(reduced?0:.3),Math.cos(angle)*pose[2]);camera.lookAt(pose[3],pose[4],0);workshop.core.rotation.set(t*.25,t*.4,t*.12);workshop.humans.forEach((h,i)=>h.rotation.z=Math.sin(t*1.4+i)*.025);}
    else{camera.position.x+=(mx*(reduced?0:.35)-camera.position.x)*.035;camera.position.y+=(-my*(reduced?0:.22)-camera.position.y)*.035;}
    previousTime=now;renderer.render(scene,camera);};
  frame=requestAnimationFrame(render);
  return ()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();window.removeEventListener('pointermove',move);el.removeEventListener('pointerdown',press);window.removeEventListener('pointerup',release);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points||o instanceof THREE.LineSegments){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>{if('map' in m&&m.map instanceof THREE.Texture)m.map.dispose();m.dispose()})}});renderer.dispose();renderer.domElement.remove()};
 },[mode,reduced,onUnavailable]);
 return <div ref={host} className={`magic-world ${mode==='model'?'interactive-model':''}`} aria-hidden="true"/>;
}
