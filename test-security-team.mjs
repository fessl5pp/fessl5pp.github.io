import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const folder=path.dirname(fileURLToPath(import.meta.url));
const authSource=fs.readFileSync(path.join(folder,'lib/bella-account-access.js'),'utf8');
const authModule=new Function('fetch','setTimeout','clearTimeout','AbortController','console',authSource.replaceAll('export ','')+';return {checkBellaAccountAccess,rejectSuspendedAccount};');
for (const [row,status,bearer,allowed,control] of [
 [{},200,true,false,'account_denied'],
 [{account_status:'disabled',staff_role:'owner'},200,true,false,'account_denied'],
 [{account_status:'active',staff_role:'user'},200,true,true,'active'],
 [{account_status:'suspended',staff_role:'user'},200,true,false,'suspended'],
 [{},401,true,false,'invalid_session'],
 [{},503,true,false,'access_unavailable'],
 [{},200,false,true,'guest']
]) {
 const api=authModule(async()=>({ok:status===200,status,json:async()=>row}),()=>0,()=>{},AbortController,{warn(){}});
 const result=await api.checkBellaAccountAccess({headers:bearer?{authorization:'Bearer dummy'}:{}});
 assert.equal(result.allowed,allowed);assert.equal(result.status,control);
}
console.log('Auth mock matrix passed 7 cases');
const SESSION_KEY='bella_account_session_v1', VNEXT='bella_vnext_v2';
const token=x=>'mock.'+Buffer.from(JSON.stringify({sub:x})).toString('base64url')+'.dummy';
async function testMemory(file,operation,changeScope,expectedLocal,expectedResult) {
 const state=new Map();const storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v)};
 const change=(x)=>{state.set(SESSION_KEY,JSON.stringify(x?{access_token:token(x),expires_at:Date.now()+120000}:null));state.set(VNEXT,JSON.stringify({memory:[(x||'guest')+'-private']}))};
 change('A');
 let release,started;
 const gate=new Promise(r=>release=r),seen=new Promise(r=>started=r);
 let count=0;
 const ctx={localStorage:storage,atob,console:{warn(){}},Date,window:{BellaAccount:{isSignedIn:()=>true}},document:{readyState:'loading',addEventListener(){},getElementById(){return null}},fetch:async (url,init={})=>{
  if(++count===1){started();await gate;}
  return {ok:true,json:async()=>[{memory_key:'a-private',memory_text:'A-private'}]};
 }};
 vm.runInNewContext(fs.readFileSync(path.join(folder,file),'utf8'),ctx);
 const args=operation==='remember'?['new']:operation==='forget'?['A-private']:[];
 const pending=ctx.window.BellaAccountMemory[operation](...args);
 await seen;if(changeScope!==undefined)change(changeScope);release();
 const result=await pending;
 assert.equal(result,expectedResult);
 assert.deepEqual(JSON.parse(state.get(VNEXT)).memory,expectedLocal);
}
for(const op of ['syncExactMemory','remember','forget','clear']) {
 await testMemory('bella-account-memory.js',op,'B',['B-private'],false);
 await testMemory('bella-account-memory.js',op,null,['guest-private'],false);
}
await testMemory('bella-account-memory.js','syncExactMemory',undefined,['A-private'],true);
console.log('Memory mock races: patched 8 scope-change cases + same-account control passed');
