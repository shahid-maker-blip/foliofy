// The address and public key of the Supabase project, set in Vercel > Settings > Environment Variables.
const e=process.env;
export const url=()=>(e.SUPABASE_URL||e.NEXT_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'');
export const key=()=>e.SUPABASE_PUBLISHABLE_KEY||e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||e.SUPABASE_ANON_KEY||e.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
export const rpc=async(name,args)=>{const r=await fetch(`${url()}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:key(),authorization:`Bearer ${key()}`,'content-type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(8000)});const t=await r.text(),j=t?JSON.parse(t):null;if(!r.ok)throw Error(j?.message||r.status);return j};
