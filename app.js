const $=s=>document.querySelector(s);
const drawings={
 final:'<path d="M9 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 13 2.5 2.5L16 10"/>',
 markers:'<path d="M9 3h6M10 3v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 14h10"/><path d="M10 17h.1m3.9 1h.1"/>',
 practice:'<path d="M12 6C9 4 6 4 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13"/>',
 wrong:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 17h16M9 7l6 6m0-6-6 6"/>',
 star:'<path d="M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4.3Z"/>',
 log:'<path d="M3 12a9 9 0 1 1 2 6M3 5v7h6m3-5v5l3.5 2"/>',
 moon:'<path d="M21 13A9.5 9.5 0 0 1 11 3a9.25 9.25 0 1 0 10 10Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 leaf:'<path d="M5 18C1 11 6 5 12 5q5 0 8-3c2 14-4 20-13 17M3 22q4-7 12-12"/>',
 stack:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 paper:'<rect x="4" y="4" width="16" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="var(--hero)"/><path d="M8 11h8m-8 5h6"/>',
 check:'<path d="m5 12 4.5 4.5L19 7"/>',
 good:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 bad:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m-6 0 6-6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 sliders:'<path d="M3 6h11m4 0h3M3 12h3m4 0h11M3 18h10m4 0h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 redo:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 pen:'<path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4"/>',
 send:'<path d="M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8ZM14 2v6h6M8 14l3 3 5-6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 key:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6"/>',
 stats:'<path d="M5 20v-6m7 6V4m7 16V9"/>',
 trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>'
};
function icon(name,s=20){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+drawings[name]+'</svg>'}
Object.assign(drawings,plateSymbols,{
 radio:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
 cards:'<rect x="6" y="6" width="15" height="15" rx="3"/><path d="M3 16V5q0-2 2-2h11M10 13l2.5 2.5 4.5-5"/>',
 test:'<path d="M11 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-6M8 13 18 3l3 3-10 10-4 1Z M16 5l3 3"/>'
});
const tabs={final:'期末刷題',practice:'一般題庫',structures:'結構看圖',markers:'指標成分',wrong:'錯題本',star:'我的收藏',log:'練習紀錄'};
const practiceTab=t=>t==='practice'||t==='structures'||t==='final';
const findDeck=()=>{
 const p=new URLSearchParams(location.search).get('deck');
 if(location.hash==='#final'||(!location.hash.startsWith('#structures')&&p==='final'))return 'final';
 return location.hash==='#structures'||p==='structures'?'structures':'practice';
};
const sessionKey=(t,exam,u,focus)=>t==='final'?Finals.key(exam,focus):slot(t,exam,u);
const deckFor=s=>s.ids.every(Finals.has)?'final':s.ids.some(Finals.has)?'practice':s.ids.every(isPlate)?'structures':'practice';
const key='paozhi.study.v1',main=$('#main'),popup=$('#popup');
let db={star:[],wrong:[],history:[],dark:false,seen:[],round:null,structureRound:null},tab=Markers.isRoute()?'markers':findDeck(),listing='全部',review=null,conf={},retry=null,timer,canSave=true,activeDeck=findDeck();
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{canSave=false}
// Upgrade a previous mock in place, without treating it as a flashcard session.
if(db.round?.conf.exam&&!db.examRound){db.examRound=db.round;db.round=null;db.inExam=true}
if(db.structureRound?.conf.exam&&!db.structureExam){db.structureExam=db.structureRound;db.structureRound=null}
const launchMode=new URLSearchParams(location.search).get('mode');
if(launchMode==='exam'||launchMode==='flash')db.inExam=launchMode==='exam';
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{canSave=false}}
// Keep the chosen deck and mode local to this tab, but share the latest work.
window.addEventListener('storage',event=>{
 if(event.key!==key||!event.newValue)return;
 let other;
 try{other=JSON.parse(event.newValue)}catch{return}
 if(!other||!Array.isArray(other.history))return;
 const mode=!!r.conf.exam,field=sessionKey(activeDeck,mode);
 if(other.round?.conf?.exam&&!other.examRound){other.examRound=other.round;other.round=null}
 const changed=!!other[field]&&JSON.stringify(r)!==JSON.stringify(other[field]);
 const redraw=changed||!practiceTab(tab)||db.dark!==other.dark||
  ['star','wrong'].some(k=>String(db[k])!==String(other[k]));
 const oldRound=r;
 Object.assign(db,other,{inExam:mode});
 r=db[field]||oldRound;db[field]=r;
 if(changed&&practiceTab(tab)&&popup.open)popup.close();
 if(redraw)render()
});
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function shuffle(list){let r=[...list];for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[j],r[i]]=[r[i],r[j]]}return r}
function sample(pool,n,first=false){
 const cap=Math.min(n,pool.length),initial=first&&pool.includes(41)&&cap>0;
 const chosen=initial?[41]:[];
 const lists=methods.map(m=>shuffle(pool.filter(i=>bank[i][0]===m&&!chosen.includes(i)))
  .sort((a,b)=>Number(db.seen.includes(a))-Number(db.seen.includes(b))));
 const herbs=new Set(chosen.map(i=>bank[i][1]));
 while(chosen.length<cap){
  const groups=shuffle(lists.filter(a=>a.length));
  if(!groups.length)break;
  if(initial&&chosen.length===1)groups.sort((a,b)=>Number(bank[a[0]][0]===bank[41][0])-Number(bank[b[0]][0]===bank[41][0]));
  for(const group of groups){
   if(chosen.length===cap)break;
   const idx=group.findIndex(i=>!herbs.has(bank[i][1])&&db.seen.includes(i)===db.seen.includes(group[0]));
   const id=group.splice(idx===-1?0:idx,1)[0];
   chosen.push(id);herbs.add(bank[id][1])
  }
 }
 return chosen
}
const defaults={unit:'all',method:'全部',herb:'全部',topic:'全部',n:20,exam:false};
function newRound(ids,c={},label=''){
 return {ids,orders:ids.map(()=>shuffle([0,1,2,3])),answers:ids.map(()=>null),pos:0,pick:null,conf:{...defaults,...c},label,done:false}
}
// Old sessions retain their IDs, options and place. New scopes have their own slots.
function switchDeck(t,exam=!!db.inExam){
 activeDeck=t;db.inExam=exam;
 const field=sessionKey(t,exam);
 if(t==='final'&&!db[field]){
  const c=Finals.defaultsFor(exam);
  db[field]=newRound(Finals.draw(Finals.pool(),c.n),c);
 }
 if(!db[field]){
  const isChem=t==='structures',pool=unitPool(t),old=db[slot(t,!exam)];
  const standard=activeUnit==='all'||activeUnit==='base';
  const c={...defaults,n:isChem||!standard?pool.length:20,...(old&&!old.label?old.conf:{}),unit:activeUnit,exam};
  let filtered=pool.filter(i=>inFilter(i,c));
  if(!filtered.length){Object.assign(c,{method:'全部',herb:'全部',topic:'全部'});filtered=pool}
  const ids=!exam&&!old&&isChem?pool.slice():sample(filtered,c.n,!exam&&!old&&standard&&!isChem);
  db[field]=newRound(ids,c);
 }
 save();return db[field]
}
let r=switchDeck(activeDeck);
function switchMode(exam){
 if(exam===r.conf.exam)return;
 r=switchDeck(activeDeck,exam);review=null;
 updateAddress();render();
 const modeBar=$('.scope-strip');
 if(modeBar.getBoundingClientRect().top<0)modeBar.scrollIntoView({block:'start'})
}
function modeBar(){
 const exam=r.conf.exam;
 const controls=[false,true].map((value,n)=>btn('switchMode',icon(value?'test':'cards',19)+(value?'模擬考試':'閃卡練習'),value===exam?'active':'',n,'aria-pressed="'+(value===exam)+'"')).join('');
 const open=btn('setup',icon('sliders',18)+'出題設定','link configure');
 const phone=r.done?'':btn('sheet',icon('grid',17)+stats(r).answered+' / '+r.ids.length,'link open-sheet','','aria-label="答題進度"');
 return '<section class="session-tools"><div class="session-switch" role="group" aria-label="作答模式">'+controls+'</div><div class="mode-note">'+(exam?'可回頭修改，交卷後看解析':'點選答案，立即看解析')+'</div><div class="quick-links">'+(!exam||r.done?Reader.bar():'')+open+phone+'</div></section>';
}
function updateAddress(){
 try{
  const u=new URL(location.href);
  u.hash='';
  if(activeUnit==='all'||activeDeck==='final')u.searchParams.delete('unit');else u.searchParams.set('unit',activeUnit);
  if(db.inExam)u.searchParams.set('mode','exam');
  else if(u.searchParams.has('mode'))u.searchParams.set('mode','flash');
  if(activeDeck==='structures'||activeDeck==='final')u.searchParams.set('deck',activeDeck);
  else u.searchParams.delete('deck');
  if(activeDeck==='final'&&Finals.focus!=='all')u.searchParams.set('focus',Finals.focus);
  else u.searchParams.delete('focus');
  if(u.href!==location.href)history.replaceState(null,'',u.href)
 }catch{}
}
// A lookup opened from a solution can return to the same review and scroll position.
let lookupOrigin=null;
function changeTab(t){
 if(t!=='markers') lookupOrigin=null;
 if(t==='markers') Markers.write();
 else if(practiceTab(t)){r=switchDeck(t);updateAddress()}
 else if(Markers.isRoute()) updateAddress();
 tab=t;review=null;listing='全部';render();window.scrollTo(0,0)
}
function selectFocus(k){
 if(tab!=='final'||Finals.focus===k)return;
 Finals.set(k);review=null;r=switchDeck('final',r.conf.exam);
 updateAddress();render();
 const bar=$('.fd-strip');if(bar&&bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})
}
function start(next){
 activeDeck=deckFor(next);
 if(activeDeck==='final')Finals.set(next.conf.focus||Finals.scopeOf(next.ids));
 else activeUnit=next.conf.unit||'all';
 r=next;db.inExam=r.conf.exam;db[sessionKey(activeDeck,r.conf.exam)]=r;
 review=null;tab=activeDeck;updateAddress();save();render();window.scrollTo(0,0)
}
function stats(s){
 let good=s.answers.filter(a=>a===0).length, answered=s.answers.filter(a=>a!=null).length;
 return {good,answered,wrong:answered-good,missing:s.ids.length-answered,n:s.ids.length,pct:Math.round(good/s.ids.length*100)}
}
function label(s){
 const c=s.conf,title=s.label||[c.herb==='全部'?c.method:c.herb,c.topic].filter(t=>t&&t!=='全部').join('・');
 if(s.ids.every(Finals.has))return ['期末刷題',title||Finals.short(c.focus||Finals.scopeOf(s.ids))].join('・');
 if(s.ids.some(Finals.has))return ['跨題庫複習',title].filter(Boolean).join('・');
 let area=c.unit&&c.unit!=='all'?units[c.unit]:'';
 if(!c.unit&&s.ids.every(id=>id<previousSize))area=units.base;
 const kind=s.ids.every(isPlate)?'結構看圖':s.ids.some(isPlate)?'混合練習':'';
 return [area,kind,title].filter(Boolean).join('・')||'綜合練習'
}
function btn(action,t,cl='',id='',attrs=''){return '<button type="button" data-do="'+action+'" data-id="'+id+'" class="'+cl+'" '+attrs+'>'+t+'</button>'}
function bookmark(id){
 let on=db.star.includes(id);
 return btn('bookmark',icon('star',23),'icon bookmark'+(on?' marked':''),id,'aria-label="'+(on?'取消收藏':'收藏題目')+'" aria-pressed="'+on+'" title="'+(on?'取消收藏':'收藏題目')+'"')
}
function theme(){
 document.documentElement.classList.toggle('dark',db.dark);
 $('.theme').innerHTML=icon(db.dark?'sun':'moon',21);
 $('.theme').setAttribute('aria-label',db.dark?'切換淺色模式':'切換深色模式')
}
function nav(){
 const isFinal=tab==='final';
 const bankRange=isFinal?Finals.ids:practiceTab(tab)&&activeUnit!=='all'?all.filter(i=>inUnit(i,activeUnit)):all.concat(Finals.ids);
 $('.titlerow h1').textContent=isFinal?'期末刷題':'中藥炮製學';
 $('.titlerow .seal').textContent=isFinal?'中炮':'期末';
 document.title=isFinal?'期末刷題｜本草習題室':'本草習題室｜中藥炮製學';
 const herbs=new Set(bankRange.map(id=>bank[id][1])).size;
 const studied=isFinal?db.seen.filter(Finals.has).length:0;
 const caption=studied?'已練 '+studied+' / ':bankRange.length===bank.length?'全站 ':'共 ';
 $('.meta').innerHTML=icon('stack',18)+'5 大考點<i></i>'+icon('leaf',18)+herbs+' 味藥材<i></i>'+icon('paper',18)+caption+bankRange.length+' 題';
 const small={wrong:'錯題<span class="fd-crop">本</span>',star:'<span class="fd-crop">我的</span>收藏',log:'<span class="fd-crop">練習</span>紀錄'};
 $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>btn('tab',icon(k,19)+'<span>'+(small[k]||v)+'</span>'+(k==='wrong'&&db.wrong.length?'<sup>'+db.wrong.length+'</sup>':''),k===tab?'on':'',k,'aria-label="'+v+'" '+(k===tab?'aria-current="page"':''))).join('');
}
function render(){
 theme();nav();
 main.classList.toggle('is-set',tab==='structures');
 main.classList.toggle('fd-deck',tab==='final');
 main.classList.toggle('fd-inset',tab==='final'||!!review&&review.ids.every(Finals.has));
 main.innerHTML=tab==='markers'?Markers.view(!!lookupOrigin):review?result(review,true):practiceTab(tab)?(tab==='final'?Finals.strip():scopeStrip())+modeBar()+(r.done?result(r):quiz()):tab==='log'?historyView():library();
 $('#foot').innerHTML=(tab==='final'?'<span>依課堂資料出題，僅供複習，不作為自行炮製或用藥的依據。</span>':'')+
  (canSave?'<span>作答紀錄保存在這個瀏覽器</span>':'<span>瀏覽器未開放儲存，關閉後紀錄將消失。</span>');
 const current=$('.numbers .here');
 if(current)current.parentElement.scrollTop=Math.max(0,current.offsetTop-103);
}
function tag(q,answered=false){return '<span class="tag herb">'+icon('leaf',15)+q[1]+'</span><span class="tag topic">'+q[2]+'</span>'+(answered?'<span class="tag method">'+q[0]+'</span>':'')}
function grid(){
 const {n,answered,good,wrong}=stats(r),exam=r.conf.exam;
 return '<div class="bar"><span style="width:'+answered*100/n+'%"></span></div><div class="numbers">'+r.answers.map((a,j)=>{
 let state=a==null?'idle':exam?'filled':a===0?'right':'err',status={idle:'未作答',filled:'已作答',right:'答對',err:'答錯'}[state];
 return btn('jump',j+1,state+(r.pos===j?' here':''),j,'aria-label="第 '+(j+1)+' 題，'+status+'" '+(j===r.pos?'aria-current="step"':''))
 }).join('')+'</div><div class="legend">'+(exam?'<span class="filled">已作答 '+answered+'</span>':'<span class="right">答對 '+good+'</span><span class="err">答錯 '+wrong+'</span>')+'<span class="idle">未答 '+(n-answered)+'</span></div>'
}
function board(){
 const {n,answered}=stats(r),c=r.conf;
 return '<aside><section class="box board"><div class="row"><h2>'+icon('grid',19)+'答題進度</h2><span class="frac"><strong>'+answered+'</strong> / '+n+'</span></div>'+grid()+'<div class="submitrow">'+btn('finish',icon('send',18)+(c.exam?'交卷看成績':'結束練習'),'btn outlined wide')+'</div></section>'+
 '<section class="box config"><div class="row"><h2>'+icon('stack',19)+'本回範圍</h2>'+btn('setup','調整','link')+'</div><div class="details">'+label(r)+'<b>·</b>'+n+' 題</div><p>'+(tab==='final'?Finals.barText(r):'不限時，兩種模式分開記錄進度。')+'</p></section></aside>'
}
function quiz(){
 const p=r.pos,id=r.ids[p],q=bank[id],a=r.answers[p],marked=a!==null,exam=r.conf.exam,locked=marked&&!exam,selected=marked?a:r.pick,last=p===r.ids.length-1,complete=stats(r).missing===0;

 let top='<div class="row qtop"><div class="flex"><strong>第 '+(p+1)+' 題</strong><div class="rule"></div>'+tag(q)+'</div>'+bookmark(id)+'</div>';
 const pic=q[9],four=pic?.style==='four',short=!!pic&&q.slice(4,8).every(t=>[...t].length<=24);
 let form='<h2 class="prompt" id="question">'+q[3]+'</h2>'+(!exam?(Finals.has(id)&&!locked?Finals.hint(id):Reader.entry(id,locked,r.orders[p])):'')+plate(id,locked,r.orders[p],true)+'<div class="choices'+(four?' choice-four':short?' choice-two':'')+'" role="group" aria-labelledby="question">'+r.orders[p].map((k,j)=>{
 const state=locked?(k===0?'right':k===a?'err':''):k===selected?'selected':'';
 const sym=state==='right'?icon('good',22):state==='err'?icon('bad',22):state==='selected'?icon('radio',21):'';
 return btn('choose','<span class="alpha">'+'ABCD'[j]+'</span>'+(four?plateOption(pic,k,locked):'<span>'+q[4+k]+'</span>')+sym,'choice '+state,k,'aria-pressed="'+(k===selected)+'" '+(locked?'disabled':''))
 }).join('')+'</div>';
 let msg=locked?'<div class="feedback '+(a===0?'hit':'miss')+'" role="status"><strong>'+icon(a===0?'good':'bad',19)+(a===0?'答對了':'正確答案是 '+'ABCD'[r.orders[p].indexOf(0)])+'<span>'+q[0]+' · '+q[1]+'</span></strong>'+q[8]+Markers.answerLink(q[1])+'</div>':'';
 const noMore=last&&complete,canSkip=!locked&&!exam;
 let action=noMore?btn('finish',exam?'交卷':'查看成績','btn primary'):last&&stats(r).missing>(marked?0:1)?btn('pending','前往未答題','btn primary'):last?btn('finish',exam?'交卷':'結束練習','btn primary'):btn('next',canSkip?'稍後作答':'下一題',canSkip?'btn light':'btn primary');
 let controls='<div class="row controls">'+btn('prev','上一題','btn light','',p===0?'disabled':'')+'<div class="flex">'+(exam&&!last?btn('finish','交卷','btn text hand-in'):'')+action+'</div></div>';
 let hint='<div class="shortcuts">'+icon('key',17)+'<kbd>1–4</kbd> 選擇答案 <em></em><kbd>Enter</kbd> 下一題</div>';
 return '<div class="workspace"><div class="left"><article class="box question'+(pic?' image-question':'')+'">'+top+form+msg+(locked?Reader.pathway(id):'')+controls+'</article>'+hint+'</div>'+board()+'</div>'
}
function mark(id,val){
 db.wrong=db.wrong.filter(i=>i!==id);if(val!==0)db.wrong.unshift(id);
 if(!db.seen.includes(id))db.seen.push(id)
}
function choose(k){
 if(r.done||!r.ids.length||![0,1,2,3].includes(k))return;
 if(!r.conf.exam&&r.answers[r.pos]!==null)return;
 r.answers[r.pos]=k;r.pick=null;
 if(!r.conf.exam)mark(r.ids[r.pos],k);
 save();render();
 if(r.conf.exam)return;
 const fb=$('.feedback');
 if($('.image-question')&&fb){
   const plate=$('.plate-wrap'),ctrl=$('.controls');
   if(ctrl.getBoundingClientRect().bottom-plate.getBoundingClientRect().top<innerHeight-28){
    if(plate.getBoundingClientRect().top<4||ctrl.getBoundingClientRect().bottom>innerHeight)plate.scrollIntoView({block:'start'});
   }else fb.scrollIntoView({block:'center'});
   return;
 }
 if(fb&&$('.controls').getBoundingClientRect().bottom>innerHeight)$('.controls').scrollIntoView({block:'end',behavior:'smooth'})
}
function jump(p){
 if(p<0||p>=r.ids.length)return;
 r.pos=p;r.pick=null;save();render();
 const q=$('.question');if(q&&q.getBoundingClientRect().top<0)q.scrollIntoView({block:'start'})
}
function nextUnanswered(skip=false){
 for(let t=1;t<r.ids.length;t++){let j=(r.pos+t)%r.ids.length;if(r.answers[j]===null)return jump(j)}
 if(skip&&r.ids.length>1)jump((r.pos+1)%r.ids.length);
 else if(r.answers[r.pos]===null)toast('只剩這一題尚未作答');else finish()
}
function show(title,body){
 popup.innerHTML='<div class="row dialoghead"><h2 id="dialogTitle">'+title+'</h2>'+btn('close',icon('close'),'icon','','aria-label="關閉"')+'</div>'+body;
 if(!popup.open)popup.showModal();popup.scrollTop=0;
}
function finish(){
 const s=stats(r);
 if(s.missing||r.conf.exam){
 const warning=s.missing?'還有 '+s.missing+' 題未作答。未答題不給分，也不會加入錯題本。':'所有題目都已作答。交卷後就不能再改答案。';
 show(r.conf.exam?'確認交卷':'結束這回練習？','<p>已完成 '+s.answered+' / '+s.n+' 題。'+warning+'</p><div class="dialogactions">'+btn(s.missing?'backToPending':'close',s.missing?'繼續作答':'檢查答案','btn light')+btn('submit',r.conf.exam?'確定交卷':'結束練習','btn primary')+'</div>')

 }else submit()
}
function submit(){
 if(r.done)return;
 if(r.conf.exam)r.answers.forEach((a,i)=>{if(a!==null)mark(r.ids[i],a)});
 r.pick=null;r.done=true;r.date=Date.now();
 db.history.unshift(JSON.parse(JSON.stringify(r)));db.history=db.history.slice(0,80);
 save();render();window.scrollTo(0,0)
}
function deckPool(){return activeDeck==='final'?Finals.pool('all'):unitPool(activeDeck)}
function filterPool(){
 return deckPool().filter(i=>inFilter(i,conf))
}
function selections(name,items){
 return '<div class="select"><select aria-label="'+({herb:'藥材',topic:'考點',method:'炮製法'}[name])+'" data-name="'+name+'">'+['全部',...items].map(t=>'<option value="'+t+'" '+(conf[name]===t?'selected':'')+'>'+(t==='全部'?({herb:'全部藥材',topic:'全部考點',method:'全部炮製法'}[name]):t)+'</option>').join('')+'</select>'+icon('down',17)+'</div>'
}
function setup(){
 const base=deckPool(),methodSet=methods.filter(m=>base.some(id=>bank[id][0]===m));
 if(!methodSet.includes(conf.method))conf.method='全部';
 const isFinal=activeDeck==='final';
 conf.unit=isFinal?'all':activeUnit;
 const chosen=base.map(i=>bank[i]).filter(q=>conf.method==='全部'||q[0]===conf.method);
 const herbs=[...new Set(chosen.map(q=>q[1]))];
 if(!herbs.includes(conf.herb))conf.herb='全部';
 const available=[...new Set(chosen.filter(q=>conf.herb==='全部'||q[1]===conf.herb).map(q=>q[2]))];
 const topics=isFinal?Finals.sortedTopics(available):available;
 if(!topics.includes(conf.topic))conf.topic='全部';
 if(isFinal)conf.focus=Finals.focusFor(conf.topic);
 const pool=filterPool(),max=base.length;
 const sizes=[5,10,20,50].filter(n=>n<pool.length).concat(max);
 const size=sizes.includes(conf.n)?conf.n:max;
 const roundSize=Math.min(size,pool.length);conf.n=size;
 show(isFinal?'期末刷題設定':activeDeck==='structures'?'結構看圖設定':'練習設定','<section class="prefs"><h3>作答方式</h3><div class="modes">'+[false,true].map((test,i)=>btn('mode','<strong>'+(test?'模擬考試':'閃卡練習')+'</strong><small>'+(test?'交卷後公布答案':'點選後立即看解析')+'</small>',conf.exam===test?'active':'',i,'aria-pressed="'+(test===conf.exam)+'"')).join('')+'</div>'+
 '<h3>出題範圍 <small>'+(isFinal?Finals.title(conf.focus):units[activeUnit])+'</small></h3><div class="filter">'+selections('method',methodSet)+selections('herb',herbs)+selections('topic',topics)+'</div>'+
 '<h3>每回題數 <small>範圍內共 '+pool.length+' 題</small></h3><div class="sizes">'+sizes.map(n=>btn('size',n===max?'全部':n+' 題',size===n?'active':'',n,'aria-pressed="'+(size===n)+'"')).join('')+'</div></section>'+
 '<p class="helper">'+(isFinal?'不限時。五項混合時平均抽題，優先抽尚未作答的題目。各考點及模式分開保存進度。':'不限時，每回隨機抽題並打亂選項。各範圍與模式分開保存進度。')+'</p>'+btn('generate',(conf.exam?'開始考試':'開始練習')+'（'+roundSize+' 題）','btn primary wide'))
}
function repeat(ids,name,exam=false){
 if(!ids.length)return;
 const unit=!ids.some(Finals.has)&&ids.every(id=>inUnit(id,activeUnit))?activeUnit:'all';
 const focus=ids.every(Finals.has)?Finals.scopeOf(ids):undefined;
 retry=newRound(shuffle(ids),{...defaults,unit,n:ids.length,exam,focus},name);
 const dest=deckFor(retry),old=db[sessionKey(dest,exam,unit,focus)];
 if(old&&!old.done&&(stats(old).answered||old.pick!==null)){
 show('開始新練習？','<p>「'+tabs[dest]+'」這回已答 '+stats(old).answered+' 題。開始新練習會取代該回進度，已儲存的錯題與收藏會保留。</p><div class="dialogactions">'+btn('close','取消','btn light')+btn('replace','開始新練習','btn primary')+'</div>')
 }else start(retry)
}
function reviewItem(id,s=null,j=0){
 let q=bank[id],a=s?s.answers[j]:null,order=s?s.orders[j]:[0,1,2,3];
 let state=s?(a===null?'未作答':a===0?'答對':'答錯'):'';
 return '<details class="box entry"><summary><div><div class="flex">'+(s?'<span class="outcome '+(a===null?'idle':a===0?'right':'err')+'">'+(j+1)+'. '+state+'</span>':'')+tag(q)+(q[9]?'<span class="tag figtag">'+icon('structures',15)+'看圖</span>':'')+'</div><h3>'+q[3]+'</h3></div>'+icon('down')+'</summary><div class="solution">'+plate(id,true,order)+(s?order.map((k,b)=>'<div class="line '+(k===0?'right':k===a?'err':'')+'"><b>'+'ABCD'[b]+'</b><span>'+q[4+k]+'</span>'+(k===a?'<small>你的答案</small>':'')+(k===0?icon('good',17):k===a?icon('bad',17):'')+'</div>').join(''):'<strong>正解　'+q[4]+'</strong>')+'<p>'+q[8]+'</p>'+Markers.answerLink(q[1])+Reader.review(id,order)+'<div class="row"><small>'+q[0]+' · '+q[1]+'</small><div class="flex">'+(tab==='wrong'?btn('remove','移出錯題本','link',id):'')+bookmark(id)+'</div></div></div></details>'
}
function result(s,past){
 let {n,good,wrong,missing,pct}=stats(s),redo=s.ids.filter((id,j)=>s.answers[j]!==0);
 const more=!past&&s.ids.every(Finals.has)&&!s.label?btn('nextBatch','下一回','btn primary'):'';
 return '<div class="collection"><div class="box score"><div class="pct" style="--arc:'+pct+'%"><strong>'+pct+'%</strong></div><div><small>'+label(s)+' ・ '+(s.conf.exam?'模擬考試':'閃卡練習')+'</small><h2>共 '+n+' 題，答對 '+good+' 題</h2><p>答錯 '+wrong+' 題　未作答 '+missing+' 題</p></div><div class="scoreBtns">'+(past?btn('tab','返回紀錄','btn light','log'):btn('setup','新練習','btn light'))+(redo.length?btn('fix',more?'重練 '+redo.length+' 題':missing?'重練錯題與未答題':'錯題重練',more?'btn outlined':'btn primary'):btn('again','再練一次',more?'btn outlined':'btn primary'))+more+'</div></div>'+Finals.summary(s)+'<div class="row listhead"><h2>答案與解析</h2><small>點選題目查看詳解</small></div>'+s.ids.map((id,i)=>reviewItem(id,s,i)).join('')+'</div>'
}
function empty(k){
 return '<div class="box empty">'+icon(k,42)+'<h2>'+({star:'還沒有收藏的題目',wrong:'目前沒有錯題',log:'還沒有練習紀錄'}[k])+'</h2><p>'+({star:'點選題目右上方的書籤，就能把題目留在這裡。',wrong:'答錯的題目會自動收進這裡，重練答對後就會移除。',log:'交卷後，你可以在這裡查看成績與每題解析。'}[k])+'</p>'+btn('tab','回到練習','btn primary',activeDeck)+'</div>'
}
function includeSaved(i){
 if(listing==='期末刷題')return Finals.has(i);
 if(Finals.has(i))return listing==='全部'||bank[i][0]===listing;
 if(listing===units.a||listing===units.b||listing===units.base)return groupId(i)===Object.keys(units).find(x=>units[x]===listing);
 return listing==='全部'||(listing==='結構看圖'?isPlate(i):listing==='一般題'?!isPlate(i):bank[i][0]===listing)
}
function library(){
 const saved=db[tab],ids=saved.filter(includeSaved),legacy=saved.filter(i=>!Finals.has(i));
 if(!saved.length)return empty(tab);
 return '<div class="collection"><div class="row listhead"><h2>'+tabs[tab]+' <small>'+ids.length+' 題</small></h2>'+btn('replay',icon('redo',17)+(tab==='wrong'?'重練錯題':'練習收藏題'),'btn primary')+'</div><div class="chips">'+['全部',...(saved.some(Finals.has)?['期末刷題']:[]),...['base','a','b'].filter(u=>legacy.some(id=>inUnit(id,u))).map(u=>units[u]),...(legacy.some(isPlate)?['結構看圖']:[]),...(legacy.some(i=>!isPlate(i))?['一般題']:[]),...methods.filter(m=>saved.some(id=>bank[id][0]===m))].map(m=>btn('filter',m,listing===m?'active':'',m)).join('')+'</div><p class="helper">'+(tab==='wrong'?'重練答對後自動移出錯題本。':'點選題目查看答案與解析。')+'</p>'+ids.map(id=>reviewItem(id)).join('')+'</div>'
}
function historyView(){
 if(!db.history.length)return empty('log');
 return '<div class="collection"><div class="row listhead"><h2>練習紀錄</h2><small>最近 '+db.history.length+' 回</small></div>'+db.history.map((s,i)=>{
 let {n,good,pct}=stats(s);
 return btn('history','<div class="stat">'+pct+'%</div><div><h3>'+label(s)+' · '+(s.conf.exam?'模擬考試':'閃卡練習')+'</h3><small>'+new Date(s.date).toLocaleString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+'</small></div><span>答對 '+good+' / '+n+'</span>','box hist',i)
 }).join('')+'</div>'
}
function toggleList(k,id){let a=db[k],has=a.includes(id);if(has)db[k]=a.filter(i=>i!==id);else a.unshift(id);
 if(tab===k&&!db[k].some(includeSaved))listing='全部';
 save();
 const tipOpen=!!main.querySelector('.fd-hint[open]');
 const open=new Set([...main.querySelectorAll('.entry[open] h3')].map(e=>e.textContent));
 render();
 main.querySelectorAll('.entry').forEach(e=>{if(open.has(e.querySelector('h3').textContent))e.open=true});
 if(tipOpen&&main.querySelector('.fd-hint'))main.querySelector('.fd-hint').open=true;
 toast(k==='wrong'?'已移出錯題本':has?'已取消收藏':'已加入我的收藏')
}
document.addEventListener('change',ev=>{const name=ev.target.dataset.name;if(!name)return;conf[name]=ev.target.value;if(name==='method')conf.herb='全部';setup()});
popup.addEventListener('click',e=>{if(e.target===popup&&e.clientX!==0){let b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}});
document.addEventListener('click',e=>{
 const link=e.target.closest('.mk-answer');
 if(link && !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
  lookupOrigin={href:location.href,tab,review,listing,y:window.scrollY,
    index:[...main.querySelectorAll('.mk-answer')].indexOf(link),
    open:[...main.querySelectorAll('.entry')].map(e=>e.open)};
  return
 }
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 let {do:act,id}=b.dataset,idx=Number(id),s=review||r;
 if(act==='viewPlate'){plateZoom(b);return}
 if(act==='scale'){setPlateZoom(idx);return}
 if(act==='annotate'){toggleDiagram(b);return}
 if(popup.open&&!['mode','size'].includes(act))popup.close();
 switch(act){
 case 'lookupBack':if(lookupOrigin)history.back();break;
 case 'tab':changeTab(id);break;
 case 'focus':selectFocus(id);break;
 case 'finalRetry':Finals.retry(s,id);break;
 case 'nextBatch':if(r.done&&activeDeck==='final')Finals.next(r);break;
 case 'unit':useUnit(id);break;
 case 'theme':db.dark=!db.dark;theme();save();break;
 case 'choose':choose(idx);break;
 case 'bookmark':toggleList('star',idx);break;
 case 'remove':toggleList('wrong',idx);break;
 case 'switchMode':switchMode(idx===1);break;
 case 'prev':jump(r.pos-1);break;
 case 'next':jump(r.pos+1);break;
 case 'jump':jump(idx);break;
 case 'skip':nextUnanswered(true);break;
 case 'pending':nextUnanswered();break;
 case 'finish':finish();break;
 case 'submit':submit();break;
 case 'backToPending':if(r.answers[r.pos]!==null&&stats(r).missing)nextUnanswered();break;
 case 'setup':conf=r.label?(activeDeck==='final'?{...defaults,...Finals.defaultsFor(r.conf.exam)}:{...defaults,n:activeDeck==='structures'?deckPool().length:20,exam:r.conf.exam}):{...r.conf}; setup();break;
 case 'sheet':show('答題進度',grid()+btn('finish',r.conf.exam?'交卷看成績':'結束練習','btn primary wide'));let curr=popup.querySelector('.here');if(curr)curr.parentNode.scrollTop=Math.max(curr.offsetTop-115,0);break;
 case 'mode':conf.exam=idx===1;setup();break;
 case 'size':conf.n=idx;setup();break;
 case 'generate':{
  const pool=filterPool(),size=Math.min(pool.length,conf.n);
  if(!size){toast('請重新選擇出題範圍');break}
  const fresh=newRound(activeDeck==='final'?Finals.draw(pool,size):sample(pool,size),conf),old=db[sessionKey(activeDeck,conf.exam,conf.unit,conf.focus)];
  if(old&&!old.done&&stats(old).answered){
   retry=fresh;
   show('重新出題？','<p>這個模式已答 '+stats(old).answered+' 題。開始後會替換這回進度，另一個模式、收藏和錯題都會保留。</p><div class="dialogactions">'+btn('close','取消','btn light')+btn('replace','重新出題','btn primary')+'</div>')
  }else start(fresh);
  break;
 }
 case 'filter':listing=id;render();break;
 case 'history':review=db.history[idx];render();window.scrollTo(0,0);break;
 case 'replay':repeat(db[tab].filter(includeSaved),tab==='wrong'?'錯題重練':'收藏練習');break;
 case 'fix':repeat(s.ids.filter((id,i)=>s.answers[i]!==0),'加強練習');break;
 case 'again':repeat(s.ids,'再練一次',s.conf.exam);break;
 case 'replace':start(retry);break;
 }
});
document.addEventListener('keydown',e=>{
 if(Reader.isOpen())return;
 if(popup.open&&popup.classList.contains('viewer')&&['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
  e.preventDefault();setPlateZoom(e.key==='0'?0:e.key==='-'?-1:1);return
 }
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||popup.open||!practiceTab(tab)||r.done||review)return;
 if(/^[1-4]$/.test(e.key))choose(r.orders[r.pos][Number(e.key)-1]);
 if(e.key==='ArrowLeft')jump(r.pos-1);
 if(e.key==='ArrowRight')jump(r.pos+1);
 if(e.key==='Enter'&&!e.target.closest('button')){
  e.preventDefault();
  if(r.pos<r.ids.length-1)jump(r.pos+1);
  else if(stats(r).missing)nextUnanswered();else finish()
 }
});
initViewer();
window.addEventListener('hashchange',()=>{
 if(Markers.isRoute()){Markers.read();changeTab('markers');return}
 const origin=lookupOrigin;
 if(origin && origin.href===location.href){
  lookupOrigin=null;tab=origin.tab;review=origin.review;listing=origin.listing;
  render();
  main.querySelectorAll('.entry').forEach((e,i)=>{e.open=!!origin.open[i]});
  main.querySelectorAll('.mk-answer')[origin.index]?.focus({preventScroll:true});
  window.scrollTo(0,origin.y);
 }else changeTab(findDeck())
});
render();
Reader.init();
