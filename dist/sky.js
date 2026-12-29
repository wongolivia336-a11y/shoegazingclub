'use strict'
;(()=>{
 const rec=window.LD_RECORDS,live=window.LD_LIVE,prompts=window.LD_PROMPTS||[], N=rec.length
 if(!N)return
 const sky=$('#galaxy'),bands=$('#flights'),atlas=$('#atlas'),story=$('#skyText'),strip=$('#years'),canvas=$('#particles'),hero=$('#overture')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const eventSource='https://www5a.biglobe.ne.jp/~luminous/set09-.htm'
 const chapters=[
  [0,'1984—1988　前夜','英国乐评人给一群常低着头、脚边摆满效果器的乐队起了个绰号，叫 shoegazers。先听比这个名字更早的声音。','https://pitchfork.com/reviews/albums/21499-still-in-a-dream-a-story-of-shoegaze-1988-1995/','Pitchfork'],
  [3,'1988—1990　隔着海','同一年，My Bloody Valentine 让吉他摇晃，Galaxie 500 把鼓点之间的空隙留得很长。我们沿着声音，也绕去梦幻流行的近邻。','https://pitchfork.com/reviews/albums/14083-today-on-fire-this-is-our-music/','Pitchfork'],
  [6,'1991—1995　散场','《Loveless》和《Souvlaki》先后问世。1995 年，Slowdive 把一张安静的《Pygmalion》交给厂牌，随之而来的是解约与离散。','https://www.theguardian.com/music/2017/mar/30/the-unlikely-renaissance-of-slowdive-shoegaze-became-the-genre-of-ridicule','The Guardian'],
  [9,'1998—2014　另一边','亚利桑那的旧磁带被装进 CD。横滨的乐队在东京翻唱 Galaxie 500。厦门的年轻人在借来的排练房里录完第一张 EP。',eventSource,'下北泽歌单'],
  [13,'2017—2024　再相逢','Slowdive 带着新唱片回来。又一代乐迷从网络短片里听见旧歌，在自己的卧室里写新歌。','https://pitchfork.com/features/article/the-shoegaze-revival-hit-its-stride-in-2023/','Pitchfork']
 ]
 const link=(url,label)=>'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(label)+'</a>'
 const plate=[0,1,9,8,4,6,5,14,3,7,2,10,13,12,11,15]
 const artAt=i=>'--fx:'+(plate[i]%4)*100/3+'%;--fy:'+Math.floor(plate[i]/4)*100/3+'%'
 const tile=i=>'<i class="exposure" style="'+artAt(i)+'"></i>'
 const other=[3,2,6,10,8,4,2,3,13,10,3,14,11,8,15,14]
 const tie=[11,1,1,9,3,4,1,9,0,2,0,9,11,0,3,10]
 const skyOn=()=>contains('stargazing')
 const mapOn=()=>contains('wholeSky')
 const btnSky=(act,txt,j='',cls='')=>btn(act,txt,cls,j)
 const findShow=i=>live.findIndex(s=>s.artist===(i===3?'Dean & Britta':rec[i].artist))
 const number=n=>String(n).padStart(2,'0')
 const tag=(s,cut=25)=>s.length<=cut?s:s.slice(0,cut)+'…'
 const clampI=i=>limit(i,0,N-1)
 const starrange=(i)=>i<2?'前夜':i<4?'两岸':i<9?'九十年代':i<11?'远渡':i<14?'回潮':'新声'
 let dest=3,pos=3,at=-1,frame=0,last=0,dirty=true,stamp=0,drag=null,ignoreClick=false,x=0,y=0,mx=0,my=0,scrollSum=0,scrollEnd=0,prevWheel=0
 const homeOn=()=>contains('overture')
 const inCluster=()=>contains('flocking')
 const nocturne=makeNoctiluca(canvas,reduced)
 const voyage=makeClusterVoyage({reduced,visit,nocturne,link})
 function visit(i=0,id,release,instant=false){
  closeBox()
  if(!contains('through'))enter(3,false,true)
  voyage.go(i,id,release,instant)
 }
 function toHome(){
  closeBox()
  if(contains('through'))voyage.home()
  else enter(3,false,true)
 }
 function travelEarth(instant=false){
  if(!contains('through'))enter(3,false,true)
  voyage.land(instant)
 }
 const zoomBtn=$('#mapToggle'),meter=$('#nRecord')
 const historyIndex=+(pairParams.get('entry')??3)
 const geometry={w:0,h:0,phone:false}
 // The same recording drives the large sleeve, chronological ruler and star catalogue.
 rec.forEach((r,i)=>{
  const slot=document.createElement('button')
  slot.className='orbitRecord';slot.dataset.a='sleeveLink';slot.dataset.j=i
  slot.title=r.year+' · '+r.artist+' / '+r.record
  slot.setAttribute('aria-label',r.year+' · '+r.artist+' / '+r.record)
  slot.innerHTML='<i class="disc"></i><span class="jacket" style="'+artAt(i)+'">'+tile(i)+'<small>LD &nbsp; · &nbsp; '+r.year+'</small></span><span class="orbitName">'+r.year+'　'+esc(tag(r.artist,20))+'</span>'
  bands.append(slot)
  const title=esc(r.year+' · '+r.artist+' / '+r.record)
  strip.insertAdjacentHTML('beforeend','<button title="'+title+'" aria-label="'+title+'" data-a="starGo" data-j="'+i+'"><i></i><time>'+r.year+'</time></button>')
  atlas.insertAdjacentHTML('beforeend',btnSky('starGo',tile(i)+'<span><small>'+r.year+'　/　'+esc(r.city)+'</small><b>'+esc(r.artist)+'</b><em>'+esc(r.record)+'</em></span>',i,'starRow'))
 })
 const slots=all('.orbitRecord'),dots=all('#years button')
 function selectText(i){
  if(i===at)return
  const r=rec[i],n=findShow(i);at=i
  if(skyOn()&&last)tactile.strike('tick')
  story.innerHTML='<button class="era" data-a="starMap">'+starrange(i)+'　/　'+esc(r.city)+'</button>'+
  '<div class="yearBig">'+r.year+'</div><h1 class="'+(r.artist.length>17?'len':'')+'">'+esc(r.artist)+'</h1>'+
  '<div class="recordTitle">'+esc(r.record)+'</div><p>'+esc(r.text)+'</p>'+
  '<div class="storyActs">'+btnSky('dossier','乐队档案',i,'glass')+(n<0?btnSky('skyTalk',icon('phones')+'和乐迷聊聊',i,'ghostSky'):btnSky('livePick',icon('video')+(i===3?'Dean & Britta 现场':'看现场'),n,'ghostSky'))+'</div>'
  meter.textContent=number(i+1)+'  /  '+number(N)
  $('#indexName').textContent='资料 · '+r.credit;$('#indexName').title='查看来源与唱片档案'
  dots.forEach((el,k)=>el.setAttribute('aria-current',String(i===k)))
  slots.forEach((el,k)=>{el.tabIndex=k===i?0:-1;el.classList.toggle('thisOne',i===k)})
  atlas.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-current',String(i===k)))
  const previous=sky.querySelector('[data-a=earlier]'),next=sky.querySelector('[data-a=laterStar]')
  previous.disabled=i===0;next.disabled=i===N-1
  if(skyOn()&&!reduced.matches)story.animate([{opacity:.3,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:290,easing:'ease-out'})
 }
 function measure(){
  geometry.w=bands.clientWidth;geometry.h=bands.clientHeight;geometry.phone=innerWidth<=760

  dirty=true;ask()
 }
 function render(){
  const {w,h,phone}=geometry
  const v=phone?Math.min(w*.405,h*.73):Math.min(w*.415,h*.5)
  slots.forEach((el,i)=>{
   const d=i-pos,a=Math.abs(d)
   if(a>3.15){el.style.visibility='hidden';return}
   el.style.visibility='visible'
   const side=Math.sign(d),q=1-Math.exp(-a*1.15)
   const s=.14+.86*Math.exp(-1.22*a*a)
   const midX=w*(phone?.474:.466)+side*(phone?w*(q*.38+a*.055):w*(q*.34+a*.057))+x*17*(s-.34)
   const midY=h*(phone?.465:.475)-side*(phone?h*(q*.19+a*.04):h*(q*.35+a*.053))+y*13*(s-.34)
   const scale=v/260*s,tilt=(phone?-6:-8)+Math.sin(i*2.1)*4+side*q*16+x*3
   el.style.zIndex=100-Math.round(a*27)
   el.style.opacity=String(limit(1-.19*a*a,.04,1))
   el.style.transform='translate3d('+(midX-130)+'px,'+(midY-130)+'px,0) rotate('+tilt+'deg) scale('+scale+')'
   el.style.setProperty('--gloss',(24+Math.round(x*15)*2)+'deg')
   el.style.setProperty('--peek',(q*-.32+.40)*100+'%')

  })
  nocturne.seek(pos)
  const active=clampI(Math.round(pos))
  if(at!==active)selectText(active)
 }
 function ask(){if(!frame&&!inCluster()&&!homeOn()&&skyOn()&&!document.hidden)frame=requestAnimationFrame(loop)}
 function loop(t){
  frame=0;if(!skyOn()||inCluster()||homeOn()||document.hidden)return
  const dt=Math.min(68,t-(last||t-17));last=t
  const k=reduced.matches?1:1-Math.exp(-dt/(drag?58:145))
  pos+=(dest-pos)*k;x+=(mx-x)*k*.8;y+=(my-y)*k*.8
  if(Math.abs(pos-dest)<.0009)pos=dest
  const active=pos!==dest||Math.abs(mx-x)>.003||Math.abs(my-y)>.003
  if(dirty||active){render();dirty=active}
  if(active)ask()
 }
 new ResizeObserver(measure).observe($('#pressing'))
 document.addEventListener('visibilitychange',ask)
 const curtain=$('#curtain')
 function clearSky(on){
  flag('unframed',on)
  $('#clusters').inert=on||!inCluster()
  curtain.title=(on?'显示界面':'隐藏界面')+' · H'
  curtain.setAttribute('aria-label',on?'显示界面':'隐藏界面')
  curtain.setAttribute('aria-pressed',String(on))
  for(const el of all('.observatory,.skyLinks,.skyControl button:not(#curtain),#logotype,#signals,#journey,#receiver'))el.inert=on
  if(on){
   if(chatOpen)showChat(false)
   pearlPanel.hidden=true;hideVideo()
   curtain.focus({preventScroll:true})
  }
 }
 const toggleSky=()=>clearSky(!contains('unframed'))
 $('#tide').addEventListener('dblclick',toggleSky)
 function setMode(isHome){
  if(contains('through'))voyage.hide()
  if(contains('unframed'))clearSky(false)
  flag('overture',isHome)
  hero.inert=!isHome;hero.setAttribute('aria-hidden',String(!isHome))
  sky.inert=isHome;sky.setAttribute('aria-hidden',String(isHome))
  clearTimeout(scrollEnd);drag=null;ignoreClick=false;scrollSum=0;stamp=performance.now()
  nocturne.show(true,isHome,isHome?3:pos)
  if(isHome){cancelAnimationFrame(frame);frame=0;last=0;voyage.show()}
 }
 function map(on){
  document.querySelectorAll('.skyLinks button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.a===(homeOn()?'home':'allStars'))))
  flag('wholeSky',on)
  zoomBtn.textContent=on?'放大唱片':'全部星图'
  $('#pressing').inert=on;story.inert=on;atlas.inert=!on
  dirty=true;ask()
 }
 function setDest(i,leap=false){
  dest=clampI(i)
  if(leap&&Math.abs(dest-pos)>2.6)pos=dest-Math.sign(dest-pos)*.68
  if(reduced.matches)pos=dest
  dirty=true;ask()
 }
 function enter(i=at<0?3:at,overview=false,isHome=false){
  const fromHome=homeOn()
  closeBox()
  if(!skyOn()){
   if(!pearlPanel.hidden)pearlPanel.hidden=true
   if(!tv.hidden)hideVideo()
   earth.stop?.();last=0;stamp=performance.now()
   flag('stargazing',true);sky.inert=false;sky.setAttribute('aria-hidden','false')
   for(const e of all('#orbit,#guide,#station,#left'))e.inert=true
   pos=clampI(i);window.scrollTo(0,0)
   measure()
  }
  setMode(isHome)
  if(isHome){
   map(false)
   if(!reduced.matches&&!fromHome&&!contains('frost'))hero.animate([{opacity:0},{opacity:1}],{duration:600})
   return
  }
  if(fromHome)pos=clampI(i)
  map(overview);setDest(i,true);render()
  if(!reduced.matches)sky.animate([{opacity:0,transform:'scale(1.11)'},{opacity:1,transform:'scale(1)'}],{duration:650,delay:fromHome?190:0,fill:'backwards',easing:'cubic-bezier(.22,.8,.15,1)'})
 }
 function leave(){
  if(!skyOn())return
  if(contains('through'))voyage.hide()
  clearSky(false)
  flag('stargazing',false);flag('wholeSky',false);sky.inert=true;sky.setAttribute('aria-hidden','true')
  for(const e of all('#orbit,#guide,#station,#left'))e.inert=false
  flag('overture',false);hero.inert=true;hero.setAttribute('aria-hidden','true')
  nocturne.show(false,false,pos)
  cancelAnimationFrame(frame);clearTimeout(scrollEnd);frame=0;last=0;scrollSum=0;drag=null;earth.reframe()
  if(chatOpen&&contains('focused'))setFocus(false)
  window.scrollTo(0,0);earth.paint()
 }
 function hop(i){
  closeBox()
  if(!skyOn()||homeOn()||inCluster()){enter(i);return}
  map(false);setDest(i,true)
 }
 function regionCanScroll(delta){
  const area=$('#clusters')
  return delta<0?area.scrollTop>0:area.scrollTop+area.clientHeight<area.scrollHeight-1
 }
 function wheel(e){
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||modal.open||!$('#quiet').hidden||e.target.closest('.window,input,textarea,dialog,#atlas'))return
  if(!skyOn()){
   if(pairParams.has('sample')||innerWidth<=760||innerHeight<635||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.deltaY<=0||!e.target.closest('#orbit,#station,#guide'))return
   if(performance.now()-prevWheel>190)scrollSum=0
   prevWheel=performance.now()
   scrollSum+=e.deltaY*(e.deltaMode===1?18:1)
   if(scrollSum>42){scrollSum=0;enter(3,false,true)}
   return
  }
  if(!e.target.closest('#stage')||pairParams.has('sample'))return
  if(inCluster()&&innerHeight<=590&&e.target.closest('#clusters')&&regionCanScroll(e.deltaY))return
  e.preventDefault()
  const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?300:1)
  const now=performance.now(),quietFor=now-prevWheel;prevWheel=now
  if(!delta)return
  if(homeOn()||inCluster()){
   voyage.wheel(delta)
   return
  }
  if(now-stamp<490)return
  if(!mapOn()&&dest===0&&pos===0&&delta<0&&quietFor>120){enter(3,false,true);return}
  if(mapOn())map(false)
  if((Math.abs(delta)>=50&&Number.isInteger(delta))||e.deltaMode){
   if(quietFor<57)return
   setDest(Math.round(dest)+Math.sign(delta))
  }else{
   setDest(dest+limit(delta/136,-.63,.63))
  }
  clearTimeout(scrollEnd);scrollEnd=setTimeout(()=>setDest(Math.round(dest)),145)
 }
 $('#stage').addEventListener('wheel',wheel,{passive:false})
 const u=$('#universe')
 u.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||mapOn()||e.target.closest('#skyText button, a, #atlas'))return
  ignoreClick=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:dest,moved:false}
  e.target.setPointerCapture(e.pointerId)
 })
 u.addEventListener('pointermove',e=>{
  if(!reduced.matches&&e.pointerType==='mouse'){
   mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;dirty=true;ask()
  }
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<6)return
  ignoreClick=true;drag.moved=true
  const delta=Math.abs(dx)>Math.abs(dy)?-dx:geometry.phone?-dy:dy
  setDest(drag.at+delta/(geometry.phone?123:200))
 })
 function finish(e){
  if(!drag||e.pointerId!==drag.id)return
  const d=drag;drag=null
  if(!d.moved)return
  const delta=dest-d.at
  const target=Math.abs(delta)>.19&&Math.abs(delta)<.5?d.at+Math.sign(delta):dest
  setDest(Math.round(target))
 }
 u.onpointerup=u.onpointercancel=u.onlostpointercapture=finish
 u.addEventListener('click',e=>{if(ignoreClick&&e.detail&&!e.target.closest('#skyText, #atlas')){ignoreClick=false;e.stopImmediatePropagation();e.preventDefault()}},true)
 $('#stage').addEventListener('pointerdown',e=>{if(!drag)ignoreClick=false},true)
 document.addEventListener('keydown',e=>{
  if(modal.open||e.isComposing||e.target.matches('input,textarea')||!$('#quiet').hidden||e.ctrlKey||e.metaKey||e.altKey)return
  if(contains('through')&&e.target.closest('#surface')&&e.key.startsWith('Arrow'))return
  if(contains('through')&&e.key.toLowerCase()==='h'){if(!e.repeat)toggleSky();e.stopImmediatePropagation();return}
  if(contains('unframed')&&e.key==='Escape'){clearSky(false);e.stopImmediatePropagation();return}
  if(e.key.toLowerCase()==='g'){if(contains('ashore'))toHome();else travelEarth();return}
  if(!skyOn())return
  if(contains('unframed')){
   if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
    e.preventDefault();voyage.next(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)
   }
   return
  }
  if(inCluster()&&voyage.key(e))return
  if(inCluster()&&e.key!=='Escape')return
  if(e.key==='Escape'){
   if(!tv.hidden||!pearlPanel.hidden||chatOpen||contains('theater')||document.fullscreenElement)return
   e.stopImmediatePropagation();if(mapOn())map(false);else if(homeOn()&&!contains('earthward'))travelEarth();else toHome()
  }else if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault()
   if(homeOn()){if(e.key==='End')visit(5);else if(e.key==='Home')toHome();else voyage.next(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);return}
   hop(e.key==='Home'?0:e.key==='End'?N-1:Math.round(dest)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
  }else if(homeOn()){if(e.key==='-')enter(3,true);else if(e.key==='+'||e.key==='=')visit(0)}else if(e.key==='-')map(true)
  else if(e.key==='='||e.key==='+')map(false)
 },true)

 function shows(){
  const n=inCluster()?voyage.showIndex():at<0?-1:findShow(at)
  const choices=live.map((s,i)=>({s,i})).sort((a,b)=>(b.i===n)-(a.i===n))
  page('shows','Live · '+live.length+' 场演出','<h2>在场的声音</h2><p class="small">选择一场，在 YouTube 官方播放器里看。开始预览会暂停本机音乐。部分现场可能限制嵌入或地区。</p>'+choices.map(({s,i})=>{
   const related=rec.findIndex((v,k)=>findShow(k)===i)
   return btnSky('livePick',(related!==-1?tile(related):icon('video'))+'<span><b>'+esc(s.artist)+'</b><small>'+esc(s.host)+'　/　'+esc(s.title)+'</small></span>'+icon('play'),i,'row showPick')
  }).join('')+'<div class="actions">'+btnSky('video','自己的链接','','glass')+'</div>')
 }
 function showLive(j){
  const show=live[+j],data=parseVideoLink(show.url)
  if(!data){toast('这条链接暂时无法识别');return}
  mountVideo({...data,artist:show.artist,name:show.title})
  $('#video .bar span').textContent=show.artist+' · '+show.host
 }
 function dossier(i){
  const r=rec[i],n=findShow(i),p=prompts[i],k=other[i]
  const related='Music Archive　/　'+number(i+1)
  let extra=''
  if(i===8||i===13)extra+='<p>1995 年《Pygmalion》发行后不久，Creation 与 Slowdive 解约。2014 年他们重聚，2017 年又交出一张同名专辑。 '+link('https://www.theguardian.com/music/2017/mar/30/the-unlikely-renaissance-of-slowdive-shoegaze-became-the-genre-of-ridicule','The Guardian')+'</p>'
  if(i===13)extra+='<p>另一张同年发行的唱片来自北京，缺省的《California Nebula》。后来两支乐队也曾站上同一个舞台。 '+link('https://defaultplab.bandcamp.com/album/california-nebula','缺省 · 乐队主页')+'</p>'
  if(i===14||i===15)extra+='<p>到二〇二〇年代，旧唱片的片段顺着短视频传播，也有人从自己的卧室传出一整首新歌。陌生听众和乐队，有时只隔着十几秒。 '+link('https://pitchfork.com/features/article/the-shoegaze-revival-hit-its-stride-in-2023/','Pitchfork')+'</p>'
  if(i===3||i===7)extra+='<p>把《Today》《On Fire》和《This Is Our Music》挨着摆，刚好一年一张。三人散场后，Dean Wareham 去了 Luna，Damon 和 Naomi 继续在一起录音。 '+link('https://pitchfork.com/reviews/albums/14083-today-on-fire-this-is-our-music/','Pitchfork')+'</p>'
  if(i===3||i===10)extra+='<p>2011 年 3 月 20 日，东京下北泽的 Mona Records。Luminous Orange 当晚的第八首，是 Galaxie 500 的《Fourth of July》。 '+link(eventSource,'那一晚的歌单')+'</p>'
  const nextLink=idx=>btnSky('starGo',tile(idx)+'<span><small>'+rec[idx].year+' · '+esc(rec[idx].city)+'</small><b>'+esc(rec[idx].artist)+'</b></span>',idx,'row')
  const liveBtn=n<0?btnSky('shows','逛逛现场','','silver'):btnSky('livePick',icon('video')+esc(live[n].artist)+' · 现场',n,'glass')
  page('dossier',related,'<div class="bio"><div class="record">'+tile(i)+'<div><small>'+r.year+'　/　'+esc(r.city)+'</small><h2>'+esc(r.artist)+'</h2><em>'+esc(r.record)+'</em></div></div><p>'+esc(r.text)+'　'+link(r.source,r.credit)+'</p>'+extra+
   '<div class="actions">'+liveBtn+'</div>'+(n!==-1?'<small class="gigCredit">'+esc(live[n].title)+'　'+link(live[n].source,live[n].host)+'</small>':'')+
   (p?'<div class="quote"><small>'+link(p.source,'听一首 · '+p.song)+'</small>'+esc(p.prompt)+'</div>':'')+
   '<div class="actions">'+btnSky('add',icon('folder')+'导入歌曲','','silver')+btnSky('skyTalk','带去聊天',i,'glass')+'</div><p class="small">写进聊天草稿，由你发送。本机播放的歌曲由你选择。</p><div class="bioNext">沿这条线去听</div>'+nextLink(k)+(i===3?nextLink(7):'')+'<p class="small">封套是为这一站创作的意象图。资料来源可点开阅读。</p></div>')
 }
 function shareQuestion(i){
  closeBox()
  const p=prompts[i],r=rec[i]
  if(session===null&&!peer){earth.focus(tie[i]);startRoom(tie[i],false)}
  if(contains('focused'))setFocus(false)
  showChat(true);front(chat)
  const input=$('#chatInput')
  const line=r.artist+'《'+(p?.song||r.record)+'》　'+(p?.prompt||'你还记得第一次听它的地方吗？')
  if(!input.value.includes(line)){
   if(input.value.length+line.length<318)input.value=(input.value?input.value+'\n':'')+line
   else toast('草稿还在，请先把这句话写完。')
  }
  input.dispatchEvent(new Event('input'));input.focus()
 }
 function introSky(){
  page('gloss','Long Distance · 星图导读','<h2>从低头的人，到一条银河</h2><p class="small">五段往事，十六张唱片与单曲。点年份去听它们的故事。</p>'+chapters.map(([index,year,txt,url,credit])=>'<div class="eraLine">'+btnSky('starGo',year,index)+'<p>'+txt+'</p>'+link(url,credit)+'</div>').join('')+'<div class="actions">'+btnSky('allStars','全部星图','','silver')+btnSky('starGo','从 1984 开始',0,'glass')+'</div>')
 }
 const keepCity=actions.city,keepProfile=actions.profile,keepArchive=actions.archive,keepInfo=actions.info
 Object.assign(actions,{
  curtain:toggleSky,galaxy:()=>enter(3,false,true),land:()=>travelEarth(),openInstrument:()=>{leave();earth.reframe()},chronicle:()=>hop(0),
  starFull:fullscreen,starMap:()=>map(!mapOn()),gloss:introSky,allStars:()=>enter(at<0?3:at,true),
  earlier:()=>hop(Math.round(dest)-1),laterStar:()=>hop(Math.round(dest)+1),
  starGo:j=>hop(+j),dossier:j=>dossier(+j),skyTalk:j=>shareQuestion(+j),
  sleeveLink:j=>+j===at?dossier(+j):hop(+j),shows,livePick:showLive,
  home:toHome,
  city:j=>{if(skyOn()&&!contains('ashore'))travelEarth();keepCity(j)},
  archive:()=>{keepArchive();const h=box.querySelector('.sheet h2');h.insertAdjacentHTML('beforebegin','<div class="archiveLinks">'+btnSky('bandList','乐队索引')+btnSky('gloss','盯鞋简史')+btnSky('allStars','星图档案')+btnSky('shows','Live 现场')+'</div>')},
  profile:()=>{keepProfile();$('.studioLink').insertAdjacentHTML('beforebegin',btnSky('allStars',icon('horizon')+'银河 · 盯鞋音乐史','','row'))},
  info:()=>{
   keepInfo();const k=rec.findIndex(r=>r.artist===here().band)
   if(k!==-1)box.querySelector('.sheet .actions').insertAdjacentHTML('beforebegin',btnSky('starGo',tile(k)+'<span><small>银河 · '+rec[k].year+'</small><b>'+esc(rec[k].artist)+'　/　'+esc(rec[k].record)+'</b></span>',k,'row'))
  }
 })
 $('#indexName').dataset.a='sourceIndex';actions.sourceIndex=()=>dossier(at)
 // Pinch the map to step from the instrument to the sky, without stealing normal one-finger scroll.
 const stage=$('#stage')
 let pinch=null
 const span=e=>Math.hypot(e.touches[1].clientX-e.touches[0].clientX,e.touches[1].clientY-e.touches[0].clientY)
 stage.addEventListener('touchstart',e=>{
  if(e.touches.length!==2||modal.open||e.target.closest('.window,#atlas,.bar'))return
  pinch={distance:span(e),done:false};drag=null;nocturne.cancel();earth.stop?.()
 },{passive:true})
 stage.addEventListener('touchmove',e=>{
  if(!pinch||e.touches.length!==2)return
  e.preventDefault()
  if(pinch.done)return
  const d=span(e)-pinch.distance
  if(Math.abs(d)<47)return
  pinch.done=true;tactile.strike()
  if(contains('unframed'))return
  if(contains('through')){if(d<0)voyage.next(-1);else voyage.next(1)}
  else if(skyOn()){if(d<0)map(true);else if(mapOn())map(false);else enter(3,false,true)}
  else if(d<0){if(contains('horizon'))setView(false);else enter(3,false,true)}
  else if(!contains('horizon'))setView(true)
 },{passive:false})
 const endPinch=e=>{if(!e.touches.length)pinch=null}
 stage.addEventListener('touchend',endPinch);stage.addEventListener('touchcancel',endPinch)
 const oldLayout=actions.layout;actions.layout=()=>{leave();oldLayout()}
 const oldNight=actions.night;actions.night=()=>{if(skyOn())leave();oldNight()}
 if(pairParams.get('pair')!=='1'){
  if(initialView==='clusters'||window.LD_BANDS[pairParams.get('band')]?.records)voyage.start(pairParams.get('band'))
  else if(initialView==='galaxy'||initialView==='stars')enter(Number.isInteger(historyIndex)?clampI(historyIndex):3,initialView==='stars')
  else if(initialView==='earth'){enter(3,false,true);travelEarth(true)}
  else if(initialView==='dust'||initialView==='sky'||(!pairParams.has('view')&&!pairParams.has('sample')))enter(3,false,true)
 }
 flag('frost',false)
 if(pairParams.has('sample')&&parent!==window)window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent)return
  if(e.data==='sky')enter(3,false,true);else if(e.data==='clusters')visit(0);else if(e.data==='galaxy')enter(3);else if(['globe','horizon','pearl','lounge','night'].includes(e.data))leave()
 })
})()

