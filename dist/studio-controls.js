'use strict'
const body=document.body, radio=$('.radio'), chat=$('#chat'), pearlPanel=$('#pearl'), tv=$('#video')
const smallDisplay=()=>matchMedia('(max-width:760px), (max-height:520px)').matches
const limit=(v,low,high)=>Math.max(low,Math.min(v,high))
const flag=(key,v)=>body.classList.toggle(key,v)
const contains=k=>body.classList.contains(k)
const pressed=(a,v)=>$('[data-a="'+a+'"]').setAttribute('aria-pressed',String(v))
function reflow(){requestAnimationFrame(()=>{earth.paint()})}
function setView(half){
 flag('horizon',half);pressed('globe',!half);pressed('horizon',half)
 if(!pairParams.has('sample'))save('view',half?'horizon':'globe');earth.reframe();reflow()
}
function setFocus(on){
 flag('focused',on);pressed('focus',on)
 $('[data-a=focus]').title=on?'展开侧窗 · H':'收起侧窗 · H'
 if(on){pearlPanel.hidden=true;hideVideo()}
 reflow()
}
function syncFullscreen(){
 const isFull=!!(document.fullscreenElement||document.webkitFullscreenElement)||contains('theater')
 for(const b of all('[data-a=full],[data-a=starFull]')){
 b.title=(isFull?'退出全屏':'全屏')+' · F'
 b.setAttribute('aria-label',isFull?'退出全屏':'全屏')
 b.innerHTML=icon(isFull?'shrink':'full')
 }
 reflow()
}
async function fullscreen(){
 try{
  if(contains('theater'))flag('theater',false)
  else if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
  else throw 0
 }catch{flag('theater',true);toast('浏览器未开放全屏，已切换为沉浸布局。')}
 syncFullscreen()
}
for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,syncFullscreen)
function resetPosition(el){
 el.style.removeProperty('--dx');el.style.removeProperty('--dy')
}
function front(el){
 const pane=el.closest('.left,.right')||el
 if(pane===tv)return
 all('.front').forEach(f=>f.classList.remove('front'));pane.classList.add('front')
}
function zoom(el){
 resetPosition(el);el.classList.toggle('big');front(el);reflow()
}
function resetLayout(){
 closeBox();showChat(false);setFocus(false);hideVideo();pearlPanel.hidden=true
 for(const el of [radio,chat,pearlPanel,tv]){resetPosition(el);el.classList.remove('big')}
 if(mini)actions.mini();if(contains('folded'))actions.foldFans()
 setView(false)
}
function movable(el){
 const handle=el.querySelector('.bar')
 let start
 handle.title='拖动标题栏移动 · 双击放大或还原'
 el.addEventListener('pointerdown',()=>front(el))
 handle.ondblclick=e=>{if(!e.target.closest('button'))zoom(el)}
 handle.onpointerdown=e=>{
  if(start||e.button!==0||e.target.closest('button')||(smallDisplay()&&(el===chat||el===radio)))return
  const r=el.getBoundingClientRect()
  start={id:e.pointerId,x:e.clientX,y:e.clientY,dx:parseFloat(el.style.getPropertyValue('--dx'))||0,dy:parseFloat(el.style.getPropertyValue('--dy'))||0,r}
  handle.setPointerCapture(e.pointerId);el.classList.add('dragging')
 }
 handle.onpointermove=e=>{
  if(!start||start.id!==e.pointerId)return
  const {r,x,y,dx,dy}=start
  const left=limit(r.x+e.clientX-x,4,innerWidth-r.width-4)
  const top=limit(r.y+e.clientY-y,4,innerHeight-Math.min(innerHeight-8,r.height)-4)
  el.style.setProperty('--dx',left-r.x+dx+'px');el.style.setProperty('--dy',top-r.y+dy+'px')
  if(el===radio)reflow()
 }
 handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{
  if(!start||start.id!==e.pointerId)return
  start=null;el.classList.remove('dragging');reflow()
 }
}
for(const el of [radio,chat,pearlPanel,tv])movable(el)
window.addEventListener('resize',()=>{for(const el of [radio,chat,pearlPanel,tv])resetPosition(el);reflow()})
new ResizeObserver(reflow).observe(radio)
function feedback(){
 const check=(id,label,value,disabled=false)=>'<label class="pref">'+label+'<input type="checkbox" id="'+id+'" '+(value?'checked':'')+(disabled?' disabled':'')+'></label>'
 page('touch','Pearl · 手感与声音',
 '<div class="tester"><button class="glass" data-a="testTouch" aria-label="试一下手感">'+icon('touch')+'试一下</button><div id="touchHint" role="status">轻按一次，感受两下短促的回弹。</div></div>'+
 check('buzz','设备振动',tactile.buzz&&tactile.supported,!tactile.supported)+
 '<p class="small">'+(tactile.supported?'浏览器提供振动接口。实际触感取决于设备和系统设置。':'当前浏览器没有振动接口，可以从按压动效和轻响感受转轮的刻度。')+'</p>'+
 check('tick','转轮与按键的机械轻响',tactile.sound)+
 '<p class="small">在随身听的外圈划动调节音量，或用鼠标滚轮一格格调整。按 HOLD 进入纯听。</p><div class="actions">'+btn('close','完成')+btn('pearl',icon('ipod')+'试试转轮','glass')+'</div>')
 $('#buzz').onchange=e=>{tactile.set('buzz',e.target.checked);if(e.target.checked)actions.testTouch()}
 $('#tick').onchange=e=>{tactile.set('click',e.target.checked);if(e.target.checked)tactile.strike('tick')}
}
function testTouch(){
 const sent=tactile.strike('test')
 $('#touchHint').textContent=sent?'已发出两段振动请求，触感由设备决定。':tactile.sound?'当前使用按压动效与机械轻响。':'当前只显示按压动效。'
 const b=$('.tester button');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')
}
function openPearl(){
 if(smallDisplay()&&chatOpen)showChat(false)
 pearlPanel.hidden=false;front(pearlPanel)
 if(!$('#lcdRecord')){
  $('#pearlInner').innerHTML='<div class="mp"><div class="lcd"><div class="lcdtop">Now Playing <span id="pearlTime"></span></div><div class="record" id="lcdRecord"></div><div class="level"><label for="vol">VOL</label><input id="vol" aria-label="音量" type="range" min="0" max="1" step=".01"><output id="level"></output></div></div><div class="wheel">'+btn('queue','MENU','north')+btn('prev',icon('back'),'west')+btn('next',icon('next'),'east')+btn('quiet','HOLD','south')+btn('play','','play')+'</div></div><button class="footHint" data-a="touch">转动调音量 · HOLD 纯听 · 手感设置</button>'
  const w=$('.wheel'),vol=$('#vol')
  function setLevel(value,fromUser=true){
   const before=Math.round(volume*32)
   volume=limit(value,0,1);audio.volume=volume;vol.value=volume
   const after=Math.round(volume*32)
   if(fromUser&&after!==before){
    tactile.strike('tick')
    w.style.setProperty('--glint',(after*9-144)+'deg')
    w.classList.add('turning');clearTimeout(w.tid);w.tid=setTimeout(()=>w.classList.remove('turning'),540)
   }
   $('#level').textContent=Math.round(volume*100)
   vol.style.setProperty('--prog',volume*100+'%')
  }
  vol.oninput=()=>setLevel(+vol.value)
  setLevel(volume,false)
  let drag,blockClick=false
  const theta=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)}
  w.onpointerdown=e=>{
   blockClick=false
   if(e.button!==0||drag||e.target.closest('.play'))return
   drag={id:e.pointerId,a:theta(e),x:e.clientX,y:e.clientY}
   e.target.setPointerCapture(e.pointerId)
  }
  w.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(!blockClick&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
   blockClick=true
   const a=theta(e),d=a-drag.a;drag.a=a
   setLevel(volume+Math.atan2(Math.sin(d),Math.cos(d))/5)
  }
  w.onpointerup=w.onpointercancel=w.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  w.addEventListener('click',e=>{if(e.detail&&blockClick){e.stopImmediatePropagation();e.preventDefault();blockClick=false}},true)
  w.onwheel=e=>{e.preventDefault();setLevel(volume-.03125*Math.sign(e.deltaY))}
 }
 refreshPearl();syncTime();updatePlay()
}
let lastVideo=null
function videoSheet(){
 page('videoPaste','YouTube · 链接预览',
 '<h2>一支远方传来的视频</h2><form id="linkForm"><label for="link" class="desc">粘贴 YouTube 视频链接</label><input type="url" inputmode="url" id="link" placeholder="https://youtu.be/…" autocomplete="off" value="'+esc(lastVideo?.url||'')+'"><p id="linkResult" aria-live="polite"></p>'+
 '<p class="small">用官方小窗播放。本机音乐会暂停，收起小窗或切到后台会停止预览。</p><div class="actions">'+btn('close','取消')+'<button class="glass" type="submit">'+icon('video')+'打开预览</button></div></form>')
 const url=$('#link'),label=$('#linkResult')
 function validate(force=false){
  const info=parseVideoLink(url.value)
  label.textContent=info?'YouTube　/　'+info.id+(info.start?'　·　从 '+fmt(info.start)+' 起':''):url.value||force?'请粘贴单支视频的分享链接。':'支持 watch、短链接、Shorts 和时间标记。'
  label.classList.toggle('error',!info&&(!!url.value||force));return info
 }
 url.oninput=()=>validate()
 $('#linkForm').noValidate=true
 $('#linkForm').onsubmit=e=>{e.preventDefault();const info=validate(true);if(info)mountVideo(info);else url.focus()}
 validate();url.focus();url.select()
}
function videoNote(text){
 return {id:uid(),key:'yt:'+lastVideo.id,title:lastVideo.name||'YouTube · '+lastVideo.id,artist:lastVideo.artist||here().city+' / Link',art:here().art,time:null,video:lastVideo.url,author:name,text}
}
function mountVideo(link){
 closeBox();audio.pause();pairReset()
 if(together){together=false;announce('本机共听已暂停，正在预览链接。')}
 if(smallDisplay()&&innerHeight<595&&chatOpen)showChat(false)
 pearlPanel.hidden=true;lastVideo=link
 $('#video .bar span').textContent='YouTube · Link';$('#official').href=link.url
 const iframe=document.createElement('iframe')
 iframe.title='YouTube 视频预览';iframe.allowFullscreen=true
 iframe.allow='encrypted-media; fullscreen; picture-in-picture'
 iframe.referrerPolicy='strict-origin-when-cross-origin'
 iframe.src=link.embed
 tv.hidden=false;$('#screen').replaceChildren(iframe)
 resetPosition(tv);flag('previewing',true);syncTime();videoLayout()
 $('#videoLink').title='编辑链接 · 收起时停止预览'
}
function videoLayout(){
 if(tv.hidden)return
 $('#videoChat').textContent=chatOpen?'收起聊天':'打开聊天'
 if(chatOpen){resetPosition(tv);resetPosition(chat);chat.classList.remove('big');tv.classList.remove('big')}
}
function hideVideo(){
 if(tv.hidden)return
 $('#screen').replaceChildren();tv.hidden=true;flag('previewing',false);syncTime()
 $('#videoLink').title='重新打开 YouTube 链接'
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideVideo()})
window.addEventListener('pagehide',hideVideo)
const originalLounge=actions.lounge
Object.assign(actions,{
 globe:()=>setView(false),horizon:()=>setView(true),focus:()=>setFocus(!contains('focused')),full:fullscreen,
 foldFans:()=>{$('[data-a=foldFans]').setAttribute('aria-expanded',String(contains('folded')));body.classList.toggle('folded')},
 zoomRadio:()=>zoom(radio),zoomChat:()=>zoom(chat),zoomPearl:()=>zoom(pearlPanel),zoomVideo:()=>{if(smallDisplay()&&chatOpen)showChat(false);zoom(tv);videoLayout()},
 hidePearl:()=>{pearlPanel.hidden=true},layout:resetLayout,touch:feedback,testTouch,
 video:videoSheet,hideVideo,videoChat:()=>{if(smallDisplay()&&innerHeight<595&&!chatOpen){toast('屏幕太矮，先收起视频再聊天。');return}actions.lounge()},
 lounge:()=>{if(contains('focused'))setFocus(false);if(!chatOpen&&smallDisplay()){if(innerHeight<595)hideVideo();pearlPanel.hidden=true}originalLounge();videoLayout();front(chat)}
})
new MutationObserver(()=>{
 if(!chat.hidden){if(contains('focused'))setFocus(false);if(smallDisplay())pearlPanel.hidden=true;front(chat)}
 reflow()
}).observe(chat,{attributes:true,attributeFilter:['hidden']})
setInterval(()=>{$('#stationTime').textContent=here().city+'　·　'+clock(here())},15000)
const initialView=new URLSearchParams(location.search).get('view')||read('view','horizon')
if(initialView==='horizon'||initialView==='night')setView(true)
if(initialView==='pearl')openPearl()
if(initialView==='night')night(true)
if(initialView==='lounge')showChat(true)
if(pairParams.has('sample')&&parent!==window){
 night(false)
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||!['globe','horizon','lounge','pearl','night'].includes(e.data))return
  if(!$('#quiet').hidden)quiet()
  resetLayout()
  night(e.data==='night')
  if(e.data==='night'||e.data==='horizon')setView(true)
  if(e.data==='lounge')showChat(true)
  if(e.data==='pearl')openPearl()
 })
}

