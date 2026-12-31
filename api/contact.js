// Vercel serverless endpoint. Never expose RESEND_API_KEY in the browser.
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,error:'Method not allowed'});}
 let data=req.body;
 if(typeof data==='string'){try{data=JSON.parse(data)}catch{return res.status(400).json({ok:false,error:'Invalid JSON'})}}
 if(!data||typeof data!=='object')return res.status(400).json({ok:false,error:'Invalid data'});
 const {name,email,message,website}=data;
 if(website)return res.status(400).json({ok:false,error:'Invalid form'});
 if(typeof name!=='string'||name.trim().length<1||name.length>100||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||/[\r\n]/.test(email)||typeof message!=='string'||message.trim().length<1||message.length>3000)return res.status(400).json({ok:false,error:'Invalid form values'});
 const key=process.env.RESEND_API_KEY,from=process.env.CONTACT_FROM,to=process.env.CONTACT_TO;
 if(!key||!from||!to)return res.status(503).json({ok:false,error:'Email delivery is not configured'});
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[to],reply_to:email,subject:'Tathagata World portfolio enquiry',text:`From: ${name}\nEmail: ${email}\n\n${message}`})});
  if(!response.ok)return res.status(502).json({ok:false,error:'Email delivery failed'});
  return res.status(200).json({ok:true});
 }catch{return res.status(502).json({ok:false,error:'Email delivery failed'})}
}
