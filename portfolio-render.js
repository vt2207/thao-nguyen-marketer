/* Standalone portfolio renderer — no backend or authentication required. */
(()=> {
 const page=document.body.dataset.page;
 if(!page)return;
 const button=document.querySelector('.edit-toggle');
 const editable=[...document.querySelectorAll('[data-edit]')];
 const inline=window.PortfolioInline;
 const formatEligible=e=>e.hasAttribute('data-edit-format')||(e.tagName==='P'&&!e.matches('.eyebrow,.case-caption,.muted')&&!e.closest('.brand-item,.impact-item,.case-role,.case-next'));
 const emphasisEligible=e=>!e.matches('strong')||!e.closest('.impact-item,.feature-result,.custom-metric');
 const originals=new Map(editable.map(e=>{
  const defaultFormat=e.dataset.editFormat==='bullets'?'bullets':'paragraphs';
  const text=defaultFormat==='bullets'?Array.from(e.querySelectorAll('.portfolio-bullets>li'),li=>inline.sourceText(li).trim()).join('\n'):inline.sourceText(e).trim();
  return [e.dataset.edit,{text,html:e.innerHTML,element:e,formatSupported:formatEligible(e),defaultFormat,formatted:null}];
 }));
 const slots=[...document.querySelectorAll('[data-slot]')];
 const names={'after-hero':'After introduction','after-impact':'After career highlights','after-brands':'After brands & organisations','after-work':'After selected work','after-expertise':'After about & expertise','after-tools':'After tools & platforms','after-platforms':'After toolkit (legacy placement)','after-experience':'After experience','after-approach':'After how I deliver','after-education':'After education','after-certificates':'After certificates','after-recommendations':'After recommendations','before-contact':'Before contact','after-intro':'After project introduction','after-results':'After project results','after-story':'After project story','after-gallery':'After work samples'};
 const slotOptions=slots.map(e=>({value:e.dataset.slot,label:names[e.dataset.slot]||e.dataset.slot}));
 const mediaAssets=['trissie-graduation.jpg','mac-lipsticks.jpg','mac-collection.jpg','mac-wanderlust.jpg','mac-social-1.png','mac-social-2.png','laneige-cushion.jpg','laneige-launch.png','laneige-social.png','laneige-influencers.jpg','whirlpool-web.png','whirlpool-mobile.png','dashboard-traffic.png','dashboard-markets.png','ghn-logo.jpg','world-marketing-day.jpg','indigi-nft.png','event-webinar.jpg'];
 const media=window.PortfolioMedia,mediaGroup={value:'all'},mediaOpen={value:new Set()},entries=window.PortfolioEntries,entryGroup={value:new URLSearchParams(location.search).get('group')||''};
 let saved={text:{},formats:{},sections:{},media:{},entries:{}},revision=0,canEdit=false,draft=null,dialog=null,activeTab='text',busy=false,uploading=false;
 const savedMedia=()=>media.normalized(saved.media?.[page]);
 const savedEntries=()=>entries.normalize(saved.entries?.[page]);
 function make(tag,props={},content){const n=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(v===undefined||v===null)continue;if(k==='class')n.className=v;else if(k==='disabled')n.disabled=Boolean(v);else n.setAttribute(k,String(v))}if(content!==undefined)n.textContent=String(content);return n}
 function rich(tag,props,value){return inline.render(make(tag,props),value)}
 function toast(message){const old=document.querySelector('.editor-toast');old?.remove();const n=make('div',{class:'editor-toast',role:'status'},message);document.body.append(n);setTimeout(()=>n.remove(),5500)}
 function urlFor(value,image=false){if(!value)return '';if(image&&media.validUrl(value))return value;if(!image&&(/^(?:\/)?(?:index\.html|case-(?:beko|mac|amore|ghn|independent)\.html)(?:#[a-z0-9-]+)?$/.test(value)||/^#[a-z0-9-]+$/.test(value)))return value;try{const u=new URL(value);if(u.protocol==='https:'||(!image&&u.protocol==='mailto:'))return value}catch{}return ''}
 // Build lists with real, safe DOM elements: authored text is never interpreted as HTML.
 const bulletPrefix=/^\s*(?:[•●◦▪‣]\s*|[-*–—]\s+)/;
 function renderBody(target,value,format){
  target.replaceChildren();
  const lines=String(value||'').split(/\r?\n/);
  if(format==='bullets'){
   const list=make('ul',{class:'portfolio-bullets',role:'list'});
   for(const line of lines){const item=line.trim().replace(bulletPrefix,'').trim();if(item)list.append(rich('li',{},item))}
   if(list.children.length)target.append(list);
  }else if(format==='mixed'){
   let list=null,paragraph=[];
   const flush=()=>{if(paragraph.length){target.append(rich('p',{class:'portfolio-paragraph'},paragraph.join('\n')));paragraph=[]}};
   for(const line of lines){
    if(bulletPrefix.test(line)){flush();if(!list){list=make('ul',{class:'portfolio-bullets',role:'list'});target.append(list)}const item=line.replace(bulletPrefix,'').trim();if(item)list.append(rich('li',{},item))}
    else if(!line.trim()){flush();list=null}
    else{list=null;paragraph.push(line.trim())}
   }
   flush();
  }else target.append(rich('p',{class:'portfolio-paragraph'},value));
 }
 function applyText(text,formats){
  for(const [key,orig] of originals){
   const {html,element}=orig,edited=Object.prototype.hasOwnProperty.call(text,key),value=edited?text[key]:orig.text;
   const format=orig.formatSupported?(formats[key]||orig.defaultFormat):null;
   if(format==='bullets'||format==='mixed'||(orig.formatSupported&&orig.defaultFormat!=='paragraphs')){
    if(!orig.formatted){const block=make('div');for(const attribute of element.attributes)block.setAttribute(attribute.name,attribute.value);block.classList.add('portfolio-formatted');orig.formatted=block}
    const block=orig.formatted;
    if(!block.isConnected&&element.isConnected)element.replaceWith(block);
    if(orig.renderedText!==value||orig.renderedFormat!==format){renderBody(block,value,format);orig.renderedText=value;orig.renderedFormat=format}
   }else{
    if(orig.formatted?.isConnected)orig.formatted.replaceWith(element);
    if(edited){if(emphasisEligible(element))inline.render(element,value);else if(element.textContent!==value||element.children.length)element.textContent=value}
    else if(element.innerHTML!==html)element.innerHTML=html;
    if(orig.formatSupported)element.classList.toggle('portfolio-paragraph-edited',edited&&value.includes('\n'));
   }
  }
 }
 function renderCustom(sections){
  for(const slot of slots)slot.replaceChildren();
  for(const section of sections||[]){
   const target=slots.find(s=>s.dataset.slot===section.slot);if(!target||(!section.title?.trim()&&!section.body?.trim()&&!section.metric?.trim()))continue;
   const block=make('section',{class:'custom-section kind-'+(['text','image','highlight'].includes(section.kind)?section.kind:'text'),id:'section-'+section.id});
   const inner=make('div');if(section.eyebrow)inner.append(rich('p',{class:'eyebrow rust'},section.eyebrow));if(section.title)inner.append(rich('h2',{},section.title));if(section.body){if(section.bodyFormat){const formatted=make('div',{class:'portfolio-formatted'});renderBody(formatted,section.body,section.bodyFormat);inner.append(formatted)}else inner.append(rich('p',{},section.body))}
   const href=urlFor(section.linkUrl);if(href&&section.linkLabel)inner.append(rich('a',{class:'btn outline',href},section.linkLabel));block.append(inner);
   if(section.kind==='image'&&urlFor(section.image,true)){
    const picture=make('img',{id:'custom-image-'+section.id,class:'custom-image',src:urlFor(section.image,true),alt:section.imageAlt||inline.plain(section.title)||'Portfolio image',loading:'lazy'}),copy=media.makeCopy(section.imageSettings);
    if(copy){const figure=make('figure',{class:'custom-media-figure'});figure.append(picture,copy);block.append(figure)}else block.append(picture);
   }
   if(section.kind==='highlight'&&section.metric){const m=make('div',{class:'custom-metric'});m.append(make('strong',{},section.metric),rich('span',{},section.metricLabel||''));block.append(m)}
   block.append(make('div',{class:'section-media-placement','data-media-placement':'custom-'+section.id,'data-media-placement-label':section.title||'Custom section','data-media-placement-mode':'pictures',hidden:true}));target.append(block);
  }
 }
 function merged(){const text={...saved.text};if(draft)for(const [key,value] of Object.entries(draft.changes)){if(value===null)delete text[key];else text[key]=value}return text}
 function mergedFormats(){const formats={...(saved.formats||{})};if(draft)for(const [key,value] of Object.entries(draft.formatChanges)){if(value===null)delete formats[key];else formats[key]=value}return formats}
 function preview(){document.dispatchEvent(new CustomEvent("portfolio:content-before-update"));applyText(merged(),mergedFormats());renderCustom(draft?draft.sections:(saved.sections[page]||[]));entries.apply(draft?draft.entries:savedEntries());media.apply(draft?draft.media:savedMedia(),merged(),draft?draft.sections:(saved.sections[page]||[]));document.dispatchEvent(new CustomEvent("portfolio:content-updated",{detail:{draft:!!draft}}))}

 function loadSnapshot(){
  saved=window.PortfolioSnapshot||saved;
  try{preview()}finally{document.documentElement.removeAttribute('data-project-covers-loading')}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadSnapshot,{once:true});
 else loadSnapshot();
})();
