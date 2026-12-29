/* Viewport-driven result counters, with exact final values and no edits to
   the underlying portfolio content. No motion for reduced-motion visitors. */
(function(){
  "use strict";
  const selector=".impact-item strong,.feature-result strong,.custom-metric strong";
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const seen=new WeakMap(),running=new Map();
  let drafting=false,observer=null,ready=false,fallback=null;
  function parseMetric(text){
    const match=text.trim().match(/^([^0-9]*)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([^0-9]*)$/);
    if(!match)return null;
    const value=Number((match[2]+(match[3]?"."+match[3]:"")).replace(/,/g,""));
    if(!Number.isFinite(value)||value<=0||value>1e12)return null;
    const places=match[3]?.length||0;
    if(places>4)return null;
    const format=new Intl.NumberFormat("en-US",{useGrouping:match[2].includes(","),minimumFractionDigits:places,maximumFractionDigits:places});
    return {value,prefix:match[1],suffix:match[4],format,original:text.trim()};
  }
  function finish(element){
    const active=running.get(element);
    if(active){cancelAnimationFrame(active.frame);active.visual.remove();running.delete(element)}
    element.classList.remove("metric-counter-active");
  }
  function stopAll(){
    for(const element of Array.from(running.keys()))finish(element);
    observer?.disconnect();
  }
  function animate(element){
    if(drafting||motion.matches||!element.isConnected||element.closest("[hidden]"))return;
    const label=element.textContent.trim();
    if(seen.get(element)===label)return;
    const metric=parseMetric(label);
    seen.set(element,label);
    if(!metric)return;
    const visual=document.createElement("span");
    visual.className="counter-visual";
    visual.setAttribute("aria-hidden","true");
    visual.textContent=metric.prefix+metric.format.format(0)+metric.suffix;
    element.append(visual);
    element.classList.add("metric-counter-active");
    const active={visual,frame:0};
    running.set(element,active);
    const start=performance.now();
    const duration=metric.value<=10?820:Math.min(1450,950+Math.log10(metric.value)*95);
    function frame(now){
      if(!element.isConnected||drafting||motion.matches||document.hidden){finish(element);return}
      const progress=Math.min(1,Math.max(0,(now-start)/duration));
      if(progress===1){finish(element);return}
      const eased=metric.value<=10?progress:1-Math.pow(1-progress,3);
      visual.textContent=metric.prefix+metric.format.format(metric.value*eased)+metric.suffix;
      active.frame=requestAnimationFrame(frame);
    }
    active.frame=requestAnimationFrame(frame);
  }
  function scan(){
    observer?.disconnect();
    if(drafting||motion.matches||!("IntersectionObserver" in window))return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        observer.unobserve(entry.target);
        animate(entry.target);
      }
    },{threshold:0.2});
    for(const element of document.querySelectorAll(selector)){
      if(!running.has(element)&&seen.get(element)!==element.textContent.trim())observer.observe(element);
    }
  }
  // Content studio publishes a fresh DOM after merging database values.
  document.addEventListener("portfolio:content-before-update",stopAll);
  document.addEventListener("portfolio:content-updated",event=>{
    drafting=Boolean(event.detail?.draft);
    ready=true;
    clearTimeout(fallback);
    scan();
  });
  const onPreference=()=>{stopAll();scan()};
  if(motion.addEventListener)motion.addEventListener("change",onPreference);else if(motion.addListener)motion.addListener(onPreference);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopAll();else scan()});
  // A public page still animates if the optional editor API is unavailable.
  fallback=setTimeout(()=>{if(!ready)scan()},650);
})();
