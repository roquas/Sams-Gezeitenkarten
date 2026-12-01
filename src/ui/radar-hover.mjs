import {distancePhase} from '../state/distance-overlay.mjs';
const controllers=new WeakMap();
export function radarHoverFor(svg){
 if(controllers.has(svg))return controllers.get(svg);
 let context,point=null;
 const clear=()=>{for(const n of svg.querySelectorAll('.radar-hover'))n.classList.remove('radar-hover');};
 function refresh(){
  clear();if(!point||!context||distancePhase(context.state)!=='waiting')return;
  const hit=document.elementFromPoint(point.x,point.y)?.closest('.cell[data-id]');
  if(!hit||!svg.contains(hit))return;
  const object=context.puzzle.map.objects.find(o=>o.id===hit.dataset.objectId);
  if(object?.cells.length>1)for(const id of object.cells)svg.querySelector(`.cell[data-id="${id}"]`)?.classList.add('radar-hover');
 }
 svg.addEventListener('pointermove',event=>{if(event.pointerType==='touch')return;point={x:event.clientX,y:event.clientY};refresh();});
 const leave=()=>{point=null;clear();};
 svg.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);window.addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
 window.addEventListener('scroll',refresh,{passive:true,capture:true});
 const controller={mount(next){if(context?.puzzle!==next.puzzle)leave();context=next;refresh();}};
 controllers.set(svg,controller);return controller;
}
