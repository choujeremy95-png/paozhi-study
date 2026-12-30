// Standalone lookup and recall cards. Never write to the learner’s scored sessions.
const Markers = (function markerLibrary(){
  const sources = {
    tw: ['《臺灣中藥典》第四版','https://dep.mohw.gov.tw/DOCMAP/fp-759-63293-108.html'],
    cq: ['《重慶市中藥飲片炮製規範及標準》','https://yaojianju.cq.gov.cn/zwgk_n2104/zfxxgkml/zcwjn2104/qtwjn2104/202204/P020220424552289378125.pdf'],
    jp: ['《日本藥局方》第十八版','https://www.mhlw.go.jp/content/11120000/000788459.pdf'],
    zn: ['《中國藥典》爐甘石條目（西湖大學收錄）','https://shennongalpha.westlake.edu.cn/knowledge/nmm-01bn'],
    pearl: ['國立自然科學博物館・珍珠','https://libknowledge.nmns.edu.tw/nmns/upload/lib/000001552/209000c/194-2.pdf']
  };
  const escape = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Limit folding to variants in the course vocabulary. Preserve > versus ≥.
  const variants = {
    黄:'黃',归:'歸',参:'參',断:'斷',续:'續',灵:'靈',龙:'龍',胆:'膽',连:'連',补:'補',泽:'澤',泻:'瀉',
    叶:'葉',矾:'礬',蛎:'蠣',余:'餘',苁:'蓯',贞:'貞',乌:'烏',吴:'吳',远:'遠',炉:'爐',盐:'鹽',姜:'薑',
    钙:'鈣',镁:'鎂',钾:'鉀',铝:'鋁',锌:'鋅',硅:'矽',酰:'醯',异:'異',隐:'隱',挥:'揮',发:'發',总:'總',
    类:'類',剂:'劑',气:'氣',甙:'苷',荆:'荊',麦:'麥',柠:'檸',丝:'絲',马:'馬',钱:'錢',栀:'梔',芦:'蘆',
    荟:'薈',质:'質',维:'維',胶:'膠',双:'雙',氢:'氫',碱:'鹼',蘗:'檗',樸:'朴'
  };
  const normalize = v => String(v).normalize('NFKC').toLowerCase()
    .replace(/[\u3400-\u9fff]/g, c => variants[c] || c)
    .replace(/>=/g,'≥').replace(/<=/g,'≤')
    .replace(/β/g,'beta').replace(/α/g,'alpha').replace(/臺/g,'台')
    .replace(/[\s·、，,（()）‐‑–−—\-]/g,'');
  const byName = new Map(bank.map(([method,name]) => [name,method]));
  const records = MarkerNotes.map((entry, i) => {
    const method=byName.get(entry.name);
    const prepared = method.endsWith('炙') ? method[0]+entry.name : '';
    const keywords=[entry.name,method,prepared,entry.kind,...entry.items.flat(),entry.aliases].map(normalize);
    return {...entry,i,method,keywords,reference:normalize(entry.ref)};
  });
  const methodsHere = [...new Set(records.map(item => item.method))];
  const shortcuts = ['阿魏酸','龍膽苦苷','小檗鹼','碳酸鈣'];
  const state = {q:'', method:'', mask:false, opened:new Set(), refs:new Set()};
  const isRoute = () => /^#markers(?:\?|$)/.test(location.hash);
  const route = q => '#markers' + (q ? '?q='+encodeURIComponent(q) : '');
  const one = sel => document.querySelector(sel);
  function read(){
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    state.q = (params.get('q') || '').slice(0,80);
    const m=params.get('method');
    state.method = methodsHere.includes(m) ? m : '';
    state.mask = false;
    state.opened.clear();
    state.refs.clear();
  }
  function write(){
    const params = new URLSearchParams();
    if (state.q.trim()) params.set('q',state.q.trim());
    if (state.method) params.set('method',state.method);
    try {
      const hash = '#markers'+(params.size ? '?'+params : '');
      if(location.hash!==hash) history.replaceState(null,'',hash);
    } catch {}
  }
  if (isRoute()) read();
  const symbol = (path,size=18) => `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${path}</svg>`;
  const loupe = symbol('<circle cx="10.5" cy="10.5" r="6.7"/><path d="m15.5 15.5 5 5"/>',20);
  const eye = hidden => symbol(hidden ? '<path d="M3 3l18 18M9 5c5-1 10 2 13 7l-3 4M6 6C4 8 3 10 2 12c6 8 11 8 15 6M10 10a3 3 0 0 0 4 4"/>' : '<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>');
  const label = () => eye(state.mask)+(state.mask?'全部揭曉':'遮住答案');
  const action = (name,title,css='',value='',attr='') => `<button type="button" data-mk="${name}" data-value="${escape(value)}" class="${css}" ${attr}>${title}</button>`;
  const pressed = yes => `aria-pressed="${yes}"`;
  function head(){
    return `<div class="mk-heading">
      <div><h2>各藥材指標成分</h2><p>先記講義指標，點開對照可查藥典與其他資料。</p></div>
      ${action('mask',label(),'mk-mask','',pressed(state.mask))}
    </div>`;
  }
  function tools(){
    return `<div class="mk-filters">
      <div class="mk-search">${loupe}
        <input id="mk-query" type="search" maxlength="80" value="${escape(state.q)}" placeholder="藥名、成分或化學式" aria-label="搜尋藥名、成分、英文或化學式" autocomplete="off" spellcheck="false" enterkeyhint="search">
        <button type="button" data-mk="clear" aria-label="清除搜尋" ${state.q?'':'hidden'}>${icon('close',17)}</button>
      </div>
      <div class="mk-methods" role="group" aria-label="篩選炮製法">
        ${['',...methodsHere].map(m=>action('method',m||'全部','mk-filter',m,pressed(m===state.method))).join('')}
      </div>
      <div class="mk-select"><select id="mk-method" aria-label="篩選炮製法">${['',...methodsHere].map(m=>`<option value="${m}" ${m===state.method?'selected':''}>${m||'全部製法'}</option>`).join('')}</select>${icon('down',16)}</div>
    </div>`;
  }
  function quick(count){
    return `<div class="mk-links">
      <div class="mk-suggest"><span>一起比較</span>${shortcuts.map(t=>action('pair',t,'mk-chip',t,pressed(!state.method&&state.q===t))).join('')}</div>
      <span id="mk-count" role="status" aria-live="polite" aria-atomic="true">${status(count)}</span>
    </div>`;
  }
  const status = n => (n===records.length?'共 ':n+' / ')+records.length+' 味';
  const matches = (a, query) => a.keywords.some(k=>k.includes(query));
  function filtered(){
    const query=normalize(state.q);
    const hits=records.filter(a=>(!state.method||state.method===a.method)&&(!query||matches(a,query)||a.reference.includes(query)));
    if(query) {
      const exact=hits.find(a=>normalize(a.name)===query);
      if(exact) return [exact];
      const rank = row => matches(row,query) ? 0 : 1;
      hits.sort((a,b)=>rank(a)-rank(b));
    }
    return hits;
  }
  function component([name,en,mark]){
    const test=/[＞≥≤]/.test(mark);
    return `<div class="mk-comp"><div><strong>${escape(name)}</strong>${en?`<span lang="en">${escape(en)}</span>`:''}</div>${mark?`<b class="mk-value${test?' is-limit':''}">${escape(mark)}</b>`:''}</div>`;
  }
  function sourceBlock(a){
    const [name,url]=sources[a.source||'tw'];
    return `<div class="mk-ref" id="mk-ref-${a.i}">
      <a href="${url}" target="_blank" rel="noopener noreferrer">${escape(name)}${symbol('<path d="M13 5h6v6m0-6-9 9M9 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',15)}</a>
      <p>${escape(a.ref)}</p>
    </div>`;
  }
  function guide(a){
    // Use the existing explanatory figure without inserting a scored question.
    if (!Number.isInteger(a.figure)||!isPlate(a.figure)) return '';
    const other=bank[a.figure][1]!==a.name;
    const caption=other?'阿魏酸圖解（川芎題）':'看相關圖解';
    return `<button type="button" class="mk-guide" data-read="connect" data-state="marker" data-key="${a.figure}" data-seq="0123" aria-haspopup="dialog" aria-label="${a.name}・${caption}">${icon('structures',16)}${caption}</button>`;
  }
  function card(a){
    const {i,name,method,kind,items,note}=a;
    const concealed=state.mask&&!state.opened.has(i);
    const opened=state.refs.has(i);
    const fromBook=kind==='藥典補充';
    const origin=kind==='講義指標'?icon('good',15):'';
    const title=`<div class="mk-card-head"><div><h3 id="mk-name-${i}">${name}</h3><span class="mk-method">${method}</span></div>${concealed?'':`<span class="mk-kind ${origin?'mk-checked':''}">${origin}${kind}</span>`}</div>`;
    if(concealed) return `<article class="box mk-card mk-closed" aria-labelledby="mk-name-${i}" data-card="${i}">${title}
      ${action('flip',eye(false)+'看答案','mk-show',i,`aria-label="查看${name}的答案"`)}</article>`;
    const rehide=state.mask?action('flip','再遮住','mk-rehide',i,`aria-label="再遮住${name}的答案"`):'';
    const more=fromBook?'':action('ref',(a.source&&a.source!=='jp'?'資料對照':'藥典對照')+icon('down',15),'mk-ref-toggle',i,`aria-expanded="${opened}" aria-label="${name}的資料對照"`);
    return `<article class="box mk-card" aria-labelledby="mk-name-${i}" data-card="${i}">
      ${title}<div class="mk-contents">${items.map(component).join('')}</div>
      <p class="mk-note">${escape(note)}</p>
      ${fromBook||opened?sourceBlock(a):''}
      <div class="mk-actions">${more}${guide(a)}${rehide}</div>
    </article>`;
  }
  function cards(group){
    if (!group.length) return `<div class="box mk-empty">${loupe}<h3>沒有符合的藥材</h3><p>換個關鍵字，或清除炮製法篩選。</p>${action('reset','顯示全部藥材','btn light')}</div>`;
    return group.map(card).join('');
  }
  function autoRefs(){
    const q=normalize(state.q);
    if(q) for(const a of filtered()) if(!matches(a,q)&&a.reference.includes(q)) state.refs.add(a.i);
  }
  function view(returnToAnswer=false){
    autoRefs();
    const group=filtered();
    return `<section class="mk-library" aria-label="指標成分速查">
      ${returnToAnswer?btn('lookupBack','← 回原題','mk-back'):''}
      ${head()}${tools()}${quick(group.length)}
      <div class="mk-results" id="mk-results">${cards(group)}</div>
      <div class="mk-tail"><p>依課堂講義整理。比較下限時要分清「＞」與「≥」，範圍與概數另外標示。僅供課程複習。</p>${action('top','回到上方 ↑','mk-top')}</div>
    </section>`;
  }
  function update(){
    const group=filtered();
    const input=one('#mk-query');
    if (input.value!==state.q) input.value=state.q;
    one('[data-mk="clear"]').hidden=!state.q;
    one('#mk-method').value=state.method;
    document.querySelectorAll('[data-mk="method"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===state.method)));
    document.querySelectorAll('[data-mk="pair"]').forEach(b=>b.setAttribute('aria-pressed',String(!state.method&&b.dataset.value===state.q)));
    const button=one('[data-mk="mask"]');
    button.setAttribute('aria-pressed',String(state.mask));
    button.innerHTML=label();
    one('#mk-count').textContent=status(group.length);
    one('#mk-results').innerHTML=cards(group);
    write();
  }
  function filter(q,method){
    state.q=q.slice(0,80);state.method=method;
    state.refs.clear();
    state.opened.clear();
    autoRefs();update();
  }
  function redraw(b,i){
    const target=b.closest('[data-card]');
    const originalY=target.getBoundingClientRect().top;
    const selector=`[data-card="${i}"]`;
    target.outerHTML=card(records[i]);
    const next=one(selector);
    next.querySelector(`[data-mk="${b.dataset.mk}"]`)?.focus({preventScroll:true});
    const y=next.getBoundingClientRect().top;
    if(Math.abs(y-originalY)>1) window.scrollBy(0,y-originalY);
  }
  function toggle(values,i){
    if(values.has(i)) values.delete(i); else values.add(i);
  }
  document.addEventListener('input',ev=>{
    if(ev.target.id==='mk-query'&&!ev.isComposing) filter(ev.target.value,state.method);
  });
  document.addEventListener('compositionend',ev=>{
    if(ev.target.id==='mk-query') filter(ev.target.value,state.method);
  });
  document.addEventListener('change',ev=>{
    if(ev.target.id==='mk-method') filter(state.q,ev.target.value);
  });
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-mk]');
    if(!b||!b.closest('.mk-library')) return;
    const {mk,value}=b.dataset;
    const i=Number(value);
    switch(mk){
      case 'method':filter(state.q,value);break;
      case 'pair':filter(state.q===value&&!state.method?'':value,'');break;
      case 'clear':filter('',state.method);one('#mk-query').focus();break;
      case 'reset':filter('','');one('#mk-query').focus();break;
      case 'mask':
        state.mask=!state.mask;state.opened.clear();state.refs.clear();autoRefs();update();break;
      case 'flip':toggle(state.opened,i);redraw(b,i);break;
      case 'ref':toggle(state.refs,i);redraw(b,i);break;
      case 'top':one('#mk-query').focus({preventScroll:true});window.scrollTo(0,0);break;
    }
  });
  function answerLink(name){
    return byName.has(name)?`<a class="mk-answer" href="${route(name)}">${icon('markers',16)}查${escape(name)}的指標成分</a>`:'';
  }
  return {isRoute,read,write,view,answerLink};
})();
