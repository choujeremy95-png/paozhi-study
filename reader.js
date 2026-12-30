// Tutorial state and mini-checks are deliberately separate from scored rounds.
const Reader=(()=>{
 const {terms,lessons,guides,general}=StudyNotes;
 const lessonKeys=Object.keys(lessons),ids=Object.keys(guides).map(Number);
 const box=document.getElementById('reader'),progressKey='paozhi.reader.v1';
 const $r=s=>box.querySelector(s);
 const seq=(n=4)=>Array.from({length:n},(_,i)=>i);
 const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pad=n=>String(n).padStart(2,'0');
 const number=key=>lessonKeys.indexOf(key)+1;
 const btn=(action,label,key='',cl='',attrs='')=>'<button type="button" data-read="'+action+'" data-key="'+e(key)+'" class="'+cl+'" '+attrs+'>'+label+'</button>';
 const big=(action,label,key,disabled=false)=>btn(action,label,key,'rd-go',disabled?'disabled':'');
 const soft=(action,label,key,disabled=false)=>btn(action,label,key,'rd-soft',disabled?'disabled':'');
 const chevron=(side='right')=>'<span aria-hidden="true" class="rd-chevron rd-'+side+'">'+icon('down',16)+'</span>';
 const pill=s=>'<span class="rd-kicker">'+s+'</span>';
 const learnBar=()=>btn('home',icon('structures',19)+'結構入門','','link rd-entry','aria-haspopup="dialog"');
 const isOpen=()=>box.open;
 const readProgress=()=>{try{const saved=JSON.parse(localStorage.getItem(progressKey));return Array.isArray(saved)?saved:[]}catch{return []}};
 let passed=new Set(readProgress()),v=null,trail=[],fromQuiz=false,watchFocus=null;
 function markRead(k){
  for(const id of readProgress())passed.add(id);
  passed.add(k);
  try{localStorage.setItem(progressKey,JSON.stringify([...passed]))}catch{}
 }
 function entry(id,solved,order,reviewing=false){
  const guide=guides[id],related=general[id];
  if(!guide&&!related)return '';
  const tip=guide?guide.locate:related.hint;
  const caption=solved?'看完整解說':guide?'帶我看圖':related.lesson==='data'?'讀題重點':'看圖學觀念';
  const open=btn('connect',icon('structures',18)+caption,id,'rd-open','data-seq="'+order.join('')+'" data-state="'+(reviewing?'review':solved?'done':'live')+'" aria-haspopup="dialog"');
  if(reviewing)return '<div class="rd-saved">'+open+'</div>';
  const hint=btn('hint','<span>先給我提示</span>'+icon('down',15),'','rd-hint','aria-expanded="false" aria-controls="rd-hint-text"');
  return '<div class="rd-helper"><div>'+open+(solved?'<span class="rd-after">'+(guide?'對照重點與原圖':'複習本題觀念')+'</span>':hint)+'</div>'+
   (!solved?'<p id="rd-hint-text" hidden>'+e(tip)+'</p>':'')+'</div>'
 }
 const reviewLink=(id,order)=>entry(id,true,order,true);
 const course=key=>({type:'lesson',key});
 const guidePage=(id,options={})=>({type:'guide',id,order:shuffle(seq()),step:0,...options});
 const listing=type=>({type,query:'',todo:false});
 const pop=()=>box.close();
 function go(page,push=true){
  if(v&&push){
   v.y=$r('.rd-scroll')?.scrollTop||0;
   const active=document.activeElement;
   v.focus=active?.dataset.read?[active.dataset.read,active.dataset.key]:null;
   trail.push(v)
  }
  v=page;paint()
 }
 function begin(page,quiz=false,opener=document.activeElement){
  if(box.open)return;
  trail=[];v=null;fromQuiz=quiz;watchFocus=opener;
  passed=new Set([...passed,...readProgress()]);go(page,false)
 }
 function back(){
  if(!trail.length)return pop();
  v=trail.pop();paint(v.y||0,v.focus)
 }
 function startLesson(){
  const key=lessonKeys.find(k=>!passed.has(k))||lessonKeys[0];
  begin(course(key))
 }
 function finishButton(){
  return soft('close',watchFocus?.dataset.state==='marker'?'回指標成分':fromQuiz?'回原題':'回題庫')
 }
 function header(){
  const active=v.type==='terms'?'terms':['guide','trial','names'].includes(v.type)?'atlas':v.type==='atlas'?'atlas':'lesson';
  const section=(k,label)=>btn('section',label,k,'rd-tab',active===k?'aria-current="page"':'');
  return '<div class="rd-head">'+(trail.length?btn('back',chevron('left'),'','rd-x','aria-label="返回上一頁" title="返回上一頁"'):'<span class="rd-icon">'+icon('structures',22)+'</span>')+
   '<div class="rd-tabs" role="group" aria-label="導讀主選單">'+section('lesson','結構入門')+section('atlas','藥材圖鑑')+section('terms','符號速查')+'</div>'+
   btn('close',icon('close',21),'','rd-x','aria-label="關閉導讀" title="關閉導讀"')+'</div>'
 }
 function heading(head,main){
  return '<div class="rd-title">'+pill(head)+'<h2 tabindex="-1" id="rd-title">'+e(main)+'</h2></div>'
 }
 function knowledge(keys){
  const hot=v.term&&keys.includes(v.term)?terms[v.term]:null;
  return '<div class="rd-words"><div class="rd-tags"><span>點開看意思</span>'+keys.map(k=>
   btn('word',e(terms[k].label),k,'rd-term','aria-expanded="'+(v.term===k)+'" aria-controls="rd-meaning"')).join('')+
   '</div><div id="rd-meaning" aria-live="polite">'+(hot?'<div class="rd-gloss"><strong>'+e(hot.name)+'</strong>　'+e(hot.meaning)+(v.key!==hot.lesson?btn('lesson','看圖例'+chevron(),hot.lesson,'rd-inline'):'')+'</div>':'')+'</div></div>'
 }
 function relatedLesson(key){
  return btn('lesson',icon('practice',18)+'<span>先學<b>'+e(lessons[key].title)+'</b></span>'+chevron(),key,'rd-more')
 }
 function example(id,label='搭配題圖'){
  const q=bank[id];
  return btn('example','<span class="rd-thumb">'+chemicalSVG(q[9].frame[0],false)+'</span><span><small>'+label+' · '+e(q[1])+'</small><b>'+e(guides[id].title)+'</b></span>'+chevron(),id,'rd-example')
 }
 function progress(){
  const n=lessonKeys.filter(k=>passed.has(k)).length;
  return '<div class="rd-progress" aria-label="答對 '+n+' 課，共 '+lessonKeys.length+' 課">'+
   '<div aria-hidden="true">'+lessonKeys.map(k=>'<i class="'+(passed.has(k)?'rd-pass':k===v.key?'rd-current':'')+'"></i>').join('')+'</div>'+
   '<span>已答對 '+n+' / '+lessonKeys.length+'</span></div>'
 }
 function challenge(){
  const item=v.type==='lesson'?lessons[v.key]:guides[v.id];
  const {prompt,choices,explain}=item.check;
  v.options??=shuffle(seq(choices.length));
  const done=v.picked!=null,ok=v.picked===0;
  const buttons=v.options.map(k=>btn('check',(done&&k===0?icon('good',17):done&&v.picked===k?icon('bad',17):'')+e(choices[k]),k,'rd-answer'+(done&&k===0?' rd-correct':v.picked===k?' rd-wrong':''),done?'disabled':'')).join('');
  return '<div class="rd-challenge"><div class="rd-checkline"><strong>試試看</strong><span>不計入成績</span></div><p>'+e(prompt)+'</p><div class="rd-options">'+buttons+'</div>'+
    '<div class="rd-reply" role="status">'+(done?'<div class="'+(ok?'rd-hit':'rd-miss')+'"><b>'+(ok?'答對了':'再看一次')+'</b>　'+e(explain)+' '+btn('retry','再試一次','','rd-inline')+'</div>':'')+'</div></div>'
 }
 function lesson(){
  const k=v.key,item=lessons[k],num=number(k),last=num===lessonKeys.length;
  const select='<label class="rd-select"><select aria-label="選擇入門課程" id="rd-lessons">'+lessonKeys.map(key=>'<option value="'+key+'" '+(k===key?'selected':'')+'>'+pad(number(key))+'　'+e(lessons[key].title)+(passed.has(key)?'　✓':'')+'</option>').join('')+'</select>'+icon('down',18)+'</label>';
  const body='<div class="rd-track">'+select+progress()+'</div><h2 id="rd-title" tabindex="-1">'+e(item.headline)+'</h2><p class="rd-intro">'+e(item.why)+'</p>'+
   ReaderArt.draw(k)+'<p class="rd-read">'+e(item.read)+'</p>'+knowledge(item.terms)+challenge()+example(item.example,'用這張圖練習');
  return [body,(trail.length?soft('back','返回上一頁'):soft('page','上一課',num-2,num===1))+
   (v.picked===0&&trail.length?big('back','回去試試看'):last?big('section','看藥材圖鑑','atlas'):big('page','下一課'+chevron(),num))]
 }
 // An arrow means a sequence. Plain neighbouring cells are comparisons only.
 const paths={"2":{"title":"糖苷鍵水解","sequence":true,"blocks":[["黃芩苷","O–GlcA"],["黃芩素","原位留下 OH"]],"note":"釋出葡萄糖醛酸。"},
 "4":{"title":"水解後再氧化","sequence":true,"blocks":[["黃芩苷","帶糖"],["黃芩素","黃色"],["氧化後","切面變綠"]],"note":""},
 "12":{"title":"比氮的電荷","sequence":false,"blocks":[["小檗鹼","N⁺"],["四氫小檗鹼","中性 N"]],"note":""},
 "17":{"title":"每次少一個糖基","sequence":true,"blocks":[["知母皂苷 AⅢ","2 個糖基"],["知母皂苷 AⅠ","1 個糖基"],["Sarsasapogenin","苷元"]],"note":""},
 "22":{"title":"第 8 位去糖","sequence":true,"blocks":[["Emodin-8-glucoside","帶葡萄糖基"],["Emodin","大黃素"]],"note":""},
 "27":{"title":"α 型骨架保留","sequence":true,"blocks":[["乙醯化 α-乳香酸","–OAc"],["α-乳香酸","–OH"]],"note":""},
 "32":{"title":"接受質子","sequence":true,"blocks":[["中性三級胺","R₃N"],["質子化的胺","R₃NH⁺"]],"note":"醋酸根作為對離子，與帶正電的胺形成鹽。"},
 "35":{"title":"比較糖基數","sequence":false,"blocks":[["柴胡皂苷 A","2 個"],["柴胡皂苷 C","3 個"],["柴胡皂苷 D","2 個"]],"note":""},
 "37":{"title":"開環後去糖","sequence":true,"blocks":[["柴胡皂苷 A","有氧橋"],["柴胡皂苷 B₁","氧橋打開"],["Prosaikogenin A","部分去糖"],["Saikogenin A","完全去糖"]],"note":"另一條路徑由柴胡皂苷 A 直接去糖，得到 Saikogenin F。"},
 "42":{"title":"雙鍵仍在","sequence":false,"blocks":[["Z-藁本內酯","高優先序基團同側"],["E-藁本內酯","高優先序基團異側"]],"note":""},
 "47":{"title":"只比苯環上的取代基","sequence":false,"blocks":[["反式阿魏酸","–OH、–OCH₃"],["反式咖啡酸","–OH、–OH"]],"note":""},
 "57":{"title":"水解的是甲酯","sequence":true,"blocks":[["Loganin","–COOCH₃、帶 Glc"],["Loganic acid","–COOH、帶 Glc"]],"note":""},
 "62":{"title":"先水解，再二聚","sequence":true,"blocks":[["毛茛苷","帶糖"],["原白頭翁素","環外有雙鍵"],["白頭翁素","中央新增四員環"]],"note":"最後一步要用兩個原白頭翁素分子。"},
 "67":{"title":"找對反應位置","sequence":false,"blocks":[["去糖","糖苷鍵"],["氧化還原線索","雙鍵"]],"note":""},
 "72":{"title":"龍膽苦苷水解","sequence":true,"blocks":[["帶糖","R–O–Glc"],["苷元","R–OH"]],"note":"此處與苷元分開的是葡萄糖。"},
 "75":{"title":"耐斯糖的四個單元","sequence":false,"blocks":[["Glc","葡萄糖"],["Fru","果糖"],["Fru","果糖"],["Fru","果糖"]],"note":"此圖只計數，不代表完整的鍵結方式。"},
 "77":{"title":"第 1 位去甲基","sequence":true,"blocks":[["Rubiadin-1-methyl ether","–OCH₃"],["Rubiadin","–OH"]],"note":""},
 "82":{"title":"兩種變化分開算","sequence":false,"blocks":[["松脂醇雙葡萄糖苷","2 個糖基 → 0 個"],["京尼平龍膽雙糖苷","2 個糖基 → 1 個"]],"note":""},
 "87":{"title":"脫糖後閉環","sequence":true,"blocks":[["補骨脂苷","帶糖"],["去糖後","酚羥基露出"],["補骨脂素","內酯環形成"]],"note":""},
 "92":{"title":"追蹤第 23 到 25 位","sequence":true,"blocks":[["23-乙醯澤瀉醇 B","有環氧基"],["23-乙醯澤瀉醇 A","開環"],["24-乙醯澤瀉醇 A","乙醯基移位"],["澤瀉醇 A","水解去乙醯"]],"note":""},
 "97":{"title":"分別變成黃耆皂苷 IV","sequence":false,"blocks":[["黃耆皂苷 II","去 1 個 Ac"],["黃耆皂苷 I","去 2 個 Ac"],["乙醯黃耆皂苷 I","去 3 個 Ac"]],"note":""},
 "102":{"title":"都已去糖","sequence":false,"blocks":[["甘草素","閉環黃烷酮"],["異甘草素","開鏈查耳酮"]],"note":""},
 "104":{"title":"體內代謝的糖基數","sequence":true,"blocks":[["甘草酸","2 個 GlcA"],["單葡萄糖醛酸苷","1 個 GlcA"],["甘草次酸","0 個 GlcA"]],"note":""},
 "107":{"title":"原位留下羥基","sequence":true,"blocks":[["槲皮苷 Quercitrin","–O–Rha"],["槲皮素 Quercetin","–OH"]],"note":""},
 "112":{"title":"只讀第 3 位糖鏈","sequence":true,"blocks":[["Platycoside E","3 個 Glc"],["Platycodin D3","2 個 Glc"],["Platycodin D","1 個 Glc"]],"note":""},
 "114":{"title":"第 28 位的末端糖","sequence":true,"blocks":[["最初","Api"],["脫去 Api","Xyl"],["再脫去 Xyl","Rha"]],"note":""},
 "117":{"title":"按本題圖的方向對齊","sequence":false,"blocks":[["麻黃鹼","OH 實楔，朝前"],["偽麻黃鹼","OH 虛楔，朝後"]],"note":""},
 "122":{"title":"糖苷鍵水解","sequence":true,"blocks":[["Lyoniresinol-glucoside","–O–Glc"],["Lyoniresinol","–OH"]],"note":""},
 "127":{"title":"兩條側鏈各加兩個氫","sequence":true,"blocks":[["Magnolol","末端 –CH=CH₂"],["Tetrahydromagnolol","末端 –CH₂–CH₃"]],"note":""},
 "197":{"title":"兩種糖苷的共同產物","sequence":true,"blocks":[["金絲桃苷或異槲皮苷","帶不同糖基"],["槲皮素","同一苷元"]],"note":""},
 "207":{"title":"分清測量對象","sequence":false,"blocks":[["反應圖","個別分子加氫"],["含量表","成品中兩種酚均增加"]],"note":""},
 "232":{"title":"多醣水解後","sequence":false,"blocks":[["總糖","略減"],["還原糖","增加"]],"note":""},
 "237":{"title":"只沿寡糖的箭頭讀","sequence":true,"blocks":[["水蘇糖","2 個 Gal"],["棉子糖","1 個 Gal"],["蔗糖","0 個 Gal"]],"note":"梓醇另列為指標成分。"},
 "247":{"title":"蒽醌苷水解","sequence":true,"blocks":[["結合型","骨架接糖"],["游離型","去掉糖基"]],"note":""},
 "257":{"title":"烏頭鹼水解的課堂路徑","sequence":true,"blocks":[["Aconitine","起始物"],["Benzoylaconine","中間體"],["Aconine","末端成分"]],"note":"毒性降低仍有風險，不能據此判斷安全。"}};
 function pathway(id){
  const info=paths[id];if(!info)return '';
  const text=info.blocks.map(([label,value],k)=>(info.sequence&&k?'<i aria-label="接著">→</i>':'')+'<span><b>'+e(label)+'</b>'+e(value)+'</span>').join('');
  return '<div class="rd-path"><strong>'+e(info.title)+'</strong><div class="'+(info.sequence?'rd-path-seq':'')+'">'+text+'</div>'+(info.note?'<small>'+e(info.note)+'</small>':'')+'</div>'
 }
 function generalPage(){
  const q=bank[v.id],item=general[v.id],key=item.lesson,lesson=lessons[key];
  let body=heading(e(q[1])+' ・ '+e(q[2]),q[3])+'<p class="rd-callout">'+e(item.hint)+'</p>'+knowledge(item.terms)+(v.solved?pathway(v.id):'');
  if(key!=='data'||[172,270,281].includes(v.id))body+=
   '<div class="rd-subtitle"><h3>圖例 · '+e(lesson.title)+'</h3>'+btn('lesson','看完整教學'+chevron(),key,'rd-inline')+'</div>'+
   ReaderArt.draw(key)+'<p class="rd-read">'+e(lesson.read)+'</p>';
  if(item.links.length)body+='<div class="rd-refs">'+item.links.map(i=>example(i,'相關圖例')).join('')+'</div>';
  if(v.solved)body+=solution(v.id);
  return [body,soft('lesson','學這個觀念',key)+big('close',v.solved?'返回題目':'回原題作答')]
 }
 function solution(id){
  const q=bank[id];
  return '<div class="rd-solution"><strong>答案　'+e(q[4])+'</strong><p>'+e(q[8])+'</p></div>'
 }
 // Pointing tasks target the first panel, never the correct choice of a four-option item.
 const targets={
  130:'上方的 –COOCH₃',131:'右上方的氧橋',132:'左上角的糖基縮寫',133:'中間的含氧環',
  134:'任一條側鏈末端的雙鍵',136:'左下接著的乙酸酯',137:'氧和兩個碳圍成的小三角形',
  138:'接 OH 的實楔線',139:'左下角的葡萄糖基',140:'環外雙鍵上端的碳鏈轉折',141:'環上的 N',
  142:'右上方的甲氧基',143:'糖環連回骨架的橋氧',145:'帶正電的氮',146:'右上方的氧橋',
  148:'右側的甲酯',150:'左側經氧相連的糖環',151:'右上方兩個甲基的接點',153:'糖鏈末端的 Xyl',
  155:'左下方的甲基',156:'五員環旁的乙酸酯側鏈',158:'左側伸出環外的雙鍵',159:'下方的甲氧基',
  160:'上方的甲氧基',161:'最外端的 GlcA',163:'第 23 位的 OAc',165:'右下方的葡萄糖基縮寫',
  167:'左側的糖環',168:'上環左下方的雙鍵',169:'骨架下方的 O–Rha',
  293:'右下方接糖的位置',295:'中間含氧的六員環',298:'最左側的 Gal',300:'右側帶負電的氧'
 };
 function spot(){
  const f=bank[v.id][9].frame[0],target=targets[v.id],visible=v.found||v.showSpot;
  const note=v.found?'找到了！接著和其他圖比一比。':v.showSpot?'橘框標出要看的位置。可以遮住標記，再找一次。':v.miss?'再試一次，或點「顯示位置」看橘框。':'';
  return '<div class="rd-spot"><div class="rd-find"><b>'+icon('focusmark',17)+'點一下'+e(target)+'</b>'+
   btn('mark',visible?'再找一次':'顯示位置','','rd-inline','aria-pressed="'+!!visible+'"')+'</div>'+
   '<div class="rd-map" aria-label="甲圖，點圖練習。也可以按顯示位置。">'+
   chemicalSVG(f,true).replace('class="hot"','class="rd-target '+(visible?'hot':'rd-invisible')+'"')+'</div>'+
   '<div class="rd-report '+(v.miss&&!visible?'rd-again':'')+'" role="status">'+e(note)+'</div></div>'
 }
 function locateAt(ev){
  const svg=$r('.rd-map .mol');
  if(!svg||v.found||v.showSpot)return;
  const pointer=svg.createSVGPoint();pointer.x=ev.clientX;pointer.y=ev.clientY;
  const touched=[...svg.querySelectorAll('.rd-target>*')].some(shape=>{
   const m=shape.getScreenCTM();if(!m)return false;
   const here=pointer.matrixTransform(m.inverse());
   return shape.isPointInFill(here)||shape.isPointInStroke(here)
  });
  v.found=touched;v.miss=!touched;
  const host=$r('.rd-spot');host.outerHTML=spot();
  if(!touched){
   const dot=document.createElement('i'),map=$r('.rd-map'),b=map.getBoundingClientRect();
   dot.style.left=(ev.clientX-b.left)+'px';dot.style.top=(ev.clientY-b.top)+'px';
   dot.className='rd-drop';dot.setAttribute('aria-hidden','true');map.append(dot)
  }
 }
 // Bound the marked area in the source coordinate system. Each panel has its own origin.
 function cropped(f){
  const root=document.createElementNS('http://www.w3.org/2000/svg','svg');
  root.innerHTML=f.h;
  const [x,y,w,h]=f.v,bounds=[...root.children].map(el=>{
   const n=k=>Number(el.getAttribute(k));
   if(el.localName==='rect')return [n('x'),n('y'),n('x')+n('width'),n('y')+n('height')];
   const radius=Math.max(n('rx'),n('ry'));
   return [n('cx')-radius,n('cy')-radius,n('cx')+radius,n('cy')+radius]
  });
  if(!bounds.length)return f.v;
  const pad=Math.min(w,h)*.11;
  const lo=(j,base)=>Math.max(base,Math.min(...bounds.map(b=>b[j]))-pad);
  const hi=(j,max)=>Math.min(max,Math.max(...bounds.map(b=>b[j]))+pad);
  const x1=lo(0,x),y1=lo(1,y),x2=hi(2,x+w),y2=hi(3,y+h);
  return [x1,y1,x2-x1,y2-y1]
 }
 function frames(annotate=false,identify=false,allowCrop=false){
  const pic=bank[v.id][9],four=pic.style==='four',linked=['arrow','sequence','sequence3'].includes(pic.style);
  const frames=four?v.order.map(i=>pic.frame[i]):pic.frame;
  const grid=frames.length===4?'four':frames.length===3?'trio':frames.length===2?'pair':'one';
  const label=(i)=>four?letter[i]:frames.length>1?structureLabel[i]:'';
  const multiple=allowCrop&&frames.length>1&&v.id<300;
  return '<div class="rd-images rd-'+grid+(linked?' rd-linked':'')+'">'+frames.map((f,i)=>{
   const show=annotate&&(!f.pin||identify);
   const highlight=show&&(!four||!identify||v.order[i]===0);
   let svg=chemicalSVG(f,highlight);
   if(multiple&&v.closeUp){
    const view=cropped(f).join(' ');
    svg=svg.replace('viewBox="'+f.v.join(' ')+'"','viewBox="'+view+'"')
   }
   const text=(label(i)?'<b>'+label(i)+'</b>':'')+(identify?'<span>'+e(f.caption)+'</span>':'');
   const next=i&&linked?'<span class="rd-arrow" aria-hidden="true">→</span>':'';
   return next+'<figure>'+svg+(text?'<figcaption>'+text+'</figcaption>':'')+'</figure>'
  }).join('')+'</div>'
 }
 function figurePanel(step,solved){
  const pic=bank[v.id][9],isPin=pic.frame.some(f=>f.pin);
  const decorate=solved||step===1&&!isPin;
  const canZoom=decorate&&pic.frame.length>1&&v.id<300;
  const message=pic.style==='four'&&!solved?'依本回選項順序，四張都可以比對':isPin&&!solved?'先沿接點找鍵，作答後再看正確標號':step===1||solved?'橘框是要比對的位置':'先看整體，再找差異';
  const tools=(decorate?btn('marks',v.noColor?'顯示標記':'隱藏標記','','rd-inline','aria-pressed="'+!v.noColor+'"'):'')+
   (canZoom?btn('crop',icon(v.closeUp?'undozoom':'zoom',16)+(v.closeUp?'看全圖':'放大局部'),'','rd-inline','aria-pressed="'+!!v.closeUp+'"'):'');
  return '<div class="rd-plate">'+frames(decorate&&!v.noColor,solved,canZoom)+
   '<div class="rd-figtools"><small>'+e(message)+'</small>'+tools+'</div></div>'
 }
 // Name cards reuse the exact drawing seen in the question. Learners can turn it
 // over without guessing. A name is recorded as known only after an unaided pick.
 const labelled={
  135:['黃芩苷 Baicalin','左端的 GlcA 經氧接回黃酮骨架，中間的環保留一個羰基。'],
  144:['Magnoloside A','先認出多個糖單元。糖旁另外接有一段帶 C=O 的酯。'],
  149:['迷迭香酸 Rosmarinic acid','從左側苯環沿 C=C 往右走，經一個酯鍵連到另一側的含酚羥基片段。'],
  154:['龍膽苦苷 Gentiopicroside','上方是含氧的內酯環，右下有透過氧連接的 glucose。']
 };
 const cardGroups=ids.filter(id=>id<170||[293,295,296,297,299,300].includes(id));
 const ref=(id,k)=>id+'-'+k;
 function readCard(code){
  const [id,k]=code.split('-').map(Number),f=bank[id][9].frame[k];
  const [name,note]=labelled[id]||[f.caption,f.alt];
  return {id,k,f,name,note}
 }
 const groupCards=id=>bank[id][9].frame.map((_,i)=>ref(id,i));
 const allCards=cardGroups.flatMap(groupCards);
 const learned=code=>passed.has('name-'+code);
 function recognition(group,playAll=false){
  const raw=playAll?allCards:groupCards(group);
  const deck=playAll?shuffle(raw).sort((a,b)=>Number(learned(a))-Number(learned(b))):shuffle(raw);
  return {type:'names',deck,idx:0,all:playAll}
 }
 function namePage(){
  const code=v.deck[v.idx],{id,f,name,note}=readCard(code);
  const group=labelled[id]?Object.keys(labelled).map(i=>ref(i,0)):groupCards(id);
  v.opts??=shuffle(group);
  const picked=v.namePick,reviewed=!!picked||v.flip,learn=picked===code;
  const stage=pill((v.all?'混合認圖':'這組結構')+' ・ '+(v.idx+1)+' / '+v.deck.length);
  const status=learn?'答對了':picked?'再比一次':'認圖線索';
  const title=labelled[id]?'這是哪個成分？':bank[id][1]+'的這張圖，符合哪一項？';
  const top='<div class="rd-nameline">'+stage+btn('nameflip',reviewed?'遮住再練':'直接看名稱','','rd-inline')+'</div><h2 tabindex="-1" id="rd-title">'+e(title)+'</h2>';
  const drawing='<div class="rd-name-picture">'+chemicalSVG(f,reviewed&&!labelled[id])+'</div>';
  const choices=v.opts.map(x=>{
   const other=readCard(x);
   return btn('namepick',e(other.name),x,'rd-answer'+(reviewed&&code===x?' rd-correct':x===picked?' rd-wrong':''),reviewed?'disabled':'')
  }).join('');
  const answer=reviewed?'<div class="rd-name-explain" role="status"><b>'+status+'　'+e(name)+'</b><p>'+e(note)+'</p>'+
   (picked&&!learn?'<div class="rd-compare-note"><strong>你選的 '+e(readCard(picked).name)+'</strong><p>'+e(readCard(picked).note)+'</p></div>':'')+
   btn('explainName','看這組圖的導讀'+chevron(),id,'rd-inline')+'</div>':'';
  const controls='<div class="rd-options rd-name-options">'+choices+'</div>';
  const body=top+drawing+answer+controls+'<div class="rd-total">'+(v.all?'已認對 '+allCards.filter(learned).length+' / '+allCards.length+' 張。':'')+'不會改動原題的成績或進度。</div>';
  const prev=v.idx>0?soft('namepage','上一張',v.idx-1):v.deck.length===1?soft('nameflip',reviewed?'遮住再練':'直接看名稱'):trail.length?soft('back','返回上一頁'):finishButton();
  const next=v.idx+1<v.deck.length?big('namepage','下一張'+chevron(),v.idx+1):trail.length?big('back','完成這組'):big('section','看藥材圖鑑','atlas');
  return [body,prev+next]
 }
 function namesLink(id){
  if(!cardGroups.includes(id))return '';
  return btn('names',icon('cards',17)+'看圖認成分',id,'rd-inline rd-name-link')
 }
 function steps(labels){
  return '<div class="rd-steps" role="group" aria-label="看圖步驟">'+labels.map((s,i)=>btn('step','<i>'+(i+1)+'</i>'+s,i,'rd-step',i===v.step?'aria-current="step"':'')).join('')+'</div>'
 }
 function guide(){
  const item=guides[v.id],q=bank[v.id],s=v.step,solved=!!v.solved;
  const canTry=!!targets[v.id]&&!solved,related=v.mode==='link';
  const labels=[canTry?'找位置':'認符號',q[9].frame.length===1?'看接點':'比差異','小練習'];
  if([291,292,304].includes(v.id))labels[1]='讀圖解';
  if([294,302,303,305,306,307].includes(v.id))labels[1]='比圖表';
  const first=canTry?'甲圖':'讀圖';
  const title=related?'相關圖例':v.live?'本題導讀':solved?'圖解複習':'看圖練習';
  let body='<div class="rd-guide-top">'+heading(e(q[1])+' ・ '+title,item.title)+namesLink(v.id)+'</div>'+steps(labels);
  if(s!==2){
   const msg=s?item.compare:item.locate;
   body+='<p class="rd-callout"><b>'+(s?'接著看':first)+'</b>　'+e(msg)+'</p>'+
    (s===0&&canTry?spot():figurePanel(s,solved))+knowledge(item.terms)+relatedLesson(item.lesson);
   if(s===1&&solved)body+=solution(v.id)
  }else{
   body+=challenge()+figurePanel(s,solved)+knowledge(item.terms)+relatedLesson(item.lesson)
  }
  const prev=s?soft('step','上一步',s-1):trail.length?soft('back','返回上一頁'):finishButton();
  const next=s<2?big('step',labels[s+1]+chevron(),s+1):v.live?big('close','回原題作答'):solved?big('close',watchFocus?.dataset.state==='marker'?'回指標成分':'回到題目'):related?big('back','回到觀念'):big('trial','試做原題');
  return [body,prev+next]
 }
 function trial(){
  const id=v.id,q=bank[id],pic=q[9],four=pic.style==='four',done=v.ans!=null;
  let body=heading(e(q[1])+' ・ 試做原題，不計入成績',q[3]);
  if(!four)body+=frames(done,done);
  body+='<div class="rd-options rd-trial'+(four?' rd-choose-pic':'')+'">'+v.order.map((k,i)=>{
   const answer=four?chemicalSVG(pic.frame[k],done,k===0)+(done?'<span>'+e(pic.frame[k].caption)+'</span>':''):e(q[4+k]);
   return btn('answer','<b>'+letter[i]+'</b>'+answer,k,'rd-answer'+(done&&k===0?' rd-correct':v.ans===k?' rd-wrong':''),done?'disabled':'')
  }).join('')+'</div>';
  if(done)body+='<div class="rd-grade" role="status"><strong>'+(v.ans===0?'答對了':'正確答案是 '+letter[v.order.indexOf(0)])+'</strong>'+solution(id)+'</div>';
  return [body,soft('back','返回導讀')+(done?big('replay','再試一次'):finishButton())]
 }
 const searchable=s=>String(s).toLowerCase().normalize('NFKC').replace(/[\s·–—\-()]/g,'');
 const matches=(pieces)=>v.query.trim().split(/\s+/).every(x=>searchable(pieces.join(' ')).includes(searchable(x)));
 const atlasText=id=>{
  const q=bank[id],g=guides[id];
  return [q[0],q[1],q[2],q[3],q[8],g.title,lessons[g.lesson].title,g.locate,g.compare,...q[9].frame.map(f=>f.caption),
   ...g.terms.flatMap(k=>[k,terms[k].label,terms[k].name])]
 };
 function filtered(){
  let list=[];
  if(v.type==='atlas'){
   list=ids.filter(id=>(!v.todo||!passed.has(id))&&matches(atlasText(id))).map(id=>{
    const q=bank[id],item=guides[id];
    return btn('card','<span class="rd-thumb">'+chemicalSVG(q[9].frame[0],false)+'</span><span class="rd-brief"><small>'+e(q[1])+' ・ '+e(lessons[item.lesson].title)+'</small><b>'+e(item.title)+'</b></span>'+
     (passed.has(id)?'<span class="rd-tick" aria-label="小練習已答對">'+icon('good',19)+'</span>':chevron()),id,'rd-card')
   })
  }else{
   list=Object.entries(terms).filter(([k,t])=>matches([k,t.label,t.name,t.meaning,lessons[t.lesson].title])).map(([,t])=>
    '<div class="rd-def"><div><strong>'+e(t.label)+'</strong><b>'+e(t.name)+'</b>'+btn('lesson','圖例'+chevron(),t.lesson,'rd-inline')+'</div><p>'+e(t.meaning)+'</p></div>')
  }
  return '<div class="rd-total" role="status">共 '+list.length+(v.type==='atlas'?' 張題圖':' 個詞條')+'</div>'+
   (list.length?'<div class="'+(v.type==='atlas'?'rd-cards':'rd-defs')+'">'+list.join('')+'</div>':
    '<div class="rd-none">'+(v.todo&&!v.query?'這組小練習都答對了。':'找不到符合的資料，可以改用藥材名或化學符號。')+btn('clear','全部顯示','','rd-inline')+'</div>')
 }
 const references='<div class="rd-sources">名詞參考　IUPAC　'+[
  ['苷元','https://goldbook.iupac.org/terms/view/A00185'],['酯','https://goldbook.iupac.org/terms/view/E02219'],['胺','https://goldbook.iupac.org/terms/view/A00274'],['E、Z','https://goldbook.iupac.org/terms/view/E01882'],['立體表示法','https://iupac.org/wp-content/uploads/2021/12/Principles_Leigh2011-compressed.pdf#page=37']
 ].map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'</a>').join('、')+'</div>';
 function directory(){
  const atlas=v.type==='atlas',count=ids.filter(id=>passed.has(id)).length;
  const summary=atlas?'小練習已答對 '+count+' / '+ids.length:'看懂圖上每個記號';
  const top=heading(summary,atlas?'藥材圖鑑':'符號速查');
  const placeholder=atlas?'搜尋藥材、成分、反應，如「續斷」「水解」':'搜尋縮寫或中文，如「Glc」「甲酯」';
  const search=(atlas?btn('names',icon('cards',19)+'<span><b>看圖認成分</b>已認對 '+allCards.filter(learned).length+' / '+allCards.length+' 張</span>'+chevron(),'all','rd-more rd-names'):'')+'<div class="rd-filter"><input type="search" autocomplete="off" id="rd-search" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+e(v.query)+'">'+
   (atlas?btn('todo','還沒答對','','rd-soft','aria-pressed="'+v.todo+'"'):'')+'</div>';
  return [top+search+'<div id="rd-list">'+filtered()+'</div>'+(atlas?'':references),(trail.length?soft('back','返回上一頁'):'')+finishButton()]
 }
 function paint(y=0,focus=null){
  const output={lesson,guide,trial,names:namePage,general:generalPage,atlas:directory,terms:directory};
  const [body,foot]=output[v.type]();
  box.innerHTML=header()+'<div class="rd-scroll" tabindex="0" role="region" aria-labelledby="rd-title">'+body+'</div><div class="rd-foot">'+foot+'</div>';
  if(!box.open)box.showModal();
  const el=focus&&[...box.querySelectorAll('[data-read]')].find(b=>b.dataset.read===focus[0]&&b.dataset.key===focus[1]&&!b.disabled);
  (el||$r('#rd-title')).focus({preventScroll:true});
  $r('.rd-scroll').scrollTop=y
 }
 function refresh(button,reveal=''){
  paint($r('.rd-scroll').scrollTop,button?[button.dataset.read,button.dataset.key]:null);
  const target=reveal&&$r(reveal);
  if(target)target.scrollIntoView({block:'nearest'})
 }
 function changeStep(s){
  v.step=s;v.noColor=false;v.closeUp=false;v.term=null;
  paint(0,['step',String(s)])
 }
 function useSection(key){
  if(key==='lesson'){
   const k=v.type==='lesson'?v.key:v.type==='names'?guides[readCard(v.deck[v.idx]).id].lesson:guides[v.id]?.lesson||general[v.id]?.lesson||lessonKeys.find(i=>!passed.has(i))||lessonKeys[0];
   go(course(k),v.type!=='lesson')
  }else if(key!==v.type)go(listing(key))
 }
 function handle(ev){
  if(ev.target.closest('.rd-map'))return locateAt(ev);
  const b=ev.target.closest('[data-read]');
  if(!b||b.disabled)return;
  const {read:act,key}=b.dataset,id=Number(key);
  if(act==='hint'){
   const node=b.closest('.rd-helper').querySelector('p');
   node.hidden=!node.hidden;b.setAttribute('aria-expanded',String(!node.hidden));
   b.querySelector('span').textContent=node.hidden?'先給我提示':'收起提示';return
  }
  if(act==='home')return startLesson();
  if(act==='connect'){
   const solved=b.dataset.state!=='live',order=b.dataset.seq.split('').map(Number);
   const state=guides[id]?guidePage(id,{order,step:solved&&b.dataset.state!=='marker'?1:0,solved,live:!solved}):{type:'general',id,solved};
   return begin(state,true,b)
  }
  if(!isOpen())return;
  switch(act){
   case 'close':pop();break;
   case 'back':back();break;
   case 'section':useSection(key);break;
   case 'page':if(lessonKeys[id])go(course(lessonKeys[id]),false);break;
   case 'lesson':go(course(key));break;
   case 'example':go(guidePage(id,{mode:v.type==='general'?'link':'example'}));break;
   case 'word':v.term=v.term===key?null:key;refresh(b,'#rd-meaning');break;
   case 'mark':v.showSpot=!(v.showSpot||v.found);v.miss=false;v.found=false;refresh(b);break;
   case 'step':changeStep(id);break;
   case 'marks':v.noColor=!v.noColor;refresh(b);break;
   case 'crop':v.closeUp=!v.closeUp;refresh(b);break;
   case 'check':
    if(v.picked!=null)break;
    v.picked=id;
    if(id===0)markRead(v.type==='lesson'?v.key:v.id);
    refresh(null,'.rd-reply');
    $r('[data-read=retry]')?.focus({preventScroll:true});break;
   case 'retry':v.picked=null;v.options=null;refresh(null,'.rd-challenge');$r('[data-read=check]').focus({preventScroll:true});break;
   case 'trial':go({type:'trial',id:v.id,order:v.order});break;
   case 'answer':
    if(v.ans!=null)break;
    v.ans=id;refresh(null,'.rd-grade');$r('[data-read=replay]')?.focus({preventScroll:true});break;
   case 'replay':v.ans=null;v.order=shuffle(seq());paint();break;
   case 'names':go(recognition(id,key==='all'));break;
   case 'nameflip':
    if(v.namePick||v.flip){v.namePick=null;v.flip=false;v.opts=null}
    else{v.flip=true;v.aided=true}
    refresh(b,v.flip?'.rd-name-explain':'.rd-name-picture');break;
   case 'namepick':
    if(v.namePick||v.flip)break;
    v.namePick=key;
    if(key===v.deck[v.idx]&&!v.aided)markRead('name-'+key);
    refresh(null,'.rd-name-explain');break;
   case 'namepage':
    v.idx=id;v.namePick=null;v.flip=false;v.aided=false;v.opts=null;paint();break;
   case 'explainName':go(guidePage(id));break;
   case 'card':go(guidePage(id));break;
   case 'todo':v.todo=!v.todo;refresh(b);break;
   case 'clear':v.query='';v.todo=false;paint();$r('#rd-search').focus();break
  }
 }
 function init(){
  document.addEventListener('click',handle);
  box.addEventListener('input',ev=>{
   if(ev.target.id!=='rd-search')return;
   v.query=ev.target.value;
   $r('#rd-list').innerHTML=filtered()
  });
  box.addEventListener('change',ev=>{
   if(ev.target.id==='rd-lessons')go(course(ev.target.value),false)
  });
  box.addEventListener('click',ev=>{
   if(ev.target!==box||!ev.clientX)return;
   const bounds=box.getBoundingClientRect();
   if(ev.clientX<bounds.left||ev.clientX>bounds.right||ev.clientY<bounds.top||ev.clientY>bounds.bottom)pop()
  });
  box.addEventListener('close',()=>{
   if(box.open)return;
   box.replaceChildren();trail=[];v=null;
   if(watchFocus?.isConnected)watchFocus.focus({preventScroll:true});
   watchFocus=null
  });
  const u=new URL(location.href),start=u.searchParams.get('learn');
  if(!start)return;
  u.searchParams.delete('learn');
  try{history.replaceState(null,'',u.href)}catch{}
  if(r.conf.exam&&!r.done)return;
  if(start==='basics')begin(course(lessonKeys[0]));
  else if(start==='names')begin(recognition(null,true));
  else if(start==='atlas'||start==='terms')begin(listing(start));
  else if(Object.hasOwn(lessons,start))begin(course(start));
  else if(Object.hasOwn(guides,start))begin(guidePage(Number(start)))
 }
 return {bar:learnBar,entry,review:reviewLink,pathway,isOpen,init};
})();
