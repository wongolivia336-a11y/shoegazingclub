'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=$('#music'),modal=$('#modal'),box=$('#box');
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const icons={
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
 if(chatOpen&&session===null&&!peer)renderChat();if(mini){mini=false;$('.radio').hidden=false;$('#showRadio').hidden=true}
}
function chooseCity(i,spin=false){closeBox();earth.focus(i,spin)}
function intro(c){return '<div class="record">'+art(c.art)+'<div><h2>'+c.city+' · '+clock(c)+'</h2><p>'+c.name+' 分享了 '+c.song+' <br>'+c.band+'</p></div></div><p class="quote">“'+c.lines[0]+'”</p>'}
function page(m,title,inner,cls=''){
 if(box.contains($('#toast')))document.body.append($('#toast'));mode=m;box.className=cls;box.innerHTML='<div class="bar"><i class="jewel"></i><span>'+title+'</span><button class="x" data-a="close" aria-label="关闭">×</button></div><div class="sheet">'+inner+'</div>'
 if(!modal.open)modal.showModal()
 $('.sheet').scrollTop=0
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
function importFiles(files,why){
 const hits=[];for(const f of files){
 if(!f.type.startsWith('audio/')&&!/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name))continue
 const key='local:'+f.name+'@'+f.size
 let i=queue.findIndex(t=>t.key===key)
 if(i<0){const bits=f.name.replace(/\.[^.]+$/,'').split(/\s[-–—]\s/),artist=bits.length>1?bits.shift():'本机音乐'
 i=queue.push({key,title:bits.join(' - '),artist,src:URL.createObjectURL(f),art:queue.length%9})-1}
 if(!hits.includes(i))hits.push(i)
 }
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
document.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('#drop').hidden=true;importFiles([...e.dataTransfer.files],mode==='listen'?'listen':mode==='pair'?'pair':'add')})

function loadSong(){
 audio.src=song().src;audio.volume=volume;audio.load()
 $('#artwork').style.cssText=artstyle(song().art);$('#title').textContent=song().title;$('#artist').textContent=song().artist
 $('#quietName').textContent=song().title;$('#seek').max=song().duration||0;$('#seek').value=0;syncTime();updatePlay();refreshMarks();renderChat()
}
function play(){
 if(audio.error){audio.load()}
 const ref=song()
 audio.play().catch(e=>{if(song()===ref&&e.name!=='AbortError')toast(e.name==='NotAllowedError'?'请手动按播放键':'音频无法播放，请检查文件格式并换一首。')})
}
function switchTo(n,shouldPlay){
 if(n!==current){audio.pause();current=n;loadSong();if(session!==null&&messages.length)announce('你切换到了 '+song().title);pairReset()}
 if(shouldPlay)play()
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
 if($('#pearlTime'))$('#pearlTime').textContent=fmt(t)+' / '+fmt(duration)
 $('.noteLink').textContent='把一句话留在 '+fmt(t)
}
$('#seek').oninput=e=>{audio.currentTime=+e.target.value;syncTime()}
audio.ontimeupdate=syncTime;audio.onloadedmetadata=()=>{song().duration=audio.duration;syncTime();refreshMarks()}
audio.onpause=audio.onplaying=audio.onplay=updatePlay
audio.onended=()=>{if(current+1<queue.length)switchTo(current+1,true);else updatePlay()}
audio.onerror=()=>{updatePlay();toast('音频加载失败，可重新导入本地文件。')}
function pearl(){
 page('pearl','Pearl · 转轮随身听','<div class="mp"><div class="lcd"><div class="lcdtop">Now Playing <span id="pearlTime"></span></div><div class="record">'+art(song().art)+'<div><b>'+esc(song().title)+'</b><small>'+esc(song().artist)+'</small></div></div><div class="level"><span>VOL</span><input id="vol" aria-label="音量" type="range" min="0" max="1" step=".01" value="'+volume+'"></div></div><div class="wheel">'+btn('queue','MENU','north')+btn('prev',icon('back'),'west')+btn('next',icon('next'),'east')+btn('quiet','HOLD','south')+btn('play','','play')+'</div></div><p class="small">转动调节音量 · MENU 选歌 · HOLD 纯听</p>','pearl')
 syncTime();updatePlay();const w=$('.wheel'),vol=$('#vol')
 function setVolume(v){audio.volume=volume=Math.max(0,Math.min(1,v));vol.value=volume}
 vol.oninput=()=>setVolume(+vol.value)
 let angle=null
 function theta(e){let a=w.getBoundingClientRect();return Math.atan2(e.clientY-a.top-a.height/2,e.clientX-a.left-a.width/2)}
 w.onpointerdown=e=>{if(e.target===w){angle=theta(e);w.setPointerCapture(e.pointerId)}}
 w.onpointermove=e=>{if(angle===null)return;let a=theta(e),delta=a-angle;angle=a;setVolume(volume+Math.atan2(Math.sin(delta),Math.cos(delta))/5)}
 w.onpointerup=w.onpointercancel=()=>angle=null
 w.onwheel=e=>{e.preventDefault();setVolume(volume-.04*Math.sign(e.deltaY))}
}
function refreshMarks(){
 $('#marks').innerHTML=notes.filter(x=>x.key===song().key&&x.time!==null).map(n=>'<button aria-label="旁注 '+fmt(n.time)+'" title="'+esc(n.text)+'" data-a="jump" data-j="'+n.id+'" class="bookmark" style="left:'+Math.min(100,n.time*100/(song().duration||105))+'%"></button>').join('')
}
function titleBar(n){return '<div class="record">'+art(n.art)+'<div><h2>'+esc(n.title)+'</h2><p>'+esc(n.artist)+'</p></div></div>'}
function editNote(n){
 draftNote=n||{id:uid(),key:song().key,title:song().title,artist:song().artist,art:song().art,time:now(),text:'',author:name}
 n=draftNote
 page('note','A note in the song','<h2>把一句话留在歌里</h2>'+titleBar(n)+'<textarea id="line" rows="4" maxlength="360" placeholder="这一秒，你听见了什么？" aria-label="歌曲旁注">'+esc(n.text)+'</textarea><div class="meta"><label><input id="withTime" type="checkbox" '+(n.time!==null?'checked':'disabled')+'> '+(n.time!==null?'附上 '+fmt(n.time):'整首歌')+'</label><span>'+esc(n.author)+' · 仅本机可见</span></div><p class="small">只保存这句话和曲目信息。重新导入原文件后，仍可跳回这一秒。</p><div class="actions">'+btn('close','取消')+btn('saveNote','保存到歌曲','glass')+'</div>')
 $('#line').focus()
}
function storeNote(){
 const t=$('#line').value.trim();if(!t){$('#line').placeholder='写点什么再保存吧。';$('#line').focus();return}
 const n={...draftNote,text:t,time:$('#withTime').checked?draftNote.time:null,date:new Date().toLocaleDateString('zh-CN')}
 notes=[n,...notes.filter(x=>x.id!==n.id)];const saved=save('notes',notes)
 refreshMarks();archive();toast(saved?'已留在 '+(n.time===null?n.title:fmt(n.time)):'浏览器存储不可用，仅本页保留')
}
function archive(){
 page('archive','Archive · 歌里的话','<h2>留在歌里的话</h2><p class="desc">你的私人旁注　/　'+notes.length+' 条</p><div class="noteList">'+notes.map(n=>'<article class="memo"><div class="row">'+art(n.art)+'<span><b>'+esc(n.title)+'</b><small>'+esc(n.author)+' · '+esc(n.date)+'</small></span>'+btn('jump',icon('play')+(n.time===null?'整首':fmt(n.time)),'stamp',n.id)+'</div><p>'+esc(n.text)+'</p><div class="manage">'+btn('editNote','编辑','textbtn',n.id)+btn('remove','删除','textbtn',n.id)+'</div></article>').join('')+'</div>'+(!notes.length?'<p class="quote">“我听见雪花的声音。”</p><p class="small">听到想记住的地方，按「留在歌里」。你也可以从自己发出的气泡里留下一句。</p>':'')+'<div class="actions">'+btn('note',icon('write')+'在 '+fmt(now())+' 留一句','glass')+'</div>')
}
function jump(n){
 let idx=queue.findIndex(s=>s.key===n.key)
 if(idx<0){draftNote=n;page('restore','重新找到这首歌',titleBar(n)+'<p class="desc">这首歌存在你的设备上。请重新选择当时的原文件。</p><div class="actions">'+btn('archive','返回')+btn('restore','选择本机文件','glass')+'</div>');return}
 closeBox();switchTo(idx,false);if(n.time!==null)audio.currentTime=n.time
 play();toast((n.time===null?'':fmt(n.time)+'　')+n.text)
}
let messages=[],drafts={},chatTimes={},unread=0,peer=false,peerID=uid(),channel=null,peerRec={},myReady=false,startedAt=0
try{channel=new BroadcastChannel('ld.listener.room.1')}catch{}
function sendPeer(type,more={}){channel?.postMessage({type,id:peerID,who:name,ready:myReady,duration:Math.round(audio.duration||0),...more})}
function peers(){return Object.values(peerRec).filter(r=>Date.now()-r.time<6500)}
function pairReset(){myReady=false;startedAt=0;if(peer)sendPeer('here')}
function pairPage(){
 if(!channel){toast('当前浏览器暂不支持双窗口。');return}
 if(!peer){$('#chatInput').value=drafts.pair||'';peer=true;chatEpoch++;session=null;messages=[];showChat(true);sendPeer('hi')}
 page('pair','Two windows · 双窗口共听','<h2>另一扇窗，也在听。</h2><p class="desc">在同一浏览器里开两个窗口，两边都进入双窗口共听。选同一份音乐，各自准备好后按播放。</p>'+btn('newWindow','打开第二个窗口','silver')+'<div class="pairbox" id="pairState"></div>'+titleBar(song())+'<div class="actions">'+btn('pickPair','选择本机文件')+btn('pairReady',myReady?'取消准备':'我准备好了','glass')+'</div>'+btn('exitPair','离开双窗口','textbtn')+'<p class="small">仅同源浏览器标签页互通，交换昵称、消息、时长和就绪状态。音频不会传输。</p>')
 pairStatus()
}
function pairStatus(){
 if(!peer)return
 let friends=peers(),ready=friends.find(c=>c.ready)
 if(myReady&&ready&&!startedAt){startedAt=Date.now()+3000;sendPeer('go',{at:startedAt})}
 let left=Math.ceil((startedAt-Date.now())/1000)
 let label=startedAt?(left>0?'一起开始 · '+left:'准备好了，按播放'):(friends.length?'已连接 '+friends.length+' 扇窗 · '+(ready?'对方已准备':'等待对方准备'):'等待另一个窗口加入…')
 if(ready&&Math.abs(ready.duration-Math.round(audio.duration))>1)label+=' · 时长不同'
 if($('#pairState')){$('#pairState').textContent=label;let b=$('[data-a=pairReady], [data-a=pairPlay]');if(b){b.textContent=startedAt&&left<=0?'播放并聊天':myReady?'取消准备':'我准备好了';b.dataset.a=startedAt&&left<=0?'pairPlay':'pairReady'}}
 $('#room .roomName')&&($('#room .roomName').textContent='双窗口 · '+friends.length+' 位同伴')
}
if(channel)channel.onmessage=e=>{
 const m=e.data;if(m.id===peerID||!peer)return
 if(m.type==='bye'){delete peerRec[m.id];startedAt=0;pairStatus();return}
 peerRec[m.id]={...m,time:Date.now()}
 if(m.type==='hi')sendPeer('here')
 if(m.type==='go'&&myReady)startedAt=m.at
 if(m.type==='message')say(m.text,false,m.who+' · 另一扇窗',m.pos)
 pairStatus()
}
setInterval(()=>{if(peer){sendPeer('here');pairStatus()}},1800);setInterval(()=>{if(mode==='pair')pairStatus()},270)
addEventListener('pagehide',()=>{if(peer)sendPeer('bye')})
function exitPeer(){if(peer){sendPeer('bye');peer=false;peerRec={};pairReset();messages=[];showChat(false)}}
function showChat(yes){
 chatOpen=yes;$('#chat').hidden=!yes;let label=$('#radioInfo [data-a=listen]');if(label)label.innerHTML=icon('phones')+(sel===session?(yes?'收起聊天':'继续聊天'):'一起听歌');$('#friends').hidden=yes
 document.body.classList.toggle('chatting',yes);if(yes&&session===null&&!peer){$('#chatInput').value=drafts[sel]||''}
 if(yes){unread=0;$('#loungelink i').hidden=true;renderChat()}
}
function renderChat(){
 if(!chatOpen)return
 let c=fans[session]||here()
 $('#room').innerHTML='<span class="roomName">'+(peer?'双窗口共听':c.name+' · '+c.city+' / 模拟')+'</span>'+(peer?btn('pair','准备','textbtn'):session===null?btn('listen','一起听歌','textbtn'):(together?'':btn('upgrade','一起听','textbtn'))+btn('end',together?'结束共听':'离开','textbtn'))
 $('#messages').innerHTML=(!messages.length?(peer?'<div class="sys">等待对方说话，或先发一句。</div>':'<div class="bubble">'+esc(c.lines[0])+'</div>'):'')+messages.map(m=>m.system?'<div class="sys">'+esc(m.text)+'</div>':'<div class="msg '+(m.mine?'mine':'')+'"><small>'+esc(m.who)+(m.pos!=null?'　'+fmt(m.pos):'')+'</small><div class="bubble">'+esc(m.text)+'</div>'+(m.mine?btn('clip','留在歌里','clip',m.id):'')+'</div>').join('')
 $('#messages').scrollTop=$('#messages').scrollHeight
}
function announce(text){messages.push({text,system:true});renderChat()}
function say(text,mine,who,pos=null){
 const s=song();messages.push({id:uid(),text,mine,who,pos,key:s.key,title:s.title,artist:s.artist,art:s.art,author:name})
 if(!chatOpen){$('#loungelink i').hidden=false;unread++}
 renderChat()
}
let chatEpoch=0
function startRoom(i,withMusic=true){
 const keep=session===i&&!peer;exitPeer();session=i;together=withMusic;turn=1;chatEpoch++;if(!keep)messages=[];$('#chatInput').value=drafts[i]||'';const c=fans[i];closeBox();showChat(true)
 if(withMusic){if(audio.ended)audio.currentTime=0;switchTo(selected,true)}
 announce((withMusic?'一起听 · '+song().title:'模拟聊天')+'　/　仅本页')
 if(!keep)say(c.lines[0],false,c.name)
 let token=chatEpoch
 if(withMusic)setTimeout(()=>{if(token===chatEpoch&&session===i&&!peer&&turn===1){say(c.lines[1],false,c.name,now());turn++}},7800)
}
function chatSubmit(e){
 e.preventDefault();let inp=$('#chatInput'),text=inp.value.trim();if(!text)return
 if(!peer&&session===null)startRoom(sel,false)
 const pos=now();say(text,true,name,pos);inp.value='';drafts[peer?'pair':session??sel]='';inp.focus()
 if(peer){sendPeer('message',{text,pos});return}
 const token=chatEpoch,c=fans[session],ans=/雪|snow/i.test(text)?'你说的是电视上的雪花，还是窗外的？':/你好|嗨|hello|hi\b/i.test(text)?'嗨，来自'+c.cn+'的一声问候。你那里几点了？':/晚安|bye/i.test(text)?'晚安。今晚这首，我会记住的。':c.lines[turn]||['那我想再听一次刚才那几秒。','你会把这首放在一盘磁带的哪一面？','等这首放完，我们再坐一会儿吧。','有些话刚好只有在听歌时才说得出来。'][turn%4];turn++
 setTimeout(()=>{if(chatEpoch===token&&session===c.id&&!peer)say(ans,false,c.name,now())},1050+Math.random()*650)
}
$('#chatForm').onsubmit=chatSubmit;$('#chatInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing)chatSubmit(e)}

function profile(){
 page('profile','Long Distance · 我们的地球村','<label for="nick">你在这里的名字</label><div class="nick"><input id="nick" maxlength="14" value="'+esc(name)+'">'+btn('saveName','保存','glass')+'</div><div class="choices">'+btn('pair',icon('phones')+'<span>双窗口共听<small>用两个窗口体验真实对话</small></span>','row')+btn('archive',icon('write')+'我的歌曲旁注','row')+btn('quiet',icon('moon')+'纯听模式','row')+'</div><p class="small">这是私人演示版。城市中的乐迷与回复为模拟，聊天只留到页面关闭。旁注和昵称保存在此浏览器，文件不会上传。</p>')
}
function night(set){
 document.body.classList.toggle('midnight',set)
 $('#night').innerHTML=icon(set?'sun':'moon');$('#night').title=set?'Daydream · 日间模式':'Midnight · 深夜模式'
 earth.paint();save('night',set)
}
function quiet(){
 closeBox();$('#quiet').hidden=!$('#quiet').hidden;$('#club').inert=!$('#quiet').hidden;wake()
}
let sleep
function wake(){if(!$('#quiet').hidden){$('#quiet').classList.remove('asleep');clearTimeout(sleep);sleep=setTimeout(()=>$('#quiet').classList.add('asleep'),3500)}}
$('#quiet').onpointermove=$('#quiet').onpointerdown=wake
function stepTrack(d){
 if(queue.length<2){if(d<0&&now()>2)audio.currentTime=0;else queueUI();return}
 let repeat=mode==='pearl';switchTo((current+queue.length+d)%queue.length,true);if(repeat)pearl()
}
function toggleChat(){if(session===null&&!peer&&!chatOpen){showChat(true)}else showChat(!chatOpen)}
const actions={
 close:closeBox,world,archive,night:()=>night(!document.body.classList.contains('midnight')),profile,quiet,pearl,lounge:toggleChat,chatOnly:()=>startRoom(sel,false),
 home:()=>{closeBox();showChat(false);earth.focus(0)},
 mini:()=>{mini=!mini;$('.radio').hidden=mini;$('#showRadio').hidden=!mini;earth.paint()},
 info:()=>page('info','On air · 乐迷选曲',intro(here())+'<p class="small">模拟乐迷 · '+here().cn+'<br>你可以选择本地文件，或用站内原创曲体验共听。</p><div class="actions">'+btn('chatOnly','聊聊')+btn('listen','一起听歌','glass')+'</div>'),
 scope:(j,b)=>{all('.tab').forEach(x=>x.classList.toggle('active',x===b));results()},
 city:j=>chooseCity(+j),spin:()=>chooseCity((sel+1+Math.floor(Math.random()*(fans.length-1)))%fans.length,true),
 prevCity:()=>chooseCity((sel+fans.length-1)%fans.length),nextCity:()=>chooseCity((sel+1)%fans.length),
 chooseAgain:()=>listen(true),upgrade:()=>{if(session!==null&&session!==sel)earth.focus(session);listen(true)},listen,ready:j=>ready(+j),start:()=>startRoom(sel),end:()=>{session=null;chatEpoch++;messages=[];showChat(false);fanUI(sel);toast('已离开，保留你的播放进度。')},
 saveName:()=>{name=$('#nick').value.trim()||'oli';$('#user').textContent=name;save('name',name);closeBox()},
 pair:pairPage,exitPair:()=>{exitPeer();closeBox()},newWindow:()=>window.open(location.pathname+'?pair=1','_blank','noopener'),pickPair:()=>pick('pair'),pairReady:()=>{myReady=!myReady;startedAt=0;sendPeer('here');pairStatus()},
 pairPlay:()=>{closeBox();audio.currentTime=0;play();pairReset();showChat(true);announce('正在共听 · '+song().title)},
 queue:()=>queueUI(),listPick:()=>queueUI(true),selectTrack:j=>{closeBox();switchTo(+j,true)},
 add:()=>pick('add'),pickListen:()=>pick('listen'),restore:()=>pick('restore'),swap:()=>{closeBox();switchTo(selected,true)},later:()=>{let track=queue.splice(selected,1)[0];if(selected<current)current--;queue.splice(current+1,0,track);closeBox();toast('已排到下一首')},
 play:()=>audio.paused?play():audio.pause(),prev:()=>stepTrack(-1),next:()=>stepTrack(1),note:()=>editNote(),saveNote:storeNote,
 clip:j=>{let m=messages.find(x=>x.id===j);if(!m?.mine)return;let {key,title,artist,art,text,author}=m;editNote({id:uid(),key,title,artist,art,text,author,time:m.pos})},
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
 if(b.classList.contains('silver')||b.classList.contains('glass')||b.closest('.wheel')||b.classList.contains('base'))navigator.vibrate?.(6)
 actions[b.dataset.a]?.(b.dataset.j,b)
})
document.addEventListener('keydown',e=>{
 if(!$('#quiet').hidden){wake();if(e.key==='Escape')quiet()}
 if(e.target.matches('input,textarea,button')||modal.open||e.isComposing)return
 if(e.code==='Space'){e.preventDefault();actions.play()}
 if(e.key==='Escape'&&chatOpen)showChat(false)
})
window.addEventListener('storage',e=>{if(e.key==='ld.notes'){notes=read('notes',[]);refreshMarks();if(mode==='archive')archive()}})
$('#user').textContent=name;fanUI(0);earth=makeEarth($('#surface'),fans,fanUI);night(read('night',false));loadSong()
if(location.search.includes('pair=1')){name=name==='oli'?'umi':name+' ②';$('#user').textContent=name;pairPage()}

