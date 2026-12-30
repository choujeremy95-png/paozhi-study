// Small teaching diagrams. All coordinates below are local to 240 × 128 panels.
const ReaderArt=(()=>{
 const txt=(x,y,s,size=18,cl='')=>'<text class="'+cl+'" x="'+x+'" y="'+y+'" font-size="'+size+'">'+s+'</text>';
 const path=(d,cl='')=>'<path d="'+d+'" class="'+cl+'"/>';
 const mask=(x,y,r=11)=>'<circle class="ra-mask" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const dot=(x,y)=>'<circle class="ra-dot" cx="'+x+'" cy="'+y+'" r="4"/>';
 const focus=(x,y,w,h)=>'<rect class="ra-focus" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8"/>';
 const capsule=(x,y,w,t)=>focus(x,y,w,32)+txt(x+w/2,y+16,t,18,'ra-focus-text');
 const callout=(x,y,x1,y1,label)=>'<g class="ra-notes">'+path('M'+x+' '+y+' L'+x1+' '+y1,'ra-leader')+txt(x1,y1+(y1>y?11:-10),label,14,'ra-caption')+'</g>';
 const ring=(cx,cy,r,double=[0,2,4])=>{
  const point=(i,s=1)=>[cx+Math.sin(i*Math.PI/3)*r*s,cy-Math.cos(i*Math.PI/3)*r*s].map(n=>+n.toFixed(2)).join(' ');
  return path('M'+[0,1,2,3,4,5].map(i=>point(i)).join(' L')+' Z'+double.map(i=>' M'+point(i,.76)+' L'+point(i+1,.76)).join(''));
 };
 function panel(title,alt,ink,key){
  return '<figure class="ra-panel"><svg viewBox="'+(key==='sug'?'0 31 240 72':'0 0 240 128')+'" role="img" aria-label="'+alt+'">'+ink+'</svg><figcaption>'+title+'</figcaption></figure>';
 }
 function carbonyl(right){
  return txt(23,79,'R',20)+path('M36 79H72 M84 66V42 M90 66V42 M100 79H131')+txt(87,79,'C',20)+txt(87,27,'O',20)+capsule(135,63,77,right)+callout(150,96,166,105,'單鍵氧');
 }
 function stereocenter(front){
  const wedge=front?path('M119 83L110 26H130L121 83Z','ra-solid'):Array.from({length:7},(_,i)=>{
    const y=81-i*9,x=1+i*1.6;
    return path('M'+(120-x)+' '+y+'h'+2*x,'ra-stereo');
   }).join('');
  return path('M38 84 68 106 120 83 158 106')+txt(184,106,'CH₃')+wedge+txt(120,13,'OH',17,'ra-focus-text')+
    callout(132,42,173,39,front?'朝前':'朝後');
 }
 function butene(z){
  
  return path('M89 61H151 M89 67H151 M89 64 56 31 M89 64 48 98 M151 64 184 31 M151 64 184 97')+
   capsule(4,9,52,'H₃C')+txt(34,105,'H')+capsule(184,z?9:88,52,'CH₃')+
   txt(208,z?105:24,'H')+path('M12 64H78 M162 64H228','ra-leader');
 }
 function positional(near){
  return ring(120,66,34)+path('M120 32V23')+txt(120,12,'OH',17)+
   (near?path('M149.45 49 174 35')+capsule(173,14,52,'OH'):path('M120 100V105')+focus(98,103,44,24)+txt(120,115,'OH',17,'ra-focus-text'))+
    txt(120,47,'1',13,'ra-caption')+txt(near?137:120,near?57:85,near?'2':'4',13,'ra-caption');
 }
 function core(flavone){
  const r=26,dx=r*Math.sqrt(3)/2,dy=r/2;
  if(flavone) return focus(91,26,25,26)+ring(104-2*dx,65,r)+ring(104,65,r,[1])+
   mask(104,39,9)+txt(104,39,'O',17,'ra-focus-text')+path('M101.5 91V106 M106.5 91V106 M126.52 52 150.52 38')+txt(104,116,'O',17)+
   ring(150.52+dx,38+dy,r)+callout(138,47,164,92,'單鍵接出');
  return focus(104,0,32,128)+ring(120-2*dx,64,r)+ring(120,64,r,[])+ring(120+2*dx,64,r)+
   path('M117.5 38V22 M122.5 38V22 M117.5 90V106 M122.5 90V106')+txt(120,12,'O',17,'ra-focus-text')+txt(120,116,'O',17,'ra-focus-text');
 }
 const diagrams={
  lines:()=>[
   ['骨架式','兩段折線，左端和轉角各有一個未標出的碳，右方為 OH。',focus(39,73,28,28)+focus(101,30,28,28)+path('M53 87 115 44 173 82')+dot(53,87)+dot(115,44)+txt(194,85,'OH',21)+callout(53,81,43,48,'線端')+callout(115,38,115,23,'轉角')],
   ['補上碳與氫的寫法','左端 CH₃ 接轉角 CH₂，再接 OH。',capsule(10,71,60,'CH₃')+capsule(87,26,58,'CH₂')+path('M65 71 87 54 M145 55 173 80')+txt(194,85,'OH',21)+callout(116,60,116,98,'共 2 個碳')]
  ],
  rings:()=>[
   ['苯環','六員碳環含三條交替的雙鍵。',ring(120,65,46)+callout(153,69,196,91,'雙鍵')],
   ['環狀葡萄糖示意','六員糖環內含一個氧，四個羥基與一個羥甲基伸向外側。',path('M134 36H92L70 65 92 94H144L166 65 151 42 M92 36 78 19 M70 65H46 M92 94 82 106 M144 94 153 106 M166 65H191')+focus(130,22,28,28)+txt(144,36,'O',18,'ra-focus-text')+txt(55,13,'HOCH₂',16)+txt(28,65,'HO',16)+txt(75,116,'HO',16)+txt(163,116,'OH',16)+txt(210,65,'OH',16)]
  ],
  oxy:()=>[
   ['羥基與甲氧基','R 直接接氧，氧後可以是 H 或 CH₃。',txt(35,38,'R',20)+txt(35,91,'R',20)+path('M48 38H85 M116 38H154 M48 91H85 M116 91H154')+capsule(86,22,30,'O')+capsule(86,75,30,'O')+txt(182,38,'H',20)+txt(182,91,'CH₃',20)],
   ['甲基與羥甲基','甲基與羥甲基都由碳直接連到 R。',txt(35,38,'R',20)+txt(35,91,'R',20)+path('M48 38H74 M48 91H74 M133 91H161')+capsule(75,22,57,'CH₃')+capsule(75,75,57,'CH₂')+txt(183,91,'OH',20)]
  ],
  sug:()=>[
   ['① 兩個糖基','骨架經氧接兩個 Glc。',txt(24,67,'R')+txt(69,67,'O')+path('M37 67 H55 M83 67H101 M153 67H172')+capsule(101,51,52,'Glc')+capsule(172,51,52,'Glc')],
   ['② 一個糖基','骨架經氧接一個 Glc。',txt(57,67,'R')+txt(103,67,'O')+path('M70 67H90 M116 67H134')+capsule(134,51,52,'Glc')],
   ['③ 苷元','糖都已去除，骨架留有 OH。',txt(82,67,'R')+path('M97 67 H124')+capsule(125,51,54,'OH')]
  ],
  sugarlink:()=>[
   ['經過氧的 O-苷','R 與 Glc 中間有橋氧，水解斷在氧與糖之間。',txt(36,70,'R',21)+path('M50 70H84 M117 70H169')+capsule(85,54,32,'O')+txt(197,70,'Glc',20)+path('M143 48V92','ra-cut')+callout(143,46,143,30,'斷在氧與糖之間')],
   ['直接連碳的 C-苷','示意骨架碳直接連糖的異頭碳，兩碳之間沒有橋氧。',txt(22,66,'R',18)+path('M36 66H57 M111 66H142 M160 52 171 34 M160 80 176 99 210 93 221 62 204 33 191 31')+capsule(57,50,54,'CH₂')+capsule(142,50,36,'CH')+txt(181,30,'O',16)+txt(196,66,'糖',14)+callout(127,63,103,32,'碳直接連碳')+callout(151,82,129,104,'糖的異頭碳')]
  ],
  ester:()=>[
   ['甲酯　–COOCH₃','羰基的碳另以單鍵連著 OCH₃。',carbonyl('OCH₃')],
   ['羧酸　–COOH','羰基的碳另以單鍵連著 OH。',carbonyl('OH')]
  ],
  acet:()=>[
   ['R–OAc','骨架經氧連到乙醯基的羰基碳。',txt(24,80,'R',20)+path('M37 80H58 M91 80H122 M134 67V42 M140 67V42 M151 80H181')+capsule(59,64,31,'O')+txt(137,80,'C',20)+txt(137,28,'O',20)+txt(206,80,'CH₃',19)+path('M106 60V100','ra-cut')+callout(104,58,76,34,'去乙醯')],
   ['R–OH','接回 R 的那個氧留在原處，外面接氫。',txt(65,70,'R',20)+path('M80 70H103 M136 70H163')+capsule(104,54,31,'O')+txt(177,70,'H',20)]
  ],
  open:()=>[
   ['環氧基','CH₂ 和 CH₂ 都連到上方同一個氧，成為三員環。',capsule(103,14,34,'O')+path('M105 44 78 80 M135 44 162 80 M89 94H151')+txt(62,94,'H₂C',20)+txt(178,94,'CH₂',20)],
   ['環氧基水解後','原來的兩個碳仍相連，現在各接一個羥基。',capsule(35,14,54,'HO')+capsule(151,14,54,'OH')+path('M70 46V81 M170 46V81 M89 94H151')+txt(62,94,'H₂C',20)+txt(178,94,'CH₂',20)]
  ],
  red:()=>[
   ['乙烯　碳碳雙鍵','H₂C 與 CH₂ 以雙鍵相連。',txt(57,64,'H₂C',22)+txt(183,64,'CH₂',22)+focus(85,49,70,30)+path('M88 60H152 M88 68H152')+callout(120,81,120,103,'雙鍵')],
   ['乙烷　加一分子 H₂','H₃C 與 CH₃ 以單鍵相連。',capsule(24,48,61,'H₃C')+capsule(155,48,61,'CH₃')+path('M85 64H155')+callout(54,48,54,29,'多 1 個 H')+callout(186,48,186,29,'多 1 個 H')]
  ],
  space:()=>[
   ['實楔線','側鏈的羥基以實楔表示朝向讀者。',stereocenter(true)],
   ['虛楔線','同一位置改為虛楔，羥基朝向紙面後方。',stereocenter(false)]
  ],
  ez:()=>[
   ['同側　(Z)-2-丁烯','兩個甲基都在雙鍵上方。',butene(true)],
   ['異側　(E)-2-丁烯','左邊甲基在上，右邊甲基在下。',butene(false)]
  ],
  nit:()=>[
   ['三級胺　R₃N','N 接三個 R，上方是孤電子對。',txt(120,64,'N',21)+path('M106 65H67 M134 65H173 M120 78V100')+txt(52,65,'R')+txt(188,65,'R')+txt(120,113,'R')+dot(114,42)+dot(126,42)+callout(138,42,175,27,'孤電子對')],
   ['接受 H⁺　R₃NH⁺','N 接原本的三個 R 和一個 H，整體帶正電。',txt(120,64,'N',21)+path('M106 65H67 M134 65H173 M120 78V100 M120 49V32')+txt(52,65,'R')+txt(188,65,'R')+txt(120,113,'R')+focus(101,2,38,29)+txt(120,16,'H',20,'ra-focus-text')+txt(137,47,'+',22,'ra-focus-text')]
  ],
  pos:()=>[
   ['鄰位　1,2-苯二酚','兩個羥基接在相鄰的環碳。',positional(true)],
   ['對位　1,4-苯二酚','兩個羥基接在苯環的相對兩端。',positional(false)]
  ],
  core:()=>[
   ['黃酮母骨架','中央含氧六員環有一個羰基，另一苯環以單鍵相接。',core(true)],
   ['蒽醌母骨架','三個並排的六員環，中央上下各有一個羰基。',core(false)]
  ],
  miner:()=>[
   ['生石膏　每 1 mol','一份 CaSO₄ 帶兩份水。',txt(66,57,'CaSO₄',23)+txt(119,56,'·',24)+capsule(131,41,88,'2H₂O')+callout(151,75,151,99,'兩份水')],
   ['完全脫水示意','一份硫酸鈣和兩份水。',txt(58,64,'CaSO₄',21)+txt(115,64,'+',20)+capsule(140,23,70,'H₂O')+capsule(140,73,70,'H₂O')]
  ],
  data:()=>[
   ['量的比較','由 100 降為 25。',txt(34,41,'原本',16)+txt(34,88,'後來',16)+path('M62 19V109')+'<rect x="63" y="27" width="120" height="28" rx="3" class="ra-bar"/><rect x="63" y="74" width="30" height="28" rx="3" class="ra-short"/>'+txt(205,41,'100')+txt(111,88,'25')],
   ['分母用原本的 100','剩餘率四分之一，下降率四分之三。',focus(12,13,216,45)+txt(120,36,'剩餘　25 ÷ 100 = 25%',16,'ra-focus-text')+txt(120,89,'下降　75 ÷ 100 = 75%',16)]
  ]
 };
 function draw(key){
  const figs=diagrams[key]();
  return '<div class="ra-panels ra-'+key+'">'+figs.map(f=>panel(...f,key)).join('')+'</div>'
 }
 return {draw};
})();
