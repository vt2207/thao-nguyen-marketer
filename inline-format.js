/* Safe, reversible inline emphasis. Paired [b] and [u] markers are stored in
   the existing text fields, not HTML. The renderer only creates text, b and u. */
window.PortfolioInline=(()=>{
 const marker=/\[\/?(?:b|u)\]/g;
 const tags={b:['[b]','[/b]'],u:['[u]','[/u]']};
 function pieces(value){
  const text=String(value??''),matches=[...text.matchAll(marker)],stacks={b:[],u:[]},paired=new Set();
  for(let n=0;n<matches.length;n++){
   const tag=matches[n][0],key=tag.includes('b')?'b':'u';
   if(tag[1]!=='/')stacks[key].push(n);
   else if(stacks[key].length){paired.add(stacks[key].pop());paired.add(n)}
  }
  const result=[];let cursor=0,b=0,u=0;
  const add=text=>{if(text)result.push({text,b:b>0,u:u>0})};
  for(let n=0;n<matches.length;n++){
   const m=matches[n];if(!paired.has(n))continue;
   add(text.slice(cursor,m.index));
   const delta=m[0][1]==='/'?-1:1;if(m[0].includes('b'))b+=delta;else u+=delta;
   cursor=m.index+m[0].length;
  }
  add(text.slice(cursor));return {result,formatted:paired.size>0};
 }
 function render(target,value){
  const {result,formatted}=pieces(value);
  const raw=String(value??'');
  if(!formatted){if(target.textContent!==raw||target.children.length)target.textContent=raw;return target}
  const fragment=document.createDocumentFragment();
  for(const part of result){
   let el=document.createTextNode(part.text);
   if(part.b){const bold=document.createElement('b');bold.className='portfolio-inline-bold';bold.append(el);el=bold}
   if(part.u){const under=document.createElement('u');under.className='portfolio-inline-underline';under.append(el);el=under}
   fragment.append(el);
  }
  target.replaceChildren(fragment);return target;
 }
 const plain=value=>pieces(value).result.map(p=>p.text).join('');
 // Only the intentionally authored emphasis classes become editable markers.
 function sourceText(node){
  if(node.nodeType===3)return node.nodeValue||'';
  const value=Array.from(node.childNodes||[],sourceText).join('');
  if(node.classList?.contains('portfolio-inline-bold'))return '[b]'+value+'[/b]';
  if(node.classList?.contains('portfolio-inline-underline'))return '[u]'+value+'[/u]';
  return value;
 }
 // Preserve a mixed-format paragraph's "- " prefix and round bullet line breaks.
 function wrapSelection(value,start,end,kind){
  const [open,close]=tags[kind],inside=value.slice(start,end);
  if(start!==end){
   // Remove the selected style even when another style is nested just inside it.
   const preceding=value.slice(0,start).match(/(?:\[(?:b|u)\])+$/)?.[0]||'';
   const following=value.slice(end).match(/^(?:\[\/(?:b|u)\])+/)?.[0]||'';
   if(preceding.includes(open)&&following.includes(close)){
    const left=start-preceding.length+preceding.lastIndexOf(open),right=end+following.indexOf(close);
    return {value:value.slice(0,left)+value.slice(left+open.length,right)+value.slice(right+close.length),start:start-open.length,end:end-open.length};
   }
   if(!inside.includes('\n')&&inside.startsWith(open)&&inside.endsWith(close)){
    const inner=inside.slice(open.length,-close.length);
    return {value:value.slice(0,start)+inner+value.slice(end),start,end:start+inner.length};
   }
  }
  if(start===end)return {value:value.slice(0,start)+open+close+value.slice(end),start:start+open.length,end:start+open.length};
  const lines=inside.split('\n'),segments=lines.map((line,i)=>{
   if(!line.trim())return {line,core:'',prefix:'',lead:'',tail:''};
   // Only skip a bullet marker if the selected segment begins at the start of a line.
   const beginsLine=i>0||start===0||value[start-1]==='\n';
   const prefix=beginsLine?(line.match(/^\s*(?:[•●◦▪‣]\s*|[-*–—]\s+)/)?.[0]||''):'';
   const text=line.slice(prefix.length),lead=text.match(/^\s*/)?.[0]||'',tail=text.match(/\s*$/)?.[0]||'';
   const core=text.slice(lead.length,tail.length?text.length-tail.length:undefined);
   return {line,core,prefix,lead,tail};
  });
  const meaningful=segments.filter(x=>x.core);
  const remove=meaningful.length>0&&meaningful.every(x=>x.core.startsWith(open)&&x.core.endsWith(close));
  const wrapped=segments.map(({line,core,prefix,lead,tail})=>core?prefix+lead+(remove?core.slice(open.length,-close.length):open+core+close)+tail:line).join('\n');
  const simple=lines.length===1&&wrapped===open+inside+close;
  return {value:value.slice(0,start)+wrapped+value.slice(end),start:simple?start+open.length:start,end:simple?start+open.length+inside.length:start+wrapped.length};
 }
 function toolbar(control,field){
  if(!control||!field)return;
  const row=document.createElement('div');row.className='editor-inline-toolbar';row.setAttribute('role','group');row.setAttribute('aria-label','Text emphasis');
  const preview=document.createElement('div');preview.className='editor-inline-preview';preview.setAttribute('aria-label','Formatted text preview');preview.hidden=true;
  const update=()=>{preview.hidden=!pieces(control.value).formatted;if(!preview.hidden)render(preview,control.value)};
  function toggle(kind){
   const start=control.selectionStart??0,end=control.selectionEnd??start;
   const next=wrapSelection(control.value,start,end,kind);
   if(control.maxLength>=0&&next.value.length>control.maxLength)return;
   control.value=next.value;control.focus();control.setSelectionRange(next.start,next.end);control.dispatchEvent(new Event('input',{bubbles:true}));update();
  }
  for(const [kind,label,letter] of [['b','Bold selected text','B'],['u','Underline selected text','U']]){
   const button=document.createElement('button');button.type='button';button.className='editor-inline-button editor-inline-'+kind;button.textContent=letter;button.setAttribute('aria-label',label);button.title=label+' (Ctrl/⌘+'+letter+')';button.addEventListener('pointerdown',e=>e.preventDefault());button.addEventListener('click',()=>toggle(kind));row.append(button);
  }
  const hint=document.createElement('span');hint.className='editor-inline-hint';hint.textContent='Select text to format';row.append(hint);
  const anchor=control.closest('.field-row')||control;
  anchor.before(row);anchor.after(preview);
  control.addEventListener('input',update);control.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if((e.metaKey||e.ctrlKey)&&!e.altKey&&(key==='b'||key==='u')){e.preventDefault();toggle(key)}});
  update();
  return {update};
 }
 return {render,plain,toolbar,wrapSelection,pieces,sourceText};
})();
