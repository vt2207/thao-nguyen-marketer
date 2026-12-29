/* Repeatable, owner-editable entries inside native portfolio collections.
   Every entry uses textContent or validated links; original cards stay intact. */
window.PortfolioEntries=(()=>{
 const page=document.body.dataset.page;
 const defs=[
  {id:'certificates',label:'Professional development · Certificates',group:'Professional certificates',singular:'certificate',selector:'#certificates .credential-grid',kind:'credential',icon:'check',fields:[['title','Certificate / qualification','e.g. Google Analytics Certification',180,true],['subtitle','Issuing organisation','e.g. Google',180,true],['date','Completion date','e.g. Dec 2026',90],['detail','Additional detail (optional)','e.g. Credential ID or level',300],['link','Credential link (optional)','https://…',1200],['image','Logo or certificate image (optional)','https://…',1200]]},
  {id:'education',label:'Academic background · Education',group:'Education',singular:'degree',selector:'#education .credential-grid',kind:'credential',icon:'book',fields:[['title','Degree / qualification','e.g. MSc Marketing',180,true],['subtitle','Institution','University · Country',180,true],['detail','Grade or distinction (optional)','e.g. Distinction',300],['date','Study period','e.g. Sep 2026 – Jun 2027',90],['link','Institution or credential link (optional)','https://…',1200],['image','Institution logo (optional)','https://…',1200]]},
  {id:'experience',label:'Career journey',group:'Experience',singular:'career role',selector:'#experience .timeline',kind:'role',fields:[['title','Organisation','Company name',180,true],['subtitle','Role and location','Job title · Market',180,true],['date','Employment period','e.g. Jan 2027 – Present',90],['detail','Additional detail (optional)','Brief scope of work',600]]},
  {id:'recommendations',label:'Recommendations',group:'Recommendations',singular:'recommendation',selector:'#recommendations .quote-grid',kind:'quote',fields:[['detail','Recommendation text','Paste the actual recommendation',2000,true],['title','Name of recommender','Full name',180,true],['subtitle','Title / relationship','Job title · Organisation',180],['link','Reference link (optional)','https://…',1200]]},
  {id:'expertise',label:'About & expertise',group:'About & expertise',singular:'expertise area',selector:'#about .expertise-list',kind:'expertise',fields:[['title','Expertise area','e.g. Customer experience',180,true],['detail','Description','Describe your experience',1000,true],['link','Related work link (optional)','case-beko.html or https://…',1200]]},
  {id:page==='beko'?'initiatives':'campaign',label:'Key initiatives',group:'Key initiatives',singular:'initiative',selector:'.case-initiative-list',kind:'initiative',fields:[['title','Initiative title','e.g. Digital acquisition',180,true],['detail','Description','What the initiative involved',2000,page==='beko'],['image','Icon or logo (optional)','https://…',1200],['link','Related link (optional)','https://… or a portfolio page',1200]]},
  {id:'results',label:'Business impact',group:'Business impact',singular:'result',selector:'.case-outcomes .impact',kind:'metric',fields:[['title','Result / number','e.g. +20%',60,true],['subtitle','Result description','e.g. YoY growth',180,true]]}
 ];
 // Fixed-layout sections accept compact content blocks; native repeating lists
 // use matching cards, metrics, projects, logo chips, metadata or process stages.
 const titleField=['title','Title','Name or heading',180,true],detailField=['detail','Description','Add relevant details',2000],linkField=['link','Link (optional)','https://… or a portfolio page',1200],imageField=['image','Image or logo (optional)','https://… or upload a file',1200];
 function region(parent,before=null,cls='entry-inline-list'){
  if(!parent)return null;const el=document.createElement('div');el.className=cls;parent.insertBefore(el,before);return el
 }
 function fixed(id,label,group,parent,before=null){
  const target=region(parent,before);if(target)defs.push({id,label,group,singular:'content item',target,kind:'block',fields:[titleField,detailField,linkField,imageField]})
 }
 function links(id,label,group,parent){
  const target=region(parent,null,'entry-link-list');if(target)defs.push({id,label,group,singular:'link',target,kind:'link',fields:[['title','Link label','e.g. LinkedIn',180,true],['link','Destination','https://… or mailto:…',1200,true]]})
 }
 if(page==='home'){
  const hero=document.querySelector('.hero-text');fixed('opening','Header banner · Introduction','Opening',hero,hero?.querySelector('.actions'));
  defs.push({id:'hero-actions',label:'Header banner · Buttons',group:'Opening',singular:'button',selector:'.hero-text .actions',kind:'link',fields:[['title','Button label','e.g. LinkedIn',180,true],['link','Destination','https://… or mailto:…',1200,true]]});
  defs.push({id:'highlights',label:'Career highlights · Numbers',group:'Highlights',singular:'highlight',selector:'.impact-links',kind:'metric',fields:[['title','Number / result','e.g. +20%',60,true],['subtitle','Description','e.g. YoY growth',180,true],linkField]});
  defs.push({id:'projects',label:'Selected work · Projects',group:'Selected work',singular:'project',selector:'.project-grid',kind:'project',fields:[['title','Project title','e.g. Digital transformation',180,true],['subtitle','Organisation / project label','Company · Focus',180,true],['detail','Project summary','What you delivered',2000,true],['date','Filter category','Choose category',90,true],imageField,['link','Project detail link (optional)','https://… or case-beko.html',1200]]});
  defs.push({id:'toolkit-groups',label:'Tools & platforms · New category',group:'Tools & platforms',singular:'tool category',selector:'.toolkit-grid',kind:'toolgroup',fields:[['title','Category name','e.g. AI & automation',180,true],['subtitle','Category description','What these tools help you do',180],['detail','Tools in this category (one per line)','Tool one\nTool two',2000,true]]});
  defs.push({id:'stages',label:'How I deliver · Process stages',group:'How I deliver',singular:'stage',selector:'#approach .delivery-tabs',kind:'stage',limit:8,fields:[['title','Stage label','e.g. Evaluate',90,true],['subtitle','Stage heading','What happens at this stage',180,true],['detail','Description','Describe your approach',2000,true],['link','Related work link (optional)','case-beko.html or https://…',1200]]});
 }else{
  const intro=document.querySelector('.case-top');fixed('intro','Project introduction','Intro',intro);
  defs.push({id:'role-meta',label:'Project role, period & market',group:'Intro',singular:'project detail',selector:'.case-role',kind:'metadata',fields:[['title','Label','e.g. Team size',180,true],['subtitle','Value','e.g. 8 cross-functional teams',180,true]]});
  for(const [id,label] of [['context','Business context'],['strategy','My role & contribution']]){
   const placement=document.querySelector('[data-media-placement="'+id+'"]');
   fixed(id,label,label,placement?.parentElement,placement);
  }
  const gallery=document.querySelector('[data-media-gallery] .gallery');if(gallery)defs.push({id:'gallery',label:'Work samples · Image gallery',group:'Work samples',singular:'work sample',target:gallery,kind:'gallery',fields:[]});
  const next=document.querySelector('.case-next');links('related','Next project · Related links','Intro',next?.firstElementChild);
 }
 defs.push({id:'brands',label:page==='home'?'Brands & organisations':'Project brand logos',group:page==='home'?'Brands':'Intro',singular:'brand',selector:'[data-media-placement="brands"]',kind:'brand',fields:[['title','Brand or organisation','Brand name',180,true],imageField,linkField]});
 links('contact','Contact & footer · Links','Contact',document.querySelector('.contact-side'));
 const toolDefs=[
  ['tools-analytics','Analytics & business intelligence','home:tools-analytics-title'],
  ['tools-optimisation','Optimisation & search','home:tools-optimisation-title'],
  ['platforms-web','Web & e-commerce platforms','home:platforms-web-title'],
  ['platforms-marketing','Marketing & social platforms','home:platforms-marketing-title'],
  ['tools-delivery','Project management & delivery','home:tools-delivery-title'],
  ['tools-creative','Creative & content','home:tools-creative-title']
 ];
 for(const [id,label,key] of toolDefs){
  const heading=document.querySelector('[data-edit="'+key+'"]');
  if(heading)defs.push({id,label:'Tools & platforms · '+heading.textContent.trim(),group:'Tools & platforms',singular:'tool or platform',target:heading.closest('.tool-group')?.querySelector('.tool-list'),kind:'tool',fields:[['title','Tool or platform name','e.g. Figma',180,true],['image','Logo (optional)','https://…',1200]]});
 }
 const order=page==='home'?['opening','hero-actions','highlights','brands','projects','expertise','experience','tools-analytics','tools-optimisation','platforms-web','platforms-marketing','tools-delivery','tools-creative','toolkit-groups','education','certificates','stages','recommendations','contact']:['intro','brands','role-meta','context','strategy','campaign','initiatives','results','gallery','related','contact'];
 const collections=defs.map(def=>({...def,target:def.target||document.querySelector(def.selector||'html[data-unused]')})).filter(def=>def.target).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 const keys=['title','subtitle','detail','date','link','image'];
 const cleanText=v=>String(v??'').trim();
 const imageUrl=v=>window.PortfolioMedia.validUrl(v)?v:'';
 function linkUrl(v){if(!v)return '';if(/^(?:\/)?(?:index\.html|case-(?:beko|mac|amore|ghn|independent)\.html)(?:#[a-z0-9-]+)?$/.test(v)||/^#[a-z0-9-]+$/.test(v))return v;try{const u=new URL(v);if(u.protocol==='https:'||u.protocol==='mailto:')return v}catch{}return ''}
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
 function icon(name){const el=node('span','icon-badge');el.dataset.visualIcon=name;el.setAttribute('aria-hidden','true');return el}
 function picture(src,cls){const el=node('img',cls);el.src=src;el.alt='';el.loading='lazy';el.decoding='async';return el}
 function body(tag,text,cls){return window.PortfolioInline.render(node(tag,cls),text)}
 function optional(parent,tag,text,cls){if(cleanText(text))parent.append(body(tag,text,cls))}
 function addLink(parent,url,label){const href=linkUrl(url);if(href){const a=node('a','entry-link',label);a.href=href;if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}parent.append(a)}}
 function build(def,item){
  // Empty new drafts are omitted until the required fields are filled.
  if(def.fields.some(([key,,, ,required])=>required&&!cleanText(item[key])))return null;
  const img=imageUrl(item.image);let el,content;
  if(def.kind==='block'){
   el=node('article','entry-content-block');content=node('div','entry-card-copy');content.append(body('h3',item.title));optional(content,'p',item.detail,'entry-block-detail');addLink(content,item.link,'View details');el.append(content);if(img)el.append(picture(img,'entry-block-image'));
  }else if(def.kind==='link'){
   const href=linkUrl(item.link);if(!href)return null;el=node('a','btn outline',item.title);el.href=href;if(href.startsWith('https:')){el.target='_blank';el.rel='noopener noreferrer'}
  }else if(def.kind==='brand'){
   const href=linkUrl(item.link);el=node(href?'a':'span','brand-item entry-brand');if(href)el.href=href;el.setAttribute('aria-label',item.title);if(img){const pic=picture(img,'');pic.alt=window.PortfolioInline.plain(item.title);el.append(pic)}else el.append(body('span',item.title,'brand-text'));
  }else if(def.kind==='project'){
   const href=linkUrl(item.link);el=node(href?'a':'article','project entry-project');if(href)el.href=href;el.dataset.category=item.date;
   if(img){const visual=node('div','project-visual entry-project-visual');const pic=picture(img,'');pic.alt=window.PortfolioInline.plain(item.title);visual.append(pic);el.append(visual)}
   const info=node('div','project-info'),copy=node('div');copy.append(body('p',item.subtitle,'project-meta'),body('h3',item.title),body('p',item.detail));info.append(copy);if(href)info.append(body('span','View project','read'));el.append(info);
  }else if(def.kind==='toolgroup'){
   el=node('article','tool-group');el.append(icon('grid'),body('h3',item.title));optional(el,'p',item.subtitle);
   const list=node('ul','tool-list');for(const title of item.detail.split(/\r?\n/).map(cleanText).filter(Boolean)){const li=node('li');li.append(body('span',title,'tool-name'));list.append(li)}el.append(list);
  }else if(def.kind==='metadata'){
   el=node('div');el.append(body('span',item.title),body('strong',item.subtitle));
  }else if(def.kind==='credential'){
   el=node('article','credential-card');content=node('div','entry-card-copy');
   el.append(img?picture(img,'entry-credential-logo'):icon(def.icon),content);
   content.append(body('h3',item.title));optional(content,'p',item.subtitle);optional(content,'p',item.detail,'credential-detail');optional(content,'p',item.date,'credential-date');addLink(content,item.link,def.id==='certificates'?'View credential':'View qualification');
  }else if(def.kind==='role'){
   el=node('div','role');content=node('div');content.append(body('h3',item.title));optional(content,'p',item.subtitle);optional(content,'p',item.detail,'entry-role-detail');el.append(content);optional(el,'span',item.date,'date');
  }else if(def.kind==='quote'){
   el=node('figure','quote');const quote=body('blockquote',item.detail);quote.dataset.visualIcon='quote';el.append(quote,body('cite',item.title));optional(el,'span',item.subtitle,'muted');addLink(el,item.link,'Reference');
  }else if(def.kind==='expertise'){
   el=node('details','entry-expertise');el.open=true;const title=body('summary',item.title);title.dataset.visualIcon='target';el.append(title,body('p',item.detail));addLink(el,item.link,'Related work');
  }else if(def.kind==='initiative'){
   el=node('article','case-initiative');content=node('div');el.append(img?picture(img,'entry-initiative-logo'):icon('target'),content);content.append(body('h3',item.title,'case-initiative-title'));optional(content,'p',item.detail);addLink(content,item.link,'Related work');
  }else if(def.kind==='metric'){
   const href=linkUrl(item.link);el=node(href?'a':'div','impact-item');if(href)el.href=href;el.append(icon('chart'),body('strong',item.title),body('span',item.subtitle));
  }else if(def.kind==='tool'){
   el=node('li');if(img){const logo=node('span','software-logo');logo.setAttribute('aria-hidden','true');logo.append(picture(img,''));el.append(logo)}el.append(body('span',item.title,'tool-name'));
  }else return null;
  el.dataset.addedEntry=item.id;window.PortfolioMedia.styleEntryImage(el,item);return el;
 }
 const cache=new Map();
 function apply(items={}){
  for(const def of collections){
   if(def.kind==='gallery')continue;
   const entries=Array.isArray(items[def.id])?items[def.id]:[];
   const signature=JSON.stringify(entries);if(cache.get(def.id)===signature)continue;cache.set(def.id,signature);
   for(const element of [...def.target.children])if(element.hasAttribute('data-added-entry'))element.remove();
   if(def.kind==='stage'){
    const panels=document.querySelector('#approach .delivery-panels');if(!panels)continue;
    for(const element of [...panels.children])if(element.hasAttribute('data-added-entry'))element.remove();
    const beforeTabs=[],afterTabs=[],beforePanels=[],afterPanels=[];
    for(const item of entries){
     if(def.fields.some(([key,,,,required])=>required&&!cleanText(item[key])))continue;
     const tab=node('button','delivery-tab'),tabId='delivery-tab-'+item.id,panelId='delivery-panel-'+item.id;
     tab.type='button';tab.id=tabId;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panelId);tab.setAttribute('aria-selected','false');tab.tabIndex=-1;tab.dataset.addedEntry=item.id;
     const dot=node('span','delivery-node');dot.setAttribute('aria-hidden','true');dot.append(icon('workflow'));tab.append(dot,body('span',item.title,'delivery-label'));
     const panel=node('div','delivery-panel');panel.id=panelId;panel.dataset.addedEntry=item.id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tabId);panel.tabIndex=0;panel.hidden=true;
     const main=node('div','delivery-main');main.append(body('h3',item.subtitle),body('p',item.detail));panel.append(main);if(linkUrl(item.link)){const example=node('div','delivery-example');addLink(example,item.link,'Related work');panel.append(example)}
     (item.position==='before'?beforeTabs:afterTabs).push(tab);(item.position==='before'?beforePanels:afterPanels).push(panel)
    }
    def.target.prepend(...beforeTabs);def.target.append(...afterTabs);panels.prepend(...beforePanels);panels.append(...afterPanels);continue
   }
   const before=[],after=[];
   for(const item of entries){const el=build(def,item);if(el)(item.position==='before'?before:after).push(el)}
   if(before.length)def.target.prepend(...before);if(after.length)def.target.append(...after);
   if(def.kind==='metric')def.target.classList.toggle('has-added-metrics',before.length+after.length>0);
  }
 }
 function normalize(value){const data={};for(const def of collections){const list=value?.[def.id];if(def.kind!=='gallery'&&Array.isArray(list)&&list.length)data[def.id]=JSON.parse(JSON.stringify(list))}return data}
 function validate(items){
  for(const def of collections)for(const item of items[def.id]||[]){
   for(const [key,label,,max,required] of def.fields){if(required&&!cleanText(item[key]))return {group:def.id,message:'Please fill in '+label.toLowerCase()+' for every '+def.singular+'.'};if(String(item[key]||'').length>max)return {group:def.id,message:label+' is too long.'}}
   if(def.kind==='project'&&!['digital','brand','partnership'].includes(item.date))return {group:def.id,message:'Choose a project filter category.'};
   if(item.link&&!linkUrl(item.link))return {group:def.id,message:'Use a valid HTTPS or portfolio link.'};
   if(item.image&&!imageUrl(item.image))return {group:def.id,message:'Use a valid image URL or upload a logo.'};
  }
  return null;
 }
 function render(container,ctx){
  const {make,smallButton,inputField,draft,change,refresh,upload,status}=ctx;
  const options=collections.map(c=>({value:c.id,label:c.label}));
  if(!options.length){container.append(make('div',{class:'editor-empty'},'This page has no repeatable entry lists. Use Custom sections to add a new block.'));return}
  const selected=collections.find(c=>c.id===ctx.group.value)||collections[0];ctx.group.value=selected.id;
  container.append(make('p',{},'Add entries inside an existing section. They use the same design as the original content. Use Edit text to change the original entries.'));
  inputField(container,'Section to expand',selected.id,value=>{ctx.group.value=value;refresh()},{options});
  if(selected.kind==='gallery'){
   container.append(make('p',{},'Add, remove, reorder and resize work sample images using the gallery editor.'));
   container.append(smallButton('Add work sample',ctx.openGallery,'primary editor-add'));return;
  }
  const list=draft.entries[selected.id]||[];
  const nativeCount=[...selected.target.children].filter(el=>!el.hasAttribute('data-added-entry')).length;
  container.append(make('p',{class:'entry-editor-note'},(['block','link'].includes(selected.kind)?'':nativeCount+' original '+(nativeCount===1?'entry':'entries')+' · ')+list.length+' added'));
  const newEntry=()=>{
   if(list.length>=(selected.limit||25)){status('You can add up to '+(selected.limit||25)+' entries to this section.');return}
   const total=Object.values(draft.entries).reduce((sum,entries)=>sum+entries.length,0);if(total>=80){status('You can add up to 80 entries on this page.');return}
   const entry={id:crypto.randomUUID(),position:['stage','block','link','metadata','project'].includes(selected.kind)?'after':'before',...Object.fromEntries(keys.map(key=>[key,'']))};if(selected.kind==='project')entry.date='digital';
   if(!draft.entries[selected.id])draft.entries[selected.id]=list;
   list.push(entry);change();refresh();const target=container.querySelector('[data-entry-form="'+entry.id+'"]');target?.scrollIntoView({block:'nearest'});target?.querySelector('input,textarea')?.focus()
  };
  container.append(smallButton('Add '+selected.singular,newEntry,'primary editor-add entry-add'));
  if(!list.length){container.append(make('div',{class:'editor-empty'},'No additional '+selected.singular+' entries yet.'));return}
  list.forEach((item,index)=>{
   const box=make('article',{class:'editor-box entry-editor-box','data-entry-form':item.id});
   const top=make('div',{class:'editor-box-head'}),heading=make('h3',{},window.PortfolioInline.plain(item.title)||'New '+selected.singular),controls=make('div',{class:'editor-box-controls'});
   const move=step=>{
    const placed=list.map((entry,i)=>entry.position===item.position?i:-1).filter(i=>i>=0),destination=placed[placed.indexOf(index)+step];
    if(destination===undefined)return;[list[index],list[destination]]=[list[destination],list[index]];change();refresh()
   };
   const up=smallButton('Move up',()=>move(-1)),down=smallButton('Move down',()=>move(1));
   up.disabled=!list.slice(0,index).some(e=>e.position===item.position);down.disabled=!list.slice(index+1).some(e=>e.position===item.position);
   controls.append(up,down,smallButton('Remove',()=>{if(!confirm('Remove this added '+selected.singular+'?'))return;list.splice(index,1);if(!list.length)delete draft.entries[selected.id];change();refresh()},'danger'));
   top.append(heading,controls);box.append(top);
   const bind=(key,val)=>{item[key]=val;if(key==='title')heading.textContent=window.PortfolioInline.plain(val)||'New '+selected.singular;change()};
   inputField(box,'Position',item.position,v=>{bind('position',v);refresh()},{options:[{value:'before',label:'Before original entries'},{value:'after',label:'After original entries'}]});
   for(const [key,label,placeholder,max,required] of selected.fields){
    const opts=selected.kind==='project'&&key==='date'?{options:[{value:'digital',label:'Digital & analytics'},{value:'brand',label:'Brand & campaigns'},{value:'partnership',label:'Partnerships'}]}:{max,placeholder,multiline:key==='detail',rows:key==='detail'?3:undefined,inline:key==='detail'||(key==='subtitle'&&!['brand','tool'].includes(selected.kind))||(key==='title'&&!['metric','brand','tool','link'].includes(selected.kind))};
    const control=inputField(box,label+(required?' *':''),item[key],v=>bind(key,v),opts);
    if(key==='image'){
     const row=make('div',{class:'editor-field'}),file=make('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/gif','aria-label':'Upload '+selected.singular+' image'});row.append(make('label',{},'Upload image · 8 MB max'),file,smallButton('Remove image',()=>{control.value='';delete item.imageSettings;bind('image','');refresh()},'danger'));control.parentElement.after(row);
     file.addEventListener('change',async()=>{if(!file.files?.[0])return;const url=await upload(file.files[0]);if(url){control.value=url;bind('image',url)}file.value=''});
     inputField(box,'Image caption / title',item.imageSettings?.caption||'',v=>{window.PortfolioMedia.setCopy(item,'caption',v);change()},{max:600,multiline:true,rows:2,inline:true});
     inputField(box,'Image description (optional)',item.imageSettings?.description||'',v=>{window.PortfolioMedia.setCopy(item,'description',v);change()},{max:1200,multiline:true,rows:3,inline:true});
    }
   }
   container.append(box)
  });
 }
 return {collections,apply,normalize,validate,render}
})();
