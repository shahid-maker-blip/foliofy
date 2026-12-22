import{rpc}from'./_db.js';
const SAY={closed:'This page is not taking messages right now.',busy:'Too many messages have been sent. Try again in an hour.'};
export default async(q,s)=>{if(q.method!='POST')return s.status(405).json({e:'Not allowed'});const b=q.body||{},slug=String(b.slug||'');
if(!/^[a-z0-9-]{3,40}$/.test(slug))return s.status(400).json({e:'Page not found.'});
try{if(b.f=='visit'){if(!/bot|crawl|spider|preview|facebookexternalhit|whatsapp/i.test(q.headers['user-agent']||''))await rpc('add_visit',{p_slug:slug});return s.status(200).json({ok:true})}
if(b.f=='message'){if(b.website)return s.status(200).json({ok:true});const n=String(b.name||'').trim(),m=String(b.email||'').trim(),t=String(b.body||'').trim();if(!n||!t||!/^\S+@\S+\.\S+$/.test(m))return s.status(400).json({e:'Fill in your name, a valid email and a message.'});await rpc('send_message',{p_slug:slug,p_name:n.slice(0,80),p_email:m.slice(0,120),p_body:t.slice(0,3000)});return s.status(200).json({ok:true})}
s.status(400).json({e:'Unknown request.'})}catch(x){s.status(400).json({e:SAY[x.message]||'Your message was not sent. Try again in a moment.'})}};
