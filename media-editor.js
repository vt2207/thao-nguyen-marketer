/* Portfolio studio — one image inventory, section-specific additions and gallery editing. */
window.PortfolioMedia=(()=>{
 const empty=()=>({images:{},gallery:null,additions:{},removed:[],coverFrames:{}});
 const clone=value=>JSON.parse(JSON.stringify(value));
 const options=()=>({fit:'original',x:null,y:null,zoom:null,size:null,align:'original',valign:'original',expand:false,frameHeight:'original',placement:'original'});
 const normalized=cfg=>({images:cfg?.images||{},gallery:cfg?.gallery??null,additions:cfg?.additions||{},removed:Array.isArray(cfg?.removed)?cfg.removed:[],coverFrames:cfg?.coverFrames||{}});
 function hasCopy(item){return !!(item?.caption?.trim()||item?.description?.trim())}
 function renderCopy(node,item,caption=item?.caption||''){
  window.PortfolioInline.render(node,caption);
  if(item?.description?.trim()){
   const desc=document.createElement('span');desc.className='media-description';window.PortfolioInline.render(desc,item.description);node.append(desc);
  }
  node.hidden=!caption.trim()&&!item?.description?.trim();
  return node;
 }
 function makeCopy(item,tag='figcaption'){
  if(!hasCopy(item))return null;
  const copy=document.createElement(tag);copy.className='media-copy';return renderCopy(copy,item);
 }
 function setCopy(item,key,value){item.imageSettings={...options(),...(item.imageSettings||{}),[key]:value}}
 const base=img=>({src:img.getAttribute('src')||'',alt:img.getAttribute('alt')||'',...options()});
 const images=new Map([...document.querySelectorAll('img[data-media-id]:not([data-media-group="Gallery"])')].map(img=>[img.dataset.mediaId,{img,settings:base(img),style:img.getAttribute('style'),section:img.dataset.mediaSection,group:img.dataset.mediaGroup,label:img.dataset.mediaLabel||img.alt}]));
 const gallery=document.querySelector('[data-media-gallery] .gallery');
 const initialGallery=new Map([...(gallery?.querySelectorAll('figure[data-gallery-id]')||[])].map(figure=>{
  const img=figure.querySelector('img'),caption=figure.querySelector('figcaption');
  return [figure.dataset.galleryId,{figure,img,style:img.getAttribute('style'),key:caption?.dataset.edit,settings:{...base(img),id:figure.dataset.galleryId,caption:caption?.textContent||'',wide:figure.classList.contains('wide')}}];
 }));
 const placements=new Map([...document.querySelectorAll('[data-media-placement]')].map(node=>[node.dataset.mediaPlacement,{label:node.dataset.mediaPlacementLabel,mode:node.dataset.mediaPlacementMode,node}]));
 const defaults=()=>[...initialGallery.values()].map(x=>clone(x.settings));
 function validUrl(v){if(!v)return false;if(/^\/?assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(v)||/^\/api\/media\?key=[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(v))return true;try{return new URL(v).protocol==='https:'}catch{return false}}
 const attr=(node,k,v)=>{if(node.getAttribute(k)!==String(v))node.setAttribute(k,String(v))};
 function setImage(img,original,setting,originalStyle){
  const val=setting||original,src=validUrl(val.src)?val.src:original.src;
  if(validUrl(src))attr(img,'src',src);else img.removeAttribute('src');
  attr(img,'alt',val.alt||'');
  if(originalStyle==null)img.removeAttribute('style');else attr(img,'style',originalStyle);
  img.toggleAttribute('data-media-custom',!!setting);
  img.classList.toggle('media-replaced',!!setting&&val.src!==original.src);
  img.classList.remove('media-sized');
  applyAlignment(img,setting||original);
  if(setting?.frameHeight&&setting.frameHeight!=='original')attr(img,'data-media-height',setting.frameHeight);else img.removeAttribute('data-media-height');
  if(!setting)return;
  if(val.fit&&val.fit!=='original')img.style.setProperty('object-fit',val.fit,'important');
  if(val.x!=null||val.y!=null)img.style.setProperty('object-position',(val.x??50)+'% '+(val.y??50)+'%','important');
  if(val.zoom!=null)img.style.setProperty('scale',String(val.zoom),'important');
  if(val.size!=null){img.classList.add('media-sized');img.style.setProperty('--media-width',val.size+'%');img.style.setProperty('width',val.size+'%','important');img.style.setProperty('max-width',val.size+'%','important')}
 }
 function applyAlignment(node,val){
  for(const [key,value] of [['align',val.align],['valign',val.valign]]){
   if(value&&value!=='original')attr(node,'data-media-'+key,value);else node.removeAttribute('data-media-'+key);
  }
 }
 function applyPlacement(node,val){
  if(!node)return;
  if(val.placement&&val.placement!=='original')attr(node,'data-media-layout',val.placement);else node.removeAttribute('data-media-layout');
 }
 // Preserve aligned frames; constrain the image itself to its original resolution.
 // Display width changes image size within the frame.
 const sampleSettings=new WeakMap();
 function sizeSample(figure,img,item){
  applyAlignment(figure,item);
  figure.toggleAttribute('data-media-expand',!!item.expand);
  if(item.frameHeight&&item.frameHeight!=='original')attr(figure,'data-media-height',item.frameHeight);else figure.removeAttribute('data-media-height');
  figure.style.setProperty('--sample-frame-width',(item.size??100)+'%');
  // Keep the original-size cap unless the owner explicitly opts into enlargement.
  img.style.removeProperty('width');img.style.removeProperty('max-width');img.classList.remove('media-sized');
  const update=()=>{
   const current=sampleSettings.get(img);if(!current||!img.naturalWidth||!img.naturalHeight)return;
   const {figure,item}=current,scale=(item.size??100)/100;
   figure.style.setProperty('--sample-display-width',Math.max(1,Math.round(img.naturalWidth*scale))+'px');
   figure.style.setProperty('--sample-display-height',Math.max(1,Math.round(img.naturalHeight*scale))+'px');

  };
  if(!sampleSettings.has(img))img.addEventListener('load',update);
  sampleSettings.set(img,{figure,item});update();
 }
 function applyGallery(config,text){
  if(!gallery)return;
  const items=config.gallery??defaults(),nodes=[];
  for(const item of items){
   const orig=initialGallery.get(item.id);
   if(!orig&&!validUrl(item.src))continue;
   let figure=orig?.figure||[...gallery.children].find(node=>node.dataset.galleryId===item.id);
   if(!figure){figure=document.createElement('figure');figure.dataset.galleryId=item.id;const link=document.createElement('a');link.target='_blank';link.rel='noopener';const img=document.createElement('img');img.loading='lazy';link.append(img);figure.append(link,document.createElement('figcaption'))}
   const img=figure.querySelector('img'),link=figure.querySelector('a'),caption=figure.querySelector('figcaption');
   setImage(img,orig?.settings||item,config.gallery==null?null:item,orig?.style);
   const src=validUrl(item.src)?item.src:orig?.settings.src;
   if(src){attr(link,'href',src);attr(link,'aria-label','Open full-size work sample: '+(item.alt||item.caption||'Image'))}
   else link.removeAttribute('href');
   renderCopy(caption,item,orig?.key?(text[orig.key]??orig.settings.caption):item.caption||'');
   figure.classList.toggle('wide',!!item.wide);sizeSample(figure,img,item);nodes.push(figure)
  }
  if(nodes.length!==gallery.children.length||nodes.some((n,i)=>n!==gallery.children[i]))gallery.replaceChildren(...nodes);
  gallery.closest('[data-media-gallery]').hidden=nodes.length===0;
 }
 function applyAdditions(config){
  for(const target of document.querySelectorAll('[data-media-placement]')){
   const key=target.dataset.mediaPlacement,mode=target.dataset.mediaPlacementMode,items=(config.additions?.[key]||[]).filter(i=>validUrl(i.src));
   const native=mode==='native-logos';
   [...target.children].filter(n=>n.classList.contains('media-added')).forEach(n=>n.remove());
   for(const item of items){
    const figure=document.createElement(native?'span':'figure');
    figure.dataset.addedMediaId=item.id;
    figure.className=native?'brand-item media-added media-added-native':'media-added '+(item.kind==='logo'?'media-added-logo':'media-added-picture')+(item.wide?' media-added-wide':'');
    const img=document.createElement('img');img.loading='lazy';img.decoding='async';
    setImage(img,{src:item.src,alt:item.alt,...options()},item,null);
    applyAlignment(figure,item);
   if(native){if(item.alt)figure.title=item.alt;figure.append(img);const copy=makeCopy(item,'span');if(copy){figure.classList.add('media-has-copy');figure.append(copy)}}
    else{
     const a=document.createElement('a');a.href=item.src;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','View full-size image: '+(item.alt||item.caption||'Portfolio image'));a.append(img);figure.append(a);
     const copy=makeCopy(item);if(copy)figure.append(copy);
    }
    target.append(figure);if(!native&&item.kind==='image')sizeSample(figure,img,item)
   }
   if(!native)target.hidden=!items.length;
  }
 }
 function removalTarget(img){
  return img.closest('.hero-portrait,.brand-item,.software-logo,.browser-mock,.phone-mock')||img;
 }
 const coverTypes=[['beko','Beko Europe'],['mac','Estée Lauder'],['amore','Amore Pacific'],['ghn','GHN Express'],['independent','Independent projects']];
 function coverType(cover){return coverTypes.find(([id])=>cover?.classList.contains('cover-'+id))}
 function apply(cfg,text,sections=[]){
  const config=normalized(cfg);
  const removed=new Set(config.removed);
  document.querySelectorAll('[data-static-media-caption]').forEach(node=>node.remove());
  document.querySelectorAll('.media-static-has-copy').forEach(node=>node.classList.remove('media-static-has-copy'));
  for(const [id,original] of images){
   setImage(original.img,original.settings,config.images?.[id],original.style);
   removalTarget(original.img).toggleAttribute('data-media-removed',removed.has(id));
   if(id.startsWith('portrait-'))applyPlacement(original.img.closest('.hero-profile'),config.images[id]||original.settings);
   if(!removed.has(id)&&hasCopy(config.images[id])){
    const img=original.img,copy=makeCopy(config.images[id],'span');copy.dataset.staticMediaCaption=id;
    const project=img.closest('.project'),brand=img.closest('.brand-item'),portrait=img.closest('.hero-portrait'),tool=img.closest('li');
    if(project){(project.querySelector('.project-info > div')||project.querySelector('.project-info')||project).append(copy)}
    else if(brand){brand.classList.add('media-static-has-copy');brand.append(copy)}
    else if(portrait){portrait.append(copy)}
    else if(tool){tool.classList.add('media-static-has-copy');tool.append(copy)}
    else removalTarget(img).after(copy);
   }
  }
  // Collapse empty cover frames, but keep GHN's impact text and all project links.
  for(const cover of document.querySelectorAll('.project-visual:not(.entry-project-visual)')){
   const visible=[...cover.querySelectorAll('img[data-media-id]')].filter(img=>!removalTarget(img).hasAttribute('data-media-removed'));
   const hasImages=cover.querySelector('img[data-media-id]');
   cover.toggleAttribute('data-media-removed',!!hasImages&&!visible.length&&!cover.matches('.cover-ghn'));
   cover.classList.toggle('media-single-cover',!!hasImages&&visible.length===1);
   const type=coverType(cover);
   if(type){
    const mode=config.coverFrames[type[0]]||(type[0]==='ghn'&&!visible.some(img=>img.classList.contains('media-replaced'))?'metric':'bleed');
    attr(cover,'data-cover-frame',mode);
    if(mode==='bleed'||mode==='contain'){
     for(const img of visible){
      for(const key of ['width','height','max-width','max-height'])img.style.setProperty(key,'100%','important');
      img.style.setProperty('object-fit',mode==='bleed'?'cover':'contain','important');
      if(mode==='contain')img.style.setProperty('scale','1','important');
     }
    }
   }
  }
  for(const sec of sections){const img=document.getElementById('custom-image-'+sec.id);if(img&&sec.imageSettings){setImage(img,{src:sec.image,alt:sec.imageAlt,...options()},{src:sec.image,alt:sec.imageAlt,...sec.imageSettings},null);applyPlacement(img.closest('.custom-section'),sec.imageSettings)}}
  applyGallery(config,text);applyAdditions(config);
 }
 function styleEntryImage(el,item){
  const img=el.querySelector('img');if(!img||!item.imageSettings)return;
  const original={src:item.image,alt:img.alt,...options()};
  setImage(img,original,{...original,...item.imageSettings},img.getAttribute('style'));
  applyAlignment(el,item.imageSettings);applyPlacement(el,item.imageSettings);
  const copy=makeCopy(item.imageSettings,'span');if(!copy)return;
  if(el.matches('.entry-brand')){el.classList.add('media-has-copy');el.append(copy)}
  else if(el.matches('li')){el.classList.add('media-has-copy');el.append(copy)}
  else if(el.matches('.entry-project')){(el.querySelector('.project-info > div')||el).append(copy)}
  else if(el.matches('.entry-content-block')){
   const figure=document.createElement('figure');figure.className='entry-media-figure';img.before(figure);figure.append(img,copy);
  }else (el.querySelector('.entry-card-copy')||el.querySelector('div')||el).append(copy);
 }
 function validate(config){
  if(Object.values(config.images||{}).some(x=>!validUrl(x.src)))return 'Enter a valid image URL or upload a file for every replacement.';
  if(config.gallery?.some(x=>!validUrl(x.src)))return 'Please upload an image or enter a valid HTTPS image URL for every gallery item.';
  if(Object.values(config.additions||{}).flat().some(x=>!validUrl(x.src)))return 'Please upload a file or enter a valid HTTPS URL for each new section image.';
  return '';
 }
 function render(container,api){
  const {make,smallButton,inputField,draft,notify,refresh,upload,setCaption,getCaption}=api;
  const config=draft.media;config.additions||={};config.removed||=[];config.coverFrames||={};
  const note=make('p',{class:'media-intro'},'Upload original-resolution images whenever possible. PNG is best for dashboards, text and screenshots; JPG or WebP works well for photographs. Each image shows its source pixel dimensions. Open an image to add a visible caption and description, or adjust its size, alignment, frame and crop. Move flexible images to a different section or reorder them. Removed originals can be restored; changes go live only when you save.');
  container.append(note);
  // Page sections always appear, even if they contain no original images.
  const groups=[...placements].map(([key,{label,mode}])=>({key,label,mode}));
  if(gallery){
   const i=groups.findIndex(g=>g.key==='results');groups.splice(i>=0?i+1:groups.length,0,{key:'gallery',label:'Work samples & gallery',mode:'gallery'});
  }
  for(const sec of draft.sections)groups.push({key:'custom-'+sec.id,label:sec.title||'New custom section',mode:'custom',custom:sec});
  if(!groups.some(g=>g.key===api.group.value)&&api.group.value!=='all')api.group.value='all';
  const entryImages=[];
  const entryPlacements={opening:'portrait',intro:'intro',brands:'brands',projects:'work',education:'education',certificates:'certificates',context:'context',strategy:'strategy',campaign:'campaign',initiatives:'campaign','tools-analytics':'tools','tools-optimisation':'tools','platforms-web':'tools','platforms-marketing':'tools','tools-delivery':'tools','tools-creative':'tools'};
  for(const def of window.PortfolioEntries.collections){
   const key=entryPlacements[def.id];
   if(!key||!groups.some(g=>g.key===key))continue;
   for(const item of draft.entries[def.id]||[])if(item.image)entryImages.push({key,def,item});
  }
  const total=images.size-config.removed.filter(id=>images.has(id)).length+(config.gallery??defaults()).length+Object.values(config.additions).flat().length+draft.sections.filter(s=>s.kind==='image'&&s.image).length+entryImages.length;
  const searchArea=make('div',{class:'media-search'});
  const selectOptions=[{value:'all',label:'All sections · '+total+' images'},...groups.map(g=>({value:g.key,label:g.label}))];
  inputField(searchArea,'Show section',api.group.value,v=>{api.group.value=v;refresh()},{options:selectOptions});
  const list=make('div',{class:'media-list'}),search=inputField(searchArea,'Find an image','',v=>filter(v),{placeholder:'Search by brand, section or caption'});
  container.append(searchArea,list);
  function filter(value){
   const q=value.trim().toLowerCase();let matches=0;
   list.querySelectorAll('.media-section-group').forEach(section=>{
    const groupMatch=section.dataset.sectionLabel.toLowerCase().includes(q);
    const cards=[...section.querySelectorAll('.media-box')];
    cards.forEach(card=>{card.hidden=!!q&&!groupMatch&&!card.dataset.search.toLowerCase().includes(q);if(!card.hidden)matches++});
    section.hidden=!!q&&!groupMatch&&cards.every(card=>card.hidden);
   });
   noMatch.hidden=!q||matches>0||[...list.querySelectorAll('.media-section-group')].some(g=>!g.hidden);
  }
  const noMatch=make('p',{class:'editor-empty',hidden:true},'No matching images. Try a section name or clear your search.');
  const change=()=>notify();
  function rerender(id){refresh();if(id)requestAnimationFrame(()=>document.querySelector('[data-editor-media-id="'+id+'"]')?.scrollIntoView({block:'nearest'}))}
  const alignmentOptions=[{value:'original',label:'Keep original'},{value:'left',label:'Left'},{value:'center',label:'Centre'},{value:'right',label:'Right'}];
 const verticalOptions=[{value:'original',label:'Keep original'},{value:'top',label:'Top'},{value:'center',label:'Middle'},{value:'bottom',label:'Bottom'}];
 const placementOptions=[{value:'original',label:'Original layout'},{value:'left',label:'Image on the left'},{value:'right',label:'Image on the right'},{value:'above',label:'Image above text'},{value:'below',label:'Image below text'}];
 function boxFor(parent,{label,id,item,original,update,reset,actions=[],styleKind='existing',captionKey,isNative=false,labelHint,moveSection,placementChoices}){
   const isGallery=styleKind==='gallery',isAdded=styleKind==='added',isCustom=styleKind==='custom',sample=isGallery||isAdded&&!isNative&&item.kind==='image';
   const box=make('details',{class:'media-box','data-editor-media-id':id,'data-search':[label,item.alt,item.caption,item.description,item.src].filter(Boolean).join(' ')});
   const summary=make('summary',{class:'media-summary'}),thumb=make('img',{class:'media-thumb',alt:'',loading:'lazy'}),title=make('div',{class:'media-title'});
   const pixels=make('small',{class:'media-resolution','aria-live':'polite'});
   function showResolution(){if(!thumb.naturalWidth||!thumb.naturalHeight){pixels.textContent='';return}const w=thumb.naturalWidth,h=thumb.naturalHeight,small=(isGallery||isAdded&&!isNative&&item.kind!=='logo')&&Math.max(w,h)<900;pixels.textContent=w+' × '+h+' px'+(small?' · small source — upload original for finer detail':'');pixels.classList.toggle('resolution-small',small)}
   thumb.addEventListener('load',showResolution);thumb.addEventListener('error',()=>{pixels.textContent='Image unavailable'});
   function updateThumb(value){if(validUrl(value.src)){if(thumb.getAttribute('src')!==value.src){pixels.textContent='Reading dimensions…';thumb.src=value.src}thumb.hidden=false;if(thumb.complete)showResolution()}else{thumb.removeAttribute('src');thumb.hidden=true;pixels.textContent=''}}
   updateThumb(item);
   title.append(make('strong',{},label),make('small',{},labelHint||(isGallery?'Work sample':isAdded?'Added image':isCustom?'Custom section image':original&&item.src!==original.src?'Replacement image':'Image settings')));
   title.append(pixels);summary.append(thumb,title,make('span',{class:'media-chevron','aria-hidden':'true'},'＋'));box.append(summary);
   if(api.open.value.has(id))box.open=true;
   box.addEventListener('toggle',()=>{if(box.open)api.open.value.add(id);else api.open.value.delete(id)});
   const body=make('div',{class:'media-controls'}),stage=make('div',{class:'media-stage'}),previewImage=make('img',{alt:'Image size and crop preview'});stage.append(previewImage);body.append(stage);
   function updateStage(value){if(validUrl(value.src)){if(previewImage.getAttribute('src')!==value.src)previewImage.src=value.src;previewImage.hidden=false}else{previewImage.removeAttribute('src');previewImage.hidden=true}previewImage.style.objectFit=value.fit==='cover'?'cover':'contain';previewImage.style.objectPosition=(value.x??50)+'% '+(value.y??50)+'%';previewImage.style.scale=String(value.zoom??1);previewImage.style.width=(value.size??100)+'%';stage.style.justifyContent=({left:'flex-start',center:'center',right:'flex-end'})[value.align]||'center';stage.style.alignItems=({top:'flex-start',center:'center',bottom:'flex-end'})[value.valign]||'center';stage.style.height=value.frameHeight==='large'?'240px':value.frameHeight==='natural'?'280px':'170px';previewImage.style.height=value.valign&&value.valign!=='original'?'auto':'100%';previewImage.style.maxHeight='100%'}
   updateStage(item);
   const set=(key,value)=>{item={...item,[key]:value};update(item);updateThumb(item);updateStage(item);box.dataset.search=[label,item.alt,item.caption,item.description,item.src].filter(Boolean).join(' ');change()};
   const uploadRow=make('div',{class:'editor-field'}),uploadLabel=make('label',{},'Upload image (JPG, PNG, WebP or GIF · 8 MB max)'),picker=make('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif','aria-label':'Upload image for '+label});uploadRow.append(uploadLabel,picker);body.append(uploadRow);
   const source=inputField(body,'Image URL or portfolio asset',item.src,v=>set('src',v),{max:1200,placeholder:'https://… or upload a file'});
   picker.addEventListener('change',async()=>{const file=picker.files?.[0];if(!file)return;picker.disabled=true;try{const url=await upload(file);if(!url)return;source.value=url;set('src',url)}finally{picker.disabled=false;picker.value=''}});
   if(styleKind!=='entry')inputField(body,'Image description (alt text)',item.alt,v=>set('alt',v),{max:300,placeholder:'Describe the image or name the brand'});
   body.append(make('h4',{class:'media-layout-heading'},'Visible image text'));
   inputField(body,'Image caption / title',captionKey?getCaption(captionKey,original?.caption||''):item.caption||'',v=>{if(captionKey){setCaption(captionKey,v);change()}else set('caption',v)},{max:600,multiline:true,rows:2,inline:true,placeholder:'e.g. Mamonde — KOL & KOC Activation'});
   inputField(body,'Image description (optional)',item.description||'',v=>set('description',v),{max:1200,multiline:true,rows:3,inline:true,placeholder:'Explain the campaign, your contribution or the business objective.'});
   body.append(make('p',{class:'media-layout-hint'},'This text is visible on the portfolio. Leave either field empty to hide it.'));
   if(isAdded&&!isNative)inputField(body,'Image type',item.kind,v=>{set('kind',v);rerender(id)},{options:[{value:'image',label:'Picture / visual'},{value:'logo',label:'Logo'}]});
   body.append(make('h4',{class:'media-layout-heading'},'Placement & size'));
   inputField(body,'Horizontal alignment',item.align||'original',v=>set('align',v),{options:alignmentOptions});
   inputField(body,'Vertical alignment',item.valign||'original',v=>set('valign',v),{options:verticalOptions});
   if(placementChoices)inputField(body,'Image placement',item.placement||'original',v=>set('placement',v),{options:placementChoices});
   if(sample||isCustom||styleKind==='entry'&&placementChoices){
    if(sample)inputField(body,'Image enlargement',item.expand?'frame':'native',v=>set('expand',v==='frame'),{options:[{value:'native',label:'Keep original pixel size (no upscaling)'},{value:'frame',label:'Expand to available frame width'}]});
    inputField(body,'Maximum frame height',item.frameHeight||'original',v=>set('frameHeight',v),{options:[{value:'original',label:'Standard height'},{value:'large',label:'Large — up to 780 px'},{value:'natural',label:'Natural height — no height limit'}]});
    if(sample)body.append(make('p',{class:'media-layout-hint'},'For a large dashboard or long screenshot, choose full width, natural height and Expand to available frame width. Small images may look softer when enlarged.'));
   }
   inputField(body,'Image fit',item.fit,v=>set('fit',v),{options:[{value:'original',label:'Keep original layout'},{value:'contain',label:'Contain — show entire image'},{value:'cover',label:'Cover — fill the frame'}]});
   const crops=make('div',{class:'media-crop'});
   function range(label,key,min,max,step,def,suffix=''){
    const field=make('div',{class:'editor-field'}),out=make('span',{class:'media-value'},String(item[key]??def)+suffix),control=make('input',{type:'range',min,max,step,'aria-label':label});control.value=String(item[key]??def);const lab=make('label',{},label+' ');lab.append(out);
    control.addEventListener('input',()=>{out.textContent=control.value+suffix;set(key,Number(control.value))});field.append(lab,control);crops.append(field)
   }
   range('Display size','size',25,100,5,100,'%');range('Crop position — horizontal','x',0,100,1,50,'%');range('Crop position — vertical','y',0,100,1,50,'%');range('Crop zoom','zoom',1,2,.05,1,'×');body.append(crops);
   body.append(smallButton('Reset position, size & crop',()=>{item={...item,...options()};update(item);change();rerender(id)}));
   if(isGallery||isAdded&&!isNative){
    inputField(body,'Image layout',item.wide?'wide':'normal',v=>set('wide',v==='wide'),{options:[{value:'normal',label:'Standard — half-width tile'},{value:'wide',label:'Wide — full-width tile'}]});
   }
   if(moveSection){
    const choices=groups.filter(g=>g.key!==moveSection.from&&(g.mode!=='native-logos'||item.kind==='logo')).map(g=>({value:g.key,label:g.label}));
    if(choices.length){
     const row=make('div',{class:'media-move-row'});const select=inputField(row,'Move image to section','',()=>{},{options:[{value:'',label:'Choose a destination'},...choices]});
     row.append(smallButton('Move image',()=>{if(!select.value){api.status('Choose a destination section first.');return}moveSection.run(select.value,item)}));body.append(row);
    }
   }
   const controls=make('div',{class:'media-actions'});controls.append(...actions);
   if(reset)controls.append(smallButton('Restore original',()=>{reset();change();rerender(id)}));
   if(controls.children.length)body.append(controls);box.append(body);parent.append(box);
  }
  // Removed originals stay visible in the editor, but not in the public layout.
  function removedCard(parent,{label,id,src,restore}){
   const card=make('div',{class:'media-box media-removed-card','data-editor-media-id':id,'data-search':label+' removed '+src});
   const thumb=make('img',{class:'media-thumb',alt:'',loading:'lazy'});if(validUrl(src))thumb.src=src;
   const title=make('div',{class:'media-title'});title.append(make('strong',{},label),make('small',{},'Removed · hidden from portfolio'));
   card.append(thumb,title,smallButton('Restore image',()=>{if(restore()===false)return;change();rerender(id)}));parent.append(card);
  }
  function entryControls(group,parent){
   for(const {key,def,item} of entryImages){
    if(key!==group.key)continue;
    const label=window.PortfolioInline.plain(item.title)||def.singular;
    const id='entry-image-'+item.id;
    boxFor(parent,{label,id,item:{...options(),...(item.imageSettings||{}),src:item.image,alt:label},styleKind:'entry',labelHint:'Image attached to a section entry',placementChoices:def.kind==='block'?placementOptions:undefined,update:v=>{const {src,alt,...style}=v;item.image=src;item.imageSettings=style},actions:[smallButton('Remove image',()=>{item.image='';delete item.imageSettings;change();refresh()},'danger')]});
   }
  }
  function transferImage(from,to,item,removeSource){
   if(!validUrl(item.src)){api.status('Add a valid image before moving it.');return}
   const targetGroup=groups.find(g=>g.key===to);if(!targetGroup||to===from)return;
   const galleryTarget=to==='gallery';
   const destination=galleryTarget?(config.gallery??defaults()):(config.additions[to]||[]);
   const totalAdded=Object.values(config.additions).flat().length;
   if(destination.length>=(galleryTarget?30:20)||(!galleryTarget&&from==='gallery'&&totalAdded>=100)){api.status('This destination is full. Remove another image before moving.');return}
   const id=item.id?.startsWith('new-')?item.id:'new-'+crypto.randomUUID();
   const moved={...clone(item),id,caption:item.caption||'',wide:!!item.wide,kind:targetGroup.mode==='native-logos'?'logo':item.kind||'image'};
   if(galleryTarget){const {kind,...sample}=moved;if(config.gallery===null)config.gallery=defaults();config.gallery.push(sample)}
   else (config.additions[to]||=[]).push(moved);
   removeSource();api.group.value=to;api.open.value.add(id);change();rerender(id)
  }
  function addedControls(group,parent){
   const key=group.key,native=group.mode==='native-logos';const all=config.additions[key]||[];
   const add=smallButton(native?'Add logo':'Add image',()=>{
    if(all.length>=20||Object.values(config.additions).flat().length>=100){api.status('Up to 20 added images per section and 100 per page.');return}
    const id='new-'+crypto.randomUUID();(config.additions[key]||=[]).push({id,src:'',alt:'',...options(),fit:'contain',caption:'',wide:false,kind:native||key==='tools'?'logo':'image'});
    api.open.value.add(id);change();rerender(id);
   },'primary');
   parent.querySelector('.media-group-head').append(add);
   // Entries are displayed alongside the original image slots, not in a separate tab.
   all.forEach((item,index)=>{
    const move=direction=>{const arr=config.additions[key];if(index+direction<0||index+direction>=arr.length)return;[arr[index],arr[index+direction]]=[arr[index+direction],arr[index]];change();rerender(item.id)};
    const up=smallButton('Move up',()=>move(-1)),down=smallButton('Move down',()=>move(1));up.disabled=index===0;down.disabled=index===all.length-1;
    boxFor(parent,{label:item.alt||item.caption||('New '+(item.kind==='logo'?'logo':'image')),id:item.id,item:{...options(),...clone(item)},update:v=>{config.additions[key][index]=v},actions:[up,down,smallButton('Remove image',()=>{config.additions[key].splice(index,1);if(!config.additions[key].length)delete config.additions[key];change();refresh()},'danger')],styleKind:'added',isNative:native,moveSection:{from:key,run:(to,value)=>transferImage(key,to,value,()=>{config.additions[key].splice(index,1);if(!config.additions[key].length)delete config.additions[key]})}})
   });
  }
  function galleryControls(parent){
   const materialize=()=>{if(config.gallery===null)config.gallery=defaults();return config.gallery};
   const items=config.gallery??defaults();
   parent.querySelector('.media-group-head').append(smallButton('Add work sample',()=>{if(items.length>=30){api.status('You can add up to 30 work samples.');return}const id='new-'+crypto.randomUUID();materialize().push({id,src:'',alt:'',...options(),fit:'contain',caption:'',wide:false});api.open.value.add(id);change();rerender(id)},'primary'));
   const controls=make('div',{class:'media-gallery-actions'});controls.append(smallButton('Restore original gallery',()=>{if(!confirm('Restore the original gallery images and their order?'))return;config.gallery=null;change();refresh()}));parent.append(controls);
   if(!items.length)parent.append(make('p',{class:'editor-empty'},'This project has no work samples yet.'));
   items.forEach((item,index)=>{
    const original=initialGallery.get(item.id)?.settings;
    const move=direction=>{const current=materialize();if(index+direction<0||index+direction>=current.length)return;[current[index],current[index+direction]]=[current[index+direction],current[index]];change();rerender(item.id)};
    const up=smallButton('Move up',()=>move(-1)),down=smallButton('Move down',()=>move(1));up.disabled=index===0;down.disabled=index===items.length-1;
    boxFor(parent,{label:item.alt||item.caption||original?.caption||'New work sample',id:item.id,item:{...options(),...clone(item)},original,update:v=>{materialize()[index]=v},reset:original?()=>{materialize()[index]=clone(original);const orig=initialGallery.get(item.id);if(orig?.key)setCaption(orig.key,orig.settings.caption)}:null,actions:[up,down,smallButton('Remove image',()=>{materialize().splice(index,1);change();refresh()},'danger')],styleKind:'gallery',captionKey:initialGallery.get(item.id)?.key,labelHint:'Work sample '+(index+1)+' of '+items.length,moveSection:{from:'gallery',run:(to,value)=>transferImage('gallery',to,{...value,caption:initialGallery.get(item.id)?.key?getCaption(initialGallery.get(item.id).key,value.caption):value.caption},()=>materialize().splice(index,1))}})
   });
   for(const [id,original] of initialGallery){
    if(items.some(item=>item.id===id))continue;
    removedCard(parent,{label:original.settings.alt||original.settings.caption||'Work sample',id,src:original.settings.src,restore:()=>{
     if(items.length>=30){api.status('Remove another work sample before restoring this one.');return false}
     materialize().push(clone(original.settings));
    }});
   }
  }
  function staticControls(group,parent){
   const frameControls=new Set();
   for(const [id,orig] of images){
    if(orig.section!==group.key)continue;
    const type=coverType(orig.img.closest('.project-visual'));
    if(type&&!frameControls.has(type[0])){
     frameControls.add(type[0]);
     const frame=make('div',{class:'cover-frame-controls'});
     inputField(frame,type[1]+' cover framing',config.coverFrames[type[0]]||'auto',v=>{if(v==='auto')delete config.coverFrames[type[0]];else config.coverFrames[type[0]]=v;change()},{options:[{value:'auto',label:'Automatic (recommended)'},{value:'bleed',label:'Full bleed — fill entire cover'},{value:'contain',label:'Contain — show entire image'},{value:'framed',label:'Framed — original layout'}]});
     frame.append(make('small',{},'Applies to the entire project cover. Full bleed and Contain keep the cover aligned with adjacent cards; Full bleed may crop the image.'));
     parent.append(frame);
    }
    const label=orig.img.closest('li')?.querySelector('.tool-name')?.textContent?.trim()||orig.label;
    const current=config.images[id]||{...orig.settings,src:orig.img.getAttribute('src')||orig.settings.src};
    const item={...options(),...clone(current)};
    if(config.removed.includes(id)){
     removedCard(parent,{label,id,src:item.src,restore:()=>{config.removed=config.removed.filter(value=>value!==id)}});
     continue;
    }
    boxFor(parent,{label,id,item,original:orig.settings,placementChoices:id.startsWith('portrait-')?placementOptions.slice(0,3):undefined,actions:[smallButton('Remove image',()=>{config.removed.push(id);change();refresh()},'danger')],update:v=>{if(JSON.stringify(v)===JSON.stringify(orig.settings))delete config.images[id];else config.images[id]=v},reset:()=>{delete config.images[id]}})
   }
  }
  function customControls(group,parent){
   const sec=group.custom;
   if(sec.kind==='image'&&sec.image){
    const item={src:sec.image,alt:sec.imageAlt,...options(),...(sec.imageSettings||{})};
    boxFor(parent,{label:sec.imageAlt||sec.title||'Custom section image',id:'custom-image-'+sec.id,item,styleKind:'custom',placementChoices:placementOptions,update:v=>{const {src,alt,...style}=v;sec.image=src;sec.imageAlt=alt;sec.imageSettings=style},actions:[smallButton('Remove image',()=>{sec.image='';sec.imageAlt='';delete sec.imageSettings;change();refresh()},'danger')]});
   }
  }
  for(const group of groups){
   if(api.group.value!=='all'&&api.group.value!==group.key)continue;
   const parent=make('section',{class:'media-section-group','data-section-label':group.label});
   const head=make('div',{class:'media-group-head'});head.append(make('h3',{},group.label));parent.append(head);list.append(parent);
   if(group.mode==='gallery'){galleryControls(parent);head.querySelector('h3').append(make('span',{class:'media-group-count'},' '+parent.querySelectorAll('.media-box').length));continue}
   if(group.mode==='custom')customControls(group,parent);else staticControls(group,parent);
   addedControls(group,parent);entryControls(group,parent);
   if(!parent.querySelector('.media-box'))parent.append(make('p',{class:'media-group-empty'},'No images yet. Add a picture or logo here.'));
   else head.querySelector('h3').append(make('span',{class:'media-group-count'},' '+parent.querySelectorAll('.media-box').length));
  }
  list.append(noMatch);
 }
 return {empty,normalized,clone,apply,validate,render,validUrl,styleEntryImage,makeCopy,setCopy};
})();
