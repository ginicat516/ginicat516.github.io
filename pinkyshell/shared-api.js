/* PinkyShell + 鲲: visitor-owned credentials. Opt-in local encrypted vault; no key embedded in site, sent to its server, logged or exported. */
(() => {
 'use strict';
 try {if(window.parent!==window&&window.parent.location.origin===location.origin&&window.parent.JYPinkyAPI){window.JYPinkyAPI=window.parent.JYPinkyAPI;const sync=()=>document.documentElement.dataset.pinkyImageReady=window.JYPinkyAPI.state().image?'1':'0';sync();const stop=window.JYPinkyAPI.subscribe(sync);window.addEventListener('pagehide',stop,{once:true});return}}catch{}
 if(window.JYPinkyAPI)return;
 const TEXT={
  deepseek:{label:'DeepSeek Flash',url:'https://api.deepseek.com/chat/completions',model:'deepseek-flash',keys:'https://platform.deepseek.com/api_keys'},
  silicon:{label:'硅基流动 DeepSeek Flash',url:'https://api.siliconflow.cn/v1/chat/completions',model:'deepseek-ai/DeepSeek-V4.1-Flash',keys:'https://cloud.siliconflow.cn/account/ak'}
 };
 const IMAGE={
  kolors:{label:'硅基流动 · Kolors（目前免费）',url:'https://api.siliconflow.cn/v1/images/generations',model:'Kwai-Kolors/Kolors',keys:'https://cloud.siliconflow.cn/account/ak'},
  seedream:{label:'火山方舟 · Seedream 5.0 Flash',url:'https://ark.cn-beijing.volces.com/api/v3/images/generations',model:'doubao-seedream-5-0-flash-260915',keys:'https://console.volcengine.com/ark'},
  baidu:{label:'百度千帆 · 蒸汽机 Air',url:'https://qianfan.baidubce.com/v2/musesteamer/images/generations',model:'musesteamer-air-image',keys:'https://console.bce.baidu.com/qianfan/'}
 };
 let text={provider:'deepseek',key:''},image={provider:'kolors',key:''},dialog=null,remember=false,vaultDB=null,vaultQueue=Promise.resolve(),ready;const listeners=new Set(),active=new Set();
 const VAULT='jy-pinky-sealed-api-v1';
 function openVault(){if(vaultDB)return Promise.resolve(vaultDB);if(!globalThis.crypto?.subtle||!globalThis.indexedDB)return Promise.reject(Error('当前浏览器不支持加密保存'));return new Promise((ok,no)=>{const req=indexedDB.open(VAULT,1);req.onupgradeneeded=()=>req.result.createObjectStore('vault');req.onsuccess=()=>{vaultDB=req.result;ok(vaultDB)};req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('本机密钥库暂不可用'))})}
 async function vaultRead(){const db=await openVault();return new Promise((ok,no)=>{const req=db.transaction('vault','readonly').objectStore('vault').get('record');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
 async function vaultWrite(record){const db=await openVault();return new Promise((ok,no)=>{const tx=db.transaction('vault','readwrite'),store=tx.objectStore('vault');if(record)store.put(record,'record');else store.delete('record');tx.oncomplete=ok;tx.onabort=tx.onerror=()=>no(tx.error||Error('本机密钥库写入失败'))})}
 function saveVault(keep){const snapshot=keep?{text:{...text},image:{...image}}:null;const job=async()=>{if(!snapshot){await vaultWrite(null);return}const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(snapshot)));await vaultWrite({version:1,key,iv,ciphertext})};const queued=vaultQueue.catch(()=>{}).then(job);vaultQueue=queued;return queued}
 async function restoreVault(){try{const record=await vaultRead();if(!record||record.version!==1)return;const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv},record.key,record.ciphertext);const data=JSON.parse(new TextDecoder().decode(bytes));function checked(v,options,fallback){return v&&Object.hasOwn(options,v.provider)&&typeof v.key==='string'&&v.key.length<=600?{provider:v.provider,key:v.key}:fallback}text=checked(data.text,TEXT,text);image=checked(data.image,IMAGE,image);remember=!!(text.key||image.key);emit()}catch{remember=false;/* No plaintext fallback. */}}

 const state=()=>({text:!!text.key,image:!!image.key,textProvider:text.provider,imageProvider:image.provider});
 const emit=()=>{document.documentElement.dataset.pinkyImageReady=image.key?'1':'0';for(const cb of listeners)try{cb(state())}catch{}};
 function wipeMemory(kind){for(const ctrl of active)ctrl.abort();active.clear();if(!kind||kind==='text')text.key='';if(!kind||kind==='image')image.key='';emit()}
 async function clear(kind){await ready;wipeMemory(kind);if(!kind||(!text.key&&!image.key))remember=false;try{await saveVault(remember);return true}catch{return false}}
 window.addEventListener('pagehide',()=>wipeMemory());window.addEventListener('pageshow',ev=>{if(ev.persisted){ready=restoreVault();}});
 // Local accounting only. This distinct row contains numbers, dates, and provider identifiers; never credentials or messages.
 const BUDGET_SIGNAL='jy-pinky-budget-changed-v1';
 let budgetChannel=null;try{budgetChannel=new BroadcastChannel(BUDGET_SIGNAL)}catch{}
 function budgetId(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
 function notifyBudget(){try{budgetChannel?.postMessage({changed:true})}catch{}try{localStorage.setItem(BUDGET_SIGNAL,budgetId())}catch{}}
 budgetChannel?.addEventListener('message',()=>refreshUsagePanel());
 window.addEventListener('storage',e=>{if(e.key===BUDGET_SIGNAL)refreshUsagePanel()});
 window.addEventListener('focus',()=>refreshUsagePanel());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshUsagePanel()});
 const BUDGET='usage-v1',NANO=1e9,DEFAULTS={day:null,month:null,warn:80,siliconIn:null,siliconOut:null};
 const PRICE_DATE='2027-01-02';
 const PRICE_LINKS={
 deepseek:'https://api-docs.deepseek.com/zh-cn/quick_start/pricing/',
 silicon:'https://cloud.siliconflow.cn/open/models?target=deepseek-ai%2FDeepSeek-V4.1-Flash',
 kolors:'https://cloud.siliconflow.cn/open/models?target=Kwai-Kolors%2FKolors',
 seedream:'https://console.volcengine.com/ark/region:cn-beijing/docs/model-pricing',
 baidu:'https://cloud.baidu.com/doc/qianfan-docs/s/Jm8r1826a'
 };
 function dates(time=Date.now()){const d=new Date(time+8*3600000),day=d.toISOString().slice(0,10);return{day,month:day.slice(0,7),week:d.getUTCDay(),hour:d.getUTCHours()}}
 const zero=()=>({calls:0,cost:0,unknown:0,estimated:0});
 const budgetEmpty=()=>({settings:{...DEFAULTS},days:{},pending:{},notices:{}});
 function validMoney(n){return Number.isFinite(n)&&n>=0&&n<=1e6}
 function settingsOf(v){const o={...DEFAULTS};for(const k of ['day','month','siliconIn','siliconOut'])if(validMoney(v?.[k]))o[k]=v[k];if(Number.isFinite(v?.warn)&&v.warn>=1&&v.warn<=100)o.warn=v.warn;return o}
 function tidy(raw){const b=raw&&typeof raw==='object'?raw:budgetEmpty();b.settings=settingsOf(b.settings);b.days=b.days||{};b.pending=b.pending||{};b.notices=b.notices||{};const now=Date.now(),cutoff=new Date(now-400*86400000).toISOString().slice(0,10);
  for(const d of Object.keys(b.days))if(d<cutoff)delete b.days[d];
  for(const [id,p] of Object.entries(b.pending)){if(now-p.time>10*60000){const row=dayRow(b,p.day)[p.kind];row.calls++;if(p.cost===null)row.unknown++;else{row.cost+=p.cost;row.estimated++}delete b.pending[id]}}
  for(const n of Object.keys(b.notices))if(!n.includes(dates().month))delete b.notices[n];
  return b
 }
 function dayRow(b,day){return b.days[day]||(b.days[day]={text:zero(),image:zero()})}
 async function editBudget(fn){const db=await openVault();return new Promise((ok,no)=>{const tx=db.transaction('vault','readwrite'),s=tx.objectStore('vault'),r=s.get(BUDGET);let result,error;r.onsuccess=()=>{try{const data=tidy(r.result),res=fn(data);result=res;s.put(data,BUDGET)}catch(e){error=e;tx.abort()}};tx.oncomplete=()=>ok(result);tx.onabort=tx.onerror=()=>no(error||Error('本机用量记录无法更新，请先检查浏览器存储。'))})}
 function summary(b,day=dates().day){const result={day:{text:zero(),image:zero(),pending:0,pendingCost:0,unknownPending:0},month:{text:zero(),image:zero(),pending:0,pendingCost:0,unknownPending:0},settings:{...b.settings},priceDate:PRICE_DATE};
  for(const [d,row] of Object.entries(b.days)){if(!d.startsWith(day.slice(0,7)))continue;for(const period of (d===day?['day','month']:['month']))for(const kind of ['text','image'])for(const key of ['calls','cost','unknown','estimated'])result[period][kind][key]+=Number(row[kind]?.[key])||0}
  for(const p of Object.values(b.pending)){if(!p.day.startsWith(day.slice(0,7)))continue;for(const period of(p.day===day?['day','month']:['month'])){result[period].pending++;if(p.cost===null)result[period].unknownPending++;else result[period].pendingCost+=p.cost}}
  return result
 }
 function pricing(provider,settings,time){if(provider==='deepseek'){
   // Weekday peak convention, conservative on public holidays and compensatory workdays. Weekend is officially off peak.
   const d=dates(time),peak=d.week>=1&&d.week<=5&&(d.hour>=9&&d.hour<12||d.hour>=14&&d.hour<18);return{input:peak?2:1,cached:peak?.04:.02,output:peak?8:4}}
  if(provider==='silicon')return settings.siliconIn!==null&&settings.siliconOut!==null?{input:settings.siliconIn,cached:settings.siliconIn,output:settings.siliconOut}:null;
  if(provider==='kolors')return{image:0};if(provider==='seedream')return{image:.12};if(provider==='baidu')return{image:.05};return null
 }
 function costN(rate,prompt,cached,completion){return Math.ceil(((prompt-cached)*rate.input+cached*rate.cached+completion*rate.output)*1000)}
 function quote(provider,body,settings,time){const rate=pricing(provider,settings,time);if(!rate)return{rate:null,reserve:null};if('image' in rate)return{rate,reserve:Math.ceil(rate.image*NANO)};
  // A conservative guess, not a tokenizer or provider guarantee. UTF-8 bytes + message overhead, maximum requested output.
  const p=new TextEncoder().encode(JSON.stringify(body.messages||[])).length+128,completion=body.max_tokens;const maxRate=provider==='deepseek'?{input:2,cached:.04,output:8}:rate;return{rate,reserve:costN(maxRate,p,0,completion)}
 }
 function actual(q,out,kind,provider){if(!q.rate||!out)return{cost:q.reserve,estimated:true};if(kind==='image'){const rows=out.data||out.images;let n=Array.isArray(rows)?rows.length:null;if(n===null)return{cost:q.reserve,estimated:true};return{cost:Math.ceil(n*q.rate.image*NANO),estimated:provider==='kolors'}}
  const u=out.usage||{},p=u.prompt_tokens,c=u.completion_tokens;if(!Number.isSafeInteger(p)||p<0||!Number.isSafeInteger(c)||c<0)return{cost:q.reserve,estimated:true};const h=Number.isSafeInteger(u.prompt_cache_hit_tokens)?u.prompt_cache_hit_tokens:null,hit=h===null?0:Math.max(0,Math.min(p,h));return{cost:costN(q.rate,p,hit,c),estimated:provider==='silicon'||h===null||provider==='deepseek'}
 }
 function spent(s){return s.text.cost+s.image.cost+s.pendingCost}
 function warning(b,s){const result=[];for(const period of ['day','month']){const limit=b.settings[period];if(limit===null||limit===0)continue;const amount=s[period].text.cost+s[period].image.cost;const key=period+':'+(period==='day'?dates().day:dates().month);if(amount>=limit*NANO*b.settings.warn/100&&!b.notices[key]){b.notices[key]=true;result.push(period==='day'?'今日':'本月')}}return result}
 function showReminder(items){if(!items?.length)return;const msg=items.join('及')+' API 预计费用已达本机预警金额，请留意服务商账单。';try{alert(msg)}catch{}}
 async function reserve(kind,provider,body){const time=Date.now(),day=dates(time).day,id=budgetId();const entry=await editBudget(b=>{const q=quote(provider,body,b.settings,time),s=summary(b,day);for(const period of ['day','month']){const lim=b.settings[period];if(lim===null)continue;if(q.reserve===null)throw Error('当前模型价格未确认，无法在已启用的预算下估算；请在灯塔工坊填写单价或更换模型。');if(spent(s[period])>=lim*NANO||spent(s[period])+q.reserve>lim*NANO)throw Error((period==='day'?'今日':'本月')+'本机 API 预算不足，已暂停新调用。请到灯塔工坊检查预算。')}
   b.pending[id]={kind,provider,day,time,cost:q.reserve};return{id,day,kind,provider,time,...q}});notifyBudget();refreshUsagePanel();return entry}
 async function complete(entry,out,dispatched){if(!entry)return;const res=await editBudget(b=>{const pending=b.pending[entry.id];if(!pending)return[];delete b.pending[entry.id];if(!dispatched)return[];const row=dayRow(b,entry.day)[entry.kind],a=actual(entry,out,entry.kind,entry.provider);row.calls++;if(a.cost===null)row.unknown++;else{row.cost+=a.cost;if(a.estimated)row.estimated++}return warning(b,summary(b))});notifyBudget();refreshUsagePanel();showReminder(res)}
 let usageView=null;
 const money=n=>'¥'+(n/NANO).toFixed(n===0?2:n<1e7?6:4);
 function refreshUsagePanel(){if(!usageView?.isConnected)return;editBudget(b=>summary(b)).then(s=>{if(!usageView?.isConnected)return;for(const period of ['day','month']){const p=s[period],line=usageView.querySelector('[data-period="'+period+'"]');if(!line)continue;const fmt=k=>p[k].calls+'次 · '+money(p[k].cost)+(p[k].unknown?'（另'+p[k].unknown+'次费用未知）':'');const lim=s.settings[period];line.textContent=(period==='day'?'今日':'本月')+' · 文字 '+fmt('text')+'；生图 '+fmt('image')+'；合计 '+(p.text.calls+p.image.calls)+' 次 · '+money(p.text.cost+p.image.cost)+(lim!==null?'；预算 ¥'+lim:'；未设限额')+(p.pending?'；进行中 '+p.pending+' 次，预留 '+money(p.pendingCost):'')+(lim!==null&&spent(p)>=lim*NANO?' · 已暂停新调用':'')}
  const note=usageView.querySelector('[data-unknown]');if(note)note.textContent=(s.month.text.unknown+s.month.image.unknown+s.month.unknownPending?'注意：有未定价请求，已知费用只是下限，预算未涵盖这些历史未知金额；不能替代服务商账单。':'');}).catch(()=>{const note=usageView?.querySelector('[data-unknown]');if(note)note.textContent='无法读取本机用量。'})
 }
 async function budgetUI(parent){const box=node('div','jyApiField');usageView=box;box.id='jyApiUsage';box.append(node('strong','','📊 本机 API 用量管理'));for(const p of ['day','month']){const l=node('p','jyApiStatus','读取中…');l.dataset.period=p;box.append(l)}const unknown=node('p','jyApiStatus');unknown.dataset.unknown='1';box.append(unknown,node('p','jyApiNote','以北京时间为统计周期；自本版本启用起计。费用为估算：按返回用量及公开模型价格，不含赠送、优惠或其它设备；失败/超时可能计费，记为保守预估。预留会保守估算上限，避免同时调用穿透预算。'));
  const settings=(await editBudget(b=>({...b.settings})).catch(()=>({...DEFAULTS}))),inputs={};
  for(const [key,label,placeholder] of [['day','每日消费预算（元）','留空不限'],['month','每月消费预算（元）','留空不限'],['warn','预算预警比例（%）','80'],['siliconIn','硅基 DeepSeek Flash 输入元/百万 tokens','官方价格未确认，可选填写'],['siliconOut','硅基 DeepSeek Flash 输出元/百万 tokens','官方价格未确认，可选填写']]){const l=node('label','jyApiNote',label);const i=node('input');i.type='number';i.min=key==='warn'?'1':'0';i.max=key==='warn'?'100':'1000000';i.step=key==='warn'?'1':'any';i.setAttribute('aria-label',label);i.placeholder=placeholder;i.value=settings[key]??'';l.append(i);box.append(l);inputs[key]=i}
  const links=node('div','jyApiActions');for(const [k,label] of [['deepseek','DeepSeek价格'],['silicon','硅基价格'],['kolors','Kolors价格'],['seedream','火山价格'],['baidu','千帆价格']])links.append(makeLink(label,PRICE_LINKS[k]));box.append(links,node('p','jyApiNote','公开价格核对 '+PRICE_DATE+'；Kolors 当前限免，可能变化；DeepSeek 缓存/时段价格按官方档位估算，公共假期可能偏差；硅基文字价格无法确认时记为未知，自定义时用未缓存单价估算。'));
  const btn=node('button','','保存本机预算');btn.type='button';const feedback=node('p','jyApiStatus');feedback.setAttribute('role','status');btn.onclick=async()=>{const next={};for(const[k,i]of Object.entries(inputs)){if(!i.checkValidity()){feedback.textContent='请检查金额与预警比例。';return}next[k]=i.value===''?null:Number(i.value)}if(next.warn===null)next.warn=80;try{const clean=settingsOf(next);await editBudget(b=>{b.settings=clean;b.notices={}});notifyBudget();refreshUsagePanel();feedback.textContent='本机预算已保存，所有标签页共用。'}catch{feedback.textContent='保存失败，请重试。'}};box.append(btn,feedback,node('p','jyApiNote','本机预算限制不等于服务商账户消费硬上限。不能限制其它设备、已发出请求或密钥遭盗用后的调用，建议同时设置服务商项目月限额。'));
  parent.append(box);refreshUsagePanel()
 }
 const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 function makeLink(label,url){const a=node('a','jyApiLink',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 async function open(){
  await ready;if(dialog?.open)return;
  if(!dialog){const style=node('style');style.textContent=`
   #jyOwnApi{position:fixed;inset:0;margin:auto;width:min(92vw,480px);height:fit-content;max-height:90dvh;padding:18px;overflow:auto;box-sizing:border-box;border-radius:22px;border:1px solid #dca9e9;outline:none;background:linear-gradient(155deg,#4b356c,#211c42);color:#fff0fa;box-shadow:0 18px 90px #0008;font:14px/1.55 system-ui,-apple-system,"PingFang SC",sans-serif}
   #jyOwnApi::backdrop{background:#100b27bd}#jyOwnApi h2{font:600 21px system-ui;margin:0;color:#ffe4fa;text-shadow:none;letter-spacing:0}#jyOwnApi h2:before{display:none}
   #jyOwnApi .jyApiTitle{display:flex;align-items:center;justify-content:space-between;gap:8px}#jyOwnApi p{text-align:left;margin:12px 0;color:#f1dff5;line-height:1.65}
   #jyOwnApi .jyApiField{display:grid;gap:8px;padding:13px;margin:10px 0;border:1px solid #e5c3eb50;border-radius:15px;background:#30234999}
   #jyOwnApi #jyApiUsage{position:relative;inset:auto;z-index:auto;transform:none;width:auto;height:auto;min-height:0;max-height:none;overflow:visible;box-sizing:border-box;display:grid;gap:8px;margin:10px 0;padding:13px}#jyOwnApi #jyApiUsage label{position:static;display:grid;gap:4px;transform:none;margin:0;padding:0;width:auto;height:auto}
   #jyOwnApi strong{color:#ffdeee}#jyOwnApi select,#jyOwnApi input{box-sizing:border-box;width:100%;padding:10px 12px;border:1px solid #c4a9e0;border-radius:10px;background:#261e44;color:#fff;font:16px system-ui}
   #jyOwnApi .jyApiLink{color:#e9c7ff;font-size:12px;text-decoration:underline}#jyOwnApi button{position:static;translate:none;font:14px system-ui;color:#fff;padding:9px 14px;border-radius:12px;border:1px solid #d5a9e4;background:#60478d;cursor:pointer}
   #jyOwnApi .jyApiActions{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:14px}#jyOwnApi .jyApiSave{background:linear-gradient(135deg,#c87ab6,#8568c8);flex:1}#jyOwnApi .jyApiNote{font-size:12px;color:#dacde4}
   #jyOwnApi .jyApiRemember{display:flex;gap:9px;align-items:center;margin:14px 0 8px;color:#fff0fa;font-size:14px}#jyOwnApi .jyApiRemember input{width:18px;height:18px;flex:none;accent-color:#d79cde}#jyOwnApi .jyApiStatus{font-size:12px;color:#f6d4ae}#jyOwnApi .jyApiField button{justify-self:start;padding:4px 10px;font-size:12px}
  `;document.head.append(style);dialog=node('dialog');dialog.id='jyOwnApi';dialog.setAttribute('aria-label','粉贝壳与鲲 API 设置');document.body.append(dialog)}
  dialog.replaceChildren();const head=node('div','jyApiTitle');head.append(node('h2','','🐚 API 设置'));const close=node('button','','关闭');close.type='button';close.onclick=()=>dialog.close();const usageJump=node('button','','用量');usageJump.type='button';usageJump.onclick=()=>dialog.querySelector('#jyApiUsage')?.scrollIntoView({block:'start',behavior:'smooth'});const topActions=node('div','jyApiActions');topActions.style.marginTop='0';topActions.append(usageJump,close);head.append(topActions);dialog.append(head,node('p','','你可以使用自己的文字和生图 API。鲲与粉贝壳共用文字配置，不提供内置密钥。费用由你的服务商账户承担。'));
  const form=node('form');form.autocomplete='off';form.onsubmit=async e=>{e.preventDefault();if(save.disabled)return;save.disabled=true;const t=fields.text,i=fields.image;function update(old,f){const provider=f.select.value,k=f.input.value.trim();return {provider,key:k||(provider===old.provider?old.key:'')}}text=update(text,t);image=update(image,i);t.input.value='';i.input.value='';remember=rememberBox.checked&&!!(text.key||image.key);emit();try{await saveVault(remember);dialog.close()}catch{remember=false;rememberBox.checked=false;saveStatus.textContent='本机无法确认加密保存，API 仍可在本次会话使用。请勿依赖已保存状态。';}finally{save.disabled=false}};
  const fields={};
  function field(kind,title,options,current){
   const box=node('div','jyApiField');box.append(node('strong','',title));const select=node('select');select.setAttribute('aria-label',title+' 服务商');for(const [id,p] of Object.entries(options)){const o=node('option','',p.label);o.value=id;select.append(o)}select.value=current.provider;box.append(select);
   const input=node('input');input.type='password';input.autocomplete='off';input.spellcheck=false;input.autocapitalize='none';input.maxLength=600;input.setAttribute('aria-label',title+' API Key');input.placeholder=current.key?'已配置（可留空）':'输入你自己的 API Key';box.append(input);
   const link=makeLink('获取该平台 API Key',options[current.provider].keys);box.append(link);const status=node('div','jyApiStatus',current.key?(remember?'已配置，已在本机记住':'已配置，本次会话有效'):'未配置，不会调用');box.append(status);
   select.onchange=()=>{input.value='';link.href=options[select.value].keys;input.placeholder=select.value===current.provider&&current.key?'已配置（可留空）':'输入你自己的 API Key';status.textContent='切换服务商后请填对应密钥';};
   const remove=node('button','','清除密钥');remove.type='button';remove.onclick=async()=>{const ok=await clear(kind);input.value='';input.placeholder='输入你自己的 API Key';status.textContent=ok?'已清除，不会调用':'本次密钥已清除，但未确认本机密钥库更新。可清除网站数据。';if(!remember)rememberBox.checked=false;};box.append(remove);form.append(box);fields[kind]={select,input};
  }
  field('text','文字生成（粉贝壳＋鲲）',TEXT,text);field('image','生图',IMAGE,image);
  const rememberLabel=node('label','jyApiRemember');const rememberBox=node('input');rememberBox.type='checkbox';rememberBox.checked=remember;rememberBox.setAttribute('aria-label','仅在本机记住 API');rememberLabel.append(rememberBox,node('span','','仅在本机记住 API'));const saveStatus=node('div','jyApiStatus');saveStatus.setAttribute('role','status');form.append(rememberLabel,node('p','jyApiNote','勾选后密钥加密保存在当前浏览器，下次自动恢复。只在自己的设备勾选；同站脚本或设备被入侵仍可能读取，建议使用专用低权限密钥。所有调用经 HTTPS 直达服务商，不上传密钥到本站服务器。'),saveStatus,node('p','jyApiNote','不想填写？可在各平台免费额度内体验：小红书为文字版，灵光和微信版支持生图。'));
  const free=node('div','jyApiActions');free.append(makeLink('小红书：搜索粉贝壳·镜渊梦境岛','https://www.xiaohongshu.com/'),makeLink('灵光：PinkyDreamLand','https://www.lingguang.com/share/CONTENT-718be38b-d3ab-4ec3-a882-64989256e06098?sharemedium=others'),node('span','jyApiNote','微信：搜索「镜渊梦境岛」'));form.append(free);
  const actions=node('div','jyApiActions'),save=node('button','jyApiSave','保存本次会话配置');save.type='submit';const all=node('button','','清除全部');all.type='button';all.onclick=async()=>{if(await clear())dialog.close();else saveStatus.textContent='本次密钥已清除，但未确认本机密钥库删除。请清除网站数据。'};actions.append(save,all);form.append(actions);dialog.append(form);dialog.onclose=()=>{for(const f of Object.values(fields))f.input.value=''};dialog.showModal();budgetUI(form).catch(()=>{});
 }
 function message(status){return status===401||status===403?'密钥无效或没有模型权限，请在服务商处检查。':status===402?'服务商余额不足。':status===429?'服务商暂时限流，未自动重试。':'接口返回 '+status+'，未自动重试。'}
 async function request(provider,key,body,signal){
  const ctrl=new AbortController();active.add(ctrl);const timer=setTimeout(()=>ctrl.abort(),120000);const cancel=()=>ctrl.abort();signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)ctrl.abort();
  let entry=null,dispatched=false,out=null;const kind=Object.values(TEXT).includes(provider)?'text':'image',providerId=Object.keys(kind==='text'?TEXT:IMAGE).find(id=>(kind==='text'?TEXT:IMAGE)[id]===provider);
  try {if(ctrl.signal.aborted)throw new DOMException('Cancelled','AbortError');entry=await reserve(kind,providerId,body);if(ctrl.signal.aborted)throw new DOMException('Cancelled','AbortError');dispatched=true;const r=await fetch(provider.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal});
   if(!r.ok)throw Error(message(r.status));out=await r.json();return out;
  }catch(e){if(e.name==='AbortError')throw Error('请求取消或超时；可能已消耗本次额度，请勿连续重试。');if(e instanceof TypeError)throw Error('浏览器连接失败，请检查网络和服务商跨域支持。');throw e}finally{clearTimeout(timer);active.delete(ctrl);signal?.removeEventListener('abort',cancel);try{await complete(entry,out,dispatched)}catch{try{alert('本机用量记录暂未更新，请核对服务商账单。')}catch{}}}
 }
 async function chat(o){
  await ready;if(!text.key){open();throw Error('请先在 API 设置中填写文字 API Key。')}
  const p=TEXT[text.provider],messages=(o.messages||[]).filter(x=>x&&['system','user','assistant'].includes(x.role)&&typeof x.content==='string').map(x=>({role:x.role,content:x.content}));
  if(!messages.length)throw Error('没有要发送的文字。');if(messages.reduce((sum,x)=>sum+x.content.length,0)>160000)throw Error('本次上下文过长，请精简历史记录再试。');
  const body={model:p.model,messages,max_tokens:Math.max(128,Math.min(8192,Number(o.maxTokens)||2048)),stream:false};
  if(text.provider==='deepseek')body.thinking={type:'disabled'};else body.enable_thinking=false;
  // Keep the original app prompt intact. JSON mode only when the call expects a JSON object.
  if(o.json&&messages.some(x=>/json/i.test(x.content)))body.response_format={type:'json_object'};
  const out=await request(p,text.key,body,o.signal),content=out?.choices?.[0]?.message?.content;if(typeof content!=='string'||!content.trim())throw Error('AI 未返回正文，请保留原稿再试。');return {content,usage:out.usage};
 }
 async function toDataURL(url){
  const u=new URL(url);if(u.protocol!=='https:')throw Error('图片返回的下载链接不安全，请到服务商下载原图。');
  try{const r=await fetch(u.href,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});if(!r.ok)throw Error();const img=await r.blob();if(!/^image\//i.test(img.type)||img.size>25*1024*1024)throw Error();return await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(img)})}catch{throw Error('图片已生成，但浏览器无法下载保存。请到服务商记录里保存原图再导入，不要自动重试。')}
 }
 async function draw(o){
  await ready;if(!image.key)return{url:''};const p=IMAGE[image.provider];
  // Original automated image paths are opt-in per generated image, not an unlimited background caller.
  if(!confirm('使用你自己的 '+p.label+' 生图额度生成一张图？'))return{url:''};
  let prompt=String(o.query||o.prompt||'').slice(0,6000);prompt=prompt.replace(/^PinkyShell深海都市/,'镜渊梦境岛深海都市');if(!/贝壳精灵|小海螺精灵|与PinkyShell|和PinkyShell/.test(prompt))prompt+='。只绘制描述中的人物和场景，不额外加入粉贝壳吉祥物。';
  let body;
  if(image.provider==='kolors')body={model:p.model,prompt,image_size:'1024x1024'};
  if(image.provider==='seedream')body={model:p.model,prompt,size:'1K',response_format:'b64_json',sequential_image_generation:'disabled',watermark:true};
  if(image.provider==='baidu')body={model:p.model,prompt,size:'1024x1024',watermark:true};
  const out=await request(p,image.key,body,o.signal),entry=out?.data?.[0]||out?.images?.[0];
  if(!entry)throw Error('生图接口没有返回图片，请检查服务商记录。');
  let url=entry.b64_json?'data:image/'+(entry.output_format==='png'?'png':'jpeg')+';base64,'+entry.b64_json:await toDataURL(entry.url);
  return{url};
 }
 ready=restoreVault();window.JYPinkyAPI={open,chat,draw,state,clear,get ready(){return ready},subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};
 emit();
})();
