"""Review mobile composition, native swipe rails, and actual contact/dialog actions."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--disable-webgl'])
    for width,height in [(320,568),(360,740),(390,844),(430,932),(640,360)]:
        page=browser.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,permissions=['clipboard-read','clipboard-write'])
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(os.getenv('PORTFOLIO_URL','http://127.0.0.1:4175/'),wait_until='load')
        page.locator('#intro').wait_for(state='hidden',timeout=22000)
        page.evaluate('()=>document.fonts.ready')
        def scroll_section(selector,offset=-70):
            y=page.locator(selector).evaluate('el=>el.getBoundingClientRect().top+scrollY')
            page.evaluate('(y)=>{scrollTo({top:y,behavior:"instant"});dispatchEvent(new Event("scroll"))}',y+offset)
            page.wait_for_timeout(500)
        def swipe_rail(selector):
            rail=page.locator(selector)
            assert rail.evaluate('el=>el.scrollWidth>el.clientWidth'),selector
            rail.evaluate('el=>el.scrollLeft=el.scrollWidth')
            page.wait_for_timeout(250)
            assert rail.evaluate('el=>el.scrollLeft>30'),selector
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        # Header menu remains usable on the smallest screen.
        page.locator('.menu-toggle').click()
        assert page.locator('.menu-toggle').get_attribute('aria-expanded')=='true'
        page.locator('.menu-toggle').click()
        for name in ['introduction','work','experience','skills','field-notes','contact']:
            scroll_section('#'+name,height*.7+2 if name=='contact' else height*.35 if name=='field-notes' else -70)
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(width,name)
            if name=='introduction':
                assert page.locator('.intro-section-heading').evaluate('el=>+getComputedStyle(el).opacity>.99')
                swipe_rail('.intro-feature-track')
            if name=='work':
                swipe_rail('.project-rail')
                page.locator('.project-card').last.locator('.project-view').click()
                assert page.locator('#projectDialog').evaluate('el=>el.open')
                assert page.locator('#projectDialog').evaluate('el=>el.scrollWidth<=el.clientWidth')
                page.locator('#closeDialog').click()
            if name=='experience':
                assert not page.locator('#experience').evaluate('el=>el.classList.contains("experience--stacked")')
                swipe_rail('.career-stack')
                page.locator('[data-career-document="lihatech-certificate"]').click()
                assert page.locator('#careerDocumentDialog').evaluate('el=>el.open')
                page.locator('#closeCareerDocument').click()
            if name=='skills':
                assert page.locator('.skill-group').first.bounding_box()['width']>page.locator('.skill-group').nth(1).bounding_box()['width']*1.8
            if name=='contact':
                assert page.locator('#contact .contact-card').count()==5
                assert page.locator('#contact .contact-card').evaluate_all('els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)')
                page.locator('#copyEmail').click()
                assert page.evaluate('navigator.clipboard.readText()')=='shahidshaikhwork75@gmail.com'
            page.screenshot(path=f'previews/mobile-{width}-{name}.png')
        page.evaluate('scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})')
        page.wait_for_timeout(300)
        assert abs(page.locator('.contact-stage').evaluate('el=>el.getBoundingClientRect().bottom')-height)<3
        assert not errors,errors
        print(f'PASS: {width}x{height} — swipe rows, compact grid, navigation, project/certificate dialogs, Contact and no overflow.',flush=True)
        page.close()
    browser.close()
