import {useEffect,useState} from 'react';
import {portfolio} from '../config';

/** A stable-height visual headline slot. Screen readers receive one static
 * heading; the rotating text stops while the page is hidden or motion is off. */
export default function HeroHeadline({active,reduced}:{active:boolean;reduced:boolean}){
 const [index,setIndex]=useState(0);
 const [osReduced,setOsReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const query=matchMedia('(prefers-reduced-motion: reduce)');
  const onChange=()=>setOsReduced(query.matches);query.addEventListener('change',onChange);
  return()=>query.removeEventListener('change',onChange);
 },[]);
 const still=reduced||osReduced;
 useEffect(()=>{
  if(!active||still){setIndex(0);return;}
  setIndex(0);
  let timer:number|undefined;
  function clear(){window.clearInterval(timer);timer=undefined;}
  function schedule(){
   clear();
   if(!document.hidden)timer=window.setInterval(()=>setIndex(i=>(i+1)%portfolio.headlines.length),3000);
  }
  schedule();document.addEventListener('visibilitychange',schedule);
  return()=>{clear();document.removeEventListener('visibilitychange',schedule)};
 },[active,still]);
 const selected=still?0:index;
 return <h2 className={`hero-headline ${still?'hero-headline-static':''}`} aria-label={portfolio.headlines.join(' — ')}>
  {portfolio.headlines.map((headline,i)=><span aria-hidden="true" key={headline}
   className={`hero-headline-text ${i===selected?'is-current':''} ${i===portfolio.headlines.length-1?'headline-specialty':''}`}
   data-active={i===selected?'true':'false'}>{headline}</span>)}
 </h2>
}
