"""Browser regressions for the built site. Run npm run preview first."""
import asyncio, os
from playwright.async_api import async_playwright

BASE=os.getenv('PORTFOLIO_URL','http://127.0.0.1:4175/')
async def main():
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='msedge',headless=True,args=['--disable-webgl'])
        page=await browser.new_page(viewport={'width':1440,'height':900},permissions=['clipboard-read','clipboard-write'])
        errors=[];requests=[];failures=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('request',lambda request:requests.append(request.url))
        page.on('response',lambda response:failures.append(response.url) if response.status>=400 else None)
        await page.goto(BASE,wait_until='load')
        await page.locator('#intro').wait_for(state='hidden',timeout=20000)
        await page.wait_for_timeout(500)
        assert not any('/field-notes/' in url for url in requests),'Gallery requested media at startup'
        assert not any(url.endswith('.mp4') for url in requests),'Video requested at startup'
        assert await page.locator('html').evaluate('el=>getComputedStyle(el).zoom')=='1'
        async def scroll(y):
            await page.evaluate('(y)=>{scrollTo({top:y,behavior:"instant"});dispatchEvent(new Event("scroll"))}',y)
            await page.wait_for_timeout(500)
        life=await page.locator('#field-notes').evaluate('el=>el.getBoundingClientRect().top+scrollY')
        await scroll(life+675)
        await page.wait_for_timeout(800)
        assert any('/field-notes/optimized/' in url for url in requests)
        assert await page.locator('.life-photo-frame img').evaluate_all('imgs=>imgs.every(i=>+i.getAttribute("width")>0&&+i.getAttribute("height")>0)')
        video=page.locator('.life-photo-frame video').first
        await video.scroll_into_view_if_needed()
        await page.wait_for_timeout(1000)
        await page.wait_for_function('()=>[...document.querySelectorAll(".life-photo-frame video")].some(v=>v.currentSrc&&!v.paused&&v.loop&&v.muted)',timeout=10000)
        for width in [1440,900,390]:
            await page.set_viewport_size({'width':width,'height':900})
            await page.wait_for_timeout(400)
            start=await page.locator('#contact').evaluate('el=>el.getBoundingClientRect().top+scrollY')
            await scroll(start+632)
            assert await page.locator('.life-exit-panel').evaluate('el=>getComputedStyle(el).visibility==="hidden"')
            assert await page.locator('#contact .contact-card').count()==5
            assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth')
            await page.locator('#copyEmail').click()
            assert await page.evaluate('navigator.clipboard.readText()')=='shahidshaikhwork75@gmail.com'
            await scroll(await page.evaluate('document.documentElement.scrollHeight'))
            bottom=await page.locator('.contact-stage').evaluate('el=>el.getBoundingClientRect().bottom')
            assert abs(bottom-900)<3,(width,bottom)
        await scroll(0)
        assert not await page.locator('body').evaluate('el=>el.classList.contains("life-exit-active")')
        assert not errors,errors
        assert not failures,failures
        await page.close()
        # A deliberately delayed animation must not expose a half-ready scene.
        slow=await browser.new_page(viewport={'width':1440,'height':900})
        async def hold_animation(route):
            await asyncio.sleep(5)
            await route.abort()
        import re
        from pathlib import Path
        hero=re.search(r"preload.href = '([^']+)'",Path('site/index.html').read_text()).group(1)
        await slow.route(re.compile(re.escape(hero)+r'$'),hold_animation)
        await slow.goto(BASE,wait_until='commit')
        await slow.wait_for_timeout(3000)
        assert await slow.locator('#intro').is_visible()
        assert await slow.locator('.intro-track').evaluate('el=>el.getBoundingClientRect().height')>=10
        assert await slow.locator('.intro-device-note').inner_text()=='Use desktop for a better experience.'
        await slow.locator('#intro').wait_for(state='hidden',timeout=20000)
        assert not await slow.locator('body').evaluate('el=>el.classList.contains("hero-webgl")')
        reduced=await browser.new_page(reduced_motion='reduce')
        reduced_requests=[]
        reduced.on('request',lambda request:reduced_requests.append(request.url))
        await reduced.goto(BASE,wait_until='load')
        await reduced.locator('#intro').wait_for(state='hidden',timeout=10000)
        assert not any(hero in url for url in reduced_requests),'Reduced motion downloaded the 3D engine'
        await browser.close()
        print('PASS: no startup gallery/video downloads, responsive media, visible looping playback, desktop/tablet/mobile Contact, footer, copy-email, asset loading and slow-animation fallback.')

asyncio.run(main())
