export function nextClue(index,delta,count){return ((index+delta)%count+count)%count;}
export function swipeDirection(dx,dy){return Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.25?(dx<0?1:-1):0;}
export function createBordbook({clues,getState,toggleClue,markup=t=>t,onSelect=()=>{},hasPlace=()=>false,onShowPlace=()=>{}}){
 const $=id=>document.getElementById(id);
 let current=0,touch=null,suppressClickUntil=0,animation,leaf;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function render(){
  const focusInBook=$('clueTrack').contains(document.activeElement);
  const focusInList=$('allClues').contains(document.activeElement);
  const focusedClue=document.activeElement?.dataset.clue;
  const state=getState();
  const clue=([id,text],format)=>{
   const done=state.doneClues.includes(id);
   return `<div class="clue ${done?'done':''}" data-clue="${id}" role="checkbox" tabindex="0" aria-checked="${done}" title="${done?'Häkchen entfernen':'Hinweis abhaken'}"><span class="clue-margin" aria-hidden="true"><svg viewBox="0 0 18 20"><path d="M2 10 Q4 11 6 16 Q10 7 16 3"/></svg></span><span class="num">${id}</span><p>${format(text,id)}</p></div>`;
  };
  $('allClues').innerHTML=clues.map(c=>clue(c,markup)).join('');
  $('clueTrack').innerHTML=`<div class="clue-slide center">${clue(clues[current],markup)}</div>`;
  $('cluePosition').textContent=`${clues[current][0]} / ${clues.at(-1)[0]}`;
  $('showCluePlace').hidden=!hasPlace(clues[current][0]);
  if(focusInBook)$('clueTrack').querySelector('[data-clue]').focus({preventScroll:true});
  if(focusInList)$('allClues').querySelector(`[data-clue="${focusedClue}"]`)?.focus({preventScroll:true});
 }
 function shift(delta){
  const previous=clues[current];animation?.cancel();leaf?.remove();
  current=nextClue(current,delta,clues.length);render();
  if(previous!==clues[current])onSelect(clues[current][0]);
  if(!motion.matches&&$('clueViewport').animate){
   const turning=document.createElement('div');turning.className='turning-leaf';turning.setAttribute('aria-hidden','true');
   const number=document.createElement('span');number.className='leaf-number';number.textContent=previous[0];
   const text=document.createElement('p');text.innerHTML=markup(previous[1],previous[0]);turning.append(number,text);
   $('clueViewport').append(turning);leaf=turning;
   const forward=delta>0;
   animation=turning.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${forward?-5:5}px)`,opacity:0}],{duration:160,easing:'ease-out'});
   animation.finished.then(()=>turning.remove(),()=>turning.remove());
  }
 }
 $('prevClue').addEventListener('click',()=>shift(-1));
 $('nextClue').addEventListener('click',()=>shift(1));
 $('showCluePlace').addEventListener('click',()=>{if(hasPlace(clues[current][0]))onShowPlace(clues[current][0]);});
 $('clueViewport').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1);}
 });
 $('clueViewport').addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
 $('clueViewport').addEventListener('touchcancel',()=>touch=null,{passive:true});
 $('clueViewport').addEventListener('touchend',e=>{
  if(!touch||!e.changedTouches.length)return;
  const direction=swipeDirection(e.changedTouches[0].clientX-touch.x,e.changedTouches[0].clientY-touch.y);
  touch=null;if(direction){suppressClickUntil=performance.now()+500;shift(direction);}
 },{passive:true});
 for(const container of [$('clueTrack'),$('allClues')]){
  container.addEventListener('click',e=>{
   if(container===$('clueTrack')&&performance.now()<suppressClickUntil)return;
   const id=e.target.closest('[data-clue]')?.dataset.clue;
   if(id){toggleClue(id);render();}
  });
  container.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-clue]')){e.preventDefault();e.target.closest('[data-clue]').click();}});
 }
 motion.addEventListener?.('change',()=>{if(motion.matches){animation?.cancel();leaf?.remove();}});
 return {render,selectCurrent:()=>onSelect(clues[current][0]),setClues(next){animation?.cancel();leaf?.remove();clues=next;current=0;touch=null;render();}};
}
