'use strict'
const find=s=>document.querySelector(s)
const display=find('#display')
const explanations={
 sky:'点 Long Distance 进入暗房，划过合照拨开星尘。独立打开后可滚动或倒退。',
 clusters:'拖动底部的距离条。悬停或轻触合照摊开唱片，点 CD 选一张带去聊天。',
 galaxy:'拖动唱片翻阅年代，点开档案聊一首歌。独立打开后可用滚轮探索。',
 horizon:'拖动地球，点亮一座城市。按下两侧窗格图标，收起乐迷和推荐曲。',
 globe:'拖地球，或拨动底座滚轴。按左右小键拜访下一位乐迷。',
 pearl:'在外圈划动改变音量。按中间的圆键播放，按 HOLD 只留下声音。',
 lounge:'打一句话发给这座城市，点自己气泡下的「留在歌里」。这里的乐迷是演示角色。',
 night:'在银蓝色的地球上找一座城市。窗口可以收起，歌曲会一直放下去。'
}
if(display){
 const frame=display.querySelector('iframe')
 function size(){
  const w=display.clientWidth,phone=w<660
  const width=phone?Math.max(360,w):Math.max(1080,w)
  const height=phone?Math.min(924,Math.max(844,w+423)):Math.round(width*.646)
  frame.style.width=width+'px';frame.style.height=height+'px'
  frame.style.transform='scale('+(w/width)+')';display.style.height=Math.round(w/width*height)+'px'
 }
 new ResizeObserver(size).observe(display);size()
 const controls=document.querySelectorAll('[data-view]')
 for(const button of controls)button.onclick=()=>{
  const view=button.dataset.view
  for(const t of controls)t.setAttribute('aria-pressed',String(t===button))
  frame.contentWindow.postMessage(view,location.origin)
  find('#open').href='./?view='+view;find('#explain').textContent=explanations[view]
 }
}
function soundLabel(){find('#quietKey').textContent=tactile.sound?'关闭轻响':'打开轻响';find('#quietKey').setAttribute('aria-pressed',String(!tactile.sound))}
soundLabel()
find('#quietKey').onclick=()=>{tactile.set('click',!tactile.sound);soundLabel();tactile.strike('tick')}
find('#press').onclick=e=>{
 const sent=tactile.strike('test')
 find('#result').textContent=sent?'已请求两下振动，实际触感取决于设备。':tactile.sound?'当前是按压回弹和机械轻响。':'当前只显示按压回弹。'
 const b=e.currentTarget;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')
}
find('#steps').oninput=e=>{
 tactile.strike('tick')
 const n=Math.round(e.target.value*100/32)
 find('#num').textContent=n;e.target.style.setProperty('--prog',n+'%')
}
find('#steps').style.setProperty('--prog','72%')
let marked=false
find('#quote').onclick=()=>{
 tactile.strike();marked=!marked
 find('#moment').textContent=marked?'0:11　/　已标记 · 再点取消':'0:11　/　点气泡试留一句'
}
const inks=['#FCF5F1','#DCD1EE','#7B69A4','#F5A33F','#23202A','#171524']
for(const c of inks){
 const b=document.createElement('button');b.innerHTML='<i style="background:'+c+'"></i>'+c
 b.onclick=async()=>{try{await navigator.clipboard.writeText(c);find('#hex').textContent='已复制　'+c}catch{find('#hex').textContent='色值　'+c}}
 find('#chips').append(b)
}
const dlg=find('#enlarge')
for(let i=0;i<9;i++){
 const b=document.createElement('button'),style='--cx:'+i%3*50+'%;--cy:'+Math.floor(i/3)*50+'%'
 b.className='cover';b.style.cssText=style;b.setAttribute('aria-label','查看唱片封套 '+(i+1))
 b.onclick=()=>{find('#shut i').style.cssText=style;dlg.showModal()}
 find('#prints').append(b)
}
dlg.onclick=()=>dlg.close()
