// Local copy of the whole site for testing: static files, the api folder and a small stand-in for Supabase.
import http from 'http';import fs from 'fs';import path from 'path';import{makeDb}from'./db.mjs';
const PORT=process.env.PORT||4100,root=new URL('../public/',import.meta.url).pathname,{db,as}=await makeDb(),files=new Map;
process.env.SUPABASE_URL=`http://localhost:${PORT}/sb`;process.env.SUPABASE_ANON_KEY='anon';
const api={};for(const f of['config','count','do','page','ping'])api[f]=(await import(`../api/${f}.js`)).default;
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'},ID=/^[a-z_]+$/;
const sess=u=>({access_token:'h.'+Buffer.from(JSON.stringify({sub:u.id,exp:Date.now()/1000+3600|0})).toString('base64url')+'.s',token_type:'bearer',expires_in:3600,expires_at:Date.now()/1000+3600|0,refresh_token:u.id,user:{id:u.id,email:u.email,aud:'authenticated',app_metadata:{},user_metadata:{},created_at:''}});
const who=q=>{try{return JSON.parse(Buffer.from((q.headers.authorization||'').split('.')[1],'base64url')).sub}catch{return null}};
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x'),p=u.pathname,ch=[];for await(const c of q)ch.push(c);const raw=Buffer.concat(ch);let b={};try{b=JSON.parse(raw)}catch{}
s.status=c=>{s.statusCode=c;return s};s.json=o=>{s.setHeader('content-type','application/json');s.end(JSON.stringify(o))};s.send=t=>s.end(t);q.query=Object.fromEntries(u.searchParams);q.body=b;
try{if(p.startsWith('/sb/')){const r=p.slice(4),me=who(q);
if(r=='auth/v1/settings')return s.json({external:{google:true}});
if(r=='auth/v1/signup'){const x=(await db.query('insert into auth.users(email,pw) values($1,$2) returning *',[b.email,b.password])).rows[0];return s.json(sess(x))}
if(r=='auth/v1/token'){const x=(await db.query(b.refresh_token?'select * from auth.users where id=$1':'select * from auth.users where email=$1 and pw=$2',b.refresh_token?[b.refresh_token]:[b.email,b.password])).rows[0];return x?s.json(sess(x)):s.status(400).json({code:'invalid_credentials',msg:'Invalid login credentials'})}
if(r=='auth/v1/logout')return s.status(204).end();
if(r=='test/admin'){await db.query('insert into admins select id from auth.users where email=$1',[u.searchParams.get('e')]);return s.json({})}
if(r.startsWith('storage/v1/object/public/')){const f=files.get(r.slice(25));if(!f)return s.status(404).end();s.setHeader('content-type',f.t);return s.end(f.b)}
if(r=='storage/v1/object/list/media')return s.json([...files.keys()].filter(k=>k.startsWith('media/'+b.prefix)).map(k=>({name:k.split('/').pop()})));
if(r=='storage/v1/object/media'&&q.method=='DELETE'){for(const k of b.prefixes)files.delete('media/'+k);return s.json([])}
if(r.startsWith('storage/v1/object/media/')){const n=decodeURIComponent(r.slice(24));if(!n.startsWith(me+'/'))return s.status(403).json({message:'denied'});let f={b:raw,t:q.headers['content-type']};if(/multipart/.test(f.t)){const d=await new Response(raw,{headers:{'content-type':f.t}}).formData();for(const v of d.values())if(typeof v!='string')f={b:Buffer.from(await v.arrayBuffer()),t:v.type}}files.set('media/'+n,f);return s.json({Key:n})}
if(r.startsWith('rest/v1/rpc/')){const f=r.slice(12),k=Object.keys(b);if(![f,...k].every(x=>ID.test(x)))throw Error('x');const rows=await as(me,`select * from public.${f}(${k.map((x,i)=>`${x}=>$${i+1}`)})`,k.map(x=>x=='p_data'?JSON.stringify(b[x]):b[x]));return s.json(f=='admin_pages'?rows:rows[0]?.[f]??null)}
if(r.startsWith('rest/v1/')){const t=r.slice(8),w=[],v=[];if(!ID.test(t))throw Error('x');for(const[k,x]of u.searchParams){if(['select','order','limit','on_conflict','columns'].includes(k))continue;if(x.startsWith('eq.')){v.push(x.slice(3));w.push(`${k}=$${v.length}`)}else if(x=='is.null')w.push(k+' is null');else if(x.startsWith('in.(')){w.push(`${k} in (${x.slice(4,-1).split(',').map(Number)})`)}}const W=w.length?' where '+w.join(' and '):'';
if(q.method=='GET'){const o=u.searchParams.get('order')?.split('.');return s.json(await as(me,`select ${u.searchParams.get('select')||'*'} from public.${t}${W}${o?` order by ${o[0]} ${o[1]||'asc'}`:''}`,v))}
if(q.method=='DELETE'){await as(me,`delete from public.${t}${W}`,v);return s.status(204).end()}
const k=Object.keys(b),val=x=>x&&typeof x=='object'&&!Array.isArray(x)?JSON.stringify(x):x;
if(q.method=='PATCH'){await as(me,`update public.${t} set ${k.map((x,i)=>`${x}=$${v.length+i+1}`)}${W}`,[...v,...k.map(x=>val(b[x]))]);return s.status(204).end()}
const pk=t=='themes'?'key':'user_id';await as(me,`insert into public.${t}(${k}) values(${k.map((_,i)=>'$'+(i+1))}) on conflict(${pk}) do update set ${k.map(x=>`${x}=excluded.${x}`)}`,k.map(x=>val(b[x])));return s.status(201).end()}
return s.status(404).json({message:'no '+r})}
if(p.startsWith('/api/')){const f=api[p.slice(5)];return f?f(q,s):s.status(404).end()}
const f=path.join(root,p);if(p!='/'&&f.startsWith(root)&&fs.existsSync(f)&&fs.statSync(f).isFile()){s.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');return s.end(fs.readFileSync(f))}
if(p=='/'||/^\/(themes|build|contact|login|account|admin)$/.test(p)){s.setHeader('content-type','text/html');return s.end(fs.readFileSync(root+'index.html'))}
q.query.slug=p.slice(1);return api.page(q,s)}catch(e){if(!s.headersSent)s.status(400).json({message:e.message,code:e.code})}}).listen(PORT,()=>console.log('http://localhost:'+PORT));
