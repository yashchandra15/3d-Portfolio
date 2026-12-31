import { useEffect, useLayoutEffect, useState, useRef, lazy, Suspense, useCallback, type MouseEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Box, Compass, GitFork, GraduationCap, Menu, Play, Sparkles, X, Zap } from 'lucide-react';
import Intro from './components/Intro';
import MusicToggle from './components/MusicToggle';
import { useSceneSoundtrack } from './components/useSceneSoundtrack';
import ProjectCard from './components/ProjectCard';
import ContactForm from './components/ContactForm';
import TechnologyLab from './components/TechnologyLab';
import HeroHeadline from './components/HeroHeadline';
import SocialContact from './components/SocialContact';
import { portfolio, visuals, type Project } from './config';
const MagicWorld=lazy(()=>import('./components/MagicWorld'));
const nav=['Home','About','Skills','Projects','Contact'] as const;
type Chapter=typeof nav[number];
function hashChapter():Chapter {const hash=location.hash.slice(1).toLowerCase();return hash==='experience'?'About':nav.find(n=>n.toLowerCase()===hash)||'Home'}
type ChapterState={current:Chapter;previous:Chapter|null;direction:1|-1};
function initialPortfolio(){try{return sessionStorage.getItem('tathagata-intro')==='done'||Boolean(location.hash&&location.hash!=='#intro')}catch{return Boolean(location.hash)}}
function initialReduced(){try{return sessionStorage.getItem('tathagata-motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}}
function App(){
 const [entered,setEntered]=useState(initialPortfolio);const [preparing,setPreparing]=useState(false);const [reduced,setReduced]=useState(initialReduced);
 const soundtrack=useSceneSoundtrack(entered?'workshop':'temple');const setSoundScene=soundtrack.setScene;
 const [chapter,setChapter]=useState<ChapterState>(()=>({current:hashChapter(),previous:null,direction:1}));const active=chapter.current;const [menu,setMenu]=useState(false);const [model,setModel]=useState(false);const [webgl,setWebgl]=useState(true);
 const [project,setProject]=useState<Project|null>(null);const dialog=useRef<HTMLDialogElement>(null);const panels=useRef<HTMLElement>(null);
 const unavailable=useCallback(()=>{setWebgl(false);setModel(false)},[]);
 useEffect(()=>{const before=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=before}},[entered]);
 useEffect(()=>{try{sessionStorage.setItem('tathagata-motion',reduced?'off':'on')}catch{}document.documentElement.classList.toggle('reduce-motion',reduced)},[reduced]);
 const selectChapter=useCallback((next:Chapter)=>{setChapter(old=>old.current===next?old:{current:next,previous:old.current,direction:nav.indexOf(next)>nav.indexOf(old.current)?1:-1});setMenu(false)},[]);
 useEffect(()=>{if(!entered)return;const sync=()=>{const next=hashChapter();selectChapter(next);if(next==='About')requestAnimationFrame(()=>{if(location.hash==='#experience')document.getElementById('experience')?.scrollIntoView({behavior:'instant',block:'start'});else panels.current?.querySelector<HTMLElement>('[data-chapter="About"]')?.scrollTo({top:0,behavior:'instant'})})};window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync)}},[entered,selectChapter]);
 useLayoutEffect(()=>{if(!entered)return;const panel=panels.current?.querySelector<HTMLElement>(`[data-chapter="${active}"]`);if(panel){panel.scrollTop=0;if(location.hash==='#experience')panel.querySelector('#experience')?.scrollIntoView({block:'start',behavior:'instant'});}},[active,entered]);
 useEffect(()=>{if(!chapter.previous)return;const timer=window.setTimeout(()=>setChapter(old=>({...old,previous:null})),reduced?0:1050);return()=>clearTimeout(timer)},[chapter.current,chapter.previous,reduced]);
 useEffect(()=>{if(project&&!dialog.current?.open)dialog.current?.showModal();else if(!project&&dialog.current?.open)dialog.current.close()},[project]);
 const prepare=useCallback(()=>{setPreparing(true)},[]);
 const finish=useCallback(()=>{setSoundScene('workshop');try{sessionStorage.setItem('tathagata-intro','done')}catch{}setEntered(true);setPreparing(false);setChapter({current:'Home',previous:null,direction:1});window.scrollTo(0,0)},[setSoundScene]);
 const replay=()=>{setSoundScene('temple');try{sessionStorage.removeItem('tathagata-intro')}catch{}history.replaceState(null,'',location.pathname+location.search);setEntered(false);setPreparing(false);setMenu(false);setModel(false);setChapter({current:'Home',previous:null,direction:1});window.scrollTo(0,0)};
 const jump=(n:Chapter,e?:MouseEvent<HTMLAnchorElement>)=>{if(e&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0))return;e?.preventDefault();const fromPanel=Boolean(e?.currentTarget.closest('.chapter-panel'));if(location.hash!=='#'+n.toLowerCase())history.pushState(null,'','#'+n.toLowerCase());selectChapter(n);if(n===active)panels.current?.querySelector<HTMLElement>(`[data-chapter="${n}"]`)?.scrollTo({top:0,behavior:reduced?'instant':'smooth'});if(fromPanel||menu)requestAnimationFrame(()=>panels.current?.querySelector<HTMLElement>(`[data-chapter="${n}"]`)?.focus({preventScroll:true}));};
 const experienceJump=(e:MouseEvent<HTMLAnchorElement>)=>{e.preventDefault();history.pushState(null,'','#experience');document.getElementById('experience')?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})};
 const panelState=(n:Chapter)=>active===n?'current':chapter.previous===n?'leaving':'hidden';
 const panel=(n:Chapter)=>({className:'chapter-panel', 'data-chapter':n,'data-state':panelState(n),inert:active!==n,'aria-hidden':active!==n?true:undefined});
 return <>
  <audio ref={soundtrack.audioRef} src={visuals.soundtrack} preload="metadata" aria-hidden="true"/>
  {(entered||preparing)&&<div data-chapter-view={active} data-direction={chapter.direction} className={`portfolio chapter-portfolio ${reduced?'reduced':''} ${!entered?'portfolio-preparing':''}`} inert={!entered} aria-hidden={!entered?true:undefined}>
  <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();panels.current?.querySelector<HTMLElement>('[data-state="current"]')?.focus()}}>Skip to content</a>
  <header className="site-header"><div className="nav-inner"><a className="brand" href="#home" onClick={e=>jump('Home',e)}>YASH<span>.</span></a>
   <nav aria-label="Main navigation" className={menu?'open':''}>{nav.map(n=><a className={active===n?'active':''} aria-current={active===n?'location':undefined} key={n} href={'#'+n.toLowerCase()} onClick={e=>jump(n,e)}>{n}</a>)}</nav>
   <div className="nav-right"><MusicToggle soundtrack={soundtrack}/><a className="outline-button nav-connect" href="#contact" onClick={e=>jump('Contact',e)}>Let's connect <ArrowUpRight size={16}/></a><button className="menu-btn icon-action" onClick={()=>setMenu(!menu)} aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></div>
  </div></header>
  <div className="chapter-world" aria-hidden="true">
   <div className={`hero-stage chapter-camera ${model?'model-mode':''}`} style={{backgroundImage:`url(${visuals.workshop})`}}>
    {!reduced&&!model&&<video className="hero-video" src={visuals.workshopLoop} poster={visuals.workshop} muted autoPlay playsInline loop preload="metadata"/>}
    {model&&<Suspense fallback={<div className="model-loading">Preparing 3D workshop…</div>}><MagicWorld mode="model" cameraView={active} reduced={reduced} onUnavailable={unavailable}/></Suspense>}
    {entered&&!model&&webgl&&<Suspense fallback={null}><MagicWorld mode="workshop" reduced={reduced} onUnavailable={unavailable}/></Suspense>}
   </div><div className="chapter-shade"/><div className="chapter-vignette"/>
  </div>
  <main id="main-content" className="chapter-deck" ref={panels}>
  <div {...panel('Home')} tabIndex={-1}>
  <section id="home" className="hero">
   <div className="hero-content wrap"><div className="hero-main"><div className="hero-copy" >
     <p className="overline"><span className="gold-line"/> HELLO, I'M</p><h1>YASH<br/><span>Chandra<span className="period">.</span></span></h1><HeroHeadline active={entered&&active==='Home'} reduced={reduced}/><p className="hero-description">{portfolio.intro}</p>
     <p className="hero-availability"><span aria-hidden="true" className="availability-dot"/>{portfolio.availability}</p>
     <div className="hero-buttons"><a className="gold-button" href="#projects" onClick={e=>jump('Projects',e)}>Explore my work <ArrowUpRight size={17}/></a><a className="outline-button" href="#contact" onClick={e=>jump('Contact',e)}>Get in touch <ArrowRight size={16}/></a></div>
     <a className="scroll-cue" href="#about" onClick={e=>jump('About',e)}><span><ArrowDown size={14}/></span> Explore next chapter</a>
   </div><div className="hero-scene-control">{webgl&&<button className="scene-toggle" aria-pressed={model} onClick={()=>setModel(!model)}><Box size={16}/>{model?'Cinematic view':'Explore live 3D'}</button>}{model&&<p>Move your pointer to orbit</p>}</div></div>
   <div className="featured"><div className="featured-head"><p className="overline">FEATURED WORK</p><a href="#projects" onClick={e=>jump('Projects',e)}>All projects <ArrowUpRight size={14}/></a></div><div className="featured-grid">{portfolio.projects.slice(0,3).map(p=><ProjectCard key={p.name} project={p} onOpen={()=>setProject(p)} reduced={reduced}/>)}</div></div>
   </div>
  </section></div>
  <div {...panel('About')} tabIndex={-1}>
  <section id="about" className="section about-section"><div className="wrap section-inner about-grid"><div><p className="overline"><span className="gold-line"/> ABOUT ME</p><h2>Curiosity meets<br/><em>creation.</em></h2><p className="body-copy">{portfolio.about}</p><a className="text-link" href="#contact" onClick={e=>jump('Contact',e)}>Let's build something meaningful <ArrowUpRight size={17}/></a><a className="text-link experience-jump" href="#experience" onClick={experienceJump}>Experience & certifications <ArrowDown size={16}/></a></div>
   <div className="education-card"><div className="edu-icon"><GraduationCap size={36} strokeWidth={1.4}/></div><p className="overline">EDUCATION</p><h3>{portfolio.education.degree}</h3><p>{portfolio.education.college}</p><div className="edu-bottom"><span>{portfolio.education.batch}</span><span>Computer Science</span></div><div className="edu-decoration" aria-hidden="true"><Compass size={175} strokeWidth={.4}/></div></div>
  </div></section>
  <section id="experience" className="section experience-section"><div className="wrap section-inner experience-grid"><div><p className="overline"><span className="gold-line"/> EXPERIENCE & CERTIFICATIONS</p><h2>Always<br/><em>learning.</em></h2><p className="body-copy">Hands-on learning and practical software engineering experiences.</p></div><div className="timeline">{portfolio.experience.map(ex=><article key={ex.name} className="timeline-item"><div className="timeline-dot"><Sparkles size={14}/></div><div><p className="overline">{ex.name}</p><h3>{ex.title}</h3><p>{ex.description}</p></div></article>)}</div></div></section>
  </div>
  <div {...panel('Skills')} tabIndex={-1}>
  <TechnologyLab active={entered&&active==='Skills'} reduced={reduced} webgl={webgl} onOpenProject={setProject}/>
  </div>
  <div {...panel('Projects')} tabIndex={-1}>
  <section id="projects" className="section projects-section"><div className="wrap section-inner"><div className="section-heading"><div><p className="overline"><span className="gold-line"/> SELECTED PROJECTS</p><h2>Made with <em>purpose.</em></h2></div><p className="body-copy">From everyday utilities to platforms that make learning more organized.</p></div><div className="project-grid">{portfolio.projects.map(p=><ProjectCard key={p.name} project={p} onOpen={()=>setProject(p)} reduced={reduced} large/>)}</div></div></section>
  </div>
  <div {...panel('Contact')} tabIndex={-1}>
  <section id="contact" className="section contact-section"><div className="wrap section-inner contact-grid"><div><p className="overline"><span className="gold-line"/> CONTACT</p><h2>Let's make<br/><em>it happen.</em></h2><p className="body-copy">Have a project in mind, a question or an opportunity? I'd love to hear from you.</p><SocialContact/></div><ContactForm/></div></section>
  </div>
  </main>
  <footer className="site-footer"><div className="wrap footer-inner"><a className="brand" href="#home" onClick={e=>jump('Home',e)}>YASH<span>.</span></a><p>© {new Date().getFullYear()} Yash Chandra · Tathagata World</p><div className="chapter-pagination" aria-label="Chapter navigation">{nav.indexOf(active)>0&&<a className="chapter-step" href={'#'+nav[nav.indexOf(active)-1].toLowerCase()} onClick={e=>jump(nav[nav.indexOf(active)-1],e)} aria-label="Previous chapter">←</a>}<span>{String(nav.indexOf(active)+1).padStart(2,'0')} / 05</span>{nav.indexOf(active)<nav.length-1&&<a className="chapter-step" href={'#'+nav[nav.indexOf(active)+1].toLowerCase()} onClick={e=>jump(nav[nav.indexOf(active)+1],e)} aria-label="Next chapter">→</a>}</div><div><button className="text-link" onClick={()=>setReduced(!reduced)} aria-pressed={reduced}><Zap size={15}/>{reduced?'Motion off':'Motion on'}</button><button className="text-link" onClick={replay}><Play size={15}/> Replay experience</button></div></div></footer>
  <dialog ref={dialog} onClose={()=>setProject(null)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} className="project-dialog">{project&&<div className="dialog-content"><button className="dialog-close icon-action" onClick={()=>dialog.current?.close()} aria-label="Close project details"><X size={24}/></button><p className="overline">{project.type}</p><h2>{project.name}</h2><p>{project.details}</p><div className="tag-list">{project.tags.map(t=><span key={t}>{t}</span>)}</div><div className="dialog-actions">{project.live&&<a className="gold-button" href={project.live} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={17}/></a>}{project.github&&<a className="outline-button" href={project.github} target="_blank" rel="noreferrer"><GitFork size={17}/> GitHub</a>}{!project.live&&!project.github&&<p className="muted">Project links haven't been added yet.</p>}<button className="outline-button" onClick={()=>dialog.current?.close()}>Close</button></div></div>}</dialog>
 </div>}
 {!entered&&<Intro finish={finish} prepare={prepare} reduced={reduced} setReduced={setReduced} soundtrack={soundtrack}/>}
 </>
}
export default App;
