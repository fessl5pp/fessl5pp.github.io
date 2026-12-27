import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {socialPlan50} from './lib/bella-social-v50.js';
let now=Date.now(),popup,busy=false;
const elem=()=>({style:{},dataset:{},addEventListener(k,fn){this[k]=fn},remove(){if(popup===this)popup=null}});
const inp=elem(),win={classList:{contains:()=>true}},bar=elem(),label=elem();
const document={
 activeElement:inp,hidden:false,readyState:'complete',
 getElementById:id=>({inp,win,'rumor-bar':bar,'rumor-text':label})[id],
 querySelector:q=>q.startsWith('.bella-popup')?popup:q.includes('.send:disabled')&&busy?{}:null,
 createElement:elem,head:{appendChild(){}},body:{appendChild(n){popup=n}},
 addEventListener(k,fn){this[k]=fn}
};
const window={};
vm.runInNewContext(readFileSync('bella-moments.js','utf8'),{
 window,document,Date:class extends Date{static now(){return now}},
 MutationObserver:class{observe(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame:f=>f()
});
const send=window.handleTypingBehavior, m=window.BellaMoments;
function type(value,inputType='insertText'){
 inp.value=value;inp.input({inputType,data:'س'});
}
function stream(n){for(let i=0;i<n;i++){type(inp.value+'س');now+=2000}}
inp.value=''; now+=65000;assert.ok(!popup);
send('هلا');now+=90000;send('وينج');assert.ok(!popup);
type('هلا والله شلونج','insertFromPaste');now+=21000;assert.ok(!popup);
type('');stream(12);assert.ok(popup);type('');assert.ok(!popup);
stream(7);now+=15000;stream(6);assert.ok(!popup);
type('');busy=true;stream(15);assert.ok(!popup);busy=false;
type('');stream(7);document.hidden=true;document.visibilitychange();now+=50000;
document.hidden=false;document.visibilitychange();stream(6);assert.ok(!popup);
type('');assert.ok(m.showRumor());type('س');assert.equal(bar.style.display,'none');
type('');busy=true;send('هههههه');assert.ok(popup);busy=false;send('ههههه رسبت');assert.ok(!popup&&!m.showRumor());
now+=500000;send('لا تطقطقين');now+=500000;assert.ok(!m.showRumor());
send('خلنا نمزح');assert.ok(m.showRumor());
assert.ok(!m.isSerious('عطيني معلومات'));
type('');stream(12);assert.ok(popup);send('سؤال عادي');assert.ok(!popup);
type('');stream(6);inp.blur();now+=30000;stream(6);assert.ok(!popup);
for(const [message,re] of [['توفى رفيجي هههه',/عزّيه/],['مالي خلق أتكلم',/مساحة/],['ضحكتيني بس للحين زعلان منج',/صلحيها/],['هههه رسبت',/لا تباركين/],['نجحتتت',/الفرحة/]]){
 assert.match(socialPlan50(message,[],{}).instruction.split('\n')[1],re);
}
console.log('Kuwaiti tone and simulated draft, visibility, send and rumor checks passed');
