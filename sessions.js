// The original 170 indices are persisted in local records. New items follow them.
const previousSize=bank.length+structureBank.length;
bank.push(...structureBank,...finalQuestions);
const all=bank.map((_,i)=>i),methods=[...new Set(bank.map(q=>q[0]))];
const isPlate=i=>!!bank[i]?.[9];
const plateIds=all.filter(isPlate),coreIds=all.filter(i=>!isPlate(i));
const units={all:'全部範圍',base:'五種炙法',a:'煅淬與薑炙',b:'蒸煮燀與水飛',both:'兩份合練'};
const atLaunch=new URLSearchParams(location.search);
const baseUnit=atLaunch.get('unit');
let activeUnit=Object.hasOwn(units,baseUnit)?baseUnit:'all';
function groupId(id){return id<previousSize?'base':finalSources[id-previousSize]}
function inUnit(id,u){
 if(u==='all')return true;
 if(u==='both')return id>=previousSize;
 return groupId(id)===(u)
}
function unitPool(t,u=activeUnit){
 return (t==='structures'?plateIds:coreIds).filter(id=>inUnit(id,u))
}
function slot(tab,exam,u=activeUnit){
 const base=tab==='structures'?(exam?'structureExam':'structureRound'):(exam?'examRound':'round');
 return u==='all'?base:base+'-'+u
}
function scopeStrip(){
 const buttons=Object.entries(units).map(([u,label])=>btn('unit',label,u===activeUnit?'active':'',u,'aria-pressed="'+(u===activeUnit)+'"')).join('');
 const options=Object.entries(units).map(([u,label])=>'<option value="'+u+'" '+(u===activeUnit?'selected':'')+'>'+label+'</option>').join('');
 const total=unitPool(activeDeck).length;
 return '<section class="scope-strip" aria-label="講義範圍"><div class="scope-options" role="group">'+buttons+'</div><div class="scope-select">'+icon('stack',17)+'<select aria-label="講義範圍" id="scope">'+options+'</select>'+icon('down',16)+'</div><span class="pool-count">'+(activeDeck==='structures'?'看圖題':'一般題')+' <b>'+total+'</b> 題</span></section>'
}
function useUnit(u){
 if(!Object.hasOwn(units,u)||u===activeUnit)return;
 activeUnit=u;review=null;listing='全部';tab=activeDeck;
 r=switchDeck(tab,r.conf.exam);
 updateAddress();render();
 const bar=$('.scope-strip');if(bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})
}
function inFilter(i,c){
 return [c.method,c.herb,c.topic].every((v,k)=>!v||v==='全部'||v===bank[i][k])
}
document.addEventListener('change',e=>{if(e.target.id==='scope')useUnit(e.target.value)});
