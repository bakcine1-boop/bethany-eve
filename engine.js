// 확인용: 행사 날 서버가 하는 일을 이 브라우저 안에서 대신한다. 규칙은 room.js 그대로 쓴다.
import {RoomCore} from './room.js';
const NAMES='김은혜,이사랑,박소망,최믿음,정기쁨,강평강,조온유,윤인내,장충성,임자비,Grace Kim,한마리아,오요한,서요셉,신한나,권다윗,황에스더,안디모데,송드보라,전바울,홍룻,Daniel Lee,김하준,이서윤,박은찬,최지우,정하은,강예준,조서연,윤시온,장다은,임주원,Hannah Park,한예린,오하람,서지안,신유진,권은호,황채원,안준서,송하율,전도윤,Joshua Choi,홍서진,김보배,이겨레,박새벽,최빛나,정이삭,강요나,조나단,윤사무엘,장갈렙,Esther Yoon,임한결,한별,오은총,서찬양,신감사,권진리,황예솔,Samuel Cho,송이레,Rachel Oh,김새봄,Andrew Han,이한빛,Claire Shin,박다온,Noah Jung,최이든,Emily Kang'.split(',');
const FAM='정다솜,김로이,이아론,박하늘,최가온,강나라,조은별,윤슬기,장봄,임하나,한솔,오누리'.split(',');
export function engine(){
  const S=new Set(),mem=new Map();
  const host={now:()=>Date.now(),send:(w,s)=>{w.rx&&setTimeout(()=>w.rx(s),0)},sockets:t=>[...S].filter(w=>w.a&&w.a.role===t),attach:(w,a)=>{w.a=a},att:w=>w.a,get:async k=>mem.get(k),put:async(k,v)=>{mem.set(k,v)},putMany:async o=>{for(const k in o)mem.set(k,o[k])},list:async p=>[...mem].filter(([k])=>k.startsWith(p)).map(x=>x[1]),clear:async()=>mem.clear(),touch(){}};
  const core=new RoomCore(host,{room:'demo'});let jt=0,n=0;
  const E={core,
    open(w){S.add(w);core.open(w,w.role,w.tk||'')},
    close(w){S.delete(w);core.close(w)},
    msg(w,s){core.message(w,s);if(w.role==='phone'){try{const m=JSON.parse(s),p=m.t==='h'&&core.players.get(w.a&&w.a.no);if(p)p._c=(p._c||0)+Math.min(14,(+m.n||0)*3)}catch(e){}}},
    say(o){core.message({a:{role:'remote'}},JSON.stringify(o))},
    // 가상의 성도: 처음엔 우르르, 나중엔 띄엄띄엄
    crowd(){clearTimeout(jt);n=0;const go=()=>{if(n>=NAMES.length)return;const f=[0,0,1,0,2,0,1,0][n%8];core.add(NAMES[n],Array.from({length:f},(_,k)=>FAM[(n*5+k*7)%FAM.length]),1);n++;core.pokeRemote();jt=setTimeout(go,n<30?170+Math.random()*180:380+Math.random()*420)};go()},
    async again(){clearTimeout(jt);await core.wipe();E.crowd()},
    mine(){return [...core.players.values()].find(p=>!p.bot&&!p.off)||null},
    // 당첨된 휴대폰이 어떻게 보이는지 보여 주는 확인용 단추. 행사 서버에는 없는 기능이다.
    showMine(){const p=E.mine();if(!p||core.now()<core.busyUntil)return false;const keep=core.pool;core.pool=()=>[{no:p.no,i:0,name:p.name,home:p.name}];try{core.draw()}finally{core.pool=keep}return true}};
  return E}
// 본당 화면만 따로 열었을 때: 처음부터 끝까지 저절로 돈다
export function autopilot(E){const c=E.core;let shots=0;E.crowd();setInterval(()=>{const t=Date.now()-c.at,p=c.phase;if(p==='lobby'&&t>32000)c.go('how');else if(p==='how'&&t>17000)c.go('r1');else if(p==='joy'&&t>15000){shots=1;c.draw()}else if(p==='draw'&&Date.now()>c.busyUntil+7000){if(shots<2){shots++;c.draw()}else c.go('final')}else if(p==='final'&&t>60000)E.again()},500)}
