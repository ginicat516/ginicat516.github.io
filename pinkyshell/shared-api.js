/* PinkyShell + 鲲: visitor-owned credentials, shared only within this open same-origin page.
   No key is saved in browser storage, transmitted to the site, logged, or exported. */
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
 let text={provider:'deepseek',key:''},image={provider:'kolors',key:''},dialog=null;const listeners=new Set(),active=new Set();
 const state=()=>({text:!!text.key,image:!!image.key,textProvider:text.provider,imageProvider:image.provider});
 const emit=()=>{document.documentElement.dataset.pinkyImageReady=image.key?'1':'0';for(const cb of listeners)try{cb(state())}catch{}};
 function clear(kind){for(const ctrl of active)ctrl.abort();active.clear();if(!kind||kind==='text')text.key='';if(!kind||kind==='image')image.key='';emit();}
 window.addEventListener('pagehide',()=>clear());
 const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 function makeLink(label,url){const a=node('a','jyApiLink',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 function open(){
  if(dialog?.open)return;
  if(!dialog){const style=node('style');style.textContent=`
   #jyOwnApi{position:fixed;inset:0;margin:auto;width:min(92vw,480px);height:fit-content;max-height:90dvh;padding:18px;overflow:auto;box-sizing:border-box;border-radius:22px;border:1px solid #dca9e9;outline:none;background:linear-gradient(155deg,#4b356c,#211c42);color:#fff0fa;box-shadow:0 18px 90px #0008;font:14px/1.55 system-ui,-apple-system,"PingFang SC",sans-serif}
   #jyOwnApi::backdrop{background:#100b27bd}#jyOwnApi h2{font:600 21px system-ui;margin:0;color:#ffe4fa;text-shadow:none;letter-spacing:0}#jyOwnApi h2:before{display:none}
   #jyOwnApi .jyApiTitle{display:flex;align-items:center;justify-content:space-between;gap:8px}#jyOwnApi p{text-align:left;margin:12px 0;color:#f1dff5;line-height:1.65}
   #jyOwnApi .jyApiField{display:grid;gap:8px;padding:13px;margin:10px 0;border:1px solid #e5c3eb50;border-radius:15px;background:#30234999}
   #jyOwnApi strong{color:#ffdeee}#jyOwnApi select,#jyOwnApi input{box-sizing:border-box;width:100%;padding:10px 12px;border:1px solid #c4a9e0;border-radius:10px;background:#261e44;color:#fff;font:16px system-ui}
   #jyOwnApi .jyApiLink{color:#e9c7ff;font-size:12px;text-decoration:underline}#jyOwnApi button{position:static;translate:none;font:14px system-ui;color:#fff;padding:9px 14px;border-radius:12px;border:1px solid #d5a9e4;background:#60478d;cursor:pointer}
   #jyOwnApi .jyApiActions{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:14px}#jyOwnApi .jyApiSave{background:linear-gradient(135deg,#c87ab6,#8568c8);flex:1}#jyOwnApi .jyApiNote{font-size:12px;color:#dacde4}
   #jyOwnApi .jyApiStatus{font-size:12px;color:#f6d4ae}#jyOwnApi .jyApiField button{justify-self:start;padding:4px 10px;font-size:12px}
  `;document.head.append(style);dialog=node('dialog');dialog.id='jyOwnApi';dialog.setAttribute('aria-label','粉贝壳与鲲 API 设置');document.body.append(dialog)}
  dialog.replaceChildren();const head=node('div','jyApiTitle');head.append(node('h2','','🐚 API 设置'));const close=node('button','','关闭');close.type='button';close.onclick=()=>dialog.close();head.append(close);dialog.append(head,node('p','','你可以使用自己的文字和生图 API。鲲与粉贝壳共用文字配置，不提供内置密钥。费用由你的服务商账户承担。'));
  const form=node('form');form.autocomplete='off';form.onsubmit=e=>{e.preventDefault();const t=fields.text,i=fields.image;function update(old,f){const provider=f.select.value,k=f.input.value.trim();return {provider,key:k||(provider===old.provider?old.key:'')}}text=update(text,t);image=update(image,i);t.input.value='';i.input.value='';emit();dialog.close()};
  const fields={};
  function field(kind,title,options,current){
   const box=node('div','jyApiField');box.append(node('strong','',title));const select=node('select');select.setAttribute('aria-label',title+' 服务商');for(const [id,p] of Object.entries(options)){const o=node('option','',p.label);o.value=id;select.append(o)}select.value=current.provider;box.append(select);
   const input=node('input');input.type='password';input.autocomplete='off';input.spellcheck=false;input.autocapitalize='none';input.maxLength=600;input.setAttribute('aria-label',title+' API Key');input.placeholder=current.key?'本次会话已配置（可留空）':'输入你自己的 API Key';box.append(input);
   const link=makeLink('获取该平台 API Key',options[current.provider].keys);box.append(link);const status=node('div','jyApiStatus',current.key?'已配置，关闭或刷新网页清除':'未配置，不会调用');box.append(status);
   select.onchange=()=>{input.value='';link.href=options[select.value].keys;input.placeholder=select.value===current.provider&&current.key?'本次会话已配置（可留空）':'输入你自己的 API Key';status.textContent='切换服务商后请填对应密钥';};
   const remove=node('button','','清除密钥');remove.type='button';remove.onclick=()=>{clear(kind);input.value='';input.placeholder='输入你自己的 API Key';status.textContent='已清除，不会调用';};box.append(remove);form.append(box);fields[kind]={select,input};
  }
  field('text','文字生成（粉贝壳＋鲲）',TEXT,text);field('image','生图',IMAGE,image);
  form.append(node('p','jyApiNote','密钥只留在这次页面内存中，经 HTTPS 直达你选的平台。不会写入作品、备份、浏览器存储或网站服务器。请使用专用低权限密钥，刷新或关闭网页后重新填写。'),node('p','jyApiNote','不想填写？可在各平台免费额度内体验：小红书为文字版，灵光和微信版支持生图。'));
  const free=node('div','jyApiActions');free.append(makeLink('小红书：搜索粉贝壳·镜渊梦境岛','https://www.xiaohongshu.com/'),makeLink('灵光：PinkyDreamLand','https://www.lingguang.com/share/CONTENT-718be38b-d3ab-4ec3-a882-64989256e06098?sharemedium=others'),node('span','jyApiNote','微信：搜索「镜渊梦境岛」'));form.append(free);
  const actions=node('div','jyApiActions'),save=node('button','jyApiSave','保存本次会话配置');save.type='submit';const all=node('button','','清除全部');all.type='button';all.onclick=()=>{clear();dialog.close()};actions.append(save,all);form.append(actions);dialog.append(form);dialog.onclose=()=>{for(const f of Object.values(fields))f.input.value=''};dialog.showModal();
 }
 function message(status){return status===401||status===403?'密钥无效或没有模型权限，请在服务商处检查。':status===402?'服务商余额不足。':status===429?'服务商暂时限流，未自动重试。':'接口返回 '+status+'，未自动重试。'}
 async function request(provider,key,body,signal){
  const ctrl=new AbortController();active.add(ctrl);const timer=setTimeout(()=>ctrl.abort(),120000);const cancel=()=>ctrl.abort();signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)ctrl.abort();
  try {const r=await fetch(provider.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal});
   if(!r.ok)throw Error(message(r.status));return await r.json();
  }catch(e){if(e.name==='AbortError')throw Error('请求取消或超时；可能已消耗本次额度，请勿连续重试。');if(e instanceof TypeError)throw Error('浏览器连接失败，请检查网络和服务商跨域支持。');throw e}finally{clearTimeout(timer);active.delete(ctrl);signal?.removeEventListener('abort',cancel)}
 }
 async function chat(o){
  if(!text.key){open();throw Error('请先在 API 设置中填写文字 API Key。')}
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
  if(!image.key)return{url:''};const p=IMAGE[image.provider];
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
 window.JYPinkyAPI={open,chat,draw,state,clear,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};
 emit();
})();
