// Static publication: ZIP32 STORE, one input buffer at a time.
const Online=(()=>{
 const root='./collection/',enc=new TextEncoder()
 const table=Array.from({length:256},(_,v)=>{
  for(let i=0;i<8;i++)v=(v>>>1)^((v&1)?0xedb88320:0)
  return v
 })
 async function zip(entries){
  const body=[],index=[]
  let offset=0
  function record(length,fields){
   const bytes=new Uint8Array(length),v=new DataView(bytes.buffer)
   for(const [pos,n,size] of fields)v[size===4?'setUint32':'setUint16'](pos,n,true)
   return bytes
  }
  for(const [path,file] of entries){
   const name=enc.encode(path)
   if(offset+file.size+name.length+30>=4294967295||entries.size>=65535)throw Error('请拆分为较小的卷')
   let crc=-1
   const bytes=new Uint8Array(await file.arrayBuffer())
   for(let i=0;i<bytes.length;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8)
   const fields=[[4,20],[6,2048],[12,33],[14,~crc,4],[18,file.size,4],[22,file.size,4],[26,name.length]]
   body.push(record(30,[[0,0x04034b50,4],...fields]),name,file)
   index.push(record(46,[[0,0x02014b50,4],[4,20],...fields.map(([p,n,s])=>[p+2,n,s]),[42,offset,4]]),name)
   offset+=30+name.length+file.size
  }
  const dir=new Blob(index)
  if(offset+dir.size>=4294967295)throw Error('请拆分为较小的卷')
  return new Blob([...body,dir,record(22,[[0,0x06054b50,4],[8,entries.size],[10,entries.size],[12,dir.size,4],[16,offset,4]])],{type:'application/zip'})
 }
 const pad=i=>String(i).padStart(3,'0')
 async function pack(number,name,desc,k,list,get,fonts=[]){
  const folder='volume-'+pad(number)+'/',entries=new Map()
  const json=(path,obj)=>entries.set(folder+path,new Blob([JSON.stringify(obj,null,2)]))
  const volume={number,name,desc,books:[]}
  for(const w of list){
   const base='book-'+w.id+'/',assets=new Map()
   async function asset(id,cover=false){
    if(!id)return ''
    if(assets.has(id))return assets.get(id)
    const blob=await get(id)
    if(!blob?.size)throw Error('缺少图片，无法出版')
    const ext=blob.type==='video/quicktime'?'mov':blob.type==='video/x-m4v'?'m4v':blob.type.split('/')[1]?.replace(/[^a-z0-9]/gi,'')||'bin'
    const path=(cover?'cover':'pages/'+id)+'.'+ext
    entries.set(folder+base+path,blob);assets.set(id,path);return path
   }
   const summary={id:w.id,k,title:k===1?w.name:w.title,author:w.author,date:w.date,desc:w.desc||'',jacket:w.jacket,...(k===1&&w.storyMode===true?{storyMode:true}:{})}
   const pages=[]
   const cover=await asset(w.cover,true)
   // A first-page jacket is rendered separately; no page resources on the shelf.
   let jacket=cover
   if(!cover&&w.jacket==='first'&&w.pages?.length){
    const canvas=document.createElement('canvas')
    await Culture.directory.thumbnail(canvas,w.pages[0],true)
    const pic=await new Promise(ok=>canvas.toBlob(ok,'image/png'))
    if(pic){jacket='cover.png';entries.set(folder+base+jacket,pic)}
   }
   for(let j=0;j<(w.pages.length||1);j++){
    const p=w.pages[j]
    if(k===1){pages.push({...p,image:await asset(p.image)});continue}
    const page=structuredClone(p||null)
    if(page)for(const layer of [page.background,...page.layers].filter(Boolean))if(layer.img)layer.img=await asset(layer.img)
    const images=[]
    if(!j)for(const id of w.images)images.push(await asset(id))
    const path='pages/'+pad(j+1)+'.json'
    json(base+path,{page,text:j?'':w.text,images,imageOffsets:j?[]:w.imageOffsets})
    pages.push({id:p?.id,path})
   }
   const faces=[]
   for(const f of fonts)if(JSON.stringify(w).includes('F'+f.id)){
    const path='font-'+f.id+'.bin',blob=await get(f.id)
    if(!blob)throw Error('缺少字体')
    entries.set(folder+base+path,blob);faces.push({family:'F'+f.id,path})
   }
   const {font,size,color,bold,italic,align,line,link}=w
   json(base+'book.json',{...summary,font,size,color,bold,italic,align,line,link,faces,pageCount:pages.length,pages})
   volume.books.push({...summary,cover:jacket?base+jacket:'',path:base+'book.json'})
  }
  json('volume.json',volume)
  return {blob:await zip(entries),folder}
 }
 function resolve(path,base){
  if(!/^[a-z0-9_./-]+$/i.test(path)||path.startsWith('/')||path.includes('..'))throw Error('出版路径无效')
  return new URL(path,base).href
 }
 async function json(url){
  const res=await fetch(url,{cache:'no-cache'})
  if(!res.ok)throw Error('读取失败')
  return res.json()
 }
 async function catalog(append){
  const base=new URL(root,location.href)
  const known=new Map(), probes=new Map()
  let failed=false
  async function optional(url){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000)
   try{
    const res=await fetch(url,{cache:'no-cache',signal:ctl.signal})
    if(res.status===404||res.status===403)return null
    if(!res.ok)throw Error()
    return await res.json()
   }catch{failed=true;return null}finally{clearTimeout(timer)}
  }
  function probe(number){
   if(!probes.has(number)){
    const url=resolve('volume-'+pad(number)+'/volume.json',base)
    probes.set(number,optional(url).then(v=>{
     if(!v)return null
     if(v.number!==number||typeof v.name!=='string'||!Array.isArray(v.books)){failed=true;return null}
     return {number,name:v.name,url,manifest:v}
    }))
   }
   return probes.get(number)
  }
  const target=Number(new URL(location.href).searchParams.get('volume'))
  const [legacy,direct,first]=await Promise.all([
   optional(new URL('catalog.json',base)),
   Number.isInteger(target)&&target>0&&target<=99999?probe(target):null,
   Promise.all([1,2,3].map(probe))
  ])
  for(const v of Array.isArray(legacy?.volumes)?legacy.volumes:[]){
   if(!Number.isInteger(v?.number)||v.number<1||typeof v.path!=='string')continue
   try{known.set(v.number,{...v,url:resolve(v.path,base),manifest:null})}catch{failed=true}
  }
  function add(item){
   if(!item)return
   const old=known.get(item.number)
   if(old?.url===item.url)old.manifest=item.manifest
   if(!old)known.set(item.number,item)
  }
  first.forEach(add);add(direct)
  if(!known.size&&failed)throw Error('卷目录读取失败')
  // Keep the first render independent of later volumes. Never fetch book bodies here.
  async function more(){
   let misses=0
   for(let start=1;start<=99999&&misses<3;start+=3){
    const batch=await Promise.all([start,start+1,start+2].map(n=>known.get(n)||probe(n)))
    const extra=[]
    for(const v of batch){
     if(!v){misses++;continue}
     misses=0
     if(!known.has(v.number)){add(v);extra.push(v)}
    }
    if(extra.length)append(extra)
   }
  }
  if(append&&known.size)setTimeout(more,0)
  return [...known.values()]
 }
 async function volume(item){
  const v=item.manifest||await json(item.url)
  if(v.number!==item.number||!Array.isArray(v.books))throw Error('卷号不匹配')
  item.desc=v.desc
  const rows=v.books.map(b=>({...b,name:b.title,type:b.k===3?'自由手账':'文字日记',published:true,cover:b.cover?resolve(b.cover,item.url):'',online:resolve(b.path,item.url),number:v.number}))
  return {name:v.name,works:rows.filter(b=>b.k!==1),comics:{books:rows.filter(b=>b.k===1),volumes:[],files:new Map()}}
 }
 const live=new WeakSet()
 async function book(row){
  const b=await json(row.online)
  if(row.id!==b.id||!b.pages?.length||b.k!==row.k)throw Error('作品信息不匹配')
  for(const face of b.faces||[]){
   if(!/^F[a-f0-9]{32}$/.test(face.family))continue
   if(!Array.from(document.fonts).some(f=>f.family===face.family)){
    const font=new FontFace(face.family,'url("'+resolve(face.path,row.online)+'")')
    document.fonts.add(await font.load())
   }
  }
  const work={...row,...b,online:row.online,number:row.number}
  live.add(work);return work
 }
 async function page(book,index){
  const p=book.pages[index]
  if(book.k===1)return resolve(p.image,book.online)
  const data=await json(resolve(p.path,book.online))
  const ids=new Set(data.images)
  if(data.page)for(const o of [data.page.background,...data.page.layers])if(o?.img)ids.add(o.img)
  const blobs=new Map()
  await Promise.all([...ids].map(async id=>{
   const res=await fetch(resolve(id,book.online))
   if(!res.ok)throw Error('插图读取失败')
   blobs.set(id,await res.blob())
  }))
  return {data,blobs}
 }
 function workURL(b){
  const url=new URL('diary.html',location.href)
  url.search=new URLSearchParams({view:'themes',volume:b.number,book:b.id,card:'59'})
  return url
 }
 let restore=[]
 window.frameElement?.addEventListener('reader-exit',resetCard)
 function resetCard(){
  for(const undo of restore.splice(0).reverse())undo()
 }
 function card(b){
  resetCard()
  const title=b.title||b.name||'镜渊城作品'
  const desc=[b.author,b.desc].filter(Boolean).join(' · ').slice(0,180)||'镜渊城 · 第'+b.number+'卷'
  const image=b.cover||(b.k!==1?new URL(SeaBooks.jacketURL(b),location.href).href:'')
  const docs=[document]
  if(window.frameElement?.closest('#diaryHost'))docs.push(parent.document)
  for(const doc of docs){
   const original=doc.title
   restore.push(()=>{doc.title=original})
   doc.title=title
   function set(tag,key,name,attr,value){
    const old=doc.head.querySelector(tag+'['+key+'="'+name+'"]')
    const node=doc.createElement(tag)
    node.setAttribute(key,name)
    node.setAttribute(attr,value)
    if(old)old.replaceWith(node)
    else doc.head.append(node)
    restore.push(()=>old?node.replaceWith(old):node.remove())
   }
   const og=(name,value)=>set('meta','property','og:'+name,'content',value)
   og('title',title);og('description',desc);og('type','book');og('url',workURL(b).href)
   set('meta','name','description','content',desc)
   if(image){
    og('image',image)
    for(const rel of ['icon','apple-touch-icon','image_src'])set('link','rel',rel,'href',image)
   }
  }
 }
 async function share(b,button){
  const url=workURL(b)
  const title=b.title||b.name||'镜渊城作品'
  const host=document.createElement('div')
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
   dialog{box-sizing:border-box;width:min(345px,92vw);max-height:88dvh;padding:20px;border:1px solid #95dfff55;border-radius:24px;background:linear-gradient(145deg,#124464,#041732 75%);color:#fff;font:15px/1.5 system-ui;box-shadow:0 16px 56px #00102488}
   dialog::backdrop{background:#000e26a6;backdrop-filter:blur(5px)}
   header,article{display:flex;align-items:center;gap:14px}
   header{justify-content:space-between;color:#ffe0a2;letter-spacing:2px}
   article{margin:18px 0;overflow-wrap:anywhere}
   img{width:68px;aspect-ratio:3/4;object-fit:contain;border-radius:7px}
   strong{display:block;font:600 20px/1.45 serif;max-height:5.8em;overflow:auto}
   small,p{color:#c3ddee;font-size:13px}p{margin:12px 0 0}
   button,input{box-sizing:border-box;width:100%;padding:11px;border:1px solid #a3dafa54;border-radius:14px;background:#ffffff0b;color:#ffdfa3;font:inherit;cursor:pointer}
   header button{width:36px;padding:4px;border-radius:50%}
   #send{background:linear-gradient(110deg,#ffefbf,#efc482);color:#072242;font-weight:600;margin-bottom:9px}
   input{margin-top:10px;color:white;font-size:16px}
  </style><dialog aria-label="分享作品"><header>分享作品<button aria-label="关闭">×</button></header>
  <article><img hidden alt=""><div><strong></strong><small></small></div></article>
  <button id="send">打开系统分享</button><button id="copy">复制作品链接</button>
  <input hidden readonly aria-label="作品链接"><p role="status"></p></dialog>`
  const q=s=>root.querySelector(s),panel=q('dialog'),hint=q('p'),send=q('#send')
  q('strong').textContent=title
  q('small').textContent=[b.author,'镜渊城 · 第'+b.number+'卷'].filter(Boolean).join(' · ')
  if(b.cover){
   const img=q('img')
   img.onload=()=>img.hidden=false
   img.src=b.cover
  }
  const data={title,url:url.href}
  send.hidden=!navigator.share||!!(navigator.canShare&&!navigator.canShare(data))
  hint.textContent=send.hidden?'复制链接后，粘贴到微信聊天即可。':'在系统分享面板中选择微信，或复制链接发给好友。'
  send.onclick=async()=>{
   try{await navigator.share(data);panel.close()}
   catch(e){if(e.name!=='AbortError')hint.textContent='当前浏览器无法打开系统分享，请复制链接发到微信。'}
  }
  q('#copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(url.href);hint.textContent='已复制，可以粘贴到微信聊天了。'}
   catch{
    const input=q('input')
    input.hidden=false;input.value=url.href;input.focus();input.select()
    hint.textContent='请长按上方链接复制。'
   }
  }
  q('header button').onclick=()=>panel.close()
  panel.onclose=()=>{host.remove();button?.focus?.({preventScroll:true})}
  document.body.append(host);panel.showModal()
 }
 function picture(el,url){
  el.alt='加载中…'
  el.onload=()=>{el.alt=''}
  el.onerror=()=>{
   const retry=document.createElement('button')
   retry.textContent='重新加载'
   retry.onclick=()=>{retry.replaceWith(el);el.src=url}
   el.replaceWith(retry)
  }
  el.src=url
 }
 return {live,catalog,volume,book,page,share,picture,pack,card,resetCard}
})()
