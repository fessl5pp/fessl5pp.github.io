import assert from "node:assert/strict";
import {socialPlan50} from "./lib/bella-social-v50.js";
const tests=[
  [
    "angry",
    "انقلعي",
    "",
    "طرد.*ردّي على الطرد",
    "s"
  ],
  [
    "silence",
    "سكتي",
    "",
    "طلب سكوت",
    ""
  ],
  [
    "criticism",
    "جوابج غلط",
    "",
    "خذي نبرة السالفة",
    ""
  ],
  [
    "quote",
    "«انقلعي» شمعناها",
    "",
    "خذي نبرة السالفة",
    ""
  ],
  [
    "reported",
    "انقلعي، هذا اللي قالته لي",
    "",
    "خذي نبرة السالفة",
    ""
  ],
  [
    "not-directed",
    "غبية مو انتي",
    "",
    "خذي نبرة السالفة",
    ""
  ],
  [
    "joking",
    "انقلعي 😂",
    "",
    "ميانة ردّيها عليه",
    ""
  ],
  [
    "sad",
    "مالي خلق هههه",
    "",
    "خذي الضيق بجدية",
    ""
  ],
  [
    "student",
    "اشرح لي Flip-Flop بس بالانقليزي",
    "",
    "خذي نبرة السالفة",
    ""
  ],
  [
    "apology",
    "حقج علي",
    "",
    "تقبلي الاعتذار",
    ""
  ],
  [
    "no-joking",
    "😂 أمزح",
    "لا تطقطقين",
    "التزمي الجدية",
    ""
  ],
  [
    "no-joking-insult",
    "انقلعي 😂",
    "وقف مزح",
    "ردّي بهدوء وبحزم",
    ""
  ],
  [
    "explicit-resume",
    "انقلعي 😂",
    "لا تطقطقين|خلنا نمزح",
    "ميانة ردّيها عليه",
    ""
  ],
  [
    "negative-joke",
    "مو قاعدة اتغشمر 😂",
    "",
    "خذي الضيق بجدية",
    ""
  ]
];
for(const [name,message,history,source,flags] of tests){
 const prior=history?history.split("|").flatMap(content=>[{role:"user",content},{role:"assistant",content:"تمام"}]):[];
 const voice=socialPlan50(message,prior,{}).instruction.split("\n")[1];
 assert.match(voice,new RegExp(source,flags),name);
}
const seriousHistory=[{role:"user",content:"وقف مزح"},{role:"assistant",content:"تمام"}];
const dismissal=socialPlan50("انقلعي",seriousHistory,{}).instruction.split("\n")[1];
assert.match(dismissal,/طرد.*مو على السكوت/);assert.doesNotMatch(dismissal,/الباب وراك/);
const silence=socialPlan50("سكتي",seriousHistory,{}).instruction.split("\n")[1];
assert.match(silence,/طلب سكوت.*من غير طرد/);assert.doesNotMatch(silence,/أسكت متى ما أبي/);
console.log("Personality lab: "+(tests.length+2)+" deterministic cases passed");
