// Molecule panels. Both the quiz and the review use the stored option permutation.
const plateSymbols={
 structures:'<path d="m6 7 6-3.5L18 7v7l-6 3.5L6 14Zm3 1.7 3-1.8m3 2.1v3M9 12.5l3 1.8M6 14l-3.5 2m15.5-2 3.5 2M12 17.5V21"/>',
 zoom:'<circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6M7 10h6m-3-3v6"/>',
 undozoom:'<path d="M9 4H4v5m16 0V4h-5M4 15v5h5m6 0h5v-5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 minus:'<path d="M5 12h14"/>',
 focusmark:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/>'
};
const plateOrder=[0,1,2,3],letter='ABCD',structureLabel='甲乙丙丁';
function chemicalSVG(f,reveal,eligible=true){
 const marker=reveal&&eligible?'<g class="hot">'+f.h+'</g>':'';
 const [x,y,w,h]=f.v,view=f.v.join(' ');
 // Crop the source to its own rectangle even when the outer panel is wider.
 const drawing='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+view+'" overflow="hidden"><g class="ink">'+f.d+'</g></svg>';
 return '<svg class="mol'+(marker&&f.pin?' pin-'+f.pin:'')+'" role="img" aria-label="'+f.alt+'" xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" preserveAspectRatio="xMidYMid meet">'+drawing+marker+'</svg>'
}
function plateFrames(id,show,order){
 const pic=bank[id][9],four=pic.style==='four',frames=four?order.map(k=>pic.frame[k]):pic.frame;
 const link=pic.style==='arrow'||pic.style==='sequence3'||pic.style==='sequence';
 let art='';
 frames.forEach((f,i)=>{
  if(i&&link)art+='<span class="reaction" aria-hidden="true"><svg width="37" height="18" viewBox="0 0 37 18" fill="none"><path d="M2 9H34m-7-6 7 6-7 6" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  const label=four?letter[i]:frames.length===1?'':structureLabel[i];
  art+='<figure class="mol-frame">'+chemicalSVG(f,show,!four||order[i]===0)+
   (label||show?'<figcaption>'+(label?'<span>'+label+'</span>':'')+(show?'<b>'+f.caption+'</b>':'')+'</figcaption>':'')+'</figure>'
 });
 const detailed=!four&&frames.length>1&&(frames.length===3||frames.some(f=>f.v[2]>=420||(f.d.includes('<image')&&f.v[2]>=346)||f.d.includes('H₃CO')));
 return '<div class="molecules layout-'+pic.style+(detailed?' detailed':'')+'">'+art+'</div>'
}
function diagramToggle(on=true){
 return btn('annotate',icon('focusmark',17)+'<span>'+(on?'隱藏標記':'顯示標記')+'</span>','mini toggle-mark','','aria-pressed="'+on+'"')
}
function plate(id,show,order=plateOrder,quizMode=false){
 const pic=bank[id][9];if(!pic)return '';
 const options=pic.style==='four'&&quizMode;
 const hint=pic.note||'';
 let controls='<div class="plate-tools">'+(show?diagramToggle():'')+btn('viewPlate',icon('zoom',17)+'放大看圖','mini glass',id,'aria-label="放大看圖"')+'</div>';
 let full=options?'':'<div class="tap-to-view" data-do="viewPlate" data-id="'+id+'">'+plateFrames(id,show,order)+'</div>';
 return '<section class="plate-wrap '+(options?'as-options':'')+'" data-fig="'+id+'" data-reveal="'+(show?'1':'0')+'" data-seq="'+order.join('')+'" aria-label="題圖">'+full+
  '<div class="plate-bottom">'+(hint?'<small>'+hint+'</small>':'')+controls+'</div></section>'
}
function plateOption(pic,k,show){
 return '<span class="choice-diagram">'+chemicalSVG(pic.frame[k],show,k===0)+(show?'<span>'+pic.frame[k].caption+'</span>':'')+'</span>'
}
function plateZoom(el){
 const wrap=el.closest('.plate-wrap');
 if(!wrap)return;
 const id=Number(wrap.dataset.fig),q=bank[id],seq=wrap.dataset.seq.split('').map(Number),showMarks=wrap.dataset.reveal==='1';
 const isOn=!wrap.classList.contains('no-marks');
 popup.classList.add('viewer');
 const tools='<div class="zoom-tools">'+(showMarks?diagramToggle(isOn):'<span></span>')+'<div class="zoomer">'+
 btn('scale',icon('minus',17),'mini',-1,'aria-label="縮小"')+'<output aria-live="polite">100%</output>'+btn('scale',icon('plus',17),'mini',1,'aria-label="放大"')+
 btn('scale',icon('undozoom',17),'mini',0,'aria-label="回到原始大小" title="原始大小"')+'</div></div>';
 let foot='<div class="plate-info"><p>'+q[3]+'</p>'+(q[9].note?'<small>'+q[9].note+'</small>':'')+(showMarks?'<div class="view-why">'+q[8]+'</div>':'')+'</div>';
 show(q[1]+(q[2]==='圖表判讀'?'・圖表':'・結構圖'),'<div class="enlargement '+(isOn?'':'no-marks')+'">'+tools+'<div class="pan" tabindex="0" role="region" aria-label="可捲動的題圖"><div class="zoom-layer">'+plateFrames(id,showMarks,seq)+'</div></div>'+foot+'</div>');
 setPlateZoom(0)
}
function setPlateZoom(step){
 const pan=popup.querySelector('.pan'),ly=pan.querySelector('.zoom-layer');
 const levels=[100,125,150,200,250,300],max=levels.length-1;
 const index=step?Math.min(max,Math.max(0,Number(ly.dataset.zoom||0)+step)):0;
 let x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth, y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
 ly.dataset.zoom=index;ly.style.setProperty('--mag',String(levels[index]/100));
 popup.querySelector('.zoomer output').textContent=levels[index]+'%';
 popup.querySelector('[data-id="-1"]').disabled=index===0;
 popup.querySelector('[data-id="1"]').disabled=index===max;
 pan.scrollLeft=step?x*pan.scrollWidth-pan.clientWidth/2:0;
 pan.scrollTop=step&&pan.scrollHeight>pan.clientHeight?y*pan.scrollHeight-pan.clientHeight/2:0
}
function toggleDiagram(b){
 const section=b.closest('.enlargement, .plate-wrap');
 if(!section)return;
 const off=section.classList.toggle('no-marks');
 b.setAttribute('aria-pressed',String(!off));
 b.querySelector('span').textContent=off?'顯示標記':'隱藏標記'
}
function initViewer(){
 popup.addEventListener('close',()=>{if(!popup.open){popup.classList.remove('viewer');popup.replaceChildren()}});
 let drag=null;
 popup.addEventListener('pointerdown',event=>{
  let box=event.target.closest('.pan');
  if(!box||event.pointerType!=='mouse'||event.button!==0)return;
  drag={x:event.clientX+box.scrollLeft,y:event.clientY+box.scrollTop};box.setPointerCapture(event.pointerId)
 });
 popup.addEventListener('pointermove',event=>{
  if(!drag)return;
  const box=event.target.closest('.pan');if(box){box.scrollLeft=drag.x-event.clientX;box.scrollTop=drag.y-event.clientY}
 });
 for(let n of ['pointerup','pointercancel','lostpointercapture'])popup.addEventListener(n,()=>drag=null)
}
