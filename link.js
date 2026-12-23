// 확인용: 서버 대신 이 브라우저 안의 엔진(engine.js)에 잇는다.
(()=>{const role=document.currentScript.dataset.role;let top=null;try{if(parent!==window&&parent.BW)top=parent.BW}catch(e){}
if(!top&&role!=='stage'){location.replace('./');return}
window.BW_DEMO=1;document.documentElement.classList.add('demo');let E=top;const get=()=>E?Promise.resolve(E):(get.p=get.p||import('./engine.js?v=2b584efc').then(m=>{E=m.engine();m.autopilot(E);return E}));
class Link{constructor(u){const q=new URL(u).searchParams;this.role=q.get('role')||'phone';this.tk=q.get('t')||'';this.readyState=0;get().then(e=>{if(this.readyState)return;this.readyState=1;this.onopen&&this.onopen({});e.open(this)})}
  send(s){if(s==='ping'){setTimeout(()=>this.rx('pong'),5);return}setTimeout(()=>{if(this.readyState===1)E.msg(this,s)},0)}
  rx(s){if(this.readyState===1&&this.onmessage)this.onmessage({data:s})}
  close(){if(this.readyState>1)return;const was=this.readyState;this.readyState=3;if(was===1)E.close(this);setTimeout(()=>this.onclose&&this.onclose({}),0)}}
window.WebSocket=Link})();
