from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for w,h in [(375,667),(1280,800)]:
  p=b.new_page(viewport={'width':w,'height':h})
  p.set_default_timeout(2500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  import re
  html=re.sub(r'<script\b[^>]*>.*?</script>|<link[^>]*>', '',Path('index.html').read_text(),flags=re.S)
  p.set_content(html)
  for css in ['style.css','bella-vnext.css','bella-workspace-v40.css']:
   p.add_style_tag(path=css)
  p.add_script_tag(path='bella-workspace-v40.js')
  p.add_script_tag(path='bella-runtime.js')
  p.evaluate("""()=>{document.querySelector('#win').classList.add('active');document.querySelector('#box').innerHTML='<div class="m user">أَهلا فيصل</div>';document.querySelector('#inp').value='سؤال'}""")
  bar=p.locator('#bw40 button')
  bar.nth(0).click()
  p.select_option('[name=task]','quiz')
  for scope,n in [('recent',6),('single',0)]:
   p.select_option('[name=scope]',scope)
   out=p.evaluate("""JSON.parse(BellaRuntime.prepareChatRequest('/api/chat',{body:JSON.stringify({message:'ok',history:Array(10).fill({role:'user',content:'x'}),memory:['a']})}).init.body)""")
   assert len(out['history'])==n and out['memory']==[] and out['workspace']['task']=='quiz'
  p.click('[data-reset]');p.click('[data-done]')
  bar.nth(1).click();p.fill('[type=search]','اهلا');p.get_by_text('اقتبس',exact=True).click()
  assert p.input_value('#inp')=='«أَهلا فيصل» سؤال'
  bar.nth(2).click();p.fill('#bw40panel textarea','a|1\nb|2');p.click('[data-start]')
  for btn in ['راجعها بعدين','عرفتها','عرفتها']:
   p.get_by_text('شوف الجواب',exact=True).click();p.get_by_text(btn,exact=True).click()
  assert 'خلصت' in p.inner_text('[data-score]')
  assert not errors,errors
  print(w,'passed')
  p.close()
 b.close()