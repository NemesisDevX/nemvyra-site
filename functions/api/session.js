// Cloudflare Pages. A web session is never a desktop entitlement.
const base='/api/session';
const redirectPath=base+'?op=callback';
const header={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const encode=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const random=()=>encode(crypto.getRandomValues(new Uint8Array(32)));
const digest=async s=>encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const cookie=(key,value,ttl)=>'__Host-nem-'+key+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+ttl;
function go(url,cookies=[]){
 const headers=new Headers({...header,Location:url});
 for(const c of cookies)headers.append('Set-Cookie',c);
 return new Response(null,{status:303,headers});
}
const json=(data,status=200)=>Response.json(data,{status,headers:header});
const clearFlow=cookie('flow','',0),clearSession=cookie('sid','',0);
async function ensureSessions(db){
 await db.exec('CREATE TABLE IF NOT EXISTS web_sessions (session_key TEXT PRIMARY KEY, sub TEXT NOT NULL, name TEXT NOT NULL, expires INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS idx_web_sessions_expires ON web_sessions (expires)');
}
async function readSession(db,key){
 const row=await db.prepare('SELECT sub,name,expires FROM web_sessions WHERE session_key=?').bind(key).first();
 if(!row)return null;
 if(row.expires<=Date.now()){
  await db.prepare('DELETE FROM web_sessions WHERE session_key=?').bind(key).run();
  return null;
 }
 return row;
}
const putSession=(db,key,data)=>db.prepare('INSERT OR REPLACE INTO web_sessions (session_key,sub,name,expires) VALUES (?,?,?,?)').bind(key,data.sub,data.name,data.expires).run();
const deleteSession=(db,key)=>db.prepare('DELETE FROM web_sessions WHERE session_key=?').bind(key).run();
export async function onRequest({request,env}){
 const url=new URL(request.url),op=url.searchParams.get('op')||'status';
 const client=env.GOOGLE_CLIENT_ID,secret=env.GOOGLE_CLIENT_SECRET,db=env.DB;
 const enabled=Boolean(client&&secret&&db&&url.protocol==='https:'&&env.NEMVYRA_ORIGIN===url.origin);
 const get=key=>(request.headers.get('Cookie')||'').split(/;\s*/).find(x=>x.startsWith('__Host-nem-'+key+'='))?.split('=')[1];
 if(!enabled)return json({enabled:false},op==='status'?200:503);
 const sid=get('sid');
 try{
  await ensureSessions(db);
  if(op==='logout'){
   if(request.method!=='POST'||request.headers.get('Origin')!==url.origin)return json({error:'forbidden'},403);
   if(sid)await deleteSession(db,'web:'+await digest(sid));
   const r=json({enabled:true});r.headers.append('Set-Cookie',clearSession);r.headers.append('Set-Cookie',clearFlow);return r;
  }
  if(request.method!=='GET')return json({error:'method'},405);
  if(op==='status'){
   const data=sid?await readSession(db,'web:'+await digest(sid)):null;
   return json({enabled:true,name:data?data.name:null});
  }
  const callback=url.origin+redirectPath;
  if(op==='start'){
   const state=random(),verifier=random();
   const params=new URLSearchParams({client_id:client,redirect_uri:callback,response_type:'code',scope:'openid profile',state,code_challenge:await digest(verifier),code_challenge_method:'S256',prompt:'select_account'});
   return go('https://accounts.google.com/o/oauth2/v2/auth?'+params,[cookie('flow',state+'.'+verifier,600)]);
  }
  if(op!=='callback')return json({error:'unknown'},404);
  const [state,verifier]=(get('flow')||'').split('.');
  const code=url.searchParams.get('code'),reject=()=>go('/account/?login=failed',[clearFlow]);
  if(!state||state!==url.searchParams.get('state')||!code||!verifier)return reject();
  const token=await fetch('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),body:new URLSearchParams({client_id:client,client_secret:secret,grant_type:'authorization_code',code,code_verifier:verifier,redirect_uri:callback})});
  if(!token.ok)return reject();
  const access=(await token.json()).access_token;
  if(!access)return reject();
  const who=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+access},redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!who.ok)return reject();
  const profile=await who.json();
  if(typeof profile.sub!=='string'||!profile.sub)return reject();
  const id=random(),ttl=3600;
  await putSession(db,'web:'+await digest(id),{sub:profile.sub,name:String(profile.name||'Google').slice(0,100),expires:Date.now()+ttl*1000});
  if(sid)await deleteSession(db,'web:'+await digest(sid));
  return go('/account/',[clearFlow,cookie('sid',id,ttl)]);
 }catch{return op==='callback'?go('/account/?login=failed',[clearFlow]):json({enabled:false},503)}
}
