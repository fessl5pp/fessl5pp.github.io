function clean(value, max = 4000) {
  return String(value || "").replace(/\u0000/g, "").trim().slice(0, max);
}

function normalize(value) {
  return clean(value).toLowerCase()
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[ؤئ]/g, "ء").replace(/\s+/g, " ").trim();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

export function selectBellaDialectV24({ message, styleProfile = {}, reasoning = {}, relationshipVector = {} } = {}) {
  const raw = clean(message);
  const text = normalize(raw);
  const arabicChars = (raw.match(/[\u0600-\u06ff]/g) || []).length;
  const latinChars = (raw.match(/[a-z]/gi) || []).length;
  const mostlyEnglish = latinChars > Math.max(8, arabicChars * 1.5);
  const asksTranslation = /(?:ترجم|ترجمي|بالانجليزي|بالإنجليزي|بالانقليزي|translate|in english|بالروسي|بالفرنسي)/i.test(text);
  const highStakes = /(?:طب|طبي|مرض|دواء|علاج|اعراض|أعراض|قانون|قانوني|محكمه|محكمة|استثمار|مالي|قرض|امن سيبراني|أمن سيبراني|ثغره|ثغرة|انتحار|نزيف|طوارئ)/.test(text);
  const technical = /(?:برمجه|برمجة|كود|api|github|vercel|supabase|قاعده بيانات|قاعدة بيانات|database|server|frontend|backend|خطا|خطأ|debug|architecture|algorithm|خوارزميه|خوارزمية)/i.test(text);
  const playful = /(?:هههه|😂|🤣|امزح|اطقطق|احبج|أحبج|فديتج|موا)/.test(raw);
  const social = /^(?:هلا|هلو|هاي|سلام|شلونج|شلونك|شخبارج|وينج|صباح الخير|مساء الخير)/.test(text) || playful;
  const requestedDialect = clamp(styleProfile?.dialect ?? 0.5, 0, 1);
  const familiarity = clamp(relationshipVector?.familiarity, 0, 100);
  const playfulness = clamp(relationshipVector?.playfulness, 0, 100);

  let mode = "kuwaiti-balanced";
  let level = 0.55;
  const reasons = [];

  if (mostlyEnglish || asksTranslation) {
    mode = "preserve-language";
    level = 0.12;
    reasons.push(mostlyEnglish ? "english-dominant" : "translation");
  } else if (highStakes) {
    mode = "clear-sensitive";
    level = 0.24;
    reasons.push("high-stakes");
  } else if (technical || reasoning?.tier === "deep") {
    mode = "clear-technical";
    level = reasoning?.tier === "deep" ? 0.32 : 0.40;
    reasons.push(technical ? "technical" : "deep-reasoning");
  } else if (social) {
    mode = "kuwaiti-social";
    level = 0.72 + Math.min(0.16, familiarity / 625) + Math.min(0.08, playfulness / 1250);
    reasons.push("social");
  } else if (reasoning?.tier === "focused") {
    level = 0.46;
    reasons.push("focused-reasoning");
  }

  if (!mostlyEnglish && !asksTranslation && !highStakes) {
    level = level * 0.75 + requestedDialect * 0.25;
  }
  level = clamp(level, 0.08, 0.92);

  const instruction = mode === "preserve-language"
    ? "Contextual Dialect v24: لا تفرضين اللهجة الكويتية على النص المطلوب. حافظي على لغة المستخدم/الترجمة المطلوبة، والكويتية فقط لمسة خفيفة خارج النص إذا احتاج السياق."
    : mode === "clear-sensitive"
      ? "Contextual Dialect v24: خليك كويتية بهدوء، لكن الأولوية للوضوح والدقة. تجنبي القفشات والمفردات المحلية الغامضة في المعلومات الحساسة."
      : mode === "clear-technical"
        ? "Contextual Dialect v24: اشرحي التقنية بوضوح ومصطلحاتها الصحيحة، وخلي الهوية الكويتية في الربط والريتم فقط؛ لا تحشرين مفردات لهجية داخل المصطلحات أو الخطوات."
        : mode === "kuwaiti-social"
          ? "Contextual Dialect v24: السالفة اجتماعية؛ خلي الكويتية طبيعية وواضحة حسب قرب المستخدم، بدون استعراض مفردات أو تكرار كلمات بعينها."
          : "Contextual Dialect v24: لهجة كويتية متوازنة وطبيعية؛ اختاري المفردة حسب السياق ولا تستخدمين كلمة محلية لمجرد إثبات اللهجة.";

  return { release: "v24", mode, level: Number(level.toFixed(2)), reasons, instruction };
}


const ADDRESS_NAMES = {
  male: new Set("mohammed mohamad ahmed abdullah faisal khalid fahad omar ali yusuf محمد احمد عبدالله عبدالرحمن عبدالعزيز فيصل خالد فهد سعود ناصر بدر مشاري علي عمر يوسف ابراهيم حمد جاسم راشد سلمان سالم تركي حسن حسين ماجد طلال".split(" ")),
  female: new Set("mariam maryam fatima sara sarah aisha reem layla فاطمه عائشه مريم ساره نوره لطيفه حور العنود شيخه حنان هدى دانه ريم ليلى منيره وضحه جواهر زينب اسماء نوال هند بشاير غلا".split(" "))
};
const SPEECH_LABELS = {
  kuwaiti: "الكويتية", saudi: "السعودية العامية", iraqi: "العراقية", emirati: "الإماراتية",
  gulf: "الخليجية العامة", egyptian: "المصرية", levantine: "الشامية", moroccan: "المغربية",
  standard: "العربية الفصحى"
};
const DIALECT_CUES = {
  kuwaiti: ["شكو ماكو","جذي","اشدعوه","من صج","شلونج","شنو","وايد","باجر"],
  saudi: ["وش","ابغى","ودي","مره","الحين وش","يعطيك العافيه"],
  iraqi: ["شلونك","هوايه","هسه","شكد","اكدر","كلش","شنو"],
  emirati: ["شو السالفه","ابا","هيه","رمسه","وايد","مب"],
  gulf: ["ابي","عقب","تبي","شلون","هلا"],
  egyptian: ["عايز","عايزه","ازاي","اوي","دلوقتي","لسه","كده","بتاع"],
  levantine: ["بدي","بدك","شو","كتير","هلأ","هلق","هيك","ليش هيك"],
  moroccan: ["بغيت","واش","دابا","بزاف","عافاك","كيفاش","شنو"]
};
function wordsForAddress(value) {
  return normalize(value).replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
// Strip only a leading vocative, so quotes and translations stay out of profile hints.
function directWords(value) {
  // A quoted example alone is not a profile correction.
  if (/^\s*["'«“‘`]/u.test(String(value ?? ""))) return "";
  const greeting = /^(?:(?:هلا|مرحبا) )?(?:يا ?بيلا|بيلا|bella) /;
  return wordsForAddress(value).replace(greeting, "")
    .replace(/^(?:لو سمحتي|لو سمحت|من فضلك|من فضلج|تكفين|please) /, "")
    .replace(greeting, "");
}
function ownAddress(value) {
  const t = directWords(value);
  const negative = t.match(/^(?:لا )?انا (?:مو|ماني|مش|لست) (?:ولد|ذكر|ذكرا|بنت|انثي)(?: |$)/);
  // "أنا مو ولد، أنا بنت" includes a replacement. A denial by itself stays neutral.
  const claim = negative ? t.slice(negative[0].length).replace(/^(?:بس |بل )انا /, "انا ") : t;
  if (/^(?:لا )?(?:انا (?:بنت|انثي|امراه)|(?:خاطبيني|كلميني|كلمني) (?:بصيغه ال|بال)م[وء]نث|كلميني كاني بنت|i am a woman|i am a girl|i m a girl)(?: |$)/.test(claim)) return "female";
  if (/^(?:لا )?(?:انا (?:ولد|ذكر|رجل|شاب)|(?:خاطبيني|كلميني|كلمني) (?:بصيغه ال|بال)مذكر|كلميني كاني ولد|i am a man|i am a boy|i m a boy)(?: |$)/.test(claim)) return "male";
  return negative ? "neutral" : null;
}
function inferAddress(name) {
  const first = wordsForAddress(name).split(" ")[0];
  if (ADDRESS_NAMES.male.has(first)) return "male";
  if (ADDRESS_NAMES.female.has(first)) return "female";
  return "neutral";
}
const DIALECT_REQUESTS = {
  kuwaiti: ["كويتي","كويتيه","kuwaiti"], saudi: ["سعودي","سعوديه","saudi"],
  iraqi: ["عراقي","عراقيه","iraqi"], emirati: ["اماراتي","اماراتيه","emirati"],
  gulf: ["خليجي","خليجيه","gulf"], egyptian: ["مصري","مصريه","egyptian"],
  levantine: ["شامي","شاميه","سوري","لبناني","levantine"], moroccan: ["مغربي","مغربيه","دارجه","moroccan"],
  standard: ["فصحي","الفصحي","عربي فصيح","standard arabic"]
};
function requestedSpeech(value) {
  // Allow a short self-introduction only before another direct command.
  const t = directWords(value).replace(/^(?:لا )?انا (?:ولد|بنت|ذكر|انثي|رجل|شاب) و? ?(?=كلميني |كلمني |تكلمي |ردي |جاوبيني |خاطبيني )/, "");
  // Treat a negative instruction as a veto. Only use a separate positive request.
  const request = t.replace(/^لا (?:تكلميني|تكلمني|تكلمي|تردي|تردين) (?:باللهجه |بلهجه )?[^ ]+ /, "")
    .replace(/^لا (?=كلميني |كلمني |ردي |جاوبيني )/, "");
  const match = request.match(/^(?:(?:ابي|ابغي|اريد|عايز|بدي) (?:الرد|ردك|الجواب|تكلمين|تردين)|كلميني|كلمني|تكلمي|تكلم|ردي|رد|جاوبيني|جاوبني|احكي|احكيلي|ابيج تكلمين|ابيج تكلميني|ابيج تردين|ابي تكلميني|خاطبيني|speak|reply in)(?: (?:معاي|معي|علي|باللهجه|بلهجه|لهجه|بالعربي))* (.+)$/);
  if (!match) return null;
  const target = match[1].replace(/^(?:بال|ال|ب)/, "");
  for (const [dialect, names] of Object.entries(DIALECT_REQUESTS)) {
    if (names.some(name => target === name || target.startsWith(name + " "))) return dialect;
  }
  return null;
}
function inferDialect(message, history) {
  const generic = /^(?:اي|ايي|نعم|لا|تمام|اوكي|زين|هلا|شكرا|مشكور|كمل|كملي|ok|okay|yes|no)$/;
  const samples = [message, ...history.slice(-8).reverse().map(turn => turn.content)]
    .map(wordsForAddress).filter(sample => sample && !generic.test(sample));
  // Neutral acknowledgements do not erase a user's established speech style.
  const scores = Object.entries(DIALECT_CUES).map(([dialect, cues]) => {
    const score = samples.reduce((sum, sample, i) => sum + cues.reduce((n, cue) => n + ((" " + sample + " ").includes(" " + wordsForAddress(cue) + " ") ? 1 : 0), 0) * (i === 0 ? 3 : 1), 0);
    return { dialect, score };
  }).sort((a,b) => b.score-a.score);
  return scores[0].score >= 3 && scores[0].score > scores[1].score ? scores[0].dialect : "kuwaiti";
}
export function selectBellaAudienceV36({ message, history = [], userName, preference = {}, dialectMode = "" } = {}) {
  const turns = Array.isArray(history) ? history.filter(x => x?.role === "user" && typeof x.content === "string").slice(-12) : [];
  const recentCorrection = [message, ...turns.slice().reverse().map(x => x.content)].map(ownAddress).find(Boolean);
  const selected = ["male","female","neutral"].includes(preference?.address) ? preference.address : null;
  const address = ownAddress(message) || selected || recentCorrection || inferAddress(userName);
  const addressSource = ownAddress(message) ? "current" : selected ? "preference" : recentCorrection ? "conversation" : address === "neutral" ? "unknown" : "name-hint";
  const manualDialect = Object.prototype.hasOwnProperty.call(SPEECH_LABELS, preference?.dialect) ? preference.dialect : null;
  const currentSpeech = requestedSpeech(message);
  const priorSpeech = turns.slice().reverse().map(x => requestedSpeech(x.content)).find(Boolean);
  const dialect = currentSpeech || manualDialect || priorSpeech || inferDialect(message, turns);
  const addressInstruction = address === "female" ? "خاطبي المستخدم بصيغة المؤنث (مثلاً تبين، شلونج في الكويتية)." : address === "male" ? "خاطبي المستخدم بصيغة المذكر (مثلاً تبي، شلونك في الكويتية)." : "استعملي صياغة محايدة بدون افتراض جنس المستخدم.";
  const dialectInstruction = dialectMode === "preserve-language" ? "حافظي على لغة الطلب أو الترجمة المطلوبة." : dialectMode === "clear-sensitive" ? "قدمي المعلومات الحساسة بالعربية الواضحة مع لمسة خفيفة من أسلوب المستخدم." : "تكيّفي مع اللهجة " + SPEECH_LABELS[dialect] + " بشكل طبيعي، بدون خلط لهجات عشوائي أو مبالغة.";
  return { address, addressSource, dialect, instruction: "Bella Audience Adaptation v36: هذه قواعد مخاطبة فقط، لا تغير هوية بيلا الكويتية ولا تفترض الجنسية أو أي صفات شخصية. " + addressInstruction + " الاسم مجرد قرينة غير مؤكدة، وتصحيح المستخدم الحالي مقدم على أي تخمين. إذا كان الكلام منقولًا أو ترجمة أو مثالًا لشخص آخر، لا تستنتجي منه جنس المتحدث. حافظي على صيغة المخاطبة أثناء الشرح ولا تخاطبي المستخدم باسم أو لقب لم يطلبه. لا تغيري الدقة أو الاحترام أو جودة المساعدة بناء على صيغة المخاطبة. " + dialectInstruction + " أي طلب صريح للغة أو اللهجة في الرسالة الحالية مقدم على الاختيار التلقائي. أمثلة الشخصية الكويتية مرجع للنبرة فقط، ويجوز تكييف مفرداتها ولهجتها مع المستخدم." };
}
