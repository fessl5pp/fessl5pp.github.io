(() => {
  "use strict";

  const SUPABASE_URL = "https://buxicnxkhaalwzjmbkgv.supabase.co";
  const SUPABASE_KEY = "sb_publishable_vXo33zqOIgPh-oMP6fhtvg_FbLFM7tW";
  const SESSION_KEY = "bella_account_session_v1";
  const PAGE_SIZE = 25;

  let owner = false;
  let checked = false;
  let loading = false;
  let currentOffset = 0;
  let currentSearch = "";

  function readJson(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
    catch { return fallback; }
  }

  function activeToken() {
    const session = readJson(SESSION_KEY, null);
    return session?.access_token || "";
  }

  function headers() {
    const token = activeToken();
    return {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
  }

  async function rpc(name, payload = {}) {
    const token = activeToken();
    if (!token) throw new Error("owner session unavailable");
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message = data?.message || data?.error || `HTTP ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function verifyOwner(force = false) {
    if (checked && !force) return owner;
    if (!window.BellaAccount?.isSignedIn?.()) {
      checked = true;
      owner = false;
      removeOwnerButtons();
      return false;
    }
    try {
      const result = await rpc("is_bella_owner");
      owner = result === true || result === "true" || result?.is_bella_owner === true;
    } catch {
      owner = false;
    }
    checked = true;
    if (owner) installOwnerButton();
    else removeOwnerButtons();
    return owner;
  }

  function compact(value) {
    const n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return `${(n / 1000000).toFixed(n >= 10000000 ? 0 : 1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
    return String(Math.floor(n));
  }

  function dateLabel(value, withTime = false) {
    const date = new Date(value || "");
    if (!Number.isFinite(date.getTime())) return "—";
    try {
      return new Intl.DateTimeFormat("ar-KW", withTime
        ? { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
        : { year: "numeric", month: "short", day: "numeric" }
      ).format(date);
    } catch {
      return date.toLocaleString();
    }
  }

  function ensureStyles() {
    if (document.getElementById("bellaOwnerCenterStyles")) return;
    const style = document.createElement("style");
    style.id = "bellaOwnerCenterStyles";
    style.textContent = `
      .bella-owner-card{max-width:min(760px,94vw)!important;max-height:min(86dvh,900px);overflow:auto}
      .bella-owner-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;text-align:right}
      .bella-owner-head h2{margin:0}.bella-owner-head p{margin:4px 0 0;color:var(--muted);font-size:11px;line-height:1.7}
      .bella-owner-badge{white-space:nowrap;padding:6px 9px;border-radius:999px;border:1px solid rgba(92,220,160,.25);background:rgba(92,220,160,.08);font-size:10px;font-weight:900}
      .bella-owner-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}
      .bella-owner-stat{display:grid;gap:3px;padding:11px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.04);text-align:right;min-width:0}
      .bella-owner-stat span{font-size:10px;color:var(--muted)}.bella-owner-stat b{font-size:18px;overflow:hidden;text-overflow:ellipsis}
      .bella-owner-toolbar{display:grid;grid-template-columns:1fr auto;gap:8px;margin:14px 0 10px}
      .bella-owner-toolbar input{min-width:0;border:1px solid rgba(255,255,255,.12);border-radius:13px;background:rgba(255,255,255,.06);color:inherit;padding:11px 12px;font:inherit;outline:none}
      .bella-owner-toolbar button,.bella-owner-page button,.bella-owner-close{border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 12px;background:rgba(255,255,255,.06);color:inherit;font:inherit;font-weight:800;cursor:pointer}
      .bella-owner-toolbar button{background:var(--accent);color:#fff;border-color:transparent}
      .bella-owner-list{display:grid;gap:8px}
      .bella-owner-user{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(4,minmax(72px,.6fr));gap:8px;align-items:center;padding:11px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:rgba(255,255,255,.035);text-align:right}
      .bella-owner-user-main{min-width:0}.bella-owner-user-main b,.bella-owner-user-main small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bella-owner-user-main small{margin-top:3px;color:var(--muted);font-size:10px}
      .bella-owner-user-metric{display:grid;gap:2px}.bella-owner-user-metric small{font-size:9px;color:var(--muted)}.bella-owner-user-metric b{font-size:11px}
      .bella-owner-empty{padding:20px;text-align:center;color:var(--muted);border:1px dashed rgba(255,255,255,.12);border-radius:14px}
      .bella-owner-page{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px}.bella-owner-page span{font-size:10px;color:var(--muted)}
      .bella-owner-note{margin:12px 0 0;font-size:10px;line-height:1.7;color:var(--muted);text-align:right}
      .bella-owner-error{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(255,90,90,.09);border:1px solid rgba(255,90,90,.2);font-size:11px}
      @media(max-width:650px){.bella-owner-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.bella-owner-user{grid-template-columns:1fr 1fr}.bella-owner-user-main{grid-column:1/-1}.bella-owner-toolbar{grid-template-columns:1fr}.bella-owner-head{flex-direction:column}.bella-owner-badge{align-self:flex-start}}
    `;
    document.head.appendChild(style);
  }

  function removeOwnerButtons() {
    document.querySelectorAll("[data-bella-owner-button]").forEach(node => node.remove());
  }

  function installOwnerButton() {
    if (!owner) return;
    ensureStyles();
    const more = document.querySelector("#bellaMoreMenu .bella-more-grid");
    if (more && !more.querySelector("[data-bella-owner-button]")) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.bellaOwnerButton = "1";
      button.textContent = "🛡️ مركز المالك";
      button.title = "إحصائيات وإدارة بيلا";
      button.onclick = () => {
        try { window.closeBellaMoreMenu?.(); } catch {}
        open();
      };
      more.prepend(button);
    }

    const accountModal = document.getElementById("bellaAccountModal");
    const quick = accountModal?.querySelector(".bella-account-center-actions");
    if (quick && !quick.querySelector("[data-bella-owner-button]")) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bella-account-action";
      button.dataset.bellaOwnerButton = "1";
      button.textContent = "مركز المالك 🛡️";
      button.onclick = () => { accountModal.remove(); open(); };
      quick.appendChild(button);
    }
  }

  function modalShell() {
    document.getElementById("bellaOwnerCenter")?.remove();
    const modal = document.createElement("div");
    modal.id = "bellaOwnerCenter";
    modal.className = "vnext-modal";
    modal.innerHTML = `<div class="vnext-card bella-owner-card" role="dialog" aria-modal="true" aria-labelledby="bellaOwnerTitle"></div>`;
    modal.addEventListener("click", event => { if (event.target === modal) modal.remove(); });
    document.body.appendChild(modal);
    return modal.querySelector(".bella-owner-card");
  }

  function stat(label, value) {
    const item = document.createElement("div");
    item.className = "bella-owner-stat";
    const small = document.createElement("span");
    small.textContent = label;
    const strong = document.createElement("b");
    strong.textContent = value;
    item.append(small, strong);
    return item;
  }

  function metric(label, value) {
    const box = document.createElement("div");
    box.className = "bella-owner-user-metric";
    const small = document.createElement("small");
    small.textContent = label;
    const strong = document.createElement("b");
    strong.textContent = value;
    box.append(small, strong);
    return box;
  }

  function renderSummary(host, summary) {
    host.replaceChildren(
      stat("كل الحسابات", compact(summary.total_accounts)),
      stat("جدد اليوم", compact(summary.new_today)),
      stat("نشطون 7 أيام", compact(summary.active_7d)),
      stat("جدد 30 يوم", compact(summary.new_30d)),
      stat("الرسائل", compact(summary.total_messages)),
      stat("الذكريات", compact(summary.total_memories)),
      stat("XP إجمالي", compact(summary.total_xp)),
      stat("متوسط Level", String(Number(summary.avg_level || 0).toFixed(1))),
      stat("الهدايا", compact(summary.total_gifts))
    );
  }

  function renderUsers(host, rows) {
    host.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("div");
      empty.className = "bella-owner-empty";
      empty.textContent = currentSearch ? "ما لقيت حساب مطابق للبحث." : "ما فيه حسابات للحين.";
      host.appendChild(empty);
      return;
    }
    for (const row of rows) {
      const item = document.createElement("article");
      item.className = "bella-owner-user";
      const main = document.createElement("div");
      main.className = "bella-owner-user-main";
      const name = document.createElement("b");
      name.textContent = row.display_name || "مستخدم";
      const email = document.createElement("small");
      email.textContent = row.email || "بدون إيميل ظاهر";
      const joined = document.createElement("small");
      joined.textContent = `انضم: ${dateLabel(row.created_at)} • آخر دخول: ${dateLabel(row.last_sign_in_at, true)}`;
      main.append(name, email, joined);
      if(row.user_id)item.appendChild(membership50(row));
      item.append(
        main,
        metric("Level", compact(row.level)),
        metric("XP", compact(row.xp)),
        metric("رسائل", compact(row.messages)),
        metric("ذكريات", compact(row.memories))
      );
      host.appendChild(item);
    }
  }

  async function loadData(card) {
    if (loading) return;
    loading = true;
    const summaryHost = card.querySelector("[data-owner-summary]");
    const usersHost = card.querySelector("[data-owner-users]");
    const errorHost = card.querySelector("[data-owner-error]");
    const pageLabel = card.querySelector("[data-owner-page-label]");
    const prev = card.querySelector("[data-owner-prev]");
    const next = card.querySelector("[data-owner-next]");
    const refresh = card.querySelector("[data-owner-refresh]");
    if (refresh) refresh.disabled = true;
    if (errorHost) { errorHost.hidden = true; errorHost.textContent = ""; }

    try {
      const [summaryRows, userRows] = await Promise.all([
        rpc("bella_owner_summary"),
        rpc("bella_owner_users", { p_search: currentSearch, p_limit: PAGE_SIZE, p_offset: currentOffset })
      ]);
      const summary = Array.isArray(summaryRows) ? summaryRows[0] || {} : summaryRows || {};
      const rows = Array.isArray(userRows) ? userRows : [];
      renderSummary(summaryHost, summary);
      renderUsers(usersHost, rows);
      const total = Number(rows[0]?.total_count ?? (currentSearch ? 0 : summary.total_accounts) ?? 0) || 0;
      const start = total ? currentOffset + 1 : 0;
      const end = Math.min(total, currentOffset + rows.length);
      if (pageLabel) pageLabel.textContent = `${start}–${end} من ${total}`;
      if (prev) prev.disabled = currentOffset <= 0;
      if (next) next.disabled = currentOffset + PAGE_SIZE >= total;
    } catch (error) {
      if (errorHost) {
        errorHost.hidden = false;
        errorHost.textContent = error?.status === 403 || String(error?.message || "").includes("owner access")
          ? "تم رفض الوصول. سجّل دخولك بحساب المالك."
          : "تعذر تحميل إحصائيات المالك الحين. جرّب تحديث اللوحة.";
      }
    } finally {
      loading = false;
      if (refresh) refresh.disabled = false;
    }
  }

  function business50(){
    const panel=document.createElement("details");
    panel.className="bo50";
    panel.innerHTML=`<summary>لوحة التشغيل والاشتراكات · د.ك</summary>
    <div class="bo50grid" data-kpis></div>
    <p data-alert></p><button type="button" data-refresh>تحديث</button>
    <button type="button" data-control>تعديل الشخصية والمميزات</button>
    <p>النشطون حسابات مسجلة فتحت بيلا آخر دقيقتين. التقدير للطلبات المقبولة من نسخة V50 منذ إعداد التكلفة، ولا يمثّل فاتورة المزوّد.</p>
    <details data-config71><summary>الشخصية والمرفقات</summary>
    <p>اختر درجة المزح والدفا من ٠ إلى ٣. كل ما زادت الدرجة، يبان الأسلوب أكثر بالسوالف.</p>
    <label>المزح<input type="range" min="0" max="3" data-humor></label>
    <label>الدفا<input type="range" min="0" max="3" data-warmth></label>
    <label><input type="checkbox" data-uploads> تحليل الصور والملفات للمسجلين</label>
    <p data-preview71></p><button data-save71 disabled>حفظ إعدادات بيلا</button><p role="status" data-result71></p></details>
    <details><summary>الميزانية وسلوك بيلا</summary>
    <label>تكلفة تقديرية لكل ألف طلب بالدينار<input type="number" inputmode="decimal" min="0" step=".001" data-rate></label>
    <label>حد اليوم بالدينار<input type="number" inputmode="decimal" min="0" step=".001" data-day></label>
    <label>حد الشهر بالدينار<input type="number" inputmode="decimal" min="0" step=".001" data-month></label>
    <p>الصفر يعطّل الحد. يوقف النظام الطلب الجديد إذا تجاوز تقديره أحد الحدين. الحساب بتوقيت الكويت.</p>
    <label><input type="checkbox" data-temper> السماح بميزة الزعل والتايم أوت</label>
    <button data-budget>حفظ الإعدادات</button></details>
    <details><summary>حاسبة Plus</summary>
    <p>سعر افتراضي للحساب فقط، ما يغيّر سعر البيع. أدخل الاستخدام الشهري لكل مشترك وتكلفة ألف طلب في قسم الميزانية. التقدير قبل التكاليف الثابتة وعمولة الدفع.</p>
    <label>سعر Plus الافتراضي بالدينار<input type="number" data-price min="0.001" step="0.001" value="2.990"></label><label>طلبات المشترك بالشهر<input type="number" min="0" step="1" value="300" data-units></label>
    <p data-scenario></p></details>
    <details><summary>تسجيل الحسابات يدويًا</summary>
    <p>سجّل المبالغ المحصّلة والمصاريف الفعلية فقط. صافي الشهر يعتمد على إدخالاتك. ما يتم خصم أي مبلغ من المستخدم.</p>
    <select data-kind aria-label="نوع القيد"><option value="income">إيراد محصّل</option><option value="expense">مصروف فعلي</option><option value="refund">رد مبلغ</option></select>
    <label>المبلغ بالدينار<input type="number" inputmode="decimal" min=".001" step=".001" data-amount></label>
    <button data-entry>تسجيل المبلغ</button><div data-recent></div></details>
    <details><summary>الاشتراكات</summary><p data-plans></p><p>Plus هي الباقة المدفوعة الوحيدة. من قائمة الحسابات اختر إدارة الباقة. التفعيل يدوي حتى نهاية التاريخ المحدد، بدون تجديد أو تحصيل آلي.</p></details>
    <details><summary>الأكثر استخدامًا والأعطال</summary><p data-features></p><p data-errors></p></details>
    <p role="status" data-status></p>`;
    const get=name=>panel.querySelector("[data-"+name+"]");
    const demo71=()=>{
      const humor=+get("humor").value,warmth=+get("warmth").value;
      get("preview71").textContent="مثال تقريبي · مزح "+humor+" / دفا "+warmth+" · "+(warmth>1?"كفو، تستاهل! ":"مبروك! ")+(humor>1?"الحين وين العزيمة؟":"");
    };
    get("humor").oninput=get("warmth").oninput=demo71;
    async function configure71(save){
      const btn=get("save71"),status=get("result71");
      btn.disabled=true;status.textContent="لحظة…";
      try{
        const p_data=save?{save:true,live:"off",uploads:get("uploads").checked,humor:+get("humor").value,warmth:+get("warmth").value}:{};
        const cfg=await rpc("bella_options_v71",{p_data});
        if(cfg?.starts==null)throw Error("owner");
        for(const key of ["humor","warmth"])get(key).value=cfg[key];
        get("uploads").checked=cfg.uploads;demo71();btn.disabled=false;
        status.textContent=(save?"تم الحفظ · ":"")+"الصوت والمكالمات متوقّفة";
      }catch{status.textContent="تعذر تحميل الإعدادات. سكّر القسم وافتحه للتحديث.";}
    }
    get("config71").ontoggle=()=>{if(get("config71").open)configure71(false);};
    get("save71").onclick=()=>configure71(true);
    const money=n=>Number(n||0).toFixed(3)+" د.ك";
    function scenario(){
      const units=Number(get("units").value),rate=Number(get("rate").value);
      if(!get("price").value||!get("price").checkValidity()||!get("units").value||!get("units").checkValidity()||!(rate>0)){
        get("scenario").textContent="أدخل عدد الطلبات وتكلفة الألف لعرض التقدير";return;
      }
      get("scenario").textContent=[["Plus",Number(get("price").value)]].map(([plan,price])=>
       plan+" · "+money(price)+" · المتبقي "+money(price-rate*units/1000)+" · حد التعادل "+Math.floor(price*1000/rate)+" طلب").join("\n");
    }
    get("price").oninput=get("rate").oninput=get("units").oninput=scenario;
    const kinds={income:"إيراد",expense:"مصروف",refund:"مسترد"};
    let loaded=false,busy=false,pending=null;
    function render(data,reset){
      const cfg=data.settings;
      get("kpis").replaceChildren();
      for(const [label,value] of [
        ["نشط الآن",data.online],["اشتراك ساري",data.subscriptions],["طلبات الشهر",data.calls],
        ["تقدير اليوم",cfg.per_thousand?money(data.today):"غير مضبوط"],["تقدير الشهر",cfg.per_thousand?money(data.month):"غير مضبوط"],
        ["صافي الإيرادات",money(data.income)],["مصاريف الشهر",money(data.expense)],["الربح المسجّل",money(data.income-data.expense)]
      ]){
        const el=document.createElement("div"),b=document.createElement("b");
        b.textContent=value;el.append(label,b);get("kpis").append(el);
      }
      if(reset){
        get("day").value=cfg.day_limit;get("month").value=cfg.month_limit;
        get("rate").value=cfg.per_thousand;get("temper").checked=cfg.temper;
      }
      get("alert").textContent=[["اليوم",data.today,cfg.day_limit],["الشهر",data.month,cfg.month_limit]]
        .filter(x=>x[2]>0).map(([label,used,limit])=>(used/limit>=.8?"⚠️ ":"")+label+" "+Math.floor(used/limit*100)+"٪ من "+money(limit)).join(" · ");
      get("plans").textContent=Object.entries(data.tiers||{}).map(([k,v])=>k+" "+v).join(" · ")||"لا توجد باقات مدفوعة سارية";
      get("features").textContent="آخر ٧ أيام\n"+((data.features||[]).map(x=>x.feature+" · "+x.n).join("\n")||"لا توجد أحداث");
      get("errors").textContent="أحداث تشخيصية خلال ٢٤ ساعة\n"+((data.faults||[]).map(x=>x.category+" · "+x.n).join("\n")||"لا توجد أحداث");
      get("recent").textContent=(data.recent||[]).map(x=>x.d+" · "+kinds[x.kind]+" "+money(x.amount)).join("\n");
      scenario();loaded=true;
    }
    async function call(action="read",payload={}){
      if(busy)return false;
      busy=true; get("status").textContent="نحدّث البيانات…";
      try{
        const result=await rpc("bella_owner_business_v50",{p_action:action,p_data:payload});
        if(!result?.settings)throw Error("missing");
        render(result,!loaded||action==="settings");
        get("status").textContent=action==="read"?"آخر تحديث "+new Date().toLocaleTimeString("ar-KW"):"تم الحفظ";
        return true;
      }catch{get("status").textContent="ما تأكدنا من العملية. حدّث الأرقام وتحقق من صلاحية المالك.";return false;}
      finally{busy=false;}
    }
    panel.ontoggle=()=>{if(panel.open)call();};
    const timer=setInterval(()=>{if(!panel.isConnected)clearInterval(timer);else if(panel.open&&!document.hidden)call();},45000);
    get("refresh").onclick=()=>call();
    get("control").onclick=()=>window.BellaControlPlaneV21?.open();
    get("budget").onclick=()=>{
      const fields=["day","month","rate"].map(get);
      if(!loaded||fields.some(x=>!x.value||!x.checkValidity())){get("status").textContent="راجع الأرقام وحط صفر للحد غير المطلوب";return;}
      const [day,month,rate]=fields.map(x=>Number(x.value));
      if((day||month)&&!rate){get("status").textContent="اضبط تكلفة ألف طلب أول";return;}
      call("settings",{day,month,rate,temper:get("temper").checked});
    };
    get("entry").onclick=async()=>{
      const amount=Number(get("amount").value),kind=get("kind").value;
      if(!loaded||busy||!(amount>0)||!get("amount").checkValidity()){get("status").textContent="راجع المبلغ";return;}
      if(!confirm("تسجيل "+kinds[kind]+" بقيمة "+money(amount)+"؟"))return;
      if(pending?.amount!==amount||pending?.kind!==kind)pending={ref:crypto.randomUUID(),kind,amount};
      if(await call("entry",pending)){pending=null;get("amount").value="";}
    };
    return panel;
  }
  function membership50(row){
    const el=document.createElement("details");el.className="bo50";
    el.innerHTML=`<summary>إدارة الباقة</summary><select aria-label="باقة المستخدم"><option>Plus</option><option value="Free">الرجوع للمجاني</option></select><label>صالحة لغاية<input type="date"></label><button>تطبيق يدوي</button><p role="status"></p>`;
    const save=el.querySelector("button"),status=el.querySelector("p");
    const picker=el.querySelector("select"),date=el.querySelector("input");
    date.min=new Date(Date.now()+10800000).toISOString().slice(0,10);
    const preview=document.createElement("p"),extend=document.createElement("button");
    extend.type="button";extend.textContent="زِد ٣٠ يومًا على التاريخ المختار";el.append(extend,preview);
    let applied="";
    function describe(){
      date.disabled=extend.disabled=picker.value==="Free";
      preview.textContent=date.disabled?"يرجع للمجاني بدون تحصيل.":date.value&&date.checkValidity()?"Plus لغاية "+date.value+" بتوقيت الكويت · "+(1+Math.round((Date.parse(date.value)-Date.parse(date.min))/86400000))+" يوم شامل اليوم":"اختَر تاريخ الانتهاء.";
    }
    picker.onchange=date.oninput=describe;
    extend.onclick=()=>{const base=date.value&&date.checkValidity()?date.value:date.min;date.value=new Date(Date.parse(base)+30*86400000).toISOString().slice(0,10);describe();};
    describe();
    save.onclick=async()=>{
      const plan=el.querySelector("select").value,expires=el.querySelector("input").value;
      if(!["Plus","Free"].includes(plan)||save.disabled)return;
      const change=plan==="Free"?"Free":"Plus-"+expires;
      if(change===applied){status.textContent="طبّقت نفس الاختيار قبل شوي.";return;}
      if(plan==="Plus"&&(!expires||!date.checkValidity())){status.textContent="حدّد تاريخ الانتهاء";return;}
      if(!confirm("تغيير باقة "+row.display_name+" إلى "+plan+" بدون تحصيل؟"))return;
      save.disabled=picker.disabled=date.disabled=extend.disabled=true;
      try{await rpc("bella_owner_business_v50",{p_action:"member",p_data:{uid:row.user_id,plan,expires}});applied=change;status.textContent="تم تطبيق "+plan;}
      catch{status.textContent="تعذر تأكيد التغيير، راجع التاريخ والصلاحيات";}
      finally{save.disabled=picker.disabled=false;describe();}
    };
    return el;
  }

  async function open() {
    const allowed = await verifyOwner(true);
    if (!allowed) {
      try { window.showToast?.("هذي الصفحة لحساب المالك فقط 🛡️"); } catch {}
      return false;
    }
    ensureStyles();
    currentOffset = 0;
    currentSearch = "";
    const card = modalShell();

    const head = document.createElement("div");
    head.className = "bella-owner-head";
    const titleBox = document.createElement("div");
    const title = document.createElement("h2");
    title.id = "bellaOwnerTitle";
    title.textContent = "مركز المالك 🛡️";
    const desc = document.createElement("p");
    desc.textContent = "نظرة كاملة على حسابات بيلا والتقدم والمزامنة. نصوص المحادثات نفسها مو معروضة هنا.";
    titleBox.append(title, desc);
    const badge = document.createElement("span");
    badge.className = "bella-owner-badge";
    badge.textContent = "OWNER ONLY";
    head.append(titleBox, badge);

    const summary = document.createElement("section");
    summary.className = "bella-owner-stats";
    summary.dataset.ownerSummary = "1";
    summary.append(stat("تحميل", "…"));

    const toolbar = document.createElement("div");
    toolbar.className = "bella-owner-toolbar";
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "ابحث بالاسم أو الإيميل";
    search.autocomplete = "off";
    search.setAttribute("aria-label", "بحث في حسابات بيلا");
    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.dataset.ownerRefresh = "1";
    refresh.textContent = "تحديث ↻";
    toolbar.append(search, refresh);

    const error = document.createElement("div");
    error.className = "bella-owner-error";
    error.dataset.ownerError = "1";
    error.hidden = true;

    const users = document.createElement("section");
    users.className = "bella-owner-list";
    users.dataset.ownerUsers = "1";
    users.innerHTML = `<div class="bella-owner-empty">جاري تحميل الحسابات…</div>`;

    const pager = document.createElement("div");
    pager.className = "bella-owner-page";
    const prev = document.createElement("button");
    prev.type = "button";
    prev.dataset.ownerPrev = "1";
    prev.textContent = "السابق";
    const pageLabel = document.createElement("span");
    pageLabel.dataset.ownerPageLabel = "1";
    pageLabel.textContent = "—";
    const next = document.createElement("button");
    next.type = "button";
    next.dataset.ownerNext = "1";
    next.textContent = "التالي";
    pager.append(prev, pageLabel, next);

    const note = document.createElement("p");
    note.className = "bella-owner-note";
    note.textContent = "الأرقام تعتمد على بيانات حسابات بيلا الحالية: التسجيل، آخر دخول، XP/Level، عداد الرسائل والذكريات السحابية. ما نعرض محتوى محادثات المستخدمين.";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "bella-owner-close";
    close.textContent = "إغلاق";
    close.onclick = () => card.closest(".vnext-modal")?.remove();

    card.append(head, summary, business50(), toolbar, error, users, pager, note, close);

    const submitSearch = () => {
      currentSearch = String(search.value || "").trim().slice(0, 100);
      currentOffset = 0;
      loadData(card);
    };
    refresh.onclick = submitSearch;
    search.addEventListener("keydown", event => { if (event.key === "Enter") submitSearch(); });
    prev.onclick = () => {
      currentOffset = Math.max(0, currentOffset - PAGE_SIZE);
      loadData(card);
    };
    next.onclick = () => {
      currentOffset += PAGE_SIZE;
      loadData(card);
    };

    await loadData(card);
    return true;
  }

  function watchUi() {
    const observer = new MutationObserver(records => {
      if (!owner) return;
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.id === "bellaMoreMenu" || node.querySelector?.("#bellaMoreMenu")) installOwnerButton();
          if (node.id === "bellaAccountModal" || node.querySelector?.("#bellaAccountModal")) queueMicrotask(installOwnerButton);
        }
      }
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: false });
  }

  async function start() {
    try { await Promise.resolve(window.__bellaAccountReady); } catch {}
    await verifyOwner(true);
    watchUi();
  }

  window.BellaOwnerCenter = Object.freeze({
    open,
    refresh: () => verifyOwner(true),
    isOwner: () => owner,
    status: () => ({ owner, checked, loading })
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
