// 방 하나의 규칙. 실제 서버(Cloudflare)와 로컬 시험이 같은 파일을 쓴다.
export const COLS=16,ROWS=10,N=COLS*ROWS,MAXP=420;
export const DUR={how:0,r1:53000,g1:6500,r2:55000,g2:6500,r3:60000,push:16000,fall:11500};
const NEXT={lobby:'how',how:'r1',r1:'g1',g1:'r2',r2:'g2',g2:'r3',r3:'push',push:'fall',fall:'joy',joy:'draw',draw:'final',final:'final'};
const LEAD=3000; // 라운드 첫 3초는 셋 세기
const ROUND={r1:1,r2:2,r3:3};
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const tok=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return [...a].map(b=>b.toString(16).padStart(2,'0')).join('')};
export function cleanName(s,max=14){return String(s??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff<>{}\[\]\\|`~^]/g,'').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+/g,' ').trim().slice(0,max)}
const FAM=['김하준','이서윤','박은찬','최지우','정하은','강예준','조서연','윤시온','장다은','임주원','한예린','오하람','서지안','신유진','권은호','황채원','안준서','송하율'];
const BOT=['김은혜','이사랑','박소망','최믿음','정기쁨','강평강','조온유','윤인내','장충성','임자비','한마리아','오요한','서요셉','신한나','권다윗','황에스더','안디모데','송드보라','전바울','홍룻','Grace Kim','Daniel Lee','Hannah Park','Joshua Choi','Esther Yoon'];

export class RoomCore{
  constructor(host,opt={}){this.h=host;this.opt=opt;this.reset0()}
  reset0(){this.phase='lobby';this.at=this.h.now();this.players=new Map();this.byTok=new Map();this.nextNo=1;this.winners=[];this.wall=null;this.total=0;this.gifts=0;this.conn=new Map();this.pushing=new Set();this.pushOk=0;this.busyUntil=0;this.pending=null;this.bots=0;this.botGoal=0;this.lastS=0;this.lastJ=0;this.set={sound:1,rank:0};this.timer=null;this.gen=tok().slice(0,6)}
  async load(){const m=await this.h.get('meta');const ps=await this.h.list('p:');for(const p of ps){this.players.set(p.no,p);this.byTok.set(p.tk,p.no);this.nextNo=Math.max(this.nextNo,p.no+1)}if(m){this.phase=m.phase;this.at=m.at;this.winners=m.winners||[];this.wall=m.wall||null;this.total=m.total||0;this.gifts=m.gifts||0;this.set=Object.assign(this.set,m.set);this.gen=m.gen||this.gen;this.nextNo=Math.max(this.nextNo,m.nextNo||1)}
    if(this.wall)this.wall.order=this.wall.order||order();if(DUR[this.phase])this.run()}
  save(){return this.h.put('meta',{phase:this.phase,at:this.at,winners:this.winners,wall:this.wall,total:this.total,gifts:this.gifts,set:this.set,gen:this.gen,nextNo:this.nextNo})}
  savePlayers(){const o={};for(const p of this.players.values())if(!p.bot)o['p:'+String(p.no).padStart(4,'0')]=p;return this.h.putMany(o)}
  now(){return this.h.now()}
  left(){const d=DUR[this.phase];return d?Math.max(0,this.at+d-this.now()):0}
  counts(){let persons=0,homes=0;for(const p of this.players.values())if(!p.off){homes++;persons+=1+(p.fam?.length||0)}return {homes,persons}}
  online(){let n=0;for(const [no,s] of this.conn)if(s.size)n++;return n+[...this.players.values()].filter(p=>p.bot&&!p.off).length}
  /* ---- 보내기 ---- */
  toStage(o){const s=JSON.stringify(o);for(const w of this.h.sockets('stage'))this.h.send(w,s)}
  toRemote(o){const s=JSON.stringify(o);for(const w of this.h.sockets('remote'))this.h.send(w,s)}
  toPhones(o){const s=JSON.stringify(o);for(const w of this.h.sockets('phone'))this.h.send(w,s)}
  toNo(no,o){const c=this.conn.get(no);if(!c)return 0;const s=JSON.stringify(o);for(const w of c)this.h.send(w,s);return c.size}
  phoneState(no){const o={t:'ph',p:this.phase,left:this.left(),dur:DUR[this.phase]||0,...this.counts(),tot:this.total};if(this.phase==='draw'&&this.pending)o.dl=Math.max(0,this.pending.until-this.now());if(this.phase==='draw'&&!this.pending){const w=this.shown();if(w)Object.assign(o,{w:{no:w.no,name:w.name}})}const mine=no&&this.winners.find(w=>w.no===no&&!w.void&&(!this.pending||w.k!==this.pending.k));if(mine)o.won={name:mine.name,k:mine.k};if(no){const p=this.players.get(no);if(p)o.mine=p.b||0}return o}
  shown(){const w=this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k));return w[w.length-1]}
  full(){return {t:'full',p:this.phase,left:this.left(),dur:DUR[this.phase]||0,players:[...this.players.values()].filter(p=>!p.off).map(p=>[p.no,p.name,p.fam?.length||0]),wall:this.wall&&{r:this.wall.r,done:this.wall.done},tot:this.total,gifts:this.gifts,winners:this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k)).map(w=>({k:w.k,no:w.no,name:w.name})),set:this.set,cols:COLS,rows:ROWS,...this.counts(),room:this.opt.room}}
  remoteState(){return {t:'rs',p:this.phase,left:this.left(),...this.counts(),online:this.online(),tot:this.total,gifts:this.gifts,winners:this.winners.map(w=>({k:w.k,no:w.no,name:w.name,void:!!w.void,wait:!!(this.pending&&this.pending.k===w.k)})),set:this.set,busy:Math.max(0,this.busyUntil-this.now()),room:this.opt.room,bots:this.bots,stages:this.h.sockets('stage').length,pool:this.pool().length,top:this.top(5),list:[...this.players.values()].slice(-60).reverse().map(p=>[p.no,p.name,p.fam||[],p.off?1:0])}}
  top(n){return [...this.players.values()].filter(p=>!p.off&&p.b).sort((a,b)=>b.b-a.b).slice(0,n).map(p=>[p.no,p.name,p.b])}
  pokeRemote(){if(this._pr)return;this._pr=setTimeout(()=>{this._pr=null;this.toRemote(this.remoteState())},180)}
  // 모인 집 수: 한꺼번에 몰려 들어와도 1.2초에 한 번만, 마지막 숫자는 꼭 보낸다
  pokePhones(){if(this._pn)return;this._pn=setTimeout(()=>{this._pn=null;if(this.phase==='lobby')this.toPhones({t:'n',...this.counts()})},1200)}
  /* ---- 접속 ---- */
  open(ws,role,tk){this.h.attach(ws,{role,no:0});if(role==='stage')this.h.send(ws,JSON.stringify(this.full()));else if(role==='remote')this.h.send(ws,JSON.stringify(this.remoteState()));
    else{const no=tk&&this.byTok.get(tk);const p=no&&this.players.get(no);if(p&&!p.off)this.bind(ws,p,true);else this.h.send(ws,JSON.stringify({t:'hi',gen:this.gen,p:this.phase,...this.counts()}))}
    if(role!=='phone')this.pokeRemote()}
  bind(ws,p,back){this.h.attach(ws,{role:'phone',no:p.no});if(!this.conn.has(p.no))this.conn.set(p.no,new Set());this.conn.get(p.no).add(ws);this.h.send(ws,JSON.stringify({t:'me',no:p.no,tk:p.tk,name:p.name,fam:p.fam,b:p.b||0,back:back?1:0,gen:this.gen}));this.h.send(ws,JSON.stringify(this.phoneState(p.no)))}
  rebind(ws,a){if(a&&a.role==='phone'&&a.no){if(!this.conn.has(a.no))this.conn.set(a.no,new Set());this.conn.get(a.no).add(ws)}}
  close(ws){const a=this.h.att(ws);if(a&&a.no){const c=this.conn.get(a.no);if(c){c.delete(ws);if(!c.size)this.conn.delete(a.no)}this.pushing.delete(a.no)}this.pokeRemote()}
  message(ws,raw){if(typeof raw!=='string'||raw.length>900)return;let m;try{m=JSON.parse(raw)}catch(e){return}const a=this.h.att(ws)||{};if(a.role==='phone')return this.phone(ws,a,m);if(a.role==='remote')return this.remote(ws,m)}
  /* ---- 휴대폰 ---- */
  phone(ws,a,m){const t=m.t;
    if(t==='j'){const name=cleanName(m.name);if(!name)return this.h.send(ws,'{"t":"er","c":"name"}');const fam=(Array.isArray(m.fam)?m.fam:[]).map(x=>cleanName(x)).filter(Boolean).slice(0,7);
      let p=a.no&&this.players.get(a.no);
      if(p){p.name=name;p.fam=fam;if(p.off){p.off=0;this.toStage({t:'join',no:p.no,name,fam:fam.length,...this.counts()})}else this.toStage({t:'ren',no:p.no,name,fam:fam.length,...this.counts()});this.pokePhones()}
      else{if(this.players.size>=MAXP)return this.h.send(ws,'{"t":"er","c":"full"}');p=this.add(name,fam)}
      p.lang=m.lang==='en'?'en':'ko';this.h.put('p:'+String(p.no).padStart(4,'0'),p);this.bind(ws,p,false);this.pokeRemote();this.h.touch();return}
    const p=a.no&&this.players.get(a.no);if(!p||p.off)return;
    if(t==='h'){const r=ROUND[this.phase];if(!r||!this.wall||this.now()<this.at+LEAD-400)return;let n=Math.floor(+m.n||0);if(n<=0)return;const now=this.now();const dt=Math.min(3,(now-(p._h||now-900))/1000);p._h=now;n=Math.min(n,Math.ceil(dt*14)+4);p.b=(p.b||0)+n;p._c=(p._c||0)+n;p._r=this.phase;this.total+=n;this.wall.hits+=n;return}
    if(t==='p'){if(this.phase!=='push')return;m.on?this.pushing.add(p.no):this.pushing.delete(p.no);return}
    if(t==='g'){const now=this.now();if(!ROUND[this.phase]||now<(p._g||0)+2500)return;p._g=now;const c=[...this.conn.keys()].filter(n=>n!==p.no&&this.players.get(n)&&!this.players.get(n).off);const pick=c.length?c.sort((x,y)=>((this.players.get(x)._got||0)-(this.players.get(y)._got||0))||(rnd(3)-1))[0]:0;const bs=pick?null:[...this.players.values()].filter(q=>q.bot);const to=pick?this.players.get(pick):(bs&&bs.length?bs[rnd(bs.length)]:null);if(!to)return;to._got=now;this.gifts++;if(pick)this.toNo(pick,{t:'g',from:p.name});this.toNo(p.no,{t:'gs',to:to.name});this.toStage({t:'gift',a:p.no,b:to.no,n:this.gifts});return}}
  add(name,fam,bot){const no=this.nextNo++;const p={no,name,fam:fam||[],b:0,tk:tok()};if(bot)p.bot=1;this.players.set(no,p);this.byTok.set(p.tk,no);this.toStage({t:'join',no,name,fam:p.fam.length,...this.counts()});this.pokePhones();return p}
  /* ---- 진행자 ---- */
  remote(ws,m){const c=m.c;
    if(c==='next'){if(m.from&&m.from!==this.phase)return this.pokeRemote();if(this.phase==='joy')return this.draw();if(this.phase==='draw'&&this.now()<this.busyUntil)return;return this.go(NEXT[this.phase])}
    if(c==='go'&&(m.p in NEXT)){if(m.p==='draw')return this.draw();return this.go(m.p)}
    if(c==='draw')return this.draw();
    if(c==='void'){const w=this.winners.find(w=>w.k===m.k);if(w&&!(this.pending&&this.pending.k===w.k)){w.void=1;this.save();this.toStage({t:'void',k:w.k});this.toNo(w.no,this.phoneState(w.no))}return this.pokeRemote()}
    if(c==='add'){const name=cleanName(m.name);if(name){const p=this.add(name,(m.fam||[]).map(x=>cleanName(x)).filter(Boolean).slice(0,7));this.h.put('p:'+String(p.no).padStart(4,'0'),p);this.h.touch()}return this.pokeRemote()}
    if(c==='off'){const p=this.players.get(m.no);if(p){p.off=m.v?1:0;if(!p.bot)this.h.put('p:'+String(p.no).padStart(4,'0'),p);if(p.off)this.toNo(p.no,{t:'out'});this.toStage(this.full());this.pokePhones()}return this.pokeRemote()}
    if(c==='set'&&(m.k in this.set)){this.set[m.k]=m.v?1:0;this.save();this.toStage({t:'set',set:this.set,top:this.set.rank?this.top(5):[]});return this.pokeRemote()}
    if(c==='bots'&&this.opt.room!=='live'){this.botGoal=Math.min(140,Math.max(0,m.n|0));this.run();return}
    if(c==='reset'&&m.ok==='초기화')return this.wipe();
    if(c==='sync')return this.h.send(ws,JSON.stringify(this.remoteState()))}
  async wipe(){this.stop();this.toPhones({t:'reset'});await this.h.clear();const keepConn=0;this.reset0();await this.save();for(const w of this.h.sockets('phone')){this.h.attach(w,{role:'phone',no:0});this.h.send(w,JSON.stringify({t:'hi',gen:this.gen,p:'lobby',homes:0,persons:0}))}this.toStage(this.full());this.toRemote(this.remoteState())}
  /* ---- 진행 ---- */
  go(p){if(!p)return;this.phase=p;this.at=this.now();this.pending=null;this.busyUntil=0;const r=ROUND[p];
    if(p==='lobby'){this.wall=null}
    if(p==='how'){this.wall=null;for(const q of this.players.values()){q.b=0;q._c=0}this.total=0;this.gifts=0}
    if(r){this.wall={r,hits:0,done:[],order:order(),p:0};for(const q of this.players.values()){q._c=0}}
    if(p==='push'){this.pushing.clear();this.pushOk=0;if(!this.wall||this.wall.r!==3)this.wall={r:3,hits:0,done:order().slice(0,Math.floor(N*.6)),order:order(),p:.6}}
    if(p==='joy'||p==='push')this.savePlayers();
    this.save();
    this.toStage({t:'ph',p,left:this.left(),dur:DUR[p]||0,tot:this.total,gifts:this.gifts,...this.counts(),r:r||0,done:this.wall?this.wall.done:[],top:(p==='joy'&&this.set.rank)?this.top(5):[]});
    const c=this.counts();for(const [no] of this.conn)this.toNo(no,this.phoneState(no));this.toRemote(this.remoteState());if(DUR[p])this.run()}
  run(){if(!this.timer)this.timer=setInterval(()=>{try{this.tick()}catch(e){console.log('tick',e&&e.message)}},200)}
  stop(){if(this.timer){clearInterval(this.timer);this.timer=null}}
  tick(){const now=this.now(),t=now-this.at,D=DUR[this.phase]||0;let need=false;
    if(this.bots<this.botGoal){need=true;if(now-(this._b||0)>(170+rnd(260))){this._b=now;const i=this.bots++;this.add(BOT[i%BOT.length]+(i>=BOT.length&&i%BOT.length<20?'':''),Array.from({length:[0,1,1,2,3][rnd(5)]},(_,k)=>FAM[(i*3+k*7)%FAM.length]),1);this.pokeRemote()}}
    const r=ROUND[this.phase];
    if(r){need=true;const T=D-LEAD,tt=t-LEAD;
      if(tt>0){for(const q of this.players.values())if(q.bot&&!q.off&&rnd(100)<17){const n=1+rnd(2);q.b=(q.b||0)+n;q._c=(q._c||0)+n;this.total+=n;this.wall.hits+=n}
        const act=Math.max(1,this.online());const f=Math.min(1,tt/T);const H=act*1.2*(T/1000)*.80;const floor=Math.pow(f,1.35);const cap=Math.min(1,f/.80);const goal=Math.min(cap,Math.max(this.wall.hits/H,floor));this.wall.p=Math.max(this.wall.p,goal);
        const lim=r===3?Math.floor(N*.62):N;const want=Math.min(lim,Math.floor(this.wall.p*lim+1e-6));const out=[];
        while(this.wall.done.length<want){const idx=this.wall.order[this.wall.done.length];this.wall.done.push(idx);let best=null;for(const q of this.players.values())if(!q.off&&q._c>0&&(!best||q._c>best._c))best=q;if(best)best._c=Math.max(0,best._c-Math.max(2,H/lim*.9));out.push([idx,best?best.no:0])}
        if(out.length)this.toStage({t:'w',b:out,tot:this.total,pr:+this.wall.p.toFixed(3)});
        if(now-this.lastS>1000){this.lastS=now;this.toPhones({t:'s',pr:+this.wall.p.toFixed(3),left:this.left(),tot:this.total});this.toStage({t:'s',left:this.left(),tot:this.total,gifts:this.gifts})}
        if(this.wall.p>=1&&this.phase!=='r3'){this._e=this._e||now;if(now-this._e>900){this._e=0;return this.go(NEXT[this.phase])}}
        else if(this.wall.p>=1&&this.phase==='r3'){this._e=this._e||now;if(now-this._e>1500){this._e=0;return this.go('push')}}else this._e=0}}
    if(this.phase==='push'){need=true;const bots=[...this.players.values()].filter(q=>q.bot&&!q.off);if(t>1200)for(const q of bots)if(!this.pushing.has(q.no)&&rnd(100)<9)this.pushing.add(q.no);
      const of=Math.max(1,this.online()),on=this.pushing.size;if(now-this.lastS>300){this.lastS=now;this.toStage({t:'push',on,of});this.toPhones({t:'pu',on,of})}
      if(t>4200&&on/of>=.62){this.pushOk=this.pushOk||now;if(now-this.pushOk>1300)return this.go('fall')}else this.pushOk=0}
    if(this.pending){need=true;if(now>=this.pending.until){const w=this.winners.find(w=>w.k===this.pending.k);this.pending=null;if(w){for(const [no] of this.conn)this.toNo(no,{t:'dw',no:w.no,name:w.name,you:no===w.no?1:0,k:w.k});this.toRemote(this.remoteState())}}}
    if(D){need=true;if(now>=this.at+D){this._e=0;return this.go(NEXT[this.phase])}}
    if(!need)this.stop()}
  /* ---- 추첨: 가족 한 사람마다 기회 하나, 이미 뽑힌 집은 빠진다 ---- */
  pool(){const wonHouse=new Set(this.winners.filter(w=>!w.void).map(w=>w.no)),voided=new Set(this.winners.filter(w=>w.void).map(w=>w.no+'/'+w.i)),own=new Map(),out=[];for(const p of this.players.values())if(!p.off)own.set(p.name,(own.get(p.name)||[]).concat(p));
    for(const p of this.players.values()){if(p.off||wonHouse.has(p.no))continue;[p.name,...(p.fam||[])].forEach((nm,i)=>{if(voided.has(p.no+'/'+i))return;if(i&&(own.get(nm)||[]).some(o=>o.no!==p.no&&(o.fam||[]).includes(p.name)))return;out.push({no:p.no,i,name:nm,home:p.name})})}return out}
  draw(){const now=this.now();if(now<this.busyUntil)return;const pool=this.pool();
    if(!pool.length)return this.toRemote({t:'er',c:'nopool'});
    const w=pool[rnd(pool.length)];w.k=this.winners.length+1;const T=this.winners.filter(x=>!x.void).length===0?12600:8200;this.winners.push(w);this.phase='draw';this.at=now;this.pending={k:w.k,until:now+T+500};this.busyUntil=now+T+2500;this.save();
    this.toStage({t:'draw',k:w.k,no:w.no,name:w.name,home:w.home,T,n:this.winners.filter(x=>!x.void).length,pool:pool.length,seed:rnd(1e9)});this.toPhones({t:'dr',T});this.toRemote(this.remoteState());this.run()}
}
// 구멍이 번져 나가듯 무너지는 순서
export function order(){const done=new Set(),out=[],near=[];const push=i=>{if(done.has(i))return;done.add(i);out.push(i);const x=i%COLS,y=(i/COLS)|0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const X=x+a,Y=y+b;if(X>=0&&X<COLS&&Y>=0&&Y<ROWS){const j=Y*COLS+X;if(!done.has(j))near.push(j)}})};
  for(let k=0;k<4;k++)push(rnd(COLS)+COLS*(1+rnd(ROWS-3)));
  while(out.length<N){let j=-1;if(near.length&&rnd(100)<66){j=near.splice(rnd(near.length),1)[0]}else{j=rnd(N)}if(!done.has(j))push(j);else if(out.length>N*.9){for(let q=0;q<N;q++)if(!done.has(q)){push(q);break}}}
  return out}
