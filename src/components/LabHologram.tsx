import {useEffect,useRef} from 'react';
import * as THREE from 'three';

const colors={gold:0xf1c477,blue:0x72c7ff,violet:0xc39bff};
type Accent=keyof typeof colors;

// Small, isolated procedural hologram; no textures, models, shadow maps or
// extra dependencies. It runs only while the Skills chapter is active.
export default function LabHologram({accent}:{accent:Accent}){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try {const canvas=document.createElement('canvas');const options:WebGLContextAttributes={alpha:true,antialias:true,powerPreference:'low-power'};const context=canvas.getContext('webgl2',options);if(!context)return;renderer=new THREE.WebGLRenderer({canvas,context,...options});} catch {return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  renderer.setClearColor(0,0);renderer.domElement.setAttribute('aria-hidden','true');
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(35,1,.1,60);
  camera.position.set(0,2.4,7);camera.lookAt(0,.1,0);
  const color=colors[accent];
  const root=new THREE.Group();scene.add(root);
  const filament=new THREE.LineBasicMaterial({color,transparent:true,opacity:.62});
  const muted=new THREE.LineBasicMaterial({color,transparent:true,opacity:.26});
  const meshMat=new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.5});
  const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.86,1),meshMat);
  root.add(orb);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.38,0),new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.9}));root.add(core);
  // Circular pedestal and orbit paths create a holographic workstation.
  function ring(radius:number,y:number,material:THREE.LineBasicMaterial,tilt=0){
   const points=Array.from({length:96},(_,i)=>new THREE.Vector3(radius*Math.cos(i*Math.PI*2/96),y,radius*Math.sin(i*Math.PI*2/96)));
   const line=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),material);line.rotation.z=tilt;root.add(line);return line;
  }
  ring(1.42,-1.0,filament);ring(1.22,-.96,muted);ring(1.56,-1.05,muted);const orbit=ring(1.25,.04,filament,.55);
  const orbit2=ring(1.12,.08,muted,-.55);
  // AI workstations show a sparse, connected neural network around the core.
  const nodePositions:THREE.Vector3[]=[];
  const n=accent==='gold'?10:19;
  const nodeGeometry=new THREE.SphereGeometry(.035,8,8);
  const nodeMat=new THREE.MeshBasicMaterial({color});
  const nodes=new THREE.Group();root.add(nodes);
  for(let i=0;i<n;i++){
   const angle=i*2.399963;
   const y=1-(i/(n-1))*2;
   const radius=Math.sqrt(1-y*y)*1.38;
   const pos=new THREE.Vector3(Math.cos(angle)*radius,y*1.05,Math.sin(angle)*radius);
   nodePositions.push(pos);
   const node=new THREE.Mesh(nodeGeometry,nodeMat);node.position.copy(pos);nodes.add(node);
  }
  const edges:number[]=[];
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   if(nodePositions[i].distanceTo(nodePositions[j])<(accent==='gold'?.96:1.05)){
    edges.push(...nodePositions[i].toArray(),...nodePositions[j].toArray());
   }
  }
  const edgeGeo=new THREE.BufferGeometry();edgeGeo.setAttribute('position',new THREE.Float32BufferAttribute(edges,3));
  const lines=new THREE.LineSegments(edgeGeo,muted);nodes.add(lines);
  const particleGeo=new THREE.BufferGeometry();
  const particles:number[]=[];
  for(let i=0;i<56;i++){
   const a=i*2.399963,rad=1.25+(i%7)*.115;
   particles.push(Math.cos(a)*rad,-.95+(i%13)*.15,Math.sin(a)*rad);
  }
  particleGeo.setAttribute('position',new THREE.Float32BufferAttribute(particles,3));
  const points=new THREE.Points(particleGeo,new THREE.PointsMaterial({color,size:.017,transparent:true,opacity:.55}));root.add(points);
  let raf=0,lastFrame=0,start=performance.now(),stopped=false;
  const render=(now:number)=>{
   if(stopped)return;
   raf=requestAnimationFrame(render);
   if(document.hidden||now-lastFrame<32)return;
   lastFrame=now;const t=(now-start)/1000;
   orb.rotation.set(t*.19,t*.29+.2,0);
   core.rotation.y=-t*.4;
   orbit.rotation.y=t*.25;orbit2.rotation.y=-t*.2;
   nodes.rotation.y=t*.16;points.rotation.y=-t*.12;
   root.position.y=Math.sin(t*1.1)*.035;
   renderer.render(scene,camera);
  };
  const resize=()=>{
   const width=Math.max(1,el.clientWidth),height=Math.max(1,el.clientHeight);
   renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
  };
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  raf=requestAnimationFrame(render);
  const lost=(event:Event)=>{event.preventDefault();stopped=true;cancelAnimationFrame(raf);renderer.domElement.remove()};
  renderer.domElement.addEventListener('webglcontextlost',lost);
  return()=>{
   stopped=true;cancelAnimationFrame(raf);observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);
   const materials=new Set<THREE.Material>();const geometries=new Set<THREE.BufferGeometry>();
   scene.traverse(o=>{const item=o as THREE.Mesh;if(item.geometry)geometries.add(item.geometry);if(item.material){for(const m of Array.isArray(item.material)?item.material:[item.material])materials.add(m)}});
   geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  };
 },[accent]);
 return <div className="lab-hologram-canvas" ref={host} aria-hidden="true"/>;
}
