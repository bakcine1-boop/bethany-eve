import {engine} from './engine.js';
const E=engine();window.BW=E;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// 장면 이름과 설명
const SC=[
 ['lobby','열린 시간','도착하는 대로 QR을 찍고 이름을 적으면 마을에 그 집 불이 켜집니다. 한 판은 60초이고, 몇 번을 하든 가장 좋은 기록만 본당 화면에 남습니다.'],
 ['down','담이 무너질 때','다 함께 깬 벽돌만큼 본당의 담이 낮아집니다. 행사 때는 사람이 많든 적든 6~7분에 한 번쯤 무너지고 다음 담이 섭니다. 여기서는 빠르게 해 두었습니다.'],
 ['close','마지막 한 판','예배 시간이 가까워지면 진행자가 단추 하나로 알립니다. 75초 동안 마지막으로 도전하고, 저절로 다음으로 넘어갑니다.'],
 ['push','다 함께 밀기','자존심의 담은 혼자 허물 수 없습니다. 휴대폰에 손을 대고 계시면 되고, 열 집 가운데 여섯 집이 함께 대면 무너집니다.'],
 ['fall','기쁘다 구주 오셨네','찬송 첫 소절에 맞춰 담이 무너집니다. 반주가 이어져 다 같이 부르셔도 좋습니다.'],
 ['joy','다시 켜진 마을','대강절 둘째 주 「담이 무너집니다」에서 셋째 주 「다시 기뻐할 수 있습니다」로 이어집니다.'],
 ['best','최고 기록','가장 많이 허문 분의 집에 별이 머뭅니다. 휴대폰 한 대로 온 가족이 해도 기록은 이름마다 따로 남습니다.'],
 ['draw','별이 머문 집','선물 추첨입니다. 기록과 상관없이 들어온 가족 모두의 이름이 들어가고, 한 집은 한 번만 뽑힙니다.'],
 ['final','임마누엘','별이 마구간에 머물며 끝납니다. 이 화면을 둔 채 예배로 들어가시면 됩니다.']];
let st=null,busy=0,shown=false,tb=0,endL=0,downT=0,wasFell=0;
const cur=()=>st.p!=='lobby'?st.p:endL>Date.now()?'close':downT>Date.now()?'down':'lobby',idx=p=>SC.findIndex(s=>s[0]===p);
$('#rail').innerHTML=SC.map(s=>`<button data-p="${s[0]}">${s[1]}</button>`).join('');$('#pick').innerHTML=SC.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('');
const jump=p=>{shown=false;downT=0;if(['push','fall','joy','best','draw'].includes(p))E.seed();if(p==='down'){downT=Date.now()+3e4;E.soon()}else if(p==='close'){if(st.p!=='lobby')E.say({c:'go',p:'lobby'});E.say({c:'last'})}else if(p==='draw')E.say({c:'draw'});else E.say({c:'go',p})};
$('#rail').onclick=e=>{const b=e.target.closest('button');if(b)jump(b.dataset.p)};$('#pick').onchange=e=>jump(e.target.value);
function paint(){if(!st)return;const p=cur(),i=idx(p),s=SC[i];document.body.dataset.p=p;$('#nm').textContent=s[1];$('#pick').value=s[0];$('#cp').textContent=shown&&p==='draw'?'보여 드리려고 고른 결과입니다. 행사 때 추첨은 무작위입니다.':s[2];$$('#rail button').forEach((b,k)=>{b.classList.toggle('on',k===i);if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  const w=p==='draw'&&Date.now()<busy,n=$('#nx');n.disabled=w;n.textContent=w?'별이 날아가는 중':p==='best'?'별 보내기':p==='draw'?'마지막 장면':p==='final'?'처음부터 다시':'다음 장면';const m=E.mine();$('#me').hidden=!(p==='draw'&&!w&&m&&!shown);
  const snd=st.set.sound;$('#snd').textContent=snd?'소리 끄기':'소리 켜기';clearTimeout(tb);if(w)tb=setTimeout(paint,busy-Date.now()+60)}
E.open({role:'remote',rx(s){const m=JSON.parse(s);if(m.t==='rs'){if(m.fell>wasFell&&downT)downT=Date.now()+9000;wasFell=m.fell;st=m;busy=m.busy?Date.now()+m.busy:0;endL=m.p==='lobby'&&m.left?Date.now()+m.left:0;paint()}}});
$('#nx').onclick=()=>{if(!st)return;const p=cur();if(p==='final'){shown=false;downT=0;return E.again()}jump(SC[idx(p)+1][0])};
$('#me').onclick=()=>{if(E.showMine()){shown=true;paint()}};
$('#snd').onclick=()=>E.say({c:'set',k:'sound',v:st.set.sound?0:1});
const fs=$('#fs'),fp=$('#fp'),fr=$('#fr');
if(document.fullscreenEnabled&&fs.requestFullscreen)$('#full').onclick=()=>fs.requestFullscreen().catch(()=>{});else $('#full').hidden=true;
const who=w=>{$$('.tg button').forEach(b=>{const on=b.dataset.w===w;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});fp.hidden=w!=='phone';fr.hidden=w!=='remote';if(w==='remote'&&!fr.src)fr.src='remote.html#k=demo';document.body.dataset.w=w};
$$('.tg button').forEach(b=>b.onclick=()=>who(b.dataset.w));who('phone');
// 휴대폰 미리보기는 실제 휴대폰 너비 390으로 그려서 줄인다
const fit=()=>{const s=$('#sc'),w=s.clientWidth,h=s.clientHeight,t=s.style;if(!w)return;if(innerWidth<960){t.removeProperty('--w');t.removeProperty('--h');t.removeProperty('--k');return}const k=(w+1)/390;t.setProperty('--w','390px');t.setProperty('--h',Math.ceil((h+1)/k)+'px');t.setProperty('--k',k)};fit();addEventListener('resize',fit);
fs.src='stage.html#k=demo';fp.src='phone.html';
// 휴대폰이 놀이 화면이면 작은 화면에서는 설명을 접어 자리를 넓힌다. 담 설명은 때가 지나면 돌아온다
setInterval(()=>{let v='';try{v=fp.contentDocument.body.dataset.v||''}catch(e){}if(document.body.dataset.v!==v)document.body.dataset.v=v;if(st&&document.body.dataset.p!==cur())paint()},400);
const start=v=>{try{fs.contentWindow.__begin&&fs.contentWindow.__begin()}catch(e){}if(!v)E.say({c:'set',k:'sound',v:0});document.body.classList.remove('intro');$('#in').setAttribute('inert','');setTimeout(()=>$('#in').remove(),900);E.crowd()};
$('#go1').onclick=()=>start(1);$('#go0').onclick=()=>start(0);
