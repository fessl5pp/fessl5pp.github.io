import assert from 'node:assert/strict';
import {workspaceInstruction,scopeWorkspace} from './lib/bella-workspace-v40.js';
const history=Array.from({length:10},(_,i)=>({role:'user',content:String(i)}));
const body={message:'hi',history,memory:['x'],recentReplies:['y'],contextRepeat:true};
assert.equal(scopeWorkspace(body),body);
for(const scope of ['single','recent']){
 const out=scopeWorkspace({...body,workspace:{scope}});
 assert.deepEqual(out.history,scope==='single'?[]:history.slice(-6));
 assert.deepEqual(out.memory,[]);
 assert.deepEqual(out.recentReplies,[]);
 assert.equal(out.contextRepeat,null);
 assert.equal(out.message,body.message);
}
assert.equal(body.memory.length,1);
assert.equal(workspaceInstruction({task:'__proto__',length:'evil'}),'');
for(const task of ['cards','english','interview','teach','quiz','translate','plan','debug']){
 const instructions=workspaceInstruction({task});
 assert.ok(instructions.length>100);
 assert.notEqual(instructions,workspaceInstruction({task,length:'short'}));
 assert.notEqual(instructions,workspaceInstruction({task,length:'deep'}));
}
console.log("workspace server checks passed");