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

import {sourceHint77} from './lib/bella-kw-senses.js';
import {bellaPersonaInstruction} from './lib/bella-persona.js';
const ui=readFileSync('bella-workspace-v40.js','utf8');
const direct=vm.runInNewContext(ui.slice(ui.indexOf('function direct77'),ui.indexOf('function observe50'))+';direct77');
const ask='شصلج ياحماره',follow='اسمعي انتي غبيه ولا';
const a=direct(ask).reply;
assert.match(a,/^مطيرية.*الحمارة/);
assert.match(direct(follow,ask,false,{},a).reply,/قلت مطيرية/);
assert.match(direct(follow,ask,false,{},'من طيبه خاطري بس').reply,/فهمت السؤال غلط.*مطيرية/);
assert.equal(direct(follow,'اشرحي المسألة'),null);
assert.equal(direct('شصلچ؟').reply,'مطيرية');
assert.equal(direct('جم عمرج؟').reply,'٢٦ سنة');
assert.match(direct('أي قطعة؟','وين ساكنة؟').reply,/تحقيق/);
assert.equal(direct('أي قطعة؟','شنو ناقص الكمبيوتر؟'),null);
assert.match(direct('وايد تونسين','',false,{address:'female'}).reply,/عليج/);
assert.match(direct('وايد تونسين','',false,{address:'male'}).reply,/عليك/);
for(const line of ['قالي شصلج ياحماره','«شصلج»','ترجمي شصلج','شصلج وكم عمرج','شلج','شلون أرد على غبية ولا'])assert.equal(direct(line),null);
assert.match(sourceHint77('أحاتي النتيجة'),/أقلق/);
assert.match(sourceHint77('حجي الليل يمحيه النهار'),/حجي الليل/);
assert.equal(sourceHint77('Hello'),"");
assert.doesNotMatch(bellaPersonaInstruction(ask),/تطالعني جذي|2004|مويهية/);
assert.match(bellaPersonaInstruction(ask),/مطيرية/);
console.log('Profile, privacy, source senses and screenshot conversation passed');
