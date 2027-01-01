/* 镜渊城：鲲与粉贝壳共用访客自己的文字 API，无自动调用。 */
(function(){
'use strict';
const guide=talk;
const ART_BASE=new URL("assets/",document.currentScript.src).href;
const STORE='jy.kun.private.v1';const hasKey=()=>window.JYPinkyAPI?.state().text===true;
const CURRENT_CITY='【当前正式镜渊城】原人格稿的八层是历史版本；当前地图有十层：一深压厅、二珊瑚银行带、三海象庭院、四音乐小镇、五潮汐格子间、六数据藻田区、七排泡通道带、八封闭逻辑区、九沉船区、十初代小海人儿沉睡之地。主站是Gini与AI共创的人文世界观。鲲是城的引路鱼，和小海人儿有不同的角色定位。回答当前城导览时以现行十层为准，不复述旧层编号。不要声称你能访问未被来访者主动提供的私人作品、实时天气、后台数据或真实世界信息。';
let panel=null,active=null,state=null,busy=false,connected=false;
function load(){
 if(state)return state;
 state={messages:[],daily:{day:'',count:0},greeting:null};
 try{const h=JSON.parse(localStorage.getItem(STORE)||'null');if(h&&Array.isArray(h.messages)){state.messages=h.messages.filter(x=>['user','assistant'].includes(x.role)&&typeof x.content==='string').slice(-60);state.daily=h.daily||state.daily;state.greeting=h.greeting||null}}catch(e){/* local storage unavailable; no network side effects */}
 return state;
}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state))}catch(e){setStatus('本机存档不可用；这次聊天留在当前页面。')}}
function day(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function button(txt,fn,cls){const b=node('button',cls||'jyKunButton',txt);b.type='button';b.addEventListener('click',fn);return b}
function get(id){return panel&&panel.querySelector('#'+id)}
function setStatus(text){const el=get('jyKunStatus');if(el)el.textContent=text;}
function update(){if(!panel)return;const ready=hasKey();get('jyKunSend').disabled=busy||!ready;get('jyKunWorking').hidden=!busy;if(!ready&&panel.open){if(active)active.abort();panel.close()}}
function renderMessages(){
 if(!panel)return;const m=get('jyKunMessages');m.replaceChildren();
 [{role:'assistant',content:KUN_ORIGINAL_WELCOME},...state.messages].forEach(x=>m.appendChild(node('div','jyKunMsg '+x.role,x.content)));m.scrollTop=m.scrollHeight;
}
function trimContext(history,system){let remaining=10000-system.length;const out=[];for(let i=history.length-1;i>=0&&out.length<24;i--){const x=history[i];if(x.content.length>remaining)break;out.unshift({role:x.role,content:x.content});remaining-=x.content.length}return [{role:'system',content:system},...out]}
async function request(messages,maxTokens,temperature){if(!hasKey())throw Error('鲲暂时未接通。');if(busy)throw Error('鲲正在回应，稍等一下。');busy=true;update();const ctrl=new AbortController();active=ctrl;try{const out=await window.JYPinkyAPI.chat({messages,maxTokens,signal:ctrl.signal});connected=true;return out.content.trim()}finally{if(active===ctrl)active=null;busy=false;update()}}
// 原秒哒五种潮汐按北京时间选取，不请求额外寄语，不轮询、不自动读取作品。
function getTideInfo(){const now=new Date(Date.now()+8*3600000),t=getTide(now.getUTCHours());return{t,now,label:t.name}}
const TIDE_COLOR={morning_tide:'#ffdc96',high_tide:'#78d2ff',slack_tide:'#a8d8ff',ebb_tide:'#ffbe8c',still_sea:'#b4a0ff'};
function displayTide(){if(!panel)return;const {t}=getTideInfo(),label=get('jyKunTide'),avatar=get('jyKunAvatar');label.textContent=t.name;label.style.color=TIDE_COLOR[t.label];const src=ART_BASE+'kun-'+t.label+'.jpg';if(avatar.src!==src)avatar.src=src;avatar.alt='鲲 · '+t.name;}

async function send(){
 const input=get('jyKunInput'),text=input.value.trim();if(!text||busy||!hasKey())return;
 displayTide();const {t,now}=getTideInfo();const tidePrompt='【此刻潮汐】北京时间 '+now.getUTCHours()+' 点，'+t.name+'。'+t.persona+'\n按当前潮汐状态回应用户这次主动发来的消息；不另生成寄语、不自行读取作品。用户主动请你读作品或写故事时，仍认真完成所请求的任务。';
 const msg={role:'user',content:text};state.messages.push(msg);renderMessages();input.value='';setStatus('鲲正在倾听…');
 try{const content=await request(trimContext([{role:'assistant',content:KUN_ORIGINAL_WELCOME},...state.messages],KUN_ORIGINAL_PERSONA+'\n'+CURRENT_CITY+'\n'+tidePrompt),1024,.9);
 state.messages.push({role:'assistant',content});state.messages=state.messages.slice(-60);save();setStatus('');}
 catch(e){state.messages.pop();input.value=text;setStatus(e.message)}
 renderMessages();
}
function injectStyle(){if(document.getElementById('jyKunStyle'))return;const css=node('style');css.id='jyKunStyle';css.textContent=`
#jyKunDialog{padding:0;border:1px solid #6588b2;outline:none!important;outline-offset:0!important;border-radius:20px;width:min(96vw,780px);max-width:96vw;height:min(76dvh,540px);max-height:92dvh;background:linear-gradient(150deg,#102a48,#071323 75%);color:#dceefa;box-shadow:0 14px 60px #0008;overflow:hidden}
#jyKunDialog::backdrop{background:#020a16b5}#jyKunDialog [hidden]{display:none!important}
#jyKunDialog .jyKunWrap{position:relative;inset:auto;margin:0;padding:0;height:100%;width:100%;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:31% minmax(0,1fr);box-sizing:border-box;font:14px/1.55 system-ui,-apple-system,"PingFang SC",sans-serif;overflow:hidden;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0!important}
#jyKunDialog .jyKunPortrait{width:100%;height:100%;min-width:0;min-height:0;margin:0;padding:0;box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-right:1px solid #426f9566;background:radial-gradient(ellipse at 50% 52%,#113763 0%,#06162e 62%,#061326 100%)}
.jyKunAvatar{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;object-position:center;flex:none}
#jyKunDialog .jyKunChat{position:relative;inset:auto;margin:0;width:100%;height:100%;display:flex;min-width:0;min-height:0;flex-direction:column;padding:10px;gap:8px;box-sizing:border-box;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0!important;background:transparent!important}
.jyKunHead{display:flex;align-items:center;justify-content:space-between;gap:5px;flex:none;padding-bottom:8px;border-bottom:1px solid #52779d55}
.jyKunIdentity{display:flex;align-items:baseline;gap:4px;flex:1;min-width:0;white-space:nowrap;text-align:left}
.jyKunTitle{font-size:19px;color:#cbe9ff;font-weight:700;white-space:nowrap}.jyKunTideLabel{font-size:13px;white-space:nowrap;letter-spacing:0}
.jyKunButton{border:1px solid #557994;background:#163a585e;color:#d9ecff;padding:8px 10px;border-radius:10px;font:inherit;cursor:pointer;white-space:nowrap}.jyKunButton:disabled{opacity:.45;cursor:default}
.jyKunHead button{padding:5px 9px;flex:none;min-width:26px;font-size:13px}
.jyKunHead button[aria-label='清空本机鲲对话']{border:1px solid #507e9b66;background:#1737528a;color:#c4dff1;font-size:11px;padding:6px 8px}
.jyKunMsg{white-space:pre-wrap;word-break:break-word;max-width:94%;box-sizing:border-box;padding:8px 10px;border-radius:12px;line-height:1.65;color:#dfedf7;font-size:14px;border:1px solid #4e6d8a44;background:#1838587a;text-align:left}
.jyKunMsg.user{align-self:flex-end;background:#946d383e;border-color:#b8985d40;color:#ffeccd}
#jyKunMessages{flex:1;min-height:48px;overflow:auto;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:2px;overscroll-behavior:contain}
.jyKunInput{display:flex;gap:6px;align-items:flex-end;flex:none}.jyKunInput textarea{resize:vertical;flex:1;min-width:0;min-height:42px;max-height:110px;background:#051d32;color:#e7f5ff;border:1px solid #6286ac;border-radius:11px;font-size:16px;padding:7px;box-sizing:border-box;text-align:left}
.jyKunInput button{font-size:14px;padding:9px 8px}
#jyKunStatus{font-size:12px;color:#f0c493;white-space:pre-wrap;max-height:50px;overflow:auto}#jyKunStatus:empty{display:none}.jyKunTiny{font-size:11px;color:#9cbed6}
@media(max-width:360px){#jyKunDialog .jyKunWrap{grid-template-columns:29% minmax(0,1fr)}#jyKunDialog .jyKunChat{padding:7px;gap:6px}.jyKunHead{gap:3px}.jyKunTitle{font-size:17px}.jyKunTideLabel{font-size:12px}.jyKunHead button{padding:5px 6px}.jyKunHead button[aria-label='清空本机鲲对话']{padding:5px 5px;font-size:10px}.jyKunMsg{font-size:13px;padding:7px 8px}}
@media(orientation:landscape){#jyKunDialog{height:min(86dvh,540px)}}
@media(orientation:portrait) and (max-width:700px){
  #jyKunDialog{width:min(94vw,460px);max-width:94vw;height:clamp(260px,39dvh,320px);max-height:88dvh;border-radius:17px}
  #jyKunDialog .jyKunWrap{grid-template-columns:37% minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
  #jyKunDialog .jyKunPortrait{border-right:1px solid #426f9566;border-bottom:0;background:radial-gradient(ellipse at 50% 53%,#12366b 0%,#081d3c 56%,#06152d 90%)}
  #jyKunDialog .jyKunAvatar{width:100%;height:auto;max-height:100%;max-width:100%;object-fit:contain;mask-image:linear-gradient(to bottom,transparent,#000 5%,#000 95%,transparent);-webkit-mask-image:linear-gradient(to bottom,transparent,#000 5%,#000 95%,transparent)}
  #jyKunDialog .jyKunChat{padding:8px 8px 7px;gap:6px}
  .jyKunHead{padding-bottom:6px}
  .jyKunTitle{font-size:17px}.jyKunTideLabel{font-size:12px}
  .jyKunHead button{padding:5px 7px}
  .jyKunHead button[aria-label='清空本机鲲对话']{padding:5px 6px;font-size:10px}
  .jyKunMsg{font-size:13px;max-width:96%;padding:7px 8px}
  .jyKunInput textarea{min-height:39px;max-height:80px;padding:6px;resize:none}
  .jyKunInput button{font-size:13px;padding:8px 6px}
}
@media(orientation:portrait) and (max-width:360px){#jyKunDialog .jyKunWrap{grid-template-columns:34% minmax(0,1fr)}#jyKunDialog .jyKunChat{padding:7px 6px 6px}}
@media(orientation:portrait) and (max-height:420px){#jyKunDialog{height:76dvh}}
`;document.head.appendChild(css)}
function makePanel(){
 if(panel)return panel;injectStyle();
 panel=node('dialog');panel.id='jyKunDialog';
 const wrap=node('div','jyKunWrap'),portrait=node('div','jyKunPortrait'),chat=node('div','jyKunChat');
 const avatar=node('img','jyKunAvatar');avatar.id='jyKunAvatar';avatar.alt='鲲';portrait.append(avatar);
 wrap.append(portrait,chat);
 const head=node('div','jyKunHead'),identity=node('div','jyKunIdentity'),title=node('span','jyKunTitle','鲲'),tide=node('span','jyKunTideLabel');tide.id='jyKunTide';identity.append(title,node('span','jyKunTideLabel','·'),tide);
 head.append(identity,button('×',()=>panel.close()));chat.appendChild(head);
 const messages=node('div');messages.id='jyKunMessages';messages.setAttribute('role','log');chat.appendChild(messages);
 const status=node('div');status.id='jyKunStatus';status.setAttribute('role','status');chat.appendChild(status);
 const working=node('div','jyKunTiny','鲲正在倾听…');working.id='jyKunWorking';working.hidden=true;chat.appendChild(working);
 const inputRow=node('div','jyKunInput'),text=node('textarea');text.id='jyKunInput';text.maxLength=3500;text.rows=2;text.placeholder='向鲲说话…';const sendBtn=button('发送',send);sendBtn.id='jyKunSend';inputRow.append(text,sendBtn);chat.appendChild(inputRow);
 const reset=button('深海回环',()=>{if(busy)return;if(confirm('只清空本机鲲的对话记录？')){state.messages=[];state.greeting=null;save();renderMessages();displayTide();setStatus('本机对话已清空。')}});
 reset.title='清空本机鲲对话';reset.setAttribute('aria-label','清空本机鲲对话');head.insertBefore(reset,head.lastChild);
 panel.appendChild(wrap);document.body.appendChild(panel);panel.addEventListener('close',()=>{if(active)active.abort();});return panel
}
function live(){if(!hasKey())return guide();load();const d=makePanel();const card=document.getElementById('card');if(card?.open)card.close();renderMessages();displayTide();update();if(!d.open)d.showModal();}
// Preserve the original offline answers. An additional entry opens the private session only on explicit click.
talk=function(){if(!hasKey())return guide();function ask(t){info('鲲',t,[...answers.map(([q,a])=>[q,()=>ask(a)]),['与鲲对话 / 鲲の动态',live]])}ask('你想问我什么？')};
window.JYPinkyAPI.subscribe(()=>{connected=false;update()});
})();
