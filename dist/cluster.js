'use strict'
// A group is a listening path, not a claim that all these records belong to one genre.
function makeClusterVoyage({reduced,visit,home,seek,link}){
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
 let pinned=false,group=-1,artist='',disc=-1,locked=0,total=0,previous=0,hotUntil=0
 const nowPlaying=()=>shows.findIndex(x=>x.bandId===artist)
 const liveAction=()=>nowPlaying()<0?'':btn('livePick',icon('video')+'看现场','seeGig',nowPlaying())
 const access=()=>btn('credits','资料与影像','credits',artist)
 const listening=()=>library[artist].records[disc]
 const photo=id=>'<img alt="'+esc(library[id].photo.caption)+'" src="portraits/'+id+'.webp" draggable="false" decoding="async">'
 // Each disk is a real button, usable independently from the image or the other disks.
 function contact(id,slot,beacon=false){
  const band=library[id],g=where(id),prime=!beacon&&!slot
  const hint=beacon?paths[g].title:band.city
  const name=esc(band.artist)
  return '<div class="ensemble '+(beacon?'portal':prime?'solo':'satellite')+'" data-slot="'+slot+'" data-id="'+id+'">'+
   '<button data-a="portrait" data-j="'+id+'" class="photograph" aria-label="'+(prime?'展开唱片':beacon?'进入'+hint+'星团，查看':'查看')+' '+name+'">'+
    '<span class="print">'+photo(id)+'</span>'+
    (prime?'':'<span class="slug"><i></i>'+name+'<small>'+esc(hint)+'</small></span>')+
   '</button>'+
   '<div class="records">'+band.records.map((r,i)=>{
    const label=esc(r.title)
    return '<button class="acetate" data-a="openDisc" data-j="'+id+'.'+i+'" aria-label="'+name+' · '+label+' · '+r.year+'" style="--angle:'+(g*43+i*73+16)+'deg">'+
     '<span class="foil"><i>'+r.year+'</i><b>LD / '+digits(i+1)+'</b></span><span class="cue">'+label+' <time>'+r.year+'</time></span></button>'
   }).join('')+'</div></div>'
 }
 radios.innerHTML=paths.map((p,k)=>contact(p.ids[0],k,true)).join('')
 nav.innerHTML=paths.map((p,k)=>'<button data-a="groupGo" data-j="'+k+'" title="'+p.title+'" aria-label="'+digits(k+1)+' '+p.title+'"><i></i></button>').join('')
 const open=id=>visit(where(id),id)
 const current=sel=>cloud.querySelector('.plane:not(.past) '+sel)
 // Small points are doors to the other four artists of each cluster, even before the first scroll.
 const seeds=[[7,17],[24,36],[13,78],[29,6],[4,35],[16,45],[4,73],[18,69],[9,93],[27,70],[32,93],[24,57],[68,5],[88,7],[72,25],[94,22],[79,38],[96,59],[89,66],[76,60],[67,91],[95,84],[87,94],[75,92]]
 sequence.filter((_,k)=>k%5!==0).forEach((id,i)=>{
  const [left,top]=seeds[i],name=esc(library[id].artist)
  radioPoint(id,i,name,left,top)
 })
 function radioPoint(id,i,name,left,top){
  radios.insertAdjacentHTML('beforeend','<button class="farStar" aria-label="找到 '+name+'" data-a="indexPick" data-j="'+id+'" style="left:'+left+'%;top:'+top+'%;--period:'+(4+i%6)+'s;--offset:-'+(i%5)+'s;--mag:'+(i%3+2)+'px"><i></i><span>'+photo(id)+name+'</span></button>')
 }

 function essay(){
  const b=library[artist],r=listening()
  if(!r&&pinned){
   return '<button class="returnBand" data-a="clearDisc">←　'+esc(b.artist)+'</button>'+
    '<div class="trackIndex">'+b.records.map((item,i)=>btn('openDisc','<i>'+digits(i+1)+'</i><b>'+esc(item.title)+'</b><time>'+item.year+'</time>','pressingRow',artist+'.'+i)).join('')+'</div>'+
    '<div class="invitation">'+liveAction()+btn('talkBand','聊乐队','discuss')+'</div>'
  }
  if(!r){
   return '<h1 class="'+(b.artist.length>18?'longName':'')+'">'+esc(b.artist)+'</h1>'+
    '<div class="context"><span>'+esc(b.city)+'</span><i></i>'+access()+'</div>'+
    '<p>'+esc(b.bio)+'</p><div class="invitation">'+btn('spread','展开 3 张 CD','pull')+liveAction()+btn('talkBand','聊乐队','discuss')+'</div>'
  }
  const service=new URL(r.url).hostname.endsWith('.bandcamp.com')?'Bandcamp':'Apple Music'
  return '<button class="returnBand" data-a="clearDisc">←　'+esc(b.artist)+'</button>'+
   '<h2 class="'+(r.title.length>38?'fullName':'')+'">'+esc(r.title)+'</h2>'+
   '<div class="context">CD '+digits(disc+1)+'　/　'+r.year+'<i></i>'+access()+'</div>'+
   '<div class="invitation"><a class="pull" target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+service+' 听 ↗</a>'+liveAction()+btn('talkBand','聊这张','discuss')+'</div>'
 }
 function updateInfo(){
  const feature=current('.solo')
  feature.querySelector('.photograph').setAttribute('aria-label',(pinned||disc>=0?'收起唱片 ':'展开唱片 ')+library[artist].artist)
  feature.classList.toggle('selected',disc>=0)
  feature.classList.toggle('pinned',disc>=0||pinned)
  feature.querySelector('.photograph').setAttribute('aria-expanded',String(disc>=0||pinned))
  ;[...feature.querySelectorAll('.acetate')].forEach((el,k)=>el.setAttribute('aria-pressed',String(k===disc)))
  const caption=current('.caption')
  caption.classList.toggle('listing',pinned&&disc<0)
  caption.innerHTML=essay()
  if(!reduced.matches&&caption.isConnected)caption.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'})
 }
 function spread(){
  const keyboard=document.activeElement?.matches(':focus-visible')
  pinned=disc===-1&&!pinned
  disc=-1
  updateInfo()
  if(keyboard)current(pinned?'.acetate':'.pull')?.focus({preventScroll:true})
 }
 function go(g,id,release=-1,fromHome=false){
  if(!paths[g])return
  pinned=false;region.dataset.group=String(g)
  if(!contains('flocking')||g!==group)region.scrollTop=0
  const p=paths[g], target=p.ids.includes(id)?id:p.ids[0]
  const old=cloud.querySelector('.plane:not(.past)'),same=!!old&&g===group
  if(same&&artist===target){
   disc=release;updateInfo();return
  }
  const dir=g>=group?1:-1
  const node=fromHome?radios.querySelector('[data-j="'+target+'"]'):current('.ensemble[data-id="'+target+'"]')
  const box=node?.getBoundingClientRect()
  const origin=box?[(box.left+box.width*.5)/innerWidth,(box.top+box.height*.5)/innerHeight]:[.5+.23*Math.sin(1.7*g),.4+.16*Math.cos(1.7*g)]
  group=g;artist=target;disc=release
  locked=performance.now()+(reduced.matches?160:665);total=0
  flag('flocking',true);region.inert=false;region.setAttribute('aria-hidden','false')
  all('.skyLinks button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.a==='clusters')))
  seek(group*2.8+1)
  $('#bearings').innerHTML='<span>'+digits(g+1)+' / 06</span><b>'+p.title+'</b><em>'+p.en+'</em>'
  ;[...nav.children].forEach((el,i)=>el.setAttribute('aria-current',String(i===g)))
  $('#trail [data-a=outward]').setAttribute('aria-label',g===0?'退回银河':'上一星团')
  const forward=$('#trail [data-a=inward]')
  forward.setAttribute('aria-label',g===size-1?'重新探索银河':'下一星团')
  forward.textContent=g===size-1?'↺':'→'
  const order=p.ids.slice(),index=order.indexOf(target)
  ;[order[0],order[index]]=[order[index],order[0]]
  cloud.querySelectorAll('.past').forEach(el=>el.remove())
  const plane=document.createElement('div')
  plane.className='plane'
  plane.innerHTML=order.map((item,k)=>contact(item,k)).join('')+'<div class="caption" aria-live="polite"></div>'
  if(old){
   old.classList.add('past');old.inert=true;old.setAttribute('aria-hidden','true')
   if(reduced.matches)old.remove()
   else{
    old.style.transformOrigin=(origin[0]*100)+'% '+(origin[1]*100)+'%'
    const out=old.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale('+(same?1.13:dir>0?1.85:.49)+')'}],{duration:same?220:460,fill:'forwards',easing:'cubic-bezier(.4,0,.35,1)'})
    out.onfinish=()=>old.remove()
   }
  }
  cloud.append(plane);updateInfo()
  if(!reduced.matches){
   const travel=fromHome?1050:same?565:920
   const curve='cubic-bezier(.17,.7,.17,1)'
   const [x,y]=origin
   ;[...plane.children].forEach((el,k)=>{
    const scale=same&&k>0?.94:dir<0&&!same?1.75:k===0?.18:.42
    const shift=same&&k>0?0:1
    const from='translate3d('+((x-.5)*innerWidth*shift)+'px,'+((y-.42)*innerHeight*shift)+'px,0) scale('+scale+')'
    el.animate([{opacity:0,transform:from},{opacity:1,transform:'translate3d(0,0,0) scale(1)'}],{duration:travel*(k===5?.74:1),easing:curve,delay:(fromHome?165:same?40:115)+(k===5?115:22*k),fill:'backwards'})
   })
   if(!same)stream.burst(x,y,dir)
  }
 }
 function hide(){
  if(!reduced.matches&&region.offsetWidth)stream.burst(.5,.45,-1)
  flag('flocking',false);region.inert=true;region.setAttribute('aria-hidden','true')
  cloud.replaceChildren();group=-1;artist='';disc=-1;total=0;locked=performance.now()+500
 }
 function next(d){
  const target=group+d
  if(target<0||target>=size)home()
  else visit(target)
 }
 function wheel(delta,now,quietFor,onHome){
  if(quietFor>145||Math.sign(delta)!==Math.sign(total))total=0
  const accel=Math.abs(delta)>Math.abs(previous)*1.18
  previous=delta
  if(now<locked||onHome&&delta<0)return
  if(quietFor<65&&!accel&&Math.abs(delta)<12&&total===0&&now<locked+170)return
  total+=delta
  if(Math.abs(total)<32)return
  const d=Math.sign(total);total=0
  if(!onHome&&group===size-1&&d>0)return
  tactile.strike('tick')
  if(onHome)visit(0);else next(d)
 }
 function key(e){
  if(e.target.closest('.window'))return false
  if(e.key==='Escape'&&(disc>=0||pinned)&&tv.hidden&&pearlPanel.hidden&&!chatOpen&&!document.fullscreenElement){pinned=false;disc=-1;updateInfo()}
  else if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))next(1)
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))next(-1)
  else if(e.key==='Home')visit(0)
  else if(e.key==='End')visit(size-1)
  else if(e.key==='-')home()
  else if(['+','='].includes(e.key))spread()
  else return false
  e.preventDefault();e.stopImmediatePropagation();return true
 }
 let touch=null
 function gestures(area){
  area.addEventListener('touchstart',e=>{
   const pt=e.touches[0]
   touch=e.touches.length!==1?null:{x:pt.clientX,y:pt.clientY}
  },{passive:true})
  area.addEventListener('touchend',e=>{
   const start=touch;touch=null
   if(!start||e.touches.length)return
   const pt=e.changedTouches[0],dy=start.y-pt.clientY,dx=start.x-pt.clientX
   if(Math.max(Math.abs(dy),Math.abs(dx))<46)return
   hotUntil=performance.now()+350
   if(area===radios){if(dy>35)visit(0);return}
   if(innerHeight<=590&&Math.abs(dy)>Math.abs(dx))return
   if(Math.abs(dy)>Math.abs(dx))next(Math.sign(dy))
   else{const ids=paths[group].ids;open(ids[(ids.indexOf(artist)+Math.sign(dx)+ids.length)%ids.length])}
  },{passive:true})
  area.addEventListener('touchcancel',()=>{touch=null})
  area.addEventListener('click',e=>{
   if(e.detail&&performance.now()<hotUntil){e.stopPropagation();e.preventDefault();return}
   // The transparent bridge keeps the fan open while crossing between discs.
   if(e.target.classList.contains('records')){
    e.stopPropagation();tactile.strike()
    actions.portrait(e.target.closest('.ensemble').dataset.id)
   }
  },true)
 }
 gestures(region);gestures(radios)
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
  clusters:()=>{if(group!==-1)directory();else visit(0)},
  groupGo:j=>visit(+j),inward:()=>next(1),outward:()=>next(-1),
  portrait:id=>id===artist?spread():open(id),
  openDisc:j=>{const [id,k]=j.split('.');visit(where(id),id,+k)},
  spread,clearDisc:()=>{pinned=false;disc=-1;updateInfo()},talkBand:chatAbout,credits,bandList:directory,indexPick:open
 })
 // Individual light fields drift at different rates. Only update transforms
 // while the pointer is over the aperture, keeping the disc targets steady.
 region.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches||innerWidth<=760)return
  const plane=cloud.lastElementChild
  if(!plane||e.target.closest('.ensemble'))return
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
  plane.style.setProperty('--mx',(x*21).toFixed(1)+'px')
  plane.style.setProperty('--my',(y*16).toFixed(1)+'px')
 },{passive:true})
 const stream=makeSilverStream(reduced)
 return {go,hide,next,wheel,key,showIndex:nowPlaying,start:id=>where(id)>=0?open(id):visit(0)}
}

// Inclined rings of ice. The points at the back pass behind the central membrane.
// Cached diffraction sprites keep the short flight pass cheap on phones.
function makeSilverStream(reduced){
 const c=$('#stream'),ctx=c.getContext('2d')
 if(!ctx)return {burst(){}}
 let W=1,H=1,R=1,t0=-2000,ox=.5,oy=.5,sign=1,mx=0,my=0,dx=0,dy=0,last=0,frame=0
 let seed=23789
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const noise=()=>rand()+rand()+rand()-1.5
 const orbit=Array.from({length:4700},()=>[rand()*Math.PI*2,1.08+Math.pow(rand(),1.9)*1.47,noise(),rand()**4,noise()])
 const tunnel=Array.from({length:780},()=>[rand()-.5,rand()-.5,rand(),rand()])
 const star=document.createElement('canvas');star.width=star.height=84
 const st=star.getContext('2d')
 const halo=st.createRadialGradient(42,42,0,42,42,42)
 ;['#ffffff','#f5fbfffa','#d5e1ff88','#adbeff29','#889fff00'].forEach((c,i)=>halo.addColorStop([0,.045,.09,.25,1][i],c))
 st.fillStyle=halo;st.fillRect(0,0,84,84)
 st.fillStyle='#f3f7ffde';st.translate(42,42)
 for(let i=0;i<4;i++){
  st.beginPath();st.moveTo(-1,0);st.lineTo(0,i%2?19:32);st.lineTo(1,0);st.fill();st.rotate(Math.PI/2)
 }
 function resize(){
  W=c.clientWidth;H=c.clientHeight
  if(!W||!H)return
  const d=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2600000/(W*H)))
  c.width=Math.round(W*d);c.height=Math.round(H*d)
  ctx.setTransform(d,0,0,d,0,0)
  R=$('#occult').offsetWidth/2.745
  ask()
 }
 function ask(){
  if(!frame&&!document.hidden&&contains('stargazing')&&$('#quiet').hidden)frame=requestAnimationFrame(draw)
 }
 function draw(time){
  frame=0
  if(!contains('stargazing')||document.hidden||!$('#quiet').hidden)return
  const cut=reduced.matches,atHome=contains('overture')
  const travel=cut?1:Math.min(1,(time-t0)/1030)
  if(!cut&&time-last<32&&travel===1){ask();return}
  last=time
  dx+=(mx-dx)*.07;dy+=(my-dy)*.07
  ctx.clearRect(0,0,W,H)
  const t=cut?0:time/1000
  const rot=(W/H<.78?-.66:-.32)+.043*dy+.023*Math.sin(t*.09)
  if(atHome||contains('flocking')){
   ctx.save()
   ctx.translate(W/2+dx*5,H*(atHome?.5:.43)+dy*5);ctx.rotate(rot)
   const stretch=atHome?1:1.37
   ctx.fillStyle='#e2e9ff'
   for(let i=0;i<(W<600?2370:orbit.length);i++){
    const p=orbit[i],a=p[0]+t*.029/(p[1]**1.5),z=Math.sin(a)
    const r=R*p[1]*stretch/(1-z*.15)
    const x=r*Math.cos(a)
    const y=r*(z*(.265+dy*.025)+.056*Math.cos(a*2+p[1]*3+t*.044)+p[2]*(.032+Math.abs(p[4])*.16))
    const dist=(x*x+y*y)/(R*R)
    if(z<0&&dist<.89||dist<.27||Math.abs(x)>W*.7+90)continue
    const l=(.47+.49*Math.sin(t*(.51+p[3])+i))*(.21+.78*p[3])*(1.16+z*.43)
    const size=.72+p[3]*1.24+z*.29
    ctx.globalAlpha=Math.min(1,l*(atHome?1.5:.64)*Math.min(1,dist*1.46))
    if(p[3]>.937&&i%3===0){
     const s=10+l*23
     ctx.drawImage(star,x-s*.5,y-s*.5,s,s)
    }else ctx.fillRect(x,y,size,size)
   }
   ctx.restore()
  }
  if(travel<1){
   ctx.strokeStyle='#ebeeff'
   const oX=W*ox,oY=H*oy,v=sign>0?travel:1-travel
   for(const [xx,yy,z,lum] of tunnel){
    const d=.26+z*.97-v*1.12
    if(d<.08)continue
    const x=xx*W/d,y=yy*H/d,tail=.003+.046*lum/d
    ctx.globalAlpha=Math.min(.86,Math.sin(Math.PI*travel)*lum*.38/d)
    ctx.lineWidth=.36+lum*.73
    ctx.beginPath();ctx.moveTo(oX+x,oY+y);ctx.lineTo(oX+x*(1+tail),oY+y*(1+tail));ctx.stroke()
   }
  }
  if(!cut&&(atHome||contains('flocking')||travel<1))ask()
 }
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!reduced.matches){mx=e.clientX/W-.5;my=e.clientY/H-.5}},{passive:true})
 new ResizeObserver(resize).observe(c)
 new MutationObserver(ask).observe(document.body,{attributes:true,attributeFilter:['class']})
 new MutationObserver(ask).observe($('#quiet'),{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('visibilitychange',ask)
 reduced.addEventListener('change',ask)
 return {burst(x,y,dir){t0=performance.now();ox=x;oy=y;sign=dir;ask()}}
}
