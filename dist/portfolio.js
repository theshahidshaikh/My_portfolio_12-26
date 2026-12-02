import { projects } from './projects.js';
import { mountChapterGlass } from './chapter-glass.js?v=calmer-4';
import { mountAtmosphere } from './atmosphere.js';
import { mountIntroMotion } from './intro-motion.js?v=side-exit-8';
import { heroFrame, introFrame } from './orbital-motion.js?v=glass-orbit-1';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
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
  sap: `<img class="project-media project-media--contain" src="assets/projects/sap-studio-cover-v1.png" alt="Illustrative SAP automation cover based on the project recording, with SAP Post Document and an Excel transaction sheet using sample data." loading="lazy" decoding="async">`,
  excel: `<img class="project-media project-media--contain" src="assets/projects/excel-studio-cover-v1.png" alt="Illustrative Excel automation cover showing a sample assessment workbook alongside PostgreSQL records and an Azure Databricks notebook." loading="lazy" decoding="async">`,
  liha: `<img class="project-media project-media--contain" src="assets/projects/lihatech-homepage.png" alt="" loading="lazy" decoding="async"><span class="project-proof mono">LIVE LIHATECH WEBSITE CAPTURE</span>`,
  inspection: `<img class="project-media project-media--contain" src="assets/projects/inspection-hub.png" alt="" loading="lazy" decoding="async"><span class="project-proof mono">ACTUAL CALIBRATION DASHBOARD</span>`,
  gst: `<img class="project-media project-media--contain" src="assets/projects/gst-invoice.png" alt="" loading="lazy" decoding="async"><span class="project-proof mono">ACTUAL GST MANAGEMENT SYSTEM</span>`,
  parts: `<img class="project-media project-media--contain" src="assets/projects/parts-monitoring-visual.png" alt="" loading="lazy" decoding="async"><span class="project-proof mono">BASED ON THE REAL PARTS WORKFLOW</span>`
};
const projectVisual = project => (projectMedia[project.id] || mockup(project)).replace(/<span class="project-proof mono">[\s\S]*?<\/span>/g,'');

$('#workTrack').innerHTML = projects.map(p => `<article class="project-card" tabindex="0" role="button" aria-haspopup="dialog" aria-label="Read about ${p.title}" data-project="${p.id}" style="--card-bg:${p.color}"><div class="project-visual${projectMedia[p.id]?' project-visual--media':''}" aria-hidden="true">${projectVisual(p)}<span class="project-view">View project</span></div><div class="project-caption"><div><h3>${p.title}</h3><p>${p.short}</p></div></div></article>`).join('');

// Add another [filename, accessible description, caption] here to extend the ribbon.
const photos = [
  ['team-collab.jpeg','Shahid collaborating with a teammate','IN GOOD COMPANY'],
  ['aiml-event.jpeg','Shahid and the AI/ML event team','THE PEOPLE BEHIND THE BUILD'],
  ['project-plaque.jpeg','Engineering project plaque on campus','FROM IDEA TO SUBMISSION'],
  ['techno-bharati-certificate.jpeg','Python Frontiers certificate from Techno Bharati','PYTHON FRONTIERS'],
  ['team-room.jpeg','A team working together at a table','BETTER IN THE SAME ROOM'],
  ['geeksforgeeks-bag.jpeg','GeeksforGeeks backpack on campus','COMMUNITY ENERGY'],
  ['laptop-code.jpeg','Code on Shahid’s laptop','THINK. TRY. BUILD.'],
  ['notes-and-code.jpeg','Engineering notes beside a laptop','BEFORE THE FIRST LINE'],
  ['workspace.jpeg','Shahid’s workspace','THE HOME BASE'],
  ['build-session.jpeg','A focused build session','ONE MORE GOOD IDEA'],
  ['build-clip-02.mp4','A short workspace video','THE WORK IN MOTION'],
  ['build-clip-03.mp4','A short team project video','MAKING IT REAL']
];
$('#photoReel').innerHTML = photos.map(([file,alt,label],i) => `<figure class="photo-card">${file.endsWith('.mp4') ? `<video src="assets/field-notes/${file}" muted loop playsinline preload="none" aria-label="${alt}"></video>` : `<img src="assets/field-notes/${file}" alt="${alt}" loading="lazy" decoding="async" draggable="false">`}<figcaption><span>${String(i+1).padStart(2,'0')} / ${label}</span><span aria-hidden="true">✳</span></figcaption></figure>`).join('');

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
const labels = ['THE POSSIBILITY','THE BUILDER','THE WORK','THE EXPERIENCE','THE LIFE','THE HUMAN','LET’S CONNECT'];
const stage = $('#objectStage');
const progress = $('#journeyProgress');
const root = document.documentElement;
const fromHex = hex => hex.match(/\w\w/g).map(value=>parseInt(value,16));
const color = (a,b,t) => `rgb(${fromHex(a).map((v,i)=>Math.round(mix(v,fromHex(b)[i],t))).join(', ')})`;
const luminance = rgb => rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const readable = (bg,a,b) => {
  const l=luminance(bg), contrast=hex=>{const f=luminance(fromHex(hex));return (Math.max(l,f)+.05)/(Math.min(l,f)+.05);};
  const best=contrast(a)>=contrast(b)?a:b;
  return contrast(best)>=4.5?best:(contrast('#000000')>=contrast('#ffffff')?'#000000':'#ffffff');
};
let sceneStarts = [], workTravel = 0, workTop = 0, workEnd = 1, eclipseTop = 0, eclipseTravel = 1, scrollQueued = false;
export const sculptureState = {pointerX:0,pointerY:0,renderWidth:480,renderHeight:480,meshScale:1,hero:true,heroProgress:0,impulse:0,paused:false,started:false,burst:null};

function measure() {
  mobile = innerWidth <= 700;
  if(mobile||reduce) $('#workTrack').style.transform='none';
  workTravel = Math.max(0,$('#workTrack').scrollWidth - $('.project-card').offsetWidth);
  $('.work-runway').style.height = mobile || reduce ? 'auto' : `${innerHeight + workTravel/.68}px`;
  sceneStarts = scenes.map(section=>section.getBoundingClientRect().top+scrollY);
  workTop = $('.work-runway').getBoundingClientRect().top+scrollY;
  workEnd = workTop+$('.work-runway').offsetHeight-innerHeight;
  eclipseTop = $('#eclipse').getBoundingClientRect().top+scrollY;
  eclipseTravel = Math.max(1,$('#eclipse').offsetHeight-innerHeight);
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
  const wipeProgress=reduce?(y>=sceneStarts[5]?1:0):clamp((eclipseProgress-.30)/.67);
  const hasCrossed=wipeProgress>=.78;
  root.style.setProperty('--bg',hasCrossed?'#eee7f7':'#fcfcfa');
  root.style.setProperty('--fg','#202024');
  root.style.setProperty('--accent','#923127');
  document.body.classList.add('light-world');
  document.body.classList.toggle('past-eclipse',hasCrossed);
  const wipe=$('#transitionWipe');
  const wipeVisible=wipeProgress>0&&wipeProgress<1;
  wipe.style.visibility=wipeVisible?'visible':'hidden';
  wipe.style.clipPath=`circle(${wipeProgress*145}% at 50% 50%)`;
  wipe.style.setProperty('--wipe-caption',String(clamp((wipeProgress-.65)*5)*(1-clamp((wipeProgress-.94)*17))));
  const active = blend>.5?next:index;
  document.body.dataset.scene = scenes[active].id;
  $('#journeyLabel').textContent = labels[active];
  $('#journeyNumber').textContent = `${String(active+1).padStart(2,'0')} — 07`;
  progress.style.transform = `scaleX(${clamp(y/Math.max(1,document.documentElement.scrollHeight-vh))})`;
  const opening=heroFrame(y,$('.hero').offsetHeight,vh);
  const transition=introFrame(y,sceneStarts[1],vh);
  const introProgress=transition.progress;
  const whiteReveal=reduce?(y>=sceneStarts[1]?1:0):clamp((y-vh*.18)/(vh*.97));
  root.style.setProperty('--hero-copy-visibility',y>vh*.18?'hidden':'visible');
  const contentEntry=reduce?(y>=sceneStarts[1]?1:0):clamp((y-vh*1.15)/(vh*.4));
  const contentEase=contentEntry*contentEntry*(3-2*contentEntry);
  root.style.setProperty('--intro-content-opacity',String(contentEase));
  root.style.setProperty('--intro-content-y',`${(1-contentEase)*46}px`);
  root.style.setProperty('--intro-content-visibility',contentEntry>0?'visible':'hidden');
  const chapterBackdrop=$('#chapterBackdrop');
  chapterBackdrop.style.opacity=String(whiteReveal>=1?1:0);
  sculptureState.hero=y<vh*1.15&&!reduce;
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
  if (!mobile && !reduce) {
    const p = clamp((y-workTop)/Math.max(1,workEnd-workTop));
    const cardWidth=$('.project-card').offsetWidth;
    const ease=t=>t*t*(3-2*t);
    const entryStart=workTop-vh*.78;
    const entering=ease(clamp((y-entryStart)/(workTop-entryStart)));
    const crossing=clamp(p/.84);
    const leaving=ease(clamp((p-.84)/.16));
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
  const target=destination.getBoundingClientRect().top+scrollY-24;
  if(lenis)lenis.scrollTo(target,{immediate:true,force:true});
  else scrollTo({top:Math.max(0,target),behavior:'instant'});
  renderJourney();
}));

if (gsap && ScrollTrigger && !reduce) {
  gsap.fromTo('#workHeading',{y:26,opacity:0},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:'#work',start:'top 80%',end:'top 20%',scrub:true,invalidateOnRefresh:true}});
  gsap.matchMedia().add({desktop:'(min-width:701px)',small:'(max-width:700px)'},context=>{
    const small=context.conditions.small;
    gsap.fromTo('.eclipse h2,.eclipse p',{opacity:1,y:0},{opacity:0,y:-70,ease:'none',scrollTrigger:{trigger:'#eclipse',start:'top top',end:()=>`+=${eclipseTravel*.45}`,scrub:.5,invalidateOnRefresh:true}});
    gsap.to('.notes-marquee>div',{xPercent:-32,ease:'none',scrollTrigger:{trigger:'.field-notes',start:'top bottom',end:'bottom top',scrub:1}});
    gsap.fromTo('.about-photo',{rotation:-8,y:65},{rotation:3,y:-40,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'bottom top',scrub:1}});
    return ()=>{};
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
$$('.project-card').forEach(card=>{card.addEventListener('click',()=>openProject(card.dataset.project));card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openProject(card.dataset.project);}});});
$('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');lenis?.start();lastFocus?.focus({preventScroll:true});});

const menu=$('#mobileMenu'), menuButton=$('.menu-toggle');
function toggleMenu(open){menu.classList.toggle('is-open',open);menu.inert=!open;$('main').inert=open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.classList.toggle('menu-open',open);if(open){lenis?.stop();menu.querySelector('a').focus();}else lenis?.start();}
menuButton.addEventListener('click',()=>toggleMenu(menuButton.getAttribute('aria-expanded')!=='true'));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.classList.contains('is-open')){toggleMenu(false);menuButton.focus();}});
menu.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const links=[...menu.querySelectorAll('a')];if(!event.shiftKey&&document.activeElement===links.at(-1)){event.preventDefault();menuButton.focus();}else if(event.shiftKey&&document.activeElement===links[0]){event.preventDefault();menuButton.focus();}});
menuButton.addEventListener('keydown',event=>{if(event.key==='Tab'&&menu.classList.contains('is-open')){event.preventDefault();menu.querySelector(event.shiftKey?'a:last-child':'a').focus();}});

const reel=$('#photoReel');
const photoCards=[...reel.children];
let reelQueued=false;
function renderRibbon(){
  const width=reel.clientWidth, center=reel.scrollLeft+width/2;
  // Read untransformed layout before writing transforms: no per-card layout thrashing.
  const offsets=photoCards.map(card=>(card.offsetLeft+card.offsetWidth/2-center)/(width/2));
  let closest=0;
  offsets.forEach((offset,i)=>{
    if(Math.abs(offset)<Math.abs(offsets[closest]))closest=i;
    const distance=clamp(offset,-1.4,1.4),card=photoCards[i];
    card.style.setProperty('--arc-y',`${reduce?0:-distance*distance*(mobile?19:40)}px`);
    card.style.setProperty('--arc-turn',`${reduce?0:-distance*17}deg`);
    card.style.setProperty('--arc-rotate',`${reduce?0:distance*3}deg`);
    card.style.setProperty('--arc-scale',String(reduce?1:1-Math.min(1,Math.abs(distance))*.07));
  });
  $('#photoCount').textContent=`${String(closest+1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;
  $('#photoPrev').disabled=reel.scrollLeft<2;
  $('#photoNext').disabled=reel.scrollLeft>=reel.scrollWidth-width-2;
  reelQueued=false;
}
const queueRibbon=()=>{if(!reelQueued){reelQueued=true;requestAnimationFrame(renderRibbon);}};
const movePhotos=direction=>reel.scrollBy({left:direction*(photoCards[0].offsetWidth+(mobile?14:20))*(mobile?1:2),behavior:reduce?'auto':'smooth'});
$('#photoPrev').addEventListener('click',()=>movePhotos(-1));
$('#photoNext').addEventListener('click',()=>movePhotos(1));
reel.addEventListener('scroll',queueRibbon,{passive:true});
addEventListener('resize',queueRibbon);document.fonts.ready.then(queueRibbon);renderRibbon();
reel.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();movePhotos(event.key==='ArrowRight'?1:-1);}});
let drag=null;
reel.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse'||event.button!==0)return;drag={x:event.clientX,scroll:reel.scrollLeft};reel.setPointerCapture(event.pointerId);reel.classList.add('is-dragging');});
reel.addEventListener('pointermove',event=>{if(drag)reel.scrollLeft=drag.scroll-(event.clientX-drag.x);});
const endDrag=()=>{drag=null;reel.classList.remove('is-dragging');};reel.addEventListener('pointerup',endDrag);reel.addEventListener('pointercancel',endDrag);
const videoObserver=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting&&!reduce)target.play().catch(()=>{});else target.pause();}),{root:reel,threshold:.4});
$$('video').forEach(video=>videoObserver.observe(video));

$('#copyEmail').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('shahidshaikhwork75@gmail.com');$('#copyEmail').textContent='EMAIL COPIED ✓';}
  catch{$('#copyEmail').textContent='shahidshaikhwork75@gmail.com';}
});
const gmailLink=document.createElement('a');
gmailLink.className='email-web mono';gmailLink.href='https://mail.google.com/mail/?view=cm&fs=1&to=shahidshaikhwork75@gmail.com';gmailLink.target='_blank';gmailLink.rel='noopener noreferrer';gmailLink.textContent='OR OPEN GMAIL ↗';$('.contact-links').append(gmailLink);

const cursor=$('#cursor');
if(matchMedia('(pointer:fine)').matches&&!reduce){
  addEventListener('pointermove',event=>{const px=event.clientX/innerWidth,py=event.clientY/innerHeight;cursor.style.opacity='1';cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`;root.style.setProperty('--wall-x',`${(px*100).toFixed(2)}%`);root.style.setProperty('--wall-y',`${(py*100).toFixed(2)}%`);root.style.setProperty('--ray-x',`${((px-.5)*300).toFixed(1)}px`);root.style.setProperty('--ray-y',`${((py-.5)*260).toFixed(1)}px`);root.style.setProperty('--ray-angle',`${(18+(px-.5)*16).toFixed(2)}deg`);root.style.setProperty('--intro-tilt-x',`${((px-.5)*2.8).toFixed(2)}deg`);root.style.setProperty('--intro-tilt-y',`${((.5-py)*2.1).toFixed(2)}deg`);root.style.setProperty('--intro-copy-tilt-x',`${((.5-px)*1.18).toFixed(2)}deg`);root.style.setProperty('--intro-copy-tilt-y',`${((py-.5)*.88).toFixed(2)}deg`);sculptureState.pointerX=(px-.5)*.5;sculptureState.pointerY=(py-.5)*.5;const image=$('#portraitImage');image.style.setProperty('--mouse-x',`${sculptureState.pointerX*20}px`);image.style.setProperty('--mouse-y',`${sculptureState.pointerY*12}px`);});
  document.addEventListener('pointerover',event=>cursor.classList.toggle('active',Boolean(event.target.closest('a,button,.project-card'))));
  document.addEventListener('pointerleave',()=>cursor.style.opacity='0');
}
function orient(event){if(reduce||!mobile)return;sculptureState.pointerX=clamp((event.gamma||0)/40,-1,1)*.4;sculptureState.pointerY=clamp(((event.beta||0)-45)/40,-1,1)*.4;$('#portraitImage').style.setProperty('--mouse-x',`${sculptureState.pointerX*18}px`);$('#portraitImage').style.setProperty('--mouse-y',`${sculptureState.pointerY*10}px`);}
async function enableSensors(){try{if(!window.DeviceOrientationEvent||reduce)return;if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return;addEventListener('deviceorientation',orient,{passive:true});}catch{/* Optional enhancement; touch scrolling remains native. */}}
addEventListener('touchstart',enableSensors,{once:true,passive:true});

function finishIntro(){
  const intro=$('#intro');if(!intro)return;intro.classList.add('is-complete');
  if(gsap&&!reduce){gsap.to(intro,{yPercent:-105,duration:.85,ease:'power4.inOut',onComplete:()=>{intro.remove();sculptureState.started=true;}});}
  else {intro.remove();sculptureState.started=true;}
}
if(gsap&&!reduce){const counter={n:0};gsap.to(counter,{n:100,duration:1.6,ease:'power2.inOut',onUpdate:()=>{if(!$('#loadCount'))return;$('#loadCount').textContent=`${String(Math.round(counter.n)).padStart(2,'0')}%`;$('#loadPhase').textContent=counter.n<38?'Loading content':counter.n<80?'Preparing visuals':'Ready';}});gsap.to('.intro-bar',{scaleX:1,duration:1.6,ease:'power2.inOut'});setTimeout(finishIntro,1800);}else finishIntro();

if(!reduce)import('./hero-scene.js?v=steady-fall-4').then(({mountSculpture})=>mountSculpture($('#sculpture'),sculptureState)).then(()=>stage.classList.add('webgl-ready')).catch(error=>{stage.classList.add('webgl-fallback');console.warn('Glass hero fallback:',error.message);});

