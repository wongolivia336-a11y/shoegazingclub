'use strict'
;(()=>{
 const cinema=window.LDCinema, bands=window.LD_BANDS
 const pane=document.createElement('aside')
 pane.id='salon'
 pane.hidden=true
 pane.setAttribute('aria-label','天涯共此时 · 公共共听室')
 const option=(v,s)=>'<option value="'+esc(v)+'">'+esc(s)+'</option>'
 const cities=fans.map(f=>option(f.id,f.cn)).join('')
 pane.innerHTML=
  '<div class="envelope"><div class="cancelMark">'+icon('globe')+'</div><div class="airmail"><h2>天涯共此时</h2><span id="signalState" role="status">连接中…</span></div>'+
  '<button type="button" data-do="rules" title="留言须知" aria-label="留言须知"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/></svg></button>'+
  '<button type="button" data-do="invite" title="复制房间链接" aria-label="复制房间链接"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 15l6-6M7 11l-2 2a4 4 0 005.7 5.7l3-3M10 8l3-3a4 4 0 015.7 5.7L17 13"/></svg></button>'+
  '<button type="button" data-do="close" title="收起共听室" aria-label="收起共听室"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>'+
  '<div id="onStage" hidden></div>'+
  '<div class="tabs"><button data-do="feed" aria-pressed="true">留言簿</button><button data-do="images">影像簿</button><button data-do="mine">我的</button><select aria-label="查看城市或乐队留言" id="routeFilter"><option value="">全部</option><optgroup label="城市">'+fans.map(f=>option('c'+f.id,f.cn)).join('')+'</optgroup><optgroup label="乐队">'+Object.keys(bands).map(k=>option('b'+k,bands[k].artist)).join('')+'</optgroup></select></div>'+
  '<div id="penpal" hidden></div><div id="letters" role="log" aria-label="乐迷来信" aria-live="polite" tabindex="0"></div>'+
  '<button id="newLetters" data-do="latest" hidden>有新留言 ↓</button>'+
  '<form id="mail" autocomplete="off">'+
  '<div class="fromLine"><input id="penName" maxlength="20" placeholder="你的网名" aria-label="网名" required><label>寄往<select id="address" aria-label="留言城市"><option value="">不标城市</option>'+cities+'</select></label></div>'+
  '<div id="enclosures" hidden></div>'+
  '<textarea id="letter" rows="2" maxlength="640" placeholder="这一秒，你听见了什么？" aria-label="写公开留言"></textarea>'+
  '<div class="postTools"><button type="button" data-do="attach" title="照片或短片" aria-label="添加照片或短片"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.5"/><path d="m4 18 5-5 3 3 5-6 4 5"/></svg>影像</button>'+
  '<button type="button" data-do="song">'+icon('phones')+'约人共听</button><button type="submit" id="mailSend">公开发表</button></div>'+
  '<input hidden type="file" id="clubFile" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm">'+
  '<div id="mediaNotice" hidden>附件公开 30 天。请确认有权分享，避免透露隐私。</div>'+
  '<div id="mailHint" role="status"></div></form>'
 document.body.append(pane)
 const el=s=>pane.querySelector(s)
 const list=el('#letters'),text=el('#letter'),nick=el('#penName'),to=el('#address'),route=el('#routeFilter')
 const send=el('#mailSend'),file=el('#clubFile'),stage=el('#onStage'),hint=el('#mailHint'),status=el('#signalState')
 let hintTimer
 const show=(label,bad=false)=>{
  clearTimeout(hintTimer)
  hint.textContent=label;hint.classList.toggle('problem',bad)
  if(label&&!bad&&!busy)hintTimer=setTimeout(()=>{hint.textContent=''},4800)
 }
 const action=(key,caption,v='',cl='')=>'<button type="button" data-do="'+key+'" data-id="'+esc(v)+'" class="'+cl+'">'+caption+'</button>'
 const office='/api/club?op='
 let rev='',actor='',posts=[],broadcast=null,offset=0,seenAt=0,host='',following='',online=false
 let view='feed',author='',limit=48,quote='',media=null,track=null,join=false,sentNonce='',busy=false
 let timer=0,loading=null,failures=0,progress=0,prevKey='',pendingScroll='',filterKey='',lastFocus=null
 const ignored=new Set(read('hiddenLetters',[]))
 const city=()=>route.value.startsWith('c')?+route.value.slice(1):null
 const band=()=>route.value.startsWith('b')?route.value.slice(1):''
 const when=t=>new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
 const ago=t=>Math.max(0,(Date.now()+offset-t)/1000)
 const visible=p=>p&&!ignored.has(p.id)
 const latest=c=>posts.findLast(p=>p.city===c&&visible(p))
 const byId=id=>posts.find(p=>p.id===id&&visible(p))
 const section=()=>band()?bands[band()].artist:city()!==null?fans[city()].cn:''
 function invalidate(){
  window.dispatchEvent(new Event('ld-letters'))
  document.querySelectorAll('#pins .pin').forEach((p,i)=>{
   const here=latest(i)
   p.classList.toggle('hasLetter',!!here)
   if(fans[i])p.setAttribute('aria-label',fans[i].city+(here?' · 有乐迷来信':' · 城市选曲'))
  })
 }
 async function request(op,data,bin=false){
  const res=await fetch(office+op,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',
   headers:data?{'X-Long-Distance':'8','Content-Type':bin?'application/octet-stream':'application/json'}:{},
   body:data?(bin?data:JSON.stringify(data)):undefined,signal:AbortSignal.timeout(bin?90000:18000)})
  const r=await res.json().catch(()=>null)
  if(!res.ok||!r)throw new Error(r?.error||'暂时连不上共听室，请稍后重试。')
  return r
 }
 function schedule(ms){
  clearTimeout(timer)
  if(!document||document.hidden)return
  if(chatOpen||host||following||contains('ashore'))timer=setTimeout(poll,ms??(failures?Math.min(30000,3000*failures):following?1700:chatOpen?2900:29000))
 }
 async function poll(force=false){
  if(loading){
   await loading
   if(!force)return
  }
  loading=(async()=>{
   const t=Date.now()
   try{
    const data=await request('feed'+(!force&&rev?'&v='+encodeURIComponent(rev):''))
    offset=data.now-(t+Date.now())/2
    actor=data.actor;online=true;failures=0
    const arrival=data.recent?'近一分钟 '+data.recent+' 人到访':'已连接'
    if(status.textContent!==arrival)status.textContent=arrival
    status.className='connected'
    const oldRev=rev
    rev=data.rev
    if(data.posts){
     posts=data.posts
     invalidate()
    }
    const live=data.live&&!ignored.has(data.live.post)?data.live:null
    // The first cache read may still predate a successful invitation.
    if(!host||live?.post===host||Date.now()-progress>4000||broadcast?.post!==host)broadcast=live
    if(following){
     if(broadcast?.post!==following){detach();show('这一场共听结束了。')}
     else align(false)
    }
    renderStage()
    if(chatOpen&&(data.posts||oldRev!==rev||!list.childElementCount||pendingScroll))render()
    if(chatOpen&&Date.now()-seenAt>26000){
     seenAt=Date.now()
     request('visit',{}).catch(()=>{seenAt=0})
    }
   }catch{
    failures++;online=false;status.className='';status.textContent='正在重连 · 草稿保留'
    if(chatOpen&&!rev)list.innerHTML='<div class="noMail"><p>暂时连不上共听室。</p>'+action('retry','重新连接')+'</div>'
   }
  })()
  await loading;loading=null;schedule()
 }
 function drawPost(p){
  const own=p.actor===actor,ref=byId(p.reply),m=p.media
  const a=document.createElement('article')
  a.className='letterCard'+(own?' own':'')
  a.dataset.letter=p.id
  const body=esc(p.text)
  let mediaHTML=''
  if(m){
   const src=office+'file&amp;id='+p.id
   mediaHTML=m.type.startsWith('image/')?
     '<a class="postPhoto" target="_blank" rel="noopener noreferrer" href="'+src+'"><img src="'+src+'" loading="lazy" alt="查看 '+esc(p.name)+' 分享的照片"></a>':
     '<video controls playsinline preload="none" src="'+src+'" aria-label="乐迷上传的视频"></video>'
  }
  const meta=(fans[p.city]?action('scope',esc(fans[p.city].cn),'c'+p.city):'')+(bands[p.band]?.artist?action('scope',esc(bands[p.band].artist),'b'+p.band):'')
  const authorName=esc(p.name)
  a.innerHTML='<div class="byline">'+action('person',authorName+'<small> · '+p.actor.slice(-4)+'</small>',p.actor)+'<time>'+when(p.time)+'</time></div>'+
   '<div class="letterBody">'+(ref?action('jump','回复 '+esc(ref.name)+'　'+esc(ref.text.slice(0,55)||'附件'),ref.id,'quoted'):'')+
   (p.text?'<p>'+body+'</p>':'')+mediaHTML+(p.expired?'<small>附件已到期</small>':'')+
   (p.track?action('play',icon(p.track.id==='ld:snow'?'phones':'video')+'<span>'+esc(p.track.title)+'</span> <time>'+fmt(p.track.seconds)+'</time>',p.id,'cueTrack'):'')+'</div>'+
   '<div class="signoff">'+meta+'<i></i>'+action('reply','回复',p.id)+
    '<button type="button" data-do="more" aria-label="更多留言操作" aria-expanded="false" aria-controls="tools-'+p.id+'"><svg viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><circle cx="4" cy="10" r="1.35"/><circle cx="10" cy="10" r="1.35"/><circle cx="16" cy="10" r="1.35"/></svg></button></div>'+
   '<div class="letterTools" id="tools-'+p.id+'" hidden>'+action('link','复制链接',p.id)+action(own?'remove':'report',own?'取回':'举报',p.id)+'</div>'
  return a
 }
 function bottom(){list.scrollTop=list.scrollHeight;el('#newLetters').hidden=true}
 function render(jump=false){
  if(!chatOpen)return
  const items=posts.filter(p=>visible(p)&&(!author||author===p.actor)&&(city()===null||city()===p.city)&&(!band()||band()===p.band)&&
   (view!=='mine'||p.actor===actor)&&(view!=='images'||p.media||p.track))
  const key=[route.value,author,view].join('/')
  const reset=key!==filterKey
  const end=jump||reset||list.scrollHeight-list.clientHeight-list.scrollTop<64
  const first=list.scrollHeight
  filterKey=key
  const tag=el('#penpal')
  tag.hidden=!author
  if(author)tag.innerHTML=action('clearAuthor',esc(posts.find(p=>p.actor===author)?.name||'乐迷')+' 的来信　×')
  pane.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do===view)))
  if(reset){list.replaceChildren();limit=48}
  const dest=items.findIndex(p=>p.id===pendingScroll)
  if(dest>=0)limit=Math.max(limit,items.length-dest)
  const entries=items.slice(-limit),keep=new Set(entries.map(p=>p.id))
  const cards=[...list.children]
  const prev=cards.at(-1)?.dataset.letter
  for(const card of cards)if(!keep.has(card.dataset.letter))card.remove()
  if(!entries.length){
   const empty=view==='images'?action('attach','分享照片或短片'):action('write','写第一封信')
   list.innerHTML='<div class="noMail"><span aria-hidden="true">✧</span>'+
    (route.value||author?'<p>'+esc(section())+(view==='images'?'还没有影像':'还没有来信')+'</p>'+action('all','全部留言'):empty)+'</div>'
  }else{
   if(items.length>limit)list.prepend(Object.assign(document.createElement('button'),{textContent:'读更早的留言',className:'older'}))
   const older=el('.older');if(older)older.dataset.do='older'
   // Keep existing video nodes in place as new letters arrive.
   let after=older
   for(const p of entries){
    let card=list.querySelector('[data-letter="'+p.id+'"]')
    if(card&&p.reply&&!byId(p.reply)&&card.querySelector('.quoted')){card.remove();card=null}
    if(!card)card=drawPost(p)
    const next=after?after.nextElementSibling:list.firstElementChild
    if(card!==next)list.insertBefore(card,next)
    after=card
   }
   if(dest>=0){
    const card=list.querySelector('[data-letter="'+pendingScroll+'"]')
    card.scrollIntoView({block:'nearest'});card.classList.add('target')
    setTimeout(()=>card.classList.remove('target'),2000)
   }else if(end)bottom()
   else if(prev===entries.at(-1)?.id)list.scrollTop+=list.scrollHeight-first
   else el('#newLetters').hidden=false
  }
  if(pendingScroll&&dest<0&&online)show('这条留言已不在当前页。',true)
  pendingScroll=''
 }
 list.addEventListener('scroll',()=>{if(list.scrollHeight-list.scrollTop-list.clientHeight<42)el('#newLetters').hidden=true})
 list.addEventListener('load',e=>{if(e.target.matches('img')&&list.scrollHeight-list.scrollTop-list.clientHeight<e.target.offsetHeight+54)bottom()},true)
 list.addEventListener('play',e=>{
  if(e.target.tagName!=='VIDEO')return
  detach();endHost();cinema.stop();audio.pause()
  list.querySelectorAll('video').forEach(v=>{if(e.target!==v)v.pause()})
 },true)

 function shareUrl(id){
  const url=new URL(location.pathname,location.origin)
  url.searchParams.set('club','1')
  if(id)url.searchParams.set('letter',id)
  else if(city()!==null)url.searchParams.set('city',city())
  else if(band())url.searchParams.set('band',band())
  if(!navigator.clipboard?.writeText){prompt('复制链接',String(url));return}
  navigator.clipboard.writeText(String(url)).then(()=>show('链接已复制')).catch(()=>{prompt('复制链接',String(url))})
 }
 function go(v,clear=true){
  route.value=v
  if(clear){author='';view='feed'}
  to.value=city()??''
  render(true)
 }
 function open(options={}){
  closeBox()
  if(!chatOpen)lastFocus=document.activeElement
  if(contains('focused'))setFocus(false)
  if(contains('unframed'))actions.curtain()
  chatOpen=true;pane.hidden=false;flag('inSalon',true)
  pearlPanel.hidden=true
  videoLayout()
  if(!nick.value)nick.value=name
  if(options.city!=null)go('c'+options.city)
  else if(options.band)go('b'+options.band)
  if(options.draft&&!text.value.includes(options.draft)){
   if((text.value+options.draft).length<636)text.value+=(text.value?'\n':'')+options.draft+'　'
   else show('草稿很长，先把它写完吧。',true)
  }
  if(options.letter)pendingScroll=options.letter
  if(rev)render(!options.letter)
  else list.innerHTML='<div class="noMail">正在收信…</div>'
  poll(true)
  if(options.draft&&!smallDisplay())text.focus({preventScroll:true})
 }
 function close(){
  if(!chatOpen)return
  pane.hidden=true;chatOpen=false;flag('inSalon',false)
  list.querySelectorAll('video').forEach(v=>v.pause())
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
  videoLayout()
  schedule()
 }
 function snapshot(){
  if(!tv.hidden)return cinema.snapshot()
  return (current===0?{id:'ld:snow',title:'Snow on the Line',seconds:now(),playing:!audio.paused}:null)
 }
 function stopClips(){list.querySelectorAll('video').forEach(v=>v.pause())}
 function detach(){
  if(!following)return
  following='';cinema.detach();prevKey=''
  renderStage()
 }
 function endHost(){
  if(!host)return
  const old=host;host='';prevKey=''
  if(broadcast?.post===old)broadcast=null
  renderStage()
  request('pulse',{post:old,stop:true}).catch(()=>{})
 }
 function cue(s,playing,force=true){
  stopClips()
  if(s.id!=='ld:snow'){
   if(playing===null)return cinema.open({id:s.id,start:s.seconds,title:s.title,large:true})
   return cinema.follow({...s,playing},force)
  }
  if(!force&&(current!==0||!tv.hidden))return false
  if(!tv.hidden)cinema.stop()
  if(current!==0)switchTo(0,false)
  if(force||Math.abs(now()-s.seconds)>1.1)audio.currentTime=Math.min(s.seconds,audio.duration||105)
  if(playing===false)audio.pause()
  else if(audio.paused)play()
  return true
 }
 function align(force){
  if(!broadcast||following!==broadcast.post)return
  const s=broadcast.track
  if(!cue({...s,seconds:s.seconds+(s.playing?ago(broadcast.time):0)},s.playing,force))detach()
 }
 function renderStage(){
  const b=broadcast
  const label=$('.skyControl [data-a=lounge] span')
  if(label)label.textContent=host?'领听中':following?'同步中':b?'有人共听':'共听室'
  flag('inSession',!!host||!!following)
  const id=[b?.post,b?.track?.playing,following,host].join()
  if(id===prevKey)return
  prevKey=id
  stage.hidden=!b
  if(!b)return
  const mine=host===b.post,joined=following===b.post
  stage.innerHTML='<div><small>'+esc(mine?'你正在领听':b.name+' · '+(b.track.playing?'播放中':'已暂停'))+'</small><strong>'+esc(b.track.title)+'</strong></div>'+
    (mine?action('end','结束'):joined?action('detach','退出同步'):action('join','跟着听'))
 }
 let lastSent=null,pulsing=false
 setInterval(async()=>{
  if(!host||pulsing)return
  const s=snapshot()
  if(!s||s.id!==lastSent?.id){endHost();return}
  const age=(Date.now()-progress)/1000
  if(age<12&&s.playing===lastSent.playing&&Math.abs(s.seconds-lastSent.seconds-(s.playing?age:0))<1.25)return
  pulsing=true
  const post=host
  try{
   await request('pulse',{post,track:s})
   lastSent=s;progress=Date.now()
  }catch{if(post===host){host='';show('已中止领听，仍可分享时间链接。',true);renderStage()}}
  finally{pulsing=false}
 },900)
 function enclosure(){
  el('#enclosures').innerHTML=(quote?action('unquote','回复 '+esc(byId(quote)?.name||'乐迷')+'　×'):'')+
   (media?action('unfile',esc(media.file.name)+' · '+(media.file.size/1048576).toFixed(1)+' MB　×'):'')+
   (track?.id==='ld:snow'?action('youtube','换用 YouTube')+action('concert','选 Live'):'')+
   (track?action('untrack',esc(track.title)+' · '+fmt(track.seconds)+'　×')+
    '<label><input type="checkbox" id="withStream" '+(join?'checked':'')+'>同步播放进度</label>':'')
  el('#enclosures').hidden=!quote&&!media&&!track
  el('#mediaNotice').hidden=!media
 }
 function shareVideo(){
  const s=cinema.snapshot()
  if(!s)return
  if(!chatOpen)open()
  sentNonce='';track=s;join=true;enclosure();show('')
 }
 function attachSong(){
  if(!tv.hidden&&!cinema.snapshot()){show('当前视频无法共享，请重新打开链接。',true);return}
  if(cinema.snapshot()){shareVideo();return}
  if(current!==0){
   show('本地音频不上传。可以打开一条 YouTube 链接，或选择站内原创曲。',true);return
  }
  track=snapshot();join=true;enclosure()
  show(audio.paused?'已暂停，发表后按播放键开始共听。':'')
 }
 async function attach(f){
  if(!f)return
  if(!['image/webp','image/png','image/jpeg','video/mp4','video/webm'].includes(f.type)||f.size>24*1048576){
   show('请选 24 MB 内的 JPG、PNG、WebP、MP4 或 WebM。',true);return
  }
  try{
   if(f.type.startsWith('image')){
    const img=await createImageBitmap(f)
    const sc=Math.min(1,2000/Math.max(img.width,img.height))
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc))
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
    const clean=await new Promise(r=>c.toBlob(r,'image/webp',.9))
    if(!clean)throw Error()
    f=new File([clean],f.name,{type:clean.type})
   }
   sentNonce='';media={file:f};enclosure();show('')
  }catch{show('这张图片无法解码。',true)}
 }
 file.onchange=()=>{const f=file.files[0];file.value='';attach(f)}
 async function sendFile(m){
  if(m.complete)return m.id
  const f=m.file
  const {id,partSize}=await request('reserve',{type:f.type,size:f.size})
  for(let i=0;i*partSize<f.size;i++){
   show('上传中　'+(i+1)+' / '+Math.ceil(f.size/partSize))
   await request('upload&id='+id+'&n='+i,f.slice(i*partSize,(i+1)*partSize),true)
  }
  m.id=id;m.complete=true;return id
 }
 async function submit(e){
  e.preventDefault()
  if(busy)return
  if(!nick.value.trim()){nick.focus();show('给自己起个网名。',true);return}
  if(!text.value.trim()&&!track&&!media){text.focus();show('写一句话，或者选一个附件。');return}
  const data={name:nick.value.trim(),city:to.value===''?null:+to.value,band:band(),text:text.value.trim(),reply:quote}
  const fresh=snapshot()
  if(join&&track&&fresh?.id!==track.id){show('已换曲，请重新选择共听或取消同步。',true);return}
  data.start=!!track&&join;data.track=data.start?fresh:track
  sentNonce||=crypto.randomUUID()
  data.nonce=sentNonce
  busy=true
  el('#mail').inert=true;send.textContent='寄出中'
  try{
   if(!actor||!online)await poll(true)
   if(!actor||!online)throw Error('未连接。草稿还在，请稍后再试。')
   if(media)data.media=await sendFile(media)
   const result=await request('post',data)
   name=data.name;save('name',name);$('#user').textContent=name
   text.value='';sentNonce='';media=null;quote='';track=null;join=false;enclosure()
   if(result.started){
    detach();host=result.post.id;progress=Date.now();lastSent=data.track
    broadcast={name:data.name,host:actor,post:host,track:data.track,time:result.post.time};renderStage()
   }
   show(result.started?'换曲或关闭播放器会结束同步。':data.start?'已分享。有人领听中，未开启同步。':'已发表')
   if(city()!==null&&city()!==data.city)route.value=''
   view='feed';author='';pendingScroll=result.post.id
   await poll(true)
  }catch(e){show(e.name==='TimeoutError'?'网络有点慢。可以重试，内容已保留。':e.message,true)}
  finally{
   send.textContent='公开发表';busy=false;el('#mail').inert=false
   if(!hint.classList.contains('problem'))show(hint.textContent)
  }
 }
 el('#mail').onsubmit=submit
 el('#mail').addEventListener('input',e=>{sentNonce='';show('');if(e.target.id==='withStream')join=e.target.checked})
 text.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!smallDisplay()){e.preventDefault();el('#mail').requestSubmit()}}
 route.onchange=()=>go(route.value)

 pane.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-do]')
  if(!b||busy)return
  const op=b.dataset.do,id=b.dataset.id,p=id&&byId(id)
  const expanded=el('[data-do="more"][aria-expanded="true"]')
  if(expanded){
   expanded.setAttribute('aria-expanded','false')
   expanded.closest('article').querySelector('.letterTools').hidden=true
   if(b.closest('.letterTools'))expanded.focus({preventScroll:true})
  }
  try{
   if(op==='more'&&expanded!==b){
    b.setAttribute('aria-expanded','true')
    const tools=b.closest('article').querySelector('.letterTools')
    tools.hidden=false;tools.scrollIntoView({block:'nearest'})
   }
   if(op==='close')close()
   if(op==='retry')poll(true)
   if(op==='invite'||op==='link')shareUrl(id)
   if(op==='all')go('')
   if(op==='scope')go(id)
   if(op==='person'){author=id;view='feed';route.value='';to.value='';render(true)}
   if(op==='clearAuthor'){author='';render(true)}
   if(['feed','images','mine'].includes(op)){author='';view=op;render(true)}
   if(op==='write')(!nick.value?nick:text).focus()
   if(op==='latest')bottom()
   if(op==='older'){limit+=48;render()}
   if(op==='jump'){pendingScroll=id;go('')}
   if(['reply','unfile','unquote','untrack','song','scope'].includes(op))sentNonce=''
   if(op==='reply'&&p){
    quote=id
    if(!band()&&city()===null){
     if(p.band)route.value='b'+p.band
     if(p.city!==null&&to.value==='')to.value=String(p.city)
     if(p.band)render(true)
    }
    enclosure();text.focus()
   }
   if(op==='unquote'){quote='';enclosure()}
   if(op==='unfile'){media=null;enclosure()}
   if(op==='untrack'){track=null;join=false;enclosure();show('')}
   if(op==='attach')file.click()
   if(op==='song')attachSong()
   if(op==='youtube'){track=null;join=false;enclosure();actions.video()}
   if(op==='concert'){track=null;join=false;enclosure();actions.shows()}
   if(op==='play'&&p?.track){detach();endHost();cue(p.track,null)}
   if(op==='join'&&broadcast){
    following=broadcast.post
    align(true);renderStage();schedule(1000)
    show('正在跟随。如浏览器阻止播放，请点一次播放键。')
   }
   if(op==='detach')detach()
   if(op==='end')endHost()
   if(op==='remove'&&p&&confirm('取回这条留言及附件？所有人将无法再看到它。')){
    await request('delete',{id})
    if(host===id)host=''
    await poll(true)
   }
   if(op==='report'&&p&&confirm('举报并在本机隐藏这条留言？')){
    await request('report',{id})
    ignored.add(id);save('hiddenLetters',[...ignored].slice(-400))
    if(following===id){detach();cinema.stop()}
    invalidate();render();poll(true)
   }
   if(op==='rules'){
    page('rules','Long Distance · 留言须知','<h2>路过这里的人，都能读到。</h2><p>每条来信都会公开网名、所选城市、乐队、时间及附件。城市由你选择，本站不读取 GPS。网名后的小字是这个浏览器的访客编号。</p><p>请勿发布私信、骚扰、广告或无权分享的现场。可举报并在本机隐藏。两处不同网络举报后，留言会从公共页面隐藏。</p><p>最近 400 封来信保存在公共留言簿。图片与视频在页面上可看 30 天，文件最多保留约 32 天。视频可能带有位置等元数据。取回后，已被他人保存的副本无法追回。</p><p>本站通过浏览器 Cookie 识别你的留言，清除 Cookie 或换设备后将失去取回权限。最近到访人数是按浏览器估算的。短期保存网络标识摘要以限制滥用。</p><p>加入共听后会同步播放状态和进度，不上传你的本地音乐。点击 YouTube 播放器会连接 Google 服务，部分视频可能受地区或嵌入限制。</p><div class="actions">'+btn('close','明白了','silver')+'</div>')
   }
  }catch(err){show(err.message,true)}
 })
 pane.addEventListener('dragover',e=>{e.preventDefault();e.stopPropagation()})
 pane.addEventListener('dragenter',e=>{e.preventDefault();e.stopPropagation()})
 pane.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();$('#drop').hidden=true;if(!busy)attach(e.dataTransfer.files[0])})
 pane.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&!e.isComposing){
   e.preventDefault()
   const button=el('[data-do="more"][aria-expanded="true"]')
   if(button){button.click();button.focus({preventScroll:true})}
   else close()
  }
 })
 window.visualViewport?.addEventListener('resize',()=>{
  if(!chatOpen||!contains('keyboard'))return
  requestAnimationFrame(()=>{
   const form=el('#mail'),control=document.activeElement
   if(!chatOpen||!form.contains(control))return
   const target=form.offsetHeight<=pane.clientHeight?form:control
   target.scrollIntoView({block:'nearest'})
  })
 })
 window.addEventListener('pagehide',endHost)
 audio.addEventListener('playing',stopClips)
 new MutationObserver(()=>{if(!tv.hidden)stopClips()}).observe(tv,{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearTimeout(timer);return}
  if(chatOpen||host||following||contains('ashore'))poll()
 })
 let globe=false
 new MutationObserver(()=>{
  if(globe===contains('ashore'))return
  globe=!globe
  if(globe)poll()
 }).observe(document.body,{attributes:true,attributeFilter:['class']})
 actions.lounge=()=>chatOpen?close():open()
 window.LDClub={open,close,latest,shareVideo}
 if(pairParams.get('club')==='1'||['lounge'].includes(pairParams.get('view'))||pairParams.has('pair')){
  const c=pairParams.get('city'),k=pairParams.get('band')
  open({city:c&&fans[+c]?+c:null,band:bands[k]?.records?k:'',letter:pairParams.get('letter')||''})
 }else if(contains('ashore'))poll()
})()
