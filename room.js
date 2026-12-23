// 방 하나의 규칙. 실제 서버(Cloudflare)와 로컬 시험, 확인용 페이지가 같은 파일을 쓴다.
//
// lobby  열린 시간. 언제 오든 들어와서 60초 한 판을 몇 번이든 한다. 가장 좋은 기록만 남는다.
//        누군가 시작하면 담이 서고, 다 함께 깬 만큼 낮아지다 무너진다. 잠시 마을을 보여 주고 다음 담이 선다.
//        진행자가 '마지막 한 판'을 알리면 75초를 세고 다음으로 넘어간다.
// push   돌담. 모두 휴대폰에 손을 대고 민다.   fall 기쁘다 구주 오셨네.   joy 다시 켜진 마을.
// best   오늘의 최고 기록.   draw 별이 머문 집(추첨).   final 임마누엘.
export const COLS=16,ROWS=10,N=COLS*ROWS,MAXP=420;
export const DUR={push:21000,fall:11500};
export const RUN=60000,LAST=75000;
const CAPN=280;      // 한 판에 나올 수 있는 가장 큰 기록(장난 막기)
const WALLT=390;     // 담 하나가 무너지기까지 걸리는 시간(초). 참여가 많든 적든 이쯤 걸리게 맞춘다
const DOWN=.86;      // 이만큼 허물면 나머지는 한꺼번에 무너진다
const HOLD=11000;    // 무너진 뒤 마을을 보여 주는 시간
const NEXT={lobby:'push',push:'fall',fall:'joy',joy:'best',best:'draw',draw:'final',final:'final'};
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const tok=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return [...a].map(b=>b.toString(16).padStart(2,'0')).join('')};
export function cleanName(s,max=14){return String(s??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff<>{}\[\]\\\/|`~^]/g,'').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+/g,' ').trim().slice(0,max)}
const FAM=['김하준','이서윤','박은찬','최지우','정하은','강예준','조서연','윤시온','장다은','임주원','한예린','오하람','서지안','신유진','권은호','황채원','안준서','송하율'];
const BOT=['김은혜','이사랑','박소망','최믿음','정기쁨','강평강','조온유','윤인내','장충성','임자비','한마리아','오요한','서요셉','신한나','권다윗','황에스더','안디모데','송드보라','전바울','홍룻','Grace Kim','Daniel Lee','Hannah Park','Joshua Choi','Esther Yoon'];

export class RoomCore{
  constructor(host,opt={}){this.h=host;this.opt=opt;this.reset0()}
  reset0(){this.phase='lobby';this.at=this.h.now();this.closeAt=0;this.players=new Map();this.byTok=new Map();this.nextNo=1;this.winners=[];this.total=0;this.runs=0;
    this.wall=null;this.fell=0;this.hold=0;this.credit=0;this.rate=2;this.inst=0;this.lastH=0;this.lastW=0;this.lastPop=0;
    this.conn=new Map();this.pushing=new Set();this.pushOk=0;this.busyUntil=0;this.pending=null;this.bots=0;this.botGoal=0;this.lastS=0;this.set={sound:1,rank:1};this.timer=null;this.gen=tok().slice(0,6)}
  async load(){const m=await this.h.get('meta');const ps=await this.h.list('p:');for(const p of ps){this.players.set(p.no,p);this.byTok.set(p.tk,p.no);this.nextNo=Math.max(this.nextNo,p.no+1)}
    if(m){this.phase=m.phase in NEXT?m.phase:'lobby';this.at=m.at;this.closeAt=m.closeAt||0;this.winners=m.winners||[];this.wall=m.wall||null;this.total=m.total||0;this.runs=m.runs||0;this.fell=m.fell||0;this.set=Object.assign(this.set,m.set);this.gen=m.gen||this.gen;this.nextNo=Math.max(this.nextNo,m.nextNo||1)}
    if(DUR[this.phase]||this.closeAt)this.run()}
  save(){return this.h.put('meta',{phase:this.phase,at:this.at,closeAt:this.closeAt,winners:this.winners,wall:this.wall,total:this.total,runs:this.runs,fell:this.fell,set:this.set,gen:this.gen,nextNo:this.nextNo})}
  keep(p){if(!p.bot)return this.h.put('p:'+String(p.no).padStart(4,'0'),p)}
  now(){return this.h.now()}
  left(){if(this.phase==='lobby')return this.closeAt?Math.max(0,this.closeAt-this.now()):0;const d=DUR[this.phase];return d?Math.max(0,this.at+d-this.now()):0}
  counts(){let persons=0,homes=0;for(const p of this.players.values())if(!p.off){homes++;persons+=1+(p.fam?.length||0)}return {homes,persons}}
  online(){let n=0;for(const [,s] of this.conn){for(const w of s)if(!this.h.alive||this.h.alive(w)){n++;break}}return n+[...this.players.values()].filter(p=>p.bot&&!p.off).length}
  playing(){const now=this.now();let n=0;for(const p of this.players.values())if(!p.off&&(p._e||(p._run&&now-p._run.at<RUN+4000)))n++;return n}
  /* ---- 보내기 ---- */
  toStage(o){const s=JSON.stringify(o);for(const w of this.h.sockets('stage'))this.h.send(w,s)}
  toRemote(o){const s=JSON.stringify(o);for(const w of this.h.sockets('remote'))this.h.send(w,s)}
  toPhones(o){const s=JSON.stringify(o);for(const w of this.h.sockets('phone'))this.h.send(w,s)}
  toNo(no,o){const c=this.conn.get(no);if(!c)return 0;const s=JSON.stringify(o);for(const w of c)this.h.send(w,s);return c.size}
  tellAll(){for(const [no] of this.conn)this.toNo(no,this.phoneState(no))}
  phoneState(no){const o={t:'ph',p:this.phase,left:this.left(),...this.counts(),tot:this.total,lead:this.lead()};if(this.phase==='draw'&&!this.pending){const w=this.shown();if(w)o.w={no:w.no,name:w.name}}
    const mine=no&&this.winners.find(w=>w.no===no&&!w.void&&(!this.pending||w.k!==this.pending.k));if(mine)o.won={name:mine.name,k:mine.k};
    const p=no&&this.players.get(no);if(p)o.s=this.scores(p);if(this.phase==='best'){const b=this.board(1)[0];if(b)o.top={no:b[0],name:b[1],n:b[2]}}return o}
  shown(){const w=this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k));return w[w.length-1]}
  wallOut(){return this.wall&&{n:this.wall.n,r:this.wall.r,done:this.wall.done}}
  full(){return {t:'full',p:this.phase,left:this.left(),dur:DUR[this.phase]||0,players:[...this.players.values()].filter(p=>!p.off).map(p=>[p.no,p.name,p.fam?.length||0]),wall:this.wallOut(),tot:this.total,runs:this.runs,fell:this.fell,top:this.board(5),winners:this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k)).map(w=>({k:w.k,no:w.no,name:w.name})),set:this.set,...this.counts(),room:this.opt.room}}
  remoteState(){return {t:'rs',p:this.phase,left:this.left(),...this.counts(),online:this.online(),playing:this.playing(),tot:this.total,runs:this.runs,fell:this.fell,top:this.board(10),winners:this.winners.map(w=>({k:w.k,no:w.no,name:w.name,void:!!w.void,wait:!!(this.pending&&this.pending.k===w.k)})),set:this.set,busy:Math.max(0,this.busyUntil-this.now()),room:this.opt.room,bots:this.bots,stages:this.h.sockets('stage').length,pool:this.pool().length,list:[...this.players.values()].slice(-60).reverse().map(p=>[p.no,p.name,p.fam||[],p.off?1:0])}}
  pokeRemote(){if(this._pr)return;this._pr=setTimeout(()=>{this._pr=null;this.toRemote(this.remoteState())},180)}
  // 모인 집 수와 지금 1등: 한꺼번에 몰려도 1.2초에 한 번만, 마지막 값은 꼭 보낸다
  pokePhones(){if(this._pn)return;this._pn=setTimeout(()=>{this._pn=null;if(this.phase==='lobby')this.toPhones({t:'n',...this.counts(),lead:this.lead()})},1200)}
  /* ---- 기록: 휴대폰 한 대에서도 가족마다 자기 이름으로 남는다 ---- */
  names(p){return [p.name,...(p.fam||[])]}
  scores(p){return this.names(p).map(n=>p.s&&p.s[n]?p.s[n][0]:0)}
  board(n){const l=[];for(const p of this.players.values())if(!p.off&&p.s)for(const nm of new Set(this.names(p)))if(p.s[nm])l.push([p.no,nm,p.s[nm][0],p.s[nm][1]]);l.sort((a,b)=>b[2]-a[2]||a[3]-b[3]);return (n?l.slice(0,n):l).map(x=>x.slice(0,3))}
  lead(){const b=this.set.rank&&this.board(1)[0];return b?[b[1],b[2]]:null}
  finish(p,i,n){const nm=this.names(p)[i]||p.name,was=this.board(1)[0],old=p.s&&p.s[nm]?p.s[nm][0]:0,nb=n>old?1:0;p.s=p.s||{};if(nb)p.s[nm]=[n,this.now()];this.runs++;const all=this.board(),rank=n?all.findIndex(x=>x[0]===p.no&&x[1]===nm)+1:0,first=nb&&rank===1?1:0;
    this.toStage({t:'run',no:p.no,name:nm,n,nb,first,top:all.slice(0,5),runs:this.runs,tot:this.total});
    if(first){if(this.set.rank&&was&&was[0]!==p.no)this.toNo(was[0],{t:'beat',name:nm,n});this.pokePhones()}this.pokeRemote();
    const o={n,i,old,best:nb?n:old,nb,tot:this.total};if(this.set.rank)Object.assign(o,{rank,lead:this.lead()});return o}
  hit(p,n){p._pop=Math.min(30,(p._pop||0)+n);this.total+=n;this.inst+=n;this.credit+=n;this.lastH=this.now()}
  who(p){return this.names(p)[p._run?p._run.i:(p._bi||0)]||p.name}
  /* ---- 접속 ---- */
  open(ws,role,tk){this.h.attach(ws,{role,no:0});if(role==='stage')this.h.send(ws,JSON.stringify(this.full()));else if(role==='remote')this.h.send(ws,JSON.stringify(this.remoteState()));
    else{const no=tk&&this.byTok.get(tk);const p=no&&this.players.get(no);if(p&&!p.off)this.bind(ws,p);else this.h.send(ws,JSON.stringify({t:'hi',gen:this.gen,p:this.phase,...this.counts()}))}
    if(role!=='phone')this.pokeRemote()}
  bind(ws,p){this.h.attach(ws,{role:'phone',no:p.no});if(!this.conn.has(p.no))this.conn.set(p.no,new Set());this.conn.get(p.no).add(ws);this.h.send(ws,JSON.stringify({t:'me',no:p.no,tk:p.tk,name:p.name,fam:p.fam,s:this.scores(p),gen:this.gen}));this.h.send(ws,JSON.stringify(this.phoneState(p.no)))}
  rebind(ws,a){if(a&&a.role==='phone'&&a.no){if(!this.conn.has(a.no))this.conn.set(a.no,new Set());this.conn.get(a.no).add(ws)}}
  close(ws){const a=this.h.att(ws);if(a&&a.no){const c=this.conn.get(a.no);if(c){c.delete(ws);if(!c.size){this.conn.delete(a.no);this.pushing.delete(a.no)}}}this.pokeRemote()}
  message(ws,raw){if(typeof raw!=='string'||raw.length>900)return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;const a=this.h.att(ws)||{};if(a.role==='phone')return this.phone(ws,a,m);if(a.role==='remote')return this.remote(ws,m)}
  /* ---- 휴대폰 ---- */
  phone(ws,a,m){const t=m.t,now=this.now();
    if(t==='j'){const name=cleanName(m.name);if(!name)return this.h.send(ws,'{"t":"er","c":"name"}');const fam=(Array.isArray(m.fam)?m.fam:[]).map(x=>cleanName(x)).filter(Boolean).slice(0,7);
      let p=a.no&&this.players.get(a.no);const cid=typeof m.c==='string'&&/^[0-9a-f]{12,32}$/.test(m.c)?m.c:'';
      if(!p&&cid)p=[...this.players.values()].find(q=>q.cid===cid); // 답을 못 받고 다시 보낸 같은 휴대폰
      if(p){// 이름을 고쳐도 기록은 따라간다
        if(p.s){const o=this.names(p),nw=[name,...fam],s={};nw.forEach((x,i)=>{if(p.s[x])s[x]=p.s[x];else if(o[i]&&!nw.includes(o[i])&&p.s[o[i]])s[x]=p.s[o[i]]});p.s=s}
        p.name=name;p.fam=fam;if(p.off){p.off=0;this.toStage({t:'join',no:p.no,name,fam:fam.length,...this.counts()})}else this.toStage({t:'ren',no:p.no,name,fam:fam.length,top:this.board(5),...this.counts()});this.pokePhones()}
      else{if(this.players.size>=MAXP)return this.h.send(ws,'{"t":"er","c":"full"}');p=this.add(name,fam);p.cid=cid}
      p.lang=m.lang==='en'?'en':'ko';this.keep(p);this.bind(ws,p);this.pokeRemote();this.h.touch();return}
    const p=a.no&&this.players.get(a.no);if(!p||p.off)return;
    if(t==='b'){if(this.phase!=='lobby')return;p._run={i:Math.max(0,Math.min(7,m.i|0)),at:now,n:0,h:0};this.raise();this.pokeRemote();return this.run()}
    if(t==='h'){const q=p._run;if(!q||this.phase!=='lobby'||now-q.at>RUN+15000)return;let n=Math.floor(+m.n||0);if(n<=0)return;const dt=Math.min(6,(now-(q.h||now-900))/1000);q.h=now;n=Math.min(n,Math.ceil(dt*14)+4);q.n+=n;this.hit(p,n);return this.run()}
    if(t==='f'){const id=String(m.id||'').slice(0,20);if(id&&p._fid===id)return this.h.send(ws,JSON.stringify(p._fr));const q=p._run,i=Math.max(0,Math.min(7,m.i|0));let n=Math.max(0,Math.floor(+m.n||0));n=Math.min(n,CAPN,q&&now-q.at>4000?q.n+Math.ceil((now-q.at)/1000*2)+12:120);p._run=null;
      // 시상이 시작된 뒤에 늦게 도착한 기록은 순위를 바꾸지 않는다
      const o={t:'r',id,...(['best','draw','final'].includes(this.phase)?{n,i,old:this.scores(p)[i]||0,best:this.scores(p)[i]||0,nb:0,tot:this.total,late:1}:this.finish(p,i,n))};p._fid=id;p._fr=o;this.keep(p);this.save();return this.h.send(ws,JSON.stringify(o))}
    if(t==='p'){if(this.phase!=='push')return;m.on?this.pushing.add(p.no):this.pushing.delete(p.no);return}}
  add(name,fam,bot){const no=this.nextNo++;const p={no,name,fam:fam||[],tk:tok()};if(bot)p.bot=1;this.players.set(no,p);this.byTok.set(p.tk,no);this.toStage({t:'join',no,name,fam:p.fam.length,...this.counts()});this.pokePhones();return p}
  /* ---- 진행자 ---- */
  remote(ws,m){const c=m.c;
    if(c==='next'){if(m.from&&m.from!==this.phase)return this.pokeRemote();
      if(this.phase==='lobby'&&!this.closeAt)return this.lastCall();
      if(this.phase==='best'||(this.phase==='joy'&&!(this.set.rank&&this.board(1).length)))return this.draw();if(this.phase==='draw'&&this.now()<this.busyUntil)return;return this.go(NEXT[this.phase])}
    if(c==='go'&&(m.p in NEXT)){if(m.p==='draw')return this.draw();return this.go(m.p)}
    if(c==='last'&&this.phase==='lobby')return this.lastCall();
    if(c==='draw')return this.draw();
    if(c==='void'){const w=this.winners.find(w=>w.k===m.k);if(w&&!(this.pending&&this.pending.k===w.k)){w.void=1;this.save();this.toStage({t:'void',k:w.k});this.toNo(w.no,this.phoneState(w.no))}return this.pokeRemote()}
    if(c==='add'){const name=cleanName(m.name);if(name){const p=this.add(name,(m.fam||[]).map(x=>cleanName(x)).filter(Boolean).slice(0,7));this.keep(p);this.h.touch()}return this.pokeRemote()}
    if(c==='off'){const p=this.players.get(m.no);if(p){p.off=m.v?1:0;this.keep(p);if(p.off)this.toNo(p.no,{t:'out'});this.toStage(this.full());this.pokePhones()}return this.pokeRemote()}
    if(c==='zero'){const p=this.players.get(m.no);if(p&&p.s&&p.s[m.name]){delete p.s[m.name];this.keep(p);this.toStage(this.full());this.toNo(p.no,this.phoneState(p.no));this.pokePhones()}return this.pokeRemote()}
    if(c==='set'&&(m.k in this.set)){this.set[m.k]=m.v?1:0;this.save();this.toStage({t:'set',set:this.set,top:this.board(5)});this.pokePhones();return this.pokeRemote()}
    if(c==='bots'&&this.opt.room!=='live'){this.botGoal=Math.min(140,Math.max(0,m.n|0));this.run();return}
    if(c==='reset'&&m.ok==='초기화')return this.wipe();
    if(c==='sync')return this.h.send(ws,JSON.stringify(this.remoteState()))}
  async wipe(){this.stop();this.toPhones({t:'reset'});await this.h.clear();this.reset0();await this.save();for(const w of this.h.sockets('phone')){this.h.attach(w,{role:'phone',no:0});this.h.send(w,JSON.stringify({t:'hi',gen:this.gen,p:'lobby',homes:0,persons:0}))}this.toStage(this.full());this.toRemote(this.remoteState())}
  /* ---- 진행 ---- */
  lastCall(){this.closeAt=this.now()+LAST;this.save();this.toStage({t:'close',left:LAST});this.tellAll();this.toRemote(this.remoteState());this.run()}
  go(p){if(!p)return;this.phase=p;this.at=this.now();this.closeAt=0;this.pending=null;this.busyUntil=0;this.hold=0;
    if(p==='push'){this.pushing.clear();this.pushOk=0;this.wall={n:-1,r:3,done:[],order:[]}}else if(p!=='lobby'||(this.wall&&this.wall.r===3))this.wall=null;
    this.save();this.toStage({t:'ph',p,left:this.left(),dur:DUR[p]||0,tot:this.total,...this.counts(),wall:this.wallOut(),top:this.board(5),runs:this.runs});
    this.tellAll();this.toRemote(this.remoteState());this.run()}
  run(){if(!this.timer)this.timer=setInterval(()=>{try{this.tick()}catch(e){console.log('tick',e&&e.message)}},200)}
  stop(){if(this.timer){clearInterval(this.timer);this.timer=null}}
  tick(){const now=this.now(),t=now-this.at,D=DUR[this.phase]||0;let need=false;
    if(this.bots<this.botGoal){need=true;if(now-(this._b||0)>(170+rnd(260))){this._b=now;const i=this.bots++;this.add(BOT[i%BOT.length],Array.from({length:[0,1,1,2,3][rnd(5)]},(_,k)=>FAM[(i*3+k*7)%FAM.length]),1);this.pokeRemote()}}
    if(this.phase==='lobby'){
      if(this.closeAt){need=true;if(now>=this.closeAt)return this.go('push')}
      if(this.botRuns(now))need=true;this.open_(now);if(now-this.lastH<RUN||this.playing())need=true}
    if(this.phase==='push'){need=true;const bots=[...this.players.values()].filter(q=>q.bot&&!q.off);if(t>3200)for(const q of bots)if(!this.pushing.has(q.no)&&rnd(100)<9)this.pushing.add(q.no);
      const of=Math.max(1,this.online()),on=Math.min(of,this.pushing.size);if(now-this.lastS>300){this.lastS=now;this.toStage({t:'push',on,of});this.toPhones({t:'pu',on,of})}
      if(t>6500&&on/of>=.62){this.pushOk=this.pushOk||now;if(now-this.pushOk>1300)return this.go('fall')}else this.pushOk=0}
    if(this.pending){need=true;if(now>=this.pending.until){const w=this.winners.find(w=>w.k===this.pending.k);this.pending=null;if(w){for(const [no] of this.conn)this.toNo(no,{t:'dw',no:w.no,name:w.name,you:no===w.no?1:0,k:w.k});this.toRemote(this.remoteState())}}}
    if(D){need=true;if(now>=this.at+D)return this.go(NEXT[this.phase])}
    if(!need)this.stop()}
  /* ---- 열린 시간의 담 ---- */
  raise(){const now=this.now();if(this.wall||this.phase!=='lobby'||now<this.hold||(this.closeAt&&this.closeAt-now<25000))return;const n=this.fell;this.wall={n,r:n%2?2:1,done:[],order:order()};this.credit=0;this.save();this.toStage({t:'wall',n,r:this.wall.r,done:[]});this.pokeRemote()}
  // 깨지는 빠르기를 보고, 담 하나가 정한 시간쯤에 무너지도록 스스로 맞춘다
  open_(now){const dt=Math.min(3,Math.max(.1,(now-(this._rt||now-200))/1000));this._rt=now;this.rate+=(this.inst/dt-this.rate)*Math.min(1,dt/60);this.inst=0;const w=this.wall;
    if(!w){this.credit=0;if(now-this.lastH<3000)this.raise();return}
    const lim=Math.floor(N*DOWN),need=Math.max(1.6,Math.min(60,this.rate*(this.opt.wallT||WALLT)/lim));this.credit=Math.min(this.credit,need*4);
    const out=[],pop=()=>{let b=null;for(const q of this.players.values())if(!q.off&&q._pop>=5&&(!b||q._pop>b._pop))b=q;if(!b)return '';b._pop=Math.max(0,b._pop-7);this.lastPop=now;return this.who(b)};
    if(this.credit>=need&&now-this.lastW>260){this.lastW=now;this.credit-=need;const i=w.order[w.done.length];w.done.push(i);out.push([i,pop()])}
    else if(now-this.lastPop>420){const nm=pop();if(nm)out.push([-1,nm])}
    if(out.length)this.toStage({t:'w',b:out,tot:this.total});
    if(w.done.length>=lim){this.wall=null;this.fell++;this.hold=now+HOLD;this.save();this.toStage({t:'down',n:w.n,r:w.r,fell:this.fell,tot:this.total});this.pokeRemote()}}
  // 연습용 가짜 손님도 똑같이 도전한다
  botRuns(now){let any=false;const F=this.opt.fast||1;for(const q of this.players.values()){if(!q.bot||q.off)continue;any=true;
      if(q._e){q._a+=q._v*F*.2*(.4+Math.random()*1.2);const n=Math.floor(q._a);if(n){q._a-=n;q._n+=n;this.hit(q,n)}if(now>=q._e){q._e=0;this.finish(q,q._bi,q._n);q._w=now+(this.closeAt?1e6:(9000+rnd(26000))/(F>1?1.4:1))}}
      else if(this.closeAt&&q._w-now>20000&&q._w-now<9e5)q._w=now+rnd(9000);
      else if(now>=(q._w??(q._w=now+1500+rnd(F>1?12000:22000)))){if(this.closeAt&&this.closeAt-now<RUN/F){q._w=now+2e6;continue}
        q._bi=rnd(this.names(q).length);q._k=q._k||{};const k=q._k[q._bi]=q._k[q._bi]||.52+Math.pow(Math.random(),1.7)*.78;q._v=k*(.78+Math.random()*.4);q._n=0;q._a=0;q._e=now+RUN/F;this.raise()}}return any}
  /* ---- 추첨: 가족 한 사람마다 기회 하나, 이미 뽑힌 집은 빠진다. 기록과는 상관이 없다 ---- */
  pool(){const wonHouse=new Set(this.winners.filter(w=>!w.void).map(w=>w.no)),voided=new Set(this.winners.filter(w=>w.void).map(w=>w.no+'/'+w.i)),own=new Map(),out=[];for(const p of this.players.values())if(!p.off)own.set(p.name,(own.get(p.name)||[]).concat(p));
    for(const p of this.players.values()){if(p.off||wonHouse.has(p.no))continue;this.names(p).forEach((nm,i)=>{if(voided.has(p.no+'/'+i))return;if(i&&(own.get(nm)||[]).some(o=>o.no!==p.no&&(o.fam||[]).includes(p.name)))return;out.push({no:p.no,i,name:nm,home:p.name})})}return out}
  draw(){const now=this.now();if(now<this.busyUntil)return;const pool=this.pool();
    if(!pool.length)return this.toRemote({t:'er',c:'nopool'});
    const w=pool[rnd(pool.length)];w.k=this.winners.length+1;const T=this.winners.filter(x=>!x.void).length===0?12600:8200;this.winners.push(w);this.phase='draw';this.at=now;this.closeAt=0;this.wall=null;this.pending={k:w.k,until:now+T+500};this.busyUntil=now+T+2500;this.save();
    this.toStage({t:'draw',k:w.k,no:w.no,name:w.name,home:w.home,T,n:this.winners.filter(x=>!x.void).length,pool:pool.length,seed:rnd(1e9)});this.toPhones({t:'dr',T});this.toRemote(this.remoteState());this.run()}
}
// 담은 위에서부터 낮아진다. 가운데가 먼저 열려 교회가 보이고, 위에 벽돌이 얹혀 있으면 아래 벽돌은 빠지지 않는다
export function order(){const gone=new Set(),out=[],mid=5.5+rnd(40)/10,over=i=>{const x=i%COLS,y=(i/COLS)|0;return y?(y%2?[x-1,x]:[x,x+1]).filter(c=>c>=0&&c<COLS).map(c=>(y-1)*COLS+c):[]};
  while(out.length<N){let s=0;const f=[];for(let i=0;i<N;i++)if(!gone.has(i)&&over(i).every(j=>gone.has(j))){const w=.16+Math.exp(-(((i%COLS-mid)/4.4)**2));f.push([i,s+=w])}
    const r=Math.random()*s,k=f.find(q=>q[1]>=r)||f[f.length-1];gone.add(k[0]);out.push(k[0])}
  return out}
