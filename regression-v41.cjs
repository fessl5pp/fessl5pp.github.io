const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(file,'utf8');
const store = new Map([['bella_context_v1',JSON.stringify({turns:[{role:'user',content:'legacy'}]})]]);
function open(sub) {
  const key = 'bella_account_session_v1';
  if (sub) store.set(key,JSON.stringify({access_token:'test.'+Buffer.from(JSON.stringify({sub})).toString('base64url')+'.test'}));
  else store.delete(key);
  const ctx = vm.createContext({
    atob, window:{addEventListener(){}},MutationObserver:class {},
    document:{readyState:'loading',addEventListener(){}},
    localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
  });
  for(const path of ['bella-context.js','bella-context-v24.js']) vm.runInContext(read(path),ctx);
  return ctx.window.BellaContext;
}
const guest=open();
assert.equal(guest.size(),0);
guest.recordTurn('user','guest');
const first=open('one');
assert.equal(first.size(),0);
const quiz=['Q1','A','Q2','A','Q3','B'].map((content,i)=>({role:i%2?'user':'assistant',content}));
for(const x of quiz) first.recordTurn(x.role,x.content);
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(first.buildHistory('next',quiz.slice(-4))),quiz);
assert.deepEqual(plain(first.buildHistory('B',quiz.slice(0,-1))),quiz.slice(0,-1));
const second=open('two');
assert.equal(second.size(),0);
assert.equal(first.isCurrentScope(),false);
assert.equal(first.buildHistory('test',quiz).length,0);
second.recordTurn('user','second');
assert.equal(open('one').size(),6);
assert.equal(open().storedTurns()[0].content,'guest');
assert.equal(open('two').size(),1);
const runtime=read('bella-runtime.js');
assert.ok(Number(runtime.match(/CHAT_TIMEOUT_MS = (\d+)/)[1])>43000+22000);
for(const ext of ['js','css']){
  const file='bella-workspace-v40.'+ext;
  for(const source of ['sw.js','index.html','prepare-static.js']) assert.ok(read(source).includes(file),source+' missing '+file);
}
console.log('V41 context isolation, repeat answers, timeout and asset checks passed');
