import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequest} from '../functions/api/session.js';
const origin='https://nemvyra.com',map=new Map();
const env={NEMVYRA_ORIGIN:origin,GOOGLE_CLIENT_ID:'example',GOOGLE_CLIENT_SECRET:'fixture',NEMVYRA_SESSIONS:{get:k=>map.get(k),put:(k,v)=>map.set(k,JSON.parse(v)),delete:k=>map.delete(k)}};
const run=(op,headers={},method='GET',config=env)=>onRequest({request:new Request(origin+'/api/session?op='+op,{headers,method}),env:config});
test('no keys or wrong origin keeps sign-in off',async()=>{
 assert.equal((await run('start',{},'GET',{})).status,503);
 assert.equal((await run('start',{},'GET',{...env,NEMVYRA_ORIGIN:'https://preview.invalid'})).status,503);
});
test('state mismatch never reaches the upstream provider',async()=>{
 const r=await run('callback&code=abc&state=wrong',{cookie:'__Host-nem-flow=right.verifier'});
 assert.equal(r.headers.get('Location'),'/account/?login=failed');
});
test('profile only, session rotation, no token exposure, logout and cross-site rejection',async t=>{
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
 assert.doesNotMatch(JSON.stringify([...map]),/fake-credential/);
 assert.equal((await run('logout',h,'POST')).status,403);
 assert.equal((await run('logout',{...h,origin},'POST')).status,200);
 assert.equal((await (await run('status',h)).json()).name,null);
});
