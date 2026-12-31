import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { portfolio } from '../config';
export default function ContactForm(){
 const [status,setStatus]=useState('');const [sending,setSending]=useState(false);const [draft,setDraft]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(sending)return;const form=e.currentTarget;const fd=new FormData(form);const data={name:String(fd.get('name')||'').trim(),email:String(fd.get('email')||'').trim(),message:String(fd.get('message')||'').trim(),website:String(fd.get('website')||'')};
 if(!data.name||!data.email||!data.message){setStatus('Please complete every required field.');return}
 setSending(true);setStatus('');setDraft('');
 const mail=`mailto:${portfolio.email}?subject=${encodeURIComponent('Portfolio enquiry from '+data.name)}&body=${encodeURIComponent(data.message+'\n\nFrom: '+data.name+' ('+data.email+')')}`;
 try{let res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(res.ok&&res.headers.get('content-type')?.includes('application/json')){let result=await res.json();if(result.ok){setStatus('Thanks — your message has been sent.');form.reset();return}}
 if(res.status===400){setStatus('Please check the form values and try again.');return}setDraft(mail);setStatus('Direct delivery is unavailable. You can send the message using your email app.');}
 catch{setDraft(mail);setStatus('Direct delivery is unavailable. You can send the message using your email app.');}finally{setSending(false)}
 }
 return <form className="contact-form" onSubmit={submit}>
 <div className="form-row"><label>Your name<input name="name" required maxLength={100} autoComplete="name" placeholder="Jane Doe"/></label><label>Email address<input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="jane@example.com"/></label></div>
 <label>Message<textarea name="message" required maxLength={3000} rows={5} placeholder="Tell me about your idea…"/></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
 <button className="gold-button" type="submit" disabled={sending}>{sending?'Sending…':'Send message'} <Send size={16}/></button>
 {status&&<p className="form-status" role="status">{status}</p>}{draft&&<a className="outline-button" href={draft}>Open email draft <Send size={16}/></a>}
 </form>
}
