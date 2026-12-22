import {engine} from './engine.js';
const E=engine();window.BW=E;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// 장면 이름과 설명
const SC=[
 ['lobby','입장','본당에 들어오시는 대로 QR을 찍고 이름을 적습니다. 적는 순간 마을에 그 집 불이 켜집니다.'],
 ['how','규칙','대강절 둘째 주 말씀 「담이 무너집니다」에서 가져온 벽돌깨기입니다. 설명하는 동안 휴대폰은 연습 화면이 됩니다.'],
 ['r1','서운함의 담','각자 휴대폰에서 깬 벽돌이 본당의 담을 함께 허뭅니다. 허문 분의 이름이 그 자리에 뜹니다.'],
 ['r2','오해의 담','얼음 벽돌이라 두 번 맞아야 깨집니다. 별 벽돌을 깨면 다른 집에 빛을 하나 보내 줍니다.'],
 ['r3','자존심의 담','돌담은 게임만으로 다 무너지지 않습니다. 마지막에는 모두의 손이 필요합니다.'],
 ['push','다 함께 밀기','휴대폰에 손을 대고 계시면 됩니다. 열 집 가운데 여섯 집이 함께 대면 담이 무너집니다.'],
 ['fall','기쁘다 구주 오셨네','찬송 첫 소절에 맞춰 담이 무너집니다. 반주가 한 절 이어져 다 같이 부르셔도 좋습니다.'],
 ['joy','다시 켜진 마을','대강절 셋째 주 말씀 「다시 기뻐할 수 있습니다」로 이어집니다.'],
 ['draw','별이 머문 집','선물 추첨입니다. 참가비 없이 들어온 가족 모두의 이름이 들어가고, 한 집은 한 번만 뽑힙니다.'],
 ['final','임마누엘','별이 마구간에 머물며 끝납니다. 이 화면을 둔 채 예배로 들어가시면 됩니다.']];
const idx=p=>SC.findIndex(s=>s[0]===(p==='g1'?'r1':p==='g2'?'r2':p));
$('#rail').innerHTML=SC.map(s=>`<button data-p="${s[0]}">${s[1]}</button>`).join('');$('#pick').innerHTML=SC.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('');
let st=null,busy=0,shown=false,tb=0;
const jump=p=>{shown=false;if(p==='draw')E.say({c:'draw'});else E.say({c:'go',p})};
$('#rail').onclick=e=>{const b=e.target.closest('button');if(b)jump(b.dataset.p)};$('#pick').onchange=e=>jump(e.target.value);
function paint(){if(!st)return;const p=st.p,i=idx(p),s=SC[i];document.body.dataset.p=p;$('#nm').textContent=s[1];$('#pick').value=s[0];$('#cp').textContent=shown&&p==='draw'?'보여 드리려고 고른 결과입니다. 행사 때 추첨은 무작위입니다.':s[2];$$('#rail button').forEach((b,k)=>{b.classList.toggle('on',k===i);if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  const w=p==='draw'&&Date.now()<busy,n=$('#nx');n.disabled=w;n.textContent=w?'별이 날아가는 중':p==='joy'?'별 보내기':p==='draw'?'마지막 장면':p==='final'?'처음부터 다시':'다음 장면';const m=E.mine();$('#me').hidden=!(p==='draw'&&!w&&m&&!shown);
  const snd=st.set.sound;$('#snd').textContent=snd?'소리 끄기':'소리 켜기';clearTimeout(tb);if(w)tb=setTimeout(paint,busy-Date.now()+60)}
E.open({role:'remote',rx(s){const m=JSON.parse(s);if(m.t==='rs'){st=m;busy=m.busy?Date.now()+m.busy:0;paint()}}});
$('#nx').onclick=()=>{if(!st)return;const p=st.p;if(p==='final'){shown=false;E.again();return}if(p==='draw')return jump('final');if(p==='joy')return jump('draw');E.say({c:'next',from:p})};
$('#me').onclick=()=>{if(E.showMine()){shown=true;paint()}};
$('#snd').onclick=()=>E.say({c:'set',k:'sound',v:st.set.sound?0:1});
const fs=$('#fs'),fp=$('#fp'),fr=$('#fr');
if(document.fullscreenEnabled&&fs.requestFullscreen)$('#full').onclick=()=>fs.requestFullscreen().catch(()=>{});else $('#full').hidden=true;
const who=w=>{$$('.tg button').forEach(b=>{const on=b.dataset.w===w;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});fp.hidden=w!=='phone';fr.hidden=w!=='remote';if(w==='remote'&&!fr.src)fr.src='remote.html#k=demo';document.body.dataset.w=w};
$$('.tg button').forEach(b=>b.onclick=()=>who(b.dataset.w));who('phone');
// 휴대폰 미리보기는 실제 휴대폰 너비 390으로 그려서 줄인다
const fit=()=>{const s=$('#sc'),w=s.clientWidth,h=s.clientHeight,t=s.style;if(!w)return;if(innerWidth<960){t.removeProperty('--w');t.removeProperty('--h');t.removeProperty('--k');return}const k=(w+1)/390;t.setProperty('--w','390px');t.setProperty('--h',Math.ceil((h+1)/k)+'px');t.setProperty('--k',k)};fit();addEventListener('resize',fit);
fs.src='stage.html#k=demo';fp.src='phone.html';
const start=v=>{try{fs.contentWindow.__begin&&fs.contentWindow.__begin()}catch(e){}if(!v)E.say({c:'set',k:'sound',v:0});document.body.classList.remove('intro');$('#in').setAttribute('inert','');setTimeout(()=>$('#in').remove(),900);E.crowd()};
$('#go1').onclick=()=>start(1);$('#go0').onclick=()=>start(0);
