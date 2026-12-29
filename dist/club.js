'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=$('#music'),modal=$('#modal'),box=$('#box');
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const icons={
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.8" ry="9.5"/><path d="M3 12h18M5 6.5Q12 9 19 6.5M5 17.5Q12 15 19 17.5"/>',
 horizon:'<path d="M1 17h22M2.5 17a9.5 9.5 0 0 1 19 0M7 17q5-19 10 0M4 12q8 3 16 0"/>',
 panels:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16"/>',
 touch:'<rect x="8" y="4" width="8" height="16" rx="4"/><path d="M5 6Q1 12 5 18M19 6q4 6 0 12M12 15v1"/>',
 full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 shrink:'<path d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/>',
 video:'<rect x="1.5" y="5" width="21" height="14" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/>',

 moon:'<path d="M20.9 14.3A9.2 9.2 0 0 1 9.7 3.1a9.2 9.2 0 1 0 11.2 11.2Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12l2 2M4 20l2-2M18 6l2-2"/>',
 move:'<ellipse cx="12" cy="12" rx="10.5" ry="5.5"/><path d="m5 5 2 2-2 3m14 4-2 3 2 2"/>',
 folder:'<path d="M3 20V4h7l2.5 3H21v13z"/><path d="M12 10v7m-3.5-3.5h7"/>',
 write:'<path d="M20 13v7H4V4h8"/><path d="m10 11 9-9 3 3-9 9-4 1Z"/>',
 back:'<path fill="currentColor" stroke="none" d="M4 5h2v14H4zm15 0v14L7 12Z"/>',next:'<path fill="currentColor" stroke="none" d="M18 5h2v14h-2zM5 5v14l12-7Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 3.5 21 12 6 20.5Z"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
 queue:'<path d="M3 5h18M3 11h10M3 17h8M19 17V9l3 1"/><ellipse cx="16.5" cy="18" rx="2.6" ry="2"/>',
 ipod:'<rect x="5" y="1.5" width="14" height="21" rx="2"/><path d="M8.5 6h7"/><circle cx="12" cy="15" r="3.7"/>',
 phones:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="4.7" height="8.5" rx="2"/><rect x="16.3" y="12" width="4.7" height="8.5" rx="2"/>'}
const icon=t=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[t]+'</svg>'
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const btn=(action,label,cls='silver',j='')=>'<button type="button" class="'+cls+'" data-a="'+action+'" data-j="'+j+'">'+label+'</button>'
const artstyle=i=>'--cx:'+(i%3)*50+'%;--cy:'+Math.floor(i/3)*50+'%'
const art=i=>'<i class="cover" style="'+artstyle(i)+'"></i>'
let tt;function toast(t){(modal.open?box:document.body).append($('#toast'));clearTimeout(tt);$('#toast').textContent=t;$('#toast').classList.add('up');tt=setTimeout(()=>$('#toast').classList.remove('up'),3400)}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ld.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('ld.'+k,JSON.stringify(v));return true}catch{return false}}
const pad=n=>('0'+n).slice(-2),fmt=t=>Math.floor((t||0)/60)+':'+pad(Math.floor((t||0)%60)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
const fans=[
['Tokyo','东京','東京','yuki',35.68,139.7,'Asia/Tokyo','Alison','Slowdive',0,'我把耳机分给你一边。今晚从哪首开始？','吉他铺开的时候，路灯都糊在一起了。','我刚刚坐过了一站。再放一次吧。'],
['Shanghai','上海','上海','smallhours',31.23,121.47,'Asia/Shanghai','Sometimes','My Bloody Valentine',1,'刚从地铁出来，耳朵里还有隧道的声音。','过桥那一分钟特别适合这首。','你有没有试过摘下一边耳机，听街上的车声？'],
['Helsinki','赫尔辛基','Helsinki','saari',60.17,24.94,'Europe/Helsinki','Dozen','Alison’s Halo',5,'我这里今天的天很浅，像一张过曝的照片。','鼓一进来，才发现自己跟着点了好久的头。','喜欢尾巴上那一点没收干净的噪音。'],
['Seoul','首尔','서울','jun',37.56,126.98,'Asia/Seoul','Vapour Trail','Ride',2,'今天在汉江边走路。风声好大。','吉他和风几乎贴在一起了。','下次我想带这首去海边。'],
['London','伦敦','London','moss',51.5,-.12,'Europe/London','Alison','Slowdive',8,'今天下班时的天好像旧电视。','你听这段，像不像电视没信号的时候？','奇怪，好像很久以前听过，又想不起在哪里。'],
['Sapporo','札幌','さっぽろ','umi',43.06,141.35,'Asia/Tokyo','Blue Thunder','Galaxie 500',6,'出门买面包的时候，下雪了。','我在等人行灯变绿。好想让它再红一会儿。','刚才那段，像踩过一层很薄的雪。'],
['Melbourne','墨尔本','Melbourne','petal',-37.81,144.96,'Australia/Melbourne','Sweetness and Light','Lush',4,'把窗户打开听，偶尔有电车经过。','换一副旧耳机，我反倒听见了以前没注意的地方。','我想把它录到磁带的第一首。'],
['Harbin','哈尔滨','Harbin','松子',45.8,126.53,'Asia/Shanghai','Avalyn I','Slowdive',3,'刚看完一场小演出，现在还不太想说话。','这一段像散场以后，耳朵里一直响的声音。','有人一起安静地听完也很好。'],
['São Paulo','圣保罗','Sao Paulo','bia',-23.55,-46.63,'America/Sao_Paulo','Black Metallic','Catherine Wheel',7,'这边刚下过一场雨。','我喜欢那些听不清歌词的部分。','听到这里的时候天突然亮了一下。'],
['New York','纽约','New York','lark',40.7,-74,'America/New_York','Tugboat','Galaxie 500',2,'我在翻旧唱片。你也来听听？','我总把唱针落下去前的那一点声响也当作开头。','这首很适合坐最后一班车。'],
['Portland','波特兰','Portland','ivy',45.5,-122.7,'America/Los_Angeles','Sight of You','Pale Saints',4,'给正在熬夜的人。','这个音色好像隔着毛玻璃。','突然很想念以前那台随身听。'],
['Chengdu','成都','Chengdu','树懒',30.57,104.06,'Asia/Shanghai','Kaleidoscope','Ringo Deathstarr',1,'雨天，淘到一张没拆封的 CD。','这一小段我听了好多遍。','怎么会有人把失真做得这么温柔。'],
['Lisbon','里斯本','Lisboa','lua',38.72,-9.14,'Europe/Lisbon','When the Sun Hits','Slowdive',7,'太阳一点点掉进水里了。','我想把这里存到夏天。','你的窗外是什么颜色？'],
['Cape Town','开普敦','Kaapstad','ray',-33.92,18.42,'Africa/Johannesburg','Pearl','Chapterhouse',8,'今天的云几乎贴到了屋顶。','这首有一种侧着头晒太阳的感觉。','等会我想再听一遍。'],
['Taipei','台北','臺北','lin',25.03,121.56,'Asia/Taipei','For Love','Lush',6,'巷子里的唱片行还开着灯。','你会在什么时候想起这类歌？','想起上学时一起抄过歌词的朋友了。'],
['Jakarta','雅加达','Jakarta','nara',-6.2,106.8,'Asia/Jakarta','Catch the Breeze','Slowdive',0,'傍晚的雨有点大。','这首很适合看雨敲玻璃。','我在等最后一段吉他。'],
['Auckland','奥克兰','Auckland','lee',-36.85,174.76,'Pacific/Auckland','Dreams Burn Down','Ride',5,'我在海的这一边。','戴上耳机，好像海水漫了上来。','这会儿有种奇怪的安静。']
].map(([city,cn,alias,name,lat,lon,tz,song,band,art,...lines],id)=>({id,city,cn,alias,name,lat,lon,tz,song,band,art,lines}))
const here=()=>fans[sel],clock=c=>new Date().toLocaleTimeString('en-GB',{timeZone:c.tz,hour:'2-digit',minute:'2-digit'})
let together=false;let sel=0,name=read('name','oli'),mode='',mini=false,earth,session=null,chatOpen=false,notes=read('notes',[]),draftNote,activeFilter='',countTimer,pickFrom='add',current=0,spinning=false,volume=.78,turn=1,selected=0;
let queue=[{key:'line.1',title:'Snow on the Line',artist:'Long Distance',src:'snow.mp3',art:8,duration:105}]
const song=()=>queue[current],now=()=>audio.currentTime||0
function fanUI(i){
 if(chatOpen&&session===null&&!peer){drafts[sel]=$('#chatInput').value;$('#chatInput').value=drafts[i]||''}sel=i;const c=here()
 $('#radioInfo').innerHTML=btn('info',art(c.art),'sleeve')+'<h2>'+c.song+'</h2><em>'+c.band+'</em><button class="person" data-a="info" title="'+c.cn+' · '+clock(c)+'">'+c.name+' · '+c.city+'</button>'+btn('listen',icon('phones')+(session===i?(chatOpen?'收起聊天':'继续聊天'):'一起听歌'),'silver')
 $('#radioInfo .sleeve').id='sleeve';$('#sleeve').setAttribute('aria-label','查看 '+c.city+' 的分享')
 $('#onair').innerHTML=(i===0?[1,2,3]:[1,4,7].map(d=>(i+d)%fans.length)).map(n=>{let a=fans[n];return btn('city',art(a.art)+'<span><b>'+a.city+'</b><em>'+a.band+'</em></span>','friend',n)}).join('')
 if(chatOpen&&session===null&&!peer)renderChat()
 $('#stationTime').textContent=c.city+'　·　'+clock(c)
 $('#stationName').textContent=c.name+'  /  '+c.song
 if(mini)$('#showRadio').textContent=c.city+' · '+c.name
}
function chooseCity(i,spin=false){closeBox();earth.focus(i,spin)}
function intro(c){return '<div class="record">'+art(c.art)+'<div><h2>'+c.city+' · '+clock(c)+'</h2><p>'+c.name+' 分享了 '+c.song+' <br>'+c.band+'</p></div></div><p class="quote">“'+c.lines[0]+'”</p>'}
function page(m,title,inner,cls=''){
 if(!$('#video').hidden)hideVideo()
 if(box.contains($('#toast')))document.body.append($('#toast'));mode=m;box.className=cls;box.innerHTML='<div class="bar"><i class="jewel"></i><span>'+title+'</span><button class="x" data-a="close" aria-label="关闭">×</button></div><div class="sheet">'+inner+'</div>'
 if(!modal.open)modal.showModal()
 box.querySelector('.sheet').scrollTop=0
}
function closeBox(){mode='';clearInterval(countTimer);if(modal.open)modal.close()}
modal.addEventListener('cancel',()=>{mode='';clearInterval(countTimer)})
modal.onclick=e=>{if(e.target===modal)closeBox()}
function world(){
 page('world','World · 城市电台','<input type="search" id="search" placeholder="搜索城市、乐迷或乐队" aria-label="搜索"><div class="options">'+btn('scope','全球','tab active',0)+btn('scope','中国','tab',1)+'</div><div id="results"></div><p class="small">乐迷均为演示角色，时间显示当地时刻。</p>')
 $('#search').oninput=results;results()
}
function results(){
 const q=$('#search').value.trim().toLowerCase(),local=$('[data-j="1"].tab').classList.contains('active')
 $('#results').innerHTML=fans.filter(c=>(!local||[1,7,11,14].includes(c.id))&&[c.name,c.city,c.cn,c.alias,c.band,c.song].join(' ').toLowerCase().includes(q)).map(c=>btn('city',art(c.art)+'<span><b>'+c.cn+' · '+c.city+'</b><small>'+c.name+' / '+c.band+'</small></span><time>'+clock(c)+'</time>','row',c.id)).join('')||'<p class="empty">这里暂时没人分享音乐。换个词试试。</p>'
}
function listen(force=false){
 if(session===sel&&force!==true){closeBox();showChat(!chatOpen);return}
 page('listen','Listen together · 一起听歌',intro(here())+'<p class="desc">和 '+here().name+' 约好听哪一首？</p><div class="choices">'+btn('ready',art(song().art)+'<span><b>'+esc(song().title)+'</b><small>'+(current?'继续本机音乐':'原创试听曲 · 1:45')+'</small></span>'+icon('phones'),'row',current)+
 btn('pickListen',icon('folder')+'<span><b>导入本地音乐</b><small>只在本机播放，不上传文件</small></span>','row')+(queue.length>1?btn('listPick',icon('queue')+'从列表中选一首','row'):'')+'</div><p class="small">模拟共听 · 乐迷推荐曲目仅供发现。'+(current?'':'试听曲为原创，和推荐曲目不同。')+'</p>'+btn('chatOnly','只想聊一会儿','textbtn'))
}
function ready(n){
 selected=n;let c=here(),s=queue[n]
 page('ready','Listen together','<div class="ready">'+art(s.art)+'<h2>'+esc(s.title)+'</h2><p>'+esc(s.artist)+'</p><div id="count">3</div><p id="prompt">'+c.name+' 在 '+c.cn+' 准备好了</p><div class="actions">'+btn('chooseAgain','重选')+btn('start',icon('play')+((current===n&&now()>.15)?'从此刻一起听':'开始播放'),'glass')+'</div><p class="small">模拟共听 · 由你控制本机的播放进度</p></div>')
 clearInterval(countTimer);let count=3;countTimer=setInterval(()=>{if(mode!=='ready'){clearInterval(countTimer);return}
 if(--count<=0){$('#count').innerHTML=icon('phones');$('#prompt').textContent='准备好了，按下播放就开始。';clearInterval(countTimer)}else $('#count').textContent=count},800)
}
function queueUI(choose=false){
 page(choose?'choose':'queue',choose?'挑一首一起听':'Music Library · 播放列表','<div class="choices">'+queue.map((s,i)=>btn(choose?'ready':'selectTrack',art(s.art)+'<span><b>'+esc(s.title)+'</b><small>'+esc(i?s.artist:'原创试听曲')+'</small></span>'+(i===current?icon('phones'):'')+(s.duration?'<time>'+fmt(s.duration)+'</time>':''),'row'+(current===i?' active':''),i)).join('')+'</div><div class="actions">'+btn(choose?'pickListen':'add',icon('folder')+'导入音乐')+(!choose?btn('pearl','转轮随身听','glass'):'')+'</div><p class="small">可多选或拖入音频。只在本页保留文件，刷新后可重新导入以找回旁注。</p>')
}
function pick(which){pickFrom=which;$('#files').value='';$('#files').click()}
$('#files').onchange=e=>importFiles([...e.target.files],pickFrom)
async function importFiles(files,why){
 const hits=[];for(const f of files){
 if(!f.type.startsWith('audio/')&&!/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name))continue
 const oldKey='local:'+f.name+'@'+f.size
 let key='fallback:'+f.name+'@'+f.size+'-'+f.lastModified
 try{
  if(crypto.subtle&&f.size<=128*1024*1024){
   const digest=await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
   key='local:'+Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  }
 }catch{}
 if(why==='restore'&&draftNote?.key===oldKey){
  notes.forEach(x=>{if(x.key===oldKey)x.key=key});save('notes',notes)
 }
 let i=queue.findIndex(t=>t.key===key)
 if(i<0){const bits=f.name.replace(/\.[^.]+$/,'').split(/\s[-–—]\s/),artist=bits.length>1?bits.shift():'本机音乐'
 i=queue.push({key,title:bits.join(' - '),artist,src:URL.createObjectURL(f),art:queue.length%9})-1}
 if(!hits.includes(i))hits.push(i)
 }
 if(mode==='note'){toast('先保存正在编辑的旁注。');return}
 if(!hits.length){toast('请选择 MP3、M4A、WAV 等本机音频');return}
 const i=hits[0]
 if(why==='pair'){switchTo(i,false);pairPage();return}
 if(why==='listen'){ready(i);return}
 if(why==='restore'){if(draftNote&&hits.some(j=>queue[j].key===draftNote.key)){jump(draftNote);return}closeBox();toast('这份文件与原旁注不匹配，请重新选择原文件。');return}
 if(!audio.paused&&i!==current){selected=i;page('swap','切换音乐','<h2>'+esc(queue[i].title)+'</h2><p class="desc">已添加到本机队列，要中断当前歌曲吗？</p><div class="actions">'+btn('later','排到下一首')+btn('swap','现在播放','glass')+'</div>');return}
 closeBox();switchTo(i,true);toast(hits.length>1?'已导入 '+hits.length+' 首本机音乐':'已导入 · 仅在本机播放')
}
let dragDepth=0
document.addEventListener('dragenter',e=>{if(e.dataTransfer.types.includes('Files')){dragDepth++;$('#drop').hidden=false}})
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;$('#drop').hidden=true}})
document.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('#drop').hidden=true;if(mode==='note'){toast('请先保存这条旁注');return}if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files],['listen','choose','ready'].includes(mode)?'listen':['restore','pair'].includes(mode)?mode:'add')})

function loadSong(){
 audio.src=song().src;audio.volume=volume;audio.load();refreshPearl()
 $('#artwork').style.cssText=artstyle(song().art);$('#title').textContent=song().title;$('#artist').textContent=song().artist
 $('#tune').textContent=song().title;$('#quietName').textContent=song().title;$('#seek').max=song().duration||0;$('#seek').value=0;syncTime();updatePlay();refreshMarks();renderChat()
}
function play(){
 if(!$('#video').hidden)hideVideo()
 if(audio.error){audio.load()}
 const ref=song()
 return audio.play().then(()=>!audio.paused&&song()===ref).catch(e=>{if(song()===ref&&e.name!=='AbortError')toast(e.name==='NotAllowedError'?'请手动按播放键':'音频无法播放，请检查文件格式并换一首。');return false})
}
function switchTo(n,shouldPlay){
 if(n!==current){audio.pause();current=n;loadSong();if(session!==null&&messages.length)announce('你切换到了 '+song().title);pairReset()}
 if(shouldPlay)return play()
}
function updatePlay(){all('.play').forEach(b=>{b.innerHTML=icon(audio.paused?'play':'pause');b.setAttribute('aria-label',audio.paused?'播放':'暂停')});document.body.classList.toggle('playing',!audio.paused)}
let lastTrack='',lastTick=0;function syncTime(){
 let t=now(),duration=audio.duration||song().duration||0
 if(!Number.isFinite(duration))duration=0
 if(lastTrack===song().key&&t>lastTick&&t-lastTick<1.75&&!audio.paused&&!modal.open&&$('#quiet').hidden){
 let memo=notes.find(n=>n.key===lastTrack&&n.time!==null&&n.time>=lastTick&&n.time<t)
 if(memo)toast(fmt(memo.time)+'　'+memo.text)
 }
 lastTrack=song().key;lastTick=t
 $('#total').textContent=fmt(duration);$('#elapsed').textContent=fmt(t)
 $('#seek').max=duration;$('#seek').value=t;$('#seek').style.setProperty('--prog',(duration?t*100/duration:0)+'%')
 $('#freqSeek').max=duration;$('#freqSeek').value=t;$('#counter').textContent=fmt(t)
 $('#freqBars').style.setProperty('--played',(duration?t*100/duration:0)+'%')
 if($('#pearlTime'))$('#pearlTime').textContent=fmt(t)+' / '+fmt(duration)
 $('.noteLink').textContent=$('#video').hidden?'把一句话留在 '+fmt(t):'给这支视频留一句话'
}
$('#freqSeek').oninput=$('#seek').oninput=e=>{audio.currentTime=+e.target.value;syncTime()}
audio.ontimeupdate=syncTime;audio.onloadedmetadata=()=>{song().duration=audio.duration;syncTime();refreshMarks()}
audio.onpause=audio.onplaying=audio.onplay=updatePlay
audio.onended=()=>{if(current+1<queue.length)switchTo(current+1,true);else updatePlay()}
audio.onerror=()=>{updatePlay();toast('音频加载失败，可重新导入本地文件。')}
function refreshPearl(){if($('#lcdRecord'))$('#lcdRecord').innerHTML=art(song().art)+'<div><b>'+esc(song().title)+'</b><small>'+esc(song().artist)+'</small></div>'}
function pearl(){
 closeBox();hideVideo();openPearl()
}
function refreshMarks(){
 $('#marks').innerHTML=notes.filter(x=>x.key===song().key&&x.time!==null).map(n=>'<button aria-label="旁注 '+fmt(n.time)+'" title="'+esc(n.text)+'" data-a="jump" data-j="'+n.id+'" class="bookmark" style="left:'+Math.min(100,n.time*100/(song().duration||105))+'%"></button>').join('')
}
function titleBar(n){return '<div class="record">'+art(n.art)+'<div><h2>'+esc(n.title)+'</h2><p>'+esc(n.artist)+'</p></div></div>'}
function editNote(n){
 if(!n&&!$('#video').hidden)n=videoNote('')
 draftNote=n||{id:uid(),key:song().key,title:song().title,artist:song().artist,art:song().art,time:now(),text:'',author:name}
 n=draftNote
 page('note','A note in the song','<h2>把一句话留在歌里</h2>'+titleBar(n)+'<textarea id="line" rows="4" maxlength="360" placeholder="这一秒，你听见了什么？" aria-label="歌曲旁注">'+esc(n.text)+'</textarea><div class="meta"><label><input id="withTime" type="checkbox" '+(n.time!==null?'checked':'disabled')+'> '+(n.time!==null?'附上 '+fmt(n.time):n.video?'视频链接':'整首歌')+'</label><span>'+esc(n.author)+' · 仅本机可见</span></div><p class="small">'+(n.video?'保存到这支视频的链接。回看时重新打开官方播放器。':'只保存这句话和曲目信息。重新导入原文件后，仍可跳回这一秒。')+'</p><div class="actions">'+btn('close','取消')+btn('saveNote','保存到歌曲','glass')+'</div>')
 $('#line').focus()
}
function storeNote(){
 const t=$('#line').value.trim();if(!t){$('#line').placeholder='写点什么再保存吧。';$('#line').focus();return}
 const n={...draftNote,text:t,time:$('#withTime').checked?draftNote.time:null,date:new Date().toLocaleDateString('zh-CN')}
 notes=[n,...notes.filter(x=>x.id!==n.id)];const saved=save('notes',notes)
 refreshMarks();archive();toast(saved?'已留在 '+(n.time===null?n.title:fmt(n.time)):'浏览器存储不可用，仅本页保留')
}
function archive(){
 page('archive','Archive · 歌里的话','<h2>留在歌里的话</h2><p class="desc">你的私人旁注　/　'+notes.length+' 条</p><div class="noteList">'+notes.map(n=>'<article class="memo"><div class="row">'+art(n.art)+'<span><b>'+esc(n.title)+'</b><small>'+esc(n.author)+' · '+esc(n.date)+'</small></span>'+btn('jump',icon('play')+(n.time===null?(n.video?'预览':'整首'):fmt(n.time)),'stamp',n.id)+'</div><p>'+esc(n.text)+'</p><div class="manage">'+btn('editNote','编辑','textbtn',n.id)+btn('remove','删除','textbtn',n.id)+'</div></article>').join('')+'</div>'+(!notes.length?'<p class="quote">“我听见雪花的声音。”</p><p class="small">听到想记住的地方，按「留在歌里」。你也可以从自己发出的气泡里留下一句。</p>':'')+'<div class="actions">'+btn('note',icon('write')+'在 '+fmt(now())+' 留一句','glass')+'</div>')
}
function jump(n){
 if(n.video){const info=parseVideoLink(n.video);if(info){mountVideo({...info,name:n.title,artist:n.artist});return}}
 let idx=queue.findIndex(s=>s.key===n.key)
 if(idx<0){draftNote=n;page('restore','重新找到这首歌',titleBar(n)+'<p class="desc">这首歌存在你的设备上。请重新选择当时的原文件。</p><div class="actions">'+btn('archive','返回')+btn('restore','选择本机文件','glass')+'</div>');return}
 closeBox();switchTo(idx,false);if(n.time!==null)audio.currentTime=n.time
 play();toast((n.time===null?'':fmt(n.time)+'　')+n.text)
}
let messages=[],drafts={},chatEpoch=0,peer=false,channel=null,partner=null
const peerID=uid(),pairParams=new URLSearchParams(location.search),invitation=pairParams.get('room')||''
const hostID=pairParams.get('pair')==='1'&&/^[a-z0-9]{12,40}$/.test(invitation)?invitation:peerID
const isHost=hostID===peerID
let myReady=false,startedAt=0,hasPlayed=false,starting=false,roomBusy=false
function trackTag(){
 const key=song().key
 return key==='line.1'||/^local:[a-f0-9]{64}$/i.test(key)?key:''
}
function sendPeer(type,extra={}){
 if(!peer||!channel)return
 const to=partner?.id||(!isHost?hostID:null)
 if(!to)return
 channel.postMessage({type,id:peerID,to,who:name,ready:myReady,at:startedAt,played:hasPlayed,
  tag:trackTag(),duration:Number.isFinite(audio.duration)?audio.duration:0,
  ...(hasPlayed?{pos:now(),playing:!audio.paused}:{}),...extra})
}
function resetRound(){myReady=false;startedAt=0;hasPlayed=false;starting=false}
function pairReset(){
 resetRound()
 if(peer){sendPeer('here');if(mode==='pair')pairPage();else pairStatus()}
}
function dropPartner(){
 partner=null;resetRound();roomBusy=false
}
function pairMismatch(){
 if(!partner)return ''
 if(!partner.duration||!Number.isFinite(audio.duration)||!audio.duration)return '等待音频就绪'
 if(trackTag()&&partner.tag&&trackTag()!==partner.tag)return '两边的歌曲不同，请选择同一份音乐'
 if(Math.abs(partner.duration-audio.duration)>.2)return '时长不同，请选择同一份音乐'
 return ''
}
function receivePeer(e){
 const m=e.data
 if(!peer||!m||m.id===peerID||m.to!==peerID||(!isHost&&m.id!==hostID))return
 if(partner&&Date.now()-partner.time>8000)dropPartner()
 if(partner&&m.id!==partner.id){
  if(isHost&&m.type==='hi')channel.postMessage({type:'busy',id:peerID,to:m.id})
  return
 }
 if(m.type==='busy'){roomBusy=true;pairStatus();return}
 if(m.type==='bye'){dropPartner();pairStatus();return}
 if(!partner&&m.type!==(isHost?'hi':'here'))return
 const wasReady=partner?.ready
 partner={...m,time:Date.now()};roomBusy=false
 if((startedAt||wasReady)&&!m.ready)resetRound()
 if(!isHost&&myReady&&m.ready&&m.at)startedAt=m.at
 if(m.type==='hi')sendPeer('here')
 if(m.type==='message'&&typeof m.text==='string')say(m.text.slice(0,320),false,m.who+' · 另一扇窗',m.pos)
 pairStatus()
}
function openPartner(){
 if(!peer||!isHost||partner)return
 const url=new URL(location.href)
 url.searchParams.set('pair','1');url.searchParams.set('room',peerID)
 window.open(url.href,'_blank','noopener')
}
function pairPage(){
 if(!peer){
  try{channel=new BroadcastChannel('ld.listener.room.'+hostID)}catch{toast('当前浏览器暂不支持双窗口。');return}
  channel.onmessage=receivePeer
  peer=true;chatEpoch++;session=null;together=false
  showChat(true);sendPeer('hi')
 }
 page('pair','Two windows · 双窗口共听','<h2>另一扇窗，也在听。</h2><p class="desc">'+(isHost?'从这里打开第二个窗口。':'这是第二个窗口。')+'两边选同一首歌，倒数后分别按播放。后加入的一边会跟上对方的进度。</p>'+(isHost?btn('newWindow','打开第二个窗口','silver'):'')+'<div class="pairbox" id="pairState" role="status"></div>'+titleBar(song())+'<div class="actions">'+btn('pickPair','选择本机文件')+btn('pairReady','我准备好了','glass')+btn('pairPlay','播放并聊天','glass')+'</div>'+btn('exitPair','离开双窗口','textbtn')+'<p class="small">仅同一浏览器内互通。交换昵称、消息、曲目标识、时长、进度和准备状态。音乐文件留在本机，开始后各自控制播放。</p>')
 pairStatus()
}
function pairStatus(){
 if(!peer)return
 if(partner&&Date.now()-partner.time>8000)dropPartner()
 const mismatch=pairMismatch()
 if(startedAt&&(!partner?.ready||!myReady||mismatch)){resetRound();sendPeer('here')}
 if(isHost&&myReady&&partner?.ready&&!mismatch&&!startedAt){
  startedAt=Date.now()+3000;sendPeer('go')
 }
 const left=Math.ceil((startedAt-Date.now())/1000)
 let label=partner?(mismatch||(partner.ready?'同伴已准备':'已连接 · 等待同伴准备')):roomBusy?'两个窗口已连接，请等待空位。':'等待另一个窗口加入…'
 if(startedAt)label=left>0?'一起倒数 · '+left:hasPlayed?(partner.played?'双方已开始播放':'本机已开始 · 等待同伴播放'):partner.played?'同伴已播放，点击跟上':'准备好了，按播放'
 if(mode==='pair'&&$('#pairState')){
  const state=$('#pairState'),ready=$('[data-a=pairReady]'),start=$('[data-a=pairPlay]'),open=$('[data-a=newWindow]')
  if(state.textContent!==label)state.textContent=label
  if(open)open.hidden=!!partner
  ready.textContent=myReady?(hasPlayed?'结束共听':'取消准备'):'我准备好了'
  ready.disabled=!myReady&&!!audio.error
  start.hidden=!startedAt||left>0||hasPlayed
  start.disabled=starting
  start.textContent=starting?'正在播放…':partner?.played?'跟上并聊天':'播放并聊天'
 }
 const room=$('#room .roomName')
 if(room)room.textContent=partner?'双窗口 · '+partner.who:'双窗口 · 未连接'
}
function togglePairReady(){
 if(myReady){pairReset();return}
 if(audio.error){toast('歌曲无法播放，请换一份文件。');return}
 myReady=true;sendPeer('here');pairStatus()
}
async function playPair(){
 pairStatus()
 if(!peer||!partner||!startedAt||startedAt>Date.now()||hasPlayed||starting)return
 const at=startedAt,ref=song(),other=partner
 starting=true;pairStatus()
 const target=other.played?other.pos+(other.playing?(Date.now()-other.time)/1000:0):0
 audio.currentTime=Math.min(Math.max(0,target),Math.max(0,audio.duration-.1))
 const ok=await play()
 if(!peer||startedAt!==at||ref!==song())return
 starting=false
 if(!ok){pairStatus();return}
 hasPlayed=true;sendPeer('played');closeBox();showChat(true);announce('正在共听 · '+ref.title)
}
setInterval(()=>{if(peer){pairStatus();sendPeer(partner?'here':'hi')}},1600)
setInterval(()=>{if(mode==='pair')pairStatus()},250)
addEventListener('pagehide',()=>{if(peer){sendPeer('bye');dropPartner()}})
audio.addEventListener('error',()=>{
 if(peer&&myReady)pairReset()
 if(session!==null&&together){together=false;renderChat()}
})
function exitPeer(){
 if(!peer)return
 sendPeer('bye');channel.close();channel=null;dropPartner()
 showChat(false);peer=false;chatEpoch++
}

// Conversations, drafts and reading positions stay in this tab.
const chats=new Map()
let visibleLog=null,drawn=0,headerKey=''
function currentLog(){
 const key=peer?'pair':session??sel
 if(!chats.has(key))chats.set(key,{items:[],scroll:null,turn:1})
 return chats.get(key)
}
function savePosition(){
 if(!visibleLog||$('#chat').hidden)return
 const list=$('#messages')
 visibleLog.scroll=list.scrollHeight-list.clientHeight-list.scrollTop<32?null:list.scrollTop
}
function showChat(yes){
 if(!yes)savePosition()
 chatOpen=yes;$('#chat').hidden=!yes
 const label=$('#radioInfo [data-a=listen]')
 if(label)label.innerHTML=icon('phones')+(sel===session?(yes?'收起聊天':'继续聊天'):'一起听歌')
 $('#friends').hidden=yes;document.body.classList.toggle('chatting',yes)
 if(yes){
  $('#chatInput').value=drafts[peer?'pair':session??sel]||''
  $('#loungelink i').hidden=true;renderChat()
 }
}
function messageHTML(m){
 if(m.system)return '<div class="sys">'+esc(m.text)+'</div>'
 return '<div class="msg '+(m.mine?'mine':'')+'"><small>'+esc(m.who)+(m.pos!=null?'　'+fmt(m.pos):'')+'</small><div class="bubble">'+esc(m.text)+'</div>'+(m.mine?btn('clip','留在歌里','clip',m.id):'')+'</div>'
}
function renderChat(){
 if(!chatOpen)return
 const c=fans[session]||here(),log=currentLog(),list=$('#messages')
 const head=[peer,c.id,session,together].join('.')
 if(head!==headerKey){
  headerKey=head
  $('#room').innerHTML='<span class="roomName">'+(peer?'双窗口共听':c.name+' · '+c.city+' / 模拟')+'</span>'+(peer?btn('pair','准备','textbtn'):session===null?btn('listen','一起听歌','textbtn'):(together?'':btn('upgrade','一起听','textbtn'))+btn('end',together?'结束共听':'离开','textbtn'))
 }
 const changed=visibleLog!==log
 if(changed){savePosition();visibleLog=log;drawn=0;list.replaceChildren()}
 else savePosition()
 messages=log.items
 if(!messages.length){
  if(!list.childElementCount)list.innerHTML=peer?'<div class="sys">连接后就能在两个窗口间聊天。</div>':'<div class="bubble">'+esc(c.lines[0])+'</div>'
  return
 }
 if(drawn===messages.length)return
 if(!drawn)list.replaceChildren()
 list.insertAdjacentHTML('beforeend',messages.slice(drawn).map(messageHTML).join(''))
 drawn=messages.length
 list.scrollTop=log.scroll??list.scrollHeight
}
function announce(text){messages.push({text,system:true});renderChat()}
function say(text,mine,who,pos=null){
 const s=song(),meta=mine&&!$('#video').hidden&&typeof videoNote==='function'?videoNote(text):{key:s.key,title:s.title,artist:s.artist,art:s.art}
 messages.push({...meta,id:uid(),text,mine,who,pos:meta.video?null:pos,author:name})
 if(!chatOpen)$('#loungelink i').hidden=false
 renderChat()
}
function endRoom(){
 showChat(false);session=null;together=false;chatEpoch++
 $('#loungelink i').hidden=true;fanUI(sel);toast('已离开，聊天和进度留在本页。')
}
async function startRoom(i,withMusic=true){
 exitPeer();session=i;together=false
 const token=++chatEpoch,c=fans[i],log=currentLog(),ref=queue[selected]
 turn=log.turn;closeBox();showChat(true)
 if(!messages.length){
  if(!withMusic)announce('模拟聊天　/　仅本页')
  say(c.lines[0],false,c.name)
 }
 if(!withMusic)return
 if(audio.ended)audio.currentTime=0
 const ok=!!ref&&await switchTo(selected,true)
 if(token!==chatEpoch||session!==i||peer)return
 if(!ok||song()!==ref){announce('共听未开始，可点「一起听」重新选歌。');return}
 together=true;announce('一起听 · '+ref.title+'　/　仅本页')
 setTimeout(()=>{
  if(token===chatEpoch&&session===i&&!peer&&together&&song()===ref&&!audio.paused&&turn===1){
   say(c.lines[1],false,c.name,now());log.turn=++turn
  }
 },7800)
}
function chatSubmit(e){
 e.preventDefault();const inp=$('#chatInput'),text=inp.value.trim();if(!text)return
 if(peer){
  pairStatus()
  if(!partner){toast('等待另一个窗口连接，草稿已保留。');return}
 }
 if(!peer&&session===null)startRoom(sel,false)
 const pos=!$('#video').hidden||(audio.paused&&!now())?null:now()
 say(text,true,name,pos);inp.value='';drafts[peer?'pair':session??sel]='';inp.focus()
 if(peer){sendPeer('message',{text,pos});return}
 const qs=window.LD_PROMPTS||[]
 const qi=qs.findIndex(q=>text.includes(q.prompt))
 const answers=['尾音吧，像隔着一扇小窗。','我大概只敢把耳机递过去。','会。公交车也刚好转弯。','我想起以前放学经过的花店。关门以后，花桶留在街边。','我会多坐一站。','给今天陪我走路的人。','好像就在左边口袋里。','我猜是能看见白气的那种冷。','只够说一句「我在」。','有，窗纱在响。','我会跟着最小声的那一条。','想去找第一次给我听这首歌的朋友。','还差一点点，鞋带先湿了。','吉他刚响的时候就认出来了。','教室尽头那一间。窗外是操场。','吉他。有时候想说的话，自己说不出那么响。']
 const token=chatEpoch,c=fans[session],ans=qi!==-1?answers[qi]:/雪|snow/i.test(text)?'你说的是电视上的雪花，还是窗外的？':/你好|嗨|hello|hi\b/i.test(text)?'嗨，来自'+c.cn+'的一声问候。你那里几点了？':/晚安|bye/i.test(text)?'晚安。今晚这首，我会记住的。':c.lines[turn]||['那我想再听一次刚才那几秒。','你会把这首放在一盘磁带的哪一面？','等这首放完，我们再坐一会儿吧。','有些话刚好只有在听歌时才说得出来。'][turn%4]
 currentLog().turn=++turn
 setTimeout(()=>{if(chatEpoch===token&&session===c.id&&!peer)say(ans,false,c.name,together?now():null)},1050+Math.random()*650)
}
$('#chatForm').onsubmit=chatSubmit;$('#chatInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing)chatSubmit(e)}

function profile(){
 page('profile','Long Distance · 我们的地球村','<label for="nick">你在这里的名字</label><div class="nick"><input id="nick" maxlength="14" value="'+esc(name)+'">'+btn('saveName','保存','glass')+'</div><div class="choices">'+btn('pair',icon('phones')+'<span>双窗口共听<small>用两个窗口体验真实对话</small></span>','row')+btn('archive',icon('write')+'我的歌曲旁注','row')+btn('quiet',icon('moon')+'纯听模式','row')+btn('touch',icon('touch')+'手感与声音','row')+btn('layout',icon('panels')+'还原窗口布局','row')+'<a class="studioLink" href="studio.html" target="_blank" rel="noopener">Studio　视觉与交互样板</a>'+'</div><p class="small">这是私人演示版。城市中的乐迷与回复为模拟，聊天只留到页面关闭。旁注和昵称保存在此浏览器，文件不会上传。</p>')
}
function night(set){
 document.body.classList.toggle('midnight',set)
 $('#night').innerHTML=icon(set?'sun':'moon');$('#night').title=set?'Daydream · 日间模式':'Midnight · 深夜模式'
 earth.paint();if(!pairParams.has('sample'))save('night',set)
}
function quiet(){
 closeBox();hideVideo();$('#quiet').hidden=!$('#quiet').hidden;$('#club').inert=!$('#quiet').hidden;$('#pearl').inert=!$('#quiet').hidden;wake();if(!$('#quiet').hidden)$('#quiet [data-a=quiet]').focus()
}
let sleep
function wake(){if(!$('#quiet').hidden){$('#quiet').classList.remove('asleep');clearTimeout(sleep);sleep=setTimeout(()=>$('#quiet').classList.add('asleep'),3500)}}
$('#quiet').onpointermove=$('#quiet').onpointerdown=wake
function stepTrack(d){
 if(queue.length<2){if(d<0&&now()>2)audio.currentTime=0;else queueUI();return}
 switchTo((current+queue.length+d)%queue.length,true)
}
function toggleChat(){if(session===null&&!peer&&!chatOpen){showChat(true)}else showChat(!chatOpen)}
const actions={
 close:closeBox,world,archive,night:()=>{const dark=!document.body.classList.contains('midnight');night(dark);if(!pairParams.has('sample'))save('orbitLights',dark)},profile,quiet,pearl,lounge:toggleChat,chatOnly:()=>startRoom(sel,false),
 home:()=>{resetLayout();earth.focus(0)},
 mini:()=>{mini=!mini;$('.radio').hidden=mini;$('#showRadio').hidden=!mini;$('#showRadio').textContent=here().city+' · '+here().name;earth.paint()},
 info:()=>page('info','On air · 乐迷选曲',intro(here())+'<p class="small">模拟乐迷 · '+here().cn+'<br>你可以选择本地文件，或用站内原创曲体验共听。</p><div class="actions">'+btn('chatOnly','聊聊')+btn('listen','一起听歌','glass')+'</div>'),
 scope:(j,b)=>{all('.tab').forEach(x=>x.classList.toggle('active',x===b));results()},
 city:j=>chooseCity(+j),spin:()=>chooseCity((sel+1+Math.floor(Math.random()*(fans.length-1)))%fans.length,true),
 prevCity:()=>chooseCity((sel+fans.length-1)%fans.length),nextCity:()=>chooseCity((sel+1)%fans.length),
 chooseAgain:()=>listen(true),upgrade:()=>{if(session!==null&&session!==sel)earth.focus(session);listen(true)},listen,ready:j=>ready(+j),start:()=>startRoom(sel),end:endRoom,
 saveName:()=>{name=$('#nick').value.trim()||'oli';$('#user').textContent=name;save('name',name);closeBox()},
 pair:pairPage,exitPair:()=>{exitPeer();closeBox()},newWindow:openPartner,pickPair:()=>pick('pair'),pairReady:togglePairReady,
 pairPlay:playPair,
 queue:()=>queueUI(),listPick:()=>queueUI(true),selectTrack:j=>{closeBox();switchTo(+j,true)},
 add:()=>pick('add'),pickListen:()=>pick('listen'),restore:()=>pick('restore'),swap:()=>{closeBox();switchTo(selected,true)},later:()=>{let track=queue.splice(selected,1)[0];if(selected<current)current--;queue.splice(current+1,0,track);closeBox();toast('已排到下一首')},
 play:()=>audio.paused?play():audio.pause(),prev:()=>stepTrack(-1),next:()=>stepTrack(1),note:()=>editNote(),saveNote:storeNote,
 clip:j=>{let m=messages.find(x=>x.id===j);if(!m?.mine)return;if(m.video){editNote({...m,id:uid(),time:null});return}let {key,title,artist,art,text,author}=m;editNote({id:uid(),key,title,artist,art,text,author,time:m.pos})},
 editNote:j=>editNote(notes.find(n=>n.id===j)),jump:j=>jump(notes.find(n=>n.id===j)),
 remove:j=>page('confirm','移除旁注','<p>从本机删除这条旁注？</p><p class="quote">'+esc(notes.find(n=>n.id===j).text)+'</p><div class="actions">'+btn('archive','取消')+btn('confirmRemove','确认删除','glass',j)+'</div>'),
 confirmRemove:j=>{notes=notes.filter(n=>n.id!==j);save('notes',notes);refreshMarks();archive()}
}
if(window.visualViewport){
 const sizeChat=()=>{let v=window.visualViewport,offset=Math.max(0,innerHeight-v.height-v.offsetTop);document.body.style.setProperty('--visible',v.height+'px');document.body.style.setProperty('--keyboard',offset+'px');document.body.classList.toggle('keyboard',offset>90&&chatOpen)}
 visualViewport.addEventListener('resize',sizeChat);visualViewport.addEventListener('scroll',sizeChat)
}
$('#chatSend').onpointerdown=e=>{if(document.activeElement===$('#chatInput'))e.preventDefault()}
$('#chatInput').oninput=()=>{drafts[peer?'pair':session??sel]=$('#chatInput').value}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return
 if(b.dataset.a!=='testTouch'&&b.dataset.a!=='quiet'&&!b.closest('#quiet'))tactile.strike()
 actions[b.dataset.a]?.(b.dataset.j,b)
})
document.addEventListener('keydown',e=>{
 if(!$('#quiet').hidden){wake();if(e.key==='Escape')quiet();return}
 if(e.target.matches('input,textarea')||modal.open||e.isComposing)return
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();actions.play()}
 if(e.key==='Escape'){
  if(!$('#video').hidden)hideVideo()
  else if(!$('#pearl').hidden)actions.hidePearl()
  else if(document.body.classList.contains('theater'))actions.full()
  else if(chatOpen)showChat(false)
  else if(document.body.classList.contains('focused'))actions.focus()
 }
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){if(e.code==='KeyF')actions.full();if(e.code==='KeyH')actions.focus()}
})
window.addEventListener('storage',e=>{if(e.key==='ld.notes'){notes=read('notes',[]);refreshMarks();if(mode==='archive')archive()}})
$('#user').textContent=name;fanUI(0);earth=makeEarth($('#surface'),fans,fanUI);const fromGalaxy=!pairParams.has('view')||['sky','galaxy','stars','clusters'].includes(pairParams.get('view'))
night(fromGalaxy?read('orbitLights',true):read('night',false));loadSong()
if(pairParams.get('pair')==='1'){name=name==='oli'?'umi':name+' ②';$('#user').textContent=name;pairPage()}

