function mountOrbits(personal,services){
 const home=$('#apps'),screen=$('#screen')
 const paths={
  manage:'M4 3h12l4 4v14H4z M16 3v5h4 M8 11h7 M8 15h5 M8 18l1.5 1.5L14 15',
  skill:'M8 4l-6 8 6 8 M16 4l6 8-6 8 M14 5l-4 14',
  theater:'M3 4h18v16H3z M6 4v4l3 3-3 3v6 M18 4v4l-3 3 3 3v6 M10 16h4 M11 9l4 3-4 3z',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  news:'M3 4h15v16H4q-1 0-1-1z M18 8h3v10q0 2-3 2 M7 8h7 M7 12h7 M7 16h4',
  shop:'M4 10v10h16V10 M2 9l3-6h14l3 6q-3 5-6 0-4 5-8 0-3 5-6 0 M10 20v-6h4v6',
  settings:'M10 2h4l.7 2.6 2 .9 2.6-1 2 3.5-2 2v4l2 2-2 3.5-2.6-1-2 .9L14 22h-4l-.7-2.6-2-.9-2.6 1-2-3.5 2-2v-4l-2-2 2-3.5 2.6 1 2-.9z M16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
  award:'M6 3h12v5a6 6 0 0 1-12 0z M6 5H2q0 6 5 6 M18 5h4q0 6-5 6 M12 14v6 M7 21h10',
  fishCalendar:'M4 5h16v16H4z M4 9h16 M8 2v6 M16 2v6 M7 15q4-5 8 0l3-2v4l-3-2q-4 5-8 0z',
  atlas:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
  city:'M2 11l10-9 10 9 M5 9v12h5v-7h4v7h5V9',
  music:'M9 17V5l11-2v12 M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0 M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'
 }
 const fishCalendarSvg='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2.7" stroke="#f4fcff" stroke-width="1.65"/><path d="M3 9.5h18M8 3v4M16 3v4" stroke="#f4fcff" stroke-width="1.65" stroke-linecap="round"/><path d="M6.2 15.3c2.5-3.7 5.8-4.2 9.2-.5l3.2-2v5l-3.2-2c-3.4 3.7-6.7 3.2-9.2-.5Z" fill="#a7efff" stroke="#e8fbff" stroke-width=".8" stroke-linejoin="round"/><circle cx="9.3" cy="14.6" r=".7" fill="#16547b"/></svg>'
 const svg=k=>k==='fishCalendar'?fishCalendarSvg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
 const bar=document.createElement('div')
 bar.className='tideStatus'
 bar.innerHTML='<time></time><span></span><svg viewBox="0 0 54 14" fill="currentColor" aria-hidden="true"><path d="M1 12V9h2v3zm4 0V7h2v5zm4 0V4h2v8zm4 0V2h2v10zM18 5Q25-1 32 5l-1.5 1.5Q25 2 19.5 6.5zM21 8q4-4 8 0l-1.5 1.5q-2.5-2-5 0zM23 11q2-2 4 0l-2 2z"/><rect x="35" y="2" width="16" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="37" y="4" width="12" height="6" rx="1"/><path d="M53 5v4" stroke="currentColor"/></svg>'
 screen.prepend(bar)
 const clock=window.mountDeepSeaHeartClock?mountDeepSeaHeartClock(bar):()=>bar.firstChild.textContent=new Date().toTimeString().slice(0,5)
 clock()
 let timer
 new MutationObserver(()=>{
  clearInterval(timer)
  if(device.open){clock();timer=setInterval(clock,10000)}
 }).observe(device,{attributes:true,attributeFilter:['open']})
 function crystalIcon(key){
  const icon=document.createElement('i')
  icon.className='gem'
  const [x,y]=apps[5].icon
  icon.style.backgroundSize=1086/192*100+'%'
  icon.style.backgroundPosition=(x-96)/(1086-192)*100+'% '+(y-96)/(1448-192)*100+'%'
  if(key!=='settings')icon.innerHTML=svg(key)
  return icon
 }
 function orbit(title,entries){
  const n=entries.length
  const group=document.createElement('div')
  group.className='loop'
  group.setAttribute('role','group')
  group.setAttribute('aria-label',title)
  group.innerHTML='<div class="section">'+title+'</div><div class="tideRing"></div>'
  home.append(group)
  const ring=group.children[1]
  const items=entries.map(([label,key,action])=>{
   // Keep navigation unchanged; use a distinct document/checklist for work management.
   if(label==='作品管理'&&key===5)key='manage'
   if(label==='地图设置'&&key==='settings')label='设置'
   const b=button(label,action,ring),icon=document.createElement('i')
   b.prepend(icon)
   if(typeof key==='number'){
    const [x,y]=apps[key].icon,s=key?192:124
    icon.style.backgroundSize=1086/s*100+'%'
    icon.style.backgroundPosition=(x-s/2)/(1086-s)*100+'% '+(y-s/2)/(1448-s)*100+'%'
    if(!key)icon.style.clipPath='circle(45%)'
   }else{
    icon.replaceWith(crystalIcon(key))
   }
   return b
  })
  let pos=entries===services?0:n===4?1.5:1,drag=null,blocked=false
  function draw(p){
   items.forEach((b,i)=>{
    const theta=(i-p)*2*Math.PI/n,x=Math.sin(theta),z=Math.cos(theta)
    const back=n>4&&z<.35
    if(n===4){
     const slot=(i-p+6)%4-2
     const depth=Math.cos(slot*Math.PI/2)
     b.style.transform='translate(-50%,-50%) translate('+slot*24+'cqw,'+depth*5+'cqw) scale('+(.79+.09*depth)+')'
     b.style.zIndex=Math.round(12+10*depth)
     return
    }
    const size=n===3?.88+.12*z:.69+.31*z
    b.style.transform='translate(-50%,-50%) translate('+x*(n===3?37:41)+'cqw,'+z*(n===3?5:10)+'cqw) perspective(360px) rotateY('+(-x*17)+'deg) scale('+size+')'
    b.style.zIndex=Math.round(12+10*z)
    b.classList.toggle('rear',back)
    b.classList.toggle('front',z>.95)
   })
  }
  function turn(p){
   ring.classList.add('turned')
   pos=(Math.round(p-(n===4?.5:0))%n+n)%n+(n===4?.5:0)
   ring.classList.remove('dragging')
   draw(pos)
  }
  ring.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   blocked=false
   e.target.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,p:pos}
  }
  ring.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=drag.x-e.clientX
   if(!blocked&&Math.abs(dx)<6)return
   blocked=true
   ring.setPointerCapture(e.pointerId)
   ring.classList.add('dragging')
   drag.p=pos+dx/(ring.getBoundingClientRect().width*.32)
   draw(drag.p)
  }
  ring.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const delta=drag.p-pos
   turn(blocked&&Math.abs(delta)>.22?pos+Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta))):pos)
   drag=null
  }
  ring.onpointercancel=()=>{drag=null;turn(pos)}
  ring.addEventListener('click',e=>{
   if(blocked&&e.detail){e.stopPropagation();e.preventDefault();blocked=false}
  },true)
  ring.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    turn(pos+(e.key==='ArrowLeft'?-1:1))
    items[Math.floor(pos)].focus({preventScroll:true})
   }
  }
  items.forEach((b,i)=>b.onfocus=()=>{if(b.matches(':focus-visible'))turn(i)})
  draw(pos)
 }
 orbit('我的镜渊终端',personal)
 orbit('城市服务与设置',services)
 const dock=document.createElement('div')
 dock.className='tideDock'
 home.append(dock)
 for(const [label,key,action] of [['音乐','music',()=>$('#mapMusic').click()],['深海鱼历','fishCalendar',openFishCalendar],['设置','settings',openPhoneSettings],['回城','city',()=>device.close()]]){
  const b=button(label,action,dock)
  b.prepend(crystalIcon(key))
 }
}

// Independent calendar, mounted only when the bottom-dock button is selected.
function openFishCalendar(){
 if(document.getElementById('fishCalendarHost'))return
 tilt(0)
 const previous=document.activeElement,host=document.createElement('dialog')
 host.id='fishCalendarHost';host.setAttribute('aria-label','深海鱼历')
 host.style.cssText='position:fixed!important;inset:0!important;margin:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;background:#01040e;overflow:hidden!important;overscroll-behavior:none'
 const frame=document.createElement('iframe');frame.title='深海鱼历'
 frame.style.cssText='position:absolute!important;inset:0!important;display:block!important;width:100%!important;height:100%!important;border:0!important;background:#01040e'
 frame.src='./assets/fish-calendar/index.html?v=136-document-top-arrow'
 frame.setAttribute('scrolling','yes')
 let closed=false
 const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden'
 function leave(){
  if(closed)return;closed=true
  window.removeEventListener('message',message)
  document.body.style.overflow=previousOverflow
  if(host.open)host.close()
  host.remove()
  if(typeof pauseDiary==='function')pauseDiary(false)
  if(previous?.isConnected)previous.focus({preventScroll:true})
 }
 function message(e){if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='deepsea-fish-calendar-exit')leave()}
 window.addEventListener('message',message)
 host.oncancel=e=>{e.preventDefault();leave()}
 host.onclose=leave
 host.append(frame);document.body.append(host);host.showModal()
 if(typeof pauseDiary==='function')pauseDiary(true)
}
