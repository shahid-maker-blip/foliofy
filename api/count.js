import{rpc}from'./_db.js';
// Total visits to a whole site. POST adds one, GET only reads. Shahid's portfolio uses it too, so other sites may call it.
const BOT=/bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|whatsapp/i;
export default async(q,s)=>{s.setHeader('access-control-allow-origin','*');s.setHeader('cache-control','no-store');
const site=String(q.query.s||''),add=q.method=='POST'&&!BOT.test(q.headers['user-agent']||'');
if(!['foliofy','portfolio'].includes(site))return s.status(400).json({e:'Unknown site.'});
try{s.status(200).json({n:Number(await rpc('site_count',{p_site:site,p_add:add}))})}catch{s.status(503).json({e:'The count is not available.'})}};
