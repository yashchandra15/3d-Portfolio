import {Download, Mail} from 'lucide-react';
import {portfolio} from '../config';

export default function SocialContact(){
 const links=[
  {label:'GitHub',href:portfolio.github,icon:'/skills/github.svg',external:true},
  {label:'LinkedIn',href:portfolio.linkedin,icon:'/skills/linkedin.svg',external:true},
  {label:'Email',href:'mailto:'+portfolio.email,icon:null,external:false},
 ];
 return <div className="social-contact">
  <div className="social-card-grid" role="group" aria-label="Social contact links">
   {links.map(link=><a key={link.label} href={link.href} className="social-contact-card"
    target={link.external?'_blank':undefined} rel={link.external?'noopener noreferrer':undefined}
    aria-label={link.label==='Email'?'Email '+portfolio.email:`${link.label} (opens in a new tab)`}>
    {link.icon?<span className="social-brand-mark" aria-hidden="true" style={{maskImage:`url(${link.icon})`,WebkitMaskImage:`url(${link.icon})`}}/>:<Mail aria-hidden="true" size={30} strokeWidth={1.8}/>}
    <span>{link.label}</span>
   </a>)}
  </div>
  <div className="social-contact-meta">
   <a className="contact-address" href={'mailto:'+portfolio.email}>{portfolio.email}</a>
   {portfolio.resume ? <a className="contact-resume" href={portfolio.resume} download><Download size={17} aria-hidden="true"/>Download resume</a> : <a className="contact-resume" href={'mailto:'+portfolio.email+'?subject=Resume%20request'}><Mail size={17} aria-hidden="true"/>Request resume</a>}
  </div>
 </div>
}
