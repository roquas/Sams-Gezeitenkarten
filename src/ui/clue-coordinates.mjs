import {cluePlaceIds} from './place-references.mjs';
import {coordinateMarkup,coordinateTextMarkup} from './coordinates.mjs';
const escapeText=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapedPattern=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export const clueCoordinateSettingKey='gezeitenkarten-clue-coordinates';
export function loadClueCoordinateSetting(storage){
 try{return storage?.getItem(clueCoordinateSettingKey)!=='false';}catch{return true;}
}
export function saveClueCoordinateSetting(storage,value){
 try{storage?.setItem(clueCoordinateSettingKey,String(value));}catch{}
}
// Match only the original plain text; generated markup never enters the search.
export function clueCoordinateMarkup(puzzle,id,text,enabled=true){
 const plain=value=>coordinateTextMarkup(escapeText(value));
 if(!enabled)return plain(text);
 const places=cluePlaceIds(puzzle,id).map(id=>({name:puzzle.objectNames[id],cells:puzzle.map.objects.find(o=>o.id===id)?.cells})).filter(p=>p.name&&p.cells?.length);
 if(!places.length)return plain(text);
 const names=places.map(p=>escapedPattern(p.name)).sort((a,b)=>b.length-a.length);
 const pattern=new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(?:${names.join('|')})(?![\\p{L}\\p{M}\\p{N}_])`,'giu');
 let result='',offset=0;
 for(const match of text.matchAll(pattern)){
  const place=places.find(p=>new RegExp(`^(?:${escapedPattern(p.name)})$`,'iu').test(match[0]));
  result+=plain(text.slice(offset,match.index))+escapeText(match[0])+' ('+[...place.cells].sort((a,b)=>a[0].localeCompare(b[0])||Number(a.slice(1))-Number(b.slice(1))).map(coordinateMarkup).join(', ')+')';
  offset=match.index+match[0].length;
 }
 return result+plain(text.slice(offset));
}
