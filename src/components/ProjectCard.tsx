import { useRef } from 'react';
import { Layers, CloudSun, ListChecks, Shield, Layout, Code2, ArrowUpRight } from 'lucide-react';
import type { Project } from '../config';
export const icons={layers:Layers,cloud:CloudSun,check:ListChecks,shield:Shield,layout:Layout,code:Code2};
export default function ProjectCard({project,onOpen,reduced,large=false}:{project:Project;onOpen:()=>void;reduced:boolean;large?:boolean}){
 const ref=useRef<HTMLButtonElement>(null);const Icon=icons[project.icon as keyof typeof icons]||Layers;
 return <button ref={ref} className={`project-card ${large?'large-card':''}`} onClick={onOpen} onPointerMove={e=>{if(reduced||e.pointerType==='touch')return;let r=e.currentTarget.getBoundingClientRect();ref.current?.style.setProperty('--rx',((e.clientY-r.top)/r.height-.5)*-7+'deg');ref.current?.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg')}} onPointerLeave={()=>{ref.current?.style.setProperty('--rx','0deg');ref.current?.style.setProperty('--ry','0deg')}}>
 {large&&<div className={`project-art ${project.icon}`}><div className="project-art-grid"/><div className="project-symbol"><Icon size={60} strokeWidth={1}/></div><div className="project-orbit"/><span>{project.type}</span></div>}
 <div className="card-heading"><span className="project-icon"><Icon size={21} strokeWidth={1.6}/></span><h3>{project.name}</h3><ArrowUpRight size={19} className="card-arrow"/></div>
 <p>{project.description}</p>
 {large&&<div className="tag-list">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div>}
 </button>
}
