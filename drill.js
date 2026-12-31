// Load after sessions.js. The legacy pools and their saved IDs stay intact.
const Finals=(()=>{
  const tracks=[
    ['all','五項混合','五項混合'],
    ['detail','操作細節','炮製方法的注意事項與細節'],
    ['purpose','炮製目的','炮製方法的目的'],
    ['marker','指標成分','指標成分辨認與記憶'],
    ['compare','前後差異','炮製前後的差異'],
    ['structure','結構變化','炮製前後的化學成分與結構變化']
  ];
  const directions=tracks.slice(1);
  const info=new Map(tracks.map(t=>[t[0],t]));
  const valid=k=>info.has(k)?k:'all';
  const short=k=>info.get(valid(k))[1];
  const title=k=>info.get(valid(k))[2];
  let active=valid(atLaunch.get('focus'));
  const set=k=>{active=valid(k)};
  const firstId=bank.length;
  const herbMethod=new Map(bank.map(q=>[q[1],q[0]]));
  const tips=new Map(),dirs=new Map();
  const categories=directions.map(t=>t[1]);
  const sortedTopics=(options)=>categories.filter(t=>options.includes(t));
  const focusFor=topic=>directions.find(t=>t[1]===topic)?.[0]||'all';
  function figure(ref){
    if(Number.isInteger(ref))return bank[ref][9];
    if(ExamFigures[ref])return ExamFigures[ref];
    // Keep correct answer at index 0 before the normal per-round option shuffle.
    const [source,indices]=ref==='ferulic'?[164,[3,2,1,0]]:[299,[1,0,2,3]];
    const pic=bank[source][9];
    const frame=indices.map(k=>pic.frame[k]);
    if(ref==='chrys')frame[0]={...frame[0],h:'<rect x="176" y="-4" width="58" height="33" rx="10"/>'};
    return {...pic,frame};
  }
  for(const [herb,...items] of ExamItems){
    items.forEach(([prompt,key,a,b,c,explain,ref],i)=>{
      const id=bank.length;
      const q=[herbMethod.get(herb),herb,categories[i],prompt,key,a,b,c,explain];
      if(ref!=null){
        q.push(figure(ref));
        tips.set(id,ExamHints[ref]);
      }
      dirs.set(id,directions[i][0]);
      bank.push(q);
    });
  }
  const ids=[...dirs.keys()];
  const has=id=>Number.isInteger(id)&&id>=firstId&&id<firstId+ids.length;
  const pool=(k=active)=>k==='all'?ids.slice():ids.filter(id=>dirs.get(id)===k);
  const key=(exam,k=active)=>'final-'+valid(k)+(exam?'-exam':'-flash');
  const scopeOf=ids=>ids.length&&ids.every(i=>dirs.get(i)===dirs.get(ids[0]))?valid(dirs.get(ids[0])):'all';
  function defaultsFor(exam,k=active){
    return {unit:'all',focus:k,exam,n:exam&&k==='all'?50:20,topic:k==='all'?'全部':short(k)};
  }
  // Take at most one question from each direction on every pass. Within a
  // direction, favor unseen items, varied herbs, and less represented methods.
  function draw(candidates,n){
    const limit=Math.min(n,candidates.length);
    const seen=new Set(db.seen);
    const byTopic=directions.map(([k])=>shuffle(candidates.filter(i=>dirs.get(i)===k)));
    const chosen=[], herbs=new Map(), methods=new Map();
    const count=(m,k)=>m.get(k)||0;
    const rank=i=>[
      Number(seen.has(i)),count(herbs,bank[i][1]),count(methods,bank[i][0])
    ];
    const less=(a,b)=>a[0]!==b[0]?a[0]<b[0]:a[1]!==b[1]?a[1]<b[1]:a[2]<b[2];
    while(chosen.length<limit){
      const available=shuffle(byTopic.filter(group=>group.length));
      if(!available.length)break;
      for(const group of available){
        let j=0,best=rank(group[0]);
        for(let x=1;x<group.length;x++){
          const score=rank(group[x]);
          if(less(score,best)){j=x;best=score}
        }
        const id=group.splice(j,1)[0];
        const [m,h]=bank[id];
        chosen.push(id);
        herbs.set(h,count(herbs,h)+1);
        methods.set(m,count(methods,m)+1);
        if(chosen.length===limit)break;
      }
    }
    return chosen;
  }
  function strip(){
    const controls=tracks.map(([k,name,full])=>btn('focus',k==='marker'?'指標記憶':name,(k===active?'active':''),k,
      'aria-pressed="'+(k===active)+'" title="'+full+'"')).join('');
    const group=pool(),count=group.length;
    const answered=group.filter(i=>db.seen.includes(i)).length;
    return '<section class="scope-strip fd-strip" aria-label="期末刷題方向">'+
      '<div class="fd-choices" role="group" aria-label="選擇考點">'+controls+'</div>'+
      '<span class="pool-count">'+(active==='all'?'五個方向':'單項已練 '+answered+' /')+' <b>'+(active==='all'?'各 48':count)+'</b> 題</span></section>';
  }
  function hint(id){
    if(!tips.has(id))return '';
    return '<details class="fd-hint"><summary>'+icon('focusmark',17)+'先給我看圖提示'+icon('down',14)+'</summary><p>'+tips.get(id)+'</p></details>';
  }
  function row(s,k){
    const ids=s.ids.filter(i=>dirs.get(i)===k);
    const correct=s.ids.filter((id,i)=>dirs.get(id)===k&&s.answers[i]===0).length;
    return {ids,correct,err:ids.length-correct};
  }
  function summary(s){
    if(!s.ids.every(has))return '';
    const lines=directions.map(([k,,label])=>{
      const {ids,correct,err}=row(s,k);
      if(!ids.length)return '';
      const portion=100*correct/ids.length;
      const action=err?btn('finalRetry','重練 '+err+' 題','link',k,'aria-label="重練'+short(k)+'的錯題與未答題"'):'<span class="fd-ok">'+icon('good',16)+'全對</span>';
      return '<li><span>'+label+'</span><div class="fd-meter" aria-hidden="true"><i style="width:'+portion+'%"></i></div><strong>'+correct+' / '+ids.length+'</strong>'+action+'</li>';
    }).join('');
    return '<section class="box fd-score"><div class="row"><h2>'+icon('stats',19)+'各考點答對題數</h2><small>重練含未答題</small></div><ul>'+lines+'</ul></section>';
  }
  function retry(s,k){
    const ids=s.ids.filter((id,i)=>dirs.get(id)===k&&s.answers[i]!==0);
    if(ids.length)repeat(ids,short(k)+'加強');
  }
  function next(s){
    const scope=valid(s.conf.focus);
    const choices=pool(scope).filter(i=>inFilter(i,s.conf));
    const fresh=newRound(draw(choices,s.ids.length),{...s.conf,focus:scope,unit:'all'});
    if(fresh.ids.length)start(fresh);
  }
  function barText(s){
    if(s.label)return '這回只練選定的題目。兩種模式分開保存進度。';
    const count=directions.map(([k])=>row(s,k).ids.length).filter(Boolean);
    if(count.length===1)return title(scopeOf(s.ids))+'。優先抽尚未作答的題目。';
    if(count.length===5&&Math.min(...count)===Math.max(...count))return '五個方向各 '+count[0]+' 題，優先抽還沒做過的題目。';
    return '五個方向輪流出題，優先抽還沒做過的題目。';
  }
  return {get focus(){return active},set,short,title,tracks,has,ids,sortedTopics,focusFor,
    pool,key,scopeOf,defaultsFor,draw,strip,hint,summary,retry,next,barText};
})();
