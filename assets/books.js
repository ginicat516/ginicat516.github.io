// Two phone routes, one isolated, disposable workspace.
const SeaBooks=(()=>{
 const A=SeaArchive
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 document.body.append(host)
 root.innerHTML='<link rel="stylesheet" href="editor.css?v=47"><link rel="stylesheet" href="books.css?v=281-story"><link rel="stylesheet" href="reading.css?v=34"><link rel="stylesheet" href="ocean.css?v=95"><dialog class="seaWorkspace" aria-label="文化作品集与作品管理"></dialog>'
 const d=root.querySelector('dialog'),q=s=>d.querySelector(s)
 const art=`<svg class="art" viewBox="0 0 300 165" aria-hidden="true">
 <defs><linearGradient id="leaf" x2=".4" y2="1"><stop stop-color="#b5ffff"/><stop offset=".45" stop-color="#698bff"/><stop offset="1" stop-color="#152e78"/></linearGradient>
 <g id="half"><path d="M150 134Q110 111 37 131L54 69Q109 47 150 93Z" fill="#183972" stroke="#ffdcaa" stroke-width="2"/>
 <path d="M150 130Q124 101 44 122L62 58Q115 53 150 90Z" fill="url(#leaf)" stroke="#dbffff"/>
 <path d="M150 130Q123 94 54 112L79 48Q125 53 150 90Z" fill="url(#leaf)" stroke="#c7faff"/>
 <path d="M150 130Q120 85 71 99L98 40Q144 69 150 90Z" fill="url(#leaf)" stroke="white"/>
 <path d="M82 20l2 8 7 2-7 2-2 8-2-8-7-2 7-2Z" fill="#ffdf9d"/></g></defs>
 <ellipse cx="150" cy="137" rx="121" ry="11" fill="none" stroke="#77cdff77"/>
 <use href="#half"/><use href="#half" transform="translate(300)scale(-1 1)"/>
 <g stroke="#e7ffff" fill="url(#leaf)"><path d="M150 5L175 40 150 91 125 40Z"/><path d="M150 5L139 40 150 91 161 40Z"/><path d="M125 40H175"/></g></svg>`
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
 let c,admin,tab,filter,edit,files,busy=false,urls=[],epoch=0,events=[],timer,reader
 const vol=id=>c.volumes.find(v=>v.id===id)
 const copy=()=>structuredClone(c)
 function note(msg){
  q('.notice')?.remove();clearTimeout(timer)
  const n=document.createElement('div');n.className='notice';n.role='status';n.textContent=msg;d.append(n)
  timer=setTimeout(()=>n.remove(),3500)
 }
 async function task(fn){
  if(busy)return
  busy=true;d.setAttribute("aria-busy","true");if(q("main"))q("main").inert=true
  try{await fn()}catch(e){note(e.name==='QuotaExceededError'?'设备空间不足，请先备份并释放空间。':e.message||'操作未完成，请检查本机存储。')}
  finally{busy=false;d.removeAttribute("aria-busy");if(q("main"))q("main").inert=false}
 }
 let storyFitObserver=null,storyFitFrame=0
 function clear(){
  storyFitObserver?.disconnect();storyFitObserver=null;cancelAnimationFrame(storyFitFrame);storyFitFrame=0
  observer?.disconnect();observer=null
  for(const v of d.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}
  epoch++;urls.forEach(url=>URL.revokeObjectURL(url));urls=[];events=[];reader=null
 }
 function action(fn){return events.push(fn)-1}
 const btn=(label,fn,cls='',off=false)=>`<button type="button" class="${cls}" data-act="${action(fn)}" ${off?'disabled':''}>${esc(label)}</button>`
 const pick=(label,fn,multi=false,backup=false,media='image/*')=>`<label class="pick">${label}<input type="file" data-file="${action(fn)}" accept="${backup?'.jyb,application/octet-stream':media}" ${multi?'multiple':''}></label>`
 d.onclick=e=>{const b=e.target.closest('[data-act]');if(b)task(events[b.dataset.act])}
 d.onchange=e=>{
  const el=e.target
  if(el.dataset.file!=null&&el.files.length){const list=Array.from(el.files);el.value='';task(()=>events[el.dataset.file](list))}
 }
 const img=(id,loading="lazy")=>`<img data-img="${id}" alt="" loading="${loading}">`
 const isVideo=p=>p.media==='video'
 const mediaTypes='image/*,video/*,.mov,.mp4,.m4v,.webm'
 const videoTag=()=>'<video controls playsinline preload="metadata" aria-label="漫画视频页"></video>'
 async function loadVideo(el,p,remoteURL,onFailure=()=>{},firstFrame=false){
  const gen=epoch
  const failed=()=>{if(el.isConnected&&gen===epoch){const m=document.createElement('p');m.className='videoFailure';m.textContent='视频暂无法播放，可尝试转为 H.264 MP4。';el.replaceWith(m);onFailure()}}
  el.onerror=failed
  try{
   if(remoteURL){el.src=firstFrame?remoteURL.split('#')[0]+'#t=0.001':remoteURL;return}
   const blob=files?.get(p.image)||await A.image(p.image)
   if(gen!==epoch||!el.isConnected)return
   if(!blob)throw Error()
   const url=URL.createObjectURL(blob);urls.push(url);el.src=firstFrame?url+'#t=0.001':url
  }catch{failed()}
 }
 const cover=(o,mini=false)=>`<div class="cover ${mini?'mini':''}">${o.cover?img(o.cover):art}</div>`
 function fallback(){const t=document.createElement('template');t.innerHTML=art;return t.content}
 function show(html,scroll=0){
  d.innerHTML=html;d.scrollTop=scroll
  const gen=epoch
  d.querySelectorAll('img[data-img]').forEach(async el=>{
   const id=el.dataset.img
   if(themed&&!localMode&&id.startsWith('http')){
    Online.picture(el,id);return
   }
   try{
    const blob=themed&&!el.dataset.local?files.get(id):el.dataset.local?await api().get(id):files?.get(id)||await A.image(id)
    if(gen!==epoch||el.hasAttribute('data-front')&&el.hasAttribute('src'))return
    if(!blob)throw Error('missing cover')
    el.onerror=()=>{if(el.closest('.rail,.lines,.flow'))el.replaceWith(fallback());else if(el.classList.contains('storyPic'))el.remove()}
    const url=URL.createObjectURL(blob);urls.push(url);el.src=url
   }catch{if(gen!==epoch)return;if(el.closest('.rail,.lines,.flow'))el.replaceWith(fallback());else if(el.classList.contains('storyPic'))el.remove();else note('图片读取失败，请检查备份。')}
  })
 }
 let initial
 async function leaveEditor(){
  if(!edit||JSON.stringify(edit)===initial)return true
  return ask('放弃未保存的修改并返回？','放弃并返回','继续编辑')
 }
 let suspended,localReturn
 function comicVolumes(){
  suspended={edit,files,initial,tab,scroll:d.scrollTop}
  edit=files=null;tab='volumes';manage()
 }
 function resumeComic(){
  const saved=suspended
  suspended=null
  ;({edit,files,initial,tab}=saved)
  if(edit.volume&&!vol(edit.volume)){edit.volume='';edit.published=false}
  editor(saved.scroll)
 }
 function editorVolumes(k,draft,done){
  const previous=kind
  localReturn=(...args)=>{kind=previous;done(...args)}
  kind=k;d.showModal();localShelf(draft)
 }
 function finishLocal(...args){
  const finish=localReturn
  localReturn=null
  switchTo(()=>finish(...args))
 }
 async function close(){
  if(!await leaveEditor())return
  if(suspended)return resumeComic()
  if(localReturn)return finishLocal()
  if(themed)Online.resetCard()

  clear();edit=files=c=null;d.close();d.replaceChildren()
  await Culture.close()
 }
 // A native file input emits a bubbling "cancel" when the chooser is dismissed.
 // It is not a request to close this dialog. Editing exits only through visible buttons.
 d.oncancel=e=>{
  if(e.target!==d){e.stopPropagation();return}
  e.preventDefault()
  if(!busy&&!edit&&!suspended)close()
 }
 const top=(title,sub,back,where)=>`<main><header>${back?btn('‹ '+where,back):'<span class="brand">blueishell</span>'}${btn(suspended?'返回漫画':'返回手机 ×',close)}</header>
 <div class="hero"><div class="kicker">${sub}</div><h1>${esc(title)}</h1></div>`
 const blank=(a,b)=>`<div class="empty">${art}<h3>${a}</h3><p>${b}</p></div>`
 const api=()=>Culture.directory
 const kinds=['全部作品','漫画活书','文字日记','自由手账','深海 Skill']
 let volumeName=null,kind=0
 function switchTo(fn){
  clear();d.close();d.replaceChildren()
  return fn()
 }
 function volumeCard(v,status,open,editCard,comic=false){
  const image=comic?cover(v,true):'<div class="cover mini">'+(v.cover?'<img loading="lazy" alt="" data-local="1" data-img="'+esc(v.cover)+'">':art)+'</div>'
  return '<article class="panel volumeCard"><button class="volumeOpen" data-act="'+action(open)+'">'+image+'<span><strong>'+esc(v.name)+'</strong><small>'+esc(status)+'</small></span></button>'+btn('编辑',editCard)+'</article>'
 }
 function localShelf(draft){
  const names=api().volumes(kind)
  if(!names.length)return bindLocal('',draft)
  clear()
  const works=api().works().filter(w=>medium(w)===kind)
  let html=directoryHeader(kinds[kind]+' · 编卷')+'<div class="tools">'+btn('返回',()=>finishLocal())+btn('＋ 新建卷册',()=>bindLocal('',draft),'primary')+'</div>'
  for(const name of names){
   const v={name,...api().volumeInfo(kind,name)},members=works.filter(w=>w.volumeName===name)
   const editCard=()=>bindLocal(name,draft)
   html+=volumeCard(v,members.length+' 篇',()=>{
    clear()
    show(directoryHeader(name,btn('返回卷册',()=>localShelf(draft)))+volumeIntro(v,true)+'<div class="panel volumeIntro">'+(members.map(w=>'<div>'+esc(w.title||'未题作品')+'</div>').join('')||'本卷暂无作品')+'</div>'+btn('编辑',editCard)+'</main>')
   },editCard)
  }
  show(html+'</main>')
 }
 function volumePanel(v,items,id,upload,remove,local=false){
  const options=items.map(o=>'<option value="'+esc(o.id)+'" '+(o.id===id?'selected':'')+'>'+esc(o.name)+'</option>').join('')
  return '<div class="panel volumePanel"><div class="fields">'+
   '<label class="wide">卷册选择<select data-pick-volume><option value="">＋ 新建卷册</option>'+options+'</select></label>'+
   '<label class="wide">卷名<input '+(local?'data-name maxlength="100"':'data-key="name"')+' placeholder="输入卷名" value="'+esc(v.name)+'"></label>'+
   '<div class="wide frontBlock">卷首封面图<img alt="卷首封面预览" data-front '+(local?'data-local="1" ':'')+(v.cover?'data-img="'+esc(v.cover)+'"':'hidden')+'>'+
   '<div class="row">'+pick(v.cover?'更换封面':'上传封面',upload)+'<button type="button" data-remove-front '+(local?'':'data-act="'+action(remove)+'"')+(v.cover?'':' hidden')+'>删除封面</button></div></div>'+
   '<label class="wide">卷目说明<textarea '+(local?'data-intro':'data-key="desc"')+' rows="4">'+esc(v.desc)+'</textarea></label></div>'
 }
 function volumeButtons(back,save){
  return '<div class="row actions volumeButtons">'+btn('返回',back)+btn('保存卷册',save,'primary')+'</div></main>'
 }
 function volumeIntro(v,local=false){
  if(!v?.cover&&!v?.desc)return ''
  return '<section class="panel volumeIntro">'+(v.cover?'<img alt="卷首封面" '+(local?'data-local="1" ':'')+'data-img="'+esc(v.cover)+'">':'')+'<div>'+esc(v.desc)+'</div></section>'
 }
 function bindLocal(oldName,draft){
  clear()
  const info={cover:'',desc:'',...api().volumeInfo(kind,oldName)}
  const preview=()=>{const el=q('[data-front]');el.hidden=!info.cover&&!info.file
   if(info.file){const url=URL.createObjectURL(info.file);urls.push(url);el.src=url}
   q('[data-remove-front]').hidden=el.hidden
   q('.frontBlock .pick').firstChild.nodeValue=el.hidden?'上传封面':'更换封面'
  }
  const names=api().volumes(kind),saved=api().works().filter(w=>medium(w)===kind)
  const works=draft?[draft,...saved.filter(w=>w.id!==draft.id)]:saved
  const save=async()=>{
   const name=q('[data-name]').value.trim()
   const ids=new Set([...d.querySelectorAll('[data-member]:checked')].map(el=>works[+el.value].id))
   if(kind!==4)info.desc=q('[data-intro]').value
   await api().bindVolume(kind,oldName,name,ids,kind===4?null:info)
   if(localReturn)return finishLocal(oldName,name,ids)
   volumeName=name;manage();note('已保存到本机')
  }
  let html=directoryHeader(kinds[kind]+' · 编卷')
  if(kind!==4){
   html+=volumePanel({...info,name:oldName},names.map(name=>({id:name,name})),oldName,async ([f])=>{await A.validate(f);info.file=f;preview()},null,true)
  }else{
  if(names.length)html+='<div class="tools volumeTools"><select data-pick-volume aria-label="新建或编辑卷册"><option value="">＋ 新建卷册</option>'+names.map(n=>'<option '+(n===oldName?'selected':'')+' value="'+esc(n)+'">'+esc(n)+'</option>').join('')+'</select></div>'
  html+='<div class="panel"><label>卷名<input data-name maxlength="100" placeholder="输入卷名" value="'+esc(oldName)+'"></label>'
  }
  html+='<small>'+(works.length?'勾选本卷作品，取消勾选只移出本卷。已在其他卷的作品勾选后会移入本卷。':'可以先存一个空卷，再往里面写。')+'</small>'
  html+=works.map((w,i)=>'<label class="member"><input type="checkbox" data-member value="'+i+'" '+(oldName&&w.volumeName===oldName?'checked':'')+'><span>'+esc(w.title||'未题作品')+'<small>'+esc([w.date,w.volumeName||'未分卷'].filter(Boolean).join(' · '))+'</small></span></label>').join('')
  if(kind===4){show(html+'</div><div class="row actions">'+btn('返回',()=>localReturn?finishLocal():manage())+btn('保存卷册',save,'primary')+'</div></main>')}else show(html+'</div>'+volumeButtons(()=>localReturn&&names.length?localShelf(draft):localReturn?finishLocal():manage(),save))
  if(kind!==4){preview();q('[data-remove-front]').onclick=()=>{info.cover='';info.file=null;preview()}}
  if(kind!==4||names.length)q('[data-pick-volume]').onchange=e=>bindLocal(e.target.value,draft)
 }
 function rescue(){
  return api().rescue().replace(/data-do="(\d+)"/g,(_,i)=>'data-act="'+action(()=>switchTo(()=>api().run(i)))+'"')
 }
 const jackets={azure:'蔚蓝深海',coral:'粉色珊瑚',kelp:'翡翠藻田',jelly:'紫色水母',amber:'琥珀潮汐',night:'午夜深渊'}
 const jacketURL=w=>'./covers/'+(Object.hasOwn(jackets,w.jacket)?w.jacket:'azure')+'.webp'
 function localCover(w,mini=false){
  return '<div class="cover jacket '+(mini?'mini':'')+'">'+(w.cover?'<img loading="lazy" alt="" data-local="1" data-img="'+esc(w.cover)+'">':'<img loading="lazy" alt="" src="'+jacketURL(w)+'">')+'</div>'
 }
 const credit=w=>esc([w.author,w.date].filter(Boolean).join(' · '))
 function directoryHeader(label,extra=""){
  return '<main><header class="mast"><h1 class="brand">'+esc(label)+'</h1>'+extra+((suspended||localReturn)?'':btn('返回手机 ×',close))+'</header>'
 }
 const medium=w=>w.type===kinds[4]?4:w.type===kinds[3]?3:2
 function story(w,open=()=>switchTo(()=>api().read(w))){
  const excerpt=(w.text?.trim()||w.desc?.trim()||w.link||'').slice(0,240).replace(/\s+/g,' ')
  const thumb=w.cover?'<img class="storyPic" alt="" loading="lazy" data-local="1" data-img="'+esc(w.cover)+'">':'<img class="storyPic" loading="lazy" alt="" src="'+jacketURL(w)+'">'
  return '<button class="story" data-act="'+action(open)+'"><span class="copy"><strong>'+esc(w.title||'未题日记')+'</strong>'+
   (excerpt?'<span class="excerpt">'+esc(excerpt)+'</span>':'')+'<small>'+credit(w)+(w.volumeName?' · '+esc(w.volumeName):'')+(w.draft?' · 草稿':'')+'</small></span>'+thumb+'</button>'
 }
 function visual(name,label,meta,picture,open){
  return '<button class="tile" data-act="'+action(open)+'">'+picture+'<small>'+esc(label)+'</small><h3>'+esc(name)+'</h3><p>'+meta+'</p></button>'
 }
 // One bounded queue per document; discard detached work when switching categories.
 let observer,painting=Promise.resolve()
 function thumbnails(pages){
  const gen=epoch
  function enqueue(canvas){
   painting=painting.then(async()=>{
    if(gen!==epoch||!canvas?.isConnected)return
    await api().thumbnail(canvas,pages[canvas.dataset.page])
    if(canvas.isConnected)canvas.parentElement.classList.add('ready')
   }).catch(()=>canvas.remove())
  }
  if('IntersectionObserver' in window)observer=new IntersectionObserver(rows=>{
   for(const row of rows)if(row.isIntersecting&&epoch===gen){
    observer.unobserve(row.target);enqueue(row.target.querySelector("canvas"))
   }
  },{root:d,rootMargin:'120px'})
  for(const canvas of d.querySelectorAll('canvas[data-page]'))observer?observer.observe(canvas.parentElement):enqueue(canvas)
 }
 function journalCover(w,pages){
    const page=w.pages?.[0]
    return page?'<div class="cover composed">'+art+'<canvas aria-hidden="true" data-page="'+(pages.push(page)-1)+'"></canvas></div>':localCover(w)
 }
 let directoryMode=false,selected='',listMode=false,offset=0
 function reset(k){
  kind=k;filter='*';volumeName=null;tab='books';selected='';offset=0
 }
 const ordinal=n=>'第'+(n<100?((n>=20?'一二三四五六七八九'[Math.floor(n/10)-1]:'')+(n>=10?'十':'')+('一二三四五六七八九'[n%10-1]||'')):n)+'卷'
 const skillApp=new URLSearchParams(location.search).get('view')==='skills'
 const themed=new URLSearchParams(location.search).get('view')==='themes'
 let editions=[],editionIndex=-1,issueWorks=[],warning=''
 async function scan(){
  const label=v=>({...v,n:v.number,full:ordinal(v.number)+' · '+v.name})
  editions=(await Online.catalog(extra=>{
   const current=editions[publicIndex]
   editions.push(...extra.map(label))
   if(!editions.some(v=>v.path))editions.sort((a,b)=>a.n-b.n)
   publicIndex=editions.indexOf(current)
   if(localMode)return
   editionIndex=publicIndex
   const menu=q('.selectors .selector .menu')
   if(menu&&menu.parentElement.open)renderIssues(menu)
  })).map(label)
 }
 function renderIssues(menu){
  menu.replaceChildren(...editions.map((item,i)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=item.full
   if(i===editionIndex)b.className='active'
   b.onclick=()=>task(()=>loadIssue(editions.indexOf(item),false))
   return b
  }))
 }
 // Reading copies never enter the author's workspace.
 let locals=[],localMode=false,publicIndex=0,storageOK=true
 function vault(work){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('jingyuan.reader.v1',1)
   req.onupgradeneeded=()=>{for(const key of ['titles','copies'])req.result.createObjectStore(key)}
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>{
    const db=req.result
    try{
     const tx=db.transaction(['titles','copies'],work?'readwrite':'readonly')
     const titles=tx.objectStore('titles')
     const result=work?work(titles,tx.objectStore('copies')):titles.getAll()
     tx.oncomplete=()=>resolve(result?.result)
     tx.onabort=()=>reject(tx.error||Error('本地藏书未保存'))
    }catch(e){reject(e)}finally{db.close()}
   }
  })
 }
 const importButton=()=>'<label class="pick" style="color:var(--gold)">导入 .shell<input type="file" aria-label="导入本地合集" data-file="'+action(importCopy)+'"></label>'
 function localBar(){
  return '<footer class="row" style="border-top:1px solid var(--line);padding:12px 0;justify-content:space-between">'+btn('我的本地镜渊藏书'+(locals.length?' · '+locals.length:''),shelfCopies)+importButton()+'</footer>'
 }
 function shelfCopies(){
  clear()
  show(directoryHeader('我的本地镜渊藏书')+'<nav>'+btn('返回主题合集',official)+importButton()+'</nav><p class="sub">'+(storageOK?'选择下载的合集版 .shell，仅保存在此浏览器。请保留原文件。':'浏览器无法保存藏书，当前仅支持临时阅读。')+'</p>'+
   locals.map((item,i)=>'<div class="row" style="margin:10px 0">'+btn(item.full,()=>loadIssue(i,true),'copyTitle')+btn('移除',()=>removeCopy(item))+'</div>').join('')+'</main>')
  for(const b of d.querySelectorAll('.copyTitle'))b.style.cssText='flex:1;text-align:left;justify-content:start;overflow-wrap:anywhere'
 }
 async function removeCopy(item){
  if(!await ask('从本地藏书移除《'+item.full+'》？不会删除下载文件或个人作品。','移除'))return
  if(!item.temp)await vault((titles,copies)=>{titles.delete(item.id);copies.delete(item.id)})
  locals=locals.filter(v=>v!==item);shelfCopies()
 }
 async function importCopy([file]){
  if(!/\.shell$/i.test(file.name))return note('请选择 .shell 合集文件')
  let data
  try{data=await api().decodeEdition(file)}
  catch{return note('请使用「导出合集」生成的 .shell，私人备份请在编辑室恢复。')}
  const name=data.name.trim()||file.name
  const item={id:A.uid(),name,full:name,added:Date.now()}
  for(let n=2;locals.some(v=>v.full===item.full);n++)item.full=name+'（'+n+'）'
  try{
   const bytes=await file.arrayBuffer()
   await vault((titles,copies)=>{titles.add(item,item.id);copies.add(bytes,item.id)})
  }catch{item.temp=file;item.full+=' · 临时'}
  locals.unshift(item)
  await loadIssue(0,true,data)
  if(item.temp)note('未能保存到本机，仅本次可读，请保留原文件。')
 }
 function official(){
  localMode=false
  if(editions.length)return loadIssue(publicIndex)
  clear()
  show(directoryHeader('JingYuan collection')+blank('主题合集',warning||'暂未上架作品。')+(warning?btn('重新加载',()=>location.reload()):'')+localBar()+'</main>')
 }
 const currentIssues=()=>localMode?locals:editions
 async function loadIssue(i,local=localMode,decoded=null,direct=false){
  localMode=local
  if(!local)publicIndex=i
  const item=currentIssues()[i]
  clear()
  show(directoryHeader('JingYuan collection')+'<p>正在打开 '+esc(item.full)+'…</p></main>')
  editionIndex=i;selected='';offset=0;issueWorks=[];c={books:[],volumes:[]};files=new Map()
  try{
   let data=local?decoded:await Online.volume(item)
   if(!data){
    let file=item.temp
    if(local&&!file){
     const bytes=await vault((titles,copies)=>copies.get(item.id))
     if(!bytes)throw Error()
     file=new Blob([bytes])

    }
    data=await api().decodeEdition(file)
   }
   issueWorks=data.works;c=data.comics;files=c.files
   if(local)item.volume=data.volume
   if(!local)item.full=ordinal(item.n)+' · '+data.name
   item.error=false
  }catch{item.error=true}
  if(!direct)display()
 }
 function exportMenu(initial,web=false,pdf=false){
  const options=[]
  for(const k of (skillApp?[4]:[1,2,3])){
   const all=k===1?c.books:api().works().filter(w=>medium(w)===k)
   const vols=k===1?c.volumes:api().volumes(k).map(name=>({name,id:name}))
   for(const v of vols){
    const list=all.filter(w=>(k===1?w.volume:w.volumeName)===v.id)
    const volume=k===4?null:k===1?{id:v.id,name:v.name,cover:v.cover||'',desc:v.desc||''}:{k,name:v.name,cover:'',desc:'',...api().volumeInfo(k,v.name)}
    if(list.length)options.push({k,list,volume,name:v.name,label:'整卷 · '+kinds[k]+' · '+v.name+'（'+list.length+'）'})
   }
   for(const w of all){
    const name=w.title||w.name||'未题作品'
    options.push({k,list:[w],name,label:'单篇 · '+kinds[k]+' · '+name+' · '+w.date,single:w})
   }
  }
  if(!options.length)return note('请先创建作品')
  clear()
  if(pdf){
   show(directoryHeader('导出 PDF')+'<div class="panel"><label>选择作品或卷册<select id="scope" style="width:100%">'+options.map((o,i)=>'<option value="'+i+'" '+(initial&&o.single===initial.w?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label><p id="contents"></p><output id="pdfStatus"></output></div><div class="row actions">'+btn('返回',()=>manage())+btn('导出 PDF',make,'primary')+'</div></main>')
   const select=q('#scope'),status=q('#pdfStatus')
   select.onchange=()=>{status.textContent='';q('#contents').textContent=options[select.value].list.map(w=>(w.title||w.name||'未题作品')+((options[select.value].k===1?!w.published:w.draft)?'（草稿）':'')).join('、')}
   select.onchange()
   function chooseEdition(){
    const key='blueishell.pdf.edition'
    let saved
    try{saved=JSON.parse(localStorage.getItem(key))}catch{}
    const dialog=document.createElement('dialog')
    dialog.style.cssText='width:min(90vw,380px);max-height:85dvh;box-sizing:border-box;padding:20px;color:#eefaff;background:#09284c;border:1px solid #90c9e8;border-radius:20px;box-shadow:0 0 0 100vmax #00112699;overflow:auto'
    dialog.innerHTML=`<form style="display:grid;gap:14px">
     <strong style="color:#ffe7b3">选择出版版本</strong>
     ${['镜渊城出版版','纯净出版版','自定义出版版'].map((label,i)=>`<label style="display:flex;align-items:center;gap:10px"><input style="width:18px;height:18px;accent-color:#80dfff;appearance:auto" type="radio" name="edition" value="${['city','clean','custom'][i]}">${label}</label>`).join('')}
     <div id="imprint"><input maxlength="72" aria-label="出版标识第一行" placeholder="笔名或工作室名称" style="width:100%">
     <input maxlength="72" aria-label="出版标识第二行" placeholder="出版署名、网站或版权声明（选填）" style="width:100%;margin-top:8px"></div>
     <div class="row"><button type="button">取消</button><button type="submit" class="primary">导出 PDF</button></div>
    </form>`
    const form=dialog.querySelector('form'),mode=form.elements.edition
    const box=form.querySelector('#imprint'),[first,second]=box.querySelectorAll('input')
    mode.value=['custom','clean'].includes(saved?.mode)?saved.mode:'city'
    first.value=saved?.first||'';second.value=saved?.second||''
    form.onchange=()=>{box.hidden=mode.value!=='custom';first.required=!box.hidden;first.setCustomValidity('')}
    form.onchange()
    first.oninput=()=>first.setCustomValidity('')
    document.body.append(dialog)
    return new Promise(resolve=>{
     dialog.onclose=()=>{dialog.remove();resolve(null)}
     form.querySelector('button').onclick=()=>dialog.close()
     form.onsubmit=e=>{
      e.preventDefault()
      const prefs={mode:mode.value,first:first.value.trim(),second:second.value.trim()}
      if(prefs.mode==='custom'&&!prefs.first){first.setCustomValidity('请填写第一行');first.reportValidity();return}
      try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
      resolve(prefs);dialog.close()
     }
     dialog.showModal()
    })
   }
   async function make(){
    if(select.disabled)return
    const o=options[select.value]
    if(o.k===1&&o.list.some(w=>!w.pages.length))return note('卷内有空漫画，请先补齐页面')
    const edition=await chooseEdition()
    if(!edition)return
    const buttons=select.closest('main').querySelectorAll('button')
    const lock=v=>{select.disabled=v;buttons.forEach(b=>b.disabled=v)}
    lock(true)
    try{
     status.textContent='正在准备 PDF…'
     const {publishPDF}=await import('./print-book.js?v=281-story')
     const blob=await publishPDF(o,o.k===1?A.image:api().get,api().draw,t=>status.textContent=t,edition)
     api().download(blob,o.name.replace(/[\\/:*?"<>|]/g,'_')+'.pdf')
     status.textContent='已生成 PDF'
    }catch(e){status.textContent='导出失败：'+e.message}
    finally{lock(false)}
   }
   return
  }
  show(directoryHeader(web?'导出在线出版包':'导出主题合集')+'<div class="panel"><label>选择作品或卷册<select id="scope" style="width:100%">'+options.map((o,i)=>'<option value="'+i+'" '+(initial&&o.single===initial.w?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></label><label>合集卷号<input type="number" min="1" max="99999" id="number" placeholder="连续编号，从 1 开始"></label><label>卷名<input id="issueName" maxlength="100"></label>'+(web?'<label>卷简介<textarea id="blurb"></textarea></label>':'')+'<p id="contents"></p><p>仅导出下列作品，含原图、署名、简介及链接，不含名片。请先确认公开授权。'+(web?'从 1 连续编号，解压后把整个 volume-XXX 文件夹拖进 BOS 的 assets/collection/ 即可。同号会覆盖旧卷。':'供读者导入「我的本地镜渊藏书」，在线上架请导出在线出版包。')+'</p></div><div class="row actions">'+btn('返回',()=>manage())+btn(web?'导出在线出版包':'导出 .shell',save,'primary')+'</div></main>')
  const choice=()=>options[q('#scope').value]
  function update(){
   const o=choice()
   q('#issueName').value=o.name.slice(0,100)
   q('#contents').textContent=o.list.map(w=>(w.title||w.name||'未题作品')+(o.k===4&&w.attachment?' · 附件：'+w.attachment.name:'')+((o.k===1?!w.published:w.draft)?'（草稿）':'')).join('、')
  }
  q('#scope').onchange=update;update()
  async function save(){
   const {k,list}=choice(),number=q('#number').valueAsNumber,name=q('#issueName').value.trim()
   if(!Number.isInteger(number)||number<1||number>99999||!name)return note('请填写正整数卷号与卷名')
   if(k===1&&list.some(w=>!w.pages.length))return note('卷内有空漫画，请先补齐页面')
   if(!await ask('确认有权公开《'+name+'》所选的 '+list.length+' 部作品（包括标出的草稿）？仅下载文件，不自动上传。','确认导出'))return
   if(web){
    note('正在整理页面与原图…')
    await api().publish(number,name,q('#blurb').value,k,list)
    return note('已生成在线出版包，请保存 ZIP。')
   }
   await api().edition(name,k===1?[]:list,k===1?list:[],number,choice().volume)
   note('已导出 '+number+'.shell，可导入本地藏书。')
  }
 }
 function catalog(){
  const volumes=kind===1?c.volumes.map(v=>({key:v.id,name:v.name})):kind?api().volumes(kind).map(name=>({name,key:name})):[]
  const ids=new Set(volumes.map(v=>v.key))
  const wrap=(w,k,key)=>({w,k,id:k+':'+w.id,title:(k===1?w.name:w.title)||'未题作品',date:String(w.date||'').replaceAll('-','.'),group:ids.has(key)?key:''})
  let rows=[]
  if(kind<2)rows=c.books.map(w=>wrap(w,1,w.volume))
  if(kind!==1)for(const w of (themed?issueWorks:api().works())){
   const k=medium(w)
   if(!kind||k===kind)rows.push(wrap(w,k,w.volumeName))
  }
  let current
  if(volumes.length){
   volumes.forEach((v,i)=>{v.short=ordinal(i+1);v.full=[v.short,v.name].filter(Boolean).join(' · ')})
   volumes.push({key:'',short:'未归卷',full:'未归卷'})
   current=volumes.find(v=>v.key===(kind===1?filter:volumeName))||volumes.find(v=>rows.some(r=>r.group===v.key))||volumes[0]
   if(kind===1)filter=current.key;else volumeName=current.key
   rows=rows.filter(r=>r.group===current.key)
  }else{filter='*';volumeName=null}
  const dated=themed?rows:[...rows].sort((a,b)=>b.date.localeCompare(a.date)||Number(b.w.created||0)-Number(a.w.created||0))
  const index=Math.max(0,dated.findIndex(r=>r.id===selected))
  selected=dated[index]?.id||''
  return {volumes,current,dated,index,rows:kind===1?rows:dated}
 }
 function artwork(r,pages){
  if(r.k===1)return cover(r.w)
  if(r.k===3&&!r.w.cover&&r.w.jacket==='first')return journalCover(r.w,pages)
  return localCover(r.w)
 }
 function sharedFront(r){
  clear()
  selected=r.id
  const w=r.w,start=()=>enter(r)
  Online.card(w)
  const title=esc(w.title||w.name||'镜渊城作品')
  const credit=esc([w.author,w.date].filter(Boolean).join(' · '))
  show(`<div class="reader">
   <section class="frontLeaf">
    <button type="button" class="frontCover" aria-label="打开书本" data-act="${action(start)}"><img alt="作品封面"></button>
    <h1>${title}</h1>
    ${credit?'<div>'+credit+'</div>':''}
    ${w.desc?'<p style="text-align:center">'+esc(w.desc)+'</p>':''}
   </section>
   <div class="seaCount">${btn('←',library,'backGlass')}${btn('开始阅读',start,'primary openBook')}${btn('',()=>Online.share(w,q('.shareGlass')),'shareGlass')}</div>
  </div>`)
  q('.backGlass').setAttribute('aria-label','返回目录')
  Culture.shareIcon(q('.shareGlass'))
  if(new URLSearchParams(location.search).get('check')==='64'){
   const leaf=q('.frontLeaf'),intro=leaf.querySelector('p')
   const result=document.createElement('small')
   result.style.cssText='color:white;background:#001c40;padding:4px 12px;border-radius:12px'
   result.textContent='V64 · '+(!intro?'该书没有简介':getComputedStyle(intro).textAlign==='center'?'简介已居中':'简介未居中')
   if(intro)intro.style.outline='1px dashed #ffe1a4'
   leaf.prepend(result)
  }
  const cover=q('.frontCover img')
  cover.onerror=()=>cover.replaceWith(fallback())
  if(w.cover||r.k!==1)cover.src=w.cover||jacketURL(w)
  else cover.replaceWith(fallback())
 }
 async function enter(r){
  selected=r.id;offset=q('.rail')?.scrollLeft||0
  if(themed&&!localMode){
   clear();show(directoryHeader('JingYuan collection')+'<p>正在打开作品…</p></main>')
   try{
    const b=await Online.book(r.w)
    Online.card(b)
    return r.k===1?read(b,false,true):switchTo(()=>api().read(b))
   }catch{
    clear();show(directoryHeader('JingYuan collection')+'<p>作品读取失败</p>'+btn('重新加载',()=>enter(r))+btn('返回目录',library)+'</main>')
    return
   }
  }
  if(r.k===1)return admin?begin(r.w):read(r.w,false,true)
  return switchTo(()=>admin?api().edit(r.w):api().read(r.w))
 }
 let pendingMenus=[]
 function dropdown(label,caption,items,index,choose){
  const render=()=>items.map((s,i)=>btn(s,()=>choose(i),index===i?'active':'')).join('')
  const menu=items.length>50?'<div class="menu" data-lazy="'+(pendingMenus.push(render)-1)+'"></div>':'<div class="menu">'+render()+'</div>'
  return '<details class="selector"><summary aria-label="'+label+'：'+esc(caption)+'"><span>'+esc(caption)+'</span></summary>'+menu+'</details>'
 }
 function navigation({volumes,current,dated,index}){
  pendingMenus=[]
  if(themed)return '<nav class="selectors">'+dropdown('卷册',currentIssues()[editionIndex].full,localMode?locals.map(e=>e.full):[],editionIndex,i=>loadIssue(i)).replace('class="selector"','class="selector" style="flex:1"')+btn(directoryMode?'小书':'目录',()=>{directoryMode=!directoryMode;display()},'viewMode')+'</nav>'
  const labels=dated.map(r=>(r.date||'未注明日期')+' · '+r.title)
  const date=labels.length?dropdown('日期与标题',labels[index],labels,index,i=>{
   selected=dated[i].id
   if(directoryMode)return enter(dated[i])
   display(d.scrollTop)
  }):'<button disabled>暂无作品</button>'
  return '<nav class="selectors">'+dropdown('作品类别',kinds[kind],kinds.slice(0,4),kind,i=>{reset(i);display()})+date+
   (current?dropdown('卷册',current.short,volumes.map(v=>v.full),volumes.indexOf(current),i=>{
    selected='';offset=0
    if(kind===1)filter=volumes[i].key;else volumeName=volumes[i].key
    display()
   }):'')+btn(directoryMode?'小书':'目录',()=>{directoryMode=!directoryMode;display()},'viewMode')+'</nav>'
 }
 function flow({dated,index},pages){
  const r=dated[index]
  const book=(i,cls)=>dated[i]?'<button class="folio3 '+cls+'" aria-label="'+esc(dated[i].title)+'" data-act="'+action(()=>i===index?enter(r):turn(i-index))+'">'+artwork(dated[i],pages)+'</button>':''
  function turn(step){
   if(!dated[index+step])return
   selected=dated[index+step].id;display(d.scrollTop,step)
  }
  reader=e=>{if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)}
  const center=book(index,'center')
  return '<div class="flow">'+book(index-1,'prior')+center+book(index+1,'after')+
   (index?btn('‹',()=>turn(-1),'shift left'):'')+(index+1<dated.length?btn('›',()=>turn(1),'shift right'):'')+
   '</div><div class="caption" aria-live="polite"><h3>'+esc(r.title)+'</h3><small>'+esc(kinds[r.k])+' · '+credit(r.w)+((r.k===1?!r.w.published:r.w.draft)?' · 草稿':'')+'</small>'+(themed&&!localMode&&r.w.desc?'<div class="sub">'+esc(r.w.desc)+'</div>':'')+'</div>'
 }
 function connect(){
  const nav=q('.selectors')
  if(themed&&!localMode){
   const menu=nav.querySelector('.selector .menu')
   menu.removeAttribute('data-lazy')
   menu.parentElement.ontoggle=()=>{if(menu.isConnected&&menu.parentElement.open)renderIssues(menu)}
  }
  for(const m of nav.querySelectorAll('[data-lazy]')){
   const render=pendingMenus[m.dataset.lazy]
   m.parentElement.ontoggle=()=>{if(m.isConnected&&m.parentElement.open&&!m.childElementCount)m.innerHTML=render()}
  }
  nav.onclick=e=>{
   const box=e.target.closest('details')
   for(const other of nav.querySelectorAll('details'))if(other!==box)other.open=false
  }
  q('main').addEventListener('click',e=>{if(!nav.contains(e.target))for(const m of nav.querySelectorAll('details'))m.open=false})
  const track=q('.flow')
  if(!track)return
  let start,blocked=false
  track.onpointerdown=e=>{blocked=false;start=e.isPrimary?e:null}
  track.onpointercancel=()=>{start=null}
  track.onpointerup=e=>{
   if(!start||start.pointerId!==e.pointerId)return
   const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
   start=null
   if(Math.abs(dx)>36&&Math.abs(dx)>1.35*Math.abs(dy)){
    blocked=true;track.querySelector(dx<0?'.right':'.left')?.click()
   }
  }
  track.addEventListener('click',e=>{if(blocked&&e.detail){e.stopPropagation();e.preventDefault()}},true)
  track.querySelector('.left')?.setAttribute('aria-label','上一本')
  track.querySelector('.right')?.setAttribute('aria-label','下一本')
 }
 function directory({rows,current},pages){
  const toggle=()=>{listMode=!listMode;prefs.set('shelf.layout',listMode?'list':'rail');display()}
  let html='<div class="row volTitle"><h3>'+esc(themed?currentIssues()[editionIndex].full:current?.full||kinds[kind])+'</h3>'+(!kind||kind===2?'':btn(listMode?'书架':'列表',toggle))+'</div>'
  if(!rows.length)return html+'<p>当前范围暂无作品。</p>'
  return html+'<div class="'+(kind===2?'stories':!kind||listMode?'lines':'rail')+'">'+rows.map(r=>{
   const open=()=>enter(r)
   const body=r.k===2?story(r.w,open):visual(r.title,r.k===1&&!r.w.published||r.w.draft?'草稿':'',credit(r.w),artwork(r,pages),open)
   return '<div class="entry">'+body+(admin?btn('管理作品',()=>{
    selected=r.id;offset=q('.rail')?.scrollLeft||0
    display(d.scrollTop);expand('.morePanel')
   },r.id===selected?'per active':'per'):'')+'</div>'
  }).join('')+'</div>'
 }
 function createWork(k){
  if(kind!==k)reset(k)
  selected=''
  return k===1?begin():switchTo(()=>api().create(k-2,volumeName||''))
 }
 const submissionsEmail='542351001@qq.com'
 function submissionMenu(initial){
  const chosen=api().works().filter(w=>w.type==='文字日记'&&!w.draft&&!w.pages.length)
  // Default to just the currently selected final diary, never a whole collection.
  const selectedIds=new Set(initial?.k===2&&chosen.some(w=>w.id===initial.w.id)?[initial.w.id]:[])
  const draftCard=api().submissionCardDraft()
  const activeVolume=kind===2&&volumeName?volumeName:initial?.w?.volumeName
  const inVol=activeVolume?chosen.filter(w=>w.volumeName===activeVolume):[]
  const ordered=[...chosen].sort((a,b)=>String(b.date).localeCompare(String(a.date))||Number(b.created||0)-Number(a.created||0))
  clear()
  show(directoryHeader('镜渊城杂志 · 投稿')+'<div class="panel" style="line-height:1.7"><p>欢迎向城主投稿！你可以选择一篇或多篇已完成的文字日记。城主可能将来稿选编成「镜渊城杂志」，发布在小手机下方的杂志入口，计划每月发刊一期。投稿经城主确认收稿后，你确认的昵称或笔名将列入勇士榜；持续投稿有机会入选主题合集或同行者 Shell 专栏。选编及专栏均不作保证。选编保留作者署名，实质性修改另行征求同意。</p><p>投稿只包含你确认的投稿名片和所选作品及其配图、封面、署名等内容，不包含其他日记、草稿或私人手账。投稿名片中确认的昵称或笔名可用于勇士榜和署名；其他字段仅供城主联系、识别，不随杂志公开。不会自动上传、公开或发送邮件。</p><p><strong>城主收稿邮箱：</strong><span style="user-select:all;overflow-wrap:anywhere">'+esc(submissionsEmail)+'</span></p></div>'+
   (ordered.length?'<div class="panel" id="submissionCard"><h3>01 · 确认我的投稿名片</h3><p>已有本机名片会自动带出以下信息。请确认城主可以知道你是谁，不必填写真实姓名、住址等敏感信息。</p><label>昵称 / 笔名（必填）<input id="subName" maxlength="60" value="'+esc(draftCard.name)+'" placeholder="你的昵称或笔名"></label><label>个人介绍（必填）<textarea id="subBio" maxlength="240" rows="3" placeholder="简单介绍自己或你喜欢创作的内容">'+esc(draftCard.bio)+'</textarea></label><label>创作方向（选填）<input id="subDirection" maxlength="100" value="'+esc(draftCard.direction)+'" placeholder="诗歌、日记、漫画……"></label><label>回信邮箱（选填）<input id="subEmail" type="email" maxlength="120" placeholder="不填则城主可直接回复投稿邮件"></label><p>保存后，昵称、介绍、创作方向同步到你的本机名片；回信邮箱仅随此次投稿发送。其他名片字段、头像、OC、身份编号等不随投稿发送。</p><div class="tools">'+btn('保存并确认名片',saveCard,'primary')+'</div><output id="cardStatus" role="status"></output></div><div class="panel" id="submissionSelection"><h3>02 · 选择投稿作品</h3><div class="tools">'+(inVol.length?btn('勾选本卷',()=>{for(const w of inVol)selectedIds.add(w.id);syncChecks()}):'')+btn('清空选择',()=>{selectedIds.clear();syncChecks()})+'</div>'+
   ordered.map((w,i)=>'<label style="display:flex;align-items:flex-start;gap:9px;padding:9px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere"><input type="checkbox" data-submission="'+i+'" '+(selectedIds.has(w.id)?'checked':'')+' style="appearance:auto;accent-color:#7fdfff;width:20px;height:20px;flex:none;margin-top:4px"><span><strong>'+esc(w.title||'未题日记')+'</strong><br><small>'+esc([w.date,w.author,w.volumeName].filter(Boolean).join(' · '))+'</small></span></label>').join('')+
   '<p id="submissionCount" aria-live="polite"></p><label style="display:flex;gap:9px;align-items:flex-start;font-size:14px"><input id="submissionConsent" type="checkbox" style="appearance:auto;width:20px;height:20px;flex:none;accent-color:#7fdfff;margin-top:4px"><span>我确认将上方名片交给城主，并拥有所选文字与配图的投稿授权，同意城主审阅、选编刊登、保留署名，并将确认的昵称或笔名记入勇士榜。</span></label>'+
   '<div class="tools">'+btn('生成投稿文件',prepare,'primary')+'</div><output id="submissionStatus" role="status"></output></div>':
   blank('暂无可投稿的文字日记','请先在文字编辑室点击「本机展示」完成作品，草稿及私人手账不会出现在投稿列表。'))+
   '<div id="submissionReady" class="panel" hidden></div><div class="tools">'+btn('返回作品管理',()=>manage())+'</div></main>')
  if(!ordered.length)return
  const boxes=[...d.querySelectorAll('[data-submission]')],consent=q('#submissionConsent'),count=q('#submissionCount'),status=q('#submissionStatus')
  const ready=q('#submissionReady'),generate=[...d.querySelectorAll('button')].find(b=>b.textContent==='生成投稿文件')
  let prepared=null,confirmedCard=null
  const cardStatus=q('#cardStatus'),cardFields=['subName','subBio','subDirection','subEmail'].map(id=>q('#'+id))
  function cardValue(){const [name,bio,direction,email]=cardFields.map(f=>f.value.trim());return {name,bio,direction,email}}
  async function saveCard(){
   try{
    confirmedCard=await api().confirmSubmissionCard(cardValue())
    cardStatus.textContent='名片已确认，将随本次投稿交给城主。'
    invalidate();sync()
   }catch(e){cardStatus.textContent=e.message||'名片未保存，请检查本机存储。'}
  }
  for(const f of cardFields)f.oninput=()=>{confirmedCard=null;cardStatus.textContent='名片已修改，请重新保存并确认。';invalidate();sync()}
  function invalidate(){
   prepared=null;ready.hidden=true;ready.replaceChildren()
   consent.checked=false;status.textContent=''
  }
  function sync(){
   count.textContent='已选择 '+selectedIds.size+' 篇文字日记'
   generate.disabled=!confirmedCard||!selectedIds.size||!consent.checked
  }
  function syncChecks(){
   boxes.forEach(b=>b.checked=selectedIds.has(ordered[Number(b.dataset.submission)].id))
   invalidate();sync()
  }
  for(const b of boxes)b.onchange=()=>{
   const id=ordered[Number(b.dataset.submission)].id
   b.checked?selectedIds.add(id):selectedIds.delete(id);invalidate();sync()
  }
  consent.onchange=()=>{prepared=null;ready.hidden=true;ready.replaceChildren();status.textContent='';sync()}
  cardStatus.textContent=draftCard.name&&draftCard.bio?'请核对名片并确认。':'请先填写并确认名片，再选择投稿作品。'
  sync()
  async function prepare(){
   if(!confirmedCard||!selectedIds.size||!consent.checked)return
   status.textContent='正在整理所选作品与配图…'
   try{
    prepared=await api().submissionFile(ordered.filter(w=>selectedIds.has(w.id)).map(w=>w.id),confirmedCard)
    if(!ready.isConnected)return
    const {file,works,contributor}=prepared,subject='镜渊城杂志投稿 · '+(works.length===1?works[0].title:works.length+'篇日记')
    const cardText='投稿名片（昵称可用于勇士榜，其他字段仅供城主审阅）：\n昵称／笔名：'+contributor.name+'\n个人介绍：'+contributor.bio+(contributor.direction?'\n创作方向：'+contributor.direction:'')+(contributor.email?'\n回信邮箱：'+contributor.email:'')
    const text='城主你好！\n'+cardText+'\n\n我自愿投稿以下作品：\n'+works.map(w=>'《'+w.title+'》 · '+(w.author||'未署名')).join('\n')+'\n已同意选编刊登、保留署名，并将确认的昵称或笔名记入勇士榜。请查看随邮件附上的 .shell 投稿文件。谢谢！'
    // mailto can prefill address/subject/body, but cannot attach a file.
    const mailto='mailto:'+submissionsEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text)
    status.textContent='已生成投稿文件，尚未发送。'
    ready.hidden=false
    ready.innerHTML='<h3>投稿文件已就绪</h3><p style="overflow-wrap:anywhere">'+esc(file.name)+' · '+(file.size/1024).toFixed(1)+' KB</p>'+(file.size>20*1024*1024?'<p>附件较大，邮件应用可能无法发送，建议拆分成较小的投稿批次。</p>':'')+'<p>发送名片「'+esc(contributor.name)+'」和这 '+works.length+' 篇作品。请确认收件人是 <strong>'+esc(submissionsEmail)+'</strong>。</p><div class="tools">'+
     btn('下载 .shell 投稿文件',()=>api().download(file,file.name),'primary')+
     btn('系统分享附件',share)+
     btn('复制收稿邮箱',async()=>{try{await navigator.clipboard.writeText(submissionsEmail);status.textContent='已复制收稿邮箱'}catch{status.textContent='请手动复制上方邮箱地址。'}})+'</div>'+
     '<p><strong>邮件发送：</strong>先下载投稿文件，再打开邮件，将刚才的 .shell 文件作为附件添加。也可以通过支持文件分享的手机直接选邮件应用，手动填入城主邮箱。</p><a class="pick" href="'+esc(mailto)+'" style="display:inline-flex;text-decoration:none">打开邮件（手动添加附件）</a><p>只有你在邮件应用中点击发送后，邮件才会发出。网页不会显示虚假的投稿成功状态。</p>'
    const shareButton=[...ready.querySelectorAll('button')].find(b=>b.textContent==='系统分享附件')
    let can=false;try{can=!!navigator.canShare?.({files:[file]})&&typeof navigator.share==='function'}catch{}
    shareButton.disabled=!can;shareButton.hidden=!can;shareButton.style.display=can?'':'none'
    ready.scrollIntoView({block:'nearest'})
    async function share(){
     // This runs directly from the user's second click, with fresh activation.
     try{await navigator.share({files:[file],title:subject,text:'收稿邮箱：'+submissionsEmail+'\n'+text});status.textContent='已打开系统分享流程，请以邮件应用内的实际发送结果为准。'}
     catch(e){if(e.name!=='AbortError')status.textContent='此设备无法分享附件，请下载后手动添加到邮件。'}
    }
   }catch(e){prepared=null;ready.hidden=true;status.textContent=e.message||'生成投稿文件失败，原作品未改变。'}
  }
 }
 function controls(r){
  const exports=btn('导出合集 .shell',()=>exportMenu(r))+btn('导出 PDF',()=>exportMenu(r,false,true))+btn('导出在线出版包',()=>exportMenu(r,true))+
   btn('备份当前作品',()=>r.k===1?backup(null,r.w):api().backup(r.w),'',!r)+
   btn('完整备份',()=>api().backup())+btn('恢复备份',api().restore)
  return '<footer class="libraryFoot"><div class="commands">'+btn('导出与备份',()=>expand('.exportPanel'))+
   btn('管理作品',()=>expand('.morePanel'),'',!r)+btn('投稿',()=>submissionMenu(r))+btn('＋新建作品',()=>expand('.newPanel'),'primary')+
   '</div><div hidden class="tools exportPanel">'+exports+'</div><div hidden class="tools morePanel">'+(r?operations(r):'')+'</div><div hidden class="tools newPanel">'+
   kinds.slice(1,4).map((n,i)=>btn(n,()=>createWork(i+1))).join('')+btn('导入 TXT',()=>{if(kind!==2)reset(2);selected='';return switchTo(()=>api().createTXT(volumeName||''))})+'</div></footer>'
 }
 function expand(selector){
  for(const el of d.querySelectorAll('.libraryFoot>.tools'))el.hidden=!el.matches(selector)||!el.hidden
 }
 function operations(r){
  const w=r.w
  if(r.k===1)return comicActions(w,false)
  const open=fn=>()=>{selected=r.id;return switchTo(()=>fn(w))}
  const flag=btn(w.public?'撤回公开意向':'标记公开意向',async()=>{
   await api().intent(w,'public');manage(d.scrollTop)
  })
  return btn('预览',open(api().preview))+flag+btn('删除作品',open(api().remove),'danger')
 }
 function trial(){
  const panel=document.createElement('dialog')
  panel.className='trial'
  panel.setAttribute('aria-label','建设期试用说明')
  panel.innerHTML='<h3>建设期试用说明</h3>'+api().notice+'<p>公开意向仍仅保存在本机。杂志投稿需要明确勾选作品、同意选编，并在邮件应用中由本人确认发送。漫画展示仅限本机。</p><button class="primary">知道了</button>'
  panel.querySelector('button').onclick=()=>panel.close()
  panel.onclose=()=>panel.remove()
  panel.onkeydown=e=>e.stopPropagation()
  d.append(panel);panel.showModal()
 }
 function display(scroll=0,step=0){
  if(themed)Online.resetCard()
  clear()
  const state=catalog(),pages=[],r=state.dated[state.index]
  let html=themed?directoryHeader(localMode?'我的本地镜渊藏书':'JingYuan collection')+navigation(state):directoryHeader(admin?'blueishell · 编辑室':api().owner()+' Collection',btn('试用说明',trial,'trialBtn'))+navigation(state)
  html+=themed&&currentIssues()[editionIndex].error?blank('该卷无法打开','请检查合集文件是否完整。')+btn('重试',()=>loadIssue(editionIndex)):directoryMode?directory(state,pages):r?flow(state,pages):blank('这里还没有作品',admin?'点击「新建作品」开始创作。':'暂无可阅读的作品。')
  if(admin){

   html+=rescue()+controls(r)
  }
  if(themed)html+=localMode?'<footer class="row" style="justify-content:space-between;padding:10px 0">'+btn('返回藏书',shelfCopies)+btn('主题合集',official)+'</footer>':localBar()
  show(html.replace('<main>',themed?'<main class="collection" style="--reserve:322px">':admin?'<main class="collection managing">':'<main class="collection">')+'</main>',scroll)
  if(q('.rail'))q('.rail').scrollLeft=offset
  if(step&&q('.center')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)q('.center').animate([{translate:step*28+'px',opacity:.75},{translate:'0px',opacity:1}],{duration:190})
  connect()
  if(pages.length)thumbnails(pages)
 }
 function library(){display()}
 function story(p){return typeof p.story==='string'?p.story:''}
 function caption(p){
  return typeof p.caption==='string'&&p.caption.trim()?p.caption:''
 }
 async function read(book,preview=false,fromDiary=false){
  if(!book.pages.length)return note('请先添加漫画页。')
  const scroll=d.scrollTop,mark=themed||preview?null:await A.progress(book.id)
  let i=Math.max(0,book.pages.findIndex(p=>p.id===mark)),zoom=false
  // Derived still frames only; never change comic source files or restart playback.
  const posters=new Map()
  async function page(pos){
   i=Math.max(0,Math.min(book.pages.length-1,pos));clear();zoom=false
   const p=book.pages[i],remote=Online.live.has(book),video=isVideo(p),storyMode=book.storyMode===true
   let url
   if(remote)try{url=await Online.page(book,i)}catch{
    show(directoryHeader('JingYuan collection')+btn('返回目录',library)+btn('重新加载',()=>page(i))+'</main>');return
   }
   const leave=()=>{if(preview)edit?editor(scroll):manage(scroll);else library(vol(book.volume))}
   const back=btn('←',fromDiary?()=>library():leave,'backGlass')
   show(`<div class="reader${storyMode?' storyReader':''}"><header class="seaHead">${Culture.heading(book,'')}</header>
    ${storyMode?'<div class="storyScroll">':''}
    <div class="frame${video?' videoFrame':''}">${video?'<video playsinline webkit-playsinline preload="auto" aria-label="漫画视频页"></video><img class="videoPoster" alt="" hidden><button type="button" class="videoToggle" aria-label="播放视频"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l12-7z" fill="currentColor"/></svg></button>':remote?'<img alt="加载中…">':img(p.image,"eager")}</div>
    ${video?'<div class="videoTimeline"><input class="videoSeek" type="range" min="0" max="1" step="0.01" value="0" aria-label="视频播放进度" disabled></div>':''}
    ${storyMode&&story(p)?'<article class="storyText">'+esc(story(p))+'</article>':''}
    ${caption(p)?'<div class="comicCaption">'+esc(caption(p))+'</div>':''}
    ${storyMode?'</div>':''}
    <div class="seaCount">${back}${storyMode?btn('‹',()=>page(i-1),'storyPrev',!i):''}${btn((i+1)+' / '+book.pages.length,()=>{q('nav').hidden=!q('nav').hidden},'counter')}${storyMode?btn('›',()=>page(i+1),'storyNext',i===book.pages.length-1):''}${remote?btn('',()=>Online.share(book,q('.shareGlass')),'shareGlass'):''}</div>
    <nav hidden>${video?'':btn('放大',toggle,'zoomBtn')}${btn('上一页',()=>page(i-1),'',!i)}<input type="number" min="1" max="${book.pages.length}" aria-label="页码" value="${i+1}"> / ${book.pages.length}${btn('跳转',jump)}${btn('下一页',()=>page(i+1),'',i===book.pages.length-1)}</nav></div>`)
   q('.backGlass').setAttribute('aria-label',fromDiary?'返回目录':preview?'继续编辑':'返回卷册')
   if(remote)Culture.shareIcon(q('.shareGlass'))
   q('.counter').title=video?'翻页与跳转':'翻页、跳转与缩放'
   const frame=q('.frame')
   let fitStory=()=>{}
   if(storyMode&&story(p)){
    const scroller=q('.storyScroll'),body=q('.storyText'),media=frame.querySelector(video?'video':'img')
    const outer=e=>{if(!e||e.hidden)return 0;const st=getComputedStyle(e);return e.getBoundingClientRect().height+parseFloat(st.marginTop||0)+parseFloat(st.marginBottom||0)}
    function layout(){
     if(!frame.isConnected||zoom)return
     const iw=video?media.videoWidth:media.naturalWidth,ih=video?media.videoHeight:media.naturalHeight
     const ratio=iw&&ih?iw/ih:video?16/9:0
     if(!ratio||!scroller.clientHeight)return
     const st=getComputedStyle(scroller)
     const width=Math.min(720,scroller.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight))
     const space=scroller.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)
     const maxHeight=(width-2)/ratio+2
     const frameMargin=parseFloat(getComputedStyle(frame).marginBottom)||0
     const other=outer(q('.comicCaption'))+outer(q('.videoTimeline'))+frameMargin
     // The illustration retains its original ratio and full available width.
     frame.style.width=width+'px'
     let fit=false
     for(const size of [17,16,15,14]){
      body.style.setProperty('--story-size',size+'px')
      body.style.setProperty('--story-line',size<15?'1.48':'1.65')
      if(maxHeight+other+outer(body)+3<=space){fit=true;break}
     }
     // Excessively long prose must remain legible and complete.
     if(!fit&&maxHeight+other+outer(body)>space*1.3){body.style.setProperty('--story-size','16px');body.style.setProperty('--story-line','1.7')}
     scroller.dataset.fitted=fit?'1':'0'
    }
    fitStory=()=>{cancelAnimationFrame(storyFitFrame);storyFitFrame=requestAnimationFrame(layout)}
    if(media){media.addEventListener(video?'loadedmetadata':'load',fitStory,{once:true});fitStory()}
    if(typeof ResizeObserver==='function'){storyFitObserver=new ResizeObserver(fitStory);storyFitObserver.observe(scroller)}
   }
   let toggleVideo=()=>{}
   if(video){
    const v=frame.querySelector('video'),play=frame.querySelector('.videoToggle'),seek=q('.videoSeek'),timeline=q('.videoTimeline'),poster=frame.querySelector('.videoPoster')
    let started=false,previewReady=false
    // Force a tiny, non-playing media-fragment seek: iOS may otherwise fetch just metadata.
    // Once an actual frame is decoded, display a real still of it over the video until play.
    function displayPoster(data){
     if(!v.isConnected||started)return
     poster.src=data;poster.hidden=false;previewReady=true
    }
    if(posters.has(p.id))displayPoster(posters.get(p.id))
    function capturePoster(){
     if(!v.isConnected||started||previewReady||!v.paused||v.seeking||v.readyState<2||!v.videoWidth)return
     try{
      const c=document.createElement('canvas'),factor=Math.min(1,960/Math.max(v.videoWidth,v.videoHeight))
      c.width=Math.max(1,Math.round(v.videoWidth*factor));c.height=Math.max(1,Math.round(v.videoHeight*factor))
      c.getContext('2d').drawImage(v,0,0,c.width,c.height)
      const data=c.toDataURL('image/jpeg',.86)
      if(data.length>100){posters.set(p.id,data);displayPoster(data)}
     }catch{} // Native preview stays available if drawing a remote resource is restricted.
    }
    v.addEventListener('loadedmetadata',()=>{
     if(!started&&!previewReady&&v.paused&&Number.isFinite(v.duration)&&v.duration>0&&v.currentTime<.001){
      try{v.currentTime=Math.min(.001,v.duration/2)}catch{}
     }
    })
    for(const event of ['loadeddata','canplay','seeked'])v.addEventListener(event,capturePoster)
    v.addEventListener('playing',()=>{started=true;poster.hidden=true})
    v.addEventListener('seeked',()=>{if(started)poster.hidden=true})

    const sync=()=>{
     if(!v.isConnected)return
     play.hidden=!v.paused&&!v.ended
     play.setAttribute('aria-label',v.ended?'重新播放视频':'播放视频')
     const duration=Number.isFinite(v.duration)&&v.duration>0?v.duration:0
     seek.disabled=!duration;seek.max=duration||1
     if(!seeking)seek.value=duration?Math.min(v.currentTime,duration):0
     seek.style.setProperty('--played',(duration?100*Number(seek.value)/duration:0)+'%')
     const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
     if(duration)seek.setAttribute('aria-valuetext',time(Number(seek.value))+' / '+time(duration))
    }
    let seeking=false
    for(const event of ['loadedmetadata','durationchange','timeupdate','play','playing','pause','ended','seeked'])v.addEventListener(event,sync)
    toggleVideo=()=>{
     if(!v.isConnected)return
     if(v.paused||v.ended){
      if(!v.getAttribute('src'))return note('视频正在准备，请稍等。')
      if(v.ended)v.currentTime=0
      // Keep the still visible during buffering, then remove it on actual playback.
      v.play().catch(()=>{if(v.isConnected){sync();note('暂时无法播放，请再试一次。')}})
     }else v.pause()
    }
    // The media element has no platform-native controls; the page owns all gestures.
    play.onclick=e=>{if(e.detail===0)toggleVideo()}
    frame.tabIndex=0
    frame.setAttribute('aria-label','视频画面，轻点播放或暂停，左右滑动翻页')
    frame.onkeydown=e=>{if(e.target===frame&&(e.key===' '||e.key==='Enter')){e.preventDefault();toggleVideo()}}
    seek.onpointerdown=()=>{seeking=true}
    seek.onpointerup=seek.onpointercancel=()=>{seeking=false;sync()}
    seek.oninput=()=>{if(Number.isFinite(v.duration)&&v.duration>0){started=true;poster.hidden=true;v.currentTime=Number(seek.value);seek.style.setProperty('--played',(100*Number(seek.value)/v.duration)+'%')}}
    seek.onchange=()=>{seeking=false;sync()}
    sync()
    loadVideo(v,p,url,()=>{poster.hidden=true;play.hidden=true;timeline.hidden=true},true)
   }
   else if(remote){
    const el=frame.querySelector('img'),status=document.createElement('small')
    status.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none'
    status.textContent='加载中…';frame.append(status)
    for(const key of ['load','error'])el.addEventListener(key,()=>status.remove(),{once:true})
    Online.picture(el,url)
   }
   function toggle(){
    zoom=!zoom;frame.classList.toggle('zoom',zoom);q('.zoomBtn').textContent=zoom?'还原':'放大'
    if(zoom){if(storyMode)frame.style.width='';frame.scrollLeft=frame.clientWidth/2}else fitStory()
   }
   function jump(){const n=q('nav input').valueAsNumber;if(Number.isInteger(n)&&n>0&&n<=book.pages.length)page(n-1);else note('请输入有效页码。')}
   let start
   frame.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0){start=null;return}
    start=[e.clientX,e.clientY,e.pointerId];try{frame.setPointerCapture(e.pointerId)}catch{}
   }
   frame.onpointercancel=()=>{start=null}
   frame.onpointerup=e=>{
    if(!start||zoom||start[2]!==e.pointerId){start=null;return}
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){
     const next=i-Math.sign(dx)
     if(next>=0&&next<book.pages.length)page(next)
    }else if(video&&Math.hypot(dx,dy)<12)toggleVideo()
   }
   if(!video)frame.ondblclick=toggle
   reader=e=>{if(e.target.tagName==='VIDEO')return;if(e.target.tagName==='INPUT'){if(e.target===q('nav input')&&e.key==='Enter')jump();return}if(e.key==='ArrowLeft')page(i-1);if(e.key==='ArrowRight')page(i+1)}
   if(!themed&&!preview)A.mark(book.id,p.id).catch(()=>note('阅读进度保存失败。'))
  }
  page(i)
 }
 d.onkeydown=e=>reader?.(e)
 async function commit(next,msg,blobs){
  await A.save(c,next,blobs)
  const scroll=edit?0:d.scrollTop
  c=await A.read();edit=files=null;manage(scroll);note(msg)
 }
 async function backup(v,b){
  note('正在整理原图…')
  const blob=await A.pack(c,v,b),a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=(b||v||{name:'镜渊漫画书库'}).name.replace(/[^\p{L}\p{N}_-]/gu,'_')+'.jyb'
  d.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000);note('已生成备份，请保存 .jyb 文件。')
 }
 async function restore([f]){
  note('正在核对卷册、书籍和原图…')
  const {volumes,books,files,skipped}=await A.unpack(f,c)
  if(!volumes.length&&!books.length)return note('没有新内容，跳过 '+skipped+' 条重复记录。')
  if(!await ask('新增 '+volumes.length+' 卷、'+books.length+' 本漫画。跳过 '+skipped+' 条同 ID 记录，保留本机已有版本。确认导入？'))return
  const next=copy();next.volumes.push(...volumes);next.books.push(...books)
  reset(1);tab=volumes.length?'volumes':'books'
  await commit(next,'导入完成，已有记录未覆盖。',files)
 }
 function options(id,all=false){
  return (all?'<option value="*" '+(id==='*'?'selected':'')+'>全部漫画</option>':'')+[{id:'',name:'未分卷'},...c.volumes].map(v=>`<option value="${v.id}" ${v.id===id?'selected':''}>${esc(v.name)}${v.hidden?'（隐藏）':''}</option>`).join('')
 }
 function swap(list,i,j){[list[i],list[j]]=[list[j],list[i]]}
 function arrows(list,o,move){
  const i=list.indexOf(o)
  return btn('上移',()=>move(list[i-1]),'',i===0)+btn('下移',()=>move(list[i+1]),'',i===list.length-1)
 }
 function comicActions(o,isV){
   const peers=isV?c.volumes:c.books.filter(b=>b.volume===o.volume)
   const change=(fn,msg)=>{const next=copy();fn(next,next[tab].find(a=>a.id===o.id));return commit(next,msg)}
   const move=other=>change(n=>swap(n[tab],c[tab].indexOf(o),c[tab].indexOf(other)),'已调整顺序')
   const remove=()=>{
    if(confirm('删除「'+o.name+'」？'+(isV?'书籍和原图保留，移入未分卷。':'此书及其所有页面将被移除，请先导出备份。')))
     return change(n=>{n[tab]=n[tab].filter(a=>a.id!==o.id);if(isV)n.books.filter(b=>b.volume===o.id).forEach(b=>{b.volume='';b.published=false})},isV?'卷册已删除，书籍保留为未分卷草稿。':'已删除漫画')
   }
   const toggle=()=>{
    if(!isV&&!o.published&&(!o.pages.length||!o.volume))return note('请先编辑漫画，选择卷册并添加页面。')
    return change((n,a)=>{if(isV)a.hidden=!a.hidden;else a.published=!a.published},'已更新书库')
   }

   if(!isV)return btn('预览',()=>read(o,true))+btn(o.published?'取消展示':'本机展示',toggle)+btn('删除作品',remove,'danger')+
    (directoryMode&&peers.length>1?arrows(peers,o,move):'')
   return arrows(peers,o,move)+btn(o.hidden?'恢复':'隐藏',toggle)+btn('导出此卷',()=>backup(o))+btn('删除',remove,'danger')
 }
 function viewVolume(o){
    if(!suspended){filter=o.id;tab='books';manage();return}
    clear()
    const members=c.books.filter(b=>b.volume===o.id)
    show(directoryHeader(o.name,btn('返回卷册',()=>manage()))+volumeIntro(o)+'<div class="tools">'+comicActions(o,true)+'</div><div class="panel">'+(members.map(b=>btn(b.name,()=>read(b,true))).join('')||'本卷暂无漫画')+'</div></main>')
 }
 function manage(scroll=0){
  if(skillApp)return switchTo(api().list)
  if(tab!=='volumes')return display(scroll)
  clear()
  let html=directoryHeader('漫画活书 · 编卷')+'<div class="tools">'+btn('返回漫画',()=>{if(suspended)return resumeComic();tab='books';manage()})+btn('＋ 新建卷册',()=>begin(),'primary')+'</div>'
  for(const o of c.volumes){
   const status=(o.hidden?'已隐藏':'可见')+' · '+c.books.filter(b=>b.volume===o.id).length+' 本'
   html+=volumeCard(o,status,()=>viewVolume(o),()=>begin(o),true)
  }
  show(html+'</main>',scroll)
 }
 function begin(o){
  files=new Map()
  edit=o?structuredClone(o):{id:A.uid(),name:'',desc:'',cover:'',...(tab==='volumes'?{hidden:false}:{volume:filter==='*'?c.volumes[0]?.id||'':filter,author:prefs.get('nick'),authorId:Culture.id(),type:'漫画',created:Date.now(),submission:false,date:new Date().toLocaleDateString('sv-SE'),pages:[],published:false})}
  initial=JSON.stringify(edit)
  editor()
 }
 function editor(scroll=0){
  clear()
  const b=edit,isV=tab==='volumes'
  const cancel=async()=>{if(await leaveEditor()){edit=files=null;manage()}}
  async function add(list,at,replace=false){
   const y=d.scrollTop
   note('正在检查素材…')
   const checked=[]
   for(const file of list){
    const f=at==null?file:A.normalVideo(file)
    const video=at!=null&&A.videoType(f)
    if(video)await A.validateVideo(f);else await A.validate(f)
    checked.push({f,video})
   }
   const pages=checked.map(({f,video})=>{const image=A.uid();files.set(image,f);return {id:A.uid(),image,...(video?{media:'video'}:{})}})
   if(at==null)b.cover=pages[0].image
   else if(replace){b.pages[at].image=pages[0].image;if(pages[0].media)b.pages[at].media='video';else delete b.pages[at].media}
   else b.pages.splice(at,0,...pages)
   editor(y)
  }
  async function save(publish){
   if(!b.name.trim())return note('请填写名称。')
   if(publish&&(!b.volume||!b.pages.length))return note('发布前请选择卷册，并至少添加一页。')
   const n=copy(),old=n[tab].findIndex(o=>o.id===b.id)
   const entry={...b,name:b.name.trim()}
   if(!isV)Object.assign(entry,{published:publish,updated:Date.now()})
   if(old<0||(!isV&&n.books[old].volume!==b.volume)){
    if(old>=0)n.books.splice(old,1)
    n[tab].push(entry)
   }else n[tab][old]=entry
   if(!isV){selected='1:'+b.id;if(kind===1)filter=b.volume}
   await commit(n,publish&&vol(b.volume)?.hidden?'本机可见，所属卷册仍隐藏。':'已保存到本机',files)
  }
  const field=(key,title,type='text',wide=false)=>`<label class="${wide?'wide':''}">${title}<input data-key="${key}" type="${type}" value="${esc(b[key])}"></label>`
  let html
  if(isV){
   html=directoryHeader('漫画活书 · 编卷')+volumePanel(b,c.volumes,b.id,a=>add(a),()=>{b.cover='';editor(d.scrollTop)})+'</div>'
  }else{
   html=`<main><header class="mast studioBar">${btn('‹ 管理',cancel)}<h1 class="studioName">漫画编辑室</h1>${btn('返回手机 ×',close)}</header>`+`<div class="panel"><div class="row">${cover(b,true)}${pick(b.cover?'替换封面':'上传封面',a=>add(a))}</div>
   <div class="fields">${field('name','书名','text',true)}
   ${field('author','作者')+field('date','日期','date')+'<label class="wide" for="comicVolume"><span>所属卷册'+btn('编卷',comicVolumes,'bindVolume')+'</span><select id="comicVolume" aria-label="所属卷册" data-key="volume">'+options(b.volume)+'</select></label>'}
   <label class="wide">简介<textarea data-key="desc" rows="3">${esc(b.desc)}</textarea></label><label class="wide">阅读模式<select id="comicStoryMode" aria-label="阅读模式"><option value="comic" ${b.storyMode!==true?'selected':''}>漫画标注（原版）</option><option value="story" ${b.storyMode===true?'selected':''}>图文剧情</option></select></label></div></div>`
  }
  if(!isV){
   html+=`<div class="tools"><h3>漫画页 · ${b.pages.length}</h3>${pick('批量上传',a=>add(a,b.pages.length),true,false,mediaTypes)}${pick('上传视频',a=>add(a,b.pages.length),true,false,'video/*,.mov,.mp4,.m4v,.webm')}</div><small>支持图片、GIF、MP4、MOV、WebM 等；视频单个不超过 50 MB，按选择顺序追加，保存在本机。PDF 仅保留静帧。</small><div class="pages${b.storyMode===true?' storyPages':''}">`
   b.pages.forEach((p,i)=>{
    const refresh=()=>editor(d.scrollTop)
    html+=`<div class="page"><small>第 ${i+1} 页${isVideo(p)?' · 视频':''}</small>${isVideo(p)?'<div class="videoPreview" data-video-page="'+i+'">'+btn('▶ 预览视频',()=>{const box=q('[data-video-page="'+i+'"]');box.innerHTML=videoTag();loadVideo(box.querySelector('video'),p)})+'</div>':img(p.image)}
    <details class="pageCaption"><summary>${caption(p)?'编辑标注':'写标注'}</summary><textarea rows="3" aria-label="第 ${i+1} 页标注" data-caption="${i}" placeholder="写下这一页的说明">${esc(caption(p))}</textarea></details>
    ${b.storyMode===true?'<label class="storyEdit">剧情正文<textarea rows="9" aria-label="第 '+(i+1)+' 页剧情正文" data-story="'+i+'" placeholder="粘贴或写下这一幕的完整剧情，可分段">'+esc(story(p))+'</textarea></label>':''}
    <div class="tools">${arrows(b.pages,p,other=>{swap(b.pages,i,b.pages.indexOf(other));refresh()})}${pick('插入',a=>add(a,i),true,false,mediaTypes)}${pick('替换',a=>add(a,i,true),false,false,mediaTypes)}${btn('删除',()=>{if(confirm('移除第 '+(i+1)+' 页？')){b.pages.splice(i,1);refresh()}},'danger')}</div></div>`
   })
   html+='</div>'
  }
  html+=isV?volumeButtons(cancel,()=>save(false)):'<div class="row actions">'+(btn('预览',()=>read(b,true))+btn(b.published?'转为草稿':'存草稿',()=>save(false))+btn(b.published?'保存并更新':'本机展示',()=>save(true),'primary'))+'</div></main>'
  show(html,scroll)
  if(!isV){
   q('#comicStoryMode').onchange=e=>{b.storyMode=e.target.value==='story';editor(d.scrollTop)}
   d.querySelectorAll('[data-story]').forEach(el=>{const p=b.pages[Number(el.dataset.story)];el.value=story(p);el.oninput=()=>{p.story=el.value}})
  }
  d.querySelectorAll('[data-caption]').forEach(el=>{
   const page=b.pages[Number(el.dataset.caption)]
   el.value=caption(page)
   el.oninput=()=>{
    if(el.value.trim())page.caption=el.value
    else delete page.caption
    el.previousElementSibling.textContent=caption(page)?'编辑标注':'写标注'
   }
  })
  d.querySelectorAll('[data-key]').forEach(el=>{el.oninput=el.onchange=()=>b[el.dataset.key]=el.value})
  if(isV)q('[data-pick-volume]').onchange=async e=>{
   const id=e.target.value
   if(await leaveEditor())begin(vol(id))
   else e.target.value=vol(b.id)?b.id:''
  }
 }
 async function open(mode,message){
  return task(async()=>{
   listMode=prefs.get('shelf.layout')==='list'
   admin=mode==='studio';tab='books';edit=files=null
   if(!d.open)d.showModal()
   if(themed){
    if(editionIndex>=0){files=c.files;display();return}
    clear();show(directoryHeader('JingYuan collection')+'<p>正在读取卷册…</p></main>')
    await Promise.all([scan().catch(()=>{warning='官方合集暂时无法打开'}),vault().then(items=>{locals=items.sort((a,b)=>b.added-a.added)}).catch(()=>{storageOK=false})])
    const params=new URLSearchParams(location.search),target=params.get('book')
    if(target){
     const at=editions.findIndex(v=>String(v.number)===params.get('volume'))
     if(at>=0){
      await loadIssue(at,false,null,true)
      const r=catalog().rows.find(r=>r.w.id===target)
      if(r)return r.w.online?sharedFront(r):enter(r)
      display();note('未找到分享作品');return
     }
     warning='未找到分享卷册'
    }
    await official();if(warning)note(warning);return
   }
   show('<main><div class="empty">正在打开本机书库…</div></main>')
   try{c=await A.read()}catch{show(top('书库暂时无法打开','BLUEISH SHELL')+blank('浏览器未允许本地存储','请在普通浏览器窗口中打开镜渊城。')+'</main>');return}
   admin?manage():library()
   if(message)note(message)
  })
 }
 function skillTools(w,mode){
  if(!skillApp)return
  kind=4
  d.showModal()
  if(mode==='volume')bindLocal(w?.volumeName||'')
  else exportMenu({w},mode==='online')
 }
 return {editorVolumes,skillTools,art,open,jackets,jacketURL,hide:()=>switchTo(()=>{})}
})()
