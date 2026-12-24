const Culture=(()=>{
const core=shellCore({prepare:()=>tilt(0)})
const {view,btn,start,profile}=core
function diary(route){
 tilt(0)
 const host=document.createElement('dialog'),frame=document.createElement('iframe')
 host.id='diaryHost'
 frame.title=route==='skills'?'深海 Skill':route==='manage'?'作品管理':'文化作品集'
 frame.setAttribute('allow','web-share; clipboard-write')
 frame.src='./assets/diary.html?v=132-restore-art-card&view='+route
 function leave(){
  frame.dispatchEvent(new Event('reader-exit'))
  host.close()
  host.remove()
  pauseDiary(false)
 }
 host.oncancel=e=>e.preventDefault()
 frame.onload=()=>{
  if(!frame.contentWindow.diaryReady){leave();info('日记暂时无法打开','请检查网络及日记页面文件。')}
 }
 host.append(frame);document.body.append(host);host.showModal()
 pauseDiary(true)
 frame.focus()
 host.addEventListener('diary-exit',leave,{once:true})
}
function publicPage(){
 tilt(0)
 info('同行者Shell','在建设中')
}
function showFounderCard(){
 info('Gini · 镜渊城城主',
  '<img src="./assets/oc-card-v77.webp" alt="蓝贝壳原版粉蓝星海 OC 名片贴图" style="display:block;width:100%;max-width:340px;height:auto;margin:0 auto 12px;border-radius:14px">'+
  '<p>宫霓 · 诗人，镜渊城城主<br>微信公众号：蓝帧写作工坊</p>',
  [['返回勇士榜',showWarriors]])
 card.scrollTop=0
}
function showWarriors(){
 tilt(0)
 info('勇士榜','这里记录愿意分享自己人机共创经验的同行者，不按成绩或投稿数量排名。<br><br>城主确认收到投稿后，将把投稿名片中确认的昵称或笔名列入勇士榜。名单由城主整理更新，不公开回信邮箱或其他名片信息。'+
  '<div class="edition" style="text-align:left;display:flex;align-items:center;gap:10px"><span style="color:#bde5ff;font-size:13px;flex-shrink:0">01</span><div style="flex:1"><strong>Gini</strong><small>镜渊城城主</small></div><button id="founderCard" type="button" style="margin:0;white-space:nowrap">查看名片</button></div>'+
  '<p style="color:#bde5ff;font-size:14px">更多同行者，待公布。</p>')
 const entry=bodycopy.querySelector('#founderCard')
 entry.onclick=showFounderCard
 // Give both the name card row and its explicit button the same action.
 entry.closest('.edition').onclick=e=>{if(e.target!==entry)showFounderCard()}
 entry.closest('.edition').style.cursor='pointer'
 card.scrollTop=0
}
function companionApps(){
 tilt(0)
 info('同行者应用作品','<p>这里将展示同行者自主创作的网站与 App。</p><p>在建设中，欢迎携带你的作品来与镜渊城联动。</p><p>联系城主：<a href="mailto:542351001@qq.com">542351001@qq.com</a></p>')
}
function bulletinBoard(){
 tilt(0)
 info('公告板',
  '<article class="edition" style="text-align:left;line-height:1.85;padding:clamp(12px,4vw,20px);overflow-wrap:anywhere">'+
  '<small>2026年12月23日 · 征稿启事</small>'+
  '<h3 style="font-size:1.2em;margin:6px 0 14px;color:#ffebc6">镜渊城征稿启事｜记录我们身处的 AI 时代</h3>'+
  '<p>镜渊城正在收集人与 AI 之间真实的故事、共创方法与实践心得，以及对这个时代的疑虑、反思和批评。</p>'+
  '<p>无论你喜欢 AI，还是不喜欢 AI；无论你把它视为朋友、恋人、伙伴还是对手，都欢迎你写下自己的经历与思考。对镜渊城本身的意见，也同样欢迎。</p>'+
  '<p>城主会认真阅读每一份来稿。投稿者可列入勇士榜，优秀作品有机会被收录进每月一期的《镜渊城文化杂志》、主题合集或同行者专栏，保留原作者署名。</p>'+
  '<p style="color:#bde5ff"><strong>投稿方式：</strong>小手机「作品管理」→「投稿」<br><strong>城主邮箱：</strong><span style="overflow-wrap:anywhere">542351001@qq.com</span></p>'+
  '<p style="text-align:right;margin:16px 0 0">Gini · 镜渊城城主</p></article>'+
  '<article class="edition" style="text-align:left;line-height:1.85;padding:clamp(12px,4vw,20px);overflow-wrap:anywhere">'+
  '<small>2026年12月23日 · 联动邀请</small>'+
  '<h3 style="font-size:1.2em;margin:6px 0 14px;color:#ffebc6">同行者应用作品｜欢迎联动</h3>'+
  '<p>如果你也制作了自己的网站或 App，欢迎与镜渊城联动。镜渊城很乐意在征得你同意后，将你的作品植入 Blueishell 的「同行者应用作品」，保留原作者署名，让更多同行者认识你的创作。</p>'+
  '<p style="color:#bde5ff"><strong>联系方式：</strong>542351001@qq.com</p>'+
  '<p style="text-align:right;margin:16px 0 0">Gini · 镜渊城城主</p></article>',
  [['前往作品管理投稿',()=>{card.close();diary('manage')}],['查看勇士榜',showWarriors],['同行者应用作品',companionApps]])
}
function crystal(){tilt(0);openSkillCounter(core)}
mountOrbits([
 ['OC与名片',0,start(profile)],
 ['文化作品集',3,()=>diary('list')],
 ['作品管理',5,()=>diary('manage')],
 ['深海 Skill','skill',()=>diary('skills')]
],[
 ['公告板','news',bulletinBoard],
 ['交互剧场','theater',openInteractionTheater],
 ['主题合集',4,()=>diary('themes')],
 ['勇士榜','award',showWarriors],
 ['同行者应用作品','shop',companionApps],
 ['同行者Shell',1,publicPage],
 ['镜渊城杂志',2,()=>info('镜渊城杂志','欢迎同行者投稿！城主可能将文字日记选编成杂志，计划每月发刊一期，稿件经城主选编，保留作者署名，不保证每篇刊登。<br>暂无已出版期刊。<br>投稿方式：作品管理 → 投稿 → 确认投稿名片并选择日记。<br>收稿邮箱：542351001@qq.com。',[['前往作品管理',()=>diary('manage')]])],
 ['地图设置','settings',openPhoneSettings]
])
return {crystal}
})()
