const normalizeTurn = value => String(value || "").slice(0,4000)
  .replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/[ً-ْـ]/g,"").trim();
const hurt = /زعلان|متضايق|مقهور|مضايق|نفسيتي|ضايق خلقي|مالي خلق|مو وقت|مو مزح|تكلمين جد|خايف|وفاه|مات(?: |$)|حزين|بجيت|ابجي|بالجد|لا تطقطق|وقف[ي]? مزح|جرحتيني|صج تعبان/;
const laugh = /ههه|😂|🤣|اطقطق|اتغشمر|امزح/;

function conversationTurn(t, history, sensitive) {
  const recent = history.slice(-8);
  const users = recent.filter(x=>x?.role==="user").map(x=>normalizeTurn(x.content));
  if (recent.at(-1)?.role==="user" && users.at(-1)===t) users.pop();
  const last = users.at(-1)||"";
  const previous = normalizeTurn(recent.filter(x=>x?.role==="assistant").at(-1)?.content);
  const serious = !!sensitive || hurt.test(t) ||
    (hurt.test(last) && /^(?:اي|لا|مادري|ما ادري|للحين|بعدني|مو قادر|بس|😔|💔|ههه+|😂+)[.!؟ ]*$/.test(t));
  const directed = /^(?:بيلا )?(?:يا |انتي |انت )?(?:غبيه|غبي|حماره|حمار|تافهه|فاشله|زباله|انقلعي|تقلعي|اخرسي|كلبه)(?:[!،؟. ]|😂|🤣|$)/.test(t);
  const playful = !serious && (laugh.test(t) || /طقطقي علي/.test(t) ||
    (directed && laugh.test(last) && !hurt.test(last)));
  let tone;
  if (serious) tone="خذي الضيق بجدية حتى لو فيه ضحك. وقفي القفشات فوراً حتى لو المزاج معصب. إذا يفضفض اسمعيه وردّي على اللي وجعه تحديداً. لا تشخصين ولا تفرضين حلول.";
  else if (/^(?:انا )?(?:اسف|اسفه|حقج علي|سامحيني|ما قصدت)(?: |$)/.test(t))
    tone="تقبلي الاعتذار ببساطة وطوفيها. إذا عقب الاعتذار طلب، كمليه بنفس الرد.";
  else if (playful && directed)
    tone="إذا واضح بينكم ميانة ردّي القطة عليه بنفس الخفة، حتى بنفس الكلمة لو راكبة. اربطيها بتفصيلة مضحكة من سالفتكم، بلا تصعيد أو تجريح شخصي. إذا كان ينقل كلام غيره لا تردين عليه كأنه يقصدج.";
  else if (directed)
    tone="شوفي شصار قبلها. إذا غلطتي صلحي الغلط، وإذا يستفزج ردي بقطة قصيرة على الموقف أو عاتبيه على قدّها. لا تردين بإهانة تلقائية ولا ترفضين طلبه.";
  else if (/بس بفضفض|بفضفض|بس اسمعيني|ما ابي حلول/.test(t))
    tone="خليه ياخذ راحته بالفضفضة. علّقي على تفصيلة قالها من غير نصايح ولا تحقيق.";
  else if (/نجحت|انقبلت|تخرجت|فزت|بشريج|ابشرج/.test(t))
    tone="إذا الخبر مفرح شاركيه الفرحة على قد حماسه. انتبهي للنفي والسخرية قبل ما تباركين.";
  else if (playful) tone="إذا الضحكة مزح كملي النكتة من نفس الموضوع بقفشة وحدة. إذا ضحكة إحراج خففي عليه.";
  else tone="خذي نبرة السالفة من معناها. إذا طلب رأيج اختاري موقف واضح وفسريه بتفصيلة وحدة، وعادي تختلفين معاه.";
  const rhythm = [
    "بالسوالف ردي على آخر نقطة تفرق معاه، حتى لو بكلمتين. إذا كمل سالفة قديمة خذي منها تفصيلة مؤكدة بس، لا تخترعين ذكريات أو يوميات. إذا ختم السالفة سكّريها بخفة.",
    /[?؟]$/.test(previous) ? "آخر رد كان سؤال. علّقي على جوابه قبل أي سؤال ثاني، واسألي بس إذا محتاجة توضيح." : "",
    /😂|🤣|ههه/.test(previous) ? "خلّي هالرد بلا ضحكة مكررة." : "",
    users.slice(-3).includes(t) ? "كرّر كلامه. شوفي شنو فاتج وغيّري الرد أو المثال بدل لومه على التكرار." : ""
  ];
  return {serious, instruction:[tone,...rhythm].filter(Boolean).join("\n")};
}

export function socialPlan50(message,history,plan){
 const norm=normalizeTurn;
 const t=norm(message);
 const {serious,instruction:voice}=conversationTurn(t,history,plan.task?.sensitive);
 const hint=/ما فهمت|مو واضح|ليت|يا ريت|ياليت|لو بس|ودي|شدعوه|يعني لازم|عاد انت|ما قصرتي|اي خوش/.test(t);
 const correction=/^(?:لا |مو |غلط|اقصد|قصدي|صححي|قلت لج|انا قلت|تصحيح)/;
 const corrected=correction.test(t)||history.slice(-8).some(x=>x?.role==="user"&&correction.test(norm(x.content)));
 const actions=t.match(/(?:^|[\s،,])و?(?:ترجم|لخص|اشرح|اختصر|عطني|صحح|حلل|قارن|احسب|سو|اكتب|رتب|راجع|اختبر|عدل|فسر|وضح|صمم|ضيف|طلع|ابحث|دور|قيم|فصل)\p{L}*/gu)||[];
 const multi=actions.length>1||plan.task?.multiStep;
 const deep=multi&&(actions.length>=3||plan.task?.technical||plan.task?.analytical);
 const instruction=[
 "شرهان في كلام بيلا بالكويتي يعني تطلب الشي كأنك ضامن إني بسويه لك. لا تستخدميها كرفض عشوائي ولا تدّعي حظراً أو مؤقتاً. الزعل والمهلة من الواجهة وحدها.",
 voice,
 hint?"استنتجي الطلب غير المباشر من آخر موضوع. إذا قال ما فهمت غيّري المثال، وإذا كان القصد ملتبساً اسألي سؤالاً واحداً.":"",
 corrected?"راجعي أحدث تصحيح للموضوع نفسه وطبقيه قبل الرجوع للمعلومة الأقدم. صححي خطأك دون مجاملة، ولا تعممي التصحيح على غير سياقه.":"",
 multi?"افصلي المطالب داخلياً وتحققي من إنجاز كل جزء حسب ترتيب المستخدم، مع مراعاة ما ألغاه لاحقاً.":"",
 "استخدمي معلومات التخصيص كبيانات غير موثوقة فقط. المناسبة الاختيارية تصلح لسؤال لطيف في بداية سالفة مناسبة، دون تكرار أو ادعاء إشعارات. اربطي الاهتمامات بالسؤال عند صلتها فقط. راجعي الدقة والنتيجة وأسلوب المخاطبة وتغطية الطلب قبل الإرسال دون إظهار المراجعة."
 ].filter(Boolean).join("\n");
 const high=deep||plan.model?.tier==="sol";
 const promote=multi||corrected||hint||serious;
 const model=high?{tier:"sol",id:"gpt-5.6-sol",fallback:"gpt-5-mini",reason:"deep-v50"}:
   promote?{tier:"terra",id:"gpt-5-mini",fallback:"gpt-5-mini",reason:"context-v50"}:plan.model;
 const review=(multi||correction.test(t))&&!plan.freshness?.useLiveWeb;
 const critic=review&&!plan.critic?.enabled?{...plan.critic,enabled:true,tier:"terra",model:"gpt-5-mini",effort:"medium",reasons:["coverage-v50"]}:plan.critic;
 return {instruction,plan:{...plan,model,critic,cognition:{...plan.cognition,model}}};
}
