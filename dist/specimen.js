'use strict'
const find=s=>document.querySelector(s)
const live=find('#live'),display=find('#display'),frame=display.querySelector('iframe')
const controls=[...live.querySelectorAll('[data-view]')]
const sizes=[...document.querySelectorAll('[data-size]')]
const compact=matchMedia('(max-width: 760px)')
let phone=false,selected='sky',pending=null
function size(){
 const available=live.clientWidth
 if(!available)return
 const small=compact.matches||phone
 const width=small?(compact.matches?Math.max(320,available):390):Math.max(978,available)
 const height=small?(compact.matches?Math.max(678,Math.min(890,innerHeight-162)):844):Math.max(Math.round(width*.54),Math.min(Math.round(width*.695),innerHeight-171),658)
 const scale=Math.min(1,available/width,phone&&!compact.matches?Math.max(.7,(innerHeight-176)/height):1)
 frame.style.width=width+'px';frame.style.height=height+'px'
 frame.style.transform='scale('+scale+')'
 display.style.width=Math.floor(width*scale)+'px'
 display.style.height=Math.round(height*scale)+'px'
 display.classList.toggle('phone',phone&&!compact.matches)
}
new ResizeObserver(size).observe(live)
window.addEventListener('resize',size)
size()
for(const button of sizes)button.onclick=()=>{
 phone=button.dataset.size==='phone'
 for(const b of sizes)b.setAttribute('aria-pressed',String(b===button))
 size()
}
function sendView(){
 if(!pending||frame.contentDocument?.readyState!=='complete')return
 frame.contentWindow.postMessage(pending,location.origin)
 pending=null
}
frame.addEventListener('load',sendView)
for(const button of controls)button.onclick=()=>{
 selected=button.dataset.view
 for(const b of controls)b.setAttribute('aria-pressed',String(b===button))
 pending=selected
 sendView()
 const open=find('#open')
 open.href='./?view='+selected
 open.setAttribute('aria-label','在新标签页打开'+button.textContent)
 frame.title='Long Distance · '+button.textContent
 find('#explain').hidden=selected!=='lounge'
}
function soundLabel(){
 const b=find('#quietKey')
 b.textContent=tactile.sound?'静音':'开声'
 b.setAttribute('aria-pressed',String(tactile.sound))
}
soundLabel()
find('#quietKey').onclick=()=>{
 tactile.set('click',!tactile.sound)
 soundLabel()
 tactile.strike('tick')
 find('#result').textContent=tactile.sound?'按键音开启':'已静音'
}
find('#press').onclick=e=>{
 const sent=tactile.strike('test')
 find('#result').textContent=sent?'已请求振动':tactile.sound?'轻响':'静音'
 const b=e.currentTarget;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')
}
function scaleLabel(){
 const bar=find('#steps'),n=Math.round(bar.value*100/32)
 bar.style.setProperty('--prog',n+'%')
 find('#num').textContent=n
 find('#position').textContent=bar.value+' / 32'
}
find('#steps').oninput=()=>{tactile.strike('tick');scaleLabel()}
scaleLabel()
let marked=false
find('#quote').onclick=e=>{
 tactile.strike();marked=!marked
 e.currentTarget.setAttribute('aria-pressed',String(marked))
 e.currentTarget.title=marked?'取消标记':'标记这一秒'
 find('#moment').textContent=marked?'00:11 · 已标记':'00:11'
}
const inks=['#FCF5F1','#DCD1EE','#7B69A4','#F5A33F','#23202A','#171524']
for(const c of inks){
 const b=document.createElement('button')
 b.innerHTML='<i style="background:'+c+'"></i>'+c
 b.title='复制 '+c
 b.setAttribute('aria-label',b.title)
 b.onclick=async()=>{try{await navigator.clipboard.writeText(c);find('#hex').textContent='已复制 '+c}catch{find('#hex').textContent=c}}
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
