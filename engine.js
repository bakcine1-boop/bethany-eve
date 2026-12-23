// 확인용: 행사 날 서버가 하는 일을 이 브라우저 안에서 대신한다. 규칙은 room.js 그대로 쓴다.
import {RoomCore,N} from './room.js?v=fd84b579';
const NAMES='김은혜,이사랑,박소망,최믿음,정기쁨,강평강,조온유,윤인내,장충성,임자비,Grace Kim,한마리아,오요한,서요셉,신한나,권다윗,황에스더,안디모데,송드보라,전바울,홍룻,Daniel Lee,전도윤,Joshua Choi,홍서진,김보배,이겨레,박새벽,최빛나,정이삭,강요나,조나단,Esther Yoon,임한결,오은총,서찬양,신감사,권진리,황예솔,Samuel Cho'.split(',');
const FAM='김하준,이서윤,박은찬,최지우,정하은,강예준,조서연,윤시온,장다은,임주원,한예린,오하람,서지안,신유진,권은호,황채원,안준서,송하율'.split(',');
export function engine(){
  const S=new Set(),mem=new Map();
  const host={now:()=>Date.now(),send:(w,s)=>{w.rx&&setTimeout(()=>w.rx(s),0)},sockets:t=>[...S].filter(w=>w.a&&w.a.role===t),attach:(w,a)=>{w.a=a},att:w=>w.a,get:async k=>mem.get(k),put:async(k,v)=>{mem.set(k,v)},putMany:async o=>{for(const k in o)mem.set(k,o[k])},list:async p=>[...mem].filter(([k])=>k.startsWith(p)).map(x=>x[1]),clear:async()=>mem.clear(),touch(){}};
  // 확인하기 좋게 담이 무너지는 시간과 가상 성도의 한 판만 빠르게 했다. 행사 때는 담 하나에 6~7분, 한 판에 60초다.
  const core=new RoomCore(host,{room:'demo',wallT:80,fast:2});let jt=0,n=0;
  const E={core,
    open(w){S.add(w);core.open(w,w.role,w.tk||'')},
    close(w){S.delete(w);core.close(w)},
    msg(w,s){core.message(w,s)},
    say(o){core.message({a:{role:'remote'}},JSON.stringify(o))},
    // 가상의 성도: 처음엔 여러 집이 함께, 나중엔 띄엄띄엄. 마흔 집, 예순 명
    crowd(){clearTimeout(jt);n=0;const go=()=>{if(n>=NAMES.length)return;const f=[0,0,1,0,2,0,1,0][n%8];core.add(NAMES[n],Array.from({length:f},(_,k)=>FAM[(n*5+k*7)%FAM.length]),1);n++;core.run();core.pokeRemote();jt=setTimeout(go,n<18?190+Math.random()*200:700+Math.random()*900)};go()},
    async again(){clearTimeout(jt);await core.wipe();E.crowd()},
    // 장면을 건너뛰었을 때 시상할 기록이 하나도 없지 않도록 가상 성도의 기록을 채운다
    seed(){if(!core.board(1).length){while(n<24){const f=[0,0,1,0,2,0,1,0][n%8];core.add(NAMES[n],Array.from({length:f},(_,k)=>FAM[(n*5+k*7)%FAM.length]),1);n++}for(const p of core.players.values())if(p.bot&&Math.random()<.8)core.finish(p,0,34+Math.floor(Math.pow(Math.random(),1.6)*52))}
      core.total=Math.max(core.total,core.board().reduce((s,x)=>s+x[2],0))},
    // 담이 거의 다 낮아진 때로 옮긴다
    soon(){if(core.phase!=='lobby'||core.closeAt)core.go('lobby');core.hold=0;core.raise();const w=core.wall,k=Math.floor(N*.72);if(!w)return;if(w.done.length<k)w.done=w.order.slice(0,k);core.rate=Math.max(core.rate,22);core.lastH=core.now();core.credit=60;core.toStage(core.full());core.run()},
    mine(){return [...core.players.values()].find(p=>!p.bot&&!p.off)||null},
    // 당첨된 휴대폰이 어떻게 보이는지 보여 주는 확인용 단추. 행사 서버에는 없는 기능이다.
    showMine(){const p=E.mine();if(!p||core.now()<core.busyUntil)return false;const keep=core.pool;core.pool=()=>[{no:p.no,i:0,name:p.name,home:p.name}];try{core.draw()}finally{core.pool=keep}return true}};
  return E}
// 본당 화면만 따로 열었을 때: 처음부터 끝까지 저절로 돈다
export function autopilot(E){const c=E.core;let shots=0;E.crowd();setInterval(()=>{const t=Date.now()-c.at,p=c.phase;if(p==='lobby'&&!c.closeAt&&t>170000)c.lastCall();else if(p==='joy'&&t>14000){E.seed();c.go('best')}else if(p==='best'&&t>16000){shots=1;c.draw()}else if(p==='draw'&&Date.now()>c.busyUntil+7000){if(shots<2){shots++;c.draw()}else c.go('final')}else if(p==='final'&&t>45000)E.again()},500)}
