function _asyncIterator(r){var t,n,o,e=2;for("undefined"!=typeof Symbol&&(n=Symbol.asyncIterator,o=Symbol.iterator);e--;){if(n&&null!=(t=r[n]))return t.call(r);if(o&&null!=(t=r[o]))return new AsyncFromSyncIterator(t.call(r));n="@@asyncIterator",o="@@iterator";}throw new TypeError("Object is not async iterable");}function AsyncFromSyncIterator(r){function AsyncFromSyncIteratorContinuation(r,t){if(Object(r)!==r)return Promise.reject(new TypeError(r+" is not an object."));var n,o=r.done,e=r.value;try{n=Promise.resolve(e);}catch(r){if(t&&!o)try{closeSyncIterator(t);}catch(r){}return Promise.reject(r);}return n.then(function(r){return{value:r,done:o};},t&&!o?function(r){try{closeSyncIterator(t);}catch(r){}throw r;}:void 0);}function closeSyncIterator(r){var t=r.return;null!=t&&t.call(r);}return AsyncFromSyncIterator=function(r){this.s=r,this.n=r.next;},AsyncFromSyncIterator.prototype={s:null,n:null,next:function(){return AsyncFromSyncIteratorContinuation(this.n.apply(this.s,arguments),this.s);},return:function(r){var t=this.s.return;return void 0===t?Promise.resolve({value:r,done:!0}):AsyncFromSyncIteratorContinuation(t.apply(this.s,arguments));},throw:function(){var r=this.s,t=r.throw;return void 0===t?new Promise(function(t,n){closeSyncIterator(r),n(new TypeError("The iterator does not provide a 'throw' method"));}):AsyncFromSyncIteratorContinuation(t.apply(r,arguments),r);}},new AsyncFromSyncIterator(r);}(function(){'use strict';if(typeof window.globalThis==='undefined')window.globalThis=window;if(!Object.fromEntries)Object.fromEntries=function(a){var o={};for(var x of a)o[x[0]]=x[1];return o;};if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return d>0?this.reduce(function(a,b){return a.concat(Array.isArray(b)?b.flat(d-1):b);},[]):this.slice();};if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat();};if(!Promise.prototype.finally)Promise.prototype.finally=function(f){return this.then(function(v){return Promise.resolve(f()).then(function(){return v;});},function(e){return Promise.resolve(f()).then(function(){throw e;});});};var runtime=window.xhs&&window.xhs.miniTool,launch=null,canSave=false,store=Object.create(null),tables=Object.create(null),queue=Object.create(null),picked=Object.create(null),keyPrefix='pinky-shell-v1:',localid=0,writesDisabled=false;function warning(t){var n=document.getElementById('pinky-save-warning');if(!n){n=document.createElement('div');n.id='pinky-save-warning';n.setAttribute('role','status');document.body.appendChild(n);}n.textContent=t;n.hidden=false;setTimeout(function(){n.hidden=true;},4200);}function ver(x){var a=String(x||'').split('.');if(a.length>=2)return+a[0]*1000+ +a[1]*10+(+a[2]||0);return Number(x)||0;}var browserDB=null;function openBrowserStore(){return new Promise(function(ok,no){var q=indexedDB.open('pinky-own-site-v1',1);q.onupgradeneeded=function(){q.result.createObjectStore('records');};q.onsuccess=function(){browserDB=q.result;ok();};q.onerror=function(){no(q.error);};});}function readBrowserRecords(){return new Promise(function(ok,no){var out=[],q=browserDB.transaction('records').objectStore('records').openCursor();q.onsuccess=function(){var c=q.result;if(!c){ok(out);return;}out.push([String(c.key),c.value]);c.continue();};q.onerror=function(){no(q.error);};});}function persist(key,value){if(!browserDB||writesDisabled){warning('本机存储暂不可用，请保留当前稿件');return Promise.resolve(false);}return new Promise(function(ok){var t=browserDB.transaction('records','readwrite');t.objectStore('records').put(value,key);t.oncomplete=function(){ok(true);};t.onabort=t.onerror=function(){warning('保存未成功，请导出当前稿件');ok(false);};});}function deleteBrowser(key){if(!browserDB||writesDisabled)return;var t=browserDB.transaction('records','readwrite');t.objectStore('records').delete(key);t.onabort=function(){warning('删除未确认');};}var activeDialogueKey='pinkyshell-current-dialogue-v1';function dialogueOwner(){try{return window.parent&&window.parent.location.origin===location.origin?window.parent:window}catch(e){return window}}window.pinkyStorage={getItem:function(k){if(k===activeDialogueKey){var owner=dialogueOwner();if(typeof owner.__jyPinkyActiveDialogue==='string')return owner.__jyPinkyActiveDialogue;}return Object.prototype.hasOwnProperty.call(store,k)?store[k]:null;},setItem:function(k,v){v=String(v);if(k===activeDialogueKey)dialogueOwner().__jyPinkyActiveDialogue=v;if(store[k]===v)return;store[k]=v;persist('kv:'+k,v);},removeItem:function(k){if(k===activeDialogueKey)delete dialogueOwner().__jyPinkyActiveDialogue;delete store[k];deleteBrowser('kv:'+k);}};function getTable(t){return tables[t]||(tables[t]=[]);}var allowed={cinema_drafts:'work_id',cinema_works:'work_id',cinema_reviews:'id',cinema_my_reviews:'work_id',cinema_favorites:'work_id',lord_stories:'story_id',my_music:'id',global_album_photos:'photo_id',global_app_icons:'app_id'};function decodeSQL(sql){return sql.trim().replace(/\s+/g,' ');}var db={role:function(){return Promise.resolve({role:'MEMBER'});},query:async function(o){var s=decodeSQL(o.sql),b=o.binds||[],m=s.match(/^SELECT (.+?) FROM (\w+)(.*)$/i);if(!m)return{success:false,data:[]};var t=m[2];if(t==='app_visits')return{success:true,data:[]};if(!allowed[t])return{success:false,data:[]};var rows=getTable(t).slice(),r=m[3],f=r.match(/WHERE (\w+) = \?/i);if(f)rows=rows.filter(function(row){return row[f[1]]===b[0];});var order=r.match(/ORDER BY (\w+) (DESC|ASC)/i);if(order)rows.sort(function(x,y){return(x[order[1]]===y[order[1]]?0:x[order[1]]>y[order[1]]?1:-1)*(order[2].toUpperCase()==='DESC'?-1:1);});var l=r.match(/LIMIT (\d+)/i);if(l)rows=rows.slice(0,+l[1]);var fields=m[1].split(',').map(function(x){return x.trim().split(/\s+AS\s+/i);});return{success:true,data:rows.map(function(row){var v={};fields.forEach(function(f){v[f[1]||f[0]]=row[f[0]];});return v;})};},execute:async function(o){var s=decodeSQL(o.sql),b=o.binds||[],m=s.match(/^INSERT INTO (\w+) \(([^)]+)\)/i),t=null,old,next;if(m){t=m[1];if(t==='app_visits')return{success:true};if(!allowed[t])return{success:false};old=getTable(t);var row={};m[2].split(',').forEach(function(k,i){row[k.trim()]=b[i];});var pk=allowed[t];next=old.filter(function(x){return x[pk]!==row[pk];}).concat([row]);}else if(m=s.match(/^UPDATE (\w+) SET (.+?) WHERE (\w+) = \?$/i)){t=m[1];if(!allowed[t])return{success:false};old=getTable(t);var cols=m[2].split(',').map(function(k){return k.trim().split(/\s*=\s*/)[0];});next=old.map(function(x){if(x[m[3]]!==b[cols.length])return x;var a=Object.assign({},x);cols.forEach(function(k,i){a[k]=b[i];});return a;});}else if(m=s.match(/^DELETE FROM (\w+) WHERE (\w+) = \?$/i)){t=m[1];if(!allowed[t])return{success:false};old=getTable(t);next=old.filter(function(x){return x[m[2]]!==b[0];});}else return{success:false};tables[t]=next;var ok=await persist('db:'+t,next);return{success:ok,message:ok?'':'当前存档未确认，内容仍保留在本次会话'};}};async function textAI(o){return (await window.JYPinkyAPI.chat({messages:o.messages||[],signal:o.signal,maxTokens:o.maxTokens||2048,json:o.responseFormat?.type==='json_object'})).content;}var ai={chat:async function(o){return{content:await textAI(o)};},llmStream:async function(o){try{var text=await textAI({messages:[{role:'system',content:o.systemPrompt||'你是镜渊城故事写手。'},{role:'user',content:o.prompt||''}],signal:o.signal});if(o.signal&&o.signal.aborted)return;if(o.onText)o.onText({text:text,isFinal:true});return{content:text};}catch(e){if(o.signal&&o.signal.aborted)return;if(o.onError)o.onError({message:e.message||'AI 暂不可用'});else throw e;return null;}},skipImage:async function(o){return await window.JYPinkyAPI.draw(o);},skipMusic:async function(){return{url:''};}};function inputFile(accept,capture){return new Promise(function(resolve){var el=document.createElement('input');el.type='file';el.accept=accept;el.style.position='fixed';el.style.opacity='0';el.style.pointerEvents='none';if(capture)el.setAttribute('capture','environment');document.body.appendChild(el);var settled=false;function done(v){if(settled)return;settled=true;el.remove();resolve(v);}el.addEventListener('change',function(){done(el.files&&el.files[0]||null);});el.addEventListener('cancel',function(){done(null);});el.click();});}function remember(f){var k='pinky-input-'+ ++localid;picked[k]=f;return k;}function fileRead(f,method){return new Promise(function(resolve,reject){var r=new FileReader();r.onerror=reject;r.onload=function(){resolve(r.result);};r[method](f);});}async function saveImage(f){if(!/^image\//i.test(f.type))throw Error('请选择图片');if(f.size>20*1024*1024)throw Error('图片超过20MB，请选择较小的文件');return fileRead(f,'readAsDataURL');}window.pinkyRuntime={ai:ai,db:db,chooseImage:async function(o){if(runtime&&launch&&ver(launch.miniToolEnv&&launch.miniToolEnv.buildVersion)>=9590&&runtime.chooseMedia&&!(o.sourceType||[]).includes('camera')){var v=await runtime.chooseMedia({mediaTypes:['image'],minSelectCount:1,maxSelectCount:1,imageConfig:{maxWidth:1280,maxHeight:1280}});var f=v.tempFiles&&v.tempFiles[0];return{tempFiles:f?[{path:f.tempFilePath}]:[]};}var f=await inputFile('image/*',(o.sourceType||[]).includes('camera'));return{tempFiles:f?[{path:remember(f)}]:[]};},uploadImage:async function(o){if(picked[o.filePath])return{url:await saveImage(picked[o.filePath])};if(runtime&&runtime.saveFile){var d=await runtime.saveFile({tempFilePath:o.filePath});return{url:d.savedFilePath};}throw Error('图片未能保留');},chooseFile:async function(){var f=await inputFile('.txt,.md,.mp3,.m4a,.wav,text/plain,audio/*');return f?{filePath:remember(f),fileName:f.name}:{};},readPickedText:async function(o){var f=picked[o.filePath];if(f)return{data:await fileRead(f,'readAsText')};throw Error('请重新选择剧本文件');},uploadFile:async function(o){var f=picked[o.filePath];if(!f||!/^audio\//i.test(f.type))throw Error('请选择音频文件');if(f.size>20*1024*1024)throw Error('音频超过20MB');var url=await fileRead(f,'readAsDataURL');return{fileId:url,url:url};},previewFile:async function(o){var box=document.createElement('div');box.className='pinky-player';var a=document.createElement('audio');a.controls=true;a.autoplay=true;a.src=o.fileId;var close=document.createElement('button');close.textContent='关闭';close.addEventListener('click',function(){a.pause();box.remove();});box.append(a,close);document.body.append(box);},previewIllustration:function(o){var mask=document.createElement('div');mask.style.cssText='position:fixed;inset:0;background:#080b1aee;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:999999;gap:15px;padding:12px;';var im=document.createElement('img');im.src=o.filePath;im.style.cssText='max-height:82vh;max-width:100%;object-fit:contain;';var info=document.createElement('div');info.textContent='可使用系统截图保留此图';info.style.color='white';var close=document.createElement('button');close.textContent='关闭预览';close.addEventListener('click',function(){mask.remove();});mask.append(im,info,close);document.body.append(mask);},vibrate:function(o){if(!runtime)return;if(o.mode==='long'&&runtime.vibrateLong)return runtime.vibrateLong();if(runtime.vibrateShort)return runtime.vibrateShort({type:o.intensity==='heavy'?'heavy':o.intensity==='medium'?'medium':'light'});},data:{},_getArtifactId:function(){return'pinky-xhs-text-v1';},_getArtifactVersion:function(){return'1.0.0';}};async function init(){try{await window.JYPinkyAPI?.ready;await openBrowserStore();canSave=true;for(var item of await readBrowserRecords()){var short=item[0],v=item[1];if(short.indexOf('kv:')===0&&typeof v==='string')store[short.slice(3)]=v;if(short.indexOf('db:')===0&&Array.isArray(v))tables[short.slice(3)]=v;}}catch(e){writesDisabled=true;warning('无法读取本机存档，请先导出作品');}/* Keep the original creator-supplied BGM in the local collection, without overwriting custom music. */
try{
 var bgmId='pinky-island-bgm-v1',bgmUrl='./assets/pinky-island-bgm.mp3',bgmName='水母星海',savedMusic=[];
 try{savedMusic=JSON.parse(store['pinkyshell-my-music']||'[]');if(!Array.isArray(savedMusic))savedMusic=[];}catch(e){savedMusic=[];}
 var musicRows=getTable('my_music'),oldRow=musicRows.find(function(x){return x.id===bgmId;}),oldSaved=savedMusic.find(function(x){return x&&x.id===bgmId;});
 var otherAuto=musicRows.some(function(x){return x.id!==bgmId&&x.auto_play===1&&x.url;})||savedMusic.some(function(x){return x&&x.id!==bgmId&&x.autoPlay&&x.url;});
 var bgmAuto=!otherAuto&&(oldRow?oldRow.auto_play===1:oldSaved?oldSaved.autoPlay===true:true);
 var newRow=Object.assign({},oldRow||{created_at:Date.now()},{id:bgmId,name:bgmName,source:'gen',url:bgmUrl,file_id:'',file_name:'',auto_play:bgmAuto?1:0});
 var newSaved=Object.assign({},oldSaved||{createdAt:new Date(newRow.created_at).toISOString()},{id:bgmId,name:bgmName,source:'gen',url:bgmUrl,autoPlay:bgmAuto});
 var nextRows=musicRows.filter(function(x){return x.id!==bgmId;}).concat([newRow]),nextSaved=savedMusic.filter(function(x){return x&&x.id!==bgmId;}).concat([newSaved]);
 if(JSON.stringify(musicRows)!==JSON.stringify(nextRows)){tables.my_music=nextRows;if(canSave&&!writesDisabled)await persist('db:my_music',nextRows);}
 var nextJSON=JSON.stringify(nextSaved);
 if(store['pinkyshell-my-music']!==nextJSON){store['pinkyshell-my-music']=nextJSON;if(canSave&&!writesDisabled)await persist('kv:pinkyshell-my-music',nextJSON);}
}catch(e){console.warn('背景音乐初始化失败',e);}
var script=document.createElement('script');script.src='./assets/app-v106.js?v=311';script.onerror=function(){document.getElementById('root').textContent='梦境岛加载失败，请退出后重试。';};document.body.appendChild(script);}init();})();
/* Main-site theatre: portable public editions, local PDF archive. No API calls. */
(function(){
"use strict";
const original=window.pinkyExport;
if(!original)return;
const txt=v=>typeof v==="string"?v:"";
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join("");
const normalize=o=>({workId:txt(o.workId)||"dsw-"+uid(),title:txt(o.title).trim()||"未命名剧本",authorName:txt(o.authorName||o.author),acts:Array.isArray(o.acts)&&o.acts.length?o.acts.map(a=>({title:txt(a.title),text:txt(a.text),image:txt(a.image)})):[{title:"",text:txt(o.raw||o.article),image:""}]});
const safeName=s=>s.replace(/[\\/:*?"<>|\x00-\x1f]/g,"_").slice(0,100)||"粉贝壳剧本";
const exportedImageBlobs=new Map();
async function imageBlob(src){
 if(!src)return null;
 if(exportedImageBlobs.has(src))return exportedImageBlobs.get(src);
 if(src.startsWith("data:")){const m=src.match(/^data:(image\/(?:jpeg|jpg|png|gif|webp|avif|bmp|apng));base64,([\s\S]+)$/i);if(!m)throw Error("插图格式无法导出");return new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]})}
 const u=new URL(src,location.href);
 if(!["data:","blob:"].includes(u.protocol)&&u.origin!==location.origin)throw Error("插图不在本机，请先保存并重新上传");
 const res=await fetch(src);
 if(!res.ok)throw Error("插图读取失败");
 const b=await res.blob();
 if(!/^image\/(jpeg|jpg|png|gif|webp|avif|bmp|apng)$/i.test(b.type)||!b.size)throw Error("插图格式无法导出");
 return b;
}
async function shell(works){
 const d={edition:"PinkyShell/1",name:works.length===1?works[0].title:"粉贝壳剧本合集",user:null,works:[],assets:[]},parts=[];
 const seen=new Map();
 for(const source of works){
  const o=normalize(source),work={id:uid(),title:o.title,authorName:o.authorName,acts:[]};
  for(const a of o.acts){
   let image="";
   if(a.image){if(seen.has(a.image))image=seen.get(a.image);else{const b=await imageBlob(a.image);image=uid();seen.set(a.image,image);d.assets.push([image,b.size,b.type]);parts.push(b)}}
   work.acts.push({title:a.title,text:a.text,image});
  }
  d.works.push(work);
 }
 const header=new TextEncoder().encode(JSON.stringify(d));
 return new Blob(["JYS1",String(header.length).padStart(12,"0"),header,...parts],{type:"application/octet-stream"});
}
async function decodeShell(file){
 const head=await file.slice(0,16).text();
 const check=v=>{if(!v)throw Error("剧本文件不完整或格式不正确")};
 check(/^JYS1\d{12}$/.test(head));let pos=16+Number(head.slice(4));check(pos<=file.size&&pos<=64000000);
 const d=JSON.parse(await file.slice(16,pos).text());check(d.edition==="PinkyShell/1"&&d.user===null&&Array.isArray(d.works)&&Array.isArray(d.assets)&&d.works.length>0);
 const images=new Map(),ids=new Set(),valid=id=>/^[a-f0-9]{32}$/.test(id);
 for(const [id,n,type] of d.assets){check(valid(id)&&!images.has(id)&&Number.isSafeInteger(n)&&n>0&&pos+n<=file.size&&/^image\/(jpeg|jpg|png|gif|webp|avif|bmp|apng)$/i.test(type));images.set(id,file.slice(pos,pos+n,type));pos+=n}
 check(pos===file.size);
 for(const w of d.works){check(valid(w.id)&&!ids.has(w.id)&&typeof w.title==="string"&&typeof w.authorName==="string"&&Array.isArray(w.acts)&&w.acts.length);ids.add(w.id);for(const a of w.acts)check(typeof a.title==="string"&&typeof a.text==="string"&&(a.image===""||images.has(a.image)))}
 return {works:d.works,images};
}
const bluePublishPDF=(()=>{
// A4, points. Each font bank embeds only used outlines with a Unicode map.
const W=595.28,H=841.89,M=54,L=W-2*M
const num=x=>+x.toFixed(3)
const hex=x=>x.toString(16).padStart(2,'0')
const unicode=s=>s.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')
async function outlines(group){
 const r=await fetch(new URL('../assets/pdf-font/'+group+'.bin',document.baseURI))
 if(!r.ok)throw Error('请检查 PDF 字体资源')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
}
async function jpeg(blob){
 const url=URL.createObjectURL(blob),img=new Image(),c=document.createElement('canvas')
 try{
  img.src=url;await img.decode()
  const scale=Math.min(1,2600/Math.max(img.naturalWidth,img.naturalHeight))
  c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const g=c.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height)
  const data=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.94))
  if(!data)throw Error('图片转换失败')
  return [data,c.width,c.height]
 }finally{URL.revokeObjectURL(url);c.width=c.height=0}
}
function symbol(ch){
 const c=document.createElement('canvas');c.width=c.height=72
 const g=c.getContext('2d');g.font='58px sans-serif';g.fillText(ch,3,56)
 const pixels=g.getImageData(0,0,72,72).data
 let path=''
 for(let y=0;y<72;y++)for(let x=0;x<72;x++){
  if(pixels[4*(72*y+x)+3]<85)continue
  let a=x
  while(x<71&&pixels[4*(72*y+x+1)+3]>=85)x++
  path+=a*14+' '+(55-y)*14+' '+(x-a+1)*14+' 14 re '
 }
 return [1000,path]
}
function writer(){
 const objects=[null,null,null]
 const add=x=>objects.push(x)-1
 function stream(data,attrs=''){
  const blob=new Blob([data])
  return add(new Blob(['<< /Length '+blob.size+' '+attrs+' >>\nstream\n',blob,'\nendstream']))
 }
 function finish(pages,title){
  objects[1]='<< /Type /Catalog /Pages 2 0 R >>'
  objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(n=>n+' 0 R').join(' ')+'] >>'
  const info=add('<< /Title <FEFF'+unicode(title)+'> /Creator (PinkyShell) >>')
  const chunks=['%PDF-1.7\n'],offsets=['0000000000 65535 f \n']
  let size=chunks[0].length
  for(let i=1;i<objects.length;i++){
   const b=new Blob([i+' 0 obj\n',objects[i],'\nendobj\n'])
   offsets.push(String(size).padStart(10,'0')+' 00000 n \n');chunks.push(b);size+=b.size
  }
  chunks.push('xref\n0 '+objects.length+'\n',...offsets,'trailer\n<< /Size '+objects.length+' /Root 1 0 R /Info '+info+' 0 R >>\nstartxref\n'+size+'\n%%EOF\n')
  return new Blob(chunks,{type:'application/pdf'})
 }
 return {add,stream,finish}
}
function embedFont(bank,{add,stream}){
 const refs=[],widths=[],names=[],maps=[]
 bank.forEach(({ch,id,glyph:[width,path]})=>{
  names.push('/g'+id);widths.push(width)
  refs.push('/g'+id+' '+stream(width+' 0 d0\n'+path+'\nf')+' 0 R')
  maps.push('<'+hex(id)+'> <'+unicode(ch)+'>')
 })
 const cmap=stream('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /BlueUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n'+maps.length+' beginbfchar\n'+maps.join('\n')+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend end')
 return add('<< /Type /Font /Subtype /Type3 /FontBBox [-1100 -500 2100 1600] /FontMatrix [.001 0 0 .001 0 0] /Resources << >> /CharProcs << '+refs.join(' ')+' >> /Encoding << /Type /Encoding /Differences [1 '+names.join(' ')+'] >> /FirstChar 1 /LastChar '+bank.length+' /Widths ['+widths.join(' ')+'] /ToUnicode '+cmap+' 0 R >>')
}
async function publishPDF({name,k,list,volume},get,draw,progress=()=>{},edition={mode:'city'}){
 // 仅排序 PDF 副本；同日保持原顺序，未填日期放最后。
 const day=w=>String(w.date||'').slice(0,10)||'9999-12-31'
 if(list.length>1)list=list.slice().sort((a,b)=>day(a).localeCompare(day(b)))
 const pdf=writer(),glyphs=new Map(),banks=[],pages=[]
 const blue='.035 .18 .34',ink='.105 .15 .22',muted='.29 .37 .47'
 const clean=s=>String(s||'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/[\x00-\x09\x0b-\x1f\ufe0f]/g,'')
 const videoLabel='视频页（静帧，请在活书中播放）',videoUnavailable='视频页（此设备无法提取静帧，请在活书中播放）'
 const wanted=new Set('0123456789 ·未题作品'+videoLabel+videoUnavailable)
 const toc=volume?list.map((w,i)=>(i+1)+'. '+(w.title||w.name||'未题作品')):[]
 if(volume)for(const s of [name,volume.desc,'目录',...toc])
  for(const ch of clean(s))if(ch!=='\n')wanted.add(ch)
 const footer=edition.mode==='clean'?[]:edition.mode==='custom'
  ?[edition.first,edition.second].map(s=>clean(s).replace(/\n/g,' ').trim()).filter(Boolean)
  :['Gini深海都市 · 镜渊城','Published with blueishell']
 for(const s of footer)for(const ch of s)wanted.add(ch)
 for(const w of list){
  for(const s of [w.title||w.name,w.author,w.date,w.desc,w.text,...(w.pages||[]).flatMap(p=>[p.caption,w.storyMode===true?p.story:''])])
   for(const ch of clean(s))if(ch!=='\n')wanted.add(ch)
 }
 const use=data=>{
  for(const ch of wanted)if(data[ch]){
   const n=Math.floor(glyphs.size/100),bank=banks[n]??=[]
   const item={ch,id:bank.length+1,n,glyph:data[ch]}
   bank.push(item);glyphs.set(ch,item);wanted.delete(ch)
  }
 }
 use(await outlines('common'))
 for(const group of new Set([...wanted].map(c=>c.codePointAt(0)>>11))){
  if([0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,26,31].includes(group))use(await outlines(group))
 }
 for(const ch of wanted)use({[ch]:symbol(ch)})
 const fonts=pdf.add('<< '+banks.map((b,i)=>'/F'+i+' '+embedFont(b,pdf)+' 0 R').join(' ')+' >>')
 let y,ops,photos
 const width=(s,size)=>[...s].reduce((n,ch)=>n+glyphs.get(ch).glyph[0]*size/1000,0)
 function line(s,x,top,size,color){
  if(!s)return
  let prev=-1,cmd='BT '+color+' rg '+num(x)+' '+num(H-top-size)+' Td '
  for(const ch of s){
   const {n,id}=glyphs.get(ch)
   if(n!==prev){cmd+=(prev<0?'':'> Tj ')+'/F'+n+' '+size+' Tf <';prev=n}
   cmd+=hex(id)
  }
  ops.push(cmd+'> Tj ET')
 }
 let unnumbered=false
 function flush(){
  if(!ops)return
  const number=String(pages.length+1-(volume?.cover?1:0))
  if(!unnumbered){
  line(number,(W-width(number,10))/2,H-36,10,muted)
  footer.forEach((s,i)=>{
   const size=Math.min(7,(W/2-M-30)/width(s,1))
   line(s,M,H-34-(footer.length-1)*4.5+9*i,size,'.405 .495 .585')
  })
  }
  pages.push(pdf.add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font '+fonts+' 0 R /XObject << '+photos.join(' ')+' >> >> /Contents '+pdf.stream(ops.join('\n'))+' 0 R >>'))
  ops=null
 }
 function page(){flush();ops=[];photos=[];y=M}
 function text(s,size=13,leading=21,color=ink){
  for(const para of clean(s).split('\n')){
   if(!para){y+=leading*.65;continue}
   const chars=[...para]
   for(let a=0;a<chars.length;){
    let b=a,total=0
    while(b<chars.length&&(total+=width(chars[b],size))<=L)b++
    if(b<chars.length){
     let j=b
     while(j>a&&/[a-zA-Z0-9]/.test(chars[j-1])&&/[a-zA-Z0-9]/.test(chars[j]))j--
     if(j>a)b=j
     while(b>a+1&&(/[《「（【“‘〈]/.test(chars[b-1])||/[，。、；：！？）》」】”’〉…,.!?;:]/.test(chars[b])))b--
    }
    if(y+leading>H-M)page()
    line(chars.slice(a,b).join(''),M,y,size,color);y+=leading;a=b
   }
  }
 }
 async function picture(blob,full=false,caption='',storyMode=false){
  const [data,w,h]=await jpeg(blob)
  const reserve=storyMode?180:caption?36:0
  let scale=Math.min(L/w,(H-M*2-reserve)/h)
  if(full&&y>M)page()
  if(y+h*scale+reserve>H-M){
   const fit=(H-M-y-reserve)/h
   if(fit>=scale*.78)scale=fit
   else page()
  }
  if(full)y=storyMode?M:(H-h*scale-reserve)/2
  const id=pdf.stream(data,'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode')
  photos.push('/I'+id+' '+id+' 0 R')
  ops.push('q '+num(w*scale)+' 0 0 '+num(h*scale)+' '+num((W-w*scale)/2)+' '+num(H-y-h*scale)+' cm /I'+id+' Do Q')
  y+=h*scale+10
  if(caption)text(caption,11,17,muted)
 }
 async function asset(id){
  const b=await get(id)
  if(!b?.size)throw Error('缺少图片，请检查作品资源')
  return b
 }
 if(volume){
  if(volume.cover){
   page();unnumbered=true
   await picture(await asset(volume.cover),true)
   flush();unnumbered=false
  }
  page();text(name,22,32,blue);y+=16
  if(volume.desc?.trim()){text(volume.desc);y+=18}
  if(y+52>H-M)page()
  text('目录',17,28,blue)
  for(const title of toc){text(title);y+=5}
  flush()
 }
 for(const [i,w] of list.entries()){
  progress('正在排版 '+(i+1)+' / '+list.length)
  page()
  text(w.title||w.name||'未题作品',22,32,blue)
  y+=6;text([w.author,w.date].filter(Boolean).join(' · '),11,17,muted)
  ops.push('.76 .82 .88 RG .6 w 54 '+num(H-y-6)+' m 541 '+num(H-y-6)+' l S')
  y+=22
  const images=k===1?w.pages.map(p=>p.image):w.images||[]
  let coverIndex=-1
  if(w.cover){
   const cover=await asset(w.cover)
   let coverBytes
   for(const [j,id] of images.entries()){
    if(id===w.cover){coverIndex=j;break}
    const b=await asset(id)
    if(b.size!==cover.size)continue
    const bytes=new Uint8Array(await b.arrayBuffer())
    coverBytes??=new Uint8Array(await cover.arrayBuffer())
    if(coverBytes.every((v,i)=>v===bytes[i])){coverIndex=j;break}
   }
   // 漫画保留完整页序和标注；文章优先在篇首排印封面。
   if(k!==1||coverIndex<0)await picture(cover)
  }
  if(w.desc){text(w.desc,12,20,muted);y+=10}
  if(k===1){
   for(const p of w.pages){
    const blob=p.image?await asset(p.image):null
    const narrative=w.storyMode===true&&typeof p.story==='string'?p.story:''
    if(p.media==='video'){
     let frame
     try{frame=await SeaArchive.videoFrame(blob)}catch{}
     const caption=[frame?videoLabel:videoUnavailable,p.caption].filter(Boolean).join('\n')
     if(frame)await picture(frame,true,caption,!!narrative)
     else{if(y>M)page();text(caption);if(!narrative)y=H-M}
    }else if(blob)await picture(blob,true,p.caption,!!narrative)
    else{if(y>M)page();if(p.caption)text(p.caption,11,17,muted)}
    if(narrative){y+=8;text(narrative,13,22,ink)}
   }
  }else{
   const body=w.text||''
   let pos=0
   const anchors=images.map((id,j)=>({id,at:Number.isInteger(w.imageOffsets?.[j])?Math.max(0,Math.min(body.length,w.imageOffsets[j])):body.length}))
   for(const {id,at} of anchors.filter((_,j)=>j!==coverIndex).sort((a,b)=>a.at-b.at)){
    if(at>pos)text(body.slice(pos,at))
    await picture(await asset(id));pos=at
   }
   if(pos<body.length)text(body.slice(pos))
   for(const p of w.pages||[]){
    const c=document.createElement('canvas')
    await draw(c,p,-1)
    const b=await new Promise(ok=>c.toBlob(ok))
    c.width=c.height=0
    if(!b)throw Error('手账页面生成失败')
    await picture(b,true)
   }
  }
  flush()
 }
 return pdf.finish(pages,name)
}

return publishPDF;})();
async function pdf(works,progress){
 const blobs=new Map(),list=[];for(const source of works){const w=normalize(source),pages=[];for(const act of w.acts){let id='';if(act.image){id=uid();blobs.set(id,await imageBlob(act.image))}pages.push({image:id,caption:act.title,story:act.text})}list.push({title:w.title,name:w.title,author:w.authorName,date:'',storyMode:true,pages,cover:'',desc:''})}
 return bluePublishPDF({name:works.length===1?list[0].title:'粉贝壳剧本合集',k:1,list},id=>blobs.get(id),null,progress,{mode:'custom',first:'Gini深海都市 · 镜渊城',second:'Published with PinkyShell'});
}
function btn(label,onClick){const b=document.createElement("button");b.className="pinky-export-btn";b.type="button";b.textContent=label;b.onclick=onClick;return b}
function row(works,panel){
 const box=document.createElement("div");box.className="pinky-export-actions jy-theater-export-row";const state=document.createElement("p");state.className="pinky-export-status";state.textContent=".shell 用于公开上大屏幕；PDF 用于本机存档。导出不会自动公开。";
 const link=document.createElement("a");link.className="pinky-export-btn";link.hidden=true;let oldUrl;
 function ready(b,ext){if(oldUrl)URL.revokeObjectURL(oldUrl);oldUrl=URL.createObjectURL(b);link.href=oldUrl;link.download=safeName(works().length===1?normalize(works()[0]).title:"粉贝壳剧本合集")+ext;link.textContent="下载 "+ext;link.hidden=false;state.textContent="文件已准备好，请点击下载。"}
 let busy=false;const run=async(ext)=>{if(busy)return;const list=works().map(normalize);if(!list.length){state.textContent="请选择至少一部剧本";return}busy=true;link.hidden=true;buttons.forEach(b=>b.disabled=true);state.textContent="正在整理，请稍候…";try{ready(ext===".shell"?await shell(list):await pdf(list,s=>state.textContent=s),ext)}catch(e){state.textContent=e?.message||"导出失败，原稿未改变"}finally{busy=false;buttons.forEach(b=>b.disabled=false)}};
 const buttons=[btn("导出 .shell",()=>run(".shell")),btn("导出 PDF",()=>run(".pdf"))];box.append(...buttons,link);const tabs=panel.querySelector(".pinky-export-tabs");if(tabs){panel.insertBefore(box,tabs);panel.insertBefore(state,tabs)}else panel.append(box,state);
 const observer=new MutationObserver(()=>{if(!panel.isConnected){if(oldUrl)URL.revokeObjectURL(oldUrl);observer.disconnect()}});observer.observe(document.body,{childList:true,subtree:true});
}
function open(o){original.open(o);const panel=document.querySelector("#pinky-export-overlay .pinky-export-panel");if(panel){const tip=panel.querySelectorAll(".pinky-export-tip");if(tip[1])tip[1].remove();const status=panel.querySelector(".pinky-export-status");if(status)status.textContent="可复制文本或下载 TXT；以下可导出完整剧本文件。";row(()=>[o],panel)}}
function openAll(works){
 document.getElementById("pinky-export-overlay")?.remove();
 const overlay=document.createElement("div");overlay.id="pinky-export-overlay";overlay.className="pinky-export-overlay";overlay.setAttribute("role","dialog");
 const panel=document.createElement("div");panel.className="pinky-export-panel";const head=document.createElement("div");head.className="pinky-export-head";const h=document.createElement("h2");h.textContent="导出剧本";head.append(h,btn("关闭",()=>overlay.remove()));panel.append(head);
 const list=works.map(w=>({w,check:document.createElement("input")}));for(const entry of list){const label=document.createElement("label");label.className="jy-theater-export-item";entry.check.type="checkbox";entry.check.checked=true;label.append(entry.check,document.createTextNode(normalize(entry.w).title+" · "+(entry.w.exportStatus||"剧本")));panel.append(label)}
 if(!list.length){const p=document.createElement("p");p.textContent="还没有可导出的剧本";panel.append(p)}
 overlay.append(panel);document.body.append(overlay);row(()=>list.filter(x=>x.check.checked).map(x=>x.w),panel);
}
const publicRoot=new URL("./public-theater/",location.href);
function publicURL(path,ext){if(typeof path!=="string"||!new RegExp("^[a-zA-Z0-9_-]+\\."+ext+"$").test(path))throw Error("公开剧目路径无效");return new URL(path,publicRoot).href}
async function catalog(){
 try{const res=await fetch(new URL("index.json",publicRoot),{cache:"no-cache"});if(!res.ok)return[];const d=await res.json();if(d.version!==1||!Array.isArray(d.works))return[];return d.works.filter(w=>/^[a-f0-9]{32}$/.test(w.id)&&typeof w.title==="string"&&typeof w.authorName==="string"&&Number.isSafeInteger(w.actCount)&&w.actCount>0&&w.actCount<1000).map(w=>({workId:"public-"+w.id,title:w.title,authorName:w.authorName,coverImage:w.cover?publicURL(w.cover,"(?:jpg|png|webp)"):"",acts:Array.from({length:w.actCount},()=>({})),publicFile:publicURL(w.file,"shell"),publicId:w.id}))}catch(e){console.warn("公开剧目目录未加载",e);return[]}
}
async function publicWork(row){
 const res=await fetch(row.publicFile);if(!res.ok)throw Error("公开剧目暂时无法加载");
 const d=await decodeShell(await res.blob()),w=d.works.find(x=>x.id===row.publicId);if(!w)throw Error("剧目文件与目录不一致");
 const urls=new Map();const acts=w.acts.map(a=>{let image="";if(a.image){if(!urls.has(a.image)){const blob=d.images.get(a.image),url=URL.createObjectURL(blob);urls.set(a.image,url);exportedImageBlobs.set(url,blob)}image=urls.get(a.image)}return {...a,image}});
 return {...row,acts,coverImage:row.coverImage||acts[0]?.image||"",release:()=>urls.forEach(url=>{exportedImageBlobs.delete(url);URL.revokeObjectURL(url)})}
}
window.pinkyExport={...original,open,openAll,shell,pdf,decodeShell,catalog,publicWork};
})();
