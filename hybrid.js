(()=> {
 const root=document.querySelector('#approach');
 if(!root)return;
 const track=root.querySelector('.delivery-tabs'),panelsRoot=root.querySelector('.delivery-panels');
 const back=root.querySelector('.delivery-back'),next=root.querySelector('.delivery-next'),status=root.querySelector('.delivery-status');
 let index=0,selectedId='';
 const tabs=()=>[...track.querySelectorAll('[role="tab"]')],panels=()=>[...panelsRoot.querySelectorAll('[role="tabpanel"]')];
 const select=(i,focus=false,scroll=false)=>{
  const buttons=tabs(),views=panels();if(!buttons.length)return;
  index=Math.max(0,Math.min(buttons.length-1,i));selectedId=buttons[index].id;
  buttons.forEach((tab,n)=>{
   tab.setAttribute('aria-selected',String(n===index));
   tab.tabIndex=n===index?0:-1;tab.dataset.stage=String(n);
   tab.classList.toggle('is-complete',n<index);
  });
  views.forEach(view=>view.hidden=view.getAttribute('aria-labelledby')!==selectedId);
  track.style.setProperty('--stage-count',String(buttons.length));
  track.style.setProperty('--delivery-side',(50/buttons.length)+'%');
  track.style.setProperty('--delivery-progress',(100*index/buttons.length)+'%');
  track.classList.toggle('delivery-expanded',buttons.length>4);
  status.textContent='Stage '+(index+1)+' of '+buttons.length;
  back.disabled=index===0;next.disabled=index===buttons.length-1;
  if(focus)buttons[index].focus();
  if(scroll&&track.scrollWidth>track.clientWidth){const b=buttons[index];track.scrollTo({left:b.offsetLeft-b.offsetWidth/2,behavior:'smooth'})}
 };
 track.addEventListener('click',e=>{const tab=e.target.closest('[role="tab"]');if(tab)select(tabs().indexOf(tab),false,true)});
 track.addEventListener('keydown',e=>{
   const button=e.target.closest('[role="tab"]');if(!button)return;const list=tabs(),i=list.indexOf(button);
   const n=e.key==='ArrowRight'?(i+1)%list.length:e.key==='ArrowLeft'?(i+list.length-1)%list.length:e.key==='Home'?0:e.key==='End'?list.length-1:null;
   if(n===null)return;e.preventDefault();select(n,true,true)
 });
 back.addEventListener('click',()=>select(index-1,false,true));next.addEventListener('click',()=>select(index+1,false,true));
 document.addEventListener('portfolio:content-updated',()=>{const found=tabs().findIndex(t=>t.id===selectedId);select(found>=0?found:index)});
 select(0);
})();
