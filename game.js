// 벽돌깨기 엔진: 휴대폰 게임과 본당 화면의 시범이 함께 쓴다. 가로 360을 기준으로 계산한다.
const LW=360,COLS=6,BW=60,BH=35;
const KINDS={snow:{hp:1,sp:330},ice:{hp:2,sp:352},stone:{hp:2,sp:372}};
const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
let SPR=null;export function loadSprites(){return SPR||(SPR=Promise.all(['snow','ice','stone'].map(k=>load(`a/b_${k}.webp`))).then(([snow,ice,stone])=>({snow,ice,stone})))}
const TAU=Math.PI*2;
function glow(r,c0,c1){const c=document.createElement('canvas');c.width=c.height=r*2;const x=c.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,c0);g.addColorStop(.28,c1);g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return c}
export class Game{
  constructor(cv,o={}){this.cv=cv;this.x=cv.getContext('2d');this.o=o;this.top=o.top??96;this.rows=o.rows||6;this.kind='snow';this.balls=[];this.parts=[];this.bricks=[];this.pops=[];this.px=LW/2;this.tx=LW/2;this.slow=!!o.slow;this.help=0;this.miss=[];this.run=false;this.live=false;this.spr=null;this.count=0;this.G=glow(64,'rgba(255,255,255,1)','rgba(255,214,130,.85)');loadSprites().then(s=>{this.spr=s});this.resize()}
  resize(w,h,d){const c=this.cv;if(w){this.dpr=d||1;c.width=Math.round(w*this.dpr);c.height=Math.round(h*this.dpr)}this.k=c.width/LW;this.H=c.height/this.k;this.py=this.H-(this.o.pad??112)}
  get pw(){return (this.slow?146:104)+this.help*20}
  get speed(){return KINDS[this.kind].sp*(this.slow?.72:1)*(1-this.help*.06)*(this.o.sp||1)}
  build(kind,drop=true){this.kind=kind;this.bricks=[];const n=7,hp=KINDS[kind].hp;for(let r=0;r<this.rows;r++){const odd=r%2;for(let c=0;c<COLS+(odd?1:0);c++){let x=c*BW-(odd?BW/2:0),w=BW,sx=0;if(odd&&c===0){x=0;w=BW/2;sx=.5}else if(odd&&c===COLS){w=BW/2}this.bricks.push({x,y:this.top+r*BH,w,h:BH,sx,hp,mx:hp,s:(r*5+c*3+((Math.random()*7)|0))%n,star:0,hit:0})}}
    const full=this.bricks.filter(b=>b.w===BW);for(let i=0;i<2;i++)full[(Math.random()*full.length)|0].star=1;this.dropT=drop?0:1}
  loop(){if(!this.run){this.run=true;this.last=performance.now();const f=t=>{if(!this.run)return;this.frame(t);requestAnimationFrame(f)};requestAnimationFrame(f)}}
  ready(kind){this.build(kind);this.live=false;this.balls=[];this.parts=[];this.pops=[];this.loop()}
  start(kind){if(kind!==this.kind||!this.bricks.length)this.build(kind);this.live=true;if(!this.balls.length)this.serve();this.loop()}
  idle(){this.live=false;this.balls=[]}
  stop(){this.run=false;this.live=false}
  serve(extra){const a=-Math.PI/2+(Math.random()-.5)*.9;this.balls.push({x:this.px,y:this.py-12,vx:Math.cos(a),vy:Math.sin(a),t:[],born:performance.now(),gift:extra?1:0})}
  gift(){if(!this.live)return;if(this.balls.length<5)this.serve(1);this.flash=1}
  steer(x){this.tx=Math.max(this.pw/2-18,Math.min(LW-this.pw/2+18,x))}
  auto(dt){let b=null;for(const q of this.balls)if(q.vy>0&&(!b||q.y>b.y))b=q;if(!b)b=this.balls[0];if(b){let x=b.x;if(b.vy>0){const t=(this.py-b.y)/(b.vy*this.speed);x=b.x+b.vx*this.speed*t;const p=LW-16;x=((x-8)%(2*p)+2*p)%(2*p);x=x>p?2*p-x:x;x+=8}this._w=(this._w||0)+dt;const tgt=x+Math.sin(this._w*2.1)*30;this.steer(this.tx+(tgt-this.tx)*Math.min(1,dt*7))}}
  frame(t){let dt=Math.min(.05,(t-this.last)/1000);this.last=t;if(this.o.auto)this.auto(dt);this.px+=(this.tx-this.px)*Math.min(1,dt*28);this.dropT=Math.min(1,this.dropT+dt*2.4);
    if(this.live){const N=Math.max(1,Math.ceil(this.speed*dt/5));for(let i=0;i<N;i++)this.step(dt/N);if(!this.balls.length){this.dead=(this.dead||0)+dt;if(this.dead>.55){this.dead=0;this.serve()}}else this.dead=0;
      if(!this.bricks.some(b=>b.hp>0)){this.clr=(this.clr||0)+dt;if(this.clr>.45){this.clr=0;this.o.onClear&&this.o.onClear();this.build(this.kind)}}}
    this.draw(dt,t)}
  step(dt){const v=this.speed,R=8;for(let i=this.balls.length-1;i>=0;i--){const b=this.balls[i];b.x+=b.vx*v*dt;b.y+=b.vy*v*dt;if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>LW-R){b.x=LW-R;b.vx=-Math.abs(b.vx)}if(b.y<R+(this.o.ceil??0)){b.y=R+(this.o.ceil??0);b.vy=Math.abs(b.vy)}
      const pw=this.pw/2;if(b.vy>0&&b.y>this.py-R-2&&b.y<this.py+14&&Math.abs(b.x-this.px)<pw+R*.8){const u=Math.max(-1,Math.min(1,(b.x-this.px)/pw)),a=-Math.PI/2+u*1.02;b.vx=Math.cos(a);b.vy=Math.sin(a);b.y=this.py-R-2;this.kick=1}
      if(b.y>this.H+20){this.balls.splice(i,1);if(!this.balls.length){const n=performance.now();this.miss=this.miss.filter(q=>n-q<22000);this.miss.push(n);if(this.miss.length>=3&&this.help<3){this.help++;this.miss=[];this.o.onHelp&&this.o.onHelp()}}continue}
      if(this.dropT>=1)for(const k of this.bricks){if(k.hp<=0)continue;const cx=Math.max(k.x+1.5,Math.min(b.x,k.x+k.w-1.5)),cy=Math.max(k.y+1.5,Math.min(b.y,k.y+k.h-1.5)),dx=b.x-cx,dy=b.y-cy;if(dx*dx+dy*dy<R*R){const ox=R-Math.abs(dx),oy=R-Math.abs(dy);if(Math.abs(dx)<1e-3||(oy<=ox&&Math.abs(dy)>1e-3)){b.vy=(dy||-b.vy)>0?Math.abs(b.vy):-Math.abs(b.vy);b.y+=Math.sign(dy||1)*oy*.5}else{b.vx=dx>0?Math.abs(b.vx):-Math.abs(b.vx);b.x+=Math.sign(dx)*ox*.5}this.hit(k,b);break}}
      if(Math.abs(b.vy)<.34){b.vy=.34*Math.sign(b.vy||1);const q=Math.sqrt(1-b.vy*b.vy);b.vx=q*Math.sign(b.vx||1)}}}
  hit(k){k.hp--;k.hit=1;if(k.hp<=0){this.count++;this.burst(k);this.o.onBreak&&this.o.onBreak(k);if(k.star){this.o.onStar&&this.o.onStar();this.pops.push({x:k.x+k.w/2,y:k.y+k.h/2,t:0})}}else this.chip(k)}
  burst(k){const C={snow:['#fff','#dfe4ff','#c9d2ff'],ice:['#e8f8ff','#a9dcff','#6fb4ff'],stone:['#a59bc4','#7f76a3','#fff']}[this.kind];const n=k.w>40?13:7;for(let i=0;i<n;i++)this.parts.push({x:k.x+Math.random()*k.w,y:k.y+Math.random()*k.h,vx:(Math.random()-.5)*230,vy:-60-Math.random()*150,r:2+Math.random()*(this.kind==='snow'?5:4),c:C[i%3],t:0,l:.55+Math.random()*.4,a:Math.random()*6,va:(Math.random()-.5)*12,q:this.kind==='snow'?0:1});if(this.parts.length>150)this.parts.splice(0,this.parts.length-150)}
  chip(k){for(let i=0;i<4;i++)this.parts.push({x:k.x+k.w/2,y:k.y+k.h/2,vx:(Math.random()-.5)*160,vy:-50-Math.random()*70,r:1.6+Math.random()*2,c:'#fff',t:0,l:.4,a:0,va:5,q:1})}
  draw(dt,t){const x=this.x,k=this.k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.cv.width,this.cv.height);if(this.o.bg)this.o.bg(x,this.cv.width,this.cv.height,t);x.setTransform(k,0,0,k,0,0);const s=this.spr&&this.spr[this.kind];const e=1-Math.pow(1-this.dropT,3),off=(1-e)*-(this.rows*BH+60);
    if(s)for(const b of this.bricks){if(b.hp<=0)continue;const jy=b.hit>0?-b.hit*2.5:0;x.drawImage(s,b.s*204+b.sx*204,0,204*(b.w/BW),119,b.x+.6,b.y+off+.5+jy,b.w-1.2,b.h-1);if(b.hp<b.mx)this.crack(b,off);if(b.star)this.star(b.x+b.w/2,b.y+off+b.h/2,10.5+Math.sin(t/260)*1.2);if(b.hit>0)b.hit=Math.max(0,b.hit-dt*7)}
    // 받침
    const w=this.pw,y=this.py;this.kick=Math.max(0,(this.kick||0)-dt*5);x.save();x.globalAlpha=.55+.35*this.kick;x.drawImage(this.G,this.px-w*.78,y-26,w*1.56,64);x.restore();const g=x.createLinearGradient(0,y,0,y+17);g.addColorStop(0,'#fff6dc');g.addColorStop(.42,'#ffd27a');g.addColorStop(1,'#e98f2e');x.fillStyle=g;x.beginPath();x.roundRect(this.px-w/2,y+this.kick*3,w,17,8.5);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.roundRect(this.px-w/2+10,y+3+this.kick*3,w-20,3.4,2);x.fill();
    // 빛
    x.globalCompositeOperation='lighter';for(const b of this.balls){b.t.push(b.x,b.y);if(b.t.length>18)b.t.splice(0,2);for(let i=0;i<b.t.length;i+=2){const u=i/b.t.length,r=6+u*11;x.globalAlpha=u*.30;x.drawImage(this.G,b.t[i]-r,b.t[i+1]-r,r*2,r*2)}x.globalAlpha=1;x.drawImage(this.G,b.x-25,b.y-25,50,50)}x.globalCompositeOperation='source-over';for(const b of this.balls){x.fillStyle='#fffdf4';x.beginPath();x.arc(b.x,b.y,7.4,0,TAU);x.fill()}
    for(let i=this.parts.length-1;i>=0;i--){const p=this.parts[i];p.t+=dt;if(p.t>p.l){this.parts.splice(i,1);continue}p.vy+=640*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;x.globalAlpha=Math.min(1,(p.l-p.t)*4);x.fillStyle=p.c;if(p.q){x.save();x.translate(p.x,p.y);x.rotate(p.a);x.beginPath();x.moveTo(-p.r*1.3,p.r*.8);x.lineTo(p.r*1.2,p.r*.5);x.lineTo(p.r*.2,-p.r*1.2);x.fill();x.restore()}else{x.beginPath();x.arc(p.x,p.y,p.r,0,TAU);x.fill()}}x.globalAlpha=1;
    for(let i=this.pops.length-1;i>=0;i--){const p=this.pops[i];p.t+=dt*1.15;if(p.t>=1){this.pops.splice(i,1);continue}const u=p.t*p.t;x.globalAlpha=1-u;this.star(p.x+(LW+30-p.x)*u,p.y-(p.y+40)*u*.9,14+18*p.t);x.globalAlpha=1}
    if(this.flash>0){this.flash=Math.max(0,this.flash-dt*2.2);x.globalAlpha=this.flash*.35;x.fillStyle='#ffd98a';x.fillRect(0,0,LW,this.H);x.globalAlpha=1}}
  crack(b,off){const x=this.x,cx=b.x+b.w*.48,cy=b.y+off+b.h*.5,s=b.s;x.strokeStyle=this.kind==='ice'?'rgba(255,255,255,.95)':'rgba(34,28,66,.85)';x.lineWidth=1.7;x.lineJoin='round';x.beginPath();const A=[[-.42,-.30],[-.18,-.08],[0,0],[.16,.20],[.40,.34]],B=[[0,0],[.12,-.26],[.30,-.42]],C=[[-.18,-.08],[-.24,.22],[-.36,.40]];for(const L of [A,B,C]){L.forEach((p,i)=>{const X=cx+p[0]*b.w*(s%2?1:-1),Y=cy+p[1]*b.h;i?x.lineTo(X,Y):x.moveTo(X,Y)})}x.stroke()}
  star(cx,cy,r){const x=this.x;x.save();x.translate(cx,cy);x.globalCompositeOperation='lighter';x.globalAlpha*=.5;x.drawImage(this.G,-r*1.9,-r*1.9,r*3.8,r*3.8);x.restore();x.save();x.translate(cx,cy);x.beginPath();for(let i=0;i<16;i++){const a=-Math.PI/2+i*Math.PI/8,q=i%2?r*.40:(i%4===0?r*1.34:r*.80);x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.lineJoin='round';x.lineWidth=3.4;x.strokeStyle='#8a4b00';x.stroke();x.fillStyle='#ffc93c';x.fill();x.fillStyle='#fff6cf';x.beginPath();x.arc(0,0,r*.24,0,TAU);x.fill();x.restore()}
}
export {LW};
