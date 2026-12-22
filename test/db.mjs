import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
export async function makeDb(){const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;create schema storage;
create table auth.users(id uuid primary key default gen_random_uuid(),email text unique,pw text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql immutable as $$select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1]$$;
grant usage on schema auth,storage to anon,authenticated;grant all on storage.objects to authenticated;alter default privileges in schema public grant all on tables to anon,authenticated;`);
const sql=fs.readFileSync(new URL('../supabase/setup.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
let q=Promise.resolve();
const as=(uid,text,params=[])=>{const run=()=>db.transaction(async tx=>{await tx.query("select set_config('app.uid',$1,true)",[uid||'']);await tx.exec(`set local role ${uid?'authenticated':'anon'}`);return (await tx.query(text,params)).rows});const p=q.then(run,run);q=p.catch(()=>{});return p};
return{db,as}}
