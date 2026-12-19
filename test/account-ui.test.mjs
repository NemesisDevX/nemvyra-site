import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/session.js',import.meta.url),'utf8');
for (const [ok,enabled,disabled] of [[false,true,true],[true,'false',true],[true,false,true],[true,true,false]]){
 test('session response '+JSON.stringify({ok,enabled}), async()=>{
  const button={},status={};
  const box={closest:()=>({lang:'ar'}),querySelector:s=>s==='button'?button:status};
  await vm.runInNewContext(source,{URLSearchParams,location:{search:''},document:{querySelectorAll:()=>[box]},fetch:async()=>({ok,json:async()=>({enabled})})});
  assert.equal(button.disabled,disabled);
  assert.equal(typeof button.onclick,disabled?'undefined':'function');
 });
}
