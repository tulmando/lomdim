(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg';
const O='#2b2238';
const $=id=>document.getElementById(id);
const main=document.querySelector('main'),scene=$('scene'),controls=$('controls'),instruction=$('instruction'),stageTitle=$('stageTitle'),cover=$('cover');
const narrow=()=>innerWidth<=800;
// Scenes are composed right-to-left. In LTR documents the shell mirrors #scene and #coverArt with CSS,
// and un-mirrors pictures (.keep) and text, so geometry here always uses D=1.
const D=1,TEXT_DIR=document.documentElement.dir||'rtl';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- words ---------- */
const W={cat:'חתול',dog:'כלב',rabbit:'ארנב',giraffe:'ג׳ירפה',fish:'דג',milk:'חלב',bone:'עצם',ball:'כדור',carrot:'גזר',leaf:'עלה',
 frog:'צפרדע',fly:'זבוב',drop:'טיפת מים',moon:'ירח',cheese:'גבינה',rock:'אבן',bear:'דוב',honey:'דבש',cow:'פרה',chocolate:'שוקולד',mouse:'עכבר',monkey:'קוף',banana:'בננה'};
const T={
 start:'בואו נגלה',back:'חזרה',next:'הלאה',restart:'מההתחלה',
 titles:{hub:'המכונה המדברת',read:'קריאה',guess:'אתם המכונה',sure:'טעויות',heart:'רגשות',check:'אתגר',more:'בטוח או הפתעה'},
 hubFirst:'קודם המכונה צריכה לקרוא.',hub:'מה נחקור?',
 read0:'עוזרים דיגיטליים כמו ג׳מיני קראו המון טקסט. גם המכונה שלנו תקרא.',readGo:'קריאה',
 reading:'בכל דף יש משהו, ומה שבא אחריו.',
 readDone:'המכונה שמה במגירות את מה שבא אחרי. ככה היא זוכרת.',
 guessQ:'מה המכונה תענה? בחרו.',
 guessOk:(q,a)=>`נכון! אחרי ${q}, הכי הרבה פעמים: ${a}.`,
 guessNo:(q,a)=>`המכונה בוחרת מה שיש הכי הרבה במגירה. אחרי ${q}: ${a}.`,
 guessDone:'גם עוזרים דיגיטליים עונים כך: מילה אחרי מילה, מה שבא בדרך כלל אחרי.',
 sure0:'המכונה אף פעם לא קראה על ג׳ירפה. בואו נשאל אותה.',ask:'שאלו',
 sure1:'היא ענתה מהר ובביטחון. זה נכון?',yes:'נכון',check:'צריך לבדוק',
 sureGood:'בדיוק! ג׳ירפות אוכלות עלים. המכונה ניחשה, ונשמעה בטוחה.',
 sureBad:'בעצם ג׳ירפות אוכלות עלים. המכונה ניחשה, ונשמעה בטוחה.',
 sureEnd:'גם ג׳מיני וצ׳אט GPT טועים לפעמים. כדאי לבדוק עם מבוגר.',
 heart0:'בואו נגיד למכונה תודה.',thanks:'תודה',
 heart1:'היא נשמעת שמחה. מה יש בפנים?',open:'פתחו',
 heart2:'אין שם לב. יש רק מילים שבאו הרבה פעמים אחרי תודה.',
 heart3:'אז המכונה באמת שמחה?',hYes:'כן',hNo:'לא',
 heartNo:'נכון. היא תוכנה במחשב. היא לא מרגישה, אבל היא יכולה לעזור.',
 heartYes:'היא רק נשמעת שמחה. היא תוכנה במחשב, בלי רגשות.',
 check0:'המכונה קראה ספר חדש. מה היא תענה? הסתכלו בספר ובחרו.',
 checkQ:'מה המכונה תענה? הסתכלו בספר ובחרו.',commit:'בדיקה',
 checkOk:(q,a)=>`נכון! בספר, אחרי ${q}, הכי הרבה פעמים: ${a}.`,
 checkNo:(q,a)=>`בספר, אחרי ${q}, הכי הרבה פעמים: ${a}. המכונה עונה מה שקראה.`,
 silly:' גם אם זה לא נכון!',
 okFirst:'נכון בכל השאלות! ניחשתם כמו המכונה: מה שבא הכי הרבה בספר.',
 notYet1:'עוד לא. כדאי עוד קצת תרגול, ואז ספר חדש.',
 okSecond:'הצלחתם בספר החדש. כדאי עוד קצת תרגול.',
 notYet:'עוד לא נבדק. בואו נתרגל עוד עם המכונה.',newBook:'ספר חדש',
 more0:'כאן המכונה תמיד בוחרת את מה שהכי נפוץ.',safe:'בטוח',surprise:'הפתעות',again:'שוב',
 moreSafe:'במצב בטוח, התשובות תמיד אותו דבר.',
 moreSurprise:'במצב הפתעות, היא לפעמים בוחרת משהו נדיר. התשובות משתנות.'
};
const ICON={
 search:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
 book:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
 hand:'<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5.5M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4 14.5a1.5 1.5 0 0 1 2.4-1.8L9 15"/>',
 alert:'<path d="M12 3.5 21 19H3z"/><path d="M12 10v4M12 16.5v.5"/>',
 heart:'<path d="M12 19.5S4 14.5 4 9.2A4 4 0 0 1 12 7a4 4 0 0 1 8 2.2c0 5.3-8 10.3-8 10.3z"/>',
 star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
 dice:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><circle cx="9" cy="9" r=".6"/><circle cx="15" cy="15" r=".6"/><circle cx="15" cy="9" r=".6"/><circle cx="9" cy="15" r=".6"/>',
 shield:'<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
 back:'<path d="M5 12h14M13 6l6 6-6 6"/>',next:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
 restart:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/>',
 send:'<path d="M20 4 3.5 11l7 2.5L13 20.5z"/><path d="m10.5 13.5 4-4"/>',
 open:'<path d="M4 9.5h16v10H4zM4 9.5 7 4.5h10l3 5M10 14h4"/>',
 chat:'<path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5h-2.5z"/>'
};
const svgIcon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
function s(tag,a={},parent){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(parent)parent.append(e);return e}
const st=(o={})=>Object.assign({stroke:O,'stroke-width':4.5,'stroke-linejoin':'round','stroke-linecap':'round'},o);
const P=(g,d,fill,o={})=>s('path',st(Object.assign({d,fill}, o)),g);
const C=(g,cx,cy,r,fill,o={})=>s('circle',st(Object.assign({cx,cy,r,fill},o)),g);
const E=(g,cx,cy,rx,ry,fill,o={})=>s('ellipse',st(Object.assign({cx,cy,rx,ry,fill},o)),g);
const R=(g,x,y,width,height,rx,fill,o={})=>s('rect',st(Object.assign({x,y,width,height,rx,fill},o)),g);
const NO={stroke:'none'};
const eyes=(g,y,dx=10,r=3.8,cx=50)=>{C(g,cx-dx,y,r,O,NO);C(g,cx+dx,y,r,O,NO);C(g,cx-dx+1.3,y-1.3,1.2,'#fff',NO);C(g,cx+dx+1.3,y-1.3,1.2,'#fff',NO)};
const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- picture words (100x100 boxes) ---------- */
const PIC={
 cat:g=>{P(g,'M22 44 L26 12 L46 30Z','#f4a259');P(g,'M78 44 L74 12 L54 30Z','#f4a259');C(g,50,56,30,'#f4a259');P(g,'M29 34 L30 21 L39 30Z','#f7b9c8',NO);P(g,'M71 34 L70 21 L61 30Z','#f7b9c8',NO);
  P(g,'M28 44 q22 -10 44 0','none',{stroke:'#e08a3e','stroke-width':3});eyes(g,53);P(g,'M46 62 h8 l-4 5z','#e86a92',{'stroke-width':2.5});P(g,'M50 67 q-5 6 -10 2 M50 67 q5 6 10 2','none',{'stroke-width':3});
  P(g,'M30 63 L14 59 M30 69 L15 72 M70 63 L86 59 M70 69 L85 72','none',{'stroke-width':2.5})},
 dog:g=>{E(g,24,52,11,22,'#7a4a2a',{transform:'rotate(18 24 52)'});E(g,76,52,11,22,'#7a4a2a',{transform:'rotate(-18 76 52)'});C(g,50,52,28,'#d9a066');E(g,50,67,16,12,'#f4dcb8');
  E(g,40,37,7,5,'#fff2dc',NO);eyes(g,49);E(g,50,61,6,4.5,O,NO);P(g,'M50 65 v5 M43 72 q7 5 14 0','none',{'stroke-width':3})},
 rabbit:g=>{E(g,37,26,9,23,'#f6f2ea');E(g,63,26,9,23,'#f6f2ea');E(g,37,28,3.8,15,'#f7b9c8',NO);E(g,63,28,3.8,15,'#f7b9c8',NO);C(g,50,63,26,'#f6f2ea');
  eyes(g,59,9);P(g,'M46 68 h8 l-4 4z','#e86a92',{'stroke-width':2.5});C(g,34,70,4,'#f7c9d4',NO);C(g,66,70,4,'#f7c9d4',NO)},
 giraffe:g=>{P(g,'M40 30 L36 10 M60 30 L64 10','none');C(g,36,9,5.5,'#a0642c');C(g,64,9,5.5,'#a0642c');E(g,25,36,11,5.5,'#f2c14e',{transform:'rotate(-20 25 36)'});E(g,75,36,11,5.5,'#f2c14e',{transform:'rotate(20 75 36)'});
  E(g,50,48,22,26,'#f2c14e');E(g,50,72,18,14,'#e8a952');C(g,41,34,5,'#c27a34',NO);C(g,61,40,4,'#c27a34',NO);C(g,48,26,3,'#c27a34',NO);eyes(g,50,9,3.5);C(g,44,73,2,O,NO);C(g,56,73,2,O,NO)},
 monkey:g=>{C(g,21,50,11,'#8a5a3b');C(g,79,50,11,'#8a5a3b');C(g,21,50,5.5,'#f0c9a0',NO);C(g,79,50,5.5,'#f0c9a0',NO);C(g,50,50,28,'#8a5a3b');
  E(g,50,60,19,16,'#f0c9a0',NO);E(g,41,46,9,10,'#f0c9a0',NO);E(g,59,46,9,10,'#f0c9a0',NO);eyes(g,47,9,3.5);C(g,47,58,1.8,O,NO);C(g,53,58,1.8,O,NO);P(g,'M41 65 q9 7 18 0','none',{'stroke-width':3})},
 bear:g=>{C(g,26,28,11,'#9b6a43');C(g,74,28,11,'#9b6a43');C(g,26,28,5,'#e8c49a',NO);C(g,74,28,5,'#e8c49a',NO);C(g,50,54,30,'#9b6a43');E(g,50,66,14,11,'#e8c49a');
  eyes(g,48,11);E(g,50,61,6,4.2,O,NO);P(g,'M50 65 v5','none',{'stroke-width':3})},
 frog:g=>{C(g,31,32,13,'#6cc04a');C(g,69,32,13,'#6cc04a');E(g,50,62,38,24,'#6cc04a');C(g,31,31,8,'#fff',NO);C(g,69,31,8,'#fff',NO);C(g,32,32,4,O,NO);C(g,70,32,4,O,NO);
  P(g,'M31 63 q19 14 38 0','none',{'stroke-width':3.5});C(g,24,66,4.5,'#f39ab0',NO);C(g,76,66,4.5,'#f39ab0',NO)},
 cow:g=>{P(g,'M30 28 q-10 -10 -2 -20','none',{stroke:'#e9dcc0','stroke-width':8});P(g,'M70 28 q10 -10 2 -20','none',{stroke:'#e9dcc0','stroke-width':8});
  E(g,17,40,12,6,'#fff');E(g,83,40,12,6,'#fff');R(g,24,22,52,58,24,'#fff');P(g,'M28 34 q8 -10 18 -2 q0 10 -10 13 q-8 -1 -8 -11z','#3b3340',NO);P(g,'M62 26 q10 0 12 12 q-8 2 -12 -4z','#3b3340',NO);
  E(g,50,72,22,13,'#f3a6b6');E(g,43,72,2.6,4,O,NO);E(g,57,72,2.6,4,O,NO);eyes(g,49,10)},
 mouse:g=>{C(g,26,32,16,'#a8a8b8');C(g,74,32,16,'#a8a8b8');C(g,26,32,9,'#f7b9c8',NO);C(g,74,32,9,'#f7b9c8',NO);E(g,50,58,26,24,'#b9b9c8');eyes(g,54,9,3.5);C(g,50,68,4.5,'#e86a92',{'stroke-width':2.5});
  P(g,'M33 66 L17 62 M33 71 L18 74 M67 66 L83 62 M67 71 L82 74','none',{'stroke-width':2.5})},
 fish:g=>{P(g,'M70 50 L91 31 L91 69Z','#3d8fd1');P(g,'M44 32 q10 -14 22 0','#3d8fd1');E(g,46,50,30,20,'#5aa9e6');P(g,'M38 38 q7 12 0 24','none',{'stroke-width':3});C(g,28,46,4,O,NO);P(g,'M50 56 q8 4 14 0','none',{stroke:'#bfe0f7','stroke-width':3})},
 milk:g=>{P(g,'M30 32 L40 14 H60 L70 32 V86 H30Z','#fdfcfa');P(g,'M30 32 H70','none');R(g,30,46,40,24,0,'#6fb7ef');P(g,'M50 52 q-6 8 0 12 q6 -4 0 -12z','#fff',{'stroke-width':2.5});R(g,44,8,12,6,2,'#6fb7ef',{'stroke-width':3})},
 bone:g=>{const b=s('g',{transform:'rotate(-28 50 50)'},g);for(const[x,y]of[[22,40],[22,60],[78,40],[78,60]])C(b,x,y,10,'#f5efe0');s('rect',{x:20,y:41,width:60,height:18,fill:'#f5efe0'},b);P(b,'M28 41 H72 M28 59 H72','none')},
 ball:g=>{C(g,50,50,32,'#ef5b5b');P(g,'M22 36 q28 16 56 0','none',{stroke:'#fff','stroke-width':8,'stroke-linecap':'butt'});P(g,'M22 64 q28 -16 56 0','none',{stroke:'#fff','stroke-width':8,'stroke-linecap':'butt'});C(g,50,50,32,'none')},
 carrot:g=>{P(g,'M50 28 q-16 -14 -8 -24 q8 8 8 24 q2 -16 14 -22 q4 12 -14 22','#57b34a',{'stroke-width':3.5});P(g,'M33 30 Q50 22 67 30 L53 90 Q50 95 47 90Z','#f08a24');P(g,'M40 44 h9 M47 60 h9 M45 76 h6','none',{'stroke-width':3})},
 leaf:g=>{P(g,'M20 82 Q14 30 76 16 Q88 64 30 82Z','#5cb85c');P(g,'M24 80 Q46 52 72 22 M42 60 L36 46 M52 48 L64 50','none',{stroke:'#2f7d3a','stroke-width':3});P(g,'M22 82 L12 92','none')},
 fly:g=>{E(g,32,38,15,10,'#d6edfb',{transform:'rotate(-30 32 38)'});E(g,68,38,15,10,'#d6edfb',{transform:'rotate(30 68 38)'});E(g,50,60,13,20,'#3b3340');C(g,50,38,11,'#3b3340');C(g,45,36,4.5,'#e24b4b',NO);C(g,55,36,4.5,'#e24b4b',NO);P(g,'M38 58 H62 M39 68 H61','none',{stroke:'#6b6478','stroke-width':3})},
 drop:g=>{P(g,'M50 10 C62 32 77 46 77 64 A27 27 0 0 1 23 64 C23 46 38 32 50 10Z','#4aa3e8');P(g,'M35 62 q0 11 11 15','none',{stroke:'#fff','stroke-width':4})},
 moon:g=>{P(g,'M48.6 18 A34 34 0 1 0 82.2 62.8 A28 28 0 0 1 48.6 18Z','#f7d65c');C(g,33,52,4.5,'#e8bd3a',NO);C(g,44,74,3.5,'#e8bd3a',NO);C(g,30,36,2.5,'#e8bd3a',NO)},
 cheese:g=>{P(g,'M14 62 L74 32 L88 52Z','#ffe07a');P(g,'M14 62 L88 52 L88 78 L14 86Z','#f6c23e');E(g,38,72,5,4,'#d99f1b',NO);E(g,64,68,4,3.2,'#d99f1b',NO);C(g,78,74,3,'#d99f1b',NO);E(g,64,46,4.5,2.2,'#e8b53a',NO)},
 rock:g=>{P(g,'M16 76 L24 46 L46 28 L70 32 L86 56 L80 78Z','#9aa0a8');P(g,'M24 48 L46 34 L66 38','none',{stroke:'#c7ccd2','stroke-width':4});P(g,'M56 56 L62 64 L58 72','none',{'stroke-width':3})},
 honey:g=>{P(g,'M30 42 Q22 84 38 88 H62 Q78 84 70 42Z','#e39b3b');R(g,24,32,52,12,6,'#b86f22');P(g,'M38 44 q0 12 4 12 q4 0 4 -12z','#f6c23e',{'stroke-width':3});R(g,38,60,26,16,4,'#fff3cf',{'stroke-width':3})},
 chocolate:g=>{R(g,24,14,52,74,6,'#7a4a2a');P(g,'M24 34 H76 M50 14 V56','none',{stroke:'#5a3218','stroke-width':3.5});P(g,'M24 54 H76 V82 Q76 88 70 88 H30 Q24 88 24 82Z','#e8553f');P(g,'M24 54 L30 50 L36 55 L42 50 L48 55 L54 50 L60 55 L66 50 L72 55 L76 52','none',{'stroke-width':3})},
 banana:g=>{P(g,'M22 26 Q22 78 80 76 Q88 74 86 66 Q42 66 34 24Z','#f7d34a');P(g,'M30 40 Q36 62 70 70','none',{stroke:'#e2b52c','stroke-width':3});P(g,'M22 26 l-4 -9 l10 -2 l6 9','#8a6a2a',{'stroke-width':3.5})}
};
const PAIR_PRACTICE={cat:{fish:3,milk:1},dog:{bone:3,ball:1},rabbit:{carrot:3,leaf:1}};
const BOOKS=[
 {pairs:{frog:{fly:3,drop:1},moon:{cheese:3,rock:1},bear:{fish:3,honey:2}},items:[['frog',['fly','drop','leaf']],['moon',['cheese','rock','fly']],['bear',['honey','fish','rock']]],silly:'moon'},
 {pairs:{monkey:{banana:3,ball:1},cow:{chocolate:3,milk:1},mouse:{carrot:3,cheese:2}},items:[['monkey',['banana','ball','leaf']],['cow',['milk','chocolate','bone']],['mouse',['cheese','carrot','fish']]],silly:'cow'}
];
const top1=counts=>Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];
function pic(p,name,cx,cy,size){const g=s('g',{transform:`translate(${cx-size/2} ${cy-size/2}) scale(${size/100})`},p);PIC[name](s('g',{class:'keep'},g));return g}
function card(p,name,size,popIt){const o=s('g',{},p),g=s('g',popIt?{class:'pop'}:{},o);R(g,-size/2,-size/2,size,size,size*.24,'#fffdf7',{'stroke-width':3});pic(g,name,0,0,size*.8);return o}
const place=(g,x,y)=>{g.setAttribute('transform',`translate(${x} ${y})`);return g};

/* ---------- scene parts ---------- */
const MACH={w:240,rows:[165,211,257]};
function machine(p,x,y,o={}){
 const sc=o.scale||1,g=s('g',{transform:`translate(${x} ${y}) scale(${sc})`,class:'machine'},p);
 E(g,120,312,135,13,'#2b223814',NO);
 P(g,'M120 20 V-16','none');const bulb=C(g,120,-25,10,'#ffcf3f');bulb.classList.add('bulb');
 R(g,32,280,46,24,9,'#2f8f88');R(g,162,280,46,24,9,'#2f8f88');
 R(g,0,18,240,270,32,'#45bfb5');
 s('path',{d:'M206 40 Q226 40 226 60 V250 Q226 270 206 274',fill:'none',stroke:'#3aa69d','stroke-width':16,'stroke-linecap':'round'},g);
 R(g,40,28,110,7,3.5,'#86ddd5',NO);
 P(g,'M66 18 L82 -2 H158 L174 18Z','#f07b5a');R(g,94,5,52,7,3.5,O,NO);
 const front=s('g',{class:'front'},g);
 R(front,30,42,180,94,20,'#1f2d3a');R(front,40,50,60,6,3,'#2e4253',NO);
 const face=s('g',{},front);
 for(const lx of [78,146]){const l=R(face,lx,68,16,28,8,'#7ef0e6',NO);l.classList.add('led')}
 P(face,'M98 112 q22 11 44 0','none',{stroke:'#7ef0e6','stroke-width':5});
 const drawers=[];
 (o.drawers||[]).forEach((name,i)=>{const dy=MACH.rows[i]-19,d=s('g',{},front);R(d,30,dy,180,38,11,'#f7f3ea',{'stroke-width':4});R(d,92,dy+15,42,8,4,O,NO);
  if(name)pic(d,name,182,dy+19,32);drawers.push(d)});
 return{g,front,bulb,drawers,x,y,sc};
}
const rowY=i=>120+MACH.rows[i];
const slotX=k=>262-k*50;
function rows(p,subjects,counts,filled){
 const out=[];
 subjects.forEach((sub,i)=>{const y=rowY(i),g=s('g',{},p);
  const glow=R(g,68,y-30,226,60,18,'#ffda72',NO);glow.setAttribute('opacity',0);
  P(g,`M78 ${y+27} H298`,'none',{stroke:'#c9b893','stroke-width':5});
  for(let k=0;k<4;k++)R(g,slotX(k)-20,y-20,40,40,10,'none',{stroke:'#c9b89380','stroke-width':2.5,'stroke-dasharray':'5 5'});
  const tiles=s('g',{},g);
  if(filled){let k=0;for(const[name,n]of Object.entries(counts[sub]).sort((a,b)=>b[1]-a[1]))for(let j=0;j<n;j++)place(card(tiles,name,44),slotX(k++),y)}
  out.push({g,glow,tiles,y,sub})});
 return out;
}
function bubble(p,x,y,w,h,tx,ty){const g=s('g',{},p),bx=x+w-46;
 P(g,`M${x+22} ${y} H${x+w-22} Q${x+w} ${y} ${x+w} ${y+22} V${y+h-22} Q${x+w} ${y+h} ${x+w-22} ${y+h} H${bx+16} L${tx} ${ty} L${bx-10} ${y+h} H${x+22} Q${x} ${y+h} ${x} ${y+h-22} V${y+22} Q${x} ${y} ${x+22} ${y}Z`,'#fff');return g}
function arrow(p,x,y){P(p,`M${x+16*D} ${y} H${x-14*D} M${x-5*D} ${y-9} L${x-14*D} ${y} L${x-5*D} ${y+9}`,'none',{stroke:'#8a8496','stroke-width':4})}
function chat(p,cx,cy,sub,size=56){
 const g=s('g',{},p);if(sub)place(card(g,sub,size),cx+64*D,cy);arrow(g,cx,cy);
 const slot=s('g',{},g);R(slot,cx-64*D-size/2,cy-size/2,size,size,size*.24,'#f4efe4',{'stroke-width':3,'stroke-dasharray':'7 6',stroke:'#8a8496'});
 const q=s('text',{x:cx-64*D,y:cy+13,'text-anchor':'middle','font-size':36,fill:'#8a8496'},slot);q.textContent='?';
 return{g,slot,x:cx-64*D,y:cy,size};
}
function fill(slotObj,name){slotObj.slot.replaceChildren();return place(card(slotObj.slot,name,slotObj.size,true),slotObj.x,slotObj.y)}
function page(p,sub,obj,w=150,h=84){const g=s('g',{},p);R(g,-w/2,-h/2,w,h,12,'#fffaf0',{'stroke-width':3.5});P(g,`M${w/2-18} ${-h/2} L${w/2} ${-h/2+18}`,'none',{stroke:'#d8cdb4','stroke-width':3});
 pic(g,sub,w*.27*D,0,h*.62);arrow(g,0,0);pic(g,obj,-w*.27*D,0,h*.62);return g}
function pile(p,x,y,n){const g=s('g',{},p);for(let i=Math.min(n,4)-1;i>=1;i--)R(g,x-75+i*5,y-42+i*7,150,84,12,i%2?'#f3ead6':'#fffaf0',{'stroke-width':3.5});return g}
function gear(p,cx,cy,r,fillc){const n=9,pts=[];for(let k=0;k<n*4;k++){const t=k/(n*4)*Math.PI*2,q=(k%4<2)?r+7:r;pts.push([cx+q*Math.cos(t),cy+q*Math.sin(t)])}
 const g=s('g',{class:'spin',style:`transform-origin:${cx}px ${cy}px`},p);s('polygon',st({points:pts.map(q=>q.join(',')).join(' '),fill:fillc,'stroke-width':3.5}),g);C(g,cx,cy,r*.35,'#253543',{'stroke-width':3.5});return g}
function textPill(p,x,y,txt,fillc='#fffdf7',fs=22){const g=s('g',{},p);const w=txt.length*fs*.52+34;R(g,x-w/2,y-22,w,44,20,fillc,{'stroke-width':3});const t=s('text',{x,y:y+8,'text-anchor':'middle','font-size':fs,fill:O,direction:TEXT_DIR},g);t.textContent=txt;return g}

/* ---------- motion ---------- */
let tok=0;
const wait=ms=>new Promise(r=>setTimeout(r,reduced()?Math.min(ms,20):ms));
function move(el,from,to,dur=520,extra={}){return new Promise(res=>{
 const f=`translate(${from[0]}px,${from[1]}px) scale(${extra.s0??1})`,t=`translate(${to[0]}px,${to[1]}px) scale(${extra.s1??1})`;
 if(reduced()){el.style.transform=t;el.style.opacity=extra.o1??1;res();return}
 const a=el.animate([{transform:f,opacity:1},{transform:t,opacity:extra.o1??1}],{duration:dur,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'});
 a.onfinish=()=>{el.style.transform=t;el.style.opacity=extra.o1??1;a.cancel();res()}})}
async function think(m,ms=900){m.g.classList.add('think');await wait(ms);m.g.classList.remove('think')}

/* ---------- UI plumbing ---------- */
const say=t=>{instruction.textContent=t};
function btn(label,icon,o={}){
 const b=document.createElement('button');b.type='button';b.className='control'+(o.primary?' primary':'');b.innerHTML=(icon?svgIcon(icon):'')+`<span>${label}</span>`;
 if(o.pressed!==undefined)b.setAttribute('aria-pressed',String(o.pressed));if(o.disabled)b.disabled=true;
 if(o.done)badge(b);if(o.id)b.id=o.id;b.addEventListener('click',o.on);return b;
}
function badge(b,x){const d=document.createElement('span');d.className='badge'+(x?' x':'');d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${x?ICON.x:ICON.check}</svg>`;b.append(d)}
function picBtn(name,on){const b=document.createElement('button');b.type='button';b.className='control pic';b.dataset.v=name;
 const sv=s('svg',{viewBox:'0 0 100 100',class:'pi','aria-hidden':'true'});PIC[name](sv);b.append(sv);const sp=document.createElement('span');sp.textContent=W[name];b.append(sp);b.addEventListener('click',()=>on(name,b));return b}
function setControls(list){controls.replaceChildren(...list)}
function fit(){if(innerWidth>800){scene.setAttribute('viewBox','0 0 760 520');return}const b=scene.getBBox();if(!b.width)return;const p=10;scene.setAttribute('viewBox',`${b.x-p} ${b.y-p} ${b.width+2*p} ${b.height+2*p}`)}
function clearScene(label){scene.replaceChildren();scene.setAttribute('viewBox','0 0 760 520');scene.setAttribute('aria-label',label||T.titles.hub);setTimeout(fit,0)}
function setScreen(name,title){tok++;S.screen=name;main.dataset.screen=name==='cover'?'cover':'lesson';
 for(const c of main.children)c.inert=(name==='cover')!==(c===cover);cover.hidden=name!=='cover';
 if(title)stageTitle.textContent=title;window.learningVocabulary?.close?.()}
function focusFirst(){const b=controls.querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true})}

/* ---------- state ---------- */
let S;
function fresh(){S={screen:'cover',read:false,visited:{guess:false,sure:false,heart:false,more:false},sureAnswer:null,heartAnswer:null,sets:[],safe:true}}
// independent evidence: first committed answer on each item of a fresh book; set 0 first, set 1 only after set 0 was not fully correct
const setDone=i=>S.sets[i]&&S.sets[i].answers.length===3;
const setOk=i=>setDone(i)&&S.sets[i].answers.every(a=>a.correct);
function result(){if(!setDone(0))return null;if(setOk(0))return'okFirst';if(!setDone(1))return'notYet1';return setOk(1)?'okSecond':'notYet'}
const checkFinished=()=>{const r=result();return r==='okFirst'||r==='okSecond'||r==='notYet'};

/* ---------- cover ---------- */
function coverArt(){
 const a=$('coverArt');a.replaceChildren();
 C(a,400,420,300,'#d3ece6',NO);C(a,640,150,70,'#f9e3b4',NO);
 E(a,400,668,250,22,'#2b223814',NO);
 const books=s('g',{},a);[['#f07b5a',600,640],['#ffcf3f',594,606],['#6fb7ef',606,572]].forEach(([c,x,y])=>{R(books,x-70,y-17,140,34,8,c);R(books,x-58,y-9,116,18,4,'#fffaf0',{'stroke-width':3})});
 machine(a,200,300,{scale:1.25,drawers:['cat','dog','rabbit']});
 const b=s('g',{class:'bob'},a);bubble(b,62,92,310,130,300,300);
 const c=chat(b,217,157,'cat',62);fill(c,'fish');
 const f1=s('g',{class:'bob',style:'animation-delay:-1.2s'},a);place(card(f1,'dog',66),690,300);
 const f2=s('g',{class:'bob',style:'animation-delay:-2s'},a);place(card(f2,'carrot',58),640,420);
 const q=s('g',{class:'bob',style:'animation-delay:-.6s'},a);bubble(q,520,60,110,96,520,190);const qt=s('text',{x:575,y:126,'text-anchor':'middle','font-size':64,fill:'#f42324','font-weight':600},q);qt.textContent='?';
}
function toCover(){fresh();clearScene();setControls([]);coverArt();setScreen('cover');
 const b=$('coverStart');b.innerHTML=svgIcon('search')+`<span>${T.start}</span>`;
 $('restart').innerHTML=svgIcon('restart');
 setTimeout(()=>b.focus({preventScroll:true}),0)}

/* ---------- hub ---------- */
const SUBS=['cat','dog','rabbit'];
function baseMachine(o={}){const m=machine(scene,300,120,{drawers:o.drawers??SUBS});return m}
function toHub(){
 setScreen('hub',T.titles.hub);clearScene();
 const m=baseMachine();rows(scene,SUBS,PAIR_PRACTICE,S.read);
 if(!S.read){const PX=narrow()?180:640,PY=narrow()?80:300;pile(scene,PX,PY,4);place(page(scene,'cat','fish'),PX,PY)}
 say(S.read?T.hub:T.hubFirst);
 const r=result();
 setControls([
  btn(T.titles.read,'book',{done:S.read,primary:!S.read,on:read}),
  btn(T.titles.guess,'hand',{disabled:!S.read,done:S.visited.guess,on:guess}),
  btn(T.titles.sure,'alert',{disabled:!S.read,done:S.visited.sure,on:sure}),
  btn(T.titles.heart,'heart',{disabled:!S.read,done:S.visited.heart,on:heart}),
  btn(T.titles.check,'star',{disabled:!S.visited.guess,done:checkFinished(),on:check}),
  btn(T.titles.more,'dice',{disabled:!S.read,done:S.visited.more,on:more})]);
 if(r==='okFirst'||r==='okSecond')controls.children[4].querySelector('.badge');
 focusFirst();
}

/* ---------- 1. reading ---------- */
function read(){
 setScreen('read',T.titles.read);clearScene(T.titles.read);const my=tok;
 const m=baseMachine();const R0=rows(scene,SUBS,PAIR_PRACTICE,false);
 const pages=[];for(const sub of SUBS)for(const[o,n]of Object.entries(PAIR_PRACTICE[sub]))for(let j=0;j<n;j++)pages.push([sub,o]);
 const order=shuffle(pages,rnd(7));
 const PX=narrow()?180:640,PY=narrow()?80:300;const pl=pile(scene,PX,PY,4);const topCard=place(page(scene,...order[0]),PX,PY);
 say(T.read0);
 setControls([btn(T.readGo,'book',{primary:true,on:go})]);focusFirst();
 async function go(){
  setControls([]);say(T.reading);topCard.remove();
  const slots={};for(const sub of SUBS){let k=0;slots[sub]={};for(const[name,n]of Object.entries(PAIR_PRACTICE[sub]).sort((a,b)=>b[1]-a[1])){slots[sub][name]=[];for(let j=0;j<n;j++)slots[sub][name].push(k++)}}
  for(let i=0;i<order.length;i++){if(my!==tok)return;
   const[sub,o]=order[i],pg=page(scene,sub,o);
   if(i===order.length-2)pl.remove();
   await move(pg,[PX,PY],[PX,PY],i===0?300:120);
   await move(pg,[PX,PY],[420,108],440,{s1:.25,o1:0});pg.remove();if(my!==tok)return;
   m.g.classList.add('think');
   const row=R0[SUBS.indexOf(sub)],k=slots[sub][o].shift();
   place(card(row.tiles,o,44,true),slotX(k),row.y);
   await wait(160);m.g.classList.remove('think');
  }
  S.read=true;say(T.readDone);
  setControls([btn(T.back,'back',{primary:true,on:toHub})]);focusFirst();
 }
}

/* ---------- 2. you are the machine ---------- */
function guess(){
 setScreen('guess',T.titles.guess);clearScene(T.titles.guess);const my=tok;
 const m=baseMachine(),RR=rows(scene,SUBS,PAIR_PRACTICE,true);
 const items=[['dog',['bone','ball','fish']],['cat',['milk','fish','carrot']],['rabbit',['carrot','leaf','bone']]];
 let i=0,cb=null;
 function ask(){
  if(cb)cb.remove();cb=bubble(scene,40,8,300,112,330,170);const c=chat(cb,190,64,items[i][0],58);
  say(T.guessQ);const opts=shuffle(items[i][1]);
  setControls(opts.map(n=>picBtn(n,choose)));focusFirst();
  async function choose(name,b){
   for(const x of controls.children){x.disabled=x!==b}b.setAttribute('aria-pressed','true');
   const sub=items[i][0],ans=top1(PAIR_PRACTICE[sub]),row=RR[SUBS.indexOf(sub)];
   row.glow.setAttribute('opacity',1);row.glow.classList.add('glow');
   await think(m,800);if(my!==tok)return;row.glow.classList.remove('glow');
   fill(c,ans);
   const ok=name===ans;badge(b,!ok);b.disabled=false;b.onclick=null;
   say((ok?T.guessOk:T.guessNo)(W[sub],W[ans]));
   i++;
   if(i<items.length)setControls([b,btn(T.next,'next',{primary:true,on:()=>{row.glow.setAttribute('opacity',0);ask()}})]);
   else{S.visited.guess=true;setControls([b,btn(T.next,'next',{primary:true,on:()=>{row.glow.setAttribute('opacity',0);say(T.guessDone);setControls([btn(T.back,'back',{primary:true,on:toHub})]);focusFirst()}})])}
   controls.lastChild.focus({preventScroll:true});
  }
 }
 ask();
}

/* ---------- 3. sure but wrong ---------- */
function sure(){
 setScreen('sure',T.titles.sure);clearScene(T.titles.sure);const my=tok;
 const m=baseMachine();const RR=rows(scene,SUBS,PAIR_PRACTICE,true);
 const cb=bubble(scene,40,8,300,112,330,170);const c=chat(cb,190,64,'giraffe',58);
 say(T.sure0);
 setControls([btn(T.ask,'send',{primary:true,on:go})]);focusFirst();
 async function go(){
  setControls([]);for(const r of RR){r.glow.setAttribute('opacity',.7);r.glow.classList.add('glow')}
  await think(m,1100);if(my!==tok)return;for(const r of RR){r.glow.setAttribute('opacity',0);r.glow.classList.remove('glow')}
  fill(c,'fish');const ex=s('g',{class:'pop'},scene);C(ex,64,40,22,'#ffcf3f');const t=s('text',{x:64,y:53,'text-anchor':'middle','font-size':36,fill:O},ex);t.textContent='!';
  say(T.sure1);
  setControls([btn(T.yes,'check',{on:()=>answer('yes')}),btn(T.check,'search',{on:()=>answer('check')})]);focusFirst();
 }
 function answer(a){
  if(S.sureAnswer===null)S.sureAnswer=a;
  const truth=s('g',{class:'pop'},scene),tx=narrow()?-460:0,ty=narrow()?124:0;truth.setAttribute('style',`transform-origin:center;translate:${tx}px ${ty}px`);R(truth,500,10,230,100,24,'#eaf6e2',{stroke:'#1f7a14','stroke-width':4});C(truth,506,16,15,'#1fa20d',{'stroke-width':3.5});P(truth,'M499 16 l5 5 l9 -10','none',{stroke:'#fff','stroke-width':4});place(card(truth,'giraffe',56),615+65*D,58);arrow(truth,615,58);place(card(truth,'leaf',56),615-65*D,58);
  const xg=s('g',{class:'pop'},scene);C(xg,c.x-18,108,15,'#fdae1c',{'stroke-width':3.5});P(xg,`M${c.x-24} 102 l12 12 M${c.x-12} 102 l-12 12`,'none',{'stroke-width':3.5});
  say(a==='check'?T.sureGood:T.sureBad);S.visited.sure=true;
  setControls([btn(T.next,'next',{primary:true,on:()=>{say(T.sureEnd);setControls([btn(T.back,'back',{primary:true,on:toHub})]);focusFirst()}})]);focusFirst();
 }
}

/* ---------- 4. feelings ---------- */
function heart(){
 setScreen('heart',T.titles.heart);clearScene(T.titles.heart);const my=tok;
 const m=baseMachine({drawers:['cat','dog',null]});
 const td=m.drawers[2];textPill(td,202-(T.thanks.length*18*.52+34)/2,MACH.rows[2],T.thanks,'#fdf0f3',18);
 const cb=bubble(scene,20,8,360,112,330,170);
 const g=s('g',{},cb),tw=T.thanks.length*24*.52+34;textPill(g,200+D*(165-tw/2),64,T.thanks,'#fdf0f3',24);arrow(g,200+D*(165-tw-24),64);
 const slot=s('g',{},g);R(slot,200-75*D-90,40,180,48,20,'#f4efe4',{'stroke-width':3,'stroke-dasharray':'7 6',stroke:'#8a8496'});const q=s('text',{x:200-75*D,y:76,'text-anchor':'middle','font-size':34,fill:'#8a8496'},slot);q.textContent='?';
 say(T.heart0);
 setControls([btn(T.thanks,'chat',{primary:true,on:go})]);focusFirst();
 async function go(){
  setControls([]);await think(m,800);if(my!==tok)return;
  slot.replaceChildren();const ans=textPill(slot,200-75*D,64,'אני שמחה לעזור!','#e6f7f4',20);ans.classList.add('pop');
  say(T.heart1);setControls([btn(T.open,'open',{primary:true,on:openIt})]);focusFirst();
 }
 async function openIt(){
  setControls([]);
  const inside=s('g',{},m.g);inside.style.opacity=0;
  R(inside,30,42,180,236,20,'#253543');
  gear(inside,80,96,22,'#f7d65c');gear(inside,132,82,15,'#f07b5a');gear(inside,172,120,18,'#7ef0e6');
  for(let k=0;k<3;k++)R(inside,44+k*52,170,44,30,6,'#33485a',{'stroke-width':3});
  const dr=s('g',{},inside);R(dr,30,MACH.rows[2]-19,180,38,11,'#ffda72',{'stroke-width':4});textPill(dr,202-(T.thanks.length*18*.52+34)/2,MACH.rows[2],T.thanks,'#fdf0f3',18);
  m.g.insertBefore(inside,m.front.nextSibling);
  await move(m.front,[0,0],[0,-24],450,{o1:0});inside.style.transition='opacity .4s';inside.style.opacity=1;if(my!==tok)return;
  const y=rowY(2),list=s('g',{},scene);
  for(let k=0;k<4;k++){await wait(220);if(my!==tok)return;const p=textPill(list,232-k*16,y-k*12,'שמחה לעזור','#e6f7f4',17);p.classList.add('pop')}
  say(T.heart2);
  setControls([btn(T.next,'next',{primary:true,on:()=>{say(T.heart3);setControls([btn(T.hYes,'check',{on:()=>ans('yes')}),btn(T.hNo,'x',{on:()=>ans('no')})]);focusFirst()}})]);focusFirst();
 }
 function ans(a){if(S.heartAnswer===null)S.heartAnswer=a;S.visited.heart=true;say(a==='no'?T.heartNo:T.heartYes);setControls([btn(T.back,'back',{primary:true,on:toHub})]);focusFirst()}
}

/* ---------- independent check ---------- */
function check(){
 const r=result();
 const bi=r===null?0:(r==='notYet1'&&!setDone(1)?1:null);
 if(bi===null){return review()}
 runBook(bi);
}
function review(){
 setScreen('check',T.titles.check);clearScene(T.titles.check);
 const m=machine(scene,560,40,{scale:.55,drawers:[]});
 const r=result();say(r==='okFirst'?T.okFirst:r==='okSecond'?T.okSecond:T.notYet);
 setControls([btn(T.titles.guess,'hand',{on:guess}),btn(T.back,'back',{primary:true,on:toHub})]);focusFirst();
}
function runBook(bi){
 setScreen('check',T.titles.check);clearScene(T.titles.check);const my=tok;
 const B=BOOKS[bi];if(!S.sets[bi])S.sets[bi]={book:bi,answers:[]};const rec=S.sets[bi];
 const ps=[];for(const[sub,o]of Object.entries(B.pairs))for(const[obj,n]of Object.entries(o))for(let j=0;j<n;j++)ps.push([sub,obj]);
 const order=shuffle(ps,rnd(31+bi));
 const NW=narrow(),cols=NW?3:4,nrows=Math.ceil(order.length/cols);
 const book=s('g',{},scene);if(NW){R(book,36,150,500,nrows*86+30,22,'#e9dcc0');R(book,48,158,476,nrows*86+14,16,'#fffaf0',{'stroke-width':3.5})}else{R(book,36,150,688,360,22,'#e9dcc0');R(book,48,158,664,344,16,'#fffaf0',{'stroke-width':3.5});P(book,'M380 160 V500','none',{stroke:'#d8cdb4','stroke-width':4})}
 const cards=order.map((pq,k)=>{const col=k%cols,row=Math.floor(k/cols);const x=(NW?[131,286,441]:[140,295,465,620])[col],y=200+row*86;const g=place(page(book,pq[0],pq[1],140,74),x,y);g.classList.add('lit');return{g,sub:pq[0]}});
 const m=NW?machine(scene,420,2,{scale:.42,drawers:[]}):machine(scene,600,2,{scale:.42,drawers:[]});
 let i=rec.answers.length,cb=null;
 function ask(){
  if(cb)cb.remove();for(const c of cards)c.g.classList.remove('dim');
  cb=NW?bubble(scene,60,8,320,112,416,96):bubble(scene,230,8,320,112,596,96);const c=chat(cb,NW?210:380,64,B.items[i][0],58);
  say(i===0?T.check0:T.checkQ);let picked=null;
  const opts=B.items[i][1].slice();const r=rnd(101+bi*10+i);const sh=shuffle(opts,r);
  const commit=btn(T.commit,'check',{primary:true,disabled:true,on:()=>go(c)});
  const pbs=sh.map(n=>{const b=picBtn(n,(name,el)=>{picked=name;for(const x of pbs)x.setAttribute('aria-pressed',String(x===el));commit.disabled=false});b.setAttribute('aria-pressed','false');return b});
  setControls([...pbs,commit]);focusFirst();
  async function go(c){
   if(!picked)return;const sub=B.items[i][0],ans=top1(B.pairs[sub]),ok=picked===ans;
   rec.answers.push({item:sub,choice:picked,correct:ok});
   for(const x of pbs)x.disabled=x.dataset.v!==picked;commit.remove();
   for(const cd of cards)if(cd.sub!==sub)cd.g.classList.add('dim');
   await think(m,900);if(my!==tok)return;fill(c,ans);
   const chosen=pbs.find(x=>x.dataset.v===picked);badge(chosen,!ok);chosen.disabled=false;chosen.onclick=null;
   say((ok?T.checkOk:T.checkNo)(W[sub],W[ans])+(sub===B.silly?T.silly:''));
   i++;
   const nx=btn(T.next,'next',{primary:true,on:()=>{if(i<3)ask();else finish()}});setControls([chosen,nx]);nx.focus({preventScroll:true});
  }
 }
 function finish(){
  for(const c of cards)c.g.classList.remove('dim');if(cb)cb.remove();
  const r=result();
  if(r==='okFirst'||r==='okSecond'){say(r==='okFirst'?T.okFirst:T.okSecond);setControls([btn(T.back,'back',{primary:true,on:toHub})])}
  else if(r==='notYet1'){say(T.notYet1);setControls([btn(T.titles.guess,'hand',{on:guess}),btn(T.newBook,'book',{primary:true,on:()=>runBook(1)})])}
  else{say(T.notYet);setControls([btn(T.titles.guess,'hand',{primary:true,on:guess}),btn(T.back,'back',{on:toHub})])}
  focusFirst();
 }
 if(i>=3)finish();else ask();
}

/* ---------- going further ---------- */
function more(){
 setScreen('more',T.titles.more);clearScene(T.titles.more);const my=tok;
 const m=narrow()?machine(scene,410,170,{drawers:SUBS,scale:.6}):machine(scene,470,120,{drawers:SUBS});
 const slots=SUBS.map((sub,k)=>{const y=60+k*150,b=bubble(scene,40,y,330,110,392,y+128);return chat(b,205,y+55,sub,60)});
 say(T.more0);
 function render(){setControls([
  btn(T.safe,'shield',{pressed:S.safe,on:()=>{S.safe=true;say(T.moreSafe);render();run()}}),
  btn(T.surprise,'dice',{pressed:!S.safe,on:()=>{S.safe=false;say(T.moreSurprise);render();run()}}),
  btn(T.again,'restart',{primary:true,on:run}),
  btn(T.back,'back',{on:toHub})])}
 async function run(){const me=++runId;for(const sl of slots){sl.slot.replaceChildren();const q=s('text',{x:sl.x,y:sl.y+13,'text-anchor':'middle','font-size':36,fill:'#8a8496'},sl.slot);q.textContent='?';
   R(sl.slot,sl.x-30,sl.y-30,60,60,14,'none',{stroke:'#8a8496','stroke-width':3,'stroke-dasharray':'7 6'})}
  await think(m,600);
  for(const[k,sub]of SUBS.entries()){if(my!==tok||me!==runId)return;const cn=PAIR_PRACTICE[sub];let pick=top1(cn);
   if(!S.safe){let t=Math.random()*Object.values(cn).reduce((a,b)=>a+b,0);for(const[n,w]of Object.entries(cn)){if((t-=w)<0){pick=n;break}}}
   fill(slots[k],pick);await wait(280)}
  S.visited.more=true}
 let runId=0;render();focusFirst();run();
}

/* ---------- wiring ---------- */
$('coverStart').addEventListener('click',()=>{toHub()});
$('restart').addEventListener('click',toCover);
document.head.insertAdjacentHTML('beforeend','<style>.spin{animation:spin 6s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}</style>');
toCover();
window.__lesson={get state(){return S},T,result};
})();
