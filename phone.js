import {Game} from './game.js?v=2795937f';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const q=new URLSearchParams(location.search),ROOM=q.get('r')==='practice'?'practice':'live',KEY='bethany-wall-'+(window.BW_DEMO?'demo':ROOM);
const LS={get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}},set(o){try{localStorage.setItem(KEY,JSON.stringify(Object.assign(LS.get(),o)))}catch(e){}},clear(){try{const l=LS.get(),k={};if(l.lang)k.lang=l.lang;if(l.slow)k.slow=l.slow;localStorage.setItem(KEY,JSON.stringify(k))}catch(e){}}};
const X={ko:{jt:'우리 집에<br><em>불</em>을 켜 주세요',js:'본당 화면의 마을에 우리 집이 생깁니다.',nph:'이름을 적어 주세요',et:'이름과 가족을<br>적어 주세요',onw:'불을 켜는 중',add:'함께 온 가족 적기',add2:'가족 한 명 더 적기',famh:'휴대폰이 없어도 게임과 추첨을 함께합니다',fph:'가족 이름',on:'불 켜기',save:'저장하기',cancel:'그만두기',fine:'이름과 기록은 본당 화면에 보입니다. 행사 사흘 뒤 모두 지워집니다.',
 hno:'{n}번 집',hnm:'{name} 님 댁',find:'본당 화면에서 우리 집을 찾아보세요',edit:'이름·가족 고치기',edit1:'이름 고치기',now:'지금 <b>{h}</b>집 <b>{p}</b>명이 모였습니다',
 turn:'누가 할까요',go1:'벽돌깨기 시작',go2:'다시 도전하기',go3:'마지막 한 판 시작',goc:'마지막 담을 기다립니다',rule:'한 판에 60초, 몇 번이든 할 수 있습니다.',rec:'내 최고 기록 <b>{n}장</b>',lead:'지금 1등 <b>{name} {n}장</b>',lastl:'<b>{s}초</b> 뒤 마지막 담으로 넘어갑니다',
 unit:'장',sec:'초',top:'최고 {n}장',slow:'천천히',tip:'화면 아래를 좌우로 움직이세요',easy:'조금 쉽게 바꿔 드렸습니다',end:'끝',
 rf:'첫 기록입니다',rn:'새 기록입니다',rb:'내 최고 기록은 {n}장',r0:'다시 해 보세요',k1:'지금 <b>1등</b>입니다',k5:'지금 <b>{r}등</b>, 본당 화면에 이름이 올랐습니다',k9:'지금 <b>{r}등</b>, 1등은 {n}장입니다',ks:'다 함께 허문 벽돌 <b>{n}장</b>',wait:'기록을 올리는 중입니다',again:'한 번 더',other:'다른 가족이 하기',back:'처음으로',beat:'{name} 님이 {n}장으로<br>앞섰습니다',
 look:'본당 화면을 봐 주세요',
 pt:'마지막은<br>다 함께 밉니다',p0:'여기에 손을 대고 계세요',p1:'좋습니다. 그대로 계세요',p2:'손을 다시 대 주세요',pc:'<b>{on}</b>집이 함께 밀고 있습니다',fall:'담이<br>무너집니다',joy:'온 마을에<br>불이 켜졌습니다',all:'우리가 함께 허문 벽돌',
 bt:'오늘 가장 많이<br>허문 사람',bn:'{name} 님, {n}장',bm:'내 최고 기록 <b>{n}장</b>',bw:'별이 우리 집에 왔습니다. 축하합니다!',
 dt:'별이 집을<br>찾고 있습니다',dn:'우리 집에서는 {n}명이 들어 있습니다.',dn1:'우리 집도 들어 있습니다.',dw:'별이 {name} 님 집에<br>머물렀습니다',dnext:'다음 별을 기다려 주세요.',wt:'별이 우리 집에 머물렀습니다',wn:'{name}<small>님</small>',won:'{name} 님',ws:'앞으로 나와<br>이 화면을 보여 주세요',
 ft:'임마누엘',fb:'하나님이 우리와<br>함께 계시다',fc:'마태복음 1:23',fd:'이제 휴대폰을 잠시 내려놓아 주세요',net:'다시 연결하는 중',room:'연습 방',rot:'휴대폰을 세로로<br>세워 주세요',full:'자리가 모두 찼습니다. 안내 위원에게 말씀해 주세요.',gone:'이름을 다시 적어 주세요'},
en:{jt:'<em>Light up</em><br>our house',js:'Your house appears on the big screen.',nph:'Your name',et:'Your name<br>and family',onw:'Turning on the light',add:'Add family with you',add2:'Add one more',famh:'They can play too, and join the gift drawing',fph:'Family member',on:'Turn on the light',save:'Save',cancel:'Cancel',fine:'Names and scores appear on the big screen and are deleted three days after the event.',
 hno:'House {n}',hnm:'{name}',find:'Find your house on the big screen',edit:'Edit names',edit1:'Edit my name',now:'<b>{h}</b> houses, <b>{p}</b> people so far',
 turn:'Who is playing?',go1:'Start',go2:'Play again',go3:'Start the last round',goc:'Waiting for the last wall',rule:'60 seconds a round, as many rounds as you like.',rec:'My best <b>{n}</b>',lead:'First place <b>{name} {n}</b>',lastl:'Last wall in <b>{s}</b> seconds',
 unit:'',sec:'s',top:'Best {n}',slow:'Slower',tip:'Slide left and right down here',easy:'Made it a little easier for you',end:'Time',
 rf:'Your first score',rn:'New personal best',rb:'Your best is {n}',r0:'Give it another try',k1:'You are in <b>first place</b>',k5:'<b>No. {r}</b> right now, up on the big screen',k9:'<b>No. {r}</b> right now, first place has {n}',ks:'<b>{n}</b> bricks broken together',wait:'Sending your score',again:'Play again',other:'Someone else’s turn',back:'Back',beat:'{name} just took the lead<br>with {n}',
 look:'Look at the big screen',
 pt:'The last push<br>takes all of us',p0:'Put your hand here and hold',p1:'Good. Keep holding',p2:'Put your hand back',pc:'<b>{on}</b> of {of} houses',fall:'The wall<br>is coming down',joy:'Every house<br>is lit',all:'Bricks we broke together',
 bt:'Today’s<br>best score',bn:'{name}, {n} bricks',bm:'My best <b>{n}</b>',bw:'The star came to our house. Congratulations!',
 dt:'The star is<br>looking for a house',dn:'{n} names from our house are in.',dn1:'Our house is in.',dw:'The star rests on<br>{name}’s house',dnext:'Another star may be coming.',wt:'The star rests on our house',wn:'{name}',won:'{name}',ws:'Come to the front<br>and show this screen',
 ft:'Emmanuel',fb:'God is with us',fc:'Matthew 1:23',fd:'Please put your phone down for now',net:'Reconnecting',room:'Practice room',rot:'Please hold your<br>phone upright',full:'The room is full. Please ask an usher.',gone:'Please enter your name again'}};
let lang=LS.get().lang||((navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=n=>Number(n||0).toLocaleString('en-US');
const t=(k,o)=>(X[lang][k]??X.ko[k]??'').replace(/<br>/g,' <br>').replace(/\{(\w+)\}/g,(_,a)=>o&&o[a]!=null?esc(o[a]):'');
let me=null,ph={p:'lobby',homes:0,persons:0,tot:0},endAt=0,view='',editing=false,g=null,holding=false,drawn=null;
let run=null,pend=0,out=null,res=null,pick=0,walls=0,bestAt=0; // 한 판, 아직 안 보낸 벽돌, 답을 기다리는 기록, 결과 화면, 누가 하는지
const who=()=>me?[me.name,...me.fam]:[],best=i=>me&&me.s&&me.s[i]||0,left=()=>ph.p==='lobby'&&endAt?Math.max(0,endAt-Date.now()):0,closing=()=>ph.p==='lobby'&&endAt>0;
/* ---- 글자 ---- */
function texts(){document.documentElement.lang=lang;$$('[data-t]').forEach(e=>e.innerHTML=t(e.dataset.t));formText();$$('#lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));$('#net').textContent=t('net');$('#prac').textContent=t('room');if(me)render()}
$$('#lang button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;LS.set({lang});texts()});
if(ROOM==='practice')$('#prac').style.display='block';
/* ---- 화면 바꾸기 ---- */
function show(v){if(view!==v){view=v;document.body.dataset.v=v;document.body.classList.toggle('fix',['play','push','win','fin'].includes(v));if(v!=='play'&&g)g.stop();if(v!=='push')stopWall();scrollTo(0,0)}}
const cls=(n,on)=>document.body.classList.toggle(n,!!on);
let ids=null;async function pic(){if(!me)return;try{ids=ids||await fetch('a/houses.json').then(r=>r.json()).then(j=>j.houses.map(h=>h[0]));const s=`a/h/${ids[(me.no-1)%ids.length]}.webp`;const e=$('#on');if(!e.src.endsWith(s)){const i=new Image();i.src=s;await i.decode().catch(()=>{});e.src=s}requestAnimationFrame(()=>cls('lit',1))}catch(e){}}
/* ---- 이름 적기: 이름 칸 하나, 단추 하나 ---- */
let want=null; // 보냈지만 아직 답을 못 받은 이름. 연결이 끊겨도 잃지 않고 다시 보낸다
const cid=()=>{let c=LS.get().cid;if(!c){c=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(16).padStart(2,'0')).join('');LS.set({cid:c})}return c};
function formText(){const n=$('#fams').children.length;$('#jh').innerHTML=t(editing?'et':'jt');$('#jl').innerHTML=t(editing?'famh':'js');$('#nm').placeholder=t('nph');$('#nm').setAttribute('aria-label',t('nph'));$$('#fams .in').forEach(e=>{e.placeholder=t('fph');e.setAttribute('aria-label',t('fph'))});$('#add b').textContent=t(n?'add2':'add');$('#add small').style.display=n||editing?'none':'';$('#add').style.display=n>=7?'none':'';$('#ok').textContent=t(want?'onw':editing?'save':'on');$('#ok').classList.toggle('w',!!want);$('#join').classList.toggle('f',n>0||editing);cls('ff',n>0||editing);$('#cancel').style.display=editing?'':'none'}
function famRow(v=''){if($('#fams').children.length>=7)return;const d=document.createElement('div');d.className='fam';const i=document.createElement('input');i.className='in';i.type='text';i.maxLength=14;i.value=v;i.autocomplete='off';i.name='house'+$('#fams').children.length;i.spellcheck=false;i.setAttribute('data-1p-ignore','');i.setAttribute('data-lpignore','true');i.setAttribute('data-bwignore','true');i.setAttribute('data-form-type','other');i.enterKeyHint='go';const b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label',lang==='ko'?'지우기':'Remove');b.onclick=()=>{d.remove();formText()};d.append(i,b);$('#fams').append(d);formText();return i}
$('#add').onclick=()=>{const i=famRow();i&&i.focus()};
// 이름이 비었으면 단추가 이름 칸을 열어 준다
function ask(){const e=$('#nm');e.focus();e.classList.remove('ask');void e.offsetWidth;e.classList.add('ask')}
$('#ok').onclick=e=>{if(!$('#nm').value.trim()){e.preventDefault();ask()}};
$('#join').onsubmit=e=>{e.preventDefault();const name=$('#nm').value.trim();if(!name)return ask();if(document.activeElement)document.activeElement.blur();want={t:'j',name,fam:$$('#fams .in').map(i=>i.value.trim()).filter(Boolean),lang,c:cid(),at:Date.now()};formText();if(!send(want)){tries=0;connect()}awake()};
setInterval(()=>{if(want&&Date.now()-want.at>3500){want.at=Date.now();if(!send(want))connect()}},500);
function joinForm(edit){const keep=!edit&&!editing&&view==='join';editing=!!edit;if(!keep){$('#nm').value=me?me.name:'';$('#fams').innerHTML='';if(me)me.fam.forEach(famRow)}formText();show('join')}
$('#edt').onclick=()=>joinForm(true);$('#hadd').onclick=()=>{joinForm(true);const i=famRow();i&&i.focus()};$('#cancel').onclick=()=>{editing=false;want=null;render()};
/* ---- 우리 집 ---- */
function home(){show('home');const w=who();if(pick>=w.length)pick=0;$('#hno').innerHTML=t('hno',{n:me.no});$('#hnm').innerHTML=t('hnm',{name:me.name});$('#hadd').style.display=w.length>1?'none':'';$('#edt').textContent=t(w.length>1?'edit':'edit1');
  $('#turn').style.display=w.length>1?'':'none';$('#chips').innerHTML=w.length>1?w.map((n,i)=>`<button data-i="${i}" class="${i===pick?'on':''}" aria-pressed="${i===pick}">${esc(n)}${best(i)?`<b>${best(i)}</b>`:''}</button>`).join(''):'';homeNow()}
function homeNow(){if(view!=='home')return;const c=closing(),l=left(),late=c&&l<9000,b=best(pick);$('#go').disabled=late;$('#go').textContent=t(late?'goc':c?'go3':b?'go2':'go1');
  $('#rec').innerHTML=c?`<span>${t('lastl',{s:Math.ceil(l/1000)})}</span>`:(b?`<span>${t('rec',{n:b})}</span>`:`<span>${t('rule')}</span>`)+(ph.lead?`<span>${t('lead',{name:ph.lead[0],n:ph.lead[1]})}</span>`:'');
  $('#now').innerHTML=t('now',{h:ph.homes,p:ph.persons})}
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){pick=+b.dataset.i;home()}};$('#go').onclick=()=>start();
/* ---- 놀이: 한 판 60초 ---- */
const KK=['snow','ice','stone'],RUN=60000;
function bg(x,w,h){if(!bg.g||bg.h!==h){bg.h=h;const a=x.createLinearGradient(0,0,0,h);a.addColorStop(0,'#3344ac');a.addColorStop(.40,'#5a69d6');a.addColorStop(.74,'#9a8be8');a.addColorStop(1,'#d9aee0');bg.g=a}x.fillStyle=bg.g;x.fillRect(0,0,w,h)}
function game(){if(!g){g=new Game($('#cv'),{bg,rows:6,top:100,pad:118,onBreak:()=>{if(!run||!run.on)return;run.n++;pend++;hud(1)},onStar:()=>{g.gift();buzz(20)},onClear:()=>{walls++;g.kind=KK[Math.min(2,walls)];buzz([20,40,20])},onHelp:()=>toast(t('easy'),1500)});g.arc=1;g.slow=!!LS.get().slow;fitGame();window.__g=g}return g}
function fitGame(){if(!g)return;const w=innerWidth,h=innerHeight,H=h/(w/360);g.o.top=H<440?84:Math.max(96,96*360/w+4);g.top=g.o.top;g.o.pad=H<440?58:H<560?84:H>720?132:112;const n=H<440?3:H<510?4:H<580?5:6;if(g.rows!==n){g.rows=n;if(!g.count&&g.bricks.length)g.build(g.kind,false)}g.resize(w,h,Math.min(2,devicePixelRatio||1));bg.g=null;$('#tip').style.bottom=Math.max(12,g.o.pad*w/360-($('#tip').offsetHeight||70)-26)+'px'}
addEventListener('resize',()=>{fitGame()});
let cd=0;const clearCd=()=>{clearInterval(cd);cd=0;$('#n3').textContent=''},tipOff=()=>{$('#tip').classList.add('off')};
const steer=e=>{if(view!=='play'||!g||res)return;const x=(e.touches?e.touches[0].clientX:e.clientX)/innerWidth*360;g.steer(x);if(e.cancelable)e.preventDefault();if(run&&run.on)tipOff()};
['pointerdown','pointermove'].forEach(k=>$('#cv').addEventListener(k,steer,{passive:false}));$('#play').addEventListener('touchmove',steer,{passive:false});
function hud(hit){if(view!=='play'||!run)return;const n=run.n,a=$('#ha');a.innerHTML=`<span>${n}</span><small>${t('unit')}</small>`;a.classList.toggle('gold',run.best>0&&n>run.best);if(hit&&a.animate)a.firstChild.animate([{transform:'scale(1.13)'},{transform:'none'}],{duration:150,easing:'ease-out'});
  $('#hb').textContent=(who().length>1?run.name+(run.best?' · ':''):'')+(run.best?t('top',{n:run.best}):'');const s=run.on?Math.max(0,Math.ceil((run.end-Date.now())/1000)):Math.round(run.len/1000);$('#ht').innerHTML=`${s}<small>${t('sec')}</small>`;$('#ht').style.fontWeight=run.on&&s<=10?Math.round(800-s*40):350}
const slo=()=>{$('#slo').classList.toggle('on',!!g.slow);$('#slo').setAttribute('aria-pressed',!!g.slow)};$('#slo').onclick=()=>{g.slow=!g.slow;LS.set({slow:g.slow?1:0});slo()};
function start(){if(!me||ph.p!=='lobby'||(run&&!res))return;if(closing()&&left()<9000)return render();awake();res=null;cls('res',0);show('play');const G=game();fitGame();clearCd();walls=0;pend=0;G.fresh();G.ready('snow');const len=closing()?Math.min(RUN,left()-4400):RUN;
  run={i:pick,name:who()[pick],best:best(pick),n:0,on:false,len,id:Date.now().toString(36)+Math.random().toString(36).slice(2,6)};$('#tip').classList.remove('off');slo();hud();const at=Date.now()+3000,my=run;
  const f=()=>{if(run!==my)return clearCd();const s=Math.ceil((at-Date.now())/1000);if(s>0){$('#n3').textContent=s;$('#n3').style.fontWeight=[300,700,500,300][s];return}clearCd();run.on=true;run.end=Date.now()+run.len;send({t:'b',i:run.i});G.start('snow');buzz(30);hud()};f();cd=setInterval(f,60)}
// 끝나면 바로 결과를 보여 주고, 본당에 올라갔다는 답이 오면 순위를 채운다
function finish(quiet){const r=run;run=null;clearCd();if(!r||!r.on){if(g)g.idle();return}g&&g.idle();flush();out={t:'f',id:r.id,i:r.i,n:r.n};send(out);out.at=Date.now();if(quiet)return;
  buzz([60,50,120]);$('#n3').textContent=t('end');$('#n3').style.fontWeight=600;res={id:r.id,i:r.i,n:r.n,best:r.best,name:r.name};setTimeout(()=>{if(res&&res.id===r.id&&view==='play'){$('#n3').textContent='';result()}},800)}
function result(){const r=res;if(!r)return;r.shown=1;const fam=who().length>1,nb=r.n>r.best;$('#rw').textContent=fam?r.name:'';$('#rm').innerHTML=r.n===0?t('r0'):nb?t(r.best?'rn':'rf'):t('rb',{n:r.best});$('#rm').classList.toggle('gold',nb);$('#res').classList.remove('hi');if(nb)setTimeout(()=>$('#res').classList.add('hi'),30);$('#back').textContent=t(fam?'other':'back');rank();cls('res',1);
  const e=$('#rn'),t0=performance.now(),D=Math.min(900,240+r.n*9);const f=()=>{if(res!==r)return;const u=Math.min(1,(performance.now()-t0)/D);e.innerHTML=Math.round(r.n*(1-Math.pow(1-u,3)))+`<small>${t('unit')}</small>`;if(u<1)requestAnimationFrame(f)};f();again()}
function again(){const late=closing()&&left()<9000;$('#again').disabled=late;$('#again').textContent=t(late?'goc':closing()?'go3':'again')}
function rank(){const r=res&&res.r,e=$('#rk');if(!res)return;if(!r){e.innerHTML=t('wait');return}e.innerHTML=!r.rank||r.rank>10||!r.n?t('ks',{n:num(r.tot)}):r.rank===1?t('k1'):r.rank<=5?t('k5',{r:r.rank}):t('k9',{r:r.rank,n:r.lead?r.lead[1]:''})}
$('#again').onclick=()=>{pick=res?res.i:pick;run=null;start()};$('#back').onclick=()=>{res=null;run=null;cls('res',0);render()};
const flush=()=>{if(pend>0){const n=pend;if(send({t:'h',n}))pend=0}};setInterval(flush,600);
setInterval(()=>{if(run&&run.on){hud();if(Date.now()>=run.end)finish()}if(closing()){homeNow();if(res&&res.shown)again()}if(out&&Date.now()-out.at>2500&&send(out))out.at=Date.now()},200);
/* ---- 다 함께 밀기 ---- */
let wl=0,spr=null;function wall(){const c=$('#pw'),x=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1);c.width=innerWidth*d;c.height=innerHeight*d;if(!spr){spr=new Image();spr.src='a/b_stone.webp'}let sh=0;const f=()=>{if(view!=='push'){wl=0;return}sh+=((holding?1:0)-sh)*.12;const w=c.width/4.4,h=w*.583;x.setTransform(1,0,0,1,(Math.random()-.5)*sh*7*d,(Math.random()-.5)*sh*7*d);x.fillStyle='#2a2866';x.fillRect(-20,-20,c.width+40,c.height+40);if(spr.complete&&spr.naturalWidth)for(let r=0,n=0;r*h<c.height+h;r++)for(let k=-1;k<6;k++,n++)x.drawImage(spr,((r*5+k*3+14)%7)*204,0,204,119,k*w+(r%2?w/2:0)+.6,r*h+.5,w-1.2,h-1);wl=requestAnimationFrame(f)};if(!wl)f()}
function stopWall(){if(wl)cancelAnimationFrame(wl);wl=0}
function hold(v,e){if(view!=='push')return;if(e&&e.cancelable)e.preventDefault();if(v===holding)return;holding=v;$('#push').classList.toggle('on',v);$('#pwt').innerHTML=t(v?'p1':'p2');send({t:'p',on:v?1:0});if(v)buzz(40)}
const P=$('#push');P.addEventListener('touchstart',e=>hold(true,e),{passive:false});P.addEventListener('touchend',e=>{if(!e.touches.length)hold(false,e)},{passive:false});P.addEventListener('touchcancel',e=>hold(false,e),{passive:false});P.addEventListener('mousedown',e=>hold(true,e));addEventListener('mouseup',()=>holding&&hold(false));P.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('contextmenu',e=>{if(view!=='join')e.preventDefault()});
/* ---- 안내 ---- */
const look=()=>`<p class="eye">${$('#home .eye svg').outerHTML}<span>${t('look')}</span></p>`;
function msg(h,b,o={}){show('msg');cls('dim',o.dim);cls('star',o.star);$('#mt').innerHTML=h;$('#mb').innerHTML=b}
const big=(l,n)=>`<p class="lead">${l}</p><p class="big">${num(n)}<small>${t('unit')}</small></p>`,mineTop=()=>Math.max(0,...(me.s||[0]));
function render(){if(!me)return view==='join'?0:joinForm(false);if(editing)return;const p=ph.p,w=who();
  if(p!=='lobby'){if(run)finish(true);res=null;cls('res',0)}cls('dim',0);cls('star',0);if(p!=='push'&&holding){holding=false;P.classList.remove('on')}
  if(p==='lobby'){if(run||res)return;return home()}
  if(p==='push'){show('push');holding=false;P.classList.remove('on');$('#pwt').innerHTML=t('p0');$('#pc').innerHTML='';wall();return}
  if(p==='fall')return msg(t('fall'),look());
  if(p==='joy')return msg(t('joy'),big(t('all'),ph.tot)+look());
  if(p==='best')return Date.now()<bestAt?msg(t('bt'),look(),{dim:1,star:1}):msg(t('bt'),(ph.top?`<p class="hot">${t('bn',{name:ph.top.name,n:ph.top.n})}</p>`:'')+(ph.top&&ph.top.no===me.no?`<p class="lead">${t('bw')}</p>`:mineTop()?`<p class="lead">${t('bm',{n:mineTop()})}</p>`:'')+look());
  if(p==='draw'){if(ph.won)return win(ph.won.name);if(drawn)return msg(t('dw',{name:drawn.name}),`<p class="lead">${t('dnext')}</p>`+look());return msg(t('dt'),`<p class="lead">${w.length>1?t('dn',{n:w.length}):t('dn1')}</p>`+look(),{dim:1,star:1})}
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
  if(k==='hi'){if(LS.get().tk)LS.clear();me=null;run=res=out=null;cls('res',0);cls('lit',0);ph.p=m.p;joinForm(false);if(want)send(want);return}
  if(k==='me'){const first=!me||me.no!==m.no;me={no:m.no,name:m.name,fam:m.fam||[],s:m.s||[]};LS.set({tk:m.tk});if(want||!editing){want=null;editing=false}formText();pic();if(first)pick=0;return}
  if(k==='ph'){const old=ph.p;ph=m;if(m.s&&me)me.s=m.s;endAt=m.left?Date.now()+m.left:0;drawn=m.p==='draw'&&m.w?m.w:null;if(editing&&m.p!=='lobby')editing=false;if(old!==m.p&&m.p==='lobby'){run=res=null;cls('res',0)}if(old!==m.p&&m.p==='best'){bestAt=Date.now()+3600;setTimeout(()=>{if(ph.p==='best')render()},3700)}if(run&&run.on&&closing())run.end=Math.min(run.end,endAt-1200);return render()}
  if(k==='n'){ph.lead=m.lead;return homeNow()}
  if(k==='r'){if(out&&out.id===m.id)out=null;if(me&&me.s)me.s[m.i]=Math.max(me.s[m.i]||0,m.best);if(m.lead)ph.lead=m.lead;if(res&&res.id===m.id){res.r=m;if(res.shown)rank()}return}
  if(k==='beat'){if(ph.p!=='lobby'||(run&&!res))return;buzz([40,60,40]);return toast(t('beat',{name:m.name,n:m.n}),4200)}
  if(k==='pu'){if(view==='push')$('#pc').innerHTML=t('pc',{on:m.on,of:m.of});return}
  if(k==='dr'){ph.p='draw';endAt=0;drawn=null;delete ph.w;if(!me||ph.won)return;return render()}
  if(k==='dw'){ph.p='draw';drawn={no:m.no,name:m.name};if(m.you){ph.won={name:m.name,k:m.k};buzz([80,60,80,60,240])}return render()}
  if(k==='reset'||k==='out'){LS.clear();me=null;run=res=out=null;cls('res',0);cls('lit',0);drawn=null;if(k==='out'){joinForm(false);toast(t('gone'),2600)}return}
  if(k==='er'){want=null;formText();if(m.c==='full')toast(t('full'),4000);else ask();return}}
texts();connect();
