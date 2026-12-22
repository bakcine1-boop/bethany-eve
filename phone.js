import {Game} from './game.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const q=new URLSearchParams(location.search),ROOM=q.get('r')==='practice'?'practice':'live',KEY='bethany-wall-'+(window.BW_DEMO?'demo':ROOM);
const LS={get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}},set(o){try{localStorage.setItem(KEY,JSON.stringify(Object.assign(LS.get(),o)))}catch(e){}},clear(){try{const l=LS.get().lang;localStorage.setItem(KEY,JSON.stringify(l?{lang:l}:{}))}catch(e){}}};
const X={ko:{jt:'우리 집에<br><em>불</em>을 켜 주세요',js:'본당 화면의 마을에 우리 집이 생깁니다.',name:'이름',nph:'예) 김은혜',add:'함께 온 가족 적기',add2:'가족 한 명 더 적기',famh:'휴대폰이 없는 가족도 선물 추첨에 들어갑니다',fph:'가족 이름',on:'불 켜기',save:'이대로 고치기',cancel:'그만두기',fine:'이름은 본당 화면에 보입니다. 행사 사흘 뒤 모두 지워집니다.',
 hno:'{n}번 집',hnm:'{name} 님 댁',find:'본당 화면에서 우리 집을 찾아보세요',prac:'벽돌깨기 연습',edit:'이름·가족 고치기',now:'지금 <b>{h}</b>집 <b>{p}</b>명이 모였습니다',
 stop:'그만하기',slow:'천천히',pr:'연습',prs:'기록에는 들어가지 않습니다',tip:'화면 아래를 좌우로 움직이세요',how:'곧 시작합니다',hows:'먼저 연습해 보세요',mine:'우리 집 <b>{n}</b>장',w1:'서운함의 담',w2:'오해의 담',w3:'자존심의 담',down:'{w}이<br>무너졌습니다',mineT:'우리 집이 허문 벽돌',unit:'장',look:'본당 화면을 봐 주세요',
 gf:'{name} 님이 빛을 보냈습니다',gs:'{name} 님 집에 빛을 보냈습니다',easy:'조금 쉽게 바꿔 드렸습니다',
 pt:'마지막은<br>다 함께 밉니다',p0:'여기에 손을 대고 계세요',p1:'좋습니다. 그대로 계세요',p2:'손을 다시 대 주세요',fall:'담이<br>무너집니다',joy:'온 마을에<br>불이 켜졌습니다',all:'온 마을이 허문 벽돌 <b>{n}</b>장',
 dt:'별이 집을<br>찾고 있습니다',dn:'우리 집에서는 {n}명이 들어 있습니다.',dn1:'우리 집도 들어 있습니다.',dw:'별이 {name} 님 집에<br>머물렀습니다',dnext:'다음 별을 기다려 주세요.',wt:'별이 우리 집에 머물렀습니다',wn:'{name}<small>님</small>',won:'{name} 님',pc:'<b>{on}</b>집이 함께 밀고 있습니다',ws:'앞으로 나와<br>이 화면을 보여 주세요',
 ft:'임마누엘',fb:'하나님이 우리와<br>함께 계시다',fc:'마태복음 1:23',fd:'이제 휴대폰을 잠시 내려놓아 주세요',net:'다시 연결하는 중',room:'연습 방',rot:'휴대폰을 세로로<br>세워 주세요',full:'자리가 모두 찼습니다. 안내 위원에게 말씀해 주세요.',gone:'이름을 다시 적어 주세요'},
en:{jt:'<em>Light up</em><br>our house',js:'Your house appears on the big screen.',name:'Your name',nph:'e.g. Grace Kim',add:'Add family with you',add2:'Add one more',famh:'So everyone is in the gift drawing',fph:'Family member',on:'Turn on the light',save:'Save',cancel:'Cancel',fine:'Names appear on the big screen and are deleted three days after the event.',
 hno:'House {n}',hnm:'{name}',find:'Find your house on the big screen',prac:'Practice the game',edit:'Edit names',now:'<b>{h}</b> houses, <b>{p}</b> people so far',
 stop:'Done',slow:'Slower',pr:'Practice',prs:'This does not count yet',tip:'Slide left and right at the bottom',how:'Starting soon',hows:'Try it first',mine:'<b>{n}</b> bricks',w1:'Wall of Hurt',w2:'Wall of Misunderstanding',w3:'Wall of Pride',down:'The {w}<br>came down',mineT:'Bricks our house broke',unit:'',look:'Look at the big screen',
 gf:'{name} sent you a light',gs:'You sent a light to {name}',easy:'Made it a little easier for you',
 pt:'The last push<br>takes all of us',p0:'Put your hand here and hold',p1:'Good. Keep holding',p2:'Put your hand back',fall:'The wall<br>is coming down',joy:'Every house<br>is lit',all:'<b>{n}</b> bricks broken together',
 dt:'The star is<br>looking for a house',dn:'{n} names from our house are in.',dn1:'Our house is in.',dw:'The star rests on<br>{name}’s house',dnext:'Another star may be coming.',wt:'The star rests on our house',wn:'{name}',won:'{name}',pc:'<b>{on}</b> of {of} houses',ws:'Come to the front<br>and show this screen',
 ft:'Emmanuel',fb:'God is with us',fc:'Matthew 1:23',fd:'Please put your phone down for now',net:'Reconnecting',room:'Practice room',rot:'Please hold your<br>phone upright',full:'The room is full. Please ask an usher.',gone:'Please enter your name again'}};
let lang=LS.get().lang||((navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=n=>Number(n||0).toLocaleString('en-US');
const t=(k,o)=>(X[lang][k]??X.ko[k]??'').replace(/\{(\w+)\}/g,(_,a)=>o&&o[a]!=null?esc(o[a]):'');
let me=null,ph={p:'lobby',homes:0,persons:0,tot:0},endAt=0,mine=0,pend=0,view='',editing=false,prac=false,ids=null,g=null,holding=false,drawn=null;
/* ---- 글자 ---- */
function texts(){document.documentElement.lang=lang;$$('[data-t]').forEach(e=>e.innerHTML=t(e.dataset.t));$('#nm').placeholder=t('nph');$$('#fams .in').forEach(e=>e.placeholder=t('fph'));$('#add b').textContent=t($('#fams').children.length?'add2':'add');$$('#lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));$('#net').textContent=t('net');$('#prac').textContent=t('room');if(editing)$('#ok').textContent=t('save');if(me)render()}
$$('#lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;LS.set({lang});texts()});
if(ROOM==='practice')$('#prac').style.display='block';
/* ---- 화면 바꾸기 ---- */
function show(v){if(view!==v){view=v;document.body.dataset.v=v;document.body.classList.toggle('fix',['play','push','win','fin'].includes(v));if(v!=='play'&&g)g.stop();if(v!=='push')stopWall();scrollTo(0,0)}}
const cls=(n,on)=>document.body.classList.toggle(n,!!on);
async function pic(){if(!me)return;try{ids=ids||await fetch('a/houses.json').then(r=>r.json()).then(j=>j.houses.map(h=>h[0]));const s=`a/h/${ids[(me.no-1)%ids.length]}.webp`;const e=$('#on');if(!e.src.endsWith(s)){const i=new Image();i.src=s;await i.decode().catch(()=>{});e.src=s}requestAnimationFrame(()=>cls('lit',1))}catch(e){}}
/* ---- 이름 적기 ---- */
function famRow(v=''){if($('#fams').children.length>=7)return;const d=document.createElement('div');d.className='fam';const i=document.createElement('input');i.className='in';i.maxLength=14;i.placeholder=t('fph');i.value=v;i.setAttribute('aria-label',t('fph'));i.enterKeyHint='done';const b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label',lang==='ko'?'지우기':'Remove');b.onclick=()=>{d.remove();texts()};d.append(i,b);$('#fams').append(d);$('#add').style.display=$('#fams').children.length>=7?'none':'';texts();return i}
$('#add').onclick=()=>{const i=famRow();i&&i.focus()};
const okState=()=>{$('#ok').disabled=!$('#nm').value.trim()};$('#nm').oninput=okState;$('#nm').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur()}};
$('#join').onsubmit=e=>{e.preventDefault();const name=$('#nm').value.trim();if(!name)return;document.activeElement&&document.activeElement.blur();const fam=$$('#fams .in').map(i=>i.value.trim()).filter(Boolean);$('#ok').disabled=true;send({t:'j',name,fam,lang});awake();setTimeout(okState,2500)};
function joinForm(edit){editing=!!edit;$('#nm').value=me?me.name:'';$('#fams').innerHTML='';if(me)me.fam.forEach(famRow);$('#cancel').style.display=edit?'':'none';okState();texts();$('#ok').textContent=t(edit?'save':'on');show('join')}
$('#edt').onclick=()=>joinForm(true);$('#cancel').onclick=()=>{editing=false;render()};
/* ---- 놀이 ---- */
const KIND={r1:'snow',r2:'ice',r3:'stone'};
function bg(x,w,h){if(!bg.g||bg.h!==h){bg.h=h;const a=x.createLinearGradient(0,0,0,h);a.addColorStop(0,'#3344ac');a.addColorStop(.40,'#5a69d6');a.addColorStop(.74,'#9a8be8');a.addColorStop(1,'#d9aee0');bg.g=a}x.fillStyle=bg.g;x.fillRect(0,0,w,h)}
function game(){if(!g){g=new Game($('#cv'),{bg,rows:6,top:100,pad:118,onBreak:()=>{if(prac)mineP++;else{mine++;pend++}hud()},onStar:()=>{if(!prac)send({t:'g'})},onHelp:()=>toast(t('easy'),1500)});g.slow=!!LS.get().slow;fitGame();window.__g=g}return g}
function fitGame(){if(!g)return;const w=innerWidth,h=innerHeight,H=h/(w/360);g.o.top=H<440?84:Math.max(96,96*360/w+4);g.top=g.o.top;g.o.pad=H<440?58:H<560?84:H>720?132:112;const n=H<440?3:H<510?4:H<580?5:6;if(g.rows!==n){g.rows=n;if(!g.count&&g.bricks.length)g.build(g.kind,false)}g.resize(w,h,Math.min(2,devicePixelRatio||1));bg.g=null}
addEventListener('resize',()=>{fitGame()});
let mineP=0,cd=0;
const steer=e=>{if(view!=='play'||!g)return;const x=(e.touches?e.touches[0].clientX:e.clientX)/innerWidth*360;g.steer(x);if(e.cancelable)e.preventDefault();if($('#tip').style.opacity!=='0'&&!prac)$('#tip').style.opacity=0};
['pointerdown','pointermove'].forEach(k=>$('#cv').addEventListener(k,e=>{if(k==='pointermove'&&e.pointerType==='mouse'&&!e.buttons&&!prac&&!KIND[ph.p])return;steer(e)},{passive:false}));$('#play').addEventListener('touchmove',steer,{passive:false});
function hud(){if(view!=='play')return;if(prac){$('#ha').innerHTML=t('pr');$('#hb').textContent=ph.p==='how'?t('how'):t('prs');$('#ht').textContent=''}else{$('#ha').innerHTML=t('w'+ph.p[1]);$('#hb').innerHTML=t('mine',{n:mine});const s=Math.max(0,Math.ceil((endAt-Date.now())/1000));$('#ht').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}}
function practice(){prac=true;mineP=0;show('play');const G=game();fitGame();clearCd();G.build('snow');G.start('snow');$('#tip').innerHTML=t('tip');$('#tip').style.opacity=1;$('#pbar').style.display=ph.p==='lobby'?'flex':'none';slo();hud()}
function slo(){$('#slo').style.display='block';$('#slo').classList.toggle('on',!!(g&&g.slow));$('#tip').style.left=$('#slo').offsetWidth+24+'px'}
$('#slo').onclick=()=>{g.slow=!g.slow;LS.set({slow:g.slow?1:0});slo()};$('#prc').onclick=practice;$('#px').onclick=()=>{prac=false;render()};
function clearCd(){clearInterval(cd);cd=0;$('#n3').textContent=''}
function round(p){prac=false;show('play');const G=game();fitGame();clearCd();$('#pbar').style.display='none';slo();$('#tip').innerHTML=t('tip');$('#tip').style.opacity=1;const goAt=endAt-ph.dur+3000;G.help=Math.max(0,G.help-1);
  if(goAt-Date.now()>120){G.ready(KIND[p]);const f=()=>{const s=Math.ceil((goAt-Date.now())/1000);if(s<=0){clearCd();G.start(KIND[p]);buzz(30)}else{const n=Math.min(3,s);$('#n3').textContent=n;$('#n3').style.fontWeight=[300,700,500,300][n]}};f();cd=setInterval(f,60)}else{if(G.kind!==KIND[p]||!G.live)G.build(KIND[p]);G.start(KIND[p])}hud()}
setInterval(()=>{if(view==='play'&&!prac){hud();if(endAt<Date.now()&&g&&g.live)g.idle()}},200);
setInterval(()=>{if(pend>0){const n=pend;pend=0;if(!send({t:'h',n}))pend+=n}},600);
/* ---- 다 함께 밀기 ---- */
let wl=0,spr=null;function wall(){const c=$('#pw'),x=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1);c.width=innerWidth*d;c.height=innerHeight*d;if(!spr){spr=new Image();spr.src='a/b_stone.webp'}let sh=0;const f=()=>{if(view!=='push'){wl=0;return}sh+=((holding?1:0)-sh)*.12;const w=c.width/4.4,h=w*.583;x.setTransform(1,0,0,1,(Math.random()-.5)*sh*7*d,(Math.random()-.5)*sh*7*d);x.fillStyle='#2a2866';x.fillRect(-20,-20,c.width+40,c.height+40);if(spr.complete&&spr.naturalWidth)for(let r=0,n=0;r*h<c.height+h;r++)for(let k=-1;k<6;k++,n++)x.drawImage(spr,((r*5+k*3+14)%7)*204,0,204,119,k*w+(r%2?w/2:0)+.6,r*h+.5,w-1.2,h-1);wl=requestAnimationFrame(f)};if(!wl)f()}
function stopWall(){if(wl)cancelAnimationFrame(wl);wl=0}
function hold(v,e){if(view!=='push')return;if(e&&e.cancelable)e.preventDefault();if(v===holding)return;holding=v;$('#push').classList.toggle('on',v);$('#pwt').innerHTML=t(v?'p1':'p2');send({t:'p',on:v?1:0});if(v)buzz(40)}
const P=$('#push');P.addEventListener('touchstart',e=>hold(true,e),{passive:false});P.addEventListener('touchend',e=>{if(!e.touches.length)hold(false,e)},{passive:false});P.addEventListener('touchcancel',e=>hold(false,e),{passive:false});P.addEventListener('mousedown',e=>hold(true,e));addEventListener('mouseup',()=>holding&&hold(false));P.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('contextmenu',e=>{if(view!=='join')e.preventDefault()});
/* ---- 안내 ---- */
const look=()=>`<p class="eye">${$('#home .eye svg').outerHTML}<span>${t('look')}</span></p>`;
function msg(h,b,o={}){show('msg');cls('dim',o.dim);cls('star',o.star);$('#mt').innerHTML=h;$('#mb').innerHTML=b}
const mineB=()=>`<p class="lead">${t('mineT')}</p><p class="big">${num(mine)}<small>${t('unit')}</small></p>`;
function render(){if(!me)return joinForm(false);if(editing)return;const p=ph.p;const who=[me.name,...me.fam];if(p!=='lobby'&&p!=='how')prac=false;cls('dim',0);cls('star',0);if(p!=='push'&&holding){holding=false;P.classList.remove('on')}
  if(p==='lobby'){if(prac)return hud();show('home');$('#hno').innerHTML=t('hno',{n:me.no});$('#hnm').innerHTML=t('hnm',{name:me.name});$('#hfm').textContent=me.fam.join(' · ');$('#now').innerHTML=t('now',{h:ph.homes,p:ph.persons});return}
  if(p==='how'){if(prac&&view==='play'){$('#pbar').style.display='none';return hud()}return practice()}
  if(KIND[p])return round(p);
  if(p==='g1'||p==='g2')return msg(t('down',{w:t('w'+p[1])}),mineB()+look());
  if(p==='push'){show('push');holding=false;P.classList.remove('on');$('#pwt').innerHTML=t('p0');$('#pc').innerHTML='';wall();return}
  if(p==='fall')return msg(t('fall'),look());
  if(p==='joy')return msg(t('joy'),mineB()+`<p class="lead">${t('all',{n:num(ph.tot)})}</p>`+look());
  if(p==='draw'){if(ph.won){return win(ph.won.name)}if(drawn)return msg(t('dw',{name:drawn.name}),`<p class="lead">${t('dnext')}</p>`+look());return msg(t('dt'),`<p class="lead">${who.length>1?t('dn',{n:who.length}):t('dn1')}</p>`+look(),{dim:1,star:1})}
  if(p==='final'){show('fin');$('#fwon').innerHTML=ph.won?t('wt')+' · '+t('won',{name:ph.won.name}):''}}
function win(n){show('win');$('#wn').innerHTML=t('wn',{name:n});$('#wh').innerHTML=t('hno',{n:me.no})}
let tt=0;function toast(s,ms=1700){const e=$('#toast');e.innerHTML=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let wk=null;async function awake(){try{if('wakeLock'in navigator&&!wk){wk=await navigator.wakeLock.request('screen');wk.addEventListener('release',()=>{wk=null})}}catch(e){}}
addEventListener('pointerdown',awake,{passive:true});
/* ---- 서버 ---- */
let ws=null,tries=0,last=0,rt=0;function send(o){if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false}
function connect(){clearTimeout(rt);if(ws&&ws.readyState<2)return;const s=LS.get();let w;try{w=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws?r=${ROOM}&role=phone&t=${encodeURIComponent(s.tk||'')}`)}catch(e){return retry()}ws=w;const to=setTimeout(()=>{if(w.readyState===0)w.close()},7000);
  w.onopen=()=>{clearTimeout(to);tries=0;last=Date.now();$('#net').style.display='none'};w.onmessage=e=>{last=Date.now();if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch(x){return}on(m)};w.onclose=()=>{clearTimeout(to);if(ws===w){ws=null;retry()}}}
function retry(){clearTimeout(rt);if(tries>0||view!=='load')$('#net').style.display='block';rt=setTimeout(connect,Math.min(5000,300*1.7**tries++)+Math.random()*500)}
setInterval(()=>{if(ws&&ws.readyState===1){if(Date.now()-last>32000)return ws.close();ws.send('ping')}},12000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){awake();if(!ws||ws.readyState>1){tries=0;connect()}else{ws.send('ping');const l=last;setTimeout(()=>{if(last===l&&ws)ws.close()},2500)}}else if(holding)hold(false)});addEventListener('online',()=>{tries=0;connect()});addEventListener('pageshow',e=>{if(e.persisted)connect()});
function on(m){const k=m.t;if(m.homes!=null)ph.homes=m.homes;if(m.persons!=null)ph.persons=m.persons;
  if(k==='hi'){const s=LS.get();if(s.tk){LS.clear()}me=null;mine=0;ph.p=m.p;return joinForm(false)}
  if(k==='me'){const first=!me||me.no!==m.no;me={no:m.no,name:m.name,fam:m.fam||[]};LS.set({tk:m.tk});if(m.back)mine=Math.max(mine,m.b||0);else if(first)mine=0;editing=false;pic();if(first&&!m.back)buzz(30);return}
  if(k==='ph'){const same=ph.p===m.p&&view!=='load'&&view!=='join';const old=ph.p;ph=m;endAt=Date.now()+m.left;if(m.p==='how'||m.p==='lobby')mine=0;else if(m.mine!=null&&old!==m.p)mine=Math.max(mine,m.mine);drawn=m.p==='draw'&&m.w?m.w:null;if(m.p==='draw'&&m.dl)drawn=null;if(same&&KIND[m.p]&&view==='play'&&!prac)return hud();if(editing&&m.p!=='lobby')editing=false;return render()}
  if(k==='n'){if(view==='home')$('#now').innerHTML=t('now',{h:ph.homes,p:ph.persons});return}
  if(k==='s'){ph.tot=m.tot;endAt=Date.now()+m.left;return}
  if(k==='g'){if(g&&g.live&&!prac){g.gift();buzz(25)}return toast(t('gf',{name:m.from}))}
  if(k==='gs')return toast(t('gs',{name:m.to}));
  if(k==='pu'){if(view==='push')$('#pc').innerHTML=t('pc',{on:m.on,of:m.of});return}
  if(k==='dr'){ph.p='draw';drawn=null;delete ph.w;if(!me)return;if(ph.won)return;return render()}
  if(k==='dw'){ph.p='draw';drawn={no:m.no,name:m.name};if(m.you){ph.won={name:m.name,k:m.k};buzz([80,60,80,60,240])}return render()}
  if(k==='reset'||k==='out'){LS.clear();me=null;mine=0;prac=false;cls('lit',0);drawn=null;if(k==='out'){joinForm(false);toast(t('gone'),2600)}return}
  if(k==='er'){okState();if(m.c==='full')toast(t('full'),4000);return}}
texts();connect();
