// Runs on each published portfolio: starts the page, counts the visit and sends the message form.
import{live}from'./live.js';
const w=document.querySelector('.w');if(w)live(w);
const s=document.body.dataset.slug,post=(f,b)=>fetch('/api/do',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({f,slug:s,...b}),keepalive:true});
try{if(!sessionStorage.getItem('v-'+s)&&localStorage.getItem('foliofy-own')!=s){sessionStorage.setItem('v-'+s,1);post('visit')}}catch{post('visit')}
document.querySelector('.mf')?.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,o=f.querySelector('.mo'),b=f.querySelector('button'),u=document.documentElement.lang=='ur',d=Object.fromEntries(new FormData(f));b.disabled=true;o.textContent=u?'بھیجا جا رہا ہے…':'Sending…';
try{const r=await post('message',d),j=await r.json();if(r.ok){f.reset();o.textContent=u?'شکریہ۔ آپ کا پیغام بھیج دیا گیا ہے۔':'Thank you. Your message has been sent.'}else o.textContent=j.e}catch{o.textContent=u?'پیغام نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔':'Your message was not sent. Check your connection and try again.'}b.disabled=false});
