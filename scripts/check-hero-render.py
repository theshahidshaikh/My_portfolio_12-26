"""Exercise actual GPU readiness separately from download/fallback regressions."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':720},reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda message:print(message.text,flush=True) if message.type in ['warning','error'] else None)
    page.add_init_script('''document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const phase=document.querySelector('#loadPhase')?.textContent;if(phase&&window.lastPhase!==phase){window.lastPhase=phase;console.warn('LOADER STAGE',phase,Math.round(performance.now()));}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true});});''')
    page.add_init_script('''window.readiness=[];document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const c=document.querySelector('#sculpture'),i=document.querySelector('#intro');if(c?.dataset.firstFrame==='ready'&&!readiness.some(e=>e.name==='first-frame'))readiness.push({name:'first-frame',time:performance.now()});if((!i||i.classList.contains('is-complete'))&&!readiness.some(e=>e.name==='revealed'))readiness.push({name:'revealed',time:performance.now()});}).observe(document.documentElement,{subtree:true,attributes:true,childList:true});});''')
    page.goto(os.getenv('PORTFOLIO_URL','http://127.0.0.1:4175/'),wait_until='domcontentloaded')
    page.locator('#intro').wait_for(state='hidden',timeout=25000)
    assert page.locator('#sculpture').get_attribute('data-first-frame')=='ready',page.evaluate('({phase:document.querySelector("#loadPhase")?.textContent,events:readiness})')
    assert page.locator('body').evaluate('el=>el.classList.contains("hero-webgl")')
    events=page.evaluate('readiness')
    assert events[0]['name']=='first-frame',events
    assert not errors,errors
    page.screenshot(path='previews/optimized-hero.png')
    print('PASS: actual WebGL first frame completes before loader reveal.',events)
    browser.close()
