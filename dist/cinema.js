'use strict'

// One visible YouTube player for personal links, the archive and public rooms.
// Room updates can adjust only a video whose id the visitor has explicitly accepted.
;(()=>{
 const boxVideo=$('#screen'),head=tv.querySelector('.bar'),foot=tv.querySelector('.vtail')
 const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{11}$/.test(id)
 const sec=t=>Number.isFinite(t)?Math.max(0,Math.min(604800,t)):0
 const linkAt=(id,t)=>'https://www.youtube.com/watch?v='+id+(t>=1?'&t='+Math.floor(sec(t))+'s':'')
 const readable=t=>t>=3600?Math.floor(t/3600)+':'+pad(Math.floor(t/60)%60)+':'+pad(Math.floor(t)%60):fmt(t)
 const trim=(s,n=128)=>typeof s==='string'?s.trim().slice(0,n):''
 const button=document.createElement('button')
 button.id='ytDock';button.dataset.a='video';button.title='粘贴 YouTube 链接'
 button.setAttribute('aria-label',button.title)
 button.innerHTML=icon('video')+'<span>YouTube</span>'
 $('#receiver .postscript').prepend(button)

 let active=null, api=null, timer=0
 const legacyHide=hideVideo,legacyNote=videoNote
 window.removeEventListener('pagehide',legacyHide)
 tv.classList.add('cinema')
 tv.setAttribute('aria-label','YouTube 现场与共听')
 head.innerHTML='<button class="cinemaSize" data-a="zoomVideo" type="button">小窗</button><span></span><button class="tiny" data-a="hideVideo" aria-label="关闭并停止视频" type="button">×</button>'
 head.ondblclick=e=>{if(!e.target.closest('button'))actions.zoomVideo()}
 foot.innerHTML='<a id="official" target="_blank" rel="noopener" aria-label="在 YouTube 打开当前时刻">YouTube</a>'+
  '<button type="button" data-a="copyMoment" title="复制此刻的 YouTube 链接">复制此刻</button>'+
  '<button type="button" data-a="video">换链接</button>'+
  '<button type="button" data-a="inviteRoom" id="videoChat">分享至共听室</button>'
 const title=head.querySelector('span'),sizeButton=head.querySelector('.cinemaSize'),official=$('#official')
 const strip=document.createElement('div')
 strip.className='cinemaReadout'
 strip.innerHTML='<i aria-hidden="true"></i><span role="status"></span><time></time>'
 foot.before(strip)
 const readout=strip.querySelector('span'),stamp=strip.querySelector('time')
 function status(text,level=''){
  if(readout.textContent!==text){readout.textContent=text;readout.title=text}
  strip.dataset.level=level
 }
 function iframeAPI(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(api)return api
  api=new Promise((resolve,reject)=>{
   const script=document.createElement('script'),previous=window.onYouTubeIframeAPIReady
   const fail=()=>{
    clearTimeout(timeout)
    if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=previous
    script.remove();api=null;reject(new Error('YouTube API unavailable'))
   }
   function ready(){
    clearTimeout(timeout)
    if(window.YT?.Player)resolve(window.YT)
    else fail()
    if(typeof previous==='function')previous()
   }
   const timeout=setTimeout(fail,14000)
   window.onYouTubeIframeAPIReady=ready
   script.src='https://www.youtube.com/iframe_api'
   script.referrerPolicy='strict-origin-when-cross-origin'
   script.async=true;script.onerror=fail
   document.head.append(script)
  })
  return api
 }
 function visible(s){
  if(!s||s!==active||document.hidden||tv.hidden||modal.open)return false
  if(document.fullscreenElement===s.frame)return true
  const r=boxVideo.getBoundingClientRect(),vp=window.visualViewport
  const x=vp?.offsetLeft||0,y=vp?.offsetTop||0
  const w=Math.max(0,Math.min(r.right,x+(vp?.width||innerWidth))-Math.max(x,r.left))
  const h=Math.max(0,Math.min(r.bottom,y+(vp?.height||innerHeight))-Math.max(y,r.top))
  return r.width>=200&&r.height>=200&&w*h>r.width*r.height*.55
 }
 function frameState(s){
  if(!s.ready)return -1
  try{return s.player.getPlayerState()}catch{return -1}
 }
 function position(s){
  if(!s.ready||[-1,5].includes(frameState(s)))return s.start
  try{return sec(s.player.getCurrentTime())}catch{return s.start}
 }
 function sameVideo(s){
  if(!s.ready)return true
  try{
   const url=s.player.getVideoUrl()
   const current=url&&parseVideoLink(url)
   return !current||current.id===s.id
  }catch{return false}
 }
 function snapshot(){
  const s=active
  if(!s||tv.hidden||s.error||!sameVideo(s))return null
  return {id:s.id,seconds:position(s),playing:frameState(s)===1,title:s.title}
 }
 function display(s){
  if(s!==active)return
  if(!sameVideo(s)){
   s.remote=null
   status('已切换视频，重新粘贴链接即可共听','warn')
   $('#videoChat').disabled=true
   return
  }
  const t=position(s)
  if(s.tick!==Math.floor(t)){
   s.tick=Math.floor(t)
   stamp.textContent=readable(t)
   official.href=linkAt(s.id,t)
   lastVideo.url=official.href
  }
  if(s.ready&&!s.error&&frameState(s)===1&&!visible(s))s.player.pauseVideo()
 }
 function detach(){
  if(!active?.remote)return
  active.remote=null
  status('已退出跟随，可自行播放')
 }
 function message(s){
  if(s!==active||s.error)return
  const code=frameState(s)
  const label=({1:'正在播放',2:'暂停',3:'正在缓冲',0:'已结束'})[code]||'点画面播放'
  status((s.remote?'共听中 · ':'')+label,code===1?'playing':'')
 }
 function adjust(s){
  if(!s.remote||!s.ready||s.error||!visible(s)||!sameVideo(s)||(s.blocked&&s.remote.playing))return
  const r=s.remote,now=performance.now(),code=frameState(s)
  const t=sec(r.seconds+(r.playing?(now-r.when)/1000:0))
  try{
   if(code===3&&r.playing)return
   const lag=Math.abs(position(s)-t)
   if(lag>(r.playing?1.75:.65)&&(!r.playing||now-s.lastSeek>1600)){
    s.lastSeek=now
    if(!r.playing&&code!==2){
     s.start=t;s.player.cueVideoById({videoId:s.id,startSeconds:t})
    }else s.player.seekTo(t,true)
   }
   else if(!r.playing&&(code===1||code===3))s.player.pauseVideo()
   if(r.playing&&code!==1&&!s.blocked&&now-s.lastPlay>1200){
    s.lastPlay=now;s.player.playVideo()
   }
  }catch{status('同步暂不可用，请手动播放','warn')}
 }
 function follow(state,accepted=false){
  if(!state||!valid(state.id)||!Number.isFinite(state.seconds)||typeof state.playing!=='boolean'||document.hidden)return false
  if(accepted===true){
   if(!active||active.id!==state.id||!sameVideo(active)||active.error){
    if(!open({id:state.id,start:state.seconds,title:state.title,large:false}))return false
   }
   active.blocked=false
  }else if(!active?.remote||active.id!==state.id)return false
  const s=active
  if(!s||s.error||s.id!==state.id||!sameVideo(s))return false
  s.remote={seconds:sec(state.seconds),playing:state.playing,when:performance.now()}
  if(s.ready)adjust(s)
  return true
 }
 function stop(){
  const s=active
  active=null
  clearInterval(timer)
  if(s){
   clearTimeout(s.timeout)
   try{s.player?.destroy()}catch{}
  }
  legacyHide()
  flag('cinemaWide',false)
  tv.classList.remove('big')
  resetPosition(tv)
 }
 function renderSize(large){
  if(!active)return
  resetPosition(tv)
  flag('cinemaWide',large)
  tv.classList.toggle('big',large)
  sizeButton.textContent=large?'小窗':'大屏'
  sizeButton.setAttribute('aria-label',large?'切换至听歌小窗':'展开现场大屏')
  sizeButton.title=large?'收回小窗':'展开现场大屏'
 }
 async function attach(s){
  let YT
  try{
   YT=await iframeAPI()
   if(active!==s)return
   s.player=new YT.Player(s.frame,{
    host:'https://www.youtube-nocookie.com',
    events:{
     onReady:e=>{
      if(active!==s)return
      clearTimeout(s.timeout)
      s.player=e.target;s.ready=true
      if(!s.error){message(s);adjust(s);display(s)}
     },
     onStateChange:e=>{
      if(active!==s)return
      if(e.data===1){s.blocked=false;audio.pause()}
      message(s);display(s)
     },
     onAutoplayBlocked:()=>{
      if(active!==s)return
      s.blocked=true
      status('浏览器需要你点一次画面播放','warn')
     },
     onError:e=>{
      if(active!==s)return
      s.error=true;s.remote=null;clearTimeout(s.timeout)
      $('#videoChat').disabled=true
      status(({2:'无效的视频链接',5:'浏览器无法播放',100:'视频不可用',101:'作者未开放嵌入',150:'作者未开放嵌入',153:'播放器来源验证失败'})[e.data]||'播放失败','warn')
      readout.textContent+='，可尝试在 YouTube 打开'
     }
    }
   })
  }catch{
   if(s===active)status('同步未连接，可在画面内手动播放','warn')
  }
 }
 function open({id,start=0,title:caption,large=false,artist='',name:videoName=''}={}){
  if(!valid(id)||document.hidden)return false
  if(innerWidth<274||innerHeight<290){toast('请扩大窗口后再打开视频。');return false}
  const t=sec(start),text=trim(caption)||'YouTube · '+id
  if(active)stop()
  closeBox()
  if(contains('focused'))setFocus(false)
  audio.pause();pairReset()
  if(together){together=false;announce('本机共听已暂停。')}
  if(smallDisplay()&&innerHeight<595&&chatOpen)showChat(false)
  pearlPanel.hidden=true
  lastVideo={id,start:t,url:linkAt(id,t),name:trim(videoName)||text,artist:trim(artist)||'YouTube'}
  const frame=document.createElement('iframe')
  const s=active={id,title:text,start:t,frame,tick:-1,ready:false,remote:null,blocked:false,lastPlay:-Infinity,lastSeek:-Infinity}
  frame.title='YouTube · '+text
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  frame.allowFullscreen=true
  const src=new URL('https://www.youtube-nocookie.com/embed/'+id)
  src.searchParams.set('playsinline','1')
  src.searchParams.set('rel','0')
  src.searchParams.set('enablejsapi','1')
  if(/^https?:$/.test(location.protocol))src.searchParams.set('origin',location.origin)
  if(t>=1)src.searchParams.set('start',Math.floor(t))
  frame.src=src.href
  tv.hidden=false;flag('previewing',true)
  title.textContent=text;title.title=text
  $('#videoChat').disabled=false
  status('正在连接 YouTube')
  renderSize(Boolean(large))
  boxVideo.replaceChildren(frame)
  syncTime();videoLayout();display(s)
  $('#videoLink').title='换一个 YouTube 链接'
  s.timeout=setTimeout(()=>{
   if(s===active&&!s.ready)status('连接较慢，可尝试在 YouTube 打开','warn')
  },15000)
  timer=setInterval(()=>display(s),450)
  attach(s)
  return true
 }
 function fromArchive(link){
  const artist=trim(link.artist),name=trim(link.name)
  return open({...link,title:[artist,name].filter(Boolean).join(' · '),large:Boolean(artist&&name)})
 }
 function layout(){
  if(!active)return
  if(chatOpen||contains('inSalon')){
   resetPosition(tv)
   if(chatOpen){resetPosition(chat);chat.classList.remove('big')}
   if(innerWidth<=840)renderSize(false)
  }
 }
 async function copyMoment(){
  const data=snapshot()
  if(!data){toast('请先打开一支可播放的视频。');return}
  const url=linkAt(data.id,data.seconds)
  try{
   await navigator.clipboard.writeText(url)
   if(active?.id!==data.id)return
   status('已复制 '+readable(data.seconds)+' 的视频链接')
  }catch{
   if(active?.id!==data.id)return
   status('长按或右击 YouTube 可复制时刻链接','warn')
  }
 }
 function personalLink(){
  videoSheet()
  const form=$('#linkForm')
  const hint=form.querySelector('.small')
  hint.textContent='保留 YouTube 画面与控件。切到后台或关闭窗口会停止播放。想关掉画面，可导入本地音乐并使用 HOLD。'
  const caption=document.createElement('input')
  caption.type='text'
  caption.maxLength=95
  caption.placeholder='给朋友看的标题（选填）'
  caption.setAttribute('aria-label','视频标题（选填）')
  form.insertBefore(caption,hint)
  const row=document.createElement('div')
  row.className='cinemaChoices'
  row.innerHTML='<label><input type="radio" value="small" name="viewMode" checked>听歌小窗</label><label><input type="radio" value="wide" name="viewMode">现场大屏</label>'
  form.insertBefore(row,hint)
  form.querySelector('[type=submit]').textContent='打开播放器'
  const original=form.onsubmit
  form.onsubmit=e=>{
   const wide=form.elements.viewMode.value==='wide'
   original(e)
   if(!active)return
   const label=trim(caption.value,95)
   if(label){
    active.title=lastVideo.name=title.textContent=title.title=label
    active.frame.title='YouTube · '+label
   }
   if(wide)renderSize(true)
  }
 }
 mountVideo=fromArchive
 hideVideo=stop
 videoLayout=layout
 videoNote=text=>{
  if(active)display(active)
  return legacyNote(text)
 }
 Object.assign(actions,{
  video:personalLink,hideVideo:stop,copyMoment,
  zoomVideo:()=>{if(active)renderSize(!tv.classList.contains('big'))},
  inviteRoom:()=>{
   if(!snapshot())return
   if(!window.LDClub?.shareVideo){status('共听室暂不可用，可复制此刻','warn');return}
   window.LDClub.shareVideo()
  }
 })
 window.addEventListener('pagehide',stop)
 window.addEventListener('resize',layout)
 new MutationObserver(layout).observe(body,{attributes:true,attributeFilter:['class']})
 window.LDCinema={open,stop,snapshot,follow,detach}
})()
