'use strict'
// A group is a listening path, not a claim that all these records belong to one genre.
function makeClusterVoyage({reduced,visit,nocturne,link}){
 const library=window.LD_BANDS, shows=window.LD_LIVE
 const paths=[
  ['前夜','Before the name','galaxie cocteau mary ar spacemen'],
  ['九十年代','The first wave','slow mbv lush chapter ride'],
  ['大西洋彼岸','Across the Atlantic','halo drop medicine swirl lovesliescrushing'],
  ['东京回声','Tokyo echoes','mbb kino orange astro tokyo'],
  ['高音量','Heavy weather','diiv nothing deaf bury whirr'],
  ['卧室来信','From faraway rooms','default julie parannoul wisp tulips']
 ].map(([title,en,ids])=>({title,en,ids:ids.split(' ')}))
 const sequence=paths.flatMap(g=>g.ids)
 const where=id=>paths.findIndex(g=>g.ids.includes(id))
 const digits=n=>String(n).padStart(2,'0')
 const radios=$('#signals'),region=$('#clusters'),cloud=$('#cloud'),nav=$('#milestones')
 const size=paths.length
 let pinned=false,group=-1,artist='',disc=-1,hotUntil=0
 const nowPlaying=()=>shows.findIndex(x=>x.bandId===artist)
 const liveAction=()=>nowPlaying()<0?'':btn('livePick',icon('video')+'看现场','seeGig',nowPlaying())
 const access=()=>btn('credits','资料与影像','credits',artist)
 const listening=()=>library[artist].records[disc]
 const photo=id=>'<img alt="'+esc(library[id].photo.caption)+'" src="portraits/'+id+'.webp" draggable="false" decoding="async">'
 // Each disk is a real button, usable independently from the image or the other disks.
 function contact(id,slot){
  const band=library[id],g=where(id),prime=!slot
  const hint=band.city
  const name=esc(band.artist)
  return '<div class="ensemble '+(prime?'solo':'satellite')+'" data-slot="'+slot+'" data-id="'+id+'">'+
   '<button data-a="portrait" data-j="'+id+'" class="photograph" aria-label="'+(prime?'展开唱片':'查看')+' '+name+'">'+
    '<span class="print"><span class="grain">'+photo(id)+'</span></span>'+
    ('<span class="slug"><i></i>'+name+'<small>'+esc(hint)+'</small></span>')+
   '</button>'+
   '<div class="records">'+band.records.map((r,i)=>{
    const label=esc(r.title)
    return '<button class="acetate" data-a="openDisc" data-j="'+id+'.'+i+'" aria-label="'+name+' · '+label+' · '+r.year+'" style="--angle:'+(g*43+i*73+16)+'deg">'+
     '<span class="foil"><i>'+r.year+'</i><b>LD / '+digits(i+1)+'</b></span><span class="cue">'+label+' <time>'+r.year+'</time></span></button>'
   }).join('')+'</div></div>'
 }
 const track=makeFlightTrack(reduced,6,-1),space=makeSilverSpace($('#stream'),reduced,ask)
 const hero=$('#overture'),stage=$('#stage'),slider=$('#distance'),trail=$('#trail'),approach=$('#approach')
 const drift=makeDrift(stage,reduced)
 const plates=makeLocalPlates({ask,space,stage,who:()=>artist,active:()=>active,updateInfo})
 const shore=makeShore({track,ask,locate:where,visit,library,active:()=>active})
 const label=$('#bearings'),course=$('#course'),titles=$('#logotype'),journey=$('#journey')
 const sat=x=>Math.max(0,Math.min(1,x))
 const smooth=(lo,hi,x)=>{const d=sat((x-lo)/(hi-lo));return d*d*(3-2*d)}
 const nearest=v=>Math.max(0,Math.min(size-1,Math.round(v)-1))
 const lerp=(a,b,k)=>a+(b-a)*k
 const open=id=>visit(where(id),id)
 const current=sel=>scenes[group].plane.querySelector(sel)
 const choices=paths.map(p=>({id:p.ids[0],disc:-1,pinned:false}))
 const scenes=paths.map((path,i)=>{
  const star=document.createElement('button')
  star.className='knot'
  star.dataset.a='groupGo';star.dataset.j=i
  star.setAttribute('aria-label','靠近'+path.title+' · '+library[path.ids[0]].artist)
  star.innerHTML='<i></i><span><small>'+digits(i+1)+'</small> '+esc(library[path.ids[0]].artist)+'</span>'
  radios.append(star)
  const plane=document.createElement('div')
  plane.className='plane';plane.dataset.group=i
  plane.innerHTML=path.ids.map((id,j)=>contact(id,j)).join('')+'<div class="caption" aria-live="polite"></div>'
  cloud.append(plane);plane.inert=true
  const entries=[...plane.querySelectorAll('.ensemble')].map(el=>({
   id:el.dataset.id,el,gate:el.querySelector('.photograph'),print:el.querySelector('.grain'),records:el.querySelector('.records'),slug:el.querySelector('.slug')
  }))
  const glow=document.createElement('div')
  glow.className='coreLight'
  $('#cosmos').append(glow)
  return {plane,star,glow,caption:plane.querySelector('.caption'),slots:entries.slice(),last:null,swap:null}
 })
 nav.innerHTML='<button data-a="home" title="银河" aria-label="回到远景"><i></i></button>'+paths.map((p,k)=>'<button data-a="groupGo" data-j="'+k+'" title="'+p.title+'" aria-label="'+digits(k+1)+' '+p.title+'"><i></i></button>').join('')
 const menu=all('.skyLinks button')
 let active=false,frame=0,dirty=true,layout,box,room,clock=0,last=0,journeyPhase=null,px=0,py=0,dx=0,dy=0,lastStop=-1
 // A single nonfigurative noise plate for the aperture. Only the
 // intervening grain changes. The archive images are unmodified stills.
 function emulsion(){
  const w=309,h=211,count=44,canvas=document.createElement('canvas')
  // Four columns keep both texture dimensions below 4096 on phones.
  canvas.width=w*4;canvas.height=h*11
  const g=canvas.getContext('2d'),img=g.createImageData(canvas.width,canvas.height)
  let seed=71
  for(let i=0;i<w*h;i++){
   const x=i%w/w-.5,y=(i/w|0)/h-.5
   seed=seed*16807%2147483647
   const threshold=.62*seed/2147483647+.51*Math.hypot(x-.09,y+.04)+x*.07
   const offset=(i/w|0)*canvas.width+i%w
   for(let k=0;k<count;k++){
    const at=offset+(k%4)*w+(k>>2)*h*canvas.width
    img.data[at*4+3]=255*smooth(threshold-.08,threshold+.094,k/(count-1))
   }
  }
  g.putImageData(img,0,0)
  region.style.setProperty('--emulsion','url("'+canvas.toDataURL()+'")')
 }
 emulsion()
 function essay(){
  const b=library[artist],r=listening()
  if(!r&&pinned){
   return '<button class="returnBand" data-a="clearDisc">←　'+esc(b.artist)+'</button>'+
    '<div class="trackIndex">'+b.records.map((item,i)=>btn('openDisc','<i>'+digits(i+1)+'</i><b>'+esc(item.title)+'</b><time>'+item.year+'</time>','pressingRow',artist+'.'+i)).join('')+'</div>'+
    '<div class="invitation">'+liveAction()+shore.bandRoute(artist,disc)+btn('talkBand','聊乐队','discuss')+'</div>'
  }
  if(!r){
   return '<h1 class="'+(b.artist.length>18?'longName':'')+'">'+esc(b.artist)+'</h1>'+
    '<div class="context"><span>'+esc(b.city)+'</span><i></i>'+access()+'<i></i>'+plates.bandButton(artist)+'</div>'+
    '<p>'+esc(b.bio)+'</p><div class="invitation">'+btn('spread','展开 3 张 CD','pull')+liveAction()+shore.bandRoute(artist,disc)+btn('talkBand','聊乐队','discuss')+'</div>'
  }
  const service=new URL(r.url).hostname.endsWith('.bandcamp.com')?'Bandcamp':'Apple Music'
  return '<button class="returnBand" data-a="clearDisc">←　'+esc(b.artist)+'</button>'+
   '<h2 class="'+(r.title.length>38?'fullName':'')+'">'+esc(r.title)+'</h2>'+
   '<div class="context">CD '+digits(disc+1)+'　/　'+r.year+'<i></i>'+access()+'<i></i>'+plates.bandButton(artist)+'</div>'+
   '<div class="invitation"><a class="pull" target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+service+' 听 ↗</a>'+liveAction()+shore.bandRoute(artist,disc)+btn('talkBand','聊这张','discuss')+'</div>'
 }
 function updateInfo(){
  if(group<0)return
  Object.assign(choices[group],{id:artist,disc,pinned})
  const feature=current('.solo')
  feature.querySelector('.photograph').setAttribute('aria-label',(pinned||disc>=0?'收起唱片 ':'展开唱片 ')+library[artist].artist)
  feature.classList.toggle('selected',disc>=0)
  feature.classList.toggle('pinned',disc>=0||pinned)
  feature.querySelector('.photograph').setAttribute('aria-expanded',String(disc>=0||pinned))
  ;[...feature.querySelectorAll('.acetate')].forEach((el,k)=>el.setAttribute('aria-pressed',String(k===disc)))
  const caption=current('.caption')
  caption.classList.toggle('listing',pinned&&disc<0)
  caption.innerHTML=essay()

 }
 // A wheel or drag can cross the galaxy without a navigation click.
 // Remember an explicit selection, never briefly visible intermediate groups.
 let pending=null
 function clearRecord(){
  pending=null;shore.forget(artist)
  disc=-1;pinned=false;updateInfo()
 }
 function spread(){
  const keyboard=document.activeElement?.matches(':focus-visible')
  pinned=disc===-1&&!pinned
  pending=null;shore.forget(artist)
  disc=-1
  updateInfo()
  if(keyboard)current(pinned?'.acetate':'.pull')?.focus({preventScroll:true})
 }
 function measure(){
  box=stage.getBoundingClientRect();room=cloud.getBoundingClientRect()
  layout=scenes.map(s=>s.slots.map(({el})=>({
   x:room.left+el.offsetLeft,y:room.top+el.offsetTop,w:el.offsetWidth,h:el.offsetHeight
  })))
  space.resize(innerWidth,innerHeight,layout)
  dirty=false
 }
 function pick(index){
  const s=scenes[index],choice=choices[index],slot=s.slots.findIndex(item=>item.id===choice.id)
  if(slot>0){
   if(!dirty&&!reduced.matches&&Math.abs(track.position-index-1)<.25){
    const start=s.slots.map(({el,id})=>({id,rect:el.getBoundingClientRect()}))
    s.swap={start,time:clock}
   }
   ;[s.slots[slot],s.slots[0]]=[s.slots[0],s.slots[slot]]
   s.slots.forEach(({el,gate,id},j)=>{
    el.dataset.slot=j;el.className='ensemble '+(j?'satellite':'solo')
    if(j){gate.setAttribute('aria-label','查看 '+library[id].artist);gate.removeAttribute('aria-expanded')}
    for(const el of gate.nextElementSibling.children)el.removeAttribute('aria-pressed')
   })
   dirty=true
  }
  if(group===index){
   artist=choice.id;disc=choice.disc;pinned=choice.pinned
   updateInfo()
  }
 }
 function activate(index){
  if(group===index)return
  if(group>=0)scenes[group].plane.inert=true
  group=index
  const p=paths[group]
  region.dataset.group=group
  pick(group)
  label.innerHTML='<span>'+digits(group+1)+' / 06</span><b>'+p.title+'</b><em>'+p.en+'</em>'
  ;[...nav.children].forEach((el,i)=>el.setAttribute('aria-current',String(i===group+1)))
  $('#trail [data-a=outward]').setAttribute('aria-label',group===0?'退回银河':'上一星团')
  const b=$('#trail [data-a=inward]')
  b.setAttribute('aria-label',group===size-1?'重新探索银河':'下一星团')
  b.textContent=group===size-1?'↺':'→'
 }
 let zone=''
 function context(near,earthside=false){
  const focus=earthside?'land':near?'clusters':'home'
  if(zone===focus&&journeyPhase===near)return
  zone=focus
  journeyPhase=near
  flag('flocking',near);flag('overture',!near)
  region.inert=!near||contains('unframed');region.setAttribute('aria-hidden',String(!near))
  hero.inert=near||earthside;hero.setAttribute('aria-hidden',String(hero.inert))
  menu.forEach(b=>b.setAttribute('aria-current',String(b.dataset.a===focus)))
 }
 let approaching=-1
 const opacity=(el,value)=>{el.style.opacity=String(Math.round(value*1000)/1000)}
 function present(s,n,index,p){
  const ahead=n.d>=0,dist=Math.abs(n.d)
  // Different depths become legible at different distances. An image, its
  // nearby stars and an incoming neighbour can all be in frame together.
  const near=ahead?dist:dist*1.61,exposure=1-smooth(.055,.555,near)
  const active=group===index
  const bright=n.spots[0]
  const glow=(bright.scale?1:0)*(1-n.form)*smooth(ahead?1.30:.54,ahead?.43:.26,near)*smooth(.17,.45,p)
  s.glow.style.opacity=glow.toFixed(3)
  if(glow>.001&&bright.scale>0)s.glow.style.transform='translate3d('+bright.x.toFixed(2)+'px,'+bright.y.toFixed(2)+'px,0) scale('+Math.min(2.7,.58+bright.scale).toFixed(3)+')'
  const visible=exposure>.0001
  if(s.last!==visible){
   s.plane.style.visibility=visible?'visible':'hidden'
   s.last=visible
  }
  const available=active&&exposure>.52
  if(s.plane.inert===available)s.plane.inert=!available
  const a=n.spots[0],spot=s.star
  if(p<.57){
   spot.style.transform='translate3d('+(a.x-box.left)+'px,'+(a.y-box.top)+'px,0)'
   opacity(spot,1-smooth(.042,index===0?.48:.30,p))
   const inert=p>(index===0?.32:.21)
   if(spot.inert!==inert)spot.inert=inert
  }else if(!spot.inert){spot.inert=true;opacity(spot,0)}
  if(!visible){s.swap=null;return}
  if(s.swap&&clock-s.swap.time>.68)s.swap=null
  for(let j=0;j<5;j++){
   const item=s.slots[j],r=layout[index][j],sp=n.spots[j]
   const amount=j?smooth(.49,.14,near):exposure
   if(!sp.scale||amount<.001){item.el.style.visibility='hidden';continue}
   item.el.style.visibility=''
   let x=sp.x,y=sp.y,k=sp.scale
   if(s.swap){
    const a=s.swap.start.find(b=>b.id===item.id).rect
    const ease=1-(1-sat((clock-s.swap.time)/.68))**3
    x=lerp(a.x+a.width*.5,x,ease);y=lerp(a.y+a.height*.5,y,ease)
    k=lerp(a.width/r.w,k,ease)
   }
   item.el.style.transform='translate3d('+(x-r.x).toFixed(2)+'px,'+(y-r.y).toFixed(2)+'px,0) scale('+k.toFixed(5)+')'
   const grain=Math.min(43,Math.floor(44*smooth(0,.95,amount)))
   if(item.grain!==grain){
    item.print.style.setProperty('--gate',grain===43?'none':'var(--emulsion)')
    item.print.style.setProperty('--grain',(100*(grain%4)/3)+'% '+(10*(grain>>2))+'%')
    item.grain=grain
   }
   const personal=!j&&plates.has(item.id)
   item.el.classList.toggle('personal',personal)
   if(active)drift(j,item.gate,r,x,y,k,amount,clock,personal)
   opacity(item.gate,Math.sqrt(amount))
   opacity(item.records,smooth(.45,.92,amount))
   item.records.style.visibility=amount>.57?'':'hidden'
   if(item.slug)item.slug.style.setProperty('--legible',smooth(.3,.94,amount))
  }
  const copy=active?smooth(.374,.172,near):0
  opacity(s.caption,copy);s.caption.inert=copy<.34
  s.caption.style.transform='translate3d(0,'+(n.d*34).toFixed(2)+'px,0)'
 }
 function paint(time){
  frame=0
  if(!active||document.hidden||!$('#quiet').hidden)return
  const dt=Math.min(.12,last?(time-last)/1000:1/60)
  if(space.software&&last&&dt<.031&&!track.moving&&!dirty&&!reduced.matches){ask();return}
  last=time
  const cut=reduced.matches
  if(!cut)clock+=dt
  const route=track.step(dt),p=Math.max(0,route),toward=Math.max(0,-route)
  if(pending&&route<-.045&&track.target<0&&!chatOpen){
   shore.take(pending.id,pending.disc);pending=null
  }
  shore.draw(route)
  const ease=cut?1:1-Math.exp(-dt*6)
  dx+=((cut?0:px)-dx)*ease;dy+=((cut?0:py)-dy)*ease
  const near=p>.29
  context(near,toward>.32)
  const index=nearest(p)
  activate(index)
  if(dirty)measure()
  nocturne.route(p)
  const nodes=space.draw(p,clock,dx,dy,layout,dt,n=>plates.show(p,index,clock,layout,n),toward)
  const shade=space.shade
  const ocean=smooth(.015,.95,toward)
  $('#particles').style.opacity=(1-.84*shade)*(1-.955*ocean)
  $('#particles').style.transform=toward?'scale('+(1-ocean*.21)+')':''
  $('#occult').style.visibility=toward>.97?'hidden':''
  $('#stream').style.opacity=1-.39*ocean
  scenes.forEach((s,i)=>present(s,nodes[i],i,p))
  const d=p-1-index
  const distance=Math.abs(route)
  const titleFade=1-smooth(.014,.29,distance)
  opacity(titles,titleFade);opacity(journey,1-smooth(0,.24,distance))
  titles.style.transform='scale('+(1+.79*route)+')'
  opacity(radios,1-smooth(.22,.47,distance))
  const arrival=smooth(.28,.59,p)
  opacity(trail,arrival);opacity(course,arrival)
  const t=p-Math.floor(p)
  const arriving=Math.min(size-1,Math.floor(p))
  if(approaching!==arriving){
   approaching=arriving
   const name=paths[arriving]
   approach.innerHTML='<small>'+digits(arriving+1)+'　/　'+name.en+'</small><span>'+esc(library[choices[arriving].id].artist)+'</span>'
  }
  const sub=smooth(.25,.366,t)*(1-smooth(.54,.626,t))
  opacity(approach,sub)
  $('#stardust').style.opacity=(.94-.29*smooth(.15,.45,p)-.13*sub)*(1-.72*shade)*(1-.54*ocean)
  const mute=distance>.234||contains('unframed')
  if(titles.inert!==mute)titles.inert=journey.inert=mute
  opacity(label,1-smooth(.35,.5,Math.abs(d)))
  slider.value=p
  slider.setAttribute('aria-valuetext',near?paths[index].title+' · '+library[artist].artist:'银河')
  const stop=Math.round(route)
  if(Math.abs(route-stop)<.054&&stop!==lastStop){
   if(lastStop!==-1)tactile.strike('tick')
   lastStop=stop
  }
  if(track.moving||!cut)ask()
 }
 function ask(){if(!frame&&active&&!document.hidden&&$('#quiet').hidden)frame=requestAnimationFrame(paint)}
 function show(){
  active=true;flag('through',true);dirty=true;last=0
  track.jump(0,true);journeyPhase=null;context(false);ask()
 }
 function hide(){
  active=false;shore.reset()
  $('#particles').style.opacity=$('#particles').style.transform=$('#occult').style.visibility=$('#stream').style.opacity=''
  cancelAnimationFrame(frame);frame=0;last=0
  flag('through',false);flag('flocking',false)
  region.inert=true;region.setAttribute('aria-hidden','true')
  journeyPhase=null;lastStop=-1
 }
 function home(){track.jump(0);ask()}
 function land(instant=false){
  const near=track.position>.63
  const record=near?{id:artist,disc}:pending
  pending=null
  shore.approach(record?.id,record?.disc,instant)
 }
 function go(g,id,release=-1,instant=false){
  if(!paths[g])return
  if(paths[g].ids.includes(id)){
   pending={id,disc:release}
   choices[g]={id,disc:release,pinned:false};approaching=-1
   pick(g)
  }
  region.scrollTop=0
  track.jump(g+1,instant);ask()
 }
 function next(d){
  const p=track.target
  const target=d>0?Math.floor(p+.08)+1:Math.ceil(p-.08)-1
  if(target<0)land()
  else if(target<1||target>size)home()
  else visit(target-1)
 }
 function wheel(delta){track.wheel(delta);ask()}
 function key(e){
  if(e.target.closest('.window'))return false
  if(e.key==='Escape'&&(disc>=0||pinned)&&tv.hidden&&pearlPanel.hidden&&!chatOpen&&!document.fullscreenElement){clearRecord()}
  else if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))next(1)
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))next(-1)
  else if(e.key==='Home'||e.key==='-')home()
  else if(e.key==='End')visit(size-1)
  else if(['+','='].includes(e.key))spread()
  else return false
  e.preventDefault();e.stopImmediatePropagation();return true
 }
 let touch=null
 stage.addEventListener('touchstart',e=>{
  touch=null
  if(!active||e.touches.length!==1||e.target.closest('.window,dialog,#trail,input,textarea,#surface'))return
  const point=e.touches[0]
  touch={x:point.clientX,y:point.clientY,prev:point.clientY,axis:''}
 },{passive:true})
 stage.addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1)return
  const point=e.touches[0],dx=touch.x-point.clientX,dy=touch.y-point.clientY
  if(!touch.axis&&Math.hypot(dx,dy)>6)touch.axis=Math.abs(dy)>Math.abs(dx)?'y':'x'
  if(touch.axis!=='y'||(innerHeight<590&&region.scrollHeight>region.clientHeight&&journeyPhase))return
  if(e.cancelable)e.preventDefault()
  track.drag(touch.prev-point.clientY);touch.prev=point.clientY;ask()
 },{passive:false})
 function touchEnd(e){
  const a=touch;touch=null
  if(!a)return
  if(a.axis)hotUntil=performance.now()+260
  track.release();ask()
  if(a.axis==='x'&&journeyPhase&&e.type==='touchend'){
   const dx=a.x-e.changedTouches[0].clientX
   if(Math.abs(dx)>46){const ids=paths[group].ids;open(ids[(ids.indexOf(artist)+Math.sign(dx)+ids.length)%ids.length])}
  }
 }
 stage.addEventListener('touchcancel',touchEnd)
 stage.addEventListener('touchend',touchEnd)
 stage.addEventListener('click',e=>{
  if(!active||e.target.closest('.window'))return
  if(e.detail&&performance.now()<hotUntil){e.stopPropagation();e.preventDefault();return}
  if(e.target.classList.contains('records')){
   e.stopPropagation();tactile.strike()
   actions.portrait(e.target.closest('.ensemble').dataset.id)
  }
 },true)
 slider.addEventListener('input',()=>{track.jump(+slider.value,true);ask()})
 region.addEventListener('scroll',()=>{dirty=true;ask()},{passive:true})
 const relayout=()=>{dirty=true;ask()}
 new ResizeObserver(relayout).observe(cloud)
 window.addEventListener('resize',relayout)
 document.addEventListener('visibilitychange',()=>{last=0;ask()})
 new MutationObserver(ask).observe($('#quiet'),{attributes:true,attributeFilter:['hidden']})
 reduced.addEventListener('change',relayout)
 document.addEventListener('pointermove',e=>{
  if(!active||e.pointerType!=='mouse'||e.target.closest('.ensemble,#signals button'))return
  px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5
 },{passive:true})

 function credits(id){
  const b=library[id],c=b.photo
  const concerts=shows.filter(x=>x.bandId===id)
  page('credits','Long Distance · '+esc(b.artist),'<div class="catalogue">'+
   '<img src="portraits/'+id+'.webp" alt="'+esc(c.caption)+'"><h2>'+esc(b.artist)+'</h2><p>'+esc(b.bio)+'　'+link(b.source,'资料出处 ↗')+'</p>'+
   '<p class="small">'+esc(c.caption)+' · '+link(c.source,c.license?'Wikimedia Commons':new URL(c.source).hostname.replace(/^www\./,''))+
   (c.license?'<br>'+esc(c.author)+'　'+link(c.licenseURL,c.license)+' · 缩放、转码与网页调色沿用原许可。':' · 档案索引缩略图，权利归原作者。')+'</p>'+
   '<h3>唱片</h3>'+b.records.map(r=>'<p>'+r.year+'　'+link(r.url,r.title+' ↗')+'</p>').join('')+
   '<p class="small">年份按首次发行，部分链接为再版。银色 CD 是本站的选曲按钮。</p>'+
   concerts.map(s=>'<p>'+link(s.source,s.host+' / '+s.title+' ↗')+'</p>').join('')+
   '<div class="actions">'+btn('bandList','乐队索引')+btn('close','回到星团','glass')+'</div></div>')
 }
 function directory(){
  page('bandList','乐队索引 · 30 组 / 90 张','<input type="search" id="search" placeholder="搜索乐队、唱片、城市" aria-label="搜索乐队、唱片、城市"><div id="bandResults"></div>')
  const search=$('#search')
  const aliases={
   galaxie:'剑桥 马萨诸塞 银河500',cocteau:'格兰杰茅斯 孪生极光',mary:'东基尔布赖德 耶稣和玛丽链',ar:'伦敦',spacemen:'拉格比',
   slow:'雷丁 慢潜',mbv:'都柏林 我的血色情人节 mbv',ride:'牛津',lush:'伦敦',chapter:'雷丁',
   halo:'坦佩 亚利桑那',drop:'波士顿',swirl:'波士顿',medicine:'洛杉矶',lovesliescrushing:'东兰辛',
   orange:'横滨',astro:'芝加哥',mbb:'埼玉 死んだ僕の彼女 死去的女友',tokyo:'东京 東京酒吐座 东京酒吐座',kino:'东京 蘑菇帝国 きのこ帝国',
   diiv:'布鲁克林 纽约',bury:'布鲁克林 纽约',nothing:'费城',whirr:'奥克兰',deaf:'旧金山',
   default:'北京',parannoul:'首尔 파란노을',julie:'橙县',tulips:'厦门 白郁金香',wisp:'旧金山'
  }
  const normalize=str=>str.toLowerCase().replace(/[\s’'·.]/g,'')
  const refresh=()=>{
   const q=normalize(search.value)
   $('#bandResults').innerHTML=sequence.map(id=>{
    const b=library[id],g=where(id),name=esc(b.artist)
    const j=b.records.findIndex(r=>normalize(r.title).includes(q))
    const match=normalize(b.artist+b.city+paths[g].title+aliases[id]).includes(q)
    if(!match&&j<0)return ''
    return btn(match?'indexPick':'openDisc',photo(id).replace('<img ','<img aria-hidden="true" ')+'<span><b>'+name+'</b><small>'+(match?digits(g+1)+' · '+paths[g].title+'　'+esc(b.city):esc(b.records[j].title))+'</small></span>','row bandResult',match?id:id+'.'+j)
   }).join('')||'<p class="small">暂未收录，试试其他名字。</p>'
  }
  refresh();search.oninput=refresh
  if(!smallDisplay())search.focus()
 }
 function chatAbout(){
  if(session===null&&!peer)shore.take(artist,disc)
  if(!chatOpen)actions.lounge()
  front(chat)
  const input=$('#chatInput'),r=listening()
  const tag=library[artist].artist+(r?'《'+r.title+'》':'')
  if(!input.value.includes(tag)){
   const text=(input.value?input.value+'\n':'')+tag+'　'
   if(text.length<=input.maxLength)input.value=text
   else toast('已经有一段长草稿，先把它写完吧。')
  }
  input.dispatchEvent(new Event('input'));input.focus()
 }
 Object.assign(actions,{
  clusters:()=>{if(journeyPhase)directory();else if(shore.onLand())shore.returnTrip();else visit(0)},
  shoreRecord:()=>land(),
  groupGo:j=>visit(+j),inward:()=>next(1),outward:()=>next(-1),
  portrait:id=>id===artist?spread():open(id),
  openDisc:j=>{const [id,k]=j.split('.');visit(where(id),id,+k)},
  spread,clearDisc:clearRecord,talkBand:chatAbout,credits,bandList:directory,indexPick:open
 })
 return {go,show,hide,home,land,next,wheel,key,showIndex:nowPlaying,start:id=>visit(Math.max(0,where(id)),id,-1,true)}
}
