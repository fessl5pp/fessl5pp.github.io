import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const code=fs.readFileSync("bella-studio-v74.js","utf8");
const u={};
vm.runInNewContext(code.slice(code.indexOf("const norm="),code.indexOf("const host=")),u);
const facts=[{q:"وحدة التيار الكهربائي",a:"أمبير"},{q:"وحدة المقاومة الكهربائية",a:"أوم"},{q:"وحدة فرق الجهد",a:"فولت"}];
assert.equal(u.localAnswer("شنو وحدة التيار؟",facts)?.answer,"أمبير");
assert.equal(u.localAnswer("شنو وحدة المقاومة؟",facts)?.answer,"أوم");
assert.equal(u.localAnswer("تعرف سوق شرق؟",facts),null);
assert.equal(u.localAnswer("مو وحدة التيار الكهربائي",facts),null);
assert.equal(u.localAnswer("اختبار ١٥",[{q:"اختبار ١٦",a:"غلط"}]),null);
assert.equal(u.localAnswer("موعد الاختبار",[{q:"موعد الاختبار",a:"يوم الأحد"},{q:"موعد الاختبار",a:"الإثنين"}]).ask.length,2);
const doc=u.extract("هلا والله\nمفتاح الدائرة الكهربائية\nمفتاح الدائرة الكهربائية\nدرس الإنقليزي","الدائرة");
assert.equal(doc.result.length,1);assert.equal(doc.result[0].i,1);
const rows=u.table('اسم,رقم\r\n"فيصل,العتيبي",٣٫٥\r\nزيد,0\nسعد,\nفهد,no\nخالد,٢\nسالم,١\nعيسى,999');
assert.equal(rows[1][0],"فيصل,العتيبي");
const s=u.stats(rows.slice(1),1);
assert.equal(s.total,1005.5);assert.equal(s.median,2);
assert.equal(s.invalid[0],5);assert.equal(s.missing[0],4);assert.equal(s.outliers[0],8);
assert.throws(()=>u.table("a,b\n1"));
assert.throws(()=>u.table('a,b\n1,"2'));
assert.equal(u.vision([255,0,0,255]).palette[0],"#ff0000");
assert.equal(u.vision([0,0,0,255,0,0,0,255],[0,0,0,255,255,255,255,255]).changed,50);
const graph=u.network("جمع>تحليل>تسليم\nصور>تسليم");
assert.equal(graph.order.length,3);assert.equal(u.affected(graph.adj,"صور").size,2);
assert.throws(()=>u.network("a>b>a"));
assert.doesNotMatch(code,/fetch\(|XMLHttpRequest|sendBeacon|AudioContext|innerHTML/);
console.log("Bella 74 local retrieval, documents, data, pixels and dependencies passed");
const src=fs.readFileSync("bella-workspace-v40.js","utf8");
const per={norm:x=>x};
vm.runInNewContext(src.slice(src.indexOf("function study74"),src.indexOf('field("rule74").closest')),per);
const pref={study74:"deep",chat74:"short",limit74:"اختبار",joke74:"play"};
assert.equal(per.choose74(pref,"عندي اختبار","auto"),"deep");
assert.equal(per.choose74(pref,"هلا","auto"),"short");
assert.equal(per.joke74(pref,"عندي اختبار"),"calm");
assert.equal(per.joke74(pref,"هلا"),"play");
const {workspaceInstruction}=await import("./lib/bella-workspace-v40.js");
assert.match(workspaceInstruction({scope:"auto",joke:"calm"}),/جدية/);
assert.doesNotMatch(workspaceInstruction({scope:"single",joke:"calm"}),/جدية/);
// Simulate page mounting without browser dependencies or a network.
const dom=[];
class El{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.value="";this.selectedIndex=0;this.classList={contains(){return false}};dom.push(this)}
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this.children=items}
 setAttribute(k,v){this[k]=v}
 add(item){this.append(item);if(this.children.length===1)this.value=item.value}
 querySelectorAll(){return []}
 querySelector(){return new El("stub")}
 after(){}
 focus(){}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 checkValidity(){return true}
 getContext(){return {clearRect(){},fillText(){},fillRect(){},beginPath(){},lineTo(){},stroke(){}}}
}
const mockDoc={body:new El("body"),createElement:s=>new El(s),querySelector:t=>t.includes("textarea")?null:new El(t),addEventListener(){}};
const w={BellaContext:{personalScope:()=>"guest"},addEventListener(){}};
vm.runInNewContext(code,{document:mockDoc,window:w,Option:class{constructor(name,v){this.value=v??name}},localStorage:{getItem:()=>null},clearInterval});
const nav=dom.find(x=>x.tag==="select");
assert.equal(nav.children.length,22);
for(let i=0;i<nav.children.length;i++){nav.selectedIndex=i;nav.onchange()}
assert.ok(w.BellaLocal74.open("مثال"));
console.log("All 22 studio pages mounted in simulated DOM; preferences isolated");
const timed=u.schedule(graph,new Map([["جمع",3],["تحليل",2],["تسليم",1],["صور",2]]),5);
assert.equal(timed.span,6);assert.equal(timed.margin,-1);assert.equal(timed.rows.find(x=>x.k==="صور").slack,3);
for(let q=0;q<2;q++){
 assert.equal(u.jk(q,0,0),q);assert.equal(u.jk(q,1,1),1-q);
 assert.equal(u.jk(q,1,0),1);assert.equal(u.jk(q,0,1),0);
}
const flowNames=["logic","debate","proof","sources","query","buy","project","day","negotiate","habit","reflection","tutor","student","course","slides","panel","trace","reviewcode","letter","paper","parallel","spot","ideate","story"];
for(const name of flowNames){
 assert.ok(src.includes('value="'+name+'"'),name);
 assert.ok(workspaceInstruction({task:name}).length>180,name);
}
assert.equal(workspaceInstruction({task:"unknown",scope:"single",joke:"evil"}),"");
console.log("24 additional task modes connected to trusted instructions");
assert.equal(u.expression74("A & B | !A & C").values.join(""),"01010011");
assert.equal(u.expression74("A | !A").primes[0].length,8);
assert.equal(u.expression74("A & !A").primes.length,0);
assert.throws(()=>u.expression74("a & (b"));
assert.throws(()=>u.expression74("abc()"));
assert.deepEqual(Array.from(u.expression74("A ^ C").values),[0,1,0,1,1,0,1,0]);
