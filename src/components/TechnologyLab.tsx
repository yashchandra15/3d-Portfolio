import {useState,useRef,useEffect,lazy,Suspense,type CSSProperties,type KeyboardEvent,type PointerEvent} from 'react';
import {Code2,LayoutTemplate,Database,BrainCircuit,Workflow,Terminal, Cpu, Network, Shield, Monitor, Grid2X2, Bot, Search, MessageCircle, Mic, Image, GitBranch, Cloud, Boxes, ChartNoAxesCombined, ScanLine, ChevronRight, CheckCircle2, type LucideIcon} from 'lucide-react';
import {portfolio,type Project} from '../config';
import {proficiencyLabels,type Skill,type SkillCategory,type Proficiency} from '../skills';
import './TechnologyLab.css';

const LabHologram=lazy(()=>import('./LabHologram'));
const glyphs:Record<string,LucideIcon>={code:Code2,layout:LayoutTemplate,database:Database,brain:BrainCircuit,workflow:Workflow,terminal:Terminal,cpu:Cpu,network:Network,shield:Shield,monitor:Monitor,grid:Grid2X2,bot:Bot,search:Search,message:MessageCircle,mic:Mic,image:Image,git:GitBranch,cloud:Cloud,boxes:Boxes,chart:ChartNoAxesCombined,braille:ScanLine};
const levels=Object.keys(proficiencyLabels) as Proficiency[];
const nodeCoords=[[11,35],[28,12],[48,28],[76,12],[100,30],[87,53],[57,58],[30,53],[11,65],[104,65],[58,8]] as const;
const connections=[[0,1],[0,7],[1,2],[1,10],[2,3],[2,6],[2,7],[2,10],[3,4],[3,10],[4,5],[4,9],[5,6],[5,9],[6,7],[6,9],[7,8],[0,8],[6,10]] as const;
function HologramFallback({accent}:{accent:SkillCategory['accent']}){
 const neural=accent!=='gold';
 return <div className={`lab-holo-fallback ${neural?'lab-neural-fallback':''}`}>
  <span/><i/><b/><em/>
  <div className="lab-neural-graph">
   {neural&&connections.map(([a,b],index)=>{const [x,y]=nodeCoords[a];const [u,v]=nodeCoords[b];return <i className="lab-neural-edge" key={index} style={{left:x,top:y,width:Math.hypot(u-x,v-y),transform:`rotate(${Math.atan2(v-y,u-x)}rad)`,'--node-delay':`${index%5*-.23}s`} as CSSProperties}/>})}
   {nodeCoords.map(([x,y],index)=><b className="lab-neural-node" key={index} style={{left:x,top:y,'--node-delay':`${index*.19}s`} as CSSProperties}/>)}
  </div>
 </div>
}
function SkillIcon({skill,large=false}:{skill:Skill;large?:boolean}){
 const Icon=glyphs[skill.icon]||Code2;
 const css={'--tech-color':skill.color||'var(--lab-accent)'} as CSSProperties;
 return <span className={`lab-tech-icon ${large?'lab-tech-icon-large':''} ${skill.id==='npmvite'?'lab-tech-pair':''}`} style={css} aria-hidden="true">
  {skill.brand?<><i className="lab-brand-mark" style={{maskImage:`url(/skills/${skill.brand}.svg)`,WebkitMaskImage:`url(/skills/${skill.brand}.svg)`}}/>{skill.id==='npmvite'&&<i className="lab-brand-mark npm-mark" style={{maskImage:'url(/skills/npm.svg)',WebkitMaskImage:'url(/skills/npm.svg)'}}/>}</>:<Icon size={large?31:23} strokeWidth={1.5}/>}
 </span>;
}
function ProficiencyBadge({level}:{level:Proficiency}){
 return <span className={`lab-proficiency lab-${level}`}><i aria-hidden="true"/>{proficiencyLabels[level]}</span>;
}
function tilt(e:PointerEvent<HTMLButtonElement>,off:boolean){
 if(off||e.pointerType==='touch'||e.pointerType==='pen')return;
 const b=e.currentTarget.getBoundingClientRect();
 e.currentTarget.style.setProperty('--lab-rx',((e.clientY-b.top)/b.height-.5)*-6+'deg');
 e.currentTarget.style.setProperty('--lab-ry',((e.clientX-b.left)/b.width-.5)*8+'deg');
 e.currentTarget.style.setProperty('--lab-mx',((e.clientX-b.left)/b.width*100)+'%');
}
function resetTilt(e:PointerEvent<HTMLButtonElement>){e.currentTarget.style.setProperty('--lab-rx','0deg');e.currentTarget.style.setProperty('--lab-ry','0deg')}
function supportsHologram(){
 const n=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
 return !n.connection?.saveData && !(n.deviceMemory && n.deviceMemory<=3) && !matchMedia('(max-width: 600px)').matches;
}
export default function TechnologyLab({active,reduced,webgl,onOpenProject}:{active:boolean;reduced:boolean;webgl:boolean;onOpenProject:(p:Project)=>void}){
 const categories=portfolio.skills;
 const [categoryId,setCategoryId]=useState('frontend');
 const [skillId,setSkillId]=useState('react');
 const [hovered,setHovered]=useState<string|null>(null);
 const [allowHologram]=useState(supportsHologram);
 const [filter,setFilter]=useState<Proficiency|'all'>('all');
 const category=categories.find(c=>c.id===categoryId)||categories[0];
 const matching=category.items.filter(s=>filter==='all'||s.level===filter);
 const selected=matching.find(s=>s.id===skillId)||matching[0];
 const inspected=matching.find(s=>s.id===hovered)||selected;
 const [revealed,setRevealed]=useState(false);
 const consoleRef=useRef<HTMLDivElement>(null);
 const stationsRef=useRef<HTMLElement>(null);
 const detailRef=useRef<HTMLElement>(null);
 const skillsRef=useRef<HTMLDivElement>(null);
 const stationRefs=useRef<Array<HTMLButtonElement|null>>([]);
 const detailVisible=useRef(false);
 useEffect(()=>{
  if(!active){setHovered(null);setRevealed(false);return;}
  if(reduced||!('IntersectionObserver' in window)){setRevealed(true);return;}
  const el=consoleRef.current;if(!el)return;
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setRevealed(true);observer.disconnect();}},{threshold:.08});
  observer.observe(el);return()=>observer.disconnect();
 },[active,reduced,categoryId]);
 useEffect(()=>{
  detailVisible.current=false;
  if(!detailRef.current||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(([entry])=>{detailVisible.current=entry.isIntersecting},{threshold:.2});
  observer.observe(detailRef.current);return()=>observer.disconnect();
 },[active,categoryId]);
 const chooseCategory=(cat:SkillCategory,reveal=false)=>{
  setCategoryId(cat.id);setSkillId(cat.items[0].id);setHovered(null);setFilter('all');
  if(reveal&&matchMedia('(max-width: 880px)').matches){
   requestAnimationFrame(()=>{consoleRef.current?.focus({preventScroll:true});consoleRef.current?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})});
  }
 };
 function stationKey(event:KeyboardEvent<HTMLButtonElement>,index:number){
  let next:number|undefined;
  if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%categories.length;
  else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+categories.length)%categories.length;
  else if(event.key==='Home')next=0;else if(event.key==='End')next=categories.length-1;
  if(next!==undefined){event.preventDefault();chooseCategory(categories[next]);stationRefs.current[next]?.focus()}
 }
 const selectSkill=(s:Skill)=>{
  setSkillId(s.id);setHovered(null);
  // On a narrow stacked layout, selecting a skill brings its inspector into
  // frame. The user can still return immediately to the skill list.
  if(matchMedia('(max-width: 880px)').matches&&!detailVisible.current){
   requestAnimationFrame(()=>detailRef.current?.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'}));
  }
 };
 const stationTotal=categories.reduce((sum,c)=>sum+c.items.length,0);
 const StationGlyph=glyphs[category.icon]||Code2;
 const projectLinks=inspected?.projects.flatMap(link=>{
  const project=portfolio.projects.find(p=>p.name===link.name);
  return project?[{project,context:link.context}]:[];
 })||[];
 return <section id="skills" className="section technology-lab">
  <div className="wrap lab-shell">
   <div className="lab-heading">
    <div><p className="overline"><span className="gold-line"/> TECHNICAL SKILLS</p><h2>Technology <em>Lab.</em></h2></div>
    <div className="lab-heading-meta"><p>{stationTotal} skills across {categories.length} workstations</p><span>Explore a station and select a technology to see how I use it.</span></div>
   </div>
   <div className="lab-layout">
    <aside ref={stationsRef} className="lab-stations" aria-label="Skill workstations">
     <div className="lab-rail-header"><span>WORKSTATIONS</span><span>{categories.length}</span></div>
     <div className="lab-station-list" role="group" aria-label="Skill categories">
      {categories.map((cat,i)=>{const Icon=glyphs[cat.icon]||Code2;return <button type="button" key={cat.id} ref={el=>{stationRefs.current[i]=el}} className={`lab-station lab-accent-${cat.accent}`} aria-label={cat.name} aria-pressed={category.id===cat.id} aria-controls="lab-console" onClick={e=>chooseCategory(cat,e.detail>0)} onKeyDown={e=>stationKey(e,i)} onPointerMove={e=>tilt(e,reduced)} onPointerLeave={resetTilt}>
       <span className="lab-station-icon"><Icon size={23} strokeWidth={1.5}/></span><span className="lab-station-label"><b>{cat.name}</b><span>{cat.items.length} skills</span></span><ChevronRight className="lab-station-chevron" size={16} aria-hidden="true"/>
      </button>})}
     </div>
     <div className="lab-level-key" aria-label="Proficiency legend">
      {levels.map(level=><ProficiencyBadge key={level} level={level}/>)}
     </div>
    </aside>
    <div id="lab-console" ref={consoleRef} tabIndex={-1} className={`lab-console lab-accent-${category.accent} ${revealed?'lab-revealed':''}`}>
     <button type="button" className="lab-back-to-stations text-link" onClick={()=>{stationRefs.current[categories.indexOf(category)]?.focus({preventScroll:true});stationsRef.current?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}}>All workstations</button>
     <div className="lab-console-top">
      <div className="lab-station-heading" key={category.id}><div className="lab-category-icon"><StationGlyph size={26} strokeWidth={1.35}/></div><div><h3>{category.name}</h3><p>{category.description}</p></div></div>
      <div className="lab-hologram" aria-hidden="true">
       <HologramFallback accent={category.accent}/>
       {active&&!reduced&&webgl&&allowHologram&&<Suspense fallback={null}><LabHologram accent={category.accent}/></Suspense>}
      </div>
     </div>
     <div className="lab-console-toolbar">
      <div className="lab-filter-label">{matching.length} of {category.items.length} technologies</div>
      <div className="lab-filters" role="group" aria-label="Filter by proficiency">
       {([{id:'all',name:'All'},{id:'handsOn',name:'Hands-on'},{id:'familiar',name:'Familiar'}] as const).map(f=><button key={f.id} type="button" aria-pressed={filter===f.id} onClick={()=>{setFilter(f.id);setHovered(null)}}>{f.name}</button>)}
      </div>
     </div>
     <div className="lab-workbench">
      <div ref={skillsRef} className="lab-skills" key={category.id+'-'+filter} aria-label={category.name+' technologies'}>
       {matching.length===0?<div className="lab-empty"><p>No skills in this proficiency level.</p><button type="button" className="text-link" onClick={()=>setFilter('all')}>Show all technologies</button></div>:matching.map((s,i)=><button type="button" key={s.id} className="lab-skill" style={{'--lab-order':i} as CSSProperties} aria-pressed={selected?.id===s.id} aria-controls="lab-inspector" onClick={()=>selectSkill(s)} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(s.id)}} onPointerMove={e=>tilt(e,reduced)} onPointerLeave={e=>{resetTilt(e);setHovered(null)}}>
        <SkillIcon skill={s}/><span className="lab-skill-info"><b>{s.name}</b><ProficiencyBadge level={s.level}/></span><ChevronRight className="lab-skill-chevron" size={16} aria-hidden="true"/>
       </button>)}
      </div>
      <aside id="lab-inspector" className="lab-inspector" ref={detailRef} aria-label="Skill details">
       {inspected?<div key={inspected.id} className="lab-inspector-content">
        <div className="lab-inspector-top"><SkillIcon skill={inspected} large/><span className="lab-inspector-kicker">TECHNOLOGY PROFILE</span></div>
        <h4>{inspected.name}</h4><ProficiencyBadge level={inspected.level}/>
        <p className="lab-skill-description">{inspected.description}</p>
        <div className="lab-project-evidence">
         <h5><CheckCircle2 size={15} strokeWidth={1.5}/> Project connections</h5>
         {projectLinks.length?projectLinks.map(({project,context})=><button key={project.name} type="button" className="lab-project-link" onClick={()=>onOpenProject(project)}><span><b>{project.name==='Sopaan108'?'Sopaan108 Study Tracker':project.name}</b><small>{context}</small></span><ChevronRight size={17}/></button>):<p className="lab-no-project">No verified connection to a listed project yet.</p>}
        </div>
        <button type="button" className="lab-back-to-skills text-link" onClick={()=>{skillsRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll:true});skillsRef.current?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}}>Back to technologies</button>
       </div>:<div className="lab-inspector-content"><h4>Select a technology</h4><p className="lab-skill-description">Choose a proficiency filter with available skills to explore their descriptions.</p></div>}
      </aside>
     </div>
    </div>
   </div>
  </div>
 </section>
}
