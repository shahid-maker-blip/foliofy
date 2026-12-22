import{rpc}from'./_db.js';
// Vercel opens this once a day so the free Supabase project stays in use.
export default async(q,s)=>{try{await rpc('slug_state',{p_slug:'daily-check'});s.status(200).json({ok:true})}catch{s.status(503).json({ok:false})}};
