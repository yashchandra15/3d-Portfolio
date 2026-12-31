import { useCallback, useEffect, useState, useRef, lazy, Suspense, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, ChevronRight, Sparkles, SkipForward, CircleDot, Zap } from 'lucide-react';
import { visuals } from '../config';
import MusicToggle from './MusicToggle';
import type { SceneSoundtrack } from './useSceneSoundtrack';
const MagicWorld=lazy(()=>import('./MagicWorld'));
type Scene='temple'|'portal'|'circus'|'curtains'|'arrival';
type Art='temple'|'portal'|'circus'|'curtains';
type Effect='gold'|'blue'|'curtain'|null;
const chapters=['Temple','Frozen portal','Circus','Workshop'];
const flightStart='/visuals/portal-flight-start.webp';
// Select once when the entrance mounts so a resize or rotation can never
// restart the film mid-flight. Preserve Full HD for capable screens.
function choosePortalFilm(){
 const device=navigator as Navigator & { connection?:{saveData?:boolean;effectiveType?:string};deviceMemory?:number };
 const lowBandwidth=device.connection?.saveData||['slow-2g','2g','3g'].includes(device.connection?.effectiveType||'');
 const smallScreen=Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio||1,2)<1050;
 return lowBandwidth||smallScreen||(typeof device.deviceMemory==='number'&&device.deviceMemory<=3)?visuals.portalTravelLite:visuals.portalTravel;
}
const rays=Array.from({length:32},(_,i)=>({angle:i*360/32+(i%3)*4,delay:(i%7)*.028,length:30+(i*17)%48,width:i%5===0?3:1}));

export default function Intro({finish,prepare,reduced,setReduced,soundtrack}:{finish:()=>void;prepare:()=>void;reduced:boolean;setReduced:(v:boolean)=>void;soundtrack:SceneSoundtrack}){
 const {setScene:setSoundScene, followFilm, fallback: soundFallback}=soundtrack;
 const [portalFilm]=useState(choosePortalFilm);
 const [scene,setScene]=useState<Scene>('temple');
 const [art,setArt]=useState<Art>('temple');
 const [previousArt,setPreviousArt]=useState<Art|null>(null);
 const [effect,setEffect]=useState<Effect>(null);
 const [loaded,setLoaded]=useState(false);
 const [progress,setProgress]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [fallback,setFallback]=useState(false);
 const [failedFilm,setFailedFilm]=useState<Art|null>(null);
 const [filmStatus,setFilmStatus]=useState('');
 const portalVideo=useRef<HTMLVideoElement>(null);
 const curtainVideo=useRef<HTMLVideoElement>(null);
 const currentArt=useRef<Art>('temple');
 const clearLayer=useRef<number|undefined>(undefined);
 const effectTimer=useRef<number|undefined>(undefined);
 const sceneRef=useRef<Scene>('temple');
 const changeArt=useCallback((next:Art)=>{
  const old=currentArt.current;if(old===next)return;
  window.clearTimeout(clearLayer.current);
  currentArt.current=next;setPreviousArt(old);setArt(next);
  clearLayer.current=window.setTimeout(()=>setPreviousArt(null),reduced?0:1150);
 },[reduced]);
 const pulse=useCallback((kind:Effect)=>{
  window.clearTimeout(effectTimer.current);
  setEffect(reduced?null:kind);
  if(kind&&!reduced)effectTimer.current=window.setTimeout(()=>setEffect(null),kind==='blue'?1250:1550);
 },[reduced]);
 const setChapter=useCallback((next:Scene)=>{
  sceneRef.current=next;setScene(next);setProgress(0);setPlaying(false);setFallback(false);setFilmStatus('');
  if(next==='portal'||next==='curtains')setFailedFilm(null);
  else setSoundScene(next==='arrival'?'workshop':next);
 },[setSoundScene]);
 const goCircus=useCallback(()=>{
  if(sceneRef.current!=='portal')return;
  pulse('blue');changeArt('circus');setChapter('circus');
 },[pulse,changeArt,setChapter]);
 const arrive=useCallback(()=>{
  if(sceneRef.current!=='curtains')return;
  setChapter('arrival');
 },[setChapter]);
 const startPortal=useCallback(()=>{
  if(sceneRef.current==='portal')return;
  setChapter('portal');pulse('gold');
 },[setChapter,pulse]);
 const startCurtains=useCallback(()=>{
  if(sceneRef.current!=='circus')return;
  prepare();setChapter('curtains');pulse('curtain');
 },[prepare,setChapter,pulse]);

 // Warm up all three posters before the visitor takes the first step. Video
 // elements stay mounted and prebuffer; they never disappear while fading.
 useEffect(()=>{
  const urls=[visuals.temple,visuals.portal,flightStart,visuals.circus,visuals.workshop];
  const imgs=urls.map(src=>{const image=new Image();image.src=src;return image;});
  const done=()=>setLoaded(true);const first=imgs[0];
  if(first.complete)done();else {first.onload=done;first.onerror=done;}
  const timer=window.setTimeout(done,1500);
  return()=>{window.clearTimeout(timer);window.clearTimeout(clearLayer.current);window.clearTimeout(effectTimer.current);first.onload=null;first.onerror=null;};
 },[]);
 useEffect(()=>{
  if(scene==='arrival'){
   const timer=window.setTimeout(finish,reduced?0:1050);
   return()=>window.clearTimeout(timer);
  }
  if(scene!=='portal'&&scene!=='curtains')return;
  const target=scene, video=scene==='portal'?portalVideo.current:curtainVideo.current;
  const complete=scene==='portal'?goCircus:arrive;
  let alive=true, failed=false, started=false, lastPosition=0, lastMotion=performance.now();
  let beginTimer:number|undefined, endTimer:number|undefined, progressTimer:number|undefined, watchdog:number|undefined;
  const completeOnce=()=>{if(alive&&sceneRef.current===target)complete()};
  const staticFlight=()=>{
   if(!alive||failed)return;failed=true;
   window.clearTimeout(beginTimer);window.clearTimeout(watchdog);
   video?.pause();setPlaying(false);setFallback(true);
   // A decoder stall after playback started retains the last image; a
   // failed or not-yet-decoded source uses the clean scenic poster instead.
   if(!video||video.error||video.readyState<2||video.currentTime<.05)setFailedFilm(target);
   setFilmStatus('');
   changeArt(target);soundFallback(target);
   const duration=reduced?(target==='portal'?2600:280):(target==='portal'?4600:1700);
   const start=performance.now();
   progressTimer=window.setInterval(()=>setProgress(Math.min(100,(performance.now()-start)/duration*100)),75);
   endTimer=window.setTimeout(completeOnce,duration);
  };
  if(reduced||!video){
   staticFlight();
  } else {
   const onPlaying=()=>{
    if(!alive||failed)return;
    if(!started){started=true;setPlaying(true);changeArt(target);setFilmStatus('');}
    followFilm(target,video);lastMotion=performance.now();
   };
   const onTime=()=>{
    if(!alive||failed)return;
    if(video.currentTime>lastPosition+.01){lastPosition=video.currentTime;lastMotion=performance.now();}
    if(Number.isFinite(video.duration)&&video.duration>0)setProgress(Math.min(100,video.currentTime/video.duration*100));
   };
   const onEnded=()=>{setProgress(100);completeOnce()};
   const onError=()=>staticFlight();
   video.addEventListener('playing',onPlaying);video.addEventListener('timeupdate',onTime);video.addEventListener('ended',onEnded);video.addEventListener('error',onError);
   // The gold ring expands before the blue streaks emerge. The curtains begin
   // moving only once the matching starting frame has been decoded.
   beginTimer=window.setTimeout(()=>{
    if(!alive||failed)return;
    setFilmStatus(target==='portal'?'Opening the portal…':'Opening the curtains…');
    try{video.currentTime=0;}catch{}
    lastMotion=performance.now();
    video.play().catch(()=>staticFlight());
   },target==='portal'?680:360);
   watchdog=window.setInterval(()=>{
    if(!alive||failed||document.hidden)return;
    if(performance.now()-lastMotion>(started?5200:6500))staticFlight();
   },400);
   return()=>{
    alive=false;window.clearTimeout(beginTimer);window.clearTimeout(endTimer);window.clearInterval(progressTimer);window.clearInterval(watchdog);
    video.removeEventListener('playing',onPlaying);video.removeEventListener('timeupdate',onTime);video.removeEventListener('ended',onEnded);video.removeEventListener('error',onError);
    // Preserve the last decoded frame for the outgoing layer's dissolve.
    video.pause();
   };
  }
  return()=>{alive=false;window.clearTimeout(beginTimer);window.clearTimeout(endTimer);window.clearInterval(progressTimer);window.clearInterval(watchdog)};
 },[scene,reduced,changeArt,goCircus,arrive,finish,followFilm,soundFallback]);

 const selectChapter=(i:number)=>{
  if(i===3){finish();return;}
  pulse(null);
  if(i===0){setChapter('temple');changeArt('temple');}
  if(i===1){startPortal();}
  if(i===2){
   if(sceneRef.current==='portal')goCircus();
   else {setChapter('circus');changeArt('circus');}
  }
 };
 const chapter=scene==='temple'?0:scene==='portal'?1:scene==='circus'?2:3;
 const layerClass=(name:Art)=>['cinema-layer',`cinema-${name}`,art===name?'is-active':'',previousArt===name?'is-previous':'',fallback&&art===name?'static-flight':''].filter(Boolean).join(' ');
 const staged=scene==='arrival';
 const worldMode=art==='curtains'?'workshop':art;
 return <main className={`intro cinematic-intro scene-${scene} ${effect?`effect-${effect}`:''} ${playing?'is-playing':''} ${reduced?'reduced':''} ${staged?'intro-arrival':''}`} aria-label="Tathagata World cinematic introduction">
  <div className="cinema-compositor" aria-hidden="true">
   <div className={layerClass('temple')} style={{backgroundImage:`url("${visuals.temple}")`}}/>
   <div className={layerClass('portal')} style={{backgroundImage:`url("${visuals.portal}")`}}>
    {!reduced&&<video ref={portalVideo} className={`cinema-film ${failedFilm==='portal'?'film-failed':''}`} src={portalFilm} poster={flightStart} muted playsInline preload="auto" />}
   </div>
   <div className={layerClass('circus')} style={{backgroundImage:`url("${visuals.circus}")`}}/>
   <div className={layerClass('curtains')} style={{backgroundImage:`url("${failedFilm==='curtains'?visuals.workshop:visuals.circus}")`}}>
    {!reduced&&<video ref={curtainVideo} className={`cinema-film ${failedFilm==='curtains'?'film-failed':''}`} src={visuals.curtain} poster={visuals.circus} muted playsInline preload={scene==='temple'?'metadata':'auto'} />}
   </div>
  </div>
  <div className="scene-shade"/>
  <Suspense fallback={null}><MagicWorld mode={worldMode} reduced={reduced||staged}/></Suspense>
  <div className="cinema-energy" aria-hidden="true" key={effect||'idle'}>
   {effect&&<><div className="energy-ripple"/><div className="energy-ripple ripple-2"/><div className="energy-lens"/><div className="energy-rays">{rays.map((ray,i)=><b key={i} style={{'--ray-angle':ray.angle+'deg','--ray-delay':ray.delay+'s','--ray-length':ray.length+'vmax','--ray-width':ray.width+'px'} as CSSProperties}/>)}</div></>}
  </div>
  <header className="intro-header"><button className="brand" onClick={()=>selectChapter(0)} aria-label="Restart temple entrance">YASH<span>.</span></button><div className="intro-actions"><MusicToggle soundtrack={soundtrack}/><button className="icon-action" onClick={()=>setReduced(!reduced)} aria-pressed={reduced} aria-label={reduced?'Enable animations':'Reduce motion'} title={reduced?'Enable animations':'Reduce motion'}><Zap size={16}/><span>{reduced?'Motion off':'Motion on'}</span></button><button className="outline-button intro-skip" onClick={finish}>Skip intro <SkipForward size={15}/></button></div></header>
  {!loaded&&<div className="loading"><Sparkles size={28}/><p>Preparing the world…</p><div/></div>}
  {(scene==='temple'||(scene==='portal'&&art==='temple'))&&<div className={`temple-copy scene-copy ${scene!=='temple'?'departing-copy':''}`} aria-hidden={scene!=='temple'?true:undefined}>
    <div className="ornament"><span/><Sparkles size={16}/><span/></div>
    <p className="temple-kicker">WELCOME TO</p><h1>TATHAGATA<br className="mobile-break"/> WORLD</h1>
    <div className="ornament under-title"><span/><CircleDot size={10}/><span/></div>
    <button className="enter-portal" onClick={startPortal} disabled={scene!=='temple'}><span>ENTER</span><ChevronRight size={21} strokeWidth={1.7} aria-hidden="true"/></button>
  </div>}
  {scene==='portal'&&<div className={`portal-copy scene-copy flight-copy ${art==='portal'?'flight-ready':''}`}><h1 className="sr-only">YASH</h1><div className="portal-bottom">{filmStatus&&<p className="portal-status" role="status">{filmStatus}</p>}<div className="travel-meter" role="progressbar" aria-label="Portal journey" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:progress+'%'}}/></div><button className="outline-button portal-cta" onClick={goCircus}>Enter Yash's Universe <ChevronRight size={19} strokeWidth={1.8} aria-hidden="true"/></button></div></div>}
  {(scene==='circus'||(scene==='curtains'&&art==='circus'))&&<div className={`circus-copy scene-copy ${scene==='circus'?'circus-arrive':'departing-copy'}`} aria-hidden={scene!=='circus'?true:undefined}><p className="circus-eyebrow"><Sparkles size={13}/> Tathagata World</p><h1>A world built<br/> with <em>code.</em></h1><button className="outline-button experience-cta" onClick={startCurtains} disabled={scene!=='circus'}>Enter the experience <ArrowRight size={19}/></button></div>}
  {scene==='curtains'&&<div className="curtain-copy scene-copy flight-copy"><p>Into the workshop</p><div className="travel-meter"><span style={{width:progress+'%'}}/></div><button className="outline-button" onClick={finish}>Open portfolio <ArrowRight size={16}/></button></div>}
  {scene==='curtains'&&filmStatus&&<p className="flight-status" role="status">{filmStatus}</p>}
  <footer className="intro-footer"><div className="chapter-label"><span>0{chapter+1}</span><span className="chapter-divider"/>{chapters[chapter]}</div><div className="chapter-nav" aria-label="Intro chapters">{chapters.map((c,i)=><button key={c} title={c} aria-label={'Go to '+c} aria-current={chapter===i?'step':undefined} onClick={()=>selectChapter(i)}><span/></button>)}</div><button className="text-link" onClick={finish}>View portfolio <ArrowUpRight size={15}/></button></footer>
 </main>
}
