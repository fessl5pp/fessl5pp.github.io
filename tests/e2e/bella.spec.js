const { test, expect } = require('@playwright/test');

// Browser component tests are hermetic: failures in an external database must not
// make unrelated buttons hang or cause nondeterministic assertions.
test.beforeEach(async ({ page }) => {
  await page.route('**/*.supabase.co/**', route => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ message: 'Offline test backend' })
  }));
});

async function bootBella(page) {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('bella_vnext_v2', JSON.stringify({
      version: 2,
      onboarded: true,
      name: 'اختبار',
      memory: [],
      recentReplies: [],
      recentUser: [],
      mood: { angry: 0, cute: 0, happy: 0 },
      stats: { messages: 0, totalChars: 0, humor: 0, warmth: 0, radar: 0, dira: 0, gameWins: 0 }
    }));
  });
  await page.goto('/');
  await page.waitForFunction(() => !!window.__bellaBoot);
  await page.evaluate(() => window.__bellaBoot);
  await expect(page.locator('#inp')).toBeAttached();
  return pageErrors;
}

test('boots cleanly and core chat controls open', async ({ page }) => {
  const pageErrors = await bootBella(page);

  await page.evaluate(() => (window.openChat || window.__openBella)());
  await expect(page.locator('#win')).toHaveClass(/active/);

  await page.locator('.header-actions button[aria-label="فعاليات بيلا"]').click();
  await expect(page.locator('#bellaActivities')).toBeVisible();
  await expect(page.getByRole('button', { name: /رادار القز/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /تحدي كويتي/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /شنو بالصندوق/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /أكمل المثل|كمّل المثل/ })).toBeVisible();
  await page.locator('#bellaActivitiesClose').click();

  await expect(page.getByRole('button', { name: 'إرسال الرسالة' })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('account access survives home cleanup and opens the account center', async ({ page }) => {
  const pageErrors = await bootBella(page);

  const account = page.locator('.hero-actions [data-bella-account-button]');
  await expect(account).toBeVisible();
  await expect(account).toContainText(/الحساب|اختبار/);

  await page.evaluate(() => window.BellaUI?.organizeHomeActions?.());
  await expect(page.locator('.hero-actions [data-bella-account-button]')).toHaveCount(1);
  await expect(account).toBeVisible();

  await account.click();
  await expect(page.locator('#bellaAccountModal')).toBeVisible();
  await page.locator('#bellaAccountModal').evaluate(node => node.remove());

  // Owner/moderator bundles must not be parsed during normal-user boot.
  expect(await page.locator('script[data-bella-module^="bella-owner-"]').count()).toBe(0);
  expect(await page.locator('script[data-bella-module="bella-moderator-center.js"]').count()).toBe(0);

  await page.evaluate(() => window.openBellaSettings?.());
  await expect(page.locator('#bellaAccountSettings')).toBeVisible();
  await expect(page.locator('#bellaSettingsAdmin')).toBeHidden();
  await page.waitForFunction(() => !!window.__bellaAdminBoot);
  await page.evaluate(() => window.__bellaAdminBoot);
  await expect.poll(() => page.locator('script[data-bella-module^="bella-owner-"]').count()).toBeGreaterThan(0);
  await expect(page.locator('#bellaSettingsAdmin')).toBeHidden();

  expect(pageErrors).toEqual([]);
});

test('normal chat is AI-first while rumors and top-right moments stay coordinated', async ({ page }) => {
  const pageErrors = await bootBella(page);

  const routing = await page.evaluate(() => ({
    aiFirst: window.BellaRouting?.aiFirst,
    legacyConversationCopy: window.BellaRouting?.legacyConversationCopy,
    dictionaryHello: window.dictionaryReply?.('هلا')
  }));
  expect(routing.aiFirst).toBe(true);
  expect(routing.legacyConversationCopy).toBe(false);
  expect(routing.dictionaryHello).toBeNull();

  await expect(page.locator('#quickSuggestions')).toBeHidden();
  await expect(page.locator('#quickSuggestions button')).toHaveCount(0);

  await page.evaluate(() => window.BellaMoments?.showRumor?.());
  await expect(page.locator('#rumor-bar')).toBeVisible();
  await expect(page.locator('#rumor-text')).not.toHaveText('');

  await page.evaluate(() => window.BellaMoments?.showToast?.('لقطة اختبار 👀'));
  await expect(page.locator('.bella-popup')).toBeVisible();
  await expect(page.locator('.bella-popup')).toContainText('لقطة اختبار');
  await expect(page.locator('#rumor-bar')).toBeHidden();

  await page.evaluate(() => window.openBellaSettings?.());
  const momentsToggle = page.locator('#bellaMomentsEnabled');
  await expect(momentsToggle).toBeChecked();
  await momentsToggle.uncheck();
  await expect.poll(() => page.evaluate(() => window.BellaMoments?.isEnabled?.())).toBe(false);
  await momentsToggle.check();
  await expect.poll(() => page.evaluate(() => window.BellaMoments?.isEnabled?.())).toBe(true);

  expect(pageErrors).toEqual([]);
});

test('approved Bella avatar v10 loads and keeps a stable crop across moods', async ({ page }) => {
  const pageErrors = await bootBella(page);

  const heroPhoto = page.locator('#heroAvatar .bella-avatar-photo');
  const chatPhoto = page.locator('#chatAvatar .bella-avatar-photo');
  await expect(heroPhoto).toHaveCount(1);
  await expect(chatPhoto).toHaveCount(1);
  await expect(heroPhoto).toHaveAttribute('src', '/bella-avatar-v10.webp');
  await expect(page.locator('#chatAvatar')).toHaveAttribute('role', 'img');
  await expect.poll(() => heroPhoto.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);

  const before = await chatPhoto.evaluate(img => getComputedStyle(img).transform);
  await page.evaluate(() => {
    const avatar = document.getElementById('chatAvatar');
    avatar.classList.remove('mood-angry', 'mood-cute', 'mood-happy', 'mood-chill');
    avatar.classList.add('mood-cute');
  });

  await expect(page.locator('#chatAvatar')).toHaveAttribute('data-bella-mood', 'cute');
  await expect(page.locator('#chatAvatar')).toHaveAttribute('aria-label', /دلّوعة/);
  const after = await chatPhoto.evaluate(img => getComputedStyle(img).transform);
  expect(after).toBe(before);
  expect(await page.evaluate(() => window.BellaAvatar?.version)).toBe(10);
  expect(pageErrors).toEqual([]);
});

test('Enter and send button each submit exactly one message', async ({ page }) => {
  await bootBella(page);
  await page.evaluate(() => (window.openChat || window.__openBella)());

  await page.evaluate(() => {
    window.send = async function () {
      const input = document.getElementById('inp');
      const text = String(input?.value || '').trim();
      if (!text) return;
      const node = document.createElement('div');
      node.className = 'm user';
      node.textContent = text;
      document.getElementById('box')?.appendChild(node);
      input.value = '';
    };
  });

  const input = page.locator('#inp');
  await input.fill('اختبار Enter');
  await input.press('Enter');
  await expect(page.locator('#box .m.user')).toHaveCount(1);
  await expect(page.locator('#box .m.user').last()).toContainText('اختبار Enter');

  await input.fill('اختبار الزر');
  await page.getByRole('button', { name: 'إرسال الرسالة' }).click();
  await expect(page.locator('#box .m.user')).toHaveCount(2);
  await expect(page.locator('#box .m.user').last()).toContainText('اختبار الزر');
  await expect(page.getByRole('button', { name: 'إرسال الرسالة' })).toBeEnabled();
});

test('emergency network fallback renders a JSON API reply', async ({ page }) => {
  await page.route('**/api/chat', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({ reply: 'رد اختبار الشبكة ✅', liveWeb: false })
    });
  });

  await bootBella(page);
  await page.evaluate(() => (window.openChat || window.__openBella)());
  await page.evaluate(() => window.__bellaEmergencySend('اختبار fallback'));

  await expect(page.locator('#box .m.user').last()).toContainText('اختبار fallback');
  await expect(page.locator('#box .m.bot').last()).toContainText('رد اختبار الشبكة');
});

test('mobile viewport keeps pinch zoom and has no horizontal layout overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const pageErrors = await bootBella(page);
  const content = await page.locator('meta[name="viewport"]').getAttribute('content');
  expect(content).not.toContain('user-scalable=no');
  expect(content).not.toContain('maximum-scale=1.0');

  await page.evaluate(() => (window.openChat || window.__openBella)());
  await expect(page.locator('#win')).toHaveClass(/active/);
  const layout = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    rootWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    chat: document.getElementById('win')?.getBoundingClientRect().width || 0
  }));
  expect(layout.rootWidth).toBeLessThanOrEqual(layout.innerWidth + 1);
  expect(layout.bodyWidth).toBeLessThanOrEqual(layout.innerWidth + 1);
  expect(layout.chat).toBeLessThanOrEqual(layout.innerWidth + 1);
  expect(pageErrors).toEqual([]);
});

test('packaged workspace loads and applies response options', async ({ page }) => {
  const errors = await bootBella(page);
  await page.evaluate(() => (window.openChat || window.__openBella)());
  const bar = page.locator('#bw40');
  await expect(bar.locator('button')).toHaveCount(3);
  await expect(bar).toHaveCSS('display','flex');
  await bar.locator('button').first().click();
  const panel = page.locator('#bw40panel');
  await panel.locator('[name=task]').selectOption('quiz');
  await panel.locator('[name=scope]').selectOption('single');
  await panel.locator('[data-done]').click();
  const payload = await page.evaluate(() => window.BellaWorkspace40.prepare({history:[{role:'user',content:'old'}],memory:['old']}));
  expect(payload.history).toEqual([]);
  expect(payload.memory).toEqual([]);
  expect(payload.workspace.task).toBe('quiz');
  await bar.locator('button').nth(1).click();
  await expect(panel.locator('input[type=search]')).toBeVisible();
  await panel.locator('header button').click();
  await bar.locator('button').last().click();
  await panel.locator('textarea').fill('1 + 1 | 2');
  await panel.locator('[data-start]').click();
  await expect(panel.locator('[data-card]')).toContainText('1 + 1');
  expect(errors).toEqual([]);
});

test('study scores each attempt once, retries mistakes and handles text files',async({page})=>{
 const errors=await bootBella(page);
 await page.evaluate(()=>(window.openChat||window.__openBella)());
 await page.locator('#bw40 button').last().click();
 const panel=page.locator('#bw40panel');
 const quiz=panel.locator('[data-quiz]');
 await panel.locator('textarea').fill('Q | A');
 await quiz.click();
 await expect(panel.locator('[data-score]')).toContainText('٤ أجوبة');
 await panel.locator('[data-clear]').click();
 await panel.locator('[data-file]').setInputFiles({name:'Study.txt',mimeType:'text/plain',buffer:Buffer.from('Q1 | A1\nQ2 | A2\nQ3 | A3\nQ4 | A4')});
 await expect(panel.locator('textarea')).toHaveValue(/Q4/);
 await quiz.click();
 async function answer(wrong){
   const question=await panel.locator('[data-card] p').innerText();
   const expected=question.replace('Q','A');
   const buttons=panel.locator('.bw-options button');
   await expect(buttons).toHaveCount(4);
   const values=await buttons.allTextContents();
   const index=values.findIndex(v=>v.endsWith(expected)!==wrong);
   expect(index).toBeGreaterThanOrEqual(0);
   await buttons.nth(index).click();
   await expect(panel.locator('.bw-options button:disabled')).toHaveCount(4);
   await panel.locator('[data-card] > button').click();
 }
 for(let i=0;i<4;i++)await answer(i===0);
 await expect(panel.locator('[data-score]')).toContainText('75٪');
 await panel.getByText('أعد الأخطاء فقط').click();
 await answer(false);
 await expect(panel.locator('[data-score]')).toContainText('100٪');
 await panel.locator('[data-edit]').click();
 await expect(panel.locator('textarea')).toHaveValue(/Q4/);
 expect(errors).toEqual([]);
});
test('search filters and card extraction use the visible conversation',async({page})=>{
 await bootBella(page);
 await page.evaluate(()=>{
   (window.openChat||window.__openBella)();
   const msg=document.createElement('div');msg.className='m bot';msg.textContent='V42 | Bella';document.querySelector('#box').append(msg);
 });
 const bar=page.locator('#bw40 button'),panel=page.locator('#bw40panel');
 await bar.nth(1).click();
 await panel.locator('input[type=search]').fill('V42');
 await panel.getByText('☆ فضّل').click();
 await panel.locator('[data-who=star]').click();
 await expect(panel.locator('article')).toHaveCount(1);
 await panel.locator('header button').click();
 await bar.last().click();
 await panel.locator('[data-import]').click();
 await expect(panel.locator('textarea')).toHaveValue(/V42/);
});

test('Bella refuses a routine translation after insults, pauses and allows urgent help',async({page})=>{
 const errors=await bootBella(page);
 await page.evaluate(()=>(window.openChat||window.__openBella)());
 const send=async message=>{
   await page.locator('#inp').fill(message);
   await page.locator('.send').click();
   await expect(page.locator('#inp')).toHaveValue('');
 };
 await send('انتي غبية');await send('يا حمارة');await send('ترجمي لي');
 await expect(page.locator('#box .m.bot').last()).toContainText('شرهان');
 await send('انقلعي');
 await expect(page.locator('#bellaPause50')).toBeVisible();
 const n=await page.locator('#box .m.bot').count();
 await send('ترجمي لي');
 await expect(page.locator('#box .m.bot')).toHaveCount(n);
 expect(await page.evaluate(()=>window.BellaPersonal50.observe('طارئ احتاج اسعاف'))).toBeNull();
 await page.reload();await page.evaluate(()=>window.__bellaBoot);
 await page.evaluate(()=>(window.openChat||window.__openBella)());
 expect(await page.evaluate(()=>window.BellaPersonal50.paused())).toBe(true);
 await page.locator('#bw40 button').first().click();
 await page.locator('#bellaPersonal50 summary').click();
 await page.locator('[data-temper]').uncheck();
 expect(await page.evaluate(()=>window.BellaPersonal50.paused())).toBe(false);
 expect(errors).toEqual([]);
});
test('opt-in context is withheld in single-message mode',async({page})=>{
 await bootBella(page);
 await page.evaluate(()=>(window.openChat||window.__openBella)());
 await page.locator('#bw40 button').first().click();
 await page.locator('#bellaPersonal50 summary').click();
 await page.locator('#bellaPersonal50 [data-note]').fill('ناديني فيصل');
 await page.locator('#bellaPersonal50 [data-remember]').click();
 const check=()=>page.evaluate(()=>window.BellaWorkspace40.prepare({message:'اهلا'}).personal50);
 expect((await check()).join()).toContain('فيصل');
 await page.locator('#bw40panel [name=scope]').selectOption('single');
 expect(await check()).toBeUndefined();
});

test('phone owner view shows monthly ledger, live accounts, pricing and limit settings using fixtures',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/owner-v50-fixture',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body></body></html>'}));
  await page.goto('/owner-v50-fixture');
  await page.addStyleTag({url:'/bella-workspace-v40.css'});
  await page.evaluate(()=>{
    window.BellaAccount={isSignedIn:()=>true};
    localStorage.setItem('bella_account_session_v1',JSON.stringify({access_token:'owner-ui-test-only'}));
    window.fetch=async(url,init)=>{
      const rpc=String(url).split('/').pop();
      const {p_action,p_data}=JSON.parse(init.body);
      if(p_action==='settings')window.savedSettings=p_data;
      const payload=rpc==='is_bella_owner'?true:rpc==='bella_owner_users'?[{display_name:'Test',user_id:'fixture'}]:
        rpc==='bella_owner_business_v50'?{settings:{day_limit:1,month_limit:5,per_thousand:2,temper:true},online:3,subscriptions:1,month:1,today:0.9,calls:500,income:10,expense:4,features:[{feature:'study-test',n:4}]}:{};
      return new Response(JSON.stringify(payload),{status:200});
    };
  });
  await page.addScriptTag({url:'/bella-owner-center.js'});
  await page.evaluate(()=>window.BellaOwnerCenter.open());
  const panel=page.locator('details.bo50').filter({has:page.locator('[data-kpis]')});
  await panel.locator(':scope > summary').click();
  await expect(panel.locator('[data-kpis]')).toContainText('6.000');
  await expect(panel.locator('[data-alert]')).toContainText('90');
  await panel.getByText('جرّب أسعار الباقات').click();
  await expect(panel.locator('[data-scenario]')).toContainText('1.390');
  await panel.getByText('الميزانية وسلوك بيلا').click();
  await panel.locator('[data-day]').fill('2');
  await panel.locator('[data-budget]').click();
  await expect.poll(()=>page.evaluate(()=>window.savedSettings?.day)).toBe(2);
  await expect(page.locator('.bella-owner-user').getByText('إدارة الباقة',{exact:true})).toBeVisible();
});
