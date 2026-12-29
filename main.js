const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav-links');
if(menu&&nav){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}})}
const filters=document.querySelectorAll('.filter'),projects=()=>document.querySelectorAll('.project');const status=document.querySelector('#work-status');
function applyWorkFilter(filter){let count=0;projects().forEach(p=>{const show=filter==='all'||(p.dataset.category||'').split(' ').includes(filter);p.hidden=!show;if(show){count++;p.classList.add('is-visible')}});if(status)status.textContent=count+' projects shown'}
filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));applyWorkFilter(button.dataset.filter)}));

/* Theme preference follows the visitor across all project pages. */
const themeToggle=document.querySelector('.theme-toggle');
function applyTheme(theme,save=false){const dark=theme==='dark';document.documentElement.dataset.theme=theme;if(themeToggle){themeToggle.setAttribute('aria-pressed',String(dark));themeToggle.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeToggle.querySelector('.theme-symbol').textContent=dark?'☀':'☾';themeToggle.querySelector('.theme-label').textContent=dark?'Light':'Dark'}const color=document.querySelector('meta[name="theme-color"]');if(color)color.content=dark?'#26080e':'#f3f8fc';if(save)try{localStorage.setItem('trissie-theme',theme)}catch(e){}}
applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
themeToggle?.addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true));

/* Reading progress and current section give visitors orientation. */
const progress=document.querySelector('.reading-progress'),sectionLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')],sections=sectionLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
let ticking=false;function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;progress&&(progress.style.transform='scaleX('+Math.max(0,Math.min(1,max>0?scrollY/max:0))+')');if(sections.length){let active=null;for(const s of sections)if(s.getBoundingClientRect().top<=innerHeight*.36)active=s.id;if(scrollY+innerHeight>=document.documentElement.scrollHeight-10)active='contact';sectionLinks.forEach(a=>{if(a.getAttribute('href')==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}ticking=false}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateScroll)}},{passive:true});window.addEventListener('resize',updateScroll);updateScroll();

/* Subtle viewport reveal. All content remains visible without JS and reduced motion is respected. */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const targets=[...document.querySelectorAll('.project,.section-head,.about-grid,.experience-grid,.quote,.case-body,.gallery figure')];const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}})},{threshold:0.08});targets.forEach(t=>{if(t.getBoundingClientRect().top>innerHeight+35){t.classList.add('reveal');observer.observe(t)}});document.documentElement.classList.add('reveal-ready');filters.forEach(b=>b.addEventListener('click',()=>projects().forEach(p=>{if(!p.hidden)p.classList.add('is-visible')})))}

/* Work-sample gallery: enlarge and move through actual portfolio materials. */
const galleryLinks=()=>[...document.querySelectorAll('.gallery figure>a[href]')];
if(document.querySelector('.gallery')&&typeof HTMLDialogElement!=='undefined'){
 const dialog=document.createElement('dialog');dialog.className='lightbox';dialog.setAttribute('aria-label','Work sample viewer');
 dialog.innerHTML='<div class="lightbox-top"><strong>Work samples</strong><button type="button" data-close>Close</button></div><figure><img alt=""><figcaption></figcaption></figure><div class="lightbox-bottom"><button type="button" data-previous>Previous</button><span aria-live="polite" data-count></span><button type="button" data-zoom>Actual size</button><button type="button" data-next>Next</button></div>';
 document.body.append(dialog);
 const img=dialog.querySelector('img'),caption=dialog.querySelector('figcaption'),count=dialog.querySelector('[data-count]'),zoom=dialog.querySelector('[data-zoom]'),previous=dialog.querySelector('[data-previous]'),next=dialog.querySelector('[data-next]');let current=0,opener=null;
 function showImage(i){const links=galleryLinks();if(!links.length)return;current=(i+links.length)%links.length;const link=links[current],source=link.querySelector('img');img.src=link.href;img.alt=source.alt;caption.replaceChildren(...[...link.closest('figure').querySelector('figcaption').childNodes].map(node=>node.cloneNode(true)));count.textContent=(current+1)+' / '+links.length;img.classList.remove('zoomed');zoom.textContent='Actual size';dialog.scrollTop=0;previous.disabled=links.length<2;next.disabled=links.length<2}
 document.querySelector('.gallery').addEventListener('click',e=>{const a=e.target.closest('figure>a[href]');if(!a)return;const i=galleryLinks().indexOf(a);if(i<0)return;e.preventDefault();opener=a;showImage(i);dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('[data-close]').focus()});
 dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());previous.addEventListener('click',()=>showImage(current-1));next.addEventListener('click',()=>showImage(current+1));zoom.addEventListener('click',()=>{const isZoomed=img.classList.toggle('zoomed');zoom.textContent=isZoomed?'Fit image':'Actual size'});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showImage(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();showImage(current+1)}});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus()});
}

const rail=document.querySelector('.project-grid'),railPrev=document.querySelector('.rail-prev'),railNext=document.querySelector('.rail-next'),workCount=document.querySelector('.work-count');
function railState(){if(!rail)return;const max=rail.scrollWidth-rail.clientWidth;railPrev.disabled=rail.scrollLeft<3;railNext.disabled=rail.scrollLeft>=max-3;const count=rail.querySelectorAll('.project:not([hidden])').length;workCount.textContent=count+' '+(count===1?'project':'projects')}
document.addEventListener('portfolio:content-updated',()=>{if(rail){const active=[...filters].find(b=>b.getAttribute('aria-pressed')==='true');applyWorkFilter(active?.dataset.filter||'all');railState()}});
if(rail){railPrev.addEventListener('click',()=>rail.scrollBy({left:-Math.max(rail.clientWidth*.68,200),behavior:'smooth'}));railNext.addEventListener('click',()=>rail.scrollBy({left:Math.max(rail.clientWidth*.68,200),behavior:'smooth'}));rail.addEventListener('scroll',railState,{passive:true});window.addEventListener('resize',railState);filters.forEach(b=>b.addEventListener('click',()=>{rail.scrollLeft=0;requestAnimationFrame(railState)}));railState()}

/* Capability links open the corresponding expertise, even from a copied deep link. */
function expandExpertise(hash){
  if(!hash||!/^#expertise-[a-z]+$/.test(hash))return;
  const target=document.getElementById(hash.slice(1));
  if(target?.matches(".expertise-list details"))target.open=true;
}
document.querySelectorAll("[data-expertise-link]").forEach(link=>{
  link.addEventListener("click",()=>expandExpertise(link.hash));
});
window.addEventListener("hashchange",()=>expandExpertise(location.hash));
// Desktop visitors can scan all six capabilities; on compact screens the cards
// start collapsed. Preserve the selected capability when following a deep link.
const aboutCards=[...document.querySelectorAll('#about .expertise-list details')];
if(aboutCards.length){
  const wideExpertise=matchMedia('(min-width: 900px)');
  const setExpertiseLayout=()=>{
    aboutCards.forEach(card=>{card.open=wideExpertise.matches});
    expandExpertise(location.hash);
  };
  setExpertiseLayout();
  wideExpertise.addEventListener('change',setExpertiseLayout);
}
expandExpertise(location.hash);
