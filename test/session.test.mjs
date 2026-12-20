import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequest} from '../functions/api/session.js';
const origin='https://nemvyra.com';
function makeDb(){
 const rows=new Map();
 return {rows,
  exec:async sql=>assert.match(sql,/CREATE TABLE IF NOT EXISTS web_sessions/),
  prepare:sql=>({bind:(...args)=>({
   first:async()=>sql.startsWith('SELECT')?rows.get(args[0])||null:null,
   run:async()=>{
    if(sql.startsWith('INSERT'))rows.set(args[0],{sub:args[1],name:args[2],expires:args[3]});
    if(sql.startsWith('DELETE'))rows.delete(args[0]);
    return {};
   }
  })})
 };
}
const db=makeDb();
const env={NEMVYRA_ORIGIN:origin,GOOGLE_CLIENT_ID:'example',GOOGLE_CLIENT_SECRET:'fixture',DB:db};
const run=(op,headers={},method='GET',config=env)=>onRequest({request:new Request(origin+'/api/session?op='+op,{headers,method}),env:config});
test('no keys or wrong origin keeps sign-in off',async()=>{
 assert.equal((await run('start',{},'GET',{})).status,503);
 assert.equal((await run('start',{},'GET',{...env,NEMVYRA_ORIGIN:'https://preview.invalid'})).status,503);
});
test('state mismatch and cancelled callback never reach the upstream provider',async()=>{
 const bad=await run('callback&code=abc&state=wrong',{cookie:'__Host-nem-flow=right.verifier'});
 assert.equal(bad.headers.get('Location'),'/account/?login=failed');
 const cancelled=await run('callback&error=access_denied&state=anything',{cookie:'__Host-nem-flow=anything.verifier'});
 assert.equal(cancelled.headers.get('Location'),'/account/?login=failed');
});
test('profile only, session rotation, expiry, no token exposure, logout and cross-site rejection',async t=>{
 const r=await run('start'),u=new URL(r.headers.get('Location'));
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.equal(u.searchParams.get('scope'),'openid profile');
 const cookie=r.headers.get('set-cookie').split(';')[0];
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('/token')?{access_token:'fake-credential'}:{sub:'123',name:'Test'}));
 const result=await run('callback&code=abc&state='+u.searchParams.get('state'),{cookie});
 const session=result.headers.getSetCookie().find(c=>c.startsWith('__Host-nem-sid'));
 assert.match(session,/HttpOnly; Secure; SameSite=Lax/);
 const h={cookie:session.split(';')[0]};
 assert.equal((await (await run('status',h)).json()).name,'Test');
 assert.doesNotMatch(JSON.stringify([...db.rows]),/fake-credential/);
 const key=[...db.rows.keys()][0],saved={...db.rows.get(key)};
 db.rows.get(key).expires=Date.now()-1;
 assert.equal((await (await run('status',h)).json()).name,null);
 db.rows.set(key,{...saved,expires:Date.now()+60000});
 assert.equal((await run('logout',h,'POST')).status,403);
 assert.equal((await run('logout',{...h,origin},'POST')).status,200);
 assert.equal((await (await run('status',h)).json()).name,null);
});
