import {adjacent} from '../engine/hex.mjs';
import {distancePhase} from './distance-overlay.mjs';
// Bedienregeln only: never inspect clues, notes, solution or solver results.
export function chartAction(state,puzzle,blocked,id){
 if(distancePhase(state)==='waiting')return 'origin';
 if(blocked.has(id))return 'none';
 if(state.tool==='route'){
  if(state.route.length>1&&id===state.route.at(-2))return 'route-back';
  if(state.route.length>=puzzle.steps+1||state.route.includes(id)||!adjacent(state.route.at(-1),id))return 'none';
  return 'route-extend';
 }
 return state.tool==='clearAll'?'clear-all':'mark';
}
