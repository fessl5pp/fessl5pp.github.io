import {resolveChoice75} from './lib/bella-reference-v75.js';
const assertEq=(actual,expected,label)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw new Error(label+" got "+JSON.stringify(actual)+" expected "+JSON.stringify(expected));};
const a=content=>({role:"assistant",content});
const u=content=>({role:"user",content});
const lists=["1. قهوة\n2. شاي\n3. عصير","١) قهوة\n٢) شاي\n٣) عصير","**1.** قهوة\n**2.** شاي\n**3.** عصير","- قهوة\n- شاي\n- عصير","• قهوة\n• شاي\n• عصير"];
const selection=[["الأول",1],["الثانية",2],["أبي الثالث",3],["آخر",undefined],["الأخير",3],["اللي قبل الأخير",2],["رقم ٢",2],["مو الثاني، قصدي الثالث",3],["لا مب الثالث أقصد الأول",1],["ما أبي الأول أبي الثاني",2],["مو الشاي قصدي الثالث",undefined],["٢٥ ديسمبر",undefined],["أبي 12",0],["مو قاعد اتغشمر",undefined]];
const compare=[["قارني بين الأول والأخير",[1,3]],["شنو الفرق بين الثاني والثالث",[2,3]],["قارن لي بين رقم ١ مع رقم ٣",[1,3]],["قارني بين الأخير والثالث",0],["قارني بين الأول والرابع",0],["قارني بين القهوة والشاي",undefined]];
let count=0;
function expected(value,turnsBack,comparison=false){return value===undefined?undefined:value===0?{clarify:true}:comparison?{compare:value,turnsBack}:{position:value,turnsBack};}
function check(message,history,want,label){assertEq(resolveChoice75(message,history),want,label+" "+message);count++;}
for(const list of lists){
 const initial=[a(list)], follow=[...initial,u("أبي الثاني"),a("تمام، نختار شاي.")];
 for(const [msg,value] of selection)check(msg,initial,expected(value,1),"direct");
 for(const [msg,value] of compare){check(msg,initial,expected(value,1,true),"compare");check(msg,follow,expected(value,3,true),"follow compare");}
 for(const [msg,value] of [["لا قصدي الثالث",3],["مو الثاني، قصدي الثالث",3],["لا مب الثالث أقصد الأول",1],["مو الثاني أبي الثالث",3],["ما ابي الثاني ابيه الثالث",3],["أقصد الرابع",0],["لا قصدي الثالث بتاريخ ٢٠٢٦",undefined]])check(msg,follow,expected(value,3),"correction");
 for(const ack of ["خلنا نتكلم عن السيارة","تمام، اليوم عندنا اختبار.","تمام، شنو تبي؟","إي\nخلنا نروح"]){check("قارني بين الأول والأخير",[...initial,u("أبي الثاني"),a(ack)],undefined,"topic safety");}
 check("لا، قصدي الثالث",[...initial,u("أبي الثاني"),a("تبيه بحليب؟")],{position:3,turnsBack:3},"selected item question");
 check("مو الثاني قصدي الثالث",[...initial,u("أبي الثاني"),a("تبيها مع حليب؟")],{position:3,turnsBack:3},"selected item correction");
 check("قارني بين الأول والأخير",[...initial,u("أبي الثاني"),a("تبيه بحليب؟")],undefined,"compare after question conservative");
 check("لا قصدي الثالث",[...initial,u("أبي الثاني"),a("تبيه موضوع ثاني؟")],undefined,"question topic change");
 check("لا قصدي الثالث",[...initial,u("أبي 99"),a("تمام")],undefined,"invalid previous");
 check("لا قصدي الثالث",[...initial,u("شنو أخبارك"),a("تمام")],undefined,"nonselection previous");
 check("لا قصدي الثالث",[...initial,u("أبي الثاني"),a("1. خيار جديد\n2. خيار ثاني")],{clarify:true},"newest list");
}
check("أبي الثاني",[a("1. خيار\n3. خيار")],{clarify:true},"gapped numbering");
check("أبي الثاني",[a("خيار واحد")],undefined,"no list");
check("أبي الثاني",[a("1. واحد\n2. اثنين"),u("هلا")],undefined,"must be assistant last");
check("أبي الثاني",[a("- واحد\n  - اثنين")],undefined,"nested bullets");
console.log("Passed "+count+" deterministic context cases");
