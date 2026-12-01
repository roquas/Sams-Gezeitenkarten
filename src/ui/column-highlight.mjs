const controllers=new WeakMap();
export function columnHighlightsFor(svg){
 if(controllers.has(svg))return controllers.get(svg);
 let puzzle;const active=new Map(),motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function clear(column){
  const entry=active.get(column);if(!entry)return;
  active.delete(column);for(const animation of entry.animations)animation.cancel();
  for(const path of entry.paths)path.removeAttribute('data-column-active');
 }
 function show(columns){
  for(const column of columns){
   clear(column);
   const paths=[...svg.querySelectorAll(`[data-column-wave="${column}"]`)];if(!paths.length)continue;
   const entry={paths,animations:[]};active.set(column,entry);
   const startTime=document.timeline.currentTime;
   for(const path of paths){
    const base=Number(path.getAttribute('opacity')),peak=path.dataset.wavePart==='light'?.85:.9;
    path.setAttribute('data-column-active','true');
    const frames=motion.matches?[{opacity:peak},{opacity:peak}]:[{opacity:base,offset:0},{opacity:peak,offset:.1},{opacity:peak,offset:.75},{opacity:base,offset:1}];
    const animation=path.animate(frames,{duration:motion.matches?3000:4000,fill:'both',easing:'ease-in-out'});
    if(startTime!==null)animation.startTime=startTime;entry.animations.push(animation);
   }
   Promise.all(entry.animations.map(a=>a.finished.then(()=>true,()=>false))).then(done=>{if(active.get(column)===entry&&done.every(Boolean))clear(column);});
  }
 }
 const controller={show,mount(next){if(puzzle!==next){for(const column of [...active.keys()])clear(column);puzzle=next;}}};
 motion.addEventListener?.('change',()=>show([...active.keys()]));
 window.addEventListener('pagehide',()=>{for(const column of [...active.keys()])clear(column);});
 controllers.set(svg,controller);return controller;
}
