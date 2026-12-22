// The picture WhatsApp, LinkedIn and others show next to a shared link: name, role, photo and the theme's own artwork, 1200 by 630.
import{web}from'./web.js';
const W=1200,H=630,PR=['fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','opacity','fill-opacity','stroke-opacity','font-family','font-size','font-weight','text-anchor','letter-spacing','display','visibility'];
const pic=u=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
const photo=async u=>{if(!u)return null;if(u.startsWith('data:'))return pic(u);try{const r=await fetch(u);if(!r.ok)return null;return await pic(URL.createObjectURL(await r.blob()))}catch{return null}};
const cover=(x,i,a,b,w,h)=>{const r=Math.max(w/i.width,h/i.height);x.drawImage(i,a+(w-i.width*r)/2,b+(h-i.height*r)/2,i.width*r,i.height*r)};
export const makeCard=async(t,p,a,host)=>{const box=document.createElement('div');box.style.cssText='position:fixed;left:-3000px;top:0;width:1440px;height:810px;overflow:hidden;--H:810px';box.inert=true;box.innerHTML=web(t,p,{a,hero:1});document.body.append(box);
try{const q=s=>box.querySelector(s),cs=e=>getComputedStyle(e),hr=cs(q('.hr')),h1=cs(q('.w h1')),rl=cs(q('.w .rl')),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
const fam=h1.fontFamily,wt=h1.fontWeight,bf=rl.fontFamily,name=p.name.trim();try{await Promise.race([Promise.all([document.fonts.load(`${wt} 90px ${fam}`,name),document.fonts.load(`600 34px ${bf}`,p.role)]),new Promise(r=>setTimeout(r,4000))])}catch{}
x.fillStyle=hr.backgroundColor;x.fillRect(0,0,W,H);const g=hr.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi);if(g){const l=x.createLinearGradient(0,0,0,H);g.forEach((k,i)=>l.addColorStop(g.length>1?i/(g.length-1)*(i==g.length-1?.8:1):0,k));x.fillStyle=l;x.fillRect(0,0,W,H)}
const cv=await photo(p.cover),one=t.base||t.id,svg=q('.sc:not(:has(.pl,.pls))>svg:first-child');let art=0;
if(cv){cover(x,cv,0,0,W,H);const l=x.createLinearGradient(0,0,W,0);l.addColorStop(0,'#0b0d14e8');l.addColorStop(.55,'#0b0d1499');l.addColorStop(1,'#0b0d1433');x.fillStyle=l;x.fillRect(0,0,W,H);art=1}
else if(svg){const k=svg.cloneNode(true),A=[svg,...svg.querySelectorAll('*')],B=[k,...k.querySelectorAll('*')];A.forEach((e,i)=>{const s=cs(e);for(const n of PR){const v=s.getPropertyValue(n);if(v&&!v.startsWith('url('))B[i].style.setProperty(n,v)}B[i].style.animation='none';if(s.transform!='none'&&!e.getAttribute('transform')&&/^matrix\(/.test(s.transform)&&s.animationName=='none')B[i].setAttribute('transform',s.transform);if(s.offsetPath&&s.offsetPath!='none')B[i].style.display='none'});k.querySelector('.car')?.remove();k.setAttribute('width',1440);k.setAttribute('height',810);
const i=await pic('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(k)));if(i){x.drawImage(i,0,(H-675)/2,1200,675);art=1}}
const fg=h1.color,ph=await photo(p.photo),av=ph||!art,ini=(name.match(/\p{L}/u)||[''])[0].toUpperCase();
if(av&&!art){x.save();x.beginPath();x.arc(930,315,190,0,7);x.fillStyle=a;x.fill();x.lineWidth=12;x.strokeStyle=fg;x.stroke();x.clip();if(ph)cover(x,ph,740,125,380,380);else{x.fillStyle=fg;x.font=`${wt} 210px ${fam}`;x.textAlign='center';x.textBaseline='middle';x.fillText(ini,930,325)}x.restore()}
const X=72,MX=av&&!art?600:cv?760:430,ur=/[\u0600-\u06ff]/.test(name);x.textAlign='left';x.textBaseline='alphabetic';x.direction='ltr';
const wrap=(s,max)=>{const o=[];let l='';for(const w of s.split(/\s+/)){const n=l?l+' '+w:w;if(l&&x.measureText(n).width>max){o.push(l);l=w}else l=n}return[...o,l]};
let fs=112,L;for(;fs>36;fs-=4){x.font=`${wt} ${fs}px ${fam}`;L=wrap(name,MX);if(L.length<3&&L.every(l=>x.measureText(l).width<=MX))break}
let rs=36,R;for(;rs>22;rs-=2){x.font=`600 ${rs}px ${bf}`;R=wrap(p.role,MX);if(R.length<3)break}R=R.slice(0,2);
const s1=ph&&art?150:0,lh=fs*(ur?1.6:1.02),tot=(s1?s1+34:0)+L.length*lh+22+R.length*rs*1.3+58;let y=Math.max(40,(H-tot)/2);
if(s1){x.save();x.beginPath();x.arc(X+75,y+75,75,0,7);x.lineWidth=12;x.strokeStyle=fg;x.stroke();x.clip();cover(x,ph,X,y,150,150);x.restore();y+=s1+34}
x.fillStyle=fg;x.font=`${wt} ${fs}px ${fam}`;for(const l of L){y+=lh;x.fillText(l,X,y-fs*(ur?.5:.16))}
y+=22;x.fillStyle=rl.color;x.font=`600 ${rs}px ${bf}`;for(const l of R){x.fillText(l,X,y+rs*.8);y+=rs*1.3}
x.fillStyle=fg;x.font=`500 24px ${bf}`;x.globalAlpha=.85;if(one!='billboard')x.fillText(host,X,y+46);return c.toDataURL('image/jpeg',.88)}finally{box.remove()}};
