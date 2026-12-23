const { test, expect } = require('@playwright/test');

test('text-only release keeps voice and call controls disabled despite old stored settings', async ({ page }) => {
  await page.route('**/*', route => {
    const host = new URL(route.request().url()).hostname;
    return ['localhost','127.0.0.1'].includes(host) ? route.continue() : route.fulfill({status:503,contentType:'application/json',body:'{}'});
  });
  await page.addInitScript(() => {
    localStorage.setItem('bella_voice_v1',JSON.stringify({enabled:true}));
    localStorage.setItem('bella_vnext_v2',JSON.stringify({version:2,onboarded:true,name:'اختبار',memory:[],recentReplies:[],recentUser:[],mood:{angry:0,cute:0,happy:0},stats:{messages:0,totalChars:0,humor:0,warmth:0,radar:0,dira:0,gameWins:0},voiceEnabled:true,sfxEnabled:true}));
  });
  await page.goto('/');
  await page.waitForFunction(() => !!window.__bellaBoot);
  await page.evaluate(() => window.__bellaBoot);
  await page.evaluate(() => (window.openChat || window.__openBella)());
  const voice = await page.evaluate(() => ({
    enabled:window.BellaVoice?.enabled,calling:window.BellaVoice?.calling,
    speak:window.BellaVoice?.speak?.('اختبار'),toggle:window.BellaVoice?.toggle?.(),
    saved:JSON.parse(localStorage.getItem('bella_vnext_v2')||'{}')
  }));
  expect(voice.enabled).toBe(false); expect(voice.calling).toBe(false);
  expect(voice.speak).toBe(false); expect(voice.toggle).toBe(false);
  expect(voice.saved.voiceEnabled).toBe(false); expect(voice.saved.sfxEnabled).toBe(false);
  for (const selector of ['#bellaVoiceToggle','#bellaVoiceSettings','#bellaMic','[data-live71]']) await expect(page.locator(selector)).toHaveCount(0);
});

test('voice API rejects guest requests without external services', async () => {
  const {default:handler} = await import('../../api/voice.js');
  let status, body;
  const result = await handler({}, {setHeader(){},status(code){status=code;return this;},json(value){body=value;return value;}});
  expect(status).toBe(403);
  expect(body.control).toBe('voice_disabled');
  expect(result).toEqual(body);
});
