import { projects } from './projects.js';
import { mountExperience } from './experience-motion.js?v=2';
import { mountLifeTransition } from './life-transition.js?v=life-atmosphere-11';
import { mountLifePhotoWall } from './life-photo-wall.js?v=footer-exit-18';
import { mountContactScene } from './contact-scene.js?v=contact-polish-4';
import { mountChapterGlass } from './chapter-glass.js?v=experience-sweep-7';
import { mountAtmosphere } from './atmosphere.js';
import { mountIntroMotion } from './intro-motion.js?v=side-exit-8';
import { heroFrame, introFrame } from './orbital-motion.js?v=glass-orbit-1';
import { mountLoadingScreen } from './loading.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const loading=mountLoadingScreen(reduce);
const heroModule=reduce?null:import('./hero-scene.js?v=optimized-5');
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const mix = (a, b, t) => a + (b - a) * t;
let mobile = innerWidth <= 700;
const pad = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 22;

// Keep the content usable even when a motion library or WebGL is unavailable.
const mockup = (p) => {
  const bar = `<div class="mock-bar"><i></i><i></i><i></i><span>${p.type === 'calendar' ? 'studio.lihatech.com' : p.id + ' / workflow'}</span></div>`;
  const row = (text, label = 'READY') => `<div class="mock-row"><span class="mock-check">✓</span>${text}<span class="mock-status">${label}</span></div>`;
  const views = {
    automation: `<div class="mock-title">A better kind of repeat.</div>${row('01 / Read spreadsheet')}${row('02 / Validate inputs')}${row('03 / Post to SAP')}<div class="mock-metric">2–3 min</div><div class="mock-note">REPORTED TIME PER OPERATION<br>PREVIOUSLY 7–8 MINUTES</div>`,
    form: `<div class="mock-title">Your details. Minus the friction.</div><div class="mock-note">VENDOR INFORMATION / 03 OF 06</div><div class="mock-line"></div><div class="mock-line short"></div><div class="mock-progress"><i></i></div>${row('Required information', 'VALIDATED')}<div class="mock-metric">70–80</div><div class="mock-note">QUESTIONS, NOW A GUIDED EXPERIENCE</div>`,
    calendar: `<div class="mock-title">Your next interview starts here.</div><div class="mock-note">AVAILABLE INTERVIEW SLOTS</div><div class="mock-grid">${['10:00','11:00','12:00','14:00','10:30','11:30','12:30','14:30'].map((s,i)=>`<span class="${i === 2 ? 'booked' : ''}">${s}</span>`).join('')}</div>${row('Choose an available slot','REQUEST')}<div class="mock-note">LESS CALENDAR CHECKING.<br>MORE INTERVIEW PREPARATION.</div>`,
    calibration: `<div class="mock-title">Every due date, accounted for.</div>${row('EQ-001 / Vernier caliper','CURRENT')}${row('EQ-002 / Micrometer','DUE SOON')}${row('EQ-003 / Pressure gauge','CURRENT')}<div class="mock-metric">On track.</div><div class="mock-note">EQUIPMENT → SCHEDULE → REMINDER</div>`,
    billing: `<div class="mock-title">INVOICE / COMPANY PARTS</div>${row('Part description','QTY')}${row('Pricing & GST','CALCULATED')}${row('Company records','SYNCED')}<div class="mock-line"></div><div class="mock-note">PARTS + TAX + RECORDS + PDF</div>`,
    vision: `<div class="mock-title">The right part. The right crate.</div><div class="mock-part"><span class="mock-box"></span></div>${row('Part identified','LOGGED')}${row('Crate contents','CHECKED')}<div class="mock-note">VISUAL VALIDATION / OPERATOR ALERTS</div>`
  };
  return `<div class="mock-window">${bar}<div class="mock-body">${views[p.type]}</div></div><span class="visual-label">WORKFLOW ILLUSTRATION / NOT A PRODUCT SCREENSHOT</span>`;
};

const projectMedia = {
  sap: `<img class="project-media project-media--contain" src="assets/projects/sap-studio-cover-v1.webp" alt="Illustrative SAP automation cover based on the project recording, with SAP Post Document and an Excel transaction sheet using sample data." loading="lazy" decoding="async">`,
  excel: `<img class="project-media project-media--contain" src="assets/projects/excel-studio-cover-v1.webp" alt="Illustrative Excel automation cover showing a sample assessment workbook alongside PostgreSQL records and an Azure Databricks notebook." loading="lazy" decoding="async">`,
  liha: `<img class="project-media project-media--contain" src="assets/projects/lihatech-homepage.webp" alt="" loading="lazy" decoding="async"><span class="project-proof mono">LIVE LIHATECH WEBSITE CAPTURE</span>`,
  inspection: `<img class="project-media project-media--contain" src="assets/projects/inspection-hub.webp" alt="" loading="lazy" decoding="async"><span class="project-proof mono">ACTUAL CALIBRATION DASHBOARD</span>`,
  gst: `<img class="project-media project-media--contain" src="assets/projects/gst-invoice.webp" alt="" loading="lazy" decoding="async"><span class="project-proof mono">ACTUAL GST MANAGEMENT SYSTEM</span>`,
  parts: `<img class="project-media project-media--contain" src="assets/projects/parts-monitoring-visual.webp" alt="" loading="lazy" decoding="async"><span class="project-proof mono">BASED ON THE REAL PARTS WORKFLOW</span>`
};
const projectVisual = project => (projectMedia[project.id] || mockup(project)).replace(/<span class="project-proof mono">[\s\S]*?<\/span>/g,'');

$('#workTrack').innerHTML = projects.map(p => `<article class="project-card" aria-labelledby="project-card-${p.id}" data-project="${p.id}" style="--card-bg:${p.color}"><div class="project-caption"><h3 id="project-card-${p.id}">${p.title}</h3><p>${p.short}</p></div><div class="project-visual${projectMedia[p.id]?' project-visual--media':''}" aria-hidden="true">${projectVisual(p)}</div><button type="button" class="project-view" aria-haspopup="dialog" aria-label="View ${p.title}">View project</button></article>`).join('');

// Gallery entries: [filename, accessible description, caption, optional video poster, width, height].
const photos = [
  ['aiml-event.jpeg','Shahid and the AI/ML event team','THE PEOPLE BEHIND THE BUILD'],
  ['project-plaque.jpeg','Engineering project plaque on campus','FROM IDEA TO SUBMISSION'],
  ['techno-bharati-certificate.jpeg','Python Frontiers certificate from Techno Bharati','PYTHON FRONTIERS'],
  ['team-room.jpeg','A team working together at a table','BETTER IN THE SAME ROOM'],
  ['geeksforgeeks-bag.jpeg','GeeksforGeeks backpack on campus','COMMUNITY ENERGY'],
  ['laptop-code.jpeg','Code on Shahid’s laptop','THINK. TRY. BUILD.'],
  ['notes-and-code.jpeg','Engineering notes beside a laptop','BEFORE THE FIRST LINE'],
  ['workspace.jpeg','Shahid’s workspace','THE HOME BASE'],
  ['build-session.jpeg','A focused build session','ONE MORE GOOD IDEA'],
  ['life-img_e0558.webp','A group of friends together outdoors','GOOD COMPANY'],
  ['life-img_e0523.webp','Receiving a certificate at a college event','COLLEGE MOMENTS'],
  ['life-img_1323.webp','Shahid outdoors beneath an evening sky','OUTSIDE THE ROUTINE'],
  ['life-img_7687.webp','A presentation at a campus recruitment event','MOMENTS THAT MATTER'],
  ['life-wehz8725.webp','A college group celebrating with an AI/ML banner','CELEBRATING TOGETHER'],
  ['life-bdbd5397.webp','Shahid and a friend outdoors','IN GOOD COMPANY'],
  ['life-img_6614.webp','Shahid outside a white building','ALONG THE WAY'],
  ['life-img_0190.webp','Shahid in a white shirt on a rooftop','A MOMENT OFFLINE'],
  ['life-img_2719.webp','Three friends together outside','TIME TOGETHER'],
  ['life-img_2828.webp','A group portrait in warm sunlight','FAMILY MOMENTS'],
  ['life-img_2681.webp','A group gathering outside a celebration','SHARED MEMORIES'],
  ['life-img-6643.mp4','A short video from life off the screen','LIFE IN MOTION','life-img-6643-poster.jpg'],
  ['life-moment-153802.mp4','A shared moment from life off the screen','LITTLE MOMENTS','life-moment-153802-poster.jpg',832,464],
  ['life-moment-153516.mp4','A personal video from life along the way','ALONG THE WAY','life-moment-153516-poster.jpg',464,832],
  ['life-moment-153520.mp4','A memory from life off the screen','MEMORIES IN MOTION','life-moment-153520-poster.jpg',464,832],
  ['life-graduation-portrait.webp','Shahid holding a certificate outside the university building','A MILESTONE'],
  ['life-graduation-celebration.webp','Shahid celebrating with a certificate on campus','WORTH THE EFFORT'],
  ['life-graduation-campus.webp','Graduation certificates with the university campus and statue in the background','THE NEXT CHAPTER']
];
const lifeGallery=mountLifePhotoWall($('#photoReel'),photos,reduce);

const lenis = window.Lenis && !reduce ? new window.Lenis({duration:1.35,wheelMultiplier:.75,smoothWheel:true,syncTouch:false,anchors:{offset:24},prevent:node=>Boolean(node?.closest?.('[data-lenis-prevent]'))}) : null;
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  if (lenis) {
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time*1000));
    gsap.ticker.lagSmoothing(0);
  }
} else if (lenis) {
  const raf = time => {lenis.raf(time);requestAnimationFrame(raf);};
  requestAnimationFrame(raf);
}

const scenes = $$('.journey');
const labels = ['THE POSSIBILITY','THE BUILDER','THE WORK','THE EXPERIENCE','THE SKILLS','THE LIFE','LET’S CONNECT'];
const stage = $('#objectStage');
const progress = $('#journeyProgress');
const root = document.documentElement;
let sceneStarts = [], workTravel = 0, workTop = 0, workEnd = 1, eclipseTop = 0, eclipseTravel = 1, scrollQueued = false;
export const sculptureState = {pointerX:0,pointerY:0,renderWidth:480,renderHeight:480,meshScale:1,hero:true,heroProgress:0,impulse:0,paused:false,started:false,burst:null};

function measure() {
  mobile = innerWidth <= 700;
  if(mobile||reduce) $('#workTrack').style.transform='none';
  workTravel = Math.max(0,$('#workTrack').scrollWidth - $('.project-card').offsetWidth);
  $('.work-runway').style.height = mobile || reduce ? 'auto' : `${innerHeight + workTravel/.68}px`;
  workTop = $('.work-runway').getBoundingClientRect().top+scrollY;
  workEnd = workTop+$('.work-runway').offsetHeight-innerHeight;
  const experienceOverlap=!mobile&&!reduce&&$('#experience').classList.contains('experience--stacked')?innerHeight+(workEnd-workTop)*.16:0;
  $('#experience').style.marginTop=`${-experienceOverlap}px`;
  sceneStarts = scenes.map(section=>section.getBoundingClientRect().top+scrollY);
  eclipseTop = $('#eclipse').getBoundingClientRect().top+scrollY;
  eclipseTravel = Math.max(1,$('#eclipse').offsetHeight-innerHeight);
  lifeTransition.measure();
}

function renderJourney() {
  const y = scrollY, vh = innerHeight;
  let index = 0, blend = 0;
  for (let i=1;i<scenes.length;i++) {
    const start = sceneStarts[i]-vh*.8, end = sceneStarts[i]-vh*.18;
    if (y >= end) {index=i;blend=0;}
    else if (y > start) {index=i-1;blend=clamp((y-start)/(end-start));break;}
    else break;
  }
  const next = Math.min(index+1,scenes.length-1);
  const eclipseProgress=clamp((y-eclipseTop)/eclipseTravel);
  const hasCrossed=lifeTransition.render(eclipseProgress);
  const lifeState=lifeGallery.render();
  const olive=hasCrossed&&!lifeState.exiting;
  root.style.setProperty('--bg',olive?'#555D50':'#fcfcfa');
  root.style.setProperty('--fg',olive?'#F5FFFA':'#202024');
  root.style.setProperty('--accent',olive?'#d5fa55':'#923127');
  document.body.classList.add('light-world');
  document.body.classList.toggle('past-eclipse',hasCrossed);
  document.body.classList.toggle('olive-world',olive);
  const active = blend>.5?next:index;
  document.body.dataset.scene = scenes[active].id;
  $('#journeyLabel').textContent = labels[active];
  $('#journeyNumber').textContent = `${String(active+1).padStart(2,'0')} — 07`;
  progress.style.transform = `scaleX(${clamp(y/Math.max(1,document.documentElement.scrollHeight-vh))})`;
  const opening=heroFrame(y,$('.hero').offsetHeight,vh);
  const transition=introFrame(y,sceneStarts[1],vh);
  const introProgress=transition.progress;
  const whiteReveal=reduce?(y>=sceneStarts[1]?1:0):clamp((y-vh*.18)/(vh*.97));
  root.style.setProperty('--hero-copy-visibility',y>vh*(mobile?.72:.18)?'hidden':'visible');
  const contentEntry=reduce?(y>=sceneStarts[1]?1:0):mobile?clamp((y-sceneStarts[1]+vh*.8)/(vh*.35)):clamp((y-vh*1.15)/(vh*.4));
  const contentEase=contentEntry*contentEntry*(3-2*contentEntry);
  root.style.setProperty('--intro-content-opacity',String(contentEase));
  root.style.setProperty('--intro-content-y',`${(1-contentEase)*46}px`);
  root.style.setProperty('--intro-content-visibility',contentEntry>0?'visible':'hidden');
  const chapterBackdrop=$('#chapterBackdrop');
  chapterBackdrop.style.opacity=String(whiteReveal>=1?1:0);
  sculptureState.hero=y<vh*1.15&&!reduce&&!sculptureState.disabled;
  sculptureState.whiteReveal=whiteReveal;
  root.style.setProperty('--intro-surface',String(clamp((whiteReveal-.9)/.1)));
  sculptureState.introProgress=introProgress;
  sculptureState.introFrame=transition;
  sculptureState.heroProgress=opening.progress;
  sculptureState.renderWidth=innerWidth;sculptureState.renderHeight=vh;
  sculptureState.meshScale=(mobile?.40:.82)+opening.progress*.10;
  stage.hidden=!sculptureState.hero;
  stage.style.width=`${innerWidth}px`;stage.style.height=`${vh}px`;
  stage.style.transform='none';stage.style.zIndex='1';
  stage.style.filter='none';
  stage.style.opacity='1';
  if(mobile||reduce){root.style.setProperty('--work-exit-alpha','1');root.style.setProperty('--work-heading-exit-y','0px');}
  if (!mobile && !reduce) {
    const p = clamp((y-workTop)/Math.max(1,workEnd-workTop));
    const cardWidth=$('.project-card').offsetWidth;
    const ease=t=>t*t*(3-2*t);
    const entryStart=workTop-vh*.78;
    const entering=ease(clamp((y-entryStart)/(workTop-entryStart)));
    const crossing=clamp(p/.84);
    const leaving=ease(clamp((p-.84)/.16));
    root.style.setProperty('--work-heading-exit-y',`${-innerHeight*.68*leaving}px`);
    root.style.setProperty('--work-exit-alpha',String(1-clamp((p-.84)/.075)));
    const firstX=innerWidth*.5-cardWidth*.5;
    const lastX=firstX-workTravel;
    const entryX=innerWidth-cardWidth*.08;
    const x=y<workTop?mix(entryX,firstX,entering):lastX+workTravel*(1-crossing)-leaving*(firstX+cardWidth*.16);
    const cardY=y<workTop?innerHeight*.42*(1-entering):-innerHeight*.68*leaving;
    $('#workTrack').style.transform = `translate3d(${x}px,${cardY}px,0)`;
  }
  scrollQueued=false;
}

mountIntroMotion($('#introduction'),gsap,ScrollTrigger,reduce);
mountChapterGlass(reduce);
mountExperience($('#experience'),gsap,ScrollTrigger,reduce);
const lifeTransition=mountLifeTransition($('#eclipse'),reduce);
measure();renderJourney();
mountAtmosphere($('#atmosphere'),reduce);
const scheduleJourney=()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(renderJourney);}};
addEventListener('scroll',scheduleJourney,{passive:true});
lenis?.on('scroll',scheduleJourney);
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{measure();ScrollTrigger?.refresh();renderJourney();},160);});
document.fonts.ready.then(()=>{measure();ScrollTrigger?.refresh();renderJourney();});
addEventListener('load',()=>{measure();ScrollTrigger?.refresh();renderJourney();});

// The horizontal project runway changes document height during setup. Resolve
// incoming chapter links after that layout settles, not against the short HTML.
const incomingHash=location.hash;
let initialNavigation=true;
['wheel','touchstart','pointerdown','keydown'].forEach(type=>addEventListener(type,()=>{initialNavigation=false;},{once:true,passive:true}));
Promise.all([document.fonts.ready,document.readyState==='complete'?Promise.resolve():new Promise(resolve=>addEventListener('load',resolve,{once:true}))]).then(()=>requestAnimationFrame(()=>{
  if(!initialNavigation||!incomingHash||location.hash!==incomingHash)return;
  const destination=document.getElementById(decodeURIComponent(incomingHash.slice(1)));
  if(!destination)return;
  measure();ScrollTrigger?.refresh();
  const target=destination.getBoundingClientRect().top+scrollY+(destination.id==='contact'&&!reduce?innerHeight*.7:-24);
  if(lenis)lenis.scrollTo(target,{immediate:true,force:true});
  else scrollTo({top:Math.max(0,target),behavior:'instant'});
  renderJourney();
}));
document.addEventListener('click',event=>{
  if(!event.target.closest('a[href="#contact"]'))return;
  event.preventDefault();
  event.stopPropagation();
  const target=$('#contact').getBoundingClientRect().top+scrollY+(reduce?0:innerHeight*.7);
  history.pushState(null,'','#contact');
  if(lenis)lenis.scrollTo(target);
  else scrollTo({top:target,behavior:reduce?'instant':'smooth'});
});

if (gsap && ScrollTrigger && !reduce) {
  const skillsEntry=gsap.timeline({scrollTrigger:{trigger:'#skills',start:'top 80%',once:true}});
  skillsEntry.fromTo('.skills-heading',{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.55,ease:'power2.out',clearProps:'transform,opacity,visibility'});
  skillsEntry.fromTo('.skill-group',{autoAlpha:0,y:34,scale:.97},{autoAlpha:1,y:0,scale:1,duration:.75,stagger:.08,ease:'power3.out',clearProps:'transform,opacity,visibility'},.12);
  gsap.matchMedia().add('(min-width:701px)',()=>{
    gsap.fromTo('#workHeading',{x:()=>innerWidth*.45,y:()=>innerHeight*.55,opacity:0},{x:0,y:0,opacity:1,ease:'power1.out',scrollTrigger:{trigger:'#work',start:'top 90%',end:'top 10%',scrub:.65,invalidateOnRefresh:true}});
  });
  $$('.reveal-words').forEach(element=>{
    // Split text nodes only: preserve semantic emphasis and line breaks.
    const nodes=[];const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;if(/\s+/.test(part))fragment.append(document.createTextNode(part));else{const span=document.createElement('span');span.className='word';span.textContent=part;fragment.append(span);}});node.replaceWith(fragment);});
    gsap.fromTo(element.querySelectorAll('.word'),{opacity:.17},{opacity:1,stagger:.15,ease:'none',scrollTrigger:{trigger:element,start:'top 83%',end:'bottom 43%',scrub:.5}});
  });
  $$('.experience-row').forEach(el=>gsap.from(el,{y:55,opacity:0,duration:.85,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',toggleActions:'play none none none'}}));
}

const dialog=$('#projectDialog');let lastFocus=null;
function openProject(id) {
  const p=projects.find(project=>project.id===id);if(!p)return;
  lastFocus=document.activeElement;
  dialog.style.setProperty('--dialog-accent',p.color);
  $('#dialogVisual').innerHTML=projectVisual(p);
  $('#dialogTitle').textContent=p.title;
  $('#dialogIntro').textContent=p.intro;$('#dialogImpact').textContent=p.impactValue.replaceAll('→','to');
  $('#dialogImpactText').textContent=p.impactText;$('#dialogBody').textContent=p.body;
  $('#dialogTags').replaceChildren(...p.tags.map(tag=>{const span=document.createElement('span');span.textContent=tag;return span;}));
  $('#dialogLinks').replaceChildren(...(p.links||[]).map(link=>{const a=document.createElement('a');a.href=link.url;a.textContent=link.label.replace(/[↗→↑]/g,'').trim();a.target='_blank';a.rel='noopener noreferrer';return a;}));
  $('.dialog-shell').scrollTop=0;
  dialog.showModal();document.body.classList.add('modal-open');lenis?.stop();$('#closeDialog').focus();
}
$$('.project-view').forEach(button=>button.addEventListener('click',()=>openProject(button.closest('.project-card').dataset.project)));
$('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');lenis?.start();lastFocus?.focus({preventScroll:true});});

const careerDocuments = {
  'next24tech-certificate': {title:'Next24tech — Internship certificate', pages:['next24tech-certificate.jpeg']},
  'next24tech-offer': {title:'Next24tech — Internship offer letter', pages:['next24tech-offer.jpg']},
  'vaultofcodes-certificate': {title:'VaultofCodes — Python internship certificate', pages:['vaultofcodes-certificate-1.png','vaultofcodes-certificate-2.png']},
  'vaultofcodes-offer': {title:'VaultofCodes — Internship offer letter', pages:['vaultofcodes-offer-1.png']},
  'lihatech-certificate': {title:'LihaTech — Internship certificate', pages:['lihatech-certificate-1.png']},
  'lihatech-internship-offer': {title:'LihaTech — Internship offer letter', pages:['lihatech-internship-offer-1.png','lihatech-internship-offer-2.png']},
};
const documentDialog=$('#careerDocumentDialog');
let documentTrigger=null;
$$('[data-career-document]').forEach(button=>button.addEventListener('click',()=>{
  const documentInfo=careerDocuments[button.dataset.careerDocument];
  documentTrigger=button;
  $('#careerDocumentTitle').textContent=documentInfo.title;
  $('#careerDocumentPages').replaceChildren(...documentInfo.pages.map((file,index)=>{
    const image=new Image();
    image.src=`assets/documents/${file}`;
    image.alt=`${documentInfo.title}, page ${index+1} of ${documentInfo.pages.length}`;
    return image;
  }));
  documentDialog.showModal();
  $('#careerDocumentPages').scrollTop=0;
  document.body.classList.add('modal-open');
  lenis?.stop();
  $('#closeCareerDocument').focus();
}));
$('#closeCareerDocument').addEventListener('click',()=>documentDialog.close());
documentDialog.addEventListener('click',event=>{
  if(event.target!==documentDialog)return;
  const rect=documentDialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)documentDialog.close();
});
documentDialog.addEventListener('close',()=>{
  document.body.classList.remove('modal-open');
  lenis?.start();
  documentTrigger?.focus({preventScroll:true});
});

const menu=$('#mobileMenu'), menuButton=$('.menu-toggle');
function toggleMenu(open){menu.classList.toggle('is-open',open);menu.inert=!open;$('main').inert=open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.classList.toggle('menu-open',open);if(open){lenis?.stop();menu.querySelector('a').focus();}else lenis?.start();}
menuButton.addEventListener('click',()=>toggleMenu(menuButton.getAttribute('aria-expanded')!=='true'));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.classList.contains('is-open')){toggleMenu(false);menuButton.focus();}});
menu.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const links=[...menu.querySelectorAll('a')];if(!event.shiftKey&&document.activeElement===links.at(-1)){event.preventDefault();menuButton.focus();}else if(event.shiftKey&&document.activeElement===links[0]){event.preventDefault();menuButton.focus();}});
menuButton.addEventListener('keydown',event=>{if(event.key==='Tab'&&menu.classList.contains('is-open')){event.preventDefault();menu.querySelector(event.shiftKey?'a:last-child':'a').focus();}});

mountContactScene($('#contact'),reduce);
$('#copyEmail').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('shahidshaikhwork75@gmail.com');$('#copyEmail').textContent='EMAIL COPIED ✓';}
  catch{$('#copyEmail').textContent='shahidshaikhwork75@gmail.com';}
});

const resumeDialog=$('#resumeDialog');let resumeTrigger;
document.querySelectorAll('[data-resume-preview]').forEach(link=>link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();resumeTrigger=link;
  const frame=resumeDialog.querySelector('iframe');if(!frame.src)frame.src=frame.dataset.src;
  resumeDialog.showModal();document.body.classList.add('modal-open');lenis?.stop();$('#closeResume').focus();
}));
$('#closeResume').addEventListener('click',()=>resumeDialog.close());
resumeDialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');lenis?.start();resumeTrigger?.focus({preventScroll:true});});
const cursor=$('#cursor');
if(matchMedia('(pointer:fine)').matches&&!reduce){
  addEventListener('pointermove',event=>{const px=event.clientX/innerWidth,py=event.clientY/innerHeight;cursor.style.opacity='1';cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`;root.style.setProperty('--wall-x',`${(px*100).toFixed(2)}%`);root.style.setProperty('--wall-y',`${(py*100).toFixed(2)}%`);root.style.setProperty('--ray-x',`${((px-.5)*300).toFixed(1)}px`);root.style.setProperty('--ray-y',`${((py-.5)*260).toFixed(1)}px`);root.style.setProperty('--ray-angle',`${(18+(px-.5)*16).toFixed(2)}deg`);root.style.setProperty('--intro-tilt-x',`${((px-.5)*2.8).toFixed(2)}deg`);root.style.setProperty('--intro-tilt-y',`${((.5-py)*2.1).toFixed(2)}deg`);root.style.setProperty('--intro-copy-tilt-x',`${((.5-px)*1.18).toFixed(2)}deg`);root.style.setProperty('--intro-copy-tilt-y',`${((py-.5)*.88).toFixed(2)}deg`);sculptureState.pointerX=(px-.5)*.5;sculptureState.pointerY=(py-.5)*.5;const image=$('#portraitImage');image.style.setProperty('--mouse-x',`${sculptureState.pointerX*20}px`);image.style.setProperty('--mouse-y',`${sculptureState.pointerY*12}px`);});
  document.addEventListener('pointerover',event=>cursor.classList.toggle('active',Boolean(event.target.closest('a,button,.project-card'))));
  document.addEventListener('pointerleave',()=>cursor.style.opacity='0');
}
function orient(event){if(reduce||!mobile)return;sculptureState.pointerX=clamp((event.gamma||0)/40,-1,1)*.4;sculptureState.pointerY=clamp(((event.beta||0)-45)/40,-1,1)*.4;$('#portraitImage').style.setProperty('--mouse-x',`${sculptureState.pointerX*18}px`);$('#portraitImage').style.setProperty('--mouse-y',`${sculptureState.pointerY*10}px`);}
async function enableSensors(){try{if(!window.DeviceOrientationEvent||reduce)return;if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return;addEventListener('deviceorientation',orient,{passive:true});}catch{/* Optional enhancement; touch scrolling remains native. */}}
addEventListener('touchstart',enableSensors,{once:true,passive:true});

function useStaticHero(){
  sculptureState.disabled=true;sculptureState.hero=false;
  stage.classList.add('webgl-fallback');document.body.classList.remove('hero-webgl');
  loading.finish(true);
}
addEventListener('hero-fallback',useStaticHero,{once:true});
const criticalImages=new Image();criticalImages.src='assets/type/shahid-signature.svg';
const imageReady=criticalImages.decode().catch(()=>{});
if(reduce){imageReady.then(()=>loading.finish());}
else heroModule.then(async({mountSculpture})=>{
  loading.update('Loading images',.3);
  await imageReady;
  if(loading.closed)return;
  const renderer=await mountSculpture($('#sculpture'),sculptureState,{onProgress:loading.update,shouldAbort:()=>sculptureState.disabled});
  if(loading.closed){renderer.setAnimationLoop(null);renderer.dispose();return;}
  stage.classList.add('webgl-ready');sculptureState.started=true;
  performance.mark('hero-ready');loading.finish();
}).catch(error=>{useStaticHero();console.warn('Glass hero fallback:',error.message);});

