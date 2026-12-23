const { test, expect } = require('@playwright/test');

for (const emergency of [false,true]) {
test('phone-size '+(emergency?'emergency fallback':'normal chat')+' renders full mocked replies and voice stays off', async ({ page }) => {
  const replies = ['هذي إجابة اختبار كاملة من البداية إلى النهاية', 'وصل التصحيح وهذه إجابة ثانية كاملة'];
  let sent = 0;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) return route.fulfill({status:503,contentType:'application/json',body:'{}'});
    if (url.pathname.endsWith('/api/chat') || url.pathname.endsWith('/api/gated-chat')) {
      const reply = replies[sent++];
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({reply})});
    }
    return route.continue();
  });
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(() => {
    localStorage.setItem('bella_voice_v1', JSON.stringify({enabled:true}));
    localStorage.setItem('bella_vnext_v2', JSON.stringify({version:2,onboarded:true,name:'اختبار',memory:[],recentReplies:[],recentUser:[],mood:{angry:0,cute:0,happy:0},stats:{messages:0,totalChars:0,humor:0,warmth:0,radar:0,dira:0,gameWins:0},voiceEnabled:true,sfxEnabled:true}));
  });
  await page.goto('/');
  await page.waitForFunction(() => !!window.__bellaBoot);
  await page.evaluate(async () => { await window.__bellaBoot; await window.__bellaAccountReady; });
  await page.evaluate(() => (window.openChat || window.__openBella)());
  await expect(page.locator('#win')).toHaveClass(/active/);
  const input = page.locator('#inp');
  const send = page.getByRole('button',{name:'إرسال الرسالة'});
  // Pin the emergency path in a signed-out test without real auth or provider calls.
  // The emergency variant exercises the emergency entry point explicitly.
  for (const [i,message] of ['اشرحي الفرق بين المقاومة والتيار', 'مو قصدي هذا صححي الشرح'].entries()) {
    // Synthetic DOM input: this environment's headless shell did not retain Arabic text through fill(). No physical typing claim.
    await input.evaluate((el,text)=>{el.value=text;el.dispatchEvent(new Event('input',{bubbles:true}));},message);
    await expect(input).toHaveValue(message);
    if(emergency) await page.evaluate(text => window.__bellaEmergencySend(text),message);
    else await send.click();
    await expect(page.locator('#box .m.user').last()).toContainText(message);
    await expect(page.locator('#box .m.bot').last()).toContainText(replies[i]);
    await expect(input).toBeEnabled();
    await expect(send).toBeEnabled();
  }
  expect(sent).toBe(2);
  const voice = await page.evaluate(() => ({
    enabled:window.BellaVoice?.enabled,calling:window.BellaVoice?.calling,
    speak:window.BellaVoice?.speak?.('اختبار'),toggle:window.BellaVoice?.toggle?.(),
    saved:JSON.parse(localStorage.getItem('bella_vnext_v2')||'{}'),
    width:document.documentElement.scrollWidth, viewport:window.innerWidth
  }));
  expect(voice.enabled).toBe(false); expect(voice.calling).toBe(false);
  expect(voice.speak).toBe(false); expect(voice.toggle).toBe(false);
  expect(voice.saved.voiceEnabled).toBe(false); expect(voice.saved.sfxEnabled).toBe(false);
  expect(voice.width).toBeLessThanOrEqual(voice.viewport+1);
  for (const selector of ['#bellaVoiceToggle','#bellaVoiceSettings','#bellaMic','[data-live71]']) {
    await expect(page.locator(selector)).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
}
