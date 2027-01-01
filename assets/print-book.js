// A4, points. Each font bank embeds only used outlines with a Unicode map.
const W=595.28,H=841.89,M=54,L=W-2*M
const num=x=>+x.toFixed(3)
const hex=x=>x.toString(16).padStart(2,'0')
const unicode=s=>s.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')
async function outlines(group){
 const r=await fetch(new URL('./pdf-font/'+group+'.bin',import.meta.url))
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
  const info=add('<< /Title <FEFF'+unicode(title)+'> /Creator (blueishell) >>')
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
export async function publishPDF({name,k,list,volume},get,draw,progress=()=>{},edition={mode:'city'}){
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
    const blob=await asset(p.image)
    const narrative=w.storyMode===true&&typeof p.story==='string'?p.story:''
    if(p.media==='video'){
     let frame
     try{frame=await SeaArchive.videoFrame(blob)}catch{}
     const caption=[frame?videoLabel:videoUnavailable,p.caption].filter(Boolean).join('\n')
     if(frame)await picture(frame,true,caption,!!narrative)
     else{if(y>M)page();text(caption);if(!narrative)y=H-M}
    }else await picture(blob,true,p.caption,!!narrative)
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
