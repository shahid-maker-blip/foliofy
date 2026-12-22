// Everything that talks to Supabase lives here.
let sb=null,user=null,admin=false,google=true;
const listeners=[];
export const onUser=f=>listeners.push(f),me=()=>user,isAdmin=()=>admin,hasGoogle=()=>google,ready=()=>!!sb;
export const NOT_SET='Login is not connected yet. Add the Supabase settings in Vercel first.';
const words={login:'Log in first.',taken:'That address is taken. Choose another one.',bad:'Use 3 to 40 letters, numbers and dashes for your address.',closed:'This page is not taking messages right now.',busy:'Too many messages have been sent. Try again in an hour.','Invalid login credentials':'That email or password is not right.','User already registered':'This email already has an account. Log in instead.','Email not confirmed':'Open the link we emailed you first, then log in.','Failed to fetch':'No connection. Check your internet and try again.'};
const say=e=>{if(!e)return'';const m=e.message||String(e);for(const k in words)if(m==k||(k.length>8&&m.includes(k)))return words[k];if(/password/i.test(m))return'Use a password with at least 8 characters.';if(/rate limit|security purposes/i.test(m))return'Too many tries. Wait a few minutes and try again.';if(/messages_email|email_check/i.test(m))return'Enter a valid email address.';return'Something went wrong. Try again in a moment.'};
export const init=async()=>{try{const c=await(await fetch('/api/config')).json();if(!c.url||!c.key)return;
sb=window.supabase.createClient(c.url,c.key);
fetch(c.url+'/auth/v1/settings',{headers:{apikey:c.key}}).then(r=>r.json()).then(s=>google=!!s.external?.google).catch(()=>{});
const{data}=await sb.auth.getSession();await set(data.session?.user||null);
sb.auth.onAuthStateChange((ev,s)=>setTimeout(async()=>{if(ev=='PASSWORD_RECOVERY')listeners.forEach(f=>f(user,'reset'));if((s?.user?.id||null)!=(user?.id||null)){await set(s?.user||null);listeners.forEach(f=>f(user,ev))}},0))}catch(e){console.error(e)}};
const set=async u=>{user=u;admin=false;if(u){const{data}=await sb.rpc('is_admin');admin=!!data}};
const need=()=>sb?'':NOT_SET;
export const withGoogle=async()=>need()||say((await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}})).error);
export const login=async(email,password)=>need()||say((await sb.auth.signInWithPassword({email,password})).error);
export const join=async(email,password)=>{if(!sb)return{e:NOT_SET};const{data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+'/build'}});return{e:say(error),wait:!error&&!data.session}};
export const forgot=async email=>need()||say((await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/account'})).error);
export const newPassword=async password=>need()||say((await sb.auth.updateUser({password})).error);
export const logout=()=>sb.auth.signOut();
// Themes
export const themes=async()=>{if(!sb)return[];const{data}=await sb.from('themes').select('*').order('created_at');return data||[]};
export const saveTheme=async row=>say((await sb.from('themes').upsert(row)).error);
export const dropTheme=async key=>say((await sb.from('themes').delete().eq('key',key)).error);
// Files: pictures and CVs move from the draft into storage, under the owner's own folder
const upload=async(name,body,type)=>{const path=user.id+'/'+name,{error}=await sb.storage.from('media').upload(path,body,{upsert:true,contentType:type,cacheControl:'31536000'});if(error)throw error;return sb.storage.from('media').getPublicUrl(path).data.publicUrl+'?v='+Date.now()};
const blob=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:'image/jpeg'})};
export const pushFiles=async D=>{let n=0;for(const k of['photo','cover'])if(D[k]?.startsWith('data:')){const v=D[k],u=await upload(k+'.jpg',blob(v),'image/jpeg');if(D[k]==v){D[k]=u;n++}}
for(const x of D.proj)if(x.img?.startsWith('data:')){x.id||=Math.random().toString(36).slice(2,10);const v=x.img,u=await upload('p-'+x.id+'.jpg',blob(v),'image/jpeg');if(x.img==v){x.img=u;n++}}
if(D.cv?.file){const f=D.cv,u=await upload('cv.pdf',f.file,'application/pdf');if(D.cv==f){D.cv={name:f.name,size:f.size,url:u,...(f.made&&{made:1})};n++}}return n};
// The picture shown when the link is shared. A new address each time, so WhatsApp does not keep the old one
export const pushCard=u=>upload('card.jpg',blob(u),'image/jpeg');
export const loadDraft=async()=>(await sb.from('drafts').select('data').eq('user_id',user.id).maybeSingle()).data?.data||null;
export const saveDraft=async D=>say((await sb.from('drafts').upsert({user_id:user.id,data:D,updated_at:new Date().toISOString()})).error);
// What the public can read: hidden sections and private numbers are taken out before sending
export const publicCopy=D=>{const p=JSON.parse(JSON.stringify(D)),h=p.hide||[];delete p.at;delete p.uid;delete p.syn;delete p.slug;if(p.noph)delete p.phone;if(p.cv)p.cv={name:p.cv.name,url:p.cv.url};
if(h.includes('ab')){p.sum='';p.ur={...p.ur,sum:''}}if(h.includes('sk')){p.skills=[];p.ur={...p.ur,skills:''}}if(h.includes('ex'))p.exp=[];if(h.includes('pr'))p.proj=[];if(h.includes('ed'))p.edu=[];if(h.includes('ce'))p.cert=[];if(h.includes('mo'))p.more=[];if(h.includes('la')){p.langs=[];p.ur={...p.ur,langs:''}}if(h.includes('ct')){p.email=p.phone=p.wa='';p.links=[];p.cv=null}return p};
export const slugState=async s=>{if(!sb)return'';const{data}=await sb.rpc('slug_state',{p_slug:s});return data||''};
export const publish=async(slug,D)=>say((await sb.rpc('publish_page',{p_slug:slug,p_data:publicCopy(D)})).error);
export const myPage=async()=>(await sb.from('pages').select('slug,hidden,updated_at').eq('user_id',user.id).maybeSingle()).data;
export const unpublish=async()=>say((await sb.from('pages').delete().eq('user_id',user.id)).error);
export const visits=async()=>(await sb.from('visits').select('day,n').eq('user_id',user.id).order('day',{ascending:false}).limit(400)).data||[];
export const inbox=async site=>{const q=sb.from('messages').select('*');return(await(site?q.is('user_id',null):q.eq('user_id',user.id)).order('created_at',{ascending:false}).limit(200)).data||[]};
export const seen=ids=>ids.length&&sb.from('messages').update({seen:true}).in('id',ids);
export const dropMessage=async id=>say((await sb.from('messages').delete().eq('id',id)).error);
export const message=async(slug,n,e,b)=>need()||say((await sb.rpc('send_message',{p_slug:slug,p_name:n,p_email:e,p_body:b})).error);
export const allPages=async()=>(await sb.rpc('admin_pages')).data||[];
export const hidePage=async(slug,h)=>say((await sb.rpc('admin_hide',{p_slug:slug,p_hidden:h})).error);
export const removeMe=async()=>{const b=sb.storage.from('media'),{data}=await b.list(user.id);if(data?.length)await b.remove(data.map(f=>user.id+'/'+f.name));const e=say((await sb.rpc('delete_me')).error);if(!e)await sb.auth.signOut({scope:'local'});return e};
